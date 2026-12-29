package com.butr.video;

import android.Manifest;
import android.app.Activity;
import android.app.PendingIntent;
import android.app.PictureInPictureParams;
import android.app.RecoverableSecurityException;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.database.ContentObserver;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Paint;
import android.media.AudioManager;
import android.media.ThumbnailUtils;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.provider.Settings;
import android.util.LruCache;
import android.util.Rational;
import android.util.Size;
import android.view.Gravity;
import android.view.TextureView;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import androidx.media3.common.C;
import androidx.media3.common.VideoSize;
import androidx.media3.ui.AspectRatioFrameLayout;
import androidx.media3.ui.CaptionStyleCompat;
import androidx.media3.ui.PlayerView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/** One screen: the video surface with the BUTR interface drawn over it. */
public class MainActivity extends Activity {
    private static final int CONFIRM = 7, SUBTITLE = 8;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final LruCache<String, byte[]> thumbs = new LruCache<String, byte[]>(8 * 1024 * 1024) {
        @Override
        protected int sizeOf(String key, byte[] value) {
            return value.length;
        }
    };
    private FrameLayout root;
    private PlayerView video;
    private WebView web;
    private Engine engine;
    private Vault vault;
    private AudioManager audio;
    private Runnable onConfirmed, onRefused;
    private boolean choosingFile, playerOpen, background, autoPip = true;
    private int aspect, rotateMode;
    private float ratio;
    private Paint filterPaint;
    private float zoom = 1, brightness = 0.5f, mirror = 1, volumeLevel = -1;

    private final Runnable push = new Runnable() {
        @Override
        public void run() {
            if (playerOpen) {
                js("window.onPlayer&&onPlayer(" + engine.state() + ")");
                video.setKeepScreenOn(engine.player.isPlaying());
                handler.postDelayed(this, 400);
            }
        }
    };
    private final Runnable reload = () -> js("window.onLibrary&&onLibrary()");
    private final ContentObserver observer = new ContentObserver(handler) {
        @Override
        public void onChange(boolean self) {
            handler.removeCallbacks(reload);
            handler.postDelayed(reload, 1200);
        }
    };

    private static String permission() {
        return Build.VERSION.SDK_INT >= 33 ? Manifest.permission.READ_MEDIA_VIDEO
                : Manifest.permission.READ_EXTERNAL_STORAGE;
    }

