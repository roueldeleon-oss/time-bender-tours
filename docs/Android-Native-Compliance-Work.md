# Android Native Compliance Work — Handoff for Native Dev

**App:** Time Bender Tours ATL
**Stack:** React + Vite (web) wrapped with Capacitor → Android
**Published app URL:** https://timebendertours.base44.app
**Prepared:** 2026-08-28

This document covers the Google Play requirements that **cannot** be satisfied from the
web/React layer and require native Android work. It also lists the JS-side work that has
already been completed so the native dev knows what's already handled.

---

## 1. Status summary

| Requirement | Enforcement | Layer | Status |
|---|---|---|---|
| Reduced memory usage (Anon RSS + Swap, Bitmap) | Feb 2027 | Native + JS | JS leaks fixed (see §2). Native profiling still needed. |
| DEX code optimization (≥25% shrink/obfuscate/optimize) | Feb 2027 | Native (R8) | **Not started** — native only. See §3. |
| Zero-Tap Sign-In Restoration | Apr 2027 | Native (Credential Manager) | **Not started** — native only. See §4. |
| `FOREGROUND_SERVICE_LOCATION` declaration | Active (Play Console flagging) | Native manifest | Needs resolution — see §5. |
| `AD_ID` (advertising ID) declaration | Active (Data safety) | Native manifest | Needs resolution — see §6. |

---

## 2. JS-side memory work already completed (no native action needed)

These were real resource leaks found and fixed in the React/WebView layer:

1. **`src/components/ar/ARView.jsx` — camera MediaStream leak (HIGH).**
   `stopCamera()` read `stream` from a stale closure captured when the effect first ran
   (when `stream` was `null`), so camera + video tracks were never stopped on unmount.
   Fixed by storing the stream in a `streamRef` and stopping tracks from the ref in cleanup.

2. **`src/pages/TourExperience.jsx` — speechSynthesis not cancelled (MEDIUM).**
   `window.speechSynthesis.speak(...)` narration kept playing in the background after
   leaving the tour page. Added a cleanup `useEffect` that calls `speechSynthesis.cancel()`
   on unmount.

3. **`src/components/utils/AppResumeHandler.jsx` — Capacitor `appStateChange` listener (LOW).**
   The `addListener` promise could resolve after unmount, so cleanup ran before the
   listener was assigned and the listener escaped. Fixed with a `cancelled` flag pattern.

### JS items reviewed and confirmed clean (no action)
- `src/components/tours/TourNavigator.jsx` — geolocation `watchPosition` is properly cleared on unmount.
- `src/components/utils/OfflineDetector.jsx` — online/offline listeners properly removed.
- `src/components/ai/AIChat.jsx` — SpeechRecognition is non-continuous and self-terminates.
- `src/components/utils/PushTokenRegistrar.jsx` — push listeners properly removed.
- Map pages (`AtlantaMap.jsx`, `Map.jsx`) — use React Query, no lingering timers/listeners.
- `src/components/notifications/NotificationBell.jsx` — uses React Query `refetchInterval: 30000`. React Query v5 defaults pause this when the window is inactive. **Worth confirming behavior in the Capacitor WebView when backgrounded** — if polling continues while backgrounded, set `refetchIntervalInBackground: false` explicitly (native dev to verify with Android Profiler).

### JS items deferred (larger refactor, separate effort)
- **Bundle splitting.** Heavy libraries (`three` for AR, `recharts` for charts, `jspdf` +
  `html2canvas` for export) are bundled together. Code-splitting these into lazy-loaded
  route chunks would reduce initial JS parse/heap. This is a Vite/router refactor, not
  native. Flag for a follow-up web task.

---

## 3. DEX code optimization (Feb 2027) — NATIVE

**Requirement:** Apps with >10 MB DEX code must achieve ≥25% shrinkage, ≥25% obfuscation,
≥25% optimization (R8/ProGuard). Measured in Play Console → App Bundle Explorer.

### Why it's native-only
This app's logic lives in the **WebView JS bundle, not in DEX**. The native DEX is only
Capacitor core + the two Capacitor plugins in use (`@capacitor/camera`, `@capacitor/filesystem`).
That DEX is almost certainly well under the 10 MB "non-negligible" threshold, so the
requirement **may not apply at all**. Confirm the DEX size in App Bundle Explorer first.

