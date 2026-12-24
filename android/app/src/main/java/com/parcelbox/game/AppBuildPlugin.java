package com.parcelbox.game;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import android.content.pm.ApplicationInfo;
import android.content.Intent;
import android.net.Uri;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;
import com.google.android.play.core.review.ReviewManagerFactory;

@CapacitorPlugin(name = "AppBuild")
public class AppBuildPlugin extends Plugin {
    @PluginMethod
    public void getBuildInfo(PluginCall call) {
        JSObject result = new JSObject();
        boolean debug = (getContext().getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        result.put("debug", debug);
        call.resolve(result);
    }

    @PluginMethod
    public void checkUpdate(PluginCall call) {
        var manager = AppUpdateManagerFactory.create(getContext());
        manager.getAppUpdateInfo().addOnSuccessListener(info -> {
            int status = info.updateAvailability();
            if (status == UpdateAvailability.UNKNOWN) {
                call.reject("Unknown update status");
                return;
            }
            boolean resume = status == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS;
            boolean available = resume || status == UpdateAvailability.UPDATE_AVAILABLE;
            JSObject result = new JSObject();
            result.put("code", available ? info.availableVersionCode() : 0);
            result.put("resume", resume);
            if (available && (resume || call.getBoolean("start", false)) &&
                info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                try {
                    result.put("started", manager.startUpdateFlowForResult(info, getActivity(),
                        AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build(), 6421));
                } catch (Exception error) {
                    call.reject("Could not start update", error);
                    return;
                }
            }
            call.resolve(result);
        }).addOnFailureListener(error -> call.reject("Play unavailable", error));
    }

    @PluginMethod
    public void openStore(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                Uri url = Uri.parse("https://play.google.com/store/apps/details?id=" + getContext().getPackageName());
                getActivity().startActivity(new Intent(Intent.ACTION_VIEW, url));
                call.resolve();
            } catch (Exception error) { call.reject("Store unavailable", error); }
        });
    }

    @PluginMethod
    public void review(PluginCall call) {
        var manager = ReviewManagerFactory.create(getContext());
        manager.requestReviewFlow().addOnSuccessListener(info ->
            manager.launchReviewFlow(getActivity(), info).addOnCompleteListener(task -> call.resolve())
        ).addOnFailureListener(error -> call.reject("Review unavailable", error));
    }

    @PluginMethod
    public void share(PluginCall call) {
        String message = call.getString("message", "");
        Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, message);
        getActivity().runOnUiThread(() -> {
            try {
                getActivity().startActivity(Intent.createChooser(send, "Share delivery"));
                call.resolve();
            } catch (Exception error) { call.reject("Sharing unavailable", error); }
        });
    }
}
