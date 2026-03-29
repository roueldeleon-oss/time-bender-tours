# Capacitor Setup Guide

## Overview

Time Bender Tours uses [Capacitor](https://capacitorjs.com/) to wrap the React web app as a native iOS/Android app. All native plugin calls use the wrappers in `components/utils/NativePlugins.js`, which include web fallbacks so the app works in both environments.

---

## Required Capacitor Plugins

The following plugins must be installed in your Capacitor project:

```bash
npm install @capacitor/app
npm install @capacitor/browser
npm install @capacitor/camera
npm install @capacitor/filesystem
npm install @capacitor/geolocation
npm install @capacitor/haptics
npm install @capacitor/push-notifications
npm install @capacitor/share
npx cap sync

# After syncing, register native plugins in your iOS AppDelegate / Android MainActivity:
# iOS: npx cap open ios → let Xcode handle plugin registration automatically via Capacitor
# Android: npx cap open android → same (auto-registered via Capacitor Gradle plugin)
```

---

## Key Utility Files

### `components/utils/NativePlugins.js`
Wrapper around all Capacitor plugins with web fallbacks. Always import from here — never call `window.Capacitor.Plugins.*` directly in components.

| Export | Purpose |
|--------|---------|
| `Camera` | `takePicture()`, `pickFromGallery()` |
| `Geolocation` | `getCurrentPosition()`, `watchPosition()`, `clearWatch()` |
| `PushNotifications` | `requestPermission()`, `register()`, `addListener()` |
| `App` | `getInfo()`, `exitApp()`, `addListener()` |
| `Share` | `share({ title, text, url })` |
| `Haptics` | `impact(style)`, `notification(type)` |
| `Platform` | `isNative()`, `isIOS()`, `isAndroid()`, `isWeb()`, `getPlatform()` |

**Usage example:**
```js
import { Camera, Platform } from '@/components/utils/NativePlugins';

const photo = await Camera.takePicture({ quality: 90 });
if (photo.success) { /* use photo.uri */ }
```

---

### `components/utils/AndroidBackHandler.jsx`
Mounted once in `Layout.js`. Handles the Android hardware back button:
- If a `[role="dialog"]` is open → attempts to close it
- If not on root path → `navigate(-1)`
- If on root with no history → `App.exitApp()`

Only activates on Android Capacitor (`window.Capacitor.getPlatform() === 'android'`).

---

### `components/utils/AppResumeHandler.jsx`
Mounted once in `Layout.js`. Listens for `appStateChange` from `@capacitor/app`:
- On app resume: refreshes auth state via `base44.auth.me()`
- On app resume: checks for a `pendingCheckout` in `localStorage` (set when a Stripe checkout was opened in the system browser)
- Calls `onAuthChange(user)` prop to update Layout's user state

Only activates on native Capacitor.

---

### `components/utils/SafeExternalUrl.js`
Utility functions for safely opening external URLs without trapping the user in the WebView.

| Function | Purpose |
|----------|---------|
| `openExternalUrl(url)` | Opens URL in system browser (native) or `window.location.href` (web) |
| `openCheckout(url, productName)` | Opens Stripe checkout; stores `pendingCheckout` in localStorage on native |
| `safeRedirectToLogin(auth, nextUrl)` | Opens login in system browser on native, or `auth.redirectToLogin()` on web |
| `consumePendingCheckout()` | Reads + clears `pendingCheckout` from localStorage; invalid if > 30 min old |
| `isNativePlatform()` | Returns `true` if running inside Capacitor native app |

### Platform Detection in Billing Services

> ⚠️ **Important**: All billing/payment services (e.g. `BeltlineMapBilling.js`) use `window.Capacitor?.isNativePlatform?.()` to detect whether to use native IAP vs Stripe web checkout. **Do NOT** rely on `navigator.userAgent` Android/iOS detection for payment routing — that would incorrectly block mobile browser users from Stripe checkout. The Capacitor flag is only `true` inside the actual native app shell.

---

## Layout Integration

`Layout.js` mounts all handlers once at the app root:

```jsx
<AndroidBackHandler />
<AppResumeHandler onAuthChange={setUser} />
<OfflineDetector />
```

---

## iOS / Android Permissions

### iOS (`Info.plist`)
```xml
<key>NSCameraUsageDescription</key>
<string>Time Bender Tours needs camera access to capture Then/Now photos.</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>Time Bender Tours needs photo library access to let you pick images from your gallery.</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>Time Bender Tours uses your location to guide you through tours.</string>
<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>Time Bender Tours uses your location in the background to track your tour progress.</string>
```

> ⚠️ **App Store Requirement**: All four keys above are required. Missing `NSPhotoLibraryUsageDescription` or `NSLocationAlwaysAndWhenInUseUsageDescription` will cause App Store rejection if those features are exercised.

### Android (`AndroidManifest.xml`)
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" android:maxSdkVersion="32" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
```

> `READ_MEDIA_IMAGES` is required for Android 13+ (API 33+) gallery access. `READ_EXTERNAL_STORAGE` with `maxSdkVersion="32"` covers Android 12 and below. `VIBRATE` is required for `@capacitor/haptics`. `POST_NOTIFICATIONS` is required on Android 13+ for push notifications.

---

## Build & Deploy

```bash
npm run build
npx cap sync
npx cap open ios      # opens Xcode
npx cap open android  # opens Android Studio
```

---

## `capacitor.config.json` (required at project root)

```json
{
  "appId": "com.timebendertours.app",
  "appName": "Time Bender Tours",
  "webDir": "dist",
  "server": {
    "androidScheme": "https"
  },
  "plugins": {
    "PushNotifications": {
      "presentationOptions": ["badge", "sound", "alert"]
    },
    "Browser": {
      "closeButtonText": "Done"
    }
  }
}
```

> ⚠️ `androidScheme: "https"` is required for Capacitor 4+ to avoid mixed-content issues on Android.

---

## Deep Link / Stripe Return URL

Stripe is currently in **Live Mode** — real payments are processed.

Stripe redirects back to `https://yourapp.base44.app/Success?session_id=...`. On native, this URL loads back in the WebView since it's the app's own domain — no special universal link or intent filter config is needed for this flow. The `AppResumeHandler` handles entitlement refresh on resume.

---

## Filesystem Plugin (Offline Packs)

`@capacitor/filesystem` is used for offline package caching. Files are stored in `Directory.Data` (app-private storage — no additional permissions needed on either platform).