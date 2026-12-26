package com.butr.music;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Bundle;
import android.os.SystemClock;
import android.text.TextPaint;
import android.text.TextUtils;
import android.widget.RemoteViews;

/** The three home screen widgets: 4x2 player, 4x1 bar and 2x2 cover. Black, white and the chosen accent. */
public class Widgets extends AppWidgetProvider {
    public static class Large extends Widgets { }
    public static class Bar extends Widgets { }
    public static class Art extends Widgets { }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        update(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int id, Bundle options) {
        update(context);
    }

    static void update(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null) return;
        push(context, manager, Large.class, R.layout.widget_large, 360, 180);
        push(context, manager, Bar.class, R.layout.widget_bar, 360, 80);
        push(context, manager, Art.class, R.layout.widget_art, 170, 180);
    }

    private static void push(Context context, AppWidgetManager manager, Class<?> type, int layout, int w, int h) {
        for (int id : manager.getAppWidgetIds(new ComponentName(context, type))) {
            Bundle o = manager.getAppWidgetOptions(id);
            int width = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0);
            int height = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
            manager.updateAppWidget(id, build(context, layout, width > 0 ? width : w, height > 0 ? height : h));
        }
    }

    private static final int PLAY = 0, PAUSE = 1, NEXT = 2, PREV = 3, HEART = 4;

    private static RemoteViews build(Context context, int layout, int w, int h) {
        Player p = Player.get(context);
        float d = context.getResources().getDisplayMetrics().density;
        int ink = p.dark ? 0xFFF5F5F4 : 0xFF111113;
        int dim = p.dark ? 0xFF9A9A9E : 0xFF6B6B70;
        // White on white or black on black would vanish, so a plain accent follows the text colour.
        int accent = p.accent == 0xFFFFFFFF || p.accent == 0xFF111113 ? ink : p.accent;
        int onAccent = luminance(accent) > 0.55f ? 0xFF111113 : 0xFFFFFFFF;

        RemoteViews v = new RemoteViews(context.getPackageName(), layout);
        v.setImageViewBitmap(R.id.bg, card(w, h, d, p.dark));
        v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(context, 0,
                new Intent(context, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));
        v.setImageViewBitmap(R.id.toggle, button(p.isPlaying() ? PAUSE : PLAY, onAccent, accent, d));
        v.setOnClickPendingIntent(R.id.toggle, PlaybackService.intent(context, "toggle"));
        v.setImageViewBitmap(R.id.next, button(NEXT, ink, 0, d));
        v.setOnClickPendingIntent(R.id.next, PlaybackService.intent(context, "next"));
        if (layout != R.layout.widget_bar) {
            v.setImageViewBitmap(R.id.prev, button(PREV, ink, 0, d));
            v.setOnClickPendingIntent(R.id.prev, PlaybackService.intent(context, "prev"));
        }

        if (layout == R.layout.widget_large) {
            v.setImageViewBitmap(R.id.art, cover(p, 220));
            v.setImageViewBitmap(R.id.title, text(context, p.title, true, 16, ink, w - 160, 22, d));
            v.setImageViewBitmap(R.id.artist, text(context, p.artist, false, 13, dim, w - 160, 18, d));
            v.setImageViewBitmap(R.id.heart, button(HEART, p.isFavourite() ? accent : dim,
                    p.isFavourite() ? 1 : 0, d));
            v.setOnClickPendingIntent(R.id.heart, PlaybackService.intent(context, "fav"));
            float done = p.durationSeconds() > 0 ? (float) p.position() / p.durationSeconds() : 0;
            v.setImageViewBitmap(R.id.progress, progress(w - 32, d, done, accent, p.dark));
        } else if (layout == R.layout.widget_bar) {
            v.setImageViewBitmap(R.id.art, cover(p, 140));
            v.setImageViewBitmap(R.id.title, text(context, p.title, true, 14, ink, w - 180, 20, d));
            v.setTextColor(R.id.time, dim);
            v.setChronometer(R.id.time, SystemClock.elapsedRealtime() - p.position() * 1000L, null, p.isPlaying());
        } else {
            v.setImageViewBitmap(R.id.art, cover(p, 320));
        }
        return v;
    }

    private static float luminance(int c) {
        return (0.299f * ((c >> 16) & 255) + 0.587f * ((c >> 8) & 255) + 0.114f * (c & 255)) / 255f;
    }

    private static Bitmap bitmap(float w, float h, float d) {
        return Bitmap.createBitmap(Math.max(1, Math.round(w * d)), Math.max(1, Math.round(h * d)),
                Bitmap.Config.ARGB_8888);
    }

    private static Bitmap text(Context context, String value, boolean bold, float size, int color,
                               int w, int h, float d) {
        Bitmap b = bitmap(w, h, d);
        TextPaint paint = new TextPaint(Paint.ANTI_ALIAS_FLAG);
        Typeface face;
        try {
            face = Typeface.createFromAsset(context.getAssets(), "outfit.ttf");
        } catch (RuntimeException e) {
            face = Typeface.SANS_SERIF;
        }
        paint.setTypeface(face);
        paint.setFontVariationSettings(bold ? "'wght' 600" : "'wght' 400");
        paint.setTextSize(size * d);
        paint.setColor(color);
        String line = TextUtils.ellipsize(value, paint, b.getWidth(), TextUtils.TruncateAt.END).toString();
        new Canvas(b).drawText(line, 0, (b.getHeight() - paint.ascent() - paint.descent()) / 2, paint);
        return b;
    }

    /** A rounded pane of frosted black or white. */
    private static Bitmap card(int w, int h, float d, boolean dark) {
        Bitmap b = bitmap(w, h, d);
        RectF r = new RectF(d, d, b.getWidth() - d, b.getHeight() - d);
        float round = 28 * d;
        Canvas c = new Canvas(b);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setColor(dark ? 0xE6121214 : 0xE6FAFAF9);
        c.drawRoundRect(r, round, round, paint);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(d);
        paint.setColor(dark ? 0x33FFFFFF : 0x22000000);
        c.drawRoundRect(r, round, round, paint);
        return b;
    }

    /** Transport buttons. A non-zero fill draws a round button; for the heart it fills the shape. */
    private static Bitmap button(int kind, int color, int fill, float d) {
        Bitmap b = bitmap(44, 44, d);
        Canvas c = new Canvas(b);
        c.scale(b.getWidth() / 44f, b.getHeight() / 44f);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        if (fill != 0 && kind != HEART) {
            paint.setColor(fill);
            c.drawCircle(22, 22, 21, paint);
        }
        paint.setColor(color);
        Path path = new Path();
        if (kind == PLAY) {
            triangle(path, 17, 13, 32, 22, 17, 31);
        } else if (kind == PAUSE) {
            path.addRoundRect(new RectF(15, 14, 20, 30), 2, 2, Path.Direction.CW);
            path.addRoundRect(new RectF(24, 14, 29, 30), 2, 2, Path.Direction.CW);
        } else if (kind == NEXT) {
            triangle(path, 13, 14, 25, 22, 13, 30);
            path.addRoundRect(new RectF(27, 14, 31, 30), 2, 2, Path.Direction.CW);
        } else if (kind == PREV) {
            triangle(path, 31, 14, 19, 22, 31, 30);
            path.addRoundRect(new RectF(13, 14, 17, 30), 2, 2, Path.Direction.CW);
        } else {
            path.moveTo(22, 32);
            path.cubicTo(8, 23, 10, 12, 17, 12);
            path.cubicTo(20, 12, 22, 15, 22, 15);
            path.cubicTo(22, 15, 24, 12, 27, 12);
            path.cubicTo(34, 12, 36, 23, 22, 32);
            path.close();
            if (fill == 0) {
                paint.setStyle(Paint.Style.STROKE);
                paint.setStrokeWidth(2);
            }
        }
        c.drawPath(path, paint);
        return b;
    }

    private static void triangle(Path path, float ax, float ay, float bx, float by, float cx, float cy) {
        path.moveTo(ax, ay);
        path.lineTo(bx, by);
        path.lineTo(cx, cy);
        path.close();
    }

    private static Bitmap progress(int w, float d, float done, int accent, boolean dark) {
        Bitmap b = bitmap(w, 6, d);
        Canvas c = new Canvas(b);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        float round = b.getHeight() / 2f;
        paint.setColor(dark ? 0x30FFFFFF : 0x22000000);
        c.drawRoundRect(new RectF(0, 0, b.getWidth(), b.getHeight()), round, round, paint);
        paint.setColor(accent);
        float end = Math.max(b.getHeight(), b.getWidth() * Math.min(1, done));
        c.drawRoundRect(new RectF(0, 0, end, b.getHeight()), round, round, paint);
        return b;
    }

    /** Album art with rounded corners, or a record on a grey tile when there is none. */
    private static Bitmap cover(Player p, int size) {
        Bitmap out = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas c = new Canvas(out);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        RectF r = new RectF(0, 0, size, size);
        float round = size * 0.18f;
        if (p.art != null) {
            BitmapShader shader = new BitmapShader(p.art, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
            float scale = (float) size / Math.min(p.art.getWidth(), p.art.getHeight());
            Matrix m = new Matrix();
            m.setScale(scale, scale);
            m.postTranslate((size - p.art.getWidth() * scale) / 2, (size - p.art.getHeight() * scale) / 2);
            shader.setLocalMatrix(m);
            paint.setShader(shader);
            c.drawRoundRect(r, round, round, paint);
        } else {
            paint.setColor(0xFF232326);
            c.drawRoundRect(r, round, round, paint);
            paint.setColor(0xFF0C0C0D);
            c.drawCircle(size / 2f, size / 2f, size * 0.34f, paint);
            paint.setColor(0xFFF5F5F4);
            c.drawCircle(size / 2f, size / 2f, size * 0.11f, paint);
            paint.setColor(0xFF232326);
            c.drawCircle(size / 2f, size / 2f, size * 0.025f, paint);
        }
        return out;
    }
}