    private boolean allowed() {
        if (checkSelfPermission(permission()) == PackageManager.PERMISSION_GRANTED) return true;
        return Build.VERSION.SDK_INT >= 34 && checkSelfPermission(
                Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED) == PackageManager.PERMISSION_GRANTED;
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        engine = Engine.get(this);
        vault = new Vault(this);
        audio = (AudioManager) getSystemService(AUDIO_SERVICE);
        setContentView(R.layout.main);
        root = findViewById(R.id.root);
        video = findViewById(R.id.video);
        video.setPlayer(engine.player);
        web = findViewById(R.id.web);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                return "thumb.local".equals(url.getHost()) ? thumbnail(url.getLastPathSegment()) : null;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;   // the interface never navigates anywhere
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                recreate();
                return true;
            }
        });
        engine.player.addListener(new androidx.media3.common.Player.Listener() {
            @Override
            public void onVideoSizeChanged(VideoSize size) {
                layoutVideo();
                orient();
            }
        });
        root.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            if (r - l != or - ol || b - t != ob - ot) handler.post(this::layoutVideo);
        });
        web.loadUrl("file:///android_asset/index.html");
        getContentResolver().registerContentObserver(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, true, observer);
        if (!allowed()) requestPermissions(new String[]{permission()}, 1);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        openFromIntent();
    }

    /** Plays a video another app asked us to open. */
    private void openFromIntent() {
        Intent intent = getIntent();
        if (intent == null || !Intent.ACTION_VIEW.equals(intent.getAction()) || intent.getData() == null) return;
        Uri uri = intent.getData();
        intent.setAction(null);
        List<Engine.Video> one = new ArrayList<>();
        one.add(new Engine.Video("ext" + uri.toString().hashCode(), displayName(uri), uri, false));
        startPlayback(one, 0);
    }

    private String displayName(Uri uri) {
        try (Cursor c = getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0);
        } catch (Exception ignored) {
            return "Video";
        }
        return "Video";
    }

    private void startPlayback(List<Engine.Video> videos, int start) {
        startService(new Intent(this, PlaybackService.class));
        engine.play(videos, start);
        zoom = 1;
        rotateMode = 0;
        brightness = Math.max(0.05f, Math.min(1,
                Settings.System.getInt(getContentResolver(), Settings.System.SCREEN_BRIGHTNESS, 128) / 255f));
        showPlayer(true);
        orient();
    }

    private void showPlayer(boolean open) {
        playerOpen = open;
        video.setVisibility(open ? View.VISIBLE : View.GONE);
        root.setBackgroundColor(open ? Color.BLACK : Color.TRANSPARENT);
        int flags = View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
        getWindow().getDecorView().setSystemUiVisibility(open ? flags : 0);
        handler.removeCallbacks(push);
        if (open) {
            handler.post(push);
        } else {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.screenBrightness = WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE;
            getWindow().setAttributes(p);
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
            js("window.onClosed&&onClosed()");
        }
    }

    /** 0 fit, 1 fill, 2 stretch, 3 original size, 4 a chosen ratio; plus zoom and mirroring. */
    private void layoutVideo() {
        int w = root.getWidth(), h = root.getHeight();
        if (w == 0 || h == 0) return;
        FrameLayout.LayoutParams p = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT, Gravity.CENTER);
        VideoSize size = engine.player.getVideoSize();
        float wide = size.width * size.pixelWidthHeightRatio;
        if (aspect == 4 && ratio > 0) {
            p.width = Math.min(w, Math.round(h * ratio));
            p.height = Math.min(h, Math.round(w / ratio));
        } else if (aspect == 3 && wide > 0 && size.height > 0) {
            float scale = Math.min(1, Math.min(w / wide, h / (float) size.height));
            p.width = Math.round(wide * scale);
            p.height = Math.round(size.height * scale);
        }
        video.setLayoutParams(p);
        video.setResizeMode(aspect == 1 ? AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                : aspect == 2 || aspect == 4 ? AspectRatioFrameLayout.RESIZE_MODE_FILL
                : AspectRatioFrameLayout.RESIZE_MODE_FIT);
        View surface = video.getVideoSurfaceView();
        if (surface != null) {
            surface.setScaleX(zoom * mirror);
            surface.setScaleY(zoom);
            surface.setLayerPaint(filterPaint);
        }
    }

    /** In Auto mode the screen turns to suit the shape of the video. */
    private void orient() {
        if (!playerOpen || isInPictureInPictureMode()) return;
        VideoSize size = engine.player.getVideoSize();
        int want = rotateMode == 1 ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                : rotateMode == 2 ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
                : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
        if (rotateMode == 0 && size.width > 0 && size.height > 0) {
            want = size.width * size.pixelWidthHeightRatio > size.height
                    ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                    : ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT;
        }
        if (getRequestedOrientation() != want) setRequestedOrientation(want);
    }

    private void screenshot() {
        View surface = video.getVideoSurfaceView();
        VideoSize size = engine.player.getVideoSize();
        if (engine.secret()) {
            toast("Not available for private videos");
            return;
        }
        Bitmap frame = surface instanceof TextureView && size.width > 0
                ? ((TextureView) surface).getBitmap(Math.round(size.width * size.pixelWidthHeightRatio), size.height)
                : null;
        if (frame == null) {
            toast("Could not capture this frame");
            return;
        }
        new Thread(() -> {
            Uri target = null;
            try {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Images.Media.DISPLAY_NAME, "BUTR_" + System.currentTimeMillis() + ".png");
                values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/BUTR");
                target = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                try (OutputStream out = getContentResolver().openOutputStream(target)) {
                    frame.compress(Bitmap.CompressFormat.PNG, 100, out);
                }
                toast("Screenshot saved to Pictures/BUTR");
            } catch (Exception e) {
                if (target != null) getContentResolver().delete(target, null, null);
                toast("Could not save the screenshot");
            }
        }).start();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (playerOpen && engine.current() == null) showPlayer(false);
        js("window.onLibrary&&onLibrary()");
    }

    @Override
    protected void onUserLeaveHint() {
        if (playerOpen && autoPip && !choosingFile && engine.player.isPlaying() && !engine.secret()) pip();
    }

    private void pip() {
        VideoSize s = engine.player.getVideoSize();
        float ratio = s.width > 0 && s.height > 0 ? (float) s.width / s.height : 16f / 9;
        ratio = Math.max(0.42f, Math.min(2.38f, ratio));
        try {
            enterPictureInPictureMode(new PictureInPictureParams.Builder()
                    .setAspectRatio(new Rational(Math.round(ratio * 1000), 1000)).build());
        } catch (Exception e) {
            toast("Picture-in-picture is not available");
        }
    }

    @Override
    public void onPictureInPictureModeChanged(boolean inPip, Configuration config) {
        super.onPictureInPictureModeChanged(inPip, config);
        web.setVisibility(inPip ? View.GONE : View.VISIBLE);
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (choosingFile || isChangingConfigurations()) return;
        engine.save();
        if (engine.secret()) {          // private videos never carry on outside the app
            engine.stop();
            showPlayer(false);
        } else if (!background) {
            engine.player.pause();
        }
        if (vault.unlocked) {
            vault.unlocked = false;
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            js("window.onLocked&&onLocked()");
        }
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        getContentResolver().unregisterContentObserver(observer);
        video.setPlayer(null);
        if (isFinishing() && !background) engine.stop();
        super.onDestroy();
    }

    @Override
    public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        js("window.onRotate&&onRotate()");
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        js("window.onLibrary&&onLibrary()");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("goBack()", handled -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == CONFIRM) {
            Runnable next = result == RESULT_OK ? onConfirmed : onRefused;
            onConfirmed = null;
            onRefused = null;
            if (next != null) next.run();
        } else if (request == SUBTITLE) {
            choosingFile = false;
            if (result == RESULT_OK && data != null && data.getData() != null) {
                Uri uri = data.getData();
                String name = displayName(uri);
                if (!name.toLowerCase().matches(".*\\.(srt|vtt|ass|ssa)")) toast("Choose an .srt, .vtt or .ass subtitle file");
                else if (!engine.addSubtitle(uri, name)) toast("Could not read that subtitle file");
            }
        }
    }

    private void js(String code) {
        handler.post(() -> web.evaluateJavascript(code, null));
    }

    private void toast(String text) {
        js("window.onMessage&&onMessage(" + JSONObject.quote(text) + ")");
    }

    private void ask(PendingIntent request, Runnable ok, Runnable refused) {
        onConfirmed = ok;
        onRefused = refused;
        try {
            startIntentSenderForResult(request.getIntentSender(), CONFIRM, null, 0, 0, 0);
        } catch (Exception e) {
            toast("Android would not allow that change");
            if (refused != null) refused.run();
        }
    }

    private static Uri uri(String id) {
        return ContentUris.withAppendedId(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, Long.parseLong(id));
    }

    private static List<String> strings(String json) {
        List<String> out = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length(); i++) out.add(a.getString(i));
        } catch (Exception ignored) {
            out.clear();
        }
        return out;
    }

    private void done(String text) {
        toast(text);
        js("window.onLibrary&&onLibrary()");
    }

    /** Android 10 asks about one file at a time. */
    private void deleteOneByOne(List<String> ids, int from, Runnable ok, Runnable refused) {
        for (int i = from; i < ids.size(); i++) {
            try {
                getContentResolver().delete(uri(ids.get(i)), null, null);
            } catch (RecoverableSecurityException e) {
                final int at = i;
                ask(e.getUserAction().getActionIntent(), () -> deleteOneByOne(ids, at, ok, refused), refused);
                return;
            } catch (Exception e) {
                toast("Some files could not be deleted");
            }
        }
        ok.run();
    }

    private void delete(List<String> ids, Runnable ok, Runnable refused) {
        if (ids.isEmpty()) return;
        if (Build.VERSION.SDK_INT >= 30) {
            List<Uri> uris = new ArrayList<>();
            for (String id : ids) uris.add(uri(id));
            ask(MediaStore.createDeleteRequest(getContentResolver(), uris), ok, refused);
        } else {
            deleteOneByOne(ids, 0, ok, refused);
        }
    }

    private void rename(String id, String name) {
        Runnable change = () -> {
            try {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Video.Media.DISPLAY_NAME, name);
                getContentResolver().update(uri(id), values, null, null);
                done("Renamed");
            } catch (RecoverableSecurityException e) {
                ask(e.getUserAction().getActionIntent(), () -> rename(id, name), null);
            } catch (Exception e) {
                toast("Could not rename that file");
            }
        };
        if (Build.VERSION.SDK_INT >= 30) {
            List<Uri> one = new ArrayList<>();
            one.add(uri(id));
            ask(MediaStore.createWriteRequest(getContentResolver(), one), change, null);
        } else {
            change.run();
        }
    }

    private String query(boolean trashed) {
        JSONArray out = new JSONArray();
        if (!allowed()) return "[]";
        String[] columns = {MediaStore.Video.Media._ID, MediaStore.Video.Media.DISPLAY_NAME,
                MediaStore.Video.Media.DURATION, MediaStore.Video.Media.SIZE, MediaStore.Video.Media.WIDTH,
                MediaStore.Video.Media.HEIGHT, MediaStore.Video.Media.RELATIVE_PATH, MediaStore.Video.Media.DATE_ADDED};
        Bundle args = new Bundle();
        if (trashed) {
            if (Build.VERSION.SDK_INT < 30) return "[]";
            args.putInt(MediaStore.QUERY_ARG_MATCH_TRASHED, MediaStore.MATCH_ONLY);
        }
        try (Cursor c = getContentResolver().query(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, columns, args, null)) {
            while (c != null && c.moveToNext()) {
                String id = String.valueOf(c.getLong(0));
                out.put(new JSONObject().put("id", id).put("file", c.getString(1)).put("dur", c.getLong(2) / 1000)
                        .put("size", c.getLong(3)).put("w", c.getInt(4)).put("h", c.getInt(5))
                        .put("path", c.getString(6)).put("added", c.getLong(7))
                        .put("pos", engine.progress.getLong("pos_" + id, 0) / 1000)
                        .put("last", engine.progress.getLong("last_" + id, 0)));
            }
        } catch (Exception e) {
            return "[]";
        }
        return out.toString();
    }

    private WebResourceResponse thumbnail(String id) {
        try {
            byte[] jpeg = null;
            if (id.startsWith("v") && !vault.unlocked) return null;
            jpeg = thumbs.get(id);
            if (jpeg == null) {
                Bitmap b = id.startsWith("v")
                        ? ThumbnailUtils.createVideoThumbnail(vault.file(id), new Size(384, 216), null)
                        : getContentResolver().loadThumbnail(uri(id), new Size(384, 216), null);
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                b.compress(Bitmap.CompressFormat.JPEG, 80, out);
                jpeg = out.toByteArray();
                thumbs.put(id, jpeg);
            }
            return new WebResourceResponse("image/jpeg", null, new ByteArrayInputStream(jpeg));
        } catch (Exception e) {
            return new WebResourceResponse("image/jpeg", null, new ByteArrayInputStream(new byte[0]));
        }
    }

    /** Copy into private storage first, then ask Android to remove the originals. */
    private void hide(List<String> ids) {
        if (!vault.unlocked) return;
        toast("Moving to private folder. Keep the app open");
        new Thread(() -> {
            List<String> moved = new ArrayList<>(), copies = new ArrayList<>();
            for (String id : ids) {
                try (Cursor c = getContentResolver().query(uri(id), new String[]{
                        MediaStore.Video.Media.DISPLAY_NAME, MediaStore.Video.Media.SIZE,
                        MediaStore.Video.Media.DURATION}, null, null, null)) {
                    if (c == null || !c.moveToFirst()) continue;
                    copies.add(vault.add(uri(id), c.getString(0), c.getLong(1), c.getLong(2) / 1000));
                    moved.add(id);
                } catch (Exception e) {
                    toast("Could not hide one video: " + e.getMessage());
                }
            }
            handler.post(() -> delete(moved, () -> done(moved.size() + " moved to private folder"), () -> {
                for (String copy : copies) vault.remove(copy);
                done("Cancelled. Nothing was hidden");
            }));
        }).start();
    }

    private void restore(List<String> ids) {
        if (!vault.unlocked) return;
        new Thread(() -> {
            int count = 0;
            for (String id : ids) {
                File source = vault.file(id);
                Uri target = null;
                try {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Video.Media.DISPLAY_NAME, vault.name(id));
                    values.put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/BUTR Restored");
                    values.put(MediaStore.Video.Media.IS_PENDING, 1);
                    target = getContentResolver().insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values);
                    try (InputStream in = new FileInputStream(source);
                         OutputStream out = getContentResolver().openOutputStream(target)) {
                        if (Vault.copy(in, out) != source.length()) throw new Exception("incomplete");
                    }
                    values.clear();
                    values.put(MediaStore.Video.Media.IS_PENDING, 0);
                    getContentResolver().update(target, values, null, null);
                    vault.remove(id);
                    count++;
                } catch (Exception e) {
                    if (target != null) getContentResolver().delete(target, null, null);
                    toast("Could not restore one video");
                }
            }
            done(count + " restored to Movies/BUTR Restored");
        }).start();
    }

    public class Bridge {
        private void main(Runnable r) {
            handler.post(r);
        }

        @JavascriptInterface public String scan() { return query(false); }
        @JavascriptInterface public String trashed() { return query(true); }
        @JavascriptInterface public boolean canTrash() { return Build.VERSION.SDK_INT >= 30; }
        @JavascriptInterface public boolean allowed() { return MainActivity.this.allowed(); }
        @JavascriptInterface public void askAccess() {
            main(() -> requestPermissions(new String[]{permission()}, 1));
        }
        @JavascriptInterface public boolean systemDark() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                    == Configuration.UI_MODE_NIGHT_YES;
        }
        @JavascriptInterface public void ready() { main(MainActivity.this::openFromIntent); }

        @JavascriptInterface
        public void play(String ids, String titles, int start) {
            main(() -> {
                List<String> i = strings(ids), t = strings(titles);
                List<Engine.Video> list = new ArrayList<>();
                for (int n = 0; n < i.size(); n++) {
                    String id = i.get(n);
                    boolean secret = id.startsWith("v");
                    if (secret && !vault.unlocked) return;
                    list.add(new Engine.Video(id, t.get(n),
                            secret ? Uri.fromFile(vault.file(id)) : uri(id), secret));
                }
                if (start >= 0 && start < list.size()) startPlayback(list, start);
            });
        }

        @JavascriptInterface public void close() {
            main(() -> {
                engine.stop();
                showPlayer(false);
            });
        }
        @JavascriptInterface public void toggle() {
            main(() -> {
                androidx.media3.common.Player p = engine.player;
                if (p.getPlaybackState() == androidx.media3.common.Player.STATE_ENDED) {
                    p.seekTo(0);
                    p.play();
                } else if (p.getPlayWhenReady()) p.pause();
                else p.play();
            });
        }
        @JavascriptInterface public void seek(double s) { main(() -> engine.player.seekTo((long) (s * 1000))); }
        @JavascriptInterface public void skip(int s) {
            main(() -> engine.player.seekTo(Math.max(0, engine.player.getCurrentPosition() + s * 1000L)));
        }
        @JavascriptInterface public void next() { main(() -> engine.player.seekToNextMediaItem()); }
        @JavascriptInterface public void prev() {
            main(() -> {
                if (engine.player.getCurrentPosition() > 3000) engine.player.seekTo(0);
                else engine.player.seekToPreviousMediaItem();
            });
        }
        @JavascriptInterface public void speed(float s) { main(() -> engine.player.setPlaybackSpeed(s)); }
        @JavascriptInterface public void mute(boolean on) { main(() -> engine.player.setVolume(on ? 0 : 1)); }
        @JavascriptInterface public void ab() { main(engine::markAB); }
        @JavascriptInterface public void sleep(int minutes) { main(() -> engine.sleep(minutes)); }
        @JavascriptInterface public void eq(int band, int db) { main(() -> engine.equalize(band, db)); }
        @JavascriptInterface public void audioTrack(int n) { main(() -> engine.selectTrack(C.TRACK_TYPE_AUDIO, n)); }
        @JavascriptInterface public void subTrack(int n) { main(() -> engine.selectTrack(C.TRACK_TYPE_TEXT, n)); }

        @JavascriptInterface public void pickSubtitle() {
            main(() -> {
                choosingFile = true;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), SUBTITLE);
                } catch (Exception e) {
                    choosingFile = false;
                    toast("No file picker found");
                }
            });
        }

        @JavascriptInterface public void settings(boolean resume, boolean autoNext, int loop,
                                                  boolean keepPlaying, boolean popOut) {
            main(() -> {
                engine.settings(resume, autoNext, loop);
                background = keepPlaying;
                autoPip = popOut;
            });
        }

        @JavascriptInterface public void look(boolean dark, float fontScale) {
            main(() -> {
                int color = dark ? Color.rgb(10, 10, 11) : Color.rgb(242, 241, 239);
                getWindow().setStatusBarColor(color);
                getWindow().setNavigationBarColor(color);
                if (!playerOpen) {
                    int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                    getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : light);
                }
            });
        }

        /** 0 follows the shape of the video, 1 landscape, 2 portrait. */
        @JavascriptInterface public void rotate(int mode) {
            main(() -> {
                rotateMode = mode;
                orient();
            });
        }
        @JavascriptInterface public void picture(int mode, float chosen, float scale, boolean mirrored) {
            main(() -> {
                aspect = mode;
                ratio = chosen;
                zoom = scale;
                mirror = mirrored ? -1 : 1;
                layoutVideo();
            });
        }
        /** Brightness is -0.5..0.5, contrast and saturation are multipliers, warmth is -0.5..0.5. */
        @JavascriptInterface public void filter(float light, float contrast, float saturation, float warmth) {
            main(() -> {
                if (light == 0 && contrast == 1 && saturation == 1 && warmth == 0) {
                    filterPaint = null;
                } else {
                    ColorMatrix m = new ColorMatrix();
                    m.setSaturation(saturation);
                    float shift = (1 - contrast) * 128 + light * 160;
                    m.postConcat(new ColorMatrix(new float[]{
                            contrast * (1 + warmth), 0, 0, 0, shift,
                            0, contrast, 0, 0, shift,
                            0, 0, contrast * (1 - warmth), 0, shift,
                            0, 0, 0, 1, 0}));
                    filterPaint = new Paint();
                    filterPaint.setColorFilter(new ColorMatrixColorFilter(m));
                }
                layoutVideo();
            });
        }
        @JavascriptInterface public void screenshot() { main(MainActivity.this::screenshot); }
        @JavascriptInterface public void shuffle(boolean on) { main(() -> engine.shuffle(on)); }
        @JavascriptInterface public void queueAsk() { main(() -> js("window.onQueue&&onQueue(" + engine.queue() + ")")); }
        @JavascriptInterface public void queueMove(int from, int to) { main(() -> engine.move(from, to)); }
        @JavascriptInterface public void queueRemove(int i) { main(() -> engine.remove(i)); }
        @JavascriptInterface public void queueJump(int i) { main(() -> engine.jump(i)); }
        @JavascriptInterface public void subDelay(double seconds) {
            main(() -> engine.subtitleDelay((int) Math.round(seconds * 1000)));
        }
        /** Size as a fraction of the screen height; position as the gap left underneath. */
        @JavascriptInterface public void subStyle(float size, String color, float bottom) {
            main(() -> {
                if (video.getSubtitleView() == null) return;
                int text = Color.WHITE;
                try {
                    text = Color.parseColor(color);
                } catch (IllegalArgumentException ignored) {
                    text = Color.WHITE;
                }
                video.getSubtitleView().setApplyEmbeddedStyles(false);
                video.getSubtitleView().setStyle(new CaptionStyleCompat(text, Color.TRANSPARENT, Color.TRANSPARENT,
                        CaptionStyleCompat.EDGE_TYPE_OUTLINE, Color.BLACK, null));
                video.getSubtitleView().setFractionalTextSize(size);
                video.getSubtitleView().setBottomPaddingFraction(bottom);
            });
        }
        @JavascriptInterface public void pictureInPicture() {
            main(() -> {
                if (engine.secret()) toast("Not available for private videos");
                else pip();
            });
        }

        /** Both return the new level from 0 to 100. */
        @JavascriptInterface public synchronized int brightness(float change) {
            brightness = Math.max(0.01f, Math.min(1, brightness + change));
            float level = brightness;
            main(() -> {
                WindowManager.LayoutParams p = getWindow().getAttributes();
                p.screenBrightness = level;
                getWindow().setAttributes(p);
            });
            return Math.round(level * 100);
        }
        @JavascriptInterface public synchronized int volume(float change) {
            int max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
            if (volumeLevel < 0 || change == 0) {
                volumeLevel = (float) audio.getStreamVolume(AudioManager.STREAM_MUSIC) / max;
            }
            volumeLevel = Math.max(0, Math.min(1, volumeLevel + change));
            audio.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(volumeLevel * max), 0);
            return Math.round(volumeLevel * 100);
        }

        @JavascriptInterface public void share(String ids) {
            main(() -> {
                ArrayList<Uri> uris = new ArrayList<>();
                for (String id : strings(ids)) uris.add(uri(id));
                if (uris.isEmpty()) return;
                Intent intent = new Intent(uris.size() == 1 ? Intent.ACTION_SEND : Intent.ACTION_SEND_MULTIPLE)
                        .setType("video/*").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                if (uris.size() == 1) intent.putExtra(Intent.EXTRA_STREAM, uris.get(0));
                else intent.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
                startActivity(Intent.createChooser(intent, "Share video"));
            });
        }
        @JavascriptInterface public void remove(String ids) {
            main(() -> {
                List<String> list = strings(ids);
                if (Build.VERSION.SDK_INT >= 30) {
                    List<Uri> uris = new ArrayList<>();
                    for (String id : list) uris.add(uri(id));
                    ask(MediaStore.createTrashRequest(getContentResolver(), uris, true),
                            () -> done("Moved to Trash"), null);
                } else {
                    delete(list, () -> done("Deleted"), null);
                }
            });
        }
        @JavascriptInterface public void untrash(String id) {
            main(() -> {
                if (Build.VERSION.SDK_INT < 30) return;
                List<Uri> one = new ArrayList<>();
                one.add(uri(id));
                ask(MediaStore.createTrashRequest(getContentResolver(), one, false), () -> done("Restored"), null);
            });
        }
        @JavascriptInterface public void deleteForever(String ids) {
            main(() -> delete(strings(ids), () -> done("Deleted"), null));
        }
        @JavascriptInterface public void rename(String id, String name) { main(() -> MainActivity.this.rename(id, name)); }

        @JavascriptInterface public boolean hasPin() { return vault.hasPin(); }
        @JavascriptInterface public String unlock(String pin) {
            String problem = vault.unlock(pin);
            if (problem.isEmpty()) main(() -> getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE));
            return problem;
        }
        @JavascriptInterface public void lock() {
            vault.unlocked = false;
            thumbs.evictAll();
            main(() -> getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE));
        }
        @JavascriptInterface public String vaultList() { return vault.list(); }
        @JavascriptInterface public void hide(String ids) { main(() -> MainActivity.this.hide(strings(ids))); }
        @JavascriptInterface public void restore(String ids) { main(() -> MainActivity.this.restore(strings(ids))); }
        @JavascriptInterface public void vaultDelete(String id) {
            if (vault.unlocked) {
                vault.remove(id);
                main(() -> done("Deleted"));
            }
        }
    }
}
