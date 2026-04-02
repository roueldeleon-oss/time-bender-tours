# Capacitor Handoff Guide

## The Problem

Inside a Capacitor WebView, navigating to an external URL (Stripe checkout, OAuth login) can trap the user — the WebView loads the external page and the user has no way back to the app. The solution is to open external URLs in the **system browser**, then detect when the user returns to the app.

---

## Stripe Checkout Handoff Flow

### 1. User clicks "Buy"
`CheckoutButton.jsx` is used on all purchase pages (AddOns, Pricing).

```
CheckoutButton → createCheckout (backend) → Stripe session URL
```

The component calls `openCheckout(url, productName)` from `SafeExternalUrl.js`:

- **Native**: stores `{ productName, timestamp }` in `localStorage.pendingCheckout`, then opens Stripe URL in the system browser via `Browser.open()` or `window.open('_system')`
- **Web**: redirects via `window.location.href` (normal behavior)
- **In iframe (preview)**: blocked — alerts the user that checkout only works from the published app

### 2. User completes payment in system browser
Stripe redirects to the app's `Success` page URL (e.g. `https://yourapp.base44.app/Success?session_id=...`).

On native, this URL opens back in the WebView (since it's the app's own domain).

### 3. App resume detection
`AppResumeHandler.jsx` (mounted in `Layout.js`) listens for `appStateChange`:

```js
window.Capacitor.Plugins.App.addListener('appStateChange', (state) => {
  if (state.isActive) handleResume();
});
```

On resume:
1. Refreshes auth state (`base44.auth.me()`) — updates Layout's user state
2. Calls `consumePendingCheckout()` — reads and clears `localStorage.pendingCheckout`
3. If pending checkout found → logs it (entitlement verification happens server-side via webhook)

### 4. Webhook grants entitlements (server-side, authoritative)
`functions/stripeWebhook.js` handles `checkout.session.completed`:
1. Verifies Stripe signature
2. Creates a `Purchase` record
3. Looks up entitlements in `ENTITLEMENT_MAP`
4. Creates `UserEntitlement` records for the purchasing user
5. Idempotent — duplicate webhooks are safely ignored

**Entitlement types:**
- `tour_bundle` → creates `entitlement_id: "tour:{tourId}"` for each tour in the bundle
- `feature` → creates `entitlement_id: "feature:{feature_flag}"`

---

## Auth Login Handoff Flow

Same pattern for login redirects:

```js
import { safeRedirectToLogin } from '@/components/utils/SafeExternalUrl';

// In components that need auth:
safeRedirectToLogin(base44.auth, window.location.href);
```

- **Native**: stores `postLoginRedirect` in localStorage, opens login in system browser. On resume, `AppResumeHandler` refreshes auth state.
- **Web**: calls `base44.auth.redirectToLogin(nextUrl)` (standard redirect)

---

## Pending Checkout Format

```json
{
  "productName": "Premium Neighborhood Pack",
  "timestamp": 1708800000000
}
```

- Stored in `localStorage.pendingCheckout`
- Cleared immediately when consumed
- Considered expired if older than 30 minutes

---

## Backend: createCheckout Function

Key metadata included in every Stripe session:
```js
metadata: {
  base44_app_id: Deno.env.get('BASE44_APP_ID'),
  sku: sku,                           // e.g. 'bundle_premium_neighborhood_pack'
  user_id: userId || 'anonymous',     // Base44 user ID if authenticated
}
```

The webhook uses `user_id` from metadata to grant entitlements. Anonymous purchases create a `Purchase` record but no entitlements.

---

## SKU → Entitlement Mapping

Defined in `functions/stripeWebhook.js`:

| SKU | Type | Entitlement |
|-----|------|------------|
| `bundle_premium_neighborhood_pack` | `tour_bundle` | 7 tour entitlements |
| `addon_pro_photo_tools` | `feature` | `feature:pro_photo_tools` |
| `addon_haunted_atl_lens` | `feature` | `feature:haunted_lens` |
| `addon_time_capsule_keepsake` | `feature` | `feature:time_capsule_video` |
| `addon_accessibility_plus` | `feature` | `feature:accessibility_plus` |
| `addon_friends_teams_mode` | `feature` | `feature:friends_teams_mode` |
| `addon_creator_tipjar_unlockables` | `feature` | `feature:creator_tipjar` |
| `feature_beltline_interactive_map` | `feature` | `feature:beltline_interactive_map` |
| `feature_atlanta_interactive_map` | `feature` | `feature:atlanta_interactive_map` _(legacy alias, still supported)_ |

