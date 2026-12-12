import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

const KEY = 'deliveries:v1';
const PROOF_DIR = FileSystem.documentDirectory + 'proofs/';

export async function loadDeliveries() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveDeliveries(list) {
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
}

// Picker URIs often point to a temporary cache that can be cleared.
// Copy the image into the app's own document directory so it survives restarts.
export async function persistImage(tempUri, deliveryId) {
  const info = await FileSystem.getInfoAsync(PROOF_DIR);
  if (!info.exists) await FileSystem.makeDirectoryAsync(PROOF_DIR, { intermediates: true });
  const ext = tempUri.split('.').pop()?.split('?')[0] || 'jpg';
  const dest = `${PROOF_DIR}${deliveryId}-${Date.now()}.${ext}`;
  await FileSystem.copyAsync({ from: tempUri, to: dest });
  return dest;
}

export async function deleteImage(uri) {
  if (uri && uri.startsWith(PROOF_DIR)) {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  }
}

export async function clearAll() {
  await AsyncStorage.removeItem(KEY);
  await FileSystem.deleteAsync(PROOF_DIR, { idempotent: true });
}
