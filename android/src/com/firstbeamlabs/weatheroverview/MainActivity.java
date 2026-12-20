package com.firstbeamlabs.weatheroverview;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.FileOutputStream;

// Loads the live web app, so the app updates whenever the site is redeployed.
public class MainActivity extends Activity {
    private static final String HOME = "https://weather-overview-fawn.vercel.app/?source=android";
    private static final String HOST = "weather-overview-fawn.vercel.app";
    private static final int LOCATION_REQ = 1;
    private static final int NOTIFY_REQ = 2;

    private WebView web;
    private GeolocationPermissions.Callback pendingGeo;
    private String pendingOrigin;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFF131A42);
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setGeolocationEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                Uri u = req.getUrl();
                if (HOST.equals(u.getHost()) && "https".equals(u.getScheme())) return false;
                // Links to other sites (e.g. WeatherAPI.com) open in the phone's browser.
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback cb) {
                if (!origin.contains(HOST)) { cb.invoke(origin, false, false); return; }
                if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                        || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    cb.invoke(origin, true, false);
                } else {
                    pendingGeo = cb;
                    pendingOrigin = origin;
                    requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                            Manifest.permission.ACCESS_COARSE_LOCATION}, LOCATION_REQ);
                }
            }
        });

        web.addJavascriptInterface(new Bridge(), "WOAndroid");

        if (state != null) web.restoreState(state);
        else web.loadUrl(startUrl(getIntent()));
    }

    // A widget tap opens the app on its city.
    private static String startUrl(Intent i) {
        Uri u = i == null ? null : i.getData();
        return u != null && HOST.equals(u.getHost()) ? u.toString() : HOME;
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (i.getData() != null) web.loadUrl(startUrl(i));
    }

    // Called by the web page (only our own site is ever loaded in this WebView).
    private class Bridge {
        @JavascriptInterface public void setHomeCity(String q, String label, String lang) { Weather.setHome(getApplicationContext(), q, label, lang); }
        @JavascriptInterface public boolean alertsEnabled() { return Weather.alertsOn(getApplicationContext()); }
        @JavascriptInterface public void disableAlerts() { Weather.setAlerts(getApplicationContext(), false); }
        @JavascriptInterface public void enableAlerts(String q, String label, String lang) {
            Weather.setHome(getApplicationContext(), q, label, lang);
            Weather.setAlerts(getApplicationContext(), true);
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, NOTIFY_REQ));
            }
        }
        @JavascriptInterface public void shareText(String text) {
            Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
        }
        @JavascriptInterface public void shareImage(String base64Png, String text) {
            try (FileOutputStream out = new FileOutputStream(ShareProvider.file(MainActivity.this))) {
                out.write(Base64.decode(base64Png, Base64.DEFAULT));
            } catch (Exception e) { shareText(text); return; }
            Uri uri = Uri.parse("content://" + ShareProvider.AUTHORITY + "/" + ShareProvider.NAME);
            Intent i = new Intent(Intent.ACTION_SEND).setType("image/png")
                    .putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_TEXT, text)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        if (code != LOCATION_REQ || pendingGeo == null) return;
        boolean ok = false;
        for (int r : results) ok |= r == PackageManager.PERMISSION_GRANTED;
        pendingGeo.invoke(pendingOrigin, ok, false);
        pendingGeo = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}
