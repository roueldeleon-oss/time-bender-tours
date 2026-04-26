# Capacitor Handoff Guide - Time Bender Tours

## Project Overview

**App Name:** Time Bender Tours  
**Platform:** React + Base44 Backend + Capacitor  
**Target:** iOS and Android  
**Version:** 1.0 (Pilot - Atlanta)  
**Bundle ID:** com.timebendertours.app

## Architecture Summary

### Tech Stack
- **Frontend:** React 18, Tailwind CSS, Framer Motion
- **Backend:** Base44 (BaaS with built-in auth, database, integrations)
- **Native Wrapper:** Capacitor 5+
- **State Management:** TanStack Query (React Query)
- **UI Components:** shadcn/ui + custom neumorphic design system
- **Maps:** React Leaflet
- **Internationalization:** EN/ES support via LanguageContext

### Key Features

#### 1. AI Tour Guide
- **Location:** `components/landing/AITourGuideSearch.js`
- Uses Base44's `InvokeLLM` integration with internet context
- Geolocation-aware recommendations
- Bilingual support (EN/ES)

#### 2. Camera-Based Discovery
- **Location:** `pages/Camera.js`
- Uses Capacitor Camera plugin
- AI vision analysis via Base44 integrations
- Landmark detection with predefined coordinates
- Creates InfoSpot entities from discoveries

#### 3. Tour Navigation
- **Location:** `pages/TourExperience.js`, `components/tours/TourNavigator.js`
- Multi-modal routing (walk, bike, MARTA, drive)
- Real-time proximity detection
- Weather-based route optimization
- Audio narration support

#### 4. Premium Features (IAP)
- **Location:** `components/tours/PremiumBundlePaywall.js`
- In-App Purchases for tour bundles
- Entitlement system via UserEntitlement entity
- Restoration flow for reinstalls

#### 5. Group Sessions
- **Location:** `pages/GroupSession.js`
- Real-time location sharing
- Team-based gamification
- Invite code system

#### 6. Accessibility
- **Location:** `pages/AccessibilitySettings.js`
- High contrast modes
- Haptic feedback controls
- Text scaling
- Screen reader optimization

## Database Entities

### Core Entities
1. **Tour** - Tour definitions with themes, types, and metadata
2. **TourStop** - Individual stops with coordinates and narratives
3. **Neighborhood** - City districts with featured POIs
4. **NeighborhoodPOI** - Points of interest with rich metadata
5. **InfoSpot** - User-discovered locations via camera
6. **TourRating** - User reviews and ratings
7. **KnownLandmark** - Predefined landmarks for AI matching

### User & Access
8. **User** - Built-in Base44 entity (email, role, full_name)
9. **UserEntitlement** - Premium access tracking
10. **Purchase** - IAP transaction records
11. **AccessibilityProfile** - Per-user accessibility settings

### Gamification
12. **Achievement** - Unlockable achievements
13. **UserProgress** - User stats and progress
14. **LeaderboardEvent** - Group session scoring

### Commerce
15. **Product** - IAP product definitions
16. **Bundle** - Tour bundle packages
17. **CreatorProfile** - User-generated content creator profiles
18. **SupportTransaction** - Tip jar transactions

### Events & Groups
19. **GroupSession** - Multi-user tour sessions
20. **MemberPresence** - Real-time location data
21. **Team** - Group session teams
22. **Event** - Organized tour events
23. **EventTour** - Event-specific tours

### Content Management
24. **UserItinerary** - Custom trip planning
25. **ItineraryItem** - Individual itinerary entries
26. **QuestPack** - Themed quest collections

### Admin & QA
27. **AuditEvent** - Analytics tracking
28. **TestResult** - QA test results
29. **QARunbook** - Testing procedures
30. **QAIssue** - Bug tracking
31. **Notification** - Push notifications

## Key Components

### Layout & Navigation
- `Layout.js` - Main app wrapper with neumorphic theme
- `components/layout/Header.js` - Top navigation (no language toggle, just notification bell)
- `components/layout/MobileNav.js` - Mobile slide-out menu
- `components/landing/Footer.js` - App footer

### Context Providers
- `components/context/LanguageContext.js` - EN/ES language switching
- Wrapped in Layout.js for global access

### Native Integration
- `components/utils/AndroidBackHandler.js` - Hardware back button
- `components/utils/OfflineDetector.js` - Network status monitoring
- `components/utils/PermissionRequest.js` - Permission handling
- `components/utils/NativePlugins.js` - Plugin initialization

