
package com.ronan.prwork;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.IBinder;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.graphics.Color;
import android.graphics.Typeface;

public class FloatingService extends Service {

    private WindowManager windowManager;
    private View floatingView;
    private LinearLayout panel;
    private TextView statusText;
    private boolean expanded = false;

    private static final String CHANNEL_ID = "prwork_floating_channel";
    private static final int NOTIFICATION_ID = 2201;

    @Override
    public void onCreate() {
        super.onCreate();

        createNotificationChannel();
        startForegroundServiceNotification();
        showFloatingBubble();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "PR Work Assistant",
                NotificationManager.IMPORTANCE_LOW
            );

            NotificationManager manager =
                getSystemService(NotificationManager.class);

            manager.createNotificationChannel(channel);
        }
    }

    private void startForegroundServiceNotification() {
        Notification.Builder builder;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            builder = new Notification.Builder(this, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(this);
        }

        Notification notification = builder
            .setContentTitle("PR Work actif")
            .setContentText("Assistant flottant prÃªt")
            .setSmallIcon(R.mipmap.ic_launcher)
            .setOngoing(true)
            .build();

        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(
                NOTIFICATION_ID,
                notification,
                android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            );
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private void showFloatingBubble() {
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(12, 12, 12, 12);
        root.setBackgroundColor(Color.rgb(25, 25, 35));

        TextView bubble = new TextView(this);
        bubble.setText("PR");
        bubble.setTextColor(Color.WHITE);
        bubble.setTextSize(18);
        bubble.setTypeface(null, Typeface.BOLD);
        bubble.setGravity(Gravity.CENTER);
        bubble.setBackgroundColor(Color.rgb(90, 60, 220));
        bubble.setWidth(65);
        bubble.setHeight(65);

        panel = new LinearLayout(this);
        panel.setOrientation(LinearLayout.VERTICAL);
        panel.setPadding(10, 10, 10, 10);
        panel.setVisibility(View.GONE);

        TextView title = new TextView(this);
        title.setText("PR WORK V0.1.0");
        title.setTextColor(Color.WHITE);
        title.setTextSize(17);
        title.setTypeface(null, Typeface.BOLD);

        statusText = new TextView(this);
        statusText.setText("Assistant prÃªt");
        statusText.setTextColor(Color.WHITE);
        statusText.setPadding(0, 10, 0, 10);

        panel.addView(title);
        panel.addView(statusText);

        addControlButton("START", "Assistant démarré", "start");
        addControlButton("PAUSE", "Assistant en pause", "pause");
        addControlButton("GO", "Assistant repris", "go");

        Button stopButton = new Button(this);
        stopButton.setText("STOP / FERMER");
        stopButton.setOnClickListener(v -> {
            getSharedPreferences("PRWork", MODE_PRIVATE)
                .edit()
                .putBoolean("floating_enabled", false)
                .apply();
sendBotCommand("stop");
stopSelf();
            stopSelf();
        });
        panel.addView(stopButton);

        root.addView(bubble);
        root.addView(panel);

        WindowManager.LayoutParams params =
            new WindowManager.LayoutParams(
                WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.WRAP_CONTENT,
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                    ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                    : WindowManager.LayoutParams.TYPE_PHONE,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT
            );

        params.gravity = Gravity.TOP | Gravity.START;
        params.x = 20;
        params.y = 180;

        bubble.setOnClickListener(v -> {
            expanded = !expanded;
            panel.setVisibility(expanded ? View.VISIBLE : View.GONE);
        });

        bubble.setOnTouchListener(new View.OnTouchListener() {
            private int initialX;
            private int initialY;
            private float initialTouchX;
            private float initialTouchY;
            private boolean moved;

            @Override
            public boolean onTouch(View view, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initialX = params.x;
                        initialY = params.y;
                        initialTouchX = event.getRawX();
                        initialTouchY = event.getRawY();
                        moved = false;
                        return true;

                    case MotionEvent.ACTION_MOVE:
                        int dx = (int) (event.getRawX() - initialTouchX);
                        int dy = (int) (event.getRawY() - initialTouchY);

                        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                            moved = true;
                        }

                        params.x = initialX + dx;
                        params.y = initialY + dy;
                        windowManager.updateViewLayout(root, params);
                        return true;

                    case MotionEvent.ACTION_UP:
                        if (!moved) {
                            bubble.performClick();
                        }
                        return true;
                }
                return false;
            }
        });

        floatingView = root;
        windowManager.addView(floatingView, params);
    }

    private void addControlButton(
    String label,
    String message,
    String command
) {
    Button button = new Button(this);
    button.setText(label);

    button.setOnClickListener(v -> {
        statusText.setText(message);
        sendBotCommand(command);
    });

    panel.addView(button);
}

private void sendBotCommand(String command) {
    Intent intent = new Intent(FloatingBridgePlugin.ACTION_COMMAND);
    intent.setPackage(getPackageName());
    intent.putExtra("command", command);
    sendBroadcast(intent);
}

    @Override
    public void onDestroy() {
        super.onDestroy();

        if (windowManager != null && floatingView != null) {
            windowManager.removeView(floatingView);
            floatingView = null;
        }
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}

