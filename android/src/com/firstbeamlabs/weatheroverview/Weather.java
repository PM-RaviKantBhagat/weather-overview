package com.firstbeamlabs.weatheroverview;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;

// Home city, the hourly background check, the widget and rain/AQI notifications.
// Everything stays on the phone; the app only reads the public weather summary.
final class Weather {
    static final String BASE = "https://weather-overview-fawn.vercel.app";
    private static final int JOB_ID = 42;
    private static final String CHANNEL = "alerts";

    private Weather() { }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("wo", Context.MODE_PRIVATE); }

    static void setHome(Context c, String q, String label, String lang) {
        prefs(c).edit().putString("q", q).putString("label", label).putString("lang", "hi".equals(lang) ? "hi" : "en").apply();
        schedule(c, true);
    }

    static void setAlerts(Context c, boolean on) {
        prefs(c).edit().putBoolean("alerts", on).apply();
        schedule(c, true);
    }

    static boolean alertsOn(Context c) { return prefs(c).getBoolean("alerts", false); }

    // Hourly job while there is a widget or alerts are on; plus one run now when asked.
    static void schedule(Context c, boolean runNow) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        ComponentName svc = new ComponentName(c, WeatherJob.class);
        boolean needed = alertsOn(c) || hasWidgets(c);
        if (!needed) { js.cancel(JOB_ID); return; }
        js.schedule(new JobInfo.Builder(JOB_ID, svc)
                .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                .setPeriodic(60 * 60 * 1000L)
                .setPersisted(true)
                .build());
        if (runNow) {
            js.schedule(new JobInfo.Builder(JOB_ID + 1, svc)
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setOverrideDeadline(5000)
                    .build());
        }
    }

    static boolean hasWidgets(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        return m.getAppWidgetIds(new ComponentName(c, WeatherWidget.class)).length > 0;
    }

    // Runs on a background thread.
    static void refresh(Context c) throws Exception {
        SharedPreferences p = prefs(c);
        String q = p.getString("q", null);
        if (q == null) { drawWidgets(c); return; }
        String lang = p.getString("lang", "en");
        String url = BASE + "/api/weather?view=summary&q=" + URLEncoder.encode(q, "UTF-8") + ("hi".equals(lang) ? "&lang=hi" : "");
        HttpURLConnection con = (HttpURLConnection) new URL(url).openConnection();
        con.setConnectTimeout(10000);
        con.setReadTimeout(10000);
        try {
            if (con.getResponseCode() != 200) return;
            JSONObject s = new JSONObject(read(con.getInputStream()));
            p.edit().putString("last", s.toString()).apply();
            drawWidgets(c);
            if (alertsOn(c)) notifyIfNeeded(c, s, lang);
        } finally {
            con.disconnect();
        }
    }

    private static String read(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        return out.toString("UTF-8");
    }

    static void drawWidgets(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, WeatherWidget.class));
        if (ids.length == 0) return;
        SharedPreferences p = prefs(c);
        boolean hi = "hi".equals(p.getString("lang", "en"));
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        Intent open = new Intent(c, MainActivity.class);
        String q = p.getString("q", null);
        if (q != null) open.setData(Uri.parse(BASE + "/?city=" + Uri.encode(q)));
        v.setOnClickPendingIntent(R.id.root, PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        try {
            JSONObject s = new JSONObject(p.getString("last", "{}"));
            if (s.has("name")) {
                v.setTextViewText(R.id.city, s.getString("name"));
                v.setTextViewText(R.id.temp, Math.round(s.getDouble("temp")) + "°");
                v.setTextViewText(R.id.cond, s.optString("condition") + (s.isNull("high") ? "" : "\n" + Math.round(s.getDouble("high")) + "° / " + Math.round(s.getDouble("low")) + "°"));
                v.setTextViewText(R.id.aqi, s.isNull("aqi") ? "" : "AQI " + s.getInt("aqi") + " · " + aqiName(s.getInt("aqi"), hi));
                JSONObject r = s.optJSONObject("rainSoon");
                v.setTextViewText(R.id.rain, r == null ? "" : (hi ? "☔ बारिश " : "☔ Rain ") + hourText(r.optString("time"), hi) + " (" + r.optInt("chance") + "%)");
            }
        } catch (Exception ignored) { }
        m.updateAppWidget(ids, v);
    }

    private static void notifyIfNeeded(Context c, JSONObject s, String lang) throws Exception {
        boolean hi = "hi".equals(lang);
        SharedPreferences p = prefs(c);
        String name = s.optString("name");
        String day = s.optString("localTime").length() >= 10 ? s.optString("localTime").substring(0, 10) : "";
        JSONObject r = s.optJSONObject("rainSoon");
        if (r != null) {
            String key = "rain:" + r.optString("date") + r.optString("time");
            if (!key.equals(p.getString("sentRain", ""))) {
                String t = hourText(r.optString("time"), hi);
                post(c, 1, hi ? name + " में लगभग " + t + " बारिश की उम्मीद (" + r.optInt("chance") + "% संभावना)। छाता साथ रखें।"
                        : "Rain expected around " + t + " in " + name + " (" + r.optInt("chance") + "% chance). Carry an umbrella.");
                p.edit().putString("sentRain", key).apply();
            }
        }
        if (!s.isNull("aqi") && s.getInt("aqi") > 150 && !day.equals(p.getString("sentAqi", ""))) {
            int a = s.getInt("aqi");
            post(c, 2, hi ? name + " में हवा " + aqiName(a, true) + " है (AQI " + a + ")। बाहर मास्क पहनें।"
                    : "Air quality in " + name + " is " + aqiName(a, false) + " (AQI " + a + "). Wear a mask outdoors.");
            p.edit().putString("sentAqi", day).apply();
        }
    }

    private static void post(Context c, int id, String text) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 33 && !nm.areNotificationsEnabled()) return;
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Rain and air quality alerts", NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, CHANNEL);
        } else {
            b = new Notification.Builder(c);
        }
        PendingIntent open = PendingIntent.getActivity(c, id, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        nm.notify(id, b.setSmallIcon(android.R.drawable.ic_dialog_info)
                .setContentTitle("Weather Overview")
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setContentIntent(open)
                .setAutoCancel(true)
                .build());
    }

    static String aqiName(int v, boolean hi) {
        String[] en = {"Good", "Moderate", "Unhealthy for sensitive groups", "Unhealthy", "Very unhealthy", "Hazardous"};
        String[] h = {"अच्छी", "मध्यम", "संवेदनशील लोगों के लिए हानिकारक", "हानिकारक", "बहुत हानिकारक", "ख़तरनाक"};
        int i = v <= 50 ? 0 : v <= 100 ? 1 : v <= 150 ? 2 : v <= 200 ? 3 : v <= 300 ? 4 : 5;
        return hi ? h[i] : en[i];
    }

    static String hourText(String hhmm, boolean hi) {
        int h;
        try { h = Integer.parseInt(hhmm.substring(0, 2)); } catch (Exception e) { return hhmm; }
        if (hi) return h == 0 ? "रात 12" : h < 12 ? "सुबह " + h : h == 12 ? "दोपहर 12" : h < 16 ? "दोपहर " + (h - 12) : h < 19 ? "शाम " + (h - 12) : "रात " + (h - 12);
        return h == 0 ? "12 am" : h < 12 ? h + " am" : h == 12 ? "12 pm" : (h - 12) + " pm";
    }
}
