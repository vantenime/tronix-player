package com.tronix.video;

import android.content.ContentResolver;
import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.media.audiofx.Equalizer;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;

import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.Format;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.MimeTypes;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.common.TrackSelectionOverride;
import androidx.media3.common.Tracks;
import androidx.media3.exoplayer.DefaultRenderersFactory;
import androidx.media3.exoplayer.ExoPlayer;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** The single video player, shared by the screen and the background service. */
final class Engine {
    private static Engine instance;

    static Engine get(Context context) {
        if (instance == null) instance = new Engine(context.getApplicationContext());
        return instance;
    }

    static final class Video {
        final String id, title;
        final Uri uri;
        final boolean secret;

        Video(String id, String title, Uri uri, boolean secret) {
            this.id = id;
            this.title = title;
            this.uri = uri;
            this.secret = secret;
        }
    }

    /** A subtitle file the viewer loaded, kept as text so its timing can be shifted. */
    private static final class Sub {
        final String name, text;

        Sub(String name, String text) {
            this.name = name;
            this.text = text;
        }
    }

    private final Map<String, List<Sub>> subtitles = new HashMap<>();
    private final Map<String, Integer> delays = new HashMap<>();
    private final List<Video> original = new ArrayList<>();
    private final Context context;
    private boolean shuffle, reloading;
    private int queueVersion, files;

    final ExoPlayer player;
    final SharedPreferences progress;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final List<Video> list = new ArrayList<>();
    private Equalizer equalizer;
    private final int[] gains = new int[5];
    private long sleepAt, a = -1, b = -1;
    private String lastId;
    private boolean resume = true;
    String error = "";

