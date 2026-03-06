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
| `feature_atlanta_interactive_map` | `feature` | `feature:atlanta_interactive_map` |

---

## Testing Checklist

1. Click "Buy" on `/Pricing` or `/AddOns`
2. Use test card `4242 4242 4242 4242` (any future date, any CVC)
3. Complete checkout → redirects to `/Success`
4. Check **Dashboard → Data → Purchase** for a new record
5. Check **Dashboard → Data → UserEntitlement** for granted entitlements
6. Check **Dashboard → Code → Functions → stripeWebhook** logs for confirmation

For native app testing, verify the system browser opens (not WebView) and the app resumes correctly after payment.