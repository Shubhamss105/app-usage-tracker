package com.expoapp;

import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Process;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class AppUsageModule extends ReactContextBaseJavaModule {
    private final ReactApplicationContext reactContext;

    public AppUsageModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "AppUsageModule";
    }

    @ReactMethod
    public void getAppUsage(Promise promise) {
        if (android.os.Build.VERSION.SDK_INT < android.os.Build.VERSION_CODES.LOLLIPOP_MR1) {
            promise.reject("E_NOT_SUPPORTED", "UsageStatsManager is not supported on this device.");
            return;
        }

        UsageStatsManager usageStatsManager = (UsageStatsManager) reactContext.getSystemService(Context.USAGE_STATS_SERVICE);
        if (usageStatsManager == null) {
            promise.reject("E_SERVICE_NOT_FOUND", "UsageStatsManager service not found.");
            return;
        }

        Calendar calendar = Calendar.getInstance();
        long endTime = calendar.getTimeInMillis();
        calendar.add(Calendar.DAY_OF_YEAR, -1);
        long startTime = calendar.getTimeInMillis();

        List<UsageStats> stats = usageStatsManager.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startTime, endTime);
        if (stats == null || stats.isEmpty()) {
            promise.resolve(Arguments.createArray());
            return;
        }

        PackageManager pm = reactContext.getPackageManager();
        WritableArray appUsageArray = Arguments.createArray();

        for (UsageStats usageStats : stats) {
            try {
                ApplicationInfo appInfo = pm.getApplicationInfo(usageStats.getPackageName(), 0);
                if ((appInfo.flags & ApplicationInfo.FLAG_SYSTEM) == 0) { // Filter out system apps
                    WritableMap appUsageMap = Arguments.createMap();
                    appUsageMap.putString("appName", pm.getApplicationLabel(appInfo).toString());
                    appUsageMap.putString("packageName", usageStats.getPackageName());
                    appUsageMap.putDouble("usageTime", usageStats.getTotalTimeInForeground());
                    appUsageMap.putString("lastUsed", String.valueOf(usageStats.getLastTimeUsed()));
                    appUsageArray.pushMap(appUsageMap);
                }
            } catch (PackageManager.NameNotFoundException e) {
                // Ignore apps that are not found
            }
        }
        promise.resolve(appUsageArray);
    }
}