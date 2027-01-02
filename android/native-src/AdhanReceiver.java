package com.nouralhayat.eg;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class AdhanReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        // منبّه تأخر كثيرًا (هاتف كان مغلقًا) لا يؤذّن
        long at = intent.getLongExtra("at", 0);
        if (at > 0 && System.currentTimeMillis() - at > 10 * 60 * 1000) return;
        play(context, intent.getStringExtra("title"), intent.getBooleanExtra("fajr", false));
    }

    static void play(Context context, String title, boolean fajr) {
        try {
            context.startForegroundService(new Intent(context, AdhanService.class)
                .putExtra("title", title)
                .putExtra("fajr", fajr));
        } catch (Exception error) {
            android.util.Log.e("Adhan", "cannot start service", error);
        }
    }
}
