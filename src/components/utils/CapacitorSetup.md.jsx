# Capacitor Setup Guide for Time Bender Tours

## 1. Install Capacitor

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/ios @capacitor/android
```

## 2. Initialize Capacitor

```bash
npx cap init "Time Bender Tours" "com.timebender.tours" --web-dir=dist
```

## 3. Install Required Plugins

```bash
npm install @capacitor/camera @capacitor/geolocation @capacitor/push-notifications
npm install @capacitor/share @capacitor/haptics @capacitor/app @capacitor/splash-screen
npm install @capacitor/status-bar @capacitor/keyboard
```

## 4. Create capacitor.config.ts

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.timebender.tours',
  appName: 'Time Bender Tours',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
    hostname: 'app.timebendertours.com',
    allowNavigation: [
      '*.timebendertours.com',
      '*.base44.com',
      'maps.google.com',
      '*.googleapis.com'
    ]
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#e0e0e0',
      androidSplashResourceName: 'splash',
      iosSplashResourceName: 'Splash'
    },
    Keyboard: {
      resize: 'body',
      style: 'dark',
      resizeOnFullScreen: true
    },
    StatusBar: {
      style: 'light',
      backgroundColor: '#991933'
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    }
  }
};

export default config;
```

## 5. Add Native Platforms

```bash
npx cap add ios
npx cap add android
```

## 6. Build Web Assets

```bash
npm run build
```

## 7. Sync Native Projects

```bash
npx cap sync
```

## 8. Configure iOS (ios/App/App/Info.plist)

Add permissions:

```xml
<key>NSCameraUsageDescription</key>
<string>We need camera access to take photos during tours and compare historical images</string>

<key>NSLocationWhenInUseUsageDescription</key>
<string>We need your location to show nearby tours and track your progress</string>

<key>NSLocationAlwaysAndWhenInUseUsageDescription</key>
<string>We need your location to show nearby tours and track your progress</string>

<key>NSPhotoLibraryUsageDescription</key>
<string>We need photo library access to save and share tour memories</string>

<key>NSMicrophoneUsageDescription</key>
<string>We need microphone access for voice commands with the AI assistant</string>
```

## 9. Configure Android (android/app/src/main/AndroidManifest.xml)

Add permissions:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
```

## 10. Open Native IDEs

```bash
# iOS (requires macOS + Xcode)
npx cap open ios

# Android (requires Android Studio)
npx cap open android
```

## 11. Add App Icons

### iOS
- Use Xcode Asset Catalog: `ios/App/App/Assets.xcassets/AppIcon.appiconset`
- Required sizes: 1024x1024 (App Store), plus various device sizes

### Android
- Place in `android/app/src/main/res/mipmap-*` folders
- Required: mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi
- Use Android Studio's Image Asset tool

## 12. Add Splash Screens

### iOS
- Use Xcode Storyboard: `ios/App/App/Base.lproj/LaunchScreen.storyboard`

### Android
- Create drawable: `android/app/src/main/res/drawable/splash.png`
- Update theme in `android/app/src/main/res/values/styles.xml`

## 13. Configure Build Settings

### iOS (Xcode)
- Set Bundle Identifier: com.timebender.tours
- Set Team for signing
- Set deployment target: iOS 13.0+
- Configure capabilities: Push Notifications, Background Modes

### Android (android/app/build.gradle)
```gradle
android {
    compileSdkVersion 34
    defaultConfig {
        applicationId "com.timebender.tours"
        minSdkVersion 22
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
    }
}
```

## 14. Test on Real Devices

```bash
# iOS
npx cap run ios --target="Your iPhone Name"

# Android
npx cap run android --target="device-id"
```

## 15. Production Build

### iOS
1. Archive in Xcode (Product → Archive)
2. Upload to App Store Connect
3. Submit for review

### Android
1. Generate signed APK/AAB in Android Studio (Build → Generate Signed Bundle)
2. Upload to Google Play Console
3. Submit for review

## 16. Environment Variables

Create `.env.production`:

```
VITE_APP_ENV=production
VITE_API_BASE_URL=https://api.timebendertours.com
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_CRASH_REPORTING=true
```

## 17. Update Commands

After code changes:

```bash
npm run build
npx cap sync
```

## 18. Troubleshooting

### iOS Build Errors
- Clean build folder: Product → Clean Build Folder
- Delete DerivedData: ~/Library/Developer/Xcode/DerivedData
- Run `pod install` in `ios/App/`

### Android Build Errors
- Clean project: Build → Clean Project
- Invalidate caches: File → Invalidate Caches / Restart
- Sync Gradle files

## 19. Crash Reporting Setup (Optional)

```bash
npm install @sentry/capacitor @sentry/react
```

Initialize in main app file:

```javascript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: 'YOUR_SENTRY_DSN',
  environment: AppConfig.environment,
  enabled: AppConfig.enableCrashReporting
});
```

## 20. CI/CD Setup (GitHub Actions example)

```yaml
# .github/workflows/build.yml
name: Build Apps

on:
  push:
    branches: [main]

jobs:
  build-ios:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm run build
      - run: npx cap sync ios
      - run: xcodebuild -workspace ios/App/App.xcworkspace ...

  build-android:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: npm install
      - run: npm run build
      - run: npx cap sync android
      - run: ./gradlew assembleRelease
``