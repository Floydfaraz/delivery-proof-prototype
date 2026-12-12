import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { useDeliveries } from '../context/DeliveriesContext';
import StatusBadge from '../components/StatusBadge';
import { colors, STATUS } from '../theme';

export default function DeliveryDetailScreen({ route, navigation }) {
  const { deliveries } = useDeliveries();
  const delivery = deliveries.find((d) => d.id === route.params.id);
  const [imageFailed, setImageFailed] = useState(false);

  if (!delivery) {
    return <View style={styles.pad}><Text style={styles.body}>This delivery no longer exists. Go back to the list.</Text></View>;
  }

  const { proof } = delivery;
  const stamp = STATUS[delivery.status];

  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Text style={styles.name}>{delivery.customer}</Text>
      <Text style={styles.body}>{delivery.address}</Text>
      <Text style={styles.meta}>{delivery.id}  ·  {delivery.parcel}</Text>
      <View style={{ marginTop: 12 }}><StatusBadge status={delivery.status} /></View>

      {proof ? (
        <View style={styles.proof}>
          {proof.imageUri && !imageFailed ? (
            <View>
              <Image source={{ uri: proof.imageUri }} style={styles.image} onError={() => setImageFailed(true)} />
              <View style={[styles.stamp, { borderColor: stamp.color }]}>
                <Text style={[styles.stampText, { color: stamp.color }]}>{stamp.label}</Text>
              </View>
            </View>
          ) : proof.imageUri ? (
            <Text style={styles.error}>The saved photo could not be loaded.</Text>
          ) : null}
          {proof.recipientName ? <Text style={styles.body}>Received by {proof.recipientName}</Text> : null}
          {proof.note ? <Text style={styles.body}>Note: {proof.note}</Text> : null}
          <Text style={styles.meta}>Recorded {new Date(proof.capturedAt).toLocaleString()}</Text>
        </View>
      ) : (
        <Text style={[styles.body, { marginTop: 20 }]}>No proof recorded yet.</Text>
      )}

      <Pressable style={styles.button} onPress={() => navigation.navigate('Capture', { id: delivery.id })} accessibilityRole="button">
        <Text style={styles.buttonText}>{proof ? 'Update proof' : 'Record proof'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, paddingBottom: 40 },
  name: { fontSize: 22, fontWeight: '700', color: colors.ink },
  body: { fontSize: 15, color: colors.ink, marginTop: 4, lineHeight: 21 },
  meta: { fontSize: 12, color: colors.muted, marginTop: 8 },
  error: { color: colors.error, marginBottom: 8 },
  proof: { marginTop: 20, backgroundColor: colors.card, borderRadius: 10, borderWidth: 1, borderColor: colors.line, padding: 12 },
  image: { width: '100%', aspectRatio: 4 / 3, borderRadius: 6, backgroundColor: colors.line },
  // The one bold element: a rubber-stamp status over the proof photo.
  stamp: { position: 'absolute', right: 12, bottom: 12, borderWidth: 3, borderRadius: 4, paddingHorizontal: 10, paddingVertical: 4, backgroundColor: 'rgba(255,255,255,0.85)', transform: [{ rotate: '-8deg' }] },
  stampText: { fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  button: { marginTop: 24, backgroundColor: colors.action, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
