package com.ronan.prwork;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "FloatingBridge")
public class FloatingBridgePlugin extends Plugin {

    public static final String ACTION_COMMAND =
        "com.ronan.prwork.FLOATING_COMMAND";

    private BroadcastReceiver receiver;

    @Override
    public void load() {
        receiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                String command = intent.getStringExtra("command");

                if (command != null) {
                    JSObject data = new JSObject();
                    data.put("command", command);
                    notifyListeners("floatingCommand", data);
                }
            }
        };

        IntentFilter filter = new IntentFilter(ACTION_COMMAND);

        if (Build.VERSION.SDK_INT >= 33) {
            getContext().registerReceiver(
                receiver, filter, Context.RECEIVER_NOT_EXPORTED
            );
        } else {
            getContext().registerReceiver(receiver, filter);
        }
    }

    @PluginMethod
    public void startFloating(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M
                && !Settings.canDrawOverlays(getContext())) {

            Intent intent = new Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:" + getContext().getPackageName())
            );

            getActivity().startActivity(intent);

            JSObject result = new JSObject();
            result.put("permissionRequired", true);
            call.resolve(result);
            return;
        }

        Intent service = new Intent(getContext(), FloatingService.class);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getContext().startForegroundService(service);
        } else {
            getContext().startService(service);
        }

        JSObject result = new JSObject();
        result.put("permissionRequired", false);
        call.resolve(result);
    }

    @PluginMethod
    public void stopFloating(PluginCall call) {
        Intent service = new Intent(getContext(), FloatingService.class);
        getContext().stopService(service);
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (receiver != null) {
            getContext().unregisterReceiver(receiver);
            receiver = null;
        }
    }
}