### Tasks for native dev
1. Open Play Console → the app → Releases → App Bundle Explorer. Read the DEX size and the
   current optimization/obfuscation/shrink percentages.
2. If DEX < 10 MB → requirement does not apply; no action.
3. If DEX ≥ 10 MB → enable R8 full mode + resource shrinking in `android/app/build.gradle`:
   ```gradle
   android {
       buildTypes {
           release {
               minifyEnabled true
               shrinkResources true
               proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
           }
       }
   }
   ```
   Add a `proguard-rules.pro` with keep rules for Capacitor bridge classes and any plugin
   entry points (the Capacitor plugins document their required keep rules).
4. Re-build the bundle and confirm the three percentages each reach ≥25% in Bundle Explorer.
5. Use the R8 Configuration Analyzer (`./gradlew :app:analyzeR8Release` if available) to
   inspect rules.

---

## 4. Zero-Tap Sign-In Restoration (Apr 2027) — NATIVE

**Requirement:** Apps that offer sign-in must support "restore credentials" via the
Credential Manager (passkeys / saved Google credentials) so users are restored
zero-tap on reinstall or new device.

### App context
The app is "no login required" (public app), but it **does** offer optional login
(Profile, GroupSession, CreatorSupport). Because a sign-in path exists, this will apply.

### Tasks for native dev
1. Integrate `androidx.credentials:credentials` (Credential Manager) and
   `com.google.android.libraries.identity:identity-credentials` for the Google restore
   flow.
2. Implement a Credential Manager restore flow at app first-launch / cold start:
   call `getCredential()` with a `GetCredentialRequest` containing a
   `PasswordCredential` / `PublicKeyCredential` option + Google ID restore option.
   On a successful restore credential, silently sign the user in (bridge to the
   existing Base44 auth session).
3. Wire the existing sign-in UI to also call `createCredential()` so credentials are
   saved (so future restore works).
4. Capacitor integration: this needs a custom Capacitor plugin or native code in
   `MainActivity` since there is no first-party Capacitor Credential Manager plugin.
   Expose a method the WebView can invoke via `window.Capacitor.Plugins`.
5. Verify the zero-tap restore on a clean install on a second device with the same
   Google account.

**Reference:** https://developer.android.com/identity/sign-in/credential-manager

---

## 5. `FOREGROUND_SERVICE_LOCATION` permission — NATIVE (resolve before next submission)

Google Play is asking what tasks require `FOREGROUND_SERVICE_LOCATION`. **The app does
not implement a real foreground service for location.** All location use is foreground-only
browser geolocation (`navigator.geolocation`) inside the Capacitor WebView. The permission
is almost certainly being injected by a dependency, not by code we wrote.

### Recommended path: remove the permission (no real background location feature exists)
1. Inspect the merged manifest:
   ```
   cd android && ./gradlew :app:processReleaseManifest
   # then read android/app/build/intermediates/merged_manifest/release/AndroidManifest.xml
   ```
   Search for `FOREGROUND_SERVICE` and `FOREGROUND_SERVICE_LOCATION`.
2. Identify the dependency that injects it. Common culprits: a background-geolocation
   Capacitor plugin, or a transitive SDK. Check `android/app/build.gradle` dependencies
   and `package.json` for any `*-geolocation` / background-location plugin.
3. If unused, strip it via manifest merge in `android/app/src/main/AndroidManifest.xml`:
   ```xml
   <uses-permission android:name="android.permission.FOREGROUND_SERVICE" tools:node="remove"/>
   <uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION" tools:node="remove"/>
   ```
   with `xmlns:tools="http://schemas.android.com/tools"` on the `<manifest>` tag.
4. Rebuild, confirm the merged manifest no longer contains it, and re-submit. Google will
   then stop asking for the declaration and no demo video is needed.

### Alternative path (only if a real background-location feature is wanted)
If product genuinely wants background/continuous location (e.g., to make the
`GroupSession` live location sharing actually work while the phone is pocketed), then:
1. Add a proper Capacitor background-geolocation plugin that runs a real foreground service
   with a persistent notification.