---

## Tour Instantiation Flow (Added 2026-04-02)

When a user chooses to "Start" or "Customize" a base Tour, the app creates a personal, editable copy via the `instantiateTour` backend function. This preserves the immutable canonical Tour while giving each user their own mutable `UserItinerary`.

### How It Works

```
User taps "Start Tour"
  → Frontend calls instantiateTour({ tour_id })
  → Backend fetches Tour + all TourStops
  → Creates a UserItinerary (status: "in_progress", owner: user email or "anonymous")
  → Bulk-copies TourStops → ItineraryItems (preserves order, clusters map to days)
  → Returns { itinerary_id, title, stop_count }
  → Frontend navigates to the user's personal ItineraryBuilder/TourExperience with itinerary_id
```

### Key Behaviors

- **Non-destructive**: the base `Tour` and `TourStop` records are never modified.
- **Per-user isolation**: each user gets their own `UserItinerary` with independent `ItineraryItem` records.
- **Guest support**: if no authenticated user exists, `user_email` is set to `"anonymous"`.
- **Cluster → Day mapping**: TourStop clusters are mapped to day numbers (cluster 1 = Day 1, etc.). Stops without a cluster default to Day 1.
- **Default travel mode**: all copied items default to `travel_mode: "walk"` — users can override per stop.

### Progress Tracking & Resume

The `UserItinerary` entity supports persistent progress via two fields:

| Field | Purpose |
|-------|---------|
| `status` | `planning` / `in_progress` / `completed` |
| `current_item_id` | ID of the last completed `ItineraryItem` — resume picks up from here |

Combined with `ItineraryItem.completed` (boolean), the app can:
1. Identify which stop the user is on
2. Resume from exactly where they left off across sessions
3. Show overall tour progress (completed items / total items)

### User Customization After Instantiation

Once a `UserItinerary` exists, users can freely:
- ✅ Reorder `ItineraryItem`s (change `order`)
- ✅ Add custom stops (`item_type: "custom_stop"`)
- ✅ Remove stops (delete `ItineraryItem`)
- ✅ Change `travel_mode` per stop (`walk`, `bike`, `marta`, `drive`)
- ✅ Mark stops complete (`completed: true`) and track current position (`current_item_id`)

None of these changes affect the base `Tour` or other users' itineraries.

---

## Testing Checklist

> ⚠️ **Stripe is now in Live Mode** — real cards will be charged. Use a real card for end-to-end testing, or switch to test keys in secrets for sandbox testing.

1. Click "Buy" on `/Pricing` or `/AddOns`
2. Complete checkout with a real card (Live Mode)
3. Complete checkout → redirects to `/Success`
4. Check **Dashboard → Data → Purchase** for a new record
5. Check **Dashboard → Data → UserEntitlement** for granted entitlements
6. Check **Dashboard → Code → Functions → stripeWebhook** logs for confirmation

**Tour Instantiation Testing:**
1. Call `instantiateTour` with a valid `tour_id`
2. Verify a new `UserItinerary` record is created in **Dashboard → Data → UserItinerary**
3. Verify `ItineraryItem` records match the `TourStop` count for that tour
4. Verify `current_item_id` updates correctly as stops are completed
5. Close and reopen tour → confirm resume lands on the correct next stop

For native app testing, verify the system browser opens (not WebView) and the app resumes correctly after payment.

---

## Native In-App Purchases (iOS & Android) — Staged for Mobile Release

> **Status: Not yet implemented. Staged for the Capacitor mobile build phase.**
> The current Stripe integration handles all web payments (including mobile browsers on Android/iOS Chrome). When mobile apps are submitted to the App Store and Google Play, Apple and Google require their own native payment systems for digital content purchased within the app.

