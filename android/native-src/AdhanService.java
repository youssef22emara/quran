package com.nouralhayat.eg;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import java.io.File;

// يشغّل الأذان كاملًا مع زر إيقاف
public class AdhanService extends Service {

    private static final String CHANNEL = "adhan_playing";
    private static final String STOP = "com.nouralhayat.eg.STOP_ADHAN";
    private static final int ID = 4001;

    private MediaPlayer player;
    private AudioFocusRequest focus;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null || STOP.equals(intent.getAction())) {
            stopForeground(STOP_FOREGROUND_REMOVE);
            getSystemService(NotificationManager.class).cancel(ID);
            stopSelf();
            return START_NOT_STICKY;
        }
        String title = intent.getStringExtra("title");
        boolean fajr = intent.getBooleanExtra("fajr", false);

        NotificationChannel channel = new NotificationChannel(CHANNEL, "الأذان", NotificationManager.IMPORTANCE_HIGH);
        channel.setSound(null, null);
        getSystemService(NotificationManager.class).createNotificationChannel(channel);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(ID, notification(title, true), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(ID, notification(title, true));
        }
        release();

        AudioManager audio = getSystemService(AudioManager.class);
        // الهاتف الصامت أو الهزاز: إشعار فقط
        if (audio.getRingerMode() != AudioManager.RINGER_MODE_NORMAL) {
            finish(title);
            return START_NOT_STICKY;
        }
        try {
            AudioAttributes attributes = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build();
            focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                .setAudioAttributes(attributes)
                .build();
            audio.requestAudioFocus(focus);

            player = new MediaPlayer();
            player.setAudioAttributes(attributes);
            player.setWakeMode(getApplicationContext(), PowerManager.PARTIAL_WAKE_LOCK);
            SharedPreferences prefs = AdhanScheduler.prefs(this);
            String file = prefs.getString(fajr ? "fajr" : "normal", "");
            if (!file.isEmpty() && new File(file).exists()) {
                player.setDataSource(file);
            } else if (!fajr) {
                try (AssetFileDescriptor fd = getResources().openRawResourceFd(R.raw.adhan)) {
                    player.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
                }
            } else {
                // لا يوجد أذان فجر بعد: صوت تنبيه الهاتف
                player.setDataSource(this, RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION));
            }
            player.setOnCompletionListener((done) -> finish(title));
            player.setOnErrorListener((failed, what, extra) -> {
                finish(title);
                return true;
            });
            player.prepare();
            player.start();
        } catch (Exception error) {
            android.util.Log.e("Adhan", "playback failed", error);
            finish(title);
        }
        return START_NOT_STICKY;
    }

    private Notification notification(String title, boolean playing) {
        PendingIntent open = PendingIntent.getActivity(this, 0,
            getPackageManager().getLaunchIntentForPackage(getPackageName()), PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder builder = new Notification.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_nh)
            .setContentTitle(title)
            .setContentText("حي على الصلاة، حي على الفلاح")
            .setCategory(Notification.CATEGORY_ALARM)
            .setContentIntent(open);
        if (playing) {
            PendingIntent stop = PendingIntent.getService(this, 1,
                new Intent(this, AdhanService.class).setAction(STOP), PendingIntent.FLAG_IMMUTABLE);
            builder.setDeleteIntent(stop)
                .addAction(new Notification.Action.Builder(null, "إيقاف الأذان", stop).build());
        }
        return builder.build();
    }

    // انتهى الصوت: يبقى الإشعار بلا زر الإيقاف
    private void finish(String title) {
        release();
        stopForeground(STOP_FOREGROUND_DETACH);
        getSystemService(NotificationManager.class).notify(ID, notification(title, false));
        stopSelf();
    }

    private void release() {
        if (player != null) {
            player.release();
            player = null;
        }
        if (focus != null) {
            getSystemService(AudioManager.class).abandonAudioFocusRequest(focus);
            focus = null;
        }
    }

    @Override
    public void onDestroy() {
        release();
        super.onDestroy();
    }
}
