package com.butr.music;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.audiofx.Equalizer;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.MediaStore;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * The one player used by the app screen, widgets, notification and lock screen.
 * Every method except position() must run on the main thread.
 */
final class Player {
    interface Listener {
        void onState(String json);
        void onMessage(String text);
    }

    private static Player instance;

    static synchronized Player get(Context context) {
        if (instance == null) instance = new Player(context.getApplicationContext());
        return instance;
    }

    private final Context context;
    private final SharedPreferences prefs;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final MediaPlayer media = new MediaPlayer();
    private final MediaSession session;
    private final AudioManager audio;
    private final AudioFocusRequest focus;
    private Equalizer eq;
    Listener listener;

    private final List<Long> source = new ArrayList<>();   // the list the user played from
    private final List<Long> order = new ArrayList<>();    // the same list in play order
    private final List<Long> upNext = new ArrayList<>();   // added by hand
    private final Set<Long> hidden = new HashSet<>();
    private final int[] gains = new int[5];
    private final List<Long> history = new ArrayList<>();  // previously played, oldest first
    private final Set<Long> favourites = new HashSet<>();
    private List<Long> original;   // Up Next as it was before the user re-ordered it
    private long current = -1;
    private int index = -1;        // place in order that playback continues from
    private boolean shuffle;
    private int repeat;            // 0 off, 1 all, 2 one
    private boolean playing, prepared, preparing, resumeOnFocus;
    private int savedMs, errors;
    private long sleepAt;
    private volatile int positionSeconds;

    String title = "Nothing playing", artist = "";
    private int durationSeconds;
    boolean dark = true;
    int accent = 0xFFFFFFFF;
    Bitmap art;

