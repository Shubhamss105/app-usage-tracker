import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  NativeModules,
} from "react-native";
import { Smartphone, Clock, RefreshCw } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

const { AppUsageModule } = NativeModules;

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

    if (Platform.OS !== "android") {
      Alert.alert(
        "Not Available",
        "App usage tracking is only available on Android devices."
      );
      setIsLoading(false);
      return;
    }

    try {
      const usage = await AppUsageModule.getAppUsage();
      // Sort data by usage time in descending order
      const sortedUsage = usage.sort((a: AppUsageData, b: AppUsageData) => b.usageTime - a.usageTime);
      setAppUsageData(sortedUsage);
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Could not fetch app usage data. Please ensure you have granted the necessary permissions.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppUsage();
  }, []);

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

  const formatLastUsed = (timestamp: string): string => {
    const date = new Date(parseInt(timestamp, 10));
    return date.toLocaleString();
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
            {isLoading ? "Loading..." : "Refresh Usage"}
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
          {isLoading && appUsageData.length === 0 ? (
             <View style={styles.emptyState}>
                <Text style={styles.emptyText}>Loading app usage data...</Text>
             </View>
          ) : appUsageData.length === 0 ? (
            <View style={styles.emptyState}>
              <Smartphone size={48} color="#ccc" />
              <Text style={styles.emptyText}>No app usage data</Text>
              <Text style={styles.emptySubtext}>
                Tap the button above to fetch data. You may need to grant usage access permission in your phone's settings.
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
                  <Text style={styles.lastUsed}>Last used: {formatLastUsed(app.lastUsed)}</Text>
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
    paddingTop: 60,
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
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: "#9ca3af",
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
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