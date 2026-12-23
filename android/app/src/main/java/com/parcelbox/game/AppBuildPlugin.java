package com.parcelbox.game;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import android.content.pm.ApplicationInfo;

@CapacitorPlugin(name = "AppBuild")
public class AppBuildPlugin extends Plugin {
    @PluginMethod
    public void getBuildInfo(PluginCall call) {
        JSObject result = new JSObject();
        boolean debug = (getContext().getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        result.put("debug", debug);
        call.resolve(result);
    }
}
