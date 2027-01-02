package com.nouralhayat.eg;

import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Adhan")
public class AdhanPlugin extends Plugin {

    @PluginMethod
    public void schedule(PluginCall call) {
        JSArray items = call.getArray("items", new JSArray());
        AdhanScheduler.schedule(getContext(), items.toString());
        call.resolve();
    }

    // مسارات ملفات الأذان المنزّلة، والفارغ يعني الصوت المرفق مع التطبيق
    @PluginMethod
    public void setSounds(PluginCall call) {
        AdhanScheduler.prefs(getContext()).edit()
            .putString("normal", call.getString("normal", ""))
            .putString("fajr", call.getString("fajr", ""))
            .apply();
        call.resolve();
    }

    @PluginMethod
    public void test(PluginCall call) {
        boolean fajr = Boolean.TRUE.equals(call.getBoolean("fajr", false));
        AdhanReceiver.play(getContext(), fajr ? "تجربة أذان الفجر" : "تجربة الأذان", fajr);
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new android.content.Intent(getContext(), AdhanService.class));
        call.resolve();
    }
}
