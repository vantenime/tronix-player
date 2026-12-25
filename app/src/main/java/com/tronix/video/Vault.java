package com.tronix.video;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.UUID;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/**
 * The private folder. Files live in the app's own storage, which other apps cannot read.
 * The PIN is stored only as a salted hash.
 */
final class Vault {
    private final Context context;
    private final SharedPreferences prefs;
    boolean unlocked;

    Vault(Context context) {
        this.context = context;
        prefs = context.getSharedPreferences("vault", Context.MODE_PRIVATE);
    }

    boolean hasPin() {
        return prefs.contains("hash");
    }

    private static byte[] hash(String pin, byte[] salt) throws Exception {
        PBEKeySpec spec = new PBEKeySpec(pin.toCharArray(), salt, 120000, 256);
        return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
    }

    /** Returns "" when unlocked, otherwise the reason it stayed locked. */
    String unlock(String pin) {
        try {
            if (!pin.matches("\\d{4,8}")) return "Use 4 to 8 digits";
            if (!hasPin()) {
                byte[] salt = new byte[16];
                new SecureRandom().nextBytes(salt);
                prefs.edit().putString("salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                        .putString("hash", Base64.encodeToString(hash(pin, salt), Base64.NO_WRAP)).apply();
                unlocked = true;
                return "";
            }
            long wait = prefs.getLong("until", 0) - System.currentTimeMillis();
            if (wait > 0) return "Too many tries. Wait " + (wait / 1000 + 1) + " seconds";
            byte[] salt = Base64.decode(prefs.getString("salt", ""), Base64.NO_WRAP);
            byte[] saved = Base64.decode(prefs.getString("hash", ""), Base64.NO_WRAP);
            if (MessageDigest.isEqual(saved, hash(pin, salt))) {
                prefs.edit().remove("tries").remove("until").apply();
                unlocked = true;
                return "";
            }
            int tries = prefs.getInt("tries", 0) + 1;
            prefs.edit().putInt("tries", tries)
                    .putLong("until", tries % 5 == 0 ? System.currentTimeMillis() + 30000 : 0).apply();
            return "Wrong PIN";
        } catch (Exception e) {
            return "Could not check the PIN";
        }
    }

    private synchronized JSONArray index() {
        try {
            return new JSONArray(prefs.getString("files", "[]"));
        } catch (Exception e) {
            return new JSONArray();
        }
    }

    private synchronized void write(JSONArray files) {
        prefs.edit().putString("files", files.toString()).commit();
    }

    String list() {
        return unlocked ? index().toString() : "[]";
    }

    File file(String id) {
        JSONArray files = index();
        for (int i = 0; i < files.length(); i++) {
            JSONObject f = files.optJSONObject(i);
            if (f.optString("id").equals(id)) return new File(folder(), f.optString("stored"));
        }
        return null;
    }

    String name(String id) {
        JSONArray files = index();
        for (int i = 0; i < files.length(); i++) {
            JSONObject f = files.optJSONObject(i);
            if (f.optString("id").equals(id)) return f.optString("file");
        }
        return "video.mp4";
    }

    private File folder() {
        File f = new File(context.getFilesDir(), "vault");
        f.mkdirs();
        return f;
    }

    /** Copies a video in and returns its new id. The original is removed by the caller. */
    String add(Uri source, String name, long size, long seconds) throws Exception {
        if (folder().getUsableSpace() < size + 50_000_000L) throw new IOException("Not enough free space");
        String id = "v" + UUID.randomUUID().toString().replace("-", "");
        int dot = name.lastIndexOf('.');
        String stored = id + (dot < 0 ? ".mp4" : name.substring(dot));
        File target = new File(folder(), stored);
        try (InputStream in = context.getContentResolver().openInputStream(source);
             OutputStream out = new FileOutputStream(target)) {
            if (copy(in, out) < size) throw new IOException("Copy was incomplete");
        } catch (Exception e) {
            target.delete();
            throw e;
        }
        synchronized (this) {
            write(index().put(new JSONObject().put("id", id).put("stored", stored).put("file", name)
                    .put("size", target.length()).put("dur", seconds)));
        }
        return id;
    }

    synchronized void remove(String id) {
        JSONArray files = index(), kept = new JSONArray();
        for (int i = 0; i < files.length(); i++) {
            JSONObject f = files.optJSONObject(i);
            if (f.optString("id").equals(id)) new File(folder(), f.optString("stored")).delete();
            else kept.put(f);
        }
        write(kept);
    }

    static long copy(InputStream in, OutputStream out) throws IOException {
        byte[] buffer = new byte[1 << 17];
        long total = 0;
        for (int n; (n = in.read(buffer)) > 0; total += n) out.write(buffer, 0, n);
        return total;
    }
}