### ⚠️ Platform Detection — Important Fix (2026-03-29)

`BeltlineMapBilling.js` (and all billing services) use `window.Capacitor?.isNativePlatform?.()` to determine whether to route to native IAP or Stripe:

```js
const isNative = !!(window.Capacitor?.isNativePlatform?.());
if (!isNative) return 'web'; // → Stripe checkout
```

**This means:**
- ✅ Android Chrome / iOS Safari (mobile browser) → Stripe web checkout
- ✅ Capacitor native shell (real app build) → native IAP (when implemented)
- ❌ **Do NOT** use `navigator.userAgent` Android/iOS detection alone — that would incorrectly block mobile browser users from purchasing via Stripe

### How It Will Work

#### 1. Product Setup (One-time, before submission)

**Apple App Store Connect:**
- Log in to [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
- Navigate to your app → **In-App Purchases** → Create each product
- Use Product IDs that match the `store_sku_ios` field in the `Product` entity (e.g. `com.timebendertours.neighborhoods`)

**Google Play Console:**
- Log in to [play.google.com/console](https://play.google.com/console)
- Navigate to **Monetize → Products → In-app products**
- Use Product IDs that match `store_sku_android` in the `Product` entity

#### 2. Install the IAP Plugin

```bash
npm install @capgo/capacitor-purchases
npx cap sync
```

This plugin provides a single unified API that wraps both **Apple StoreKit** and **Google Play Billing**.

#### 3. Purchase Flow (Frontend)

Replace the IAP stubs in `BeltlineMapBilling.js` (and other billing services) with a platform-aware version:

```
User taps "Buy"
  → Detect platform: window.Capacitor?.isNativePlatform?.() → true/false
  → Native iOS/Android: call Purchases.getProducts([store_sku]) → native payment sheet appears
  → User completes payment (Apple/Google handle all UI and fraud)
  → Plugin returns a receipt/purchase token
  → App sends receipt to backend (validateMobilePurchase function)
  → Backend validates with Apple/Google servers
  → Backend writes UserEntitlement record (same as Stripe webhook does today)
  → User sees content unlocked
```

#### 4. Backend Validation (To Be Built)

Create a new backend function `functions/validateMobilePurchase.js`:

- **iOS**: Send receipt to `https://buy.itunes.apple.com/verifyReceipt` with your shared secret
- **Android**: Use Google Play Developer API to verify the purchase token
- On success: create a `Purchase` record and `UserEntitlement` records — identical structure to what `stripeWebhook.js` does today

#### 5. Entitlement Architecture (Already Compatible)

The `UserEntitlement` entity already has a `source` field with values `ios`, `android`, `web`. No schema changes needed — the mobile purchases simply use the appropriate source value.

| Platform | Payment Handler | Entitlement Source |
|----------|----------------|-------------------|
| Web / Mobile Browser | Stripe webhook | `web` |
| iOS App (Capacitor native) | Apple StoreKit + `validateMobilePurchase` | `ios` |
| Android App (Capacitor native) | Google Play Billing + `validateMobilePurchase` | `android` |

#### 6. Implementation Checklist (When Ready)

- [ ] Set up products in App Store Connect (match `store_sku_ios` values)
- [ ] Set up products in Google Play Console (match `store_sku_android` values)
- [ ] Install `@capgo/capacitor-purchases` and sync
- [ ] Replace IAP stubs in billing services with `@capgo/capacitor-purchases` calls
- [ ] Build `functions/validateMobilePurchase.js` backend function
- [ ] Add Apple shared secret and Google service account key as secrets
- [ ] Test on physical iOS device (StoreKit sandbox) and Android device (Play test track)
- [ ] Confirm `UserEntitlement` records are created correctly post-purchase

#### Important Notes

- Apple takes **30%** (15% for small developers) and Google takes **15-30%** of every in-app purchase
- Stripe cannot be used for digital content purchases within iOS/Android apps per Apple/Google policy — it can only be used for physical goods or web purchases
- The web version (including mobile browsers) continues using Stripe indefinitely; only the native Capacitor app builds require native IAP