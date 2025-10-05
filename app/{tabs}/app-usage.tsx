import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { Smartphone, Clock, RefreshCw } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

interface AppUsageData {
  appName: string;
  packageName: string;
  usageTime: number;
  lastUsed: string;
}

export default function AppUsageScreen() {
  const [appUsageData, setAppUsageData] = useState<AppUsageData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchAppUsage = async () => {
    setIsLoading(true);
    console.log("Fetching app usage data...");

    if (Platform.OS === "web") {
      Alert.alert(
        "Not Available on Web",
        "App usage tracking is only available on Android devices with Digital Wellbeing enabled."
      );
      setIsLoading(false);
      return;
    }

    Alert.alert(
      "Feature Limitation",
      "App usage data from Digital Wellbeing requires native Android APIs that are not available in Expo Go.\n\nTo implement this feature, you would need:\n\n1. A custom development build with native modules\n2. Android UsageStatsManager API access\n3. PACKAGE_USAGE_STATS permission\n\nFor now, here's mock data to demonstrate the UI:",
      [
        {
          text: "Show Mock Data",
          onPress: () => {
            const mockData: AppUsageData[] = [
              {
                appName: "Instagram",
                packageName: "com.instagram.android",
                usageTime: 7200000,
                lastUsed: new Date(Date.now() - 3600000).toLocaleString(),
              },
              {
                appName: "Chrome",
                packageName: "com.android.chrome",
                usageTime: 5400000,
                lastUsed: new Date(Date.now() - 1800000).toLocaleString(),
              },
              {
                appName: "YouTube",
                packageName: "com.google.android.youtube",
                usageTime: 4500000,
                lastUsed: new Date(Date.now() - 7200000).toLocaleString(),
              },
              {
                appName: "WhatsApp",
                packageName: "com.whatsapp",
                usageTime: 3600000,
                lastUsed: new Date(Date.now() - 900000).toLocaleString(),
              },
              {
                appName: "Gmail",
                packageName: "com.google.android.gm",
                usageTime: 2700000,
                lastUsed: new Date(Date.now() - 10800000).toLocaleString(),
              },
              {
                appName: "Spotify",
                packageName: "com.spotify.music",
                usageTime: 1800000,
                lastUsed: new Date(Date.now() - 14400000).toLocaleString(),
              },
            ];
            setAppUsageData(mockData);
            setIsLoading(false);
          },
        },
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => setIsLoading(false),
        },
      ]
    );
  };

  const formatTime = (milliseconds: number): string => {
    const hours = Math.floor(milliseconds / 3600000);
    const minutes = Math.floor((milliseconds % 3600000) / 60000);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getTotalUsageTime = (): string => {
    const total = appUsageData.reduce((sum, app) => sum + app.usageTime, 0);
    return formatTime(total);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#10b981", "#059669", "#047857"]}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <Smartphone size={32} color="#fff" />
          <Text style={styles.headerTitle}>App Usage Stats</Text>
          <Text style={styles.headerSubtitle}>
            Monitor your digital wellbeing
          </Text>
        </View>

        {appUsageData.length > 0 && (
          <View style={styles.statsCard}>
            <Text style={styles.statsLabel}>Total Screen Time Today</Text>
            <Text style={styles.statsValue}>{getTotalUsageTime()}</Text>
            <Text style={styles.statsSubtext}>
              Across {appUsageData.length} apps
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={fetchAppUsage}
          disabled={isLoading}
        >
          <RefreshCw size={20} color="#fff" />
          <Text style={styles.refreshButtonText}>
            {isLoading ? "Loading..." : "Fetch App Usage"}
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      <View style={styles.listContainer}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Apps</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{appUsageData.length}</Text>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {appUsageData.length === 0 ? (
            <View style={styles.emptyState}>
              <Smartphone size={48} color="#ccc" />
              <Text style={styles.emptyText}>No app usage data</Text>
              <Text style={styles.emptySubtext}>
                Tap the button above to fetch data
              </Text>
            </View>
          ) : (
            appUsageData.map((app, index) => (
              <View key={app.packageName} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.rankBadge}>
                    <Text style={styles.rankText}>{index + 1}</Text>
                  </View>
                  <View style={styles.appInfo}>
                    <Text style={styles.appName}>{app.appName}</Text>
                    <Text style={styles.packageName}>{app.packageName}</Text>
                  </View>
                </View>
                <View style={styles.cardContent}>
                  <View style={styles.usageRow}>
                    <Clock size={16} color="#10b981" />
                    <Text style={styles.usageTime}>
                      {formatTime(app.usageTime)}
                    </Text>
                  </View>
                  <Text style={styles.lastUsed}>Last used: {app.lastUsed}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  gradient: {
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#fff",
    marginTop: 12,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 4,
  },
  statsCard: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  statsLabel: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "500" as const,
  },
  statsValue: {
    fontSize: 36,
    fontWeight: "700" as const,
    color: "#fff",
    marginTop: 8,
  },
  statsSubtext: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.8)",
    marginTop: 4,
  },
  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
  },
  refreshButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600" as const,
  },
  listContainer: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    paddingTop: 20,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#1f2937",
  },
  badge: {
    backgroundColor: "#10b981",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600" as const,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: "#6b7280",
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 4,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  rankBadge: {
    backgroundColor: "#10b981",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  rankText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700" as const,
  },
  appInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#1f2937",
    marginBottom: 2,
  },
  packageName: {
    fontSize: 12,
    color: "#9ca3af",
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  cardContent: {
    gap: 8,
  },
  usageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  usageTime: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#10b981",
  },
  lastUsed: {
    fontSize: 12,
    color: "#6b7280",
  },
});
