package com.tronix.video;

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

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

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
                if (item == null) return;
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

    private MediaItem item(Video v, MediaItem.SubtitleConfiguration subtitle) {
        MediaItem.Builder builder = new MediaItem.Builder().setMediaId(v.id).setUri(v.uri)
                .setMediaMetadata(new MediaMetadata.Builder().setTitle(v.secret ? "Private video" : v.title).build());
        if (subtitle != null) builder.setSubtitleConfigurations(Collections.singletonList(subtitle));
        return builder.build();
    }

    void play(List<Video> videos, int start) {
        save();
        list.clear();
        list.addAll(videos);
        error = "";
        List<MediaItem> items = new ArrayList<>();
        for (Video v : list) items.add(item(v, null));
        String id = list.get(start).id;
        long at = resume ? progress.getLong("pos_" + id, 0) : 0;
        player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon().clearOverrides()
                .setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false).setTrackTypeDisabled(C.TRACK_TYPE_AUDIO, false).build());
        player.setMediaItems(items, start, at);
        lastId = id;
        progress.edit().putLong("last_" + id, System.currentTimeMillis()).apply();
        player.prepare();
        player.play();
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

    void addSubtitle(Uri uri, String name) {
        Video v = current();
        if (v == null) return;
        String lower = name.toLowerCase(Locale.ROOT);
        String type = lower.endsWith(".vtt") ? MimeTypes.TEXT_VTT
                : lower.endsWith(".ass") || lower.endsWith(".ssa") ? MimeTypes.TEXT_SSA
                : MimeTypes.APPLICATION_SUBRIP;
        MediaItem.SubtitleConfiguration subtitle = new MediaItem.SubtitleConfiguration.Builder(uri)
                .setMimeType(type).setLabel(name).setSelectionFlags(C.SELECTION_FLAG_DEFAULT).build();
        int index = player.getCurrentMediaItemIndex();
        long at = player.getCurrentPosition();
        List<MediaItem> items = new ArrayList<>();
        for (int i = 0; i < list.size(); i++) items.add(item(list.get(i), i == index ? subtitle : null));
        player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                .clearOverridesOfType(C.TRACK_TYPE_TEXT).setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false).build());
        player.setMediaItems(items, index, at);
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
                    .put("error", error).toString();
        } catch (Exception e) {
            return "{\"open\":false}";
        }
    }
}
