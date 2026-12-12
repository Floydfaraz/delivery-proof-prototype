import { Alert, Platform } from "react-native";

// Alert buttons don't work on web, so use window.confirm there.
export function confirm(title, message, confirmText, onConfirm) {
  if (Platform.OS === "web") {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: "Cancel", style: "cancel" },
    { text: confirmText, style: "destructive", onPress: onConfirm },
  ]);
}
