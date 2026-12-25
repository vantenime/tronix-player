package com.tronix.video;

import android.app.PendingIntent;
import android.content.Intent;

import androidx.media3.session.MediaSession;
import androidx.media3.session.MediaSessionService;

/** Gives Android the media notification and keeps background playback alive. */
public class PlaybackService extends MediaSessionService {
    private MediaSession session;

    @Override
    public void onCreate() {
        super.onCreate();
        session = new MediaSession.Builder(this, Engine.get(this).player)
                .setSessionActivity(PendingIntent.getActivity(this, 0,
                        new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE))
                .build();
        addSession(session);
    }

    @Override
    public MediaSession onGetSession(MediaSession.ControllerInfo controller) {
        return session;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        if (!session.getPlayer().getPlayWhenReady() || session.getPlayer().getMediaItemCount() == 0) stopSelf();
    }

    @Override
    public void onDestroy() {
        session.release();
        super.onDestroy();
    }
}
