package com.nouralhayat.eg;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

// منبّهات دقيقة لأوقات الصلاة، وتُحفظ لإعادة ضبطها بعد إعادة تشغيل الهاتف
final class AdhanScheduler {

    static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences("adhan", Context.MODE_PRIVATE);
    }

    static void schedule(Context context, String json) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        try {
            JSONArray old = new JSONArray(prefs(context).getString("items", "[]"));
            for (int i = 0; i < old.length(); i++) {
                alarms.cancel(intent(context, old.getJSONObject(i)));
            }
            JSONArray items = new JSONArray(json);
            for (int i = 0; i < items.length(); i++) {
                JSONObject item = items.getJSONObject(i);
                long at = item.getLong("at");
                if (at <= System.currentTimeMillis()) continue;
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarms.canScheduleExactAlarms()) {
                    alarms.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent(context, item));
                } else {
                    alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, intent(context, item));
                }
            }
            prefs(context).edit().putString("items", json).apply();
        } catch (Exception error) {
            android.util.Log.e("Adhan", "schedule failed", error);
        }
    }

    private static PendingIntent intent(Context context, JSONObject item) {
        Intent intent = new Intent(context, AdhanReceiver.class)
            .putExtra("title", item.optString("title"))
            .putExtra("fajr", item.optBoolean("fajr"))
            .putExtra("at", item.optLong("at"));
        return PendingIntent.getBroadcast(context, item.optInt("id"), intent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
