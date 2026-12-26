package com.butr.music;

import android.Manifest;
import android.content.ContentUris;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Size;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Reads the phone's audio library. */
final class Library {
    static final String PERMISSION = Build.VERSION.SDK_INT >= 33
            ? Manifest.permission.READ_MEDIA_AUDIO : Manifest.permission.READ_EXTERNAL_STORAGE;

    static boolean allowed(Context c) {
        return c.checkSelfPermission(PERMISSION) == PackageManager.PERMISSION_GRANTED;
    }

    static Uri uri(long id) {
        return ContentUris.withAppendedId(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI, id);
    }

    static String json(Context context) {
        JSONArray out = new JSONArray();
        if (!allowed(context)) return "[]";
        List<String> columns = new ArrayList<>();
        columns.add(MediaStore.Audio.Media._ID);
        columns.add(MediaStore.Audio.Media.TITLE);
        columns.add(MediaStore.Audio.Media.ARTIST);
        columns.add(MediaStore.Audio.Media.ALBUM);
        columns.add(MediaStore.Audio.Media.DURATION);
        columns.add(MediaStore.Audio.Media.DISPLAY_NAME);
        columns.add(MediaStore.Audio.Media.RELATIVE_PATH);
        columns.add(MediaStore.Audio.Media.DATE_ADDED);
        if (Build.VERSION.SDK_INT >= 30) columns.add("genre");
        Map<Long, String> genres = Build.VERSION.SDK_INT >= 30 ? null : oldGenres(context);
        try (Cursor c = context.getContentResolver().query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                columns.toArray(new String[0]), null, null, null)) {
            while (c != null && c.moveToNext()) {
                JSONObject t = new JSONObject();
                t.put("id", c.getLong(0));
                t.put("title", c.getString(1));
                t.put("artist", c.getString(2));
                t.put("album", c.getString(3));
                t.put("dur", c.getLong(4) / 1000);
                t.put("file", c.getString(5));
                t.put("path", c.getString(6));
                t.put("added", c.getLong(7));
                t.put("genre", genres == null ? c.getString(8) : genres.get(c.getLong(0)));
                out.put(t);
            }
        } catch (Exception e) {
            return "[]";
        }
        return out.toString();
    }

    /** Android 10 has no genre column, so read the genre lists instead. */
    private static Map<Long, String> oldGenres(Context context) {
        Map<Long, String> map = new HashMap<>();
        try (Cursor g = context.getContentResolver().query(MediaStore.Audio.Genres.EXTERNAL_CONTENT_URI,
                new String[]{MediaStore.Audio.Genres._ID, MediaStore.Audio.Genres.NAME}, null, null, null)) {
            while (g != null && g.moveToNext()) {
                Uri members = MediaStore.Audio.Genres.Members.getContentUri("external", g.getLong(0));
                try (Cursor m = context.getContentResolver().query(members,
                        new String[]{MediaStore.Audio.Genres.Members.AUDIO_ID}, null, null, null)) {
                    while (m != null && m.moveToNext()) map.put(m.getLong(0), g.getString(1));
                }
            }
        } catch (Exception ignored) {
            return map;
        }
        return map;
    }

    /** All music, by title. Used when a widget is pressed before anything was chosen. */
    static List<Long> allMusic(Context context) {
        List<Long> ids = new ArrayList<>();
        if (!allowed(context)) return ids;
        try (Cursor c = context.getContentResolver().query(MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                new String[]{MediaStore.Audio.Media._ID}, MediaStore.Audio.Media.IS_MUSIC + " != 0",
                null, MediaStore.Audio.Media.TITLE)) {
            while (c != null && c.moveToNext()) ids.add(c.getLong(0));
        } catch (Exception ignored) {
            return ids;
        }
        return ids;
    }

    static Bitmap art(Context context, long id, int size) {
        try {
            return context.getContentResolver().loadThumbnail(uri(id), new Size(size, size), null);
        } catch (Exception e) {
            return null;
        }
    }
}
