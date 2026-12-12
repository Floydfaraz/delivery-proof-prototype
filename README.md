Live demo: https://YOUR-PRODUCTION-URL (web preview; photos last only for the current session. Use Expo Go for the full flow with persistence.)

# Delivery Proof Prototype (MOB-014)

A standalone Expo / React Native prototype for recording mock delivery status with a local photo preview. All data is fictional and stored on the device.

## Setup

```bash
npx create-expo-app@latest delivery-proof --template blank
cd delivery-proof
npx expo install @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context @react-native-async-storage/async-storage expo-image-picker expo-file-system expo-status-bar
```

Copy `App.js` and the `src/` folder into the project, then merge the `plugins` and `android` keys from `app.json.snippet` into your `app.json`.

```bash
npx expo start
```

Scan the QR code with Expo Go, or press `a` for an Android emulator.

## Features
- List of 8 synthetic deliveries with status badges and a progress count
- Record proof: Delivered / Failed attempt / Returned to hub
- Photo from gallery (system picker, no storage permission) or camera (permission asked only on tap)
- Image preview before saving; images copied into app storage so they survive restarts
- Validation per status, inline error messages, unsaved-changes confirmation on cancel/back
- Persistence with AsyncStorage; reset sample data from the list header

## Structure
```
App.js                       navigation stack
src/theme.js                 colors and status labels
src/data/seed.js             synthetic deliveries
src/context/DeliveriesContext.js  state + persistence
src/utils/storage.js         AsyncStorage + image file copying
src/utils/validation.js      form rules
src/screens/                 list, detail, capture screens
src/components/StatusBadge.js
```