### Reusable Components
- `components/landing/LanguageToggle.js` - Language switcher (on home page only)
- `components/ai/AIAssistantWidget.js` - Floating AI chat widget
- `components/notifications/NotificationBell.js` - Push notification UI
- `components/tours/TourSharing.js` - Social sharing with QR codes
- `components/tours/AITourRecommendations.js` - Personalized suggestions

## Styling System

### Neumorphic Design
Custom CSS in `Layout.js`:
- `.neumorphic-card` - Main card style
- `.neumorphic-button` - Primary buttons
- `.neumorphic-button-coral` - Accent buttons (#C5765E)
- `.neumorphic-button-green/teal/blue/purple` - Themed buttons
- `.neumorphic-input` - Form inputs
- `.neumorphic-badge` - Small labels

### Brand Colors
- Primary: #C5765E (coral)
- Background: #e0e0e0 (light gray)
- Shadows: #bebebe / #ffffff

### Safe Area Support
```css
body {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
  /* ... */
}
```

## Translations

**Location:** `components/translations/translations.js`

Bilingual support for:
- Navigation labels
- Tour discovery
- Profile and settings
- AI tour guide
- Common actions

Usage:
```javascript
import { useLanguage } from '@/components/context/LanguageContext';
import { getTranslations } from '@/components/translations/translations';

const { language } = useLanguage();
const t = getTranslations(language);
```

## Base44 SDK Usage

### Authentication
```javascript
import { base44 } from '@/api/base44Client';

const user = await base44.auth.me(); // Get current user
await base44.auth.updateMe(data); // Update user
base44.auth.logout(); // Logout
base44.auth.redirectToLogin(); // Redirect to login
```

### Entities
```javascript
// List
const tours = await base44.entities.Tour.list('-updated_date', 20);

// Filter
const tours = await base44.entities.Tour.filter({tour_type: 'free'}, '-created_date', 10);

// Create
const tour = await base44.entities.Tour.create(tourData);

// Update
await base44.entities.Tour.update(id, updatedData);

// Delete
await base44.entities.Tour.delete(id);

// Real-time subscriptions
const unsubscribe = base44.entities.MemberPresence.subscribe((event) => {
  // Handle create, update, delete events
});
```

### Integrations
```javascript
// AI Analysis
const result = await base44.integrations.Core.InvokeLLM({
  prompt: "Analyze this location...",
  add_context_from_internet: true,
  response_json_schema: {...}
});

// File Upload
const {file_url} = await base44.integrations.Core.UploadFile({file});

// Image Generation
const {url} = await base44.integrations.Core.GenerateImage({
  prompt: "Historic Atlanta landmark..."
});

// Email
await base44.integrations.Core.SendEmail({
  to: email,
  subject: "Welcome to Time Bender Tours",
  body: "..."
});
```

### Analytics
```javascript
base44.analytics.track({
  eventName: "tour_started",
  properties: { tour_id: "atl_downtown", mode: "walking" }
});
```

## Capacitor Plugins Used

### Official Plugins
1. **@capacitor/geolocation** - Location services
2. **@capacitor/camera** - Photo capture
3. **@capacitor/filesystem** - File storage
4. **@capacitor/app** - App lifecycle events
5. **@capacitor/haptics** - Vibration feedback
6. **@capacitor/status-bar** - Status bar styling
7. **@capacitor/network** - Connectivity monitoring
8. **@capacitor/share** - Native sharing
9. **@capacitor/browser** - In-app browser
10. **@capacitor/toast** - Native toast messages
11. **@capacitor/push-notifications** - Push notifications

### Community Plugins
12. **@capacitor-community/in-app-purchases** - IAP for premium bundles
13. **@capacitor-community/speech-recognition** - Voice input

## Environment Setup

### Required Environment Variables
```
VITE_APP_NAME=Time Bender Tours
VITE_BASE44_API_URL=<your_base44_url>
```

### Development Mode
```bash
npm run dev
npx cap sync
npx cap open ios # or android
```

### Production Build
```bash
npm run build
npx cap sync
npx cap copy
```

## Page Routes

Main pages (see `pages.config.js` for mainPage setting):
- `/` - Home (Landing with AI search, hero carousel)
- `/tours-discovery` - Browse tours and neighborhoods
- `/tour-experience` - Active tour with navigation
- `/camera` - AI landmark discovery
- `/neighborhood-detail` - Neighborhood POI viewer
- `/profile` - User profile and stats
- `/achievements` - Gamification achievements
- `/accessibility-settings` - Accessibility controls
- `/my-packs` - Purchased bundles
- `/add-ons` - Available premium content
- `/privacy-policy` - Privacy information
- `/about` - App information

## Known Implementation Notes

### 1. Paywall System
- Premium tours require UserEntitlement check
- Uses `@capacitor-community/in-app-purchases` for native IAP
- Products defined in Product entity
- Bundles in Bundle entity with multiple tours

### 2. Geolocation Strategy
- Requests location on app load where needed
- Falls back to Atlanta coordinates (33.7490, -84.3880)
- Proximity detection uses radius_m from POI entities
- Continuous tracking during active tours

### 3. Offline Support
- `OfflineDetector` monitors network status
- Tours can be pre-loaded (future feature)
- Fallback UI for offline mode
- Queue actions for sync when online

### 4. Accessibility Features
- Stored per-user in AccessibilityProfile entity
- Haptic intensity levels
- Text scaling multipliers
- High contrast and reduced motion options

### 5. Real-time Features
- Group sessions use Base44 entity subscriptions
- MemberPresence updates every 10 seconds
- Leaderboard events for gamification
- Automatic cleanup on session expiry

### 6. Audio Narration
- Text-to-speech for POI descriptions
- Stored in `audio.narration_text` field
- Controlled via TourNavigator component

## Testing Checklist

### iOS
- [ ] Location permissions working
- [ ] Camera capture and analysis
- [ ] IAP purchase flow
- [ ] IAP restore purchases
- [ ] Push notifications
- [ ] Haptic feedback
- [ ] Offline mode
- [ ] Voice recognition
- [ ] Safe area insets (notch)
- [ ] Dark/light status bar

### Android
- [ ] Location permissions working
- [ ] Camera capture and analysis
- [ ] IAP purchase flow (Google Play)
- [ ] IAP restore purchases
- [ ] Push notifications
- [ ] Haptic feedback
- [ ] Offline mode
- [ ] Voice recognition
- [ ] Hardware back button
- [ ] System navigation gestures

### Cross-Platform
- [ ] Language toggle (EN/ES)
- [ ] Tour navigation (all modes)
- [ ] AI tour guide search
- [ ] Social sharing
- [ ] QR code generation
- [ ] Accessibility settings
- [ ] Profile management
- [ ] Tour ratings
- [ ] Group sessions

## Deployment

### iOS App Store
1. Update version in Xcode project
2. Create screenshots (6.7", 6.5", 5.5")
3. Prepare App Store listing
4. Submit via App Store Connect
5. Include privacy manifest

### Google Play Store
1. Update version in build.gradle
2. Create screenshots (phone & tablet)
3. Prepare Play Store listing
4. Upload AAB bundle
5. Configure store presence

## Support & Maintenance

### Analytics Tracking
- Events tracked via `base44.analytics.track`
- View in Base44 Analytics Dashboard
- Key events: tour starts, completions, purchases, camera usage

### User Data
- User entity stores profile data
- UserProgress tracks stats
- Purchase history in Purchase entity
- All queries respect RLS rules

### Error Handling
- React error boundaries implemented
- No try/catch blocks (errors bubble to you for fixes)
- Network errors handled by NetworkRetry component

## Contact & Resources

- **Base44 Docs:** https://base44.com/docs
- **Capacitor Docs:** https://capacitorjs.com/docs
- **Project Repository:** [Your repo URL]
- **Support:** [Your support contact]

## Migration Notes for New Developer

1. **Clone & Install:**
   ```bash
   git clone <repo>
   npm install
   ```

2. **Configure Base44:**
   - Get Base44 API credentials
   - Update `.env` file

3. **Native Setup:**
   ```bash
   npx cap add ios
   npx cap add android
   npx cap sync
   ```

4. **Install Plugins:**
   ```bash
   npm install @capacitor/geolocation @capacitor/camera
   # ... (see CapacitorSetup.md for full list)
   ```

5. **Test Build:**
   ```bash
   npm run build
   npx cap open ios
   ```

6. **Configure Signing:**
   - iOS: Add team in Xcode
   - Android: Generate keystore

7. **Test on Device:**
   - Run from Xcode/Android Studio
   - Test all location and camera features

## Future Roadmap Items

- AR overlay for historical images (Then/Now)
- Offline tour packages
- Creator marketplace
- Live event tours
- Advanced gamification (team challenges)
- Integration with local tourism boards
- Multi-city expansion beyond Atlanta

---

**Last Updated:** January 2026  
**Maintained By:** Base44 AI Assistant