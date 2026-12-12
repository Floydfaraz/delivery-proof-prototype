import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLayoutEffect } from "react";
import { useDeliveries } from "../context/DeliveriesContext";
import StatusBadge from "../components/StatusBadge";
import { colors } from "../theme";

export default function DeliveryListScreen({ navigation }) {
  const { deliveries, loading, loadError, resetDemo } = useDeliveries();

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            confirm(
              "Reset sample data?",
              "All recorded proofs and photos will be removed.",
              "Reset",
              resetDemo,
            )
          }
        >
          <Text style={styles.headerLink}>Reset</Text>
        </Pressable>
      ),
    });
  }, [navigation, resetDemo]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.action} />
      </View>
    );
  }

  const done = deliveries.filter((d) => d.status !== "PENDING").length;

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={deliveries}
      keyExtractor={(d) => d.id}
      ListHeaderComponent={
        <View style={styles.summary}>
          <Text style={styles.summaryText}>
            {done} of {deliveries.length} recorded
          </Text>
          {loadError && <Text style={styles.error}>{loadError}</Text>}
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
          onPress={() => navigation.navigate("Detail", { id: item.id })}
          accessibilityRole="button"
          accessibilityLabel={`${item.customer}, ${item.status}`}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.name} numberOfLines={1}>
              {item.customer}
            </Text>
            <Text style={styles.address} numberOfLines={2}>
              {item.address}
            </Text>
            <Text style={styles.meta}>
              {item.id} · {item.parcel}
            </Text>
          </View>
          <StatusBadge status={item.status} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, paddingBottom: 32 },
  summary: { marginBottom: 12 },
  summaryText: { color: colors.muted, fontSize: 14 },
  error: { color: colors.error, marginTop: 6 },
  headerLink: { color: colors.action, fontWeight: "600", fontSize: 15 },
  row: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    backgroundColor: colors.card,
    padding: 14,
    marginBottom: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  name: { fontSize: 16, fontWeight: "700", color: colors.ink },
  address: { fontSize: 14, color: colors.ink, marginTop: 2 },
  meta: { fontSize: 12, color: colors.muted, marginTop: 6 },
});
