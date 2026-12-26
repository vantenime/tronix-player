package com.butr.music;

import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.IBinder;

/** Keeps playback alive in the background and receives widget and notification buttons. */
public class PlaybackService extends Service {
    static final int ID = 1;
    static boolean running;

    static PendingIntent intent(Context context, String action) {
        Intent i = new Intent(context, PlaybackService.class).setAction(action);
        return PendingIntent.getForegroundService(context, action.hashCode(), i, PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        running = true;
        Player player = Player.get(this);
        startForeground(ID, player.notification(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        String action = intent == null ? null : intent.getAction();
        if ("toggle".equals(action)) player.toggle();
        else if ("next".equals(action)) player.next();
        else if ("prev".equals(action)) player.previous();
        else if ("fav".equals(action)) player.toggleFavourite(player.currentId());
        return START_NOT_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        if (!Player.get(this).isPlaying()) {
            stopForeground(STOP_FOREGROUND_REMOVE);
            stopSelf();
        }
    }

    @Override
    public void onDestroy() {
        running = false;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
