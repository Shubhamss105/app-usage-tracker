import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from "react-native";
import * as Location from "expo-location";
import { MapPin, Play, Square } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

interface LocationData {
  latitude: number;
  longitude: number;
  timestamp: string;
  accuracy: number | null;
}

export default function LocationTracker() {
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [locations, setLocations] = useState<LocationData[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [lastLocation, setLastLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    requestPermissions();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const requestPermissions = async () => {
    try {
      const { status: foregroundStatus } =
        await Location.requestForegroundPermissionsAsync();

      if (foregroundStatus !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Location permission is required to track your location."
        );
        setHasPermission(false);
        return;
      }

      setHasPermission(true);
      console.log("Location permissions granted");
    } catch (error) {
      console.error("Error requesting permissions:", error);
      Alert.alert("Error", "Failed to request location permissions");
    }
  };

  const calculateDistance = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  };

  const updateLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const newLat = location.coords.latitude;
      const newLon = location.coords.longitude;

      if (lastLocation) {
        const distance = calculateDistance(
          lastLocation.latitude,
          lastLocation.longitude,
          newLat,
          newLon
        );

        console.log(`Distance moved: ${distance.toFixed(2)} meters`);

        if (distance < 10) {
          console.log("User hasn't moved significantly, skipping update");
          return;
        }
      }

      const locationData: LocationData = {
        latitude: newLat,
        longitude: newLon,
        timestamp: new Date().toLocaleString(),
        accuracy: location.coords.accuracy,
      };

      setLocations((prev) => [locationData, ...prev]);
      setLastLocation({ latitude: newLat, longitude: newLon });
      console.log("Location updated:", locationData);
    } catch (error) {
      console.error("Error getting location:", error);
    }
  };

  const startTracking = async () => {
    if (!hasPermission) {
      await requestPermissions();
      return;
    }

    setIsTracking(true);
    console.log("Started location tracking");

    await updateLocation();

    intervalRef.current = setInterval(() => {
      updateLocation();
    }, 20000);
  };

  const stopTracking = () => {
    setIsTracking(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    console.log("Stopped location tracking");
  };

  const clearLocations = () => {
    setLocations([]);
    setLastLocation(null);
    console.log("Cleared all locations");
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#667eea", "#764ba2", "#f093fb"]}
        style={styles.gradient}
      >
        <View style={styles.header}>
          <MapPin size={32} color="#fff" />
          <Text style={styles.headerTitle}>Location Tracker</Text>
          <Text style={styles.headerSubtitle}>
            Updates every 20s when you move
          </Text>
        </View>

        <View style={styles.controls}>
          {!isTracking ? (
            <TouchableOpacity
              style={[styles.button, styles.startButton]}
              onPress={startTracking}
            >
              <Play size={24} color="#fff" fill="#fff" />
              <Text style={styles.buttonText}>Start Tracking</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.button, styles.stopButton]}
              onPress={stopTracking}
            >
              <Square size={24} color="#fff" fill="#fff" />
              <Text style={styles.buttonText}>Stop Tracking</Text>
            </TouchableOpacity>
          )}

          {locations.length > 0 && (
            <TouchableOpacity
              style={[styles.button, styles.clearButton]}
              onPress={clearLocations}
            >
              <Text style={styles.buttonText}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusDot,
              isTracking ? styles.statusActive : styles.statusInactive,
            ]}
          />
          <Text style={styles.statusText}>
            {isTracking ? "Tracking Active" : "Tracking Stopped"}
          </Text>
        </View>
      </LinearGradient>

      <View style={styles.listContainer}>
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Location History</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{locations.length}</Text>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {locations.length === 0 ? (
            <View style={styles.emptyState}>
              <MapPin size={48} color="#ccc" />
              <Text style={styles.emptyText}>
                No locations tracked yet
              </Text>
              <Text style={styles.emptySubtext}>
                Press &quot;Start Tracking&quot; to begin
              </Text>
            </View>
          ) : (
            locations.map((loc, index) => (
              <View key={`${loc.timestamp}-${index}`} style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.indexBadge}>
                    <Text style={styles.indexText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.timestamp}>{loc.timestamp}</Text>
                </View>
                <View style={styles.cardContent}>
                  <View style={styles.coordRow}>
                    <Text style={styles.label}>Latitude:</Text>
                    <Text style={styles.value}>
                      {loc.latitude.toFixed(6)}
                    </Text>
                  </View>
                  <View style={styles.coordRow}>
                    <Text style={styles.label}>Longitude:</Text>
                    <Text style={styles.value}>
                      {loc.longitude.toFixed(6)}
                    </Text>
                  </View>
                  {loc.accuracy && (
                    <View style={styles.coordRow}>
                      <Text style={styles.label}>Accuracy:</Text>
                      <Text style={styles.accuracyValue}>
                        ±{loc.accuracy.toFixed(0)}m
                      </Text>
                    </View>
                  )}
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
  controls: {
    gap: 12,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 8,
  },
  startButton: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
  },
  stopButton: {
    backgroundColor: "rgba(255, 59, 48, 0.8)",
  },
  clearButton: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600" as const,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusActive: {
    backgroundColor: "#4ade80",
  },
  statusInactive: {
    backgroundColor: "rgba(255, 255, 255, 0.5)",
  },
  statusText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "500" as const,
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
    backgroundColor: "#667eea",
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
    gap: 10,
  },
  indexBadge: {
    backgroundColor: "#667eea",
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  indexText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700" as const,
  },
  timestamp: {
    fontSize: 13,
    color: "#6b7280",
    fontWeight: "500" as const,
  },
  cardContent: {
    gap: 8,
  },
  coordRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 14,
    color: "#6b7280",
    fontWeight: "500" as const,
  },
  value: {
    fontSize: 16,
    color: "#1f2937",
    fontWeight: "600" as const,
    fontFamily: Platform.select({ ios: "Menlo", android: "monospace" }),
  },
  accuracyValue: {
    fontSize: 14,
    color: "#10b981",
    fontWeight: "600" as const,
  },
});
