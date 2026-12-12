import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import { Platform } from "react-native";

const KEY = "deliveries:v1";
const IS_WEB = Platform.OS === "web";
const PROOF_DIR = IS_WEB ? "" : FileSystem.documentDirectory + "proofs/";

export async function loadDeliveries() {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveDeliveries(list) {
  await AsyncStorage.setItem(KEY, JSON.stringify(list));
}

export async function persistImage(tempUri, deliveryId) {
  if (IS_WEB) return tempUri; // web preview keeps the in-session image URL
  const info = await FileSystem.getInfoAsync(PROOF_DIR);
  if (!info.exists)
    await FileSystem.makeDirectoryAsync(PROOF_DIR, { intermediates: true });
  const ext = tempUri.split(".").pop()?.split("?")[0] || "jpg";
  const dest = `${PROOF_DIR}${deliveryId}-${Date.now()}.${ext}`;
  await FileSystem.copyAsync({ from: tempUri, to: dest });
  return dest;
}

export async function deleteImage(uri) {
  if (IS_WEB || !uri || !uri.startsWith(PROOF_DIR)) return;
  await FileSystem.deleteAsync(uri, { idempotent: true });
}

export async function clearAll() {
  await AsyncStorage.removeItem(KEY);
  if (!IS_WEB) await FileSystem.deleteAsync(PROOF_DIR, { idempotent: true });
}
