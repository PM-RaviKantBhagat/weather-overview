package com.firstbeamlabs.weatheroverview;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

public class WeatherWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        Weather.drawWidgets(c);      // last known weather straight away
        Weather.schedule(c, true);   // then fetch fresh
    }

    @Override
    public void onDisabled(Context c) { Weather.schedule(c, false); }
}