    private Player(Context c) {
        context = c;
        prefs = c.getSharedPreferences("player", Context.MODE_PRIVATE);
        audio = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
        AudioAttributes attributes = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
        focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(attributes)
                .setOnAudioFocusChangeListener(this::focusChanged, handler).build();
        media.setAudioAttributes(attributes);
        media.setWakeMode(c, PowerManager.PARTIAL_WAKE_LOCK);
        media.setOnPreparedListener(p -> {
            preparing = false;
            prepared = true;
            errors = 0;
            if (savedMs > 0) p.seekTo(savedMs);
            if (playing) p.start();
            changed();
        });
        media.setOnCompletionListener(p -> completed());
        media.setOnErrorListener((p, what, extra) -> {
            failed();
            return true;
        });
        try {
            eq = new Equalizer(0, media.getAudioSessionId());
            eq.setEnabled(true);
        } catch (Exception e) {
            eq = null;
        }
        session = new MediaSession(c, "BUTR");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { play(); }
            @Override public void onPause() { pause(); }
            @Override public void onSkipToNext() { next(); }
            @Override public void onSkipToPrevious() { previous(); }
            @Override public void onSeekTo(long ms) { seek((int) (ms / 1000)); }
        }, handler);
        c.getSystemService(NotificationManager.class).createNotificationChannel(
                new NotificationChannel("playback", "Playback", NotificationManager.IMPORTANCE_LOW));
        c.registerReceiver(new BroadcastReceiver() {
            @Override public void onReceive(Context x, Intent i) { pause(); }
        }, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY));
        restore();
        handler.post(ticker);
    }

    private final Runnable ticker = new Runnable() {
        private int count, wave;

        @Override
        public void run() {
            if (prepared) {
                positionSeconds = media.getCurrentPosition() / 1000;
                if (playing && ++count % 10 == 0) save();
            }
            if (playing && ++wave % 10 == 0) Widgets.update(context);
            if (sleepAt > 0 && SystemClock.elapsedRealtime() >= sleepAt) {
                sleepAt = 0;
                pause();
            }
            handler.postDelayed(this, 500);
        }
    };

    /* ---------- controls ---------- */

    void initFavourites(List<Long> ids) {
        if (prefs.getBoolean("favsSet", false)) return;
        favourites.addAll(ids);
        prefs.edit().putBoolean("favsSet", true).apply();
        changed();
    }

    void toggleFavourite(long id) {
        if (id < 0) return;
        if (!favourites.remove(id)) favourites.add(id);
        changed();
    }

    boolean isFavourite() {
        return favourites.contains(current);
    }

    long currentId() {
        return current;
    }

    int durationSeconds() {
        return durationSeconds;
    }

    /** Everything still to come: tracks added by hand, then the rest of the list. */
    private List<Long> upcoming() {
        List<Long> out = new ArrayList<>(upNext);
        int i = index;
        for (int n = 0; n < Math.min(50, order.size()); n++) {
            i = step(i, 1, repeat == 1);
            if (i < 0 || order.get(i) == current) break;
            out.add(order.get(i));
        }
        return out;
    }

    private static List<Long> byOriginal(List<Long> ids, List<Long> was) {
        List<Long> out = new ArrayList<>(ids);
        out.sort(Comparator.comparingInt((Long id) -> {
            int at = was.indexOf(id);
            return at < 0 ? Integer.MAX_VALUE : at;
        }));
        return out;
    }

    private void arrange(List<Long> next) {
        Set<Long> moving = new HashSet<>(next);
        List<Long> head = new ArrayList<>();
        for (int i = 0; i <= index && i < order.size(); i++) {
            if (i == index || !moving.contains(order.get(i))) head.add(order.get(i));
        }
        List<Long> tail = new ArrayList<>();
        for (int i = index + 1; i < order.size(); i++) {
            if (!moving.contains(order.get(i))) tail.add(order.get(i));
        }
        index = head.size() - 1;
        order.clear();
        order.addAll(head);
        order.addAll(next);
        order.addAll(tail);
        upNext.clear();
    }

    void reorderUpNext(List<Long> next) {
        if (original == null) original = upcoming();
        arrange(next);
        changed();
    }

    void resetOrder() {
        if (original == null) return;
        arrange(byOriginal(upcoming(), original));
        original = null;
        changed();
    }

    /** Called when the queue view closes, so Reset Order only follows a new change. */
    void forgetOriginal() {
        original = null;
    }

    void playFrom(long id, List<Long> ids) {
        source.clear();
        source.addAll(ids);
        reorder(id);
        open(id, true);
    }

    void toggle() {
        if (playing) pause();
        else play();
    }

    void play() {
        if (current < 0) {
            source.clear();
            source.addAll(Library.allMusic(context));
            reorder(-1);
            next();
            return;
        }
        if (audio.requestAudioFocus(focus) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return;
        playing = true;
        if (prepared) {
            media.start();
            changed();
        } else if (!preparing) {
            int resumeAt = savedMs;   // open() starts at zero, so carry the saved place over
            open(current, true);
            savedMs = resumeAt;
            positionSeconds = resumeAt / 1000;
            changed();
        }
    }

    void pause() {
        resumeOnFocus = false;
        playing = false;
        if (prepared && media.isPlaying()) media.pause();
        changed();
    }

    void next() {
        if (!upNext.isEmpty()) {
            open(upNext.remove(0), true);
            return;
        }
        int i = step(index, 1, true);
        if (i >= 0) {
            index = i;
            open(order.get(i), true);
        }
    }

    void previous() {
        if (prepared && media.getCurrentPosition() > 3000) {
            seek(0);
            return;
        }
        int i = step(index, -1, true);
        if (i >= 0) {
            index = i;
            open(order.get(i), true);
        }
    }

    /** Plays a track picked from the Up Next list. */
    void jump(long id) {
        int queued = upNext.indexOf(id);
        if (queued >= 0) upNext.subList(0, queued + 1).clear();
        else if (order.contains(id)) index = order.indexOf(id);
        open(id, true);
    }

    void seek(int seconds) {
        savedMs = seconds * 1000;
        positionSeconds = seconds;
        if (prepared) media.seekTo(savedMs);
        changed();
    }

    void setShuffle(boolean on) {
        shuffle = on;
        reorder(current);
        changed();
    }

    void toggleShuffle() {
        setShuffle(!shuffle);
    }

    void cycleRepeat() {
        repeat = (repeat + 1) % 3;
        changed();
    }

    void enqueue(long id, boolean first) {
        if (first) upNext.add(0, id);
        else upNext.add(id);
        changed();
    }

    void dequeue(int i) {
        if (i >= 0 && i < upNext.size()) {
            upNext.remove(i);
        } else {
            int at = index;
            for (int n = upNext.size(); at >= -1; n++) {
                at = step(at, 1, repeat == 1);
                if (at < 0 || order.get(at) == current) break;
                if (n == i) {
                    order.remove(at);
                    if (at < index) index--;
                    break;
                }
            }
        }
        changed();
    }

    /** Files the voice note filter hides are never played automatically. */
    void setHidden(Set<Long> ids) {
        if (ids.equals(hidden)) return;
        hidden.clear();
        hidden.addAll(ids);
        changed();
    }

    void setEq(int band, int db) {
        if (band < 0 || band > 4) return;
        gains[band] = db;
        applyEq();
        save();
    }

    void setSleep(int minutes) {
        sleepAt = minutes > 0 ? SystemClock.elapsedRealtime() + minutes * 60000L : 0;
        changed();
    }

    /** Theme and accent colour, so the widgets match the app. */
    void setLook(boolean on, int colour) {
        if (dark == on && accent == colour) return;
        dark = on;
        accent = colour;
        save();
        Widgets.update(context);
    }

    int position() {
        return positionSeconds;
    }

    boolean isPlaying() {
        return playing;
    }

    /* ---------- internals ---------- */

    private void reorder(long first) {
        original = null;
        order.clear();
        order.addAll(source);
        if (shuffle) {
            Collections.shuffle(order);
            if (order.remove(Long.valueOf(first))) order.add(0, first);
        }
        index = order.indexOf(first);
    }

    /** The next place in the play order that is not hidden, or -1. */
    private int step(int from, int direction, boolean wrap) {
        int size = order.size();
        int i = from;
        for (int tries = 0; tries < size; tries++) {
            i += direction;
            if (i < 0 || i >= size) {
                if (!wrap) return -1;
                i = ((i % size) + size) % size;
            }
            if (!hidden.contains(order.get(i))) return i;
        }
        return -1;
    }

    private void open(long id, boolean start) {
        if (current >= 0 && current != id) {
            history.add(current);
            if (history.size() > 30) history.remove(0);
        }
        current = id;
        savedMs = 0;
        positionSeconds = 0;
        describe();
        prepared = false;
        preparing = false;
        media.reset();
        playing = start && audio.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
        try {
            media.setDataSource(context, Library.uri(id));
            preparing = true;
            media.prepareAsync();
        } catch (Exception e) {
            handler.post(this::failed);
        }
        changed();
    }

    private void completed() {
        if (repeat == 2) {
            media.seekTo(0);
            media.start();
            changed();
            return;
        }
        if (!upNext.isEmpty()) {
            next();
            return;
        }
        int i = step(index, 1, repeat == 1);
        if (i >= 0) {
            index = i;
            open(order.get(i), true);
        } else {
            playing = false;
            media.seekTo(0);
            positionSeconds = 0;
            changed();
        }
    }

    private void failed() {
        prepared = false;
        preparing = false;
        media.reset();
        if (listener != null) listener.onMessage("This file could not be played");
        if (++errors < 3 && playing) {
            next();
        } else {
            playing = false;
            changed();
        }
    }

    private void focusChanged(int change) {
        if (change == AudioManager.AUDIOFOCUS_GAIN) {
            if (resumeOnFocus) play();
            resumeOnFocus = false;
        } else {
            boolean wasPlaying = playing;
            pause();
            resumeOnFocus = wasPlaying && change != AudioManager.AUDIOFOCUS_LOSS;
        }
    }

    private void describe() {
        title = "Nothing playing";
        artist = "";
        durationSeconds = 0;
        art = null;
        if (current < 0 || !Library.allowed(context)) return;
        try (Cursor c = context.getContentResolver().query(Library.uri(current), new String[]{
                MediaStore.Audio.Media.TITLE, MediaStore.Audio.Media.ARTIST,
                MediaStore.Audio.Media.DURATION}, null, null, null)) {
            if (c != null && c.moveToFirst()) {
                title = c.getString(0);
                artist = c.getString(1) == null || "<unknown>".equals(c.getString(1)) ? "Unknown" : c.getString(1);
                durationSeconds = (int) (c.getLong(2) / 1000);
                art = Library.art(context, current, 256);
            } else {
                current = -1;
            }
        } catch (Exception e) {
            current = -1;
        }
    }

    private void applyEq() {
        if (eq == null) return;
        short[] range = eq.getBandLevelRange();
        int bands = Math.min(5, eq.getNumberOfBands());
        for (int i = 0; i < bands; i++) {
            eq.setBandLevel((short) i, (short) Math.max(range[0], Math.min(range[1], gains[i] * 100)));
        }
    }

    String state() {
        JSONObject s = new JSONObject();
        try {
            List<Long> next = upcoming();
            s.put("cur", current);
            s.put("on", playing);
            s.put("pos", positionSeconds);
            s.put("shuf", shuffle);
            s.put("rep", repeat);
            s.put("upcoming", new JSONArray(next));
            s.put("history", new JSONArray(history));
            s.put("fav", new JSONArray(new ArrayList<>(favourites)));
            s.put("moved", original != null && !next.equals(byOriginal(next, original)));
            s.put("sleep", sleepAt > 0 ? (sleepAt - SystemClock.elapsedRealtime()) / 1000 : 0);
        } catch (Exception ignored) {
            return "{}";
        }
        return s.toString();
    }

    /** Saves, then refreshes the screen, lock screen, notification and widgets. */
    private void changed() {
        save();
        publishSession();
        if (listener != null) listener.onState(state());
        Widgets.update(context);
        if (playing) startService();
        if (current >= 0 && PlaybackService.running) {
            try {
                context.getSystemService(NotificationManager.class).notify(PlaybackService.ID, notification());
            } catch (SecurityException ignored) {
                // Notifications are switched off; playback carries on.
            }
        }
    }

    private void startService() {
        if (PlaybackService.running) return;
        try {
            context.startForegroundService(new Intent(context, PlaybackService.class));
        } catch (IllegalStateException ignored) {
            // Android refused a start from the background; the next button press retries.
        }
    }

    private void publishSession() {
        session.setMetadata(new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, title)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, artist)
                .putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, art)
                .putLong(MediaMetadata.METADATA_KEY_DURATION, durationSeconds * 1000L).build());
        session.setPlaybackState(new PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE
                        | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SEEK_TO
                        | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS)
                .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED,
                        prepared ? media.getCurrentPosition() : savedMs, playing ? 1f : 0f).build());
        session.setActive(true);
    }

    private Notification.Action action(int icon, String label, String name) {
        return new Notification.Action.Builder(icon, label, PlaybackService.intent(context, name)).build();
    }

    Notification notification() {
        return new Notification.Builder(context, "playback")
                .setSmallIcon(R.drawable.ic_mark)
                .setLargeIcon(art)
                .setContentTitle(title)
                .setContentText(artist)
                .setContentIntent(PendingIntent.getActivity(context, 0,
                        new Intent(context, MainActivity.class), PendingIntent.FLAG_IMMUTABLE))
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setOnlyAlertOnce(true)
                .addAction(action(R.drawable.ic_prev, "Previous", "prev"))
                .addAction(playing ? action(R.drawable.ic_pause, "Pause", "toggle")
                        : action(R.drawable.ic_play, "Play", "toggle"))
                .addAction(action(R.drawable.ic_next, "Next", "next"))
                .setStyle(new Notification.MediaStyle()
                        .setMediaSession(session.getSessionToken())
                        .setShowActionsInCompactView(0, 1, 2))
                .build();
    }

    private static String join(List<Long> ids) {
        return new JSONArray(ids).toString();
    }

    private static void read(String json, List<Long> into) {
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length(); i++) into.add(a.getLong(i));
        } catch (Exception ignored) {
            into.clear();
        }
    }

    private void save() {
        StringBuilder levels = new StringBuilder();
        for (int g : gains) levels.append(g).append(',');
        prefs.edit()
                .putLong("current", current)
                .putInt("index", index)
                .putInt("position", prepared ? media.getCurrentPosition() : savedMs)
                .putString("source", join(source))
                .putString("order", join(order))
                .putString("queue", join(upNext))
                .putString("history", join(history))
                .putString("favs", join(new ArrayList<>(favourites)))
                .putString("hidden", join(new ArrayList<>(hidden)))
                .putString("eq", levels.toString())
                .putBoolean("shuffle", shuffle)
                .putInt("repeat", repeat)
                .putBoolean("dark", dark)
                .putInt("accent", accent)
                .apply();
    }

    /** Brings back the last track, paused where it was left. */
    private void restore() {
        current = prefs.getLong("current", -1);
        index = prefs.getInt("index", -1);
        savedMs = prefs.getInt("position", 0);
        positionSeconds = savedMs / 1000;
        shuffle = prefs.getBoolean("shuffle", false);
        repeat = prefs.getInt("repeat", 0);
        dark = prefs.getBoolean("dark", true);
        accent = prefs.getInt("accent", 0xFFFFFFFF);
        read(prefs.getString("source", "[]"), source);
        read(prefs.getString("order", "[]"), order);
        read(prefs.getString("queue", "[]"), upNext);
        read(prefs.getString("history", "[]"), history);
        List<Long> f = new ArrayList<>();
        read(prefs.getString("favs", "[]"), f);
        favourites.addAll(f);
        List<Long> h = new ArrayList<>();
        read(prefs.getString("hidden", "[]"), h);
        hidden.addAll(h);
        String[] levels = prefs.getString("eq", "").split(",");
        for (int i = 0; i < Math.min(5, levels.length); i++) {
            if (!levels[i].isEmpty()) gains[i] = Integer.parseInt(levels[i]);
        }
        applyEq();
        describe();
        if (index >= order.size()) index = -1;
    }
}