    private Engine(Context context) {
        this.context = context;
        progress = context.getSharedPreferences("progress", Context.MODE_PRIVATE);
        DefaultRenderersFactory renderers = new DefaultRenderersFactory(context).setEnableDecoderFallback(true);
        player = new ExoPlayer.Builder(context, renderers)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(C.USAGE_MEDIA)
                        .setContentType(C.AUDIO_CONTENT_TYPE_MOVIE).build(), true)
                .setHandleAudioBecomingNoisy(true)
                .setWakeMode(C.WAKE_MODE_LOCAL)
                .build();
        AudioManager audio = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
        int session = audio.generateAudioSessionId();
        player.setAudioSessionId(session);
        try {
            equalizer = new Equalizer(0, session);
            equalizer.setEnabled(true);
        } catch (RuntimeException e) {
            equalizer = null;
        }
        player.addListener(new Player.Listener() {
            @Override
            public void onMediaItemTransition(MediaItem item, int reason) {
                a = -1;
                b = -1;
                error = "";
                lastId = item == null ? null : item.mediaId;
                if (item == null || reloading) return;
                long at = resume ? progress.getLong("pos_" + item.mediaId, 0) : 0;
                if (at > 0 && reason != Player.MEDIA_ITEM_TRANSITION_REASON_REPEAT) player.seekTo(at);
                progress.edit().putLong("last_" + item.mediaId, System.currentTimeMillis()).apply();
            }

            @Override
            public void onPositionDiscontinuity(Player.PositionInfo from, Player.PositionInfo to, int reason) {
                // A video that played to its end starts from the beginning next time.
                if (reason == Player.DISCONTINUITY_REASON_AUTO_TRANSITION && from.mediaItem != null) {
                    progress.edit().remove("pos_" + from.mediaItem.mediaId).apply();
                }
            }

            @Override
            public void onPlaybackStateChanged(int state) {
                if (state == Player.STATE_ENDED && lastId != null) progress.edit().remove("pos_" + lastId).apply();
            }

            @Override
            public void onIsPlayingChanged(boolean playing) {
                if (!playing) save();
            }

            @Override
            public void onPlayerError(PlaybackException e) {
                error = "This phone cannot play this video (" + e.getErrorCodeName() + ")";
            }
        });
        handler.post(new Runnable() {
            private int count;

            @Override
            public void run() {
                if (b > a && a >= 0 && player.getCurrentPosition() >= b) player.seekTo(a);
                if (sleepAt > 0 && SystemClock.elapsedRealtime() >= sleepAt) {
                    sleepAt = 0;
                    player.pause();
                }
                if (player.isPlaying() && ++count % 20 == 0) save();
                handler.postDelayed(this, 250);
            }
        });
    }

    private MediaItem item(Video v) {
        MediaItem.Builder builder = new MediaItem.Builder().setMediaId(v.id).setUri(v.uri)
                .setMediaMetadata(new MediaMetadata.Builder().setTitle(v.secret ? "Private video" : v.title).build());
        List<Sub> loaded = subtitles.get(v.id);
        if (loaded != null) {
            Integer delay = delays.get(v.id);
            List<MediaItem.SubtitleConfiguration> out = new ArrayList<>();
            for (int i = 0; i < loaded.size(); i++) {
                Sub sub = loaded.get(i);
                Uri file = write(sub, delay == null ? 0 : delay);
                if (file == null) continue;
                out.add(new MediaItem.SubtitleConfiguration.Builder(file).setMimeType(mime(sub.name))
                        .setLabel(sub.name)
                        .setSelectionFlags(i == loaded.size() - 1 ? C.SELECTION_FLAG_DEFAULT : 0).build());
            }
            builder.setSubtitleConfigurations(out);
        }
        return builder.build();
    }

    void play(List<Video> videos, int start) {
        save();
        list.clear();
        list.addAll(videos);
        original.clear();
        original.addAll(videos);
        error = "";
        List<MediaItem> items = new ArrayList<>();
        for (Video v : list) items.add(item(v));
        String id = list.get(start).id;
        long at = resume ? progress.getLong("pos_" + id, 0) : 0;
        player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon().clearOverrides()
                .setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false).setTrackTypeDisabled(C.TRACK_TYPE_AUDIO, false).build());
        player.setMediaItems(items, start, at);
        lastId = id;
        progress.edit().putLong("last_" + id, System.currentTimeMillis()).apply();
        if (shuffle) {
            List<Video> mixed = new ArrayList<>(videos);
            Video first = mixed.remove(start);
            Collections.shuffle(mixed);
            mixed.add(0, first);
            reorder(mixed);
        }
        queueVersion++;
        player.prepare();
        player.play();
    }

    /* ---------- queue ---------- */

    /** Moving items does not interrupt the video that is playing. */
    private void reorder(List<Video> target) {
        for (int i = 0; i < target.size(); i++) {
            int from = list.indexOf(target.get(i));
            if (from > i) move(from, i);
        }
    }

    void move(int from, int to) {
        if (from < 0 || to < 0 || from >= list.size() || to >= list.size() || from == to) return;
        list.add(to, list.remove(from));
        player.moveMediaItem(from, to);
        queueVersion++;
    }

    void remove(int i) {
        if (i < 0 || i >= list.size() || i == player.getCurrentMediaItemIndex()) return;
        original.remove(list.remove(i));
        player.removeMediaItem(i);
        queueVersion++;
    }

    void jump(int i) {
        if (i < 0 || i >= list.size()) return;
        save();
        long at = resume ? progress.getLong("pos_" + list.get(i).id, 0) : 0;
        player.seekTo(i, at);
        player.play();
    }

    void shuffle(boolean on) {
        if (on == shuffle) return;
        shuffle = on;
        if (current() == null) return;
        if (on) {
            int now = player.getCurrentMediaItemIndex();
            List<Video> target = new ArrayList<>(list.subList(0, now + 1));
            List<Video> rest = new ArrayList<>(list.subList(now + 1, list.size()));
            Collections.shuffle(rest);
            target.addAll(rest);
            reorder(target);
        } else {
            reorder(new ArrayList<>(original));
        }
        queueVersion++;
    }

    String queue() {
        JSONArray out = new JSONArray();
        try {
            for (Video v : list) out.put(new JSONObject().put("id", v.id).put("title", v.title));
        } catch (Exception ignored) {
            return "[]";
        }
        return out.toString();
    }

    Video current() {
        int i = player.getCurrentMediaItemIndex();
        return player.getMediaItemCount() > 0 && i < list.size() ? list.get(i) : null;
    }

    boolean secret() {
        Video v = current();
        return v != null && v.secret;
    }

    void stop() {
        save();
        player.stop();
        player.clearMediaItems();
        list.clear();
        original.clear();
        subtitles.clear();
        delays.clear();
        File[] old = new File(context.getCacheDir(), "subs").listFiles();
        if (old != null) for (File file : old) file.delete();
        sleepAt = 0;
    }

    void save() {
        MediaItem item = player.getCurrentMediaItem();
        if (item == null || player.getPlaybackState() == Player.STATE_ENDED) return;
        long at = player.getCurrentPosition(), length = player.getDuration();
        if (length == C.TIME_UNSET || at <= 0) return;
        if (at > length * 0.95) progress.edit().remove("pos_" + item.mediaId).apply();
        else progress.edit().putLong("pos_" + item.mediaId, at).apply();
    }

    void settings(boolean resumeOn, boolean autoNext, int loop) {
        resume = resumeOn;
        player.setPauseAtEndOfMediaItems(!autoNext && loop == 0);
        player.setRepeatMode(loop == 1 ? Player.REPEAT_MODE_ONE : loop == 2 ? Player.REPEAT_MODE_ALL : Player.REPEAT_MODE_OFF);
    }

    /** First press marks A, second marks B, third clears. */
    void markAB() {
        if (a < 0) a = player.getCurrentPosition();
        else if (b < 0 && player.getCurrentPosition() > a + 500) b = player.getCurrentPosition();
        else {
            a = -1;
            b = -1;
        }
    }

    void sleep(int minutes) {
        sleepAt = minutes > 0 ? SystemClock.elapsedRealtime() + minutes * 60000L : 0;
    }

    void equalize(int band, int db) {
        if (band < 0 || band > 4) return;
        gains[band] = db;
        if (equalizer == null) return;
        short[] range = equalizer.getBandLevelRange();
        for (int i = 0; i < Math.min(5, equalizer.getNumberOfBands()); i++) {
            equalizer.setBandLevel((short) i, (short) Math.max(range[0], Math.min(range[1], gains[i] * 100)));
        }
    }

    /* ---------- subtitle files ---------- */

    private static String mime(String name) {
        String lower = name.toLowerCase(Locale.ROOT);
        return lower.endsWith(".vtt") ? MimeTypes.TEXT_VTT
                : lower.endsWith(".ass") || lower.endsWith(".ssa") ? MimeTypes.TEXT_SSA
                : MimeTypes.APPLICATION_SUBRIP;
    }

    boolean addSubtitle(Uri uri, String name) {
        Video v = current();
        if (v == null || v.secret) return false;
        try (InputStream in = context.getContentResolver().openInputStream(uri)) {
            ByteArrayOutputStream all = new ByteArrayOutputStream();
            byte[] buffer = new byte[16384];
            for (int n; (n = in.read(buffer)) > 0; ) {
                all.write(buffer, 0, n);
                if (all.size() > 4 * 1024 * 1024) return false;
            }
            List<Sub> loaded = subtitles.get(v.id);
            if (loaded == null) subtitles.put(v.id, loaded = new ArrayList<>());
            loaded.add(new Sub(name, decode(all.toByteArray())));
        } catch (Exception e) {
            return false;
        }
        reload();
        return true;
    }

    private static String decode(byte[] bytes) {
        String text;
        try {
            text = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).toString();
        } catch (CharacterCodingException e) {
            text = new String(bytes, Charset.forName("windows-1252"));
        }
        return text.startsWith("\uFEFF") ? text.substring(1) : text;
    }

    private static final Pattern TIME = Pattern.compile("(?:(\\d+):)?(\\d{1,2}):(\\d{2})([,.])(\\d{1,3})");

    /** Moves every cue time by the given number of milliseconds. */
    static String shift(String text, String name, int ms) {
        if (ms == 0) return text;
        String type = mime(name);
        boolean ass = type.equals(MimeTypes.TEXT_SSA);
        StringBuilder out = new StringBuilder(text.length() + 64);
        for (String line : text.split("\n", -1)) {
            if (ass ? line.startsWith("Dialogue:") : line.contains("-->")) {
                Matcher m = TIME.matcher(line);
                StringBuffer changed = new StringBuffer();
                for (int n = 0; (!ass || n < 2) && m.find(); n++) {
                    String fraction = (m.group(5) + "00").substring(0, 3);
                    long at = (m.group(1) == null ? 0 : Long.parseLong(m.group(1)) * 3600000L)
                            + Long.parseLong(m.group(2)) * 60000L + Long.parseLong(m.group(3)) * 1000L
                            + Long.parseLong(fraction);
                    at = Math.max(0, at + ms);
                    long h = at / 3600000, min = at / 60000 % 60, sec = at / 1000 % 60, rest = at % 1000;
                    String time = ass
                            ? String.format(Locale.ROOT, "%d:%02d:%02d.%02d", h, min, sec, rest / 10)
                            : String.format(Locale.ROOT, "%02d:%02d:%02d%s%03d", h, min, sec, m.group(4), rest);
                    m.appendReplacement(changed, time);
                }
                m.appendTail(changed);
                line = changed.toString();
            }
            out.append(line).append('\n');
        }
        return out.toString();
    }

    private Uri write(Sub sub, int delay) {
        try {
            File folder = new File(context.getCacheDir(), "subs");
            folder.mkdirs();
            File file = new File(folder, "s" + (++files));
            try (FileOutputStream out = new FileOutputStream(file)) {
                out.write(shift(sub.text, sub.name, delay).getBytes(StandardCharsets.UTF_8));
            }
            return Uri.fromFile(file);
        } catch (Exception e) {
            return null;
        }
    }

    void subtitleDelay(int ms) {
        Video v = current();
        if (v == null || !subtitles.containsKey(v.id)) return;
        delays.put(v.id, Math.max(-60000, Math.min(60000, ms)));
        reload();
    }

    /** Rebuilds the playlist so changed subtitle files are read again, keeping the place. */
    private void reload() {
        save();
        int index = player.getCurrentMediaItemIndex();
        long at = player.getCurrentPosition();
        List<MediaItem> items = new ArrayList<>();
        for (Video v : list) items.add(item(v));
        player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                .clearOverridesOfType(C.TRACK_TYPE_TEXT).setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false).build());
        reloading = true;
        player.setMediaItems(items, index, at);
        reloading = false;
        player.prepare();
    }

    /** n counts across all tracks of the type; -1 turns that type off. */
    void selectTrack(int type, int n) {
        if (n < 0) {
            player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                    .setTrackTypeDisabled(type, true).build());
            return;
        }
        int seen = 0;
        for (Tracks.Group group : player.getCurrentTracks().getGroups()) {
            if (group.getType() != type) continue;
            for (int i = 0; i < group.length; i++, seen++) {
                if (seen == n) {
                    player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                            .setTrackTypeDisabled(type, false)
                            .setOverrideForType(new TrackSelectionOverride(group.getMediaTrackGroup(), i)).build());
                    return;
                }
            }
        }
    }

    private JSONArray tracks(int type) throws Exception {
        JSONArray out = new JSONArray();
        for (Tracks.Group group : player.getCurrentTracks().getGroups()) {
            if (group.getType() != type) continue;
            for (int i = 0; i < group.length; i++) {
                Format f = group.getTrackFormat(i);
                String name = f.label != null ? f.label : f.language != null
                        ? new Locale(f.language).getDisplayLanguage() : "Track " + (out.length() + 1);
                out.put(new JSONObject().put("name", name).put("on", group.isTrackSelected(i))
                        .put("ok", group.isTrackSupported(i)));
            }
        }
        return out;
    }

    String state() {
        try {
            Video v = current();
            if (v == null) return "{\"open\":false}";
            long length = player.getDuration();
            return new JSONObject().put("open", true).put("id", v.id).put("title", v.title).put("secret", v.secret)
                    .put("on", player.getPlayWhenReady() && player.getPlaybackState() != Player.STATE_ENDED)
                    .put("pos", player.getCurrentPosition() / 1000.0)
                    .put("dur", length == C.TIME_UNSET ? 0 : length / 1000.0)
                    .put("speed", player.getPlaybackParameters().speed)
                    .put("a", a < 0 ? -1 : a / 1000.0).put("b", b < 0 ? -1 : b / 1000.0)
                    .put("audio", tracks(C.TRACK_TYPE_AUDIO)).put("subs", tracks(C.TRACK_TYPE_TEXT))
                    .put("sleep", sleepAt > 0 ? (sleepAt - SystemClock.elapsedRealtime()) / 1000 : 0)
                    .put("index", player.getCurrentMediaItemIndex()).put("qv", queueVersion)
                    .put("shuffle", shuffle).put("ext", subtitles.containsKey(v.id))
                    .put("delay", delays.containsKey(v.id) ? delays.get(v.id) / 1000.0 : 0)
                    .put("error", error).toString();
        } catch (Exception e) {
            return "{\"open\":false}";
        }
    }
}
