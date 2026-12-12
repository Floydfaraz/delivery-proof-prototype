# Implementation Notes: Delivery Proof Prototype (MOB-014)

Repository: https://github.com/Floydfaraz/delivery-proof-prototype

## Approach
A standalone React Native (Expo) app for a fictional courier. The person picks a delivery, records its outcome (Delivered, Failed attempt, Returned to hub), attaches a photo as proof, and saves. Everything runs on the device with synthetic data; no real company integration or network calls.

## Tools
- React Native with Expo, previewed on a physical iPhone through Expo Go
- React Navigation (native stack) for navigation
- React Context for shared delivery state
- AsyncStorage for local persistence
- expo-image-picker for gallery and camera
- expo-file-system to copy photos into app storage
- Git and GitHub

## Screens
1. **Today's drops:** 8 fictional deliveries with status badges and a "recorded" count. A Reset button restores sample data.
2. **Delivery:** address, parcel and status, plus the saved proof (photo with a status stamp, recipient, note, timestamp).
3. **Record proof:** status choice, photo picker with preview, recipient name, note, Save and Cancel.

## Data model
`{ id, customer, address, parcel, status, proof }` where `status` is PENDING, DELIVERED, FAILED or RETURNED and `proof` is `{ imageUri, recipientName, note, capturedAt }` or null.

## Key features
- **Status and image preview:** the selected photo is previewed before saving and shown again on the detail screen.
- **Invalid input:** Delivered requires a photo and a letters-only recipient name; Failed and Returned require a reason of at least 5 characters; notes are limited to 200 characters. Errors are inline and clear as the person edits.
- **Cancellation:** closing the photo picker leaves the form unchanged. Leaving the form with unsaved changes asks "Discard changes?".
- **Persistence:** deliveries are stored as JSON in AsyncStorage. Picker URIs can point to temporary cache, so each photo is copied into the app's document directory and that path is stored. Data is written before the UI updates, so a failed save keeps the person's entries.
- **Resilience:** a missing or unreadable image shows a message; a failed storage read falls back to sample data with a notice.

## Permissions
- Gallery selection uses the system photo picker, which needs no storage permission.
- Camera permission is requested only when "Take photo" is tapped. If denied, a message explains and points to the gallery.
- The config disables the photo-library and microphone permissions and blocks RECORD_AUDIO on Android. This applies to built apps (not Expo Go).

## Testing
Run in Expo Go on an iPhone: validation for each status, saving with a photo, preview and stamp on the detail screen, discard prompt on back, and data after fully closing and reopening the app. Screenshots are in the presentation.

## Limitations and next steps
Data is local to one device with no sync. Possible extensions: signature capture, timestamp and location stamp, an offline queue with sync, and automated tests.
