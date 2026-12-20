package com.firstbeamlabs.weatheroverview;

import android.app.job.JobParameters;
import android.app.job.JobService;

// Background check: network work off the main thread, then tell the system it's done.
public class WeatherJob extends JobService {
    @Override
    public boolean onStartJob(JobParameters params) {
        new Thread(() -> {
            boolean retry = false;
            try { Weather.refresh(getApplicationContext()); } catch (Exception e) { retry = true; }
            jobFinished(params, retry);
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) { return true; }
}
