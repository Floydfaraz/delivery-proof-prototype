import { StyleSheet, Text, View } from 'react-native';
import { STATUS } from '../theme';

export default function StatusBadge({ status }) {
  const s = STATUS[status] ?? STATUS.PENDING;
  return (
    <View style={[styles.badge, { borderColor: s.color }]}>
      <View style={[styles.dot, { backgroundColor: s.color }]} />
      <Text style={[styles.text, { color: s.color }]}>{s.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', borderWidth: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  dot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  text: { fontSize: 13, fontWeight: '600' },
});
