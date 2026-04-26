# Capacitor Setup Guide - Time Bender Tours

## Overview
Time Bender Tours is built with React + Base44 backend, wrapped with Capacitor for native iOS and Android deployment.

## Prerequisites
- Node.js 18+ and npm
- iOS: Xcode 14+ and CocoaPods
- Android: Android Studio with SDK 33+
- Capacitor CLI: `npm install -g @capacitor/cli`

## Initial Setup

### 1. Install Capacitor
```bash
npm install @capacitor/core @capacitor/cli
npx cap init "Time Bender Tours" "com.timebendertours.app" --web-dir=dist
```

### 2. Add Platforms
```bash
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
```

### 3. Required Capacitor Plugins

Install all required plugins:
```bash
npm install @capacitor/geolocation
npm install @capacitor/camera
npm install @capacitor/filesystem
npm install @capacitor/app
npm install @capacitor/haptics
npm install @capacitor/status-bar
npm install @capacitor/network
npm install @capacitor/share
npm install @capacitor/browser
npm install @capacitor/toast
npm install @capacitor-community/speech-recognition
npm install @capacitor/push-notifications
```

For In-App Purchases (premium bundles):
```bash
npm install @capacitor-community/in-app-purchases
```

## Configuration Files

### capacitor.config.json
```json
{
  "appId": "com.timebendertours.app",
  "appName": "Time Bender Tours",
  "webDir": "dist",
  "bundledWebRuntime": false,
  "server": {
    "androidScheme": "https",
    "iosScheme": "https",
    "hostname": "app.timebendertours.com"
  },
  "plugins": {
    "Geolocation": {
      "requestPermissions": true
    },
    "Camera": {
      "requestPermissions": true,
      "saveToGallery": false
    },
    "SplashScreen": {
      "launchShowDuration": 2000,
      "backgroundColor": "#e0e0e0",
      "showSpinner": false
    },
    "StatusBar": {
      "style": "LIGHT",
      "backgroundColor": "#e0e0e0"
    },
    "PushNotifications": {
      "presentationOptions": ["badge", "sound", "alert"]
    }
  },
  "ios": {
    "contentInset": "automatic"
  },
  "android": {
    "allowMixedContent": true
  }
}
```

## Platform-Specific Setup

### iOS Configuration

#### Info.plist Permissions
Add to `ios/App/App/Info.plist`:
```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>We need your location to show nearby tours and historical sites</string>
<key>NSLocationAlwaysUsageDescription</key>
<string>Allow location access to receive notifications about nearby points of interest</string>
<key>NSCameraUsageDescription</key>
<string>Take photos to identify historical locations and create tour memories</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>Save your tour photos and discoveries</string>
<key>NSMicrophoneUsageDescription</key>
<string>Record audio for voice search and tour narration</string>
<key>NSSpeechRecognitionUsageDescription</key>
<string>Use voice commands to interact with your AI tour guide</string>
```

#### Podfile Updates
```ruby
platform :ios, '13.0'
use_frameworks!

# Add for In-App Purchases
pod 'StoreKit'
```

Run after editing:
```bash
cd ios/App
pod install
```

### Android Configuration

#### AndroidManifest.xml Permissions
Add to `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.VIBRATE" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />

<uses-feature android:name="android.hardware.camera" android:required="false" />
<uses-feature android:name="android.hardware.location.gps" android:required="false" />
```

#### build.gradle Configuration
In `android/app/build.gradle`:
```gradle
android {
    compileSdkVersion 33
    defaultConfig {
        applicationId "com.timebendertours.app"
        minSdkVersion 22
        targetSdkVersion 33
        versionCode 1
        versionName "1.0"
    }
}
```

## Build & Deploy Commands

### Development
```bash
# Build web assets
npm run build

# Sync with native projects
npx cap sync

# Open in IDE
npx cap open ios
npx cap open android
```

### iOS Release
```bash
npm run build
npx cap sync ios
npx cap open ios
# In Xcode: Product > Archive > Distribute App
```

### Android Release
```bash
npm run build
npx cap sync android
npx cap open android
# In Android Studio: Build > Generate Signed Bundle/APK
```

## Testing

### Live Reload Development
```bash
# Start dev server
npm run dev

# Add server URL to capacitor.config.json
{
  "server": {
    "url": "http://192.168.1.X:5173",
    "cleartext": true
  }
}

npx cap sync
```

### Device Testing
- iOS: Test on physical device via Xcode
- Android: Test via Android Studio or `adb install`

## Troubleshooting

### Common Issues

**Plugin not found:**
```bash
npx cap sync
cd ios/App && pod install
```

**Build errors:**
```bash
# Clean and rebuild
npx cap sync
# iOS
cd ios/App && pod deintegrate && pod install
# Android
cd android && ./gradlew clean
```

**Permissions not working:**
- Verify Info.plist/AndroidManifest.xml entries
- Check capacitor.config.json plugin settings
- Uninstall and reinstall app to reset permissions

## Key Native Integrations

### Current Native Features
1. **Geolocation** - Tour navigation and proximity detection
2. **Camera** - AI landmark identification
3. **Haptics** - Feedback for tour interactions
4. **Network Status** - Offline mode detection
5. **Share API** - Social sharing of tours
6. **Push Notifications** - Tour reminders and nearby POI alerts
7. **In-App Purchases** - Premium tour bundles
8. **Speech Recognition** - Voice interaction with AI guide
9. **Status Bar** - Theme customization

### Custom Native Components
- `AndroidBackHandler.js` - Hardware back button navigation
- `OfflineDetector.js` - Network connectivity monitoring
- `PermissionRequest.js` - Unified permission handling
- `NativePlugins.js` - Plugin initialization and checks

## Environment Variables

Set in `.env`:
```
VITE_APP_NAME=Time Bender Tours
VITE_BASE44_API_URL=your_base44_url
```

## App Store Requirements

### iOS App Store
- App icon sizes: 1024x1024
- Screenshots: iPhone 6.7", 6.5", 5.5"
- Privacy policy URL required
- Age rating: 4+

### Google Play
- Feature graphic: 1024x500
- Screenshots: Phone and tablet sizes
- Privacy policy URL required
- Content rating: Everyone

## Version Management

Update versions in:
1. `package.json` - version field
2. `ios/App/App.xcodeproj` - CFBundleVersion
3. `android/app/build.gradle` - versionCode and versionName

## Next Steps

After initial setup:
1. Configure signing certificates (iOS: Apple Developer, Android: Keystore)
2. Set up continuous deployment (Fastlane, Bitrise, etc.)
3. Configure analytics and crash reporting
4. Test on multiple device sizes and OS versions
5. Implement deep linking for tour sharing

## Resources

- [Capacitor Docs](https://capacitorjs.com/docs)
- [iOS Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- [Android Design Guidelines](https://developer.android.com/design)
- [Base44 Platform Docs](https://base44.com/docs)