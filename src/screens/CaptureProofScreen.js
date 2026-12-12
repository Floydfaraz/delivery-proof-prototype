import { confirm } from "../utils/confirm";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useDeliveries } from "../context/DeliveriesContext";
import { persistImage } from "../utils/storage";
import { validateProof } from "../utils/validation";
import { colors, STATUS } from "../theme";

const CHOICES = ["DELIVERED", "FAILED", "RETURNED"];

export default function CaptureProofScreen({ route, navigation }) {
  const { deliveries, saveProof } = useDeliveries();
  const delivery = deliveries.find((d) => d.id === route.params.id);
  const existing = delivery?.proof;

  const [status, setStatus] = useState(
    delivery?.status !== "PENDING" ? delivery?.status : null,
  );
  const [imageUri, setImageUri] = useState(existing?.imageUri ?? null);
  const [recipientName, setRecipientName] = useState(
    existing?.recipientName ?? "",
  );
  const [note, setNote] = useState(existing?.note ?? "");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const allowLeave = useRef(false);

  const dirty =
    status !== (delivery?.status !== "PENDING" ? delivery?.status : null) ||
    imageUri !== (existing?.imageUri ?? null) ||
    recipientName !== (existing?.recipientName ?? "") ||
    note !== (existing?.note ?? "");

  // Cancellation: confirm before throwing away unsaved changes (back button, swipe, header back).
  // Cancellation: confirm before throwing away unsaved changes (back button, swipe, header back).
  useEffect(() => {
    return navigation.addListener("beforeRemove", (e) => {
      if (!dirty || allowLeave.current) return;
      e.preventDefault();
      confirm(
        "Discard changes?",
        "The proof you entered has not been saved.",
        "Discard",
        () => navigation.dispatch(e.data.action),
      );
    });
  }, [navigation, dirty]);

  // Gallery: uses the system photo picker, which needs no storage permission.
  async function pickFromGallery() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.7,
      });
      if (result.canceled) return; // user backed out: keep whatever was there
      setImageUri(result.assets[0].uri);
      setErrors((x) => ({ ...x, image: undefined }));
    } catch {
      Alert.alert(
        "Photo not added",
        "The photo picker could not open. Try again.",
      );
    }
  }

  // Camera: permission is asked only now, when the user chooses it.
  async function takePhoto() {
    const { granted, canAskAgain } =
      await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) {
      Alert.alert(
        "Camera access is off",
        canAskAgain
          ? "Allow camera access to take a photo, or choose one from your gallery instead."
          : "Turn on camera access in system settings, or choose a photo from your gallery.",
      );
      return;
    }
    try {
      const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
      if (result.canceled) return;
      setImageUri(result.assets[0].uri);
      setErrors((x) => ({ ...x, image: undefined }));
    } catch {
      Alert.alert(
        "Photo not added",
        "The camera could not open. Choose a photo from your gallery instead.",
      );
    }
  }

  async function onSave() {
    const found = validateProof({ status, imageUri, recipientName, note });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      let finalUri = imageUri;
      if (imageUri && imageUri !== existing?.imageUri) {
        finalUri = await persistImage(imageUri, delivery.id);
      }
      await saveProof(delivery.id, status, {
        imageUri: finalUri,
        recipientName: recipientName.trim(),
        note: note.trim(),
        capturedAt: new Date().toISOString(),
      });
      allowLeave.current = true;
      navigation.goBack();
    } catch {
      Alert.alert(
        "Proof not saved",
        "Something went wrong while saving. Your entries are still here; try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (!delivery)
    return (
      <View style={styles.pad}>
        <Text>This delivery no longer exists.</Text>
      </View>
    );

  const needsPhoto = status === "DELIVERED";

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.pad}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>{delivery.customer}</Text>
        <Text style={styles.sub}>{delivery.address}</Text>

        <Text style={styles.label}>What happened?</Text>
        <View style={styles.choices}>
          {CHOICES.map((c) => {
            const active = status === c;
            return (
              <Pressable
                key={c}
                onPress={() => {
                  setStatus(c);
                  setErrors({});
                }}
                style={[
                  styles.choice,
                  active && {
                    borderColor: STATUS[c].color,
                    backgroundColor: STATUS[c].color + "14",
                  },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
              >
                <Text
                  style={[
                    styles.choiceText,
                    active && { color: STATUS[c].color },
                  ]}
                >
                  {STATUS[c].label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {errors.status && <Text style={styles.error}>{errors.status}</Text>}

        <Text style={styles.label}>
          Photo {needsPhoto ? "(required)" : "(optional)"}
        </Text>
        {imageUri ? (
          <View>
            <Image source={{ uri: imageUri }} style={styles.preview} />
            <Pressable
              onPress={() => setImageUri(null)}
              accessibilityRole="button"
            >
              <Text style={styles.link}>Remove photo</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.sub}>No photo added</Text>
          </View>
        )}
        <View style={styles.photoRow}>
          <Pressable
            style={styles.secondary}
            onPress={pickFromGallery}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryText}>Choose from gallery</Text>
          </Pressable>
          <Pressable
            style={styles.secondary}
            onPress={takePhoto}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryText}>Take photo</Text>
          </Pressable>
        </View>
        {errors.image && <Text style={styles.error}>{errors.image}</Text>}

        {needsPhoto && (
          <>
            <Text style={styles.label}>Received by</Text>
            <TextInput
              style={[styles.input, errors.recipientName && styles.inputError]}
              value={recipientName}
              onChangeText={(t) => {
                setRecipientName(t);
                setErrors((x) => ({ ...x, recipientName: undefined }));
              }}
              placeholder="Name of the person who took the parcel"
              autoCapitalize="words"
              maxLength={60}
            />
            {errors.recipientName && (
              <Text style={styles.error}>{errors.recipientName}</Text>
            )}
          </>
        )}

        <Text style={styles.label}>
          {status === "FAILED" || status === "RETURNED"
            ? "Reason (required)"
            : "Note (optional)"}
        </Text>
        <TextInput
          style={[
            styles.input,
            styles.multiline,
            errors.note && styles.inputError,
          ]}
          value={note}
          onChangeText={(t) => {
            setNote(t);
            setErrors((x) => ({ ...x, note: undefined }));
          }}
          placeholder={
            status === "FAILED"
              ? "e.g. No one home, gate locked"
              : "Anything the hub should know"
          }
          multiline
          maxLength={220}
        />
        <Text style={styles.counter}>{note.trim().length}/200</Text>
        {errors.note && <Text style={styles.error}>{errors.note}</Text>}

        <Pressable
          style={[styles.primary, saving && { opacity: 0.6 }]}
          onPress={onSave}
          disabled={saving}
          accessibilityRole="button"
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryText}>Save proof</Text>
          )}
        </Pressable>
        <Pressable
          style={styles.cancel}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
        >
          <Text style={styles.link}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  pad: { padding: 16, paddingBottom: 48 },
  heading: { fontSize: 20, fontWeight: "700", color: colors.ink },
  sub: { fontSize: 14, color: colors.muted, marginTop: 2 },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.ink,
    marginTop: 22,
    marginBottom: 8,
  },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.card,
  },
  choiceText: { fontSize: 14, fontWeight: "600", color: colors.ink },
  preview: {
    width: "100%",
    aspectRatio: 4 / 3,
    borderRadius: 8,
    backgroundColor: colors.line,
  },
  placeholder: {
    height: 120,
    borderRadius: 8,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  photoRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  secondary: {
    flexGrow: 1,
    borderWidth: 1.5,
    borderColor: colors.action,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  secondaryText: { color: colors.action, fontWeight: "600" },
  input: {
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    backgroundColor: colors.card,
    color: colors.ink,
  },
  multiline: { minHeight: 90, textAlignVertical: "top" },
  inputError: { borderColor: colors.error },
  counter: {
    alignSelf: "flex-end",
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
  },
  error: { color: colors.error, fontSize: 13, marginTop: 6 },
  link: { color: colors.action, fontWeight: "600", marginTop: 8 },
  primary: {
    marginTop: 28,
    backgroundColor: colors.action,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  cancel: { alignItems: "center", marginTop: 8 },
});
