# Time Bender Tours - Capacitor Handoff Documentation

## Table of Contents
1. [Current Status](#current-status)
2. [Quick Start](#quick-start)
3. [Setup Instructions](#setup-instructions)
4. [Testing Checklist](#testing-checklist)
5. [Store Submission](#store-submission)
6. [Architecture Overview](#architecture-overview)
7. [Known Issues & Limitations](#known-issues--limitations)

---

## Current Status

✅ **Completed:**
- Web app hardened for mobile (error boundaries, offline handling)
- Safe area CSS for notch/home indicator support
- Android back button handler
- Network retry logic with exponential backoff
- Native plugin wrappers with web fallbacks (Camera, Geolocation, Push, Share, Haptics)
- Environment-based configuration (dev/staging/prod)
- Permission request UI with explanations
- Offline detection with visual feedback
- Performance optimization utilities
- Enhanced POI schema with hours/fees/accessibility/weather data
- AI chat assistant with voice support

🟡 **Ready for Native Setup:**
- Capacitor installation and configuration
- iOS/Android project generation
- App icons and splash screens
- Native plugin integration
- Real device testing

🔴 **Not Yet Started:**
- Crash reporting (Sentry)
- Push notification backend
- CI/CD pipeline
- App Store listings
- Beta testing distribution

---

## Quick Start

### Prerequisites
- Node.js 18+
- Xcode 14+ (for iOS, macOS only)
- Android Studio (for Android)
- Apple Developer account ($99/year)
- Google Play Developer account ($25 one-time)

### Installation Commands
```bash
# 1. Install Capacitor
npm install @capacitor/core @capacitor/cli
npm install @capacitor/ios @capacitor/android

# 2. Install plugins
npm install @capacitor/camera @capacitor/geolocation
npm install @capacitor/push-notifications @capacitor/share
npm install @capacitor/haptics @capacitor/app
npm install @capacitor/splash-screen @capacitor/status-bar @capacitor/keyboard

# 3. Initialize Capacitor
npx cap init "Time Bender Tours" "com.timebender.tours" --web-dir=dist

# 4. Add platforms
npx cap add ios
npx cap add android

# 5. Build and sync
npm run build
npx cap sync

# 6. Open native IDEs
npx cap open ios      # Requires macOS
npx cap open android
```

---

## Setup Instructions

### 1. Capacitor Configuration

Create `capacitor.config.ts`:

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
      backgroundColor: '#e0e0e0'
    },
    Keyboard: {
      resize: 'body',
      style: 'dark'
    },
    StatusBar: {
      style: 'light',
      backgroundColor: '#991933'
    }
  }
};

export default config;
```

### 2. iOS Configuration

**File:** `ios/App/App/Info.plist`

Add permission descriptions:
```xml
<key>NSCameraUsageDescription</key>
<string>Take photos during tours and compare historical images</string>

<key>NSLocationWhenInUseUsageDescription</key>
<string>Show nearby tours and track your tour progress</string>

<key>NSPhotoLibraryUsageDescription</key>
<string>Save and share tour photos</string>

<key>NSMicrophoneUsageDescription</key>
<string>Use voice commands with AI assistant</string>
```

**In Xcode:**
- Set Bundle Identifier: `com.timebender.tours`
- Set Team for code signing
- Set Deployment Target: iOS 13.0+
- Enable capabilities: Push Notifications, Background Modes

### 3. Android Configuration

**File:** `android/app/src/main/AndroidManifest.xml`

Add permissions:
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.INTERNET" />
```

**File:** `android/app/build.gradle`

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

### 4. Environment Variables

Create `.env.production`:
```
VITE_APP_ENV=production
VITE_API_BASE_URL=https://api.timebendertours.com
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_CRASH_REPORTING=true
```

---

## Testing Checklist

### Device Testing (P0 - Must Pass)

#### iOS (iPhone)
- [ ] Cold start under 3 seconds on iPhone 12
- [ ] Login flow works
- [ ] Location permission prompt shows and works
- [ ] Camera permission and photo capture works
- [ ] GPS tracking on active tour
- [ ] Offline mode (airplane mode) - read-only works
- [ ] Resume from background - state preserved
- [ ] Lock screen - tour continues
- [ ] Incoming call - app recovers
- [ ] Notch/safe area - no clipped content
- [ ] Keyboard - inputs not hidden

#### Android (Pixel or Samsung)
- [ ] Cold start under 3 seconds
- [ ] Hardware back button - closes modals first, then navigates
- [ ] All iOS tests above
- [ ] Different screen sizes (small phone, tablet)

### Network Testing
- [ ] Slow 3G simulation - no white screens
- [ ] Offline mode - appropriate banners shown
- [ ] API timeout handling - retries work
- [ ] Resume online - sync happens

### Performance
- [ ] Bundle size under 5MB initial load
- [ ] Images lazy loaded
- [ ] Scroll performance smooth (60fps)
- [ ] No memory leaks after 30 min use

### Security
- [ ] No API keys in client bundle
- [ ] Tokens stored securely
- [ ] Logout clears all sensitive data
- [ ] HTTPS only for API calls

---

## Store Submission

### Required Assets

#### App Icons
- **iOS:** 1024x1024 PNG (no transparency)
- **Android:** 512x512 PNG (32-bit)

#### Screenshots (minimum 3 per platform)
- **iPhone 6.7":** 1290 x 2796
- **Android Phone:** 1080 x 1920

See `StoreAssets.md` for complete requirements.

### App Store Metadata

**Name:** Time Bender Tours (30 chars iOS, 50 chars Android)

**Subtitle:** Explore Atlanta's history (30 chars iOS)

**Description:**
```
Discover Atlanta like never before with Time Bender Tours – your AI-powered guide to the city's hidden stories, historic moments, and must-see neighborhoods.

🗺️ GUIDED TOURS
• Curated walking tours through iconic Atlanta neighborhoods
• GPS-guided navigation with audio storytelling
• "Then & Now" photo comparisons

🤖 AI ASSISTANT
• Ask questions about nearby places
• Personalized tour recommendations
• Voice-activated navigation

📸 CREATE MEMORIES
• Photo challenges
• Custom itineraries
• Share experiences
• Unlock achievements
```

**Keywords (iOS):** atlanta,tours,history,walking tour,travel,tourism,guide

**Category:** Travel (iOS), Travel & Local (Android)

**Age Rating:** 4+ (Everyone)

**Privacy Policy:** https://timebendertours.com/privacy

**Support URL:** https://timebendertours.com/support

### Build & Upload

**iOS:**
1. Archive in Xcode (Product → Archive)
2. Validate → Upload to App Store Connect
3. Create App Store listing
4. Submit for review (typically 1-3 days)

**Android:**
1. Generate signed bundle (Build → Generate Signed Bundle)
2. Upload to Google Play Console
3. Create store listing
4. Submit for review (typically 1-3 days)

---

## Architecture Overview

### Native Plugin Abstraction
**File:** `components/utils/NativePlugins.js`

All native features have web fallbacks:
- Camera (native picker or web file input)
- Geolocation (native GPS or web API)
- Push Notifications (native or web)
- Share (native or web share API)
- Haptics (native or silent)

**Usage:**
```javascript
import { Camera, Geolocation } from '@/components/utils/NativePlugins';

const result = await Camera.takePicture({ quality: 90 });
const position = await Geolocation.getCurrentPosition();
```

### Error Handling
**File:** `components/utils/ErrorBoundary.js`

Global error boundary catches crashes and shows recovery UI.

### Network Resilience
**File:** `components/utils/NetworkRetry.js`

- Automatic retries with exponential backoff
- Timeout handling (30s default)
- Offline detection and queueing

### Offline Support
**File:** `components/utils/OfflineDetector.js`

Visual banner when offline, auto-reconnect detection.

### Performance
**File:** `components/utils/PerformanceOptimizer.js`

- Lazy image loading
- Bundle size monitoring
- Memory leak detection

---

## Known Issues & Limitations

### Current Limitations
1. **Offline Mode:** Read-only. Writes are queued but manual sync required.
2. **Push Notifications:** Backend integration not complete.
3. **Deep Links:** Not configured yet (needed for shared tour links).
4. **Background Location:** Not implemented (battery concerns).
5. **Analytics:** Tracking configured but not sending to backend.

### Platform-Specific Issues
**iOS:**
- Voice input requires user gesture (can't auto-start)
- File downloads require manual save prompt

**Android:**
- Some older devices may have WebView rendering issues
- Hardware acceleration required for smooth maps

### Future Enhancements
- [ ] Background audio narration
- [ ] Offline map tiles
- [ ] AR "Then & Now" overlay
- [ ] Social login (Apple, Google)
- [ ] In-app purchases for premium tours

---

## Next Steps

### Week 1: Native Setup
1. Run Capacitor installation commands
2. Configure iOS/Android projects
3. Add app icons and splash screens
4. Test on simulator/emulator

### Week 2: Real Device Testing
1. Test on physical iPhone
2. Test on physical Android device
3. Fix platform-specific issues
4. Performance optimization

### Week 3: Store Preparation
1. Create app store listings
2. Generate screenshots and videos
3. Write store descriptions
4. Setup crash reporting (Sentry)

### Week 4: Beta Testing
1. TestFlight (iOS) distribution
2. Google Play Internal Testing
3. Gather feedback
4. Fix critical bugs

### Week 5: Launch
1. Submit to App Store
2. Submit to Google Play
3. Monitor crash reports
4. Respond to reviews

---

## Support & Resources

**Documentation:**
- Capacitor: https://capacitorjs.com/docs
- iOS Guidelines: https://developer.apple.com/app-store/guidelines/
- Android Guidelines: https://developer.android.com/distribute/best-practices/launch

**Files to Reference:**
- `CapacitorSetup.md` - Detailed setup instructions
- `StoreAssets.md` - Complete asset requirements
- `NativePlugins.js` - Plugin usage examples
- `AppConfig.js` - Environment configuration

**Team Contacts:**
- Technical Lead: [Name/Email]
- QA Lead: [Name/Email]
- App Store Account Owner: [Name/Email]

---

## Definition of Done

✅ App launches on iPhone and Android device  
✅ Top 5 user flows work end-to-end  
✅ Offline mode tested and documented  
✅ Permissions work with proper explanations  
✅ No P0 crashes in 30-minute smoke test  
✅ Build is repeatable via documented steps  
✅ Store assets ready for submission  

**Last Updated:** 2026-01-26