package com.butr.music;

import android.app.Activity;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.database.ContentObserver;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.media.MediaScannerConnection;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

/** Shows the app screen. Playback itself lives in Player. */
public class MainActivity extends Activity implements Player.Listener {
    private final Handler handler = new Handler(Looper.getMainLooper());
    private WebView web;
    private Player player;

    /* Android updates its library by itself; this tells the screen when it has. */
    private final Runnable reload = () -> js("onLibrary()");
    private final ContentObserver observer = new ContentObserver(handler) {
        @Override
        public void onChange(boolean selfChange) {
            handler.removeCallbacks(reload);
            handler.postDelayed(reload, 1500);
        }
    };

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        player = Player.get(this);
        player.listener = this;
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.addJavascriptInterface(new Bridge(), "Native");
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setBackgroundColor(Color.rgb(10, 10, 11));
        web.setWebViewClient(new WebViewClient() {
            /* Cover art is loaded like a web image, off the screen thread. */
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!"art.butr".equals(request.getUrl().getHost())) return null;
                return artwork(request.getUrl().getLastPathSegment());
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                recreate();
                return true;
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
        getContentResolver().registerContentObserver(
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, true, observer);
        if (!Library.allowed(this)) requestPermissions(new String[]{Library.PERMISSION}, 1);
    }

    @Override
    protected void onResume() {
        super.onResume();
        js("window.onLibrary&&onLibrary()");
        onState(player.state());
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        js("onLibrary()");
    }

    @Override
    public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        js("onRotate()");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("goBack()", handled -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        getContentResolver().unregisterContentObserver(observer);
        if (player.listener == this) player.listener = null;
        super.onDestroy();
    }

    @Override
    public void onState(String json) {
        js("window.onState&&onState(" + json + ")");
    }

    @Override
    public void onMessage(String text) {
        js("window.onMessage&&onMessage(" + JSONObject.quote(text) + ")");
    }

    private void js(String code) {
        handler.post(() -> web.evaluateJavascript(code, null));
    }

    private WebResourceResponse artwork(String id) {
        Bitmap bitmap = null;
        try {
            bitmap = Library.art(this, Long.parseLong(id), 640);
        } catch (NumberFormatException ignored) {
            bitmap = null;
        }
        if (bitmap == null) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "No art", null,
                    new ByteArrayInputStream(new byte[0]));
        }
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        bitmap.compress(Bitmap.CompressFormat.JPEG, 85, out);
        return new WebResourceResponse("image/jpeg", null, new ByteArrayInputStream(out.toByteArray()));
    }

    private static List<Long> ids(String json) {
        List<Long> out = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length(); i++) out.add(a.getLong(i));
        } catch (Exception ignored) {
            out.clear();
        }
        return out;
    }

    /** Looks through shared storage for audio Android has not listed yet. */
    private static void findAudio(File folder, int depth, List<String> out) {
        File[] files = folder.listFiles();
        if (files == null || depth > 8 || out.size() > 20000 || new File(folder, ".nomedia").exists()) return;
        for (File f : files) {
            String name = f.getName().toLowerCase();
            if (f.isDirectory()) {
                if (!name.startsWith(".") && !(depth == 0 && name.equals("android"))) findAudio(f, depth + 1, out);
            } else if (name.matches(".*\\.(mp3|m4a|flac|wav|ogg|opus|aac|wma|mid|amr)")) {
                out.add(f.getAbsolutePath());
            }
        }
    }

    private void rescanDevice() {
        new Thread(() -> {
            List<String> paths = new ArrayList<>();
            findAudio(Environment.getExternalStorageDirectory(), 0, paths);
            if (paths.isEmpty()) {
                js("onScanned()");
                return;
            }
            AtomicInteger left = new AtomicInteger(paths.size());
            MediaScannerConnection.scanFile(getApplicationContext(), paths.toArray(new String[0]), null,
                    (path, uri) -> {
                        if (left.decrementAndGet() == 0) js("onScanned()");
                    });
        }).start();
    }

    public class Bridge {
        private void main(Runnable r) {
            handler.post(r);
        }

        @JavascriptInterface public String scan() { return Library.json(MainActivity.this); }
        @JavascriptInterface public boolean allowed() { return Library.allowed(MainActivity.this); }
        @JavascriptInterface public void askAccess() {
            main(() -> requestPermissions(new String[]{Library.PERMISSION}, 1));
        }
        @JavascriptInterface public int position() { return player.position(); }
        @JavascriptInterface public void ready() { main(() -> onState(player.state())); }
        @JavascriptInterface public void playFrom(String id, String list) {
            main(() -> player.playFrom(Long.parseLong(id), ids(list)));
        }
        @JavascriptInterface public void jump(String id) { main(() -> player.jump(Long.parseLong(id))); }
        @JavascriptInterface public void toggle() { main(player::toggle); }
        @JavascriptInterface public void next() { main(player::next); }
        @JavascriptInterface public void prev() { main(player::previous); }
        @JavascriptInterface public void seek(int seconds) { main(() -> player.seek(seconds)); }
        @JavascriptInterface public void shuffle() { main(player::toggleShuffle); }
        @JavascriptInterface public void setShuffle(boolean on) { main(() -> player.setShuffle(on)); }
        @JavascriptInterface public void initFavs(String list) { main(() -> player.initFavourites(ids(list))); }
        @JavascriptInterface public void toggleFav(String id) { main(() -> player.toggleFavourite(Long.parseLong(id))); }
        @JavascriptInterface public void reorder(String list) { main(() -> player.reorderUpNext(ids(list))); }
        @JavascriptInterface public void resetOrder() { main(player::resetOrder); }
        @JavascriptInterface public void queueClosed() { main(player::forgetOriginal); }
        @JavascriptInterface public void repeat() { main(player::cycleRepeat); }
        @JavascriptInterface public void enqueue(String id, boolean first) {
            main(() -> player.enqueue(Long.parseLong(id), first));
        }
        @JavascriptInterface public void dequeue(int i) { main(() -> player.dequeue(i)); }
        @JavascriptInterface public void setHidden(String list) {
            main(() -> player.setHidden(new HashSet<>(ids(list))));
        }
        @JavascriptInterface public void eq(int band, int db) { main(() -> player.setEq(band, db)); }
        @JavascriptInterface public void sleep(int minutes) { main(() -> player.setSleep(minutes)); }
        @JavascriptInterface public void rescanDevice() { MainActivity.this.rescanDevice(); }

        @JavascriptInterface
        public boolean landscape() {
            return getResources().getConfiguration().orientation == Configuration.ORIENTATION_LANDSCAPE;
        }

        @JavascriptInterface
        public boolean systemDark() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                    == Configuration.UI_MODE_NIGHT_YES;
        }

        @JavascriptInterface
        public void look(boolean dark, boolean rotate, String accent) {
            main(() -> {
                int colour = Color.WHITE;
                try {
                    colour = Color.parseColor(accent);
                } catch (IllegalArgumentException ignored) {
                    colour = Color.WHITE;
                }
                player.setLook(dark, colour);
                int bar = dark ? Color.rgb(10, 10, 11) : Color.rgb(242, 241, 239);
                getWindow().setStatusBarColor(bar);
                getWindow().setNavigationBarColor(bar);
                int light = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : light);
                setRequestedOrientation(rotate
                        ? ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED
                        : ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
            });
        }
    }
}