2. Wire it to a real user-facing feature (e.g., group session live map).
3. Show the mandatory in-app disclosure before requesting the runtime permission.
4. Request `ACCESS_FINE_LOCATION` then `ACCESS_BACKGROUND_LOCATION`.
5. Record the Google Play demo video showing: the feature, the disclosure, the runtime
   prompts, the persistent foreground-service notification, and the location updating
   **while the app is backgrounded / screen off**.
6. Declare "User-initiated location sharing" (and/or "Navigation") in the Play Console form.

**Default recommendation: remove.** The group-session live-location feature is currently
a placeholder (`Meet-at-Midpoint` button does nothing; `MemberPresence` is never written
from the client), so there is no real feature to justify the permission today.

---

## 6. `AD_ID` (advertising ID) permission — NATIVE (resolve before next submission)

The app does **not** use an advertising ID. No ad/analytics SDKs that read it are in the
JS dependencies (no AdMob, no Firebase Analytics, no Facebook SDK). If
`com.google.android.gms.permission.AD_ID` appears in the merged manifest, it's pulled in
transitively by a native dependency (commonly via Google Play Services).

### Tasks for native dev
1. Check the merged manifest (same command as §5) for `com.google.android.gms.permission.AD_ID`.
2. If present and unused, strip it:
   ```xml
   <uses-permission android:name="com.google.android.gms.permission.AD_ID" tools:node="remove"/>
   ```
3. In the Play Console Data safety / "Advertising ID" declaration, declare **No** once the
   permission is gone from the merged manifest.

---

## 7. General Android vitals / memory follow-up (native)

To verify the JS fixes and catch native-side memory issues before Feb 2027:

1. Run Android Studio **Profiler → Memory** on a release build (or profileable build) and
   capture the Anon RSS + Bitmap memory across these flows:
   - Open a tour → Start Navigation → background the app → return → leave the tour.
   - Open Camera → capture → open AR View → close AR → leave Camera.
   - Open Atlanta Map → pan/zoom with many POI markers → leave.
2. Confirm no continuous growth after leaving each flow (the AR camera fix should show
   the MediaStream being released on AR close).
3. Watch for bitmap memory held in **background/cached** states specifically (Google's
   bitmap threshold: >200 MB background, >400 MB cached).
4. In Play Console → Android vitals → Memory, monitor the 90th percentile Anon RSS and
   Bitmap over 28 days once the fixed build is live.

### Native-side memory levers to check
- Capacitor WebView configuration: confirm the WebView isn't holding large image caches.
  Consider `WebView.setRenderGoneHint` / clearing the WebView cache on low-memory.
- Image loading: tour/POI images are remote (Unsplash / CDN). Verify the image cache
  (`OkHttp` / Glide if used natively) is bounded and cleared on `onTrimMemory(TRIM_MEMORY_UI_HIDDEN)`.
- `onTrimMemory` handling: implement in `MainActivity` to release native caches when the
  app goes background — this directly improves the bitmap-in-background metric.
- Confirm no background service / Wakelock is unintentionally held (relates to §5).

---

## 8. Pointers for the native dev

- Capacitor config: `src/capacitor.config.json` (plugins: `PushNotifications`, `Browser`).
- Android project: `android/app/src/main/AndroidManifest.xml` (for §5, §6 merge rules).
- Gradle: `android/app/build.gradle` (for §3 R8 config).
- JS files already audited/fixed: see §2.
- Published function base URL for any native→backend calls:
  `https://timebendertours.base44.app/functions/<functionName>` (use only for URLs
  registered outside the app; in-app calls go through the Base44 SDK).

---

## 9. Quick checklist for next submission

- [ ] DEX size + optimization % checked in App Bundle Explorer (§3)
- [ ] R8 enabled if DEX ≥ 10 MB (§3)
- [ ] Credential Manager restore flow implemented if login is offered (§4)
- [ ] `FOREGROUND_SERVICE_LOCATION` removed from merged manifest OR real foreground
      service + demo video implemented (§5)
- [ ] `AD_ID` removed from merged manifest; Data safety declared "No" (§6)
- [ ] Memory profiled with Android Profiler across the key flows (§7)
- [ ] `onTrimMemory` releases native caches (§7)
- [ ] JS leak-fix build shipped (ARView, TourExperience, AppResumeHandler) (§2)