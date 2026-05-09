/**
 * BeltlineMapBilling — purchase abstraction layer
 * Provider adapters: apple_iap | google_play | stripe_web | admin_grant | founder_pass
 * Add native StoreKit / Play Billing adapters here without touching the rest of the app.
 */
import { base44 } from '@/api/base44Client';
import { createCheckout } from '@/functions/createCheckout';
import { checkBeltlineMapAccess } from '@/functions/checkBeltlineMapAccess';
import { claimFounderMapPass } from '@/functions/claimFounderMapPass';

export const FEATURE_KEY = 'beltline_interactive_map';
export const ENTITLEMENT_ID = `feature:${FEATURE_KEY}`;
export const PRICE_USD = 3.99;
export const PRICE_DISPLAY = '$3.99';
export const SKU = 'feature_beltline_interactive_map';

// ─── Anonymous install ID (no-login users) ───────────────────────────────────
const INSTALL_ID_KEY = 'tbt_install_id';

export function getOrCreateInstallId() {
  let installId = localStorage.getItem(INSTALL_ID_KEY);
  if (!installId) {
    installId = crypto.randomUUID();
    localStorage.setItem(INSTALL_ID_KEY, installId);
  }
  return installId;
}

// ─── Product details ────────────────────────────────────────────────────────
export function getProductDetails() {
  return {
    feature_key: FEATURE_KEY,
    entitlement_id: ENTITLEMENT_ID,
    title: 'Beltline Interactive Map',
    description: 'Full interactive Beltline map with clickable stops, route overlays, and deeper discovery.',
    price_usd: PRICE_USD,
    price_display: PRICE_DISPLAY,
    sku: SKU,
    purchase_type: 'one_time_lifetime',
    restore_supported: true,
  };
}

// ─── Verify entitlement via server-side access check ────────────────────────
export async function verifyEntitlement() {
  try {
    const installId = getOrCreateInstallId();
    const response = await checkBeltlineMapAccess({ anonymous_install_id: installId });
    const result = response?.data;

    return {
      active: !!result?.has_access,
      accessSource: result?.access_source || null,
      showFounderClaim: !!result?.show_founder_claim,
      founderClaimDeadline: result?.founder_claim_deadline || null,
      requiresPurchase: !!result?.requires_purchase,
      showRestorePurchase: !!result?.show_restore_purchase,
      entitlement: null, // server-side only
      user: null,
      isAdmin: result?.access_source === 'admin_grant',
    };
  } catch (err) {
    console.error('[BeltlineMapBilling] verifyEntitlement error:', err);
    return {
      active: false,
      accessSource: null,
      showFounderClaim: false,
      founderClaimDeadline: null,
      requiresPurchase: true,
      showRestorePurchase: true,
      entitlement: null,
      user: null,
      isAdmin: false,
    };
  }
}

// ─── Sync / refresh entitlements ────────────────────────────────────────────
export async function syncEntitlements() {
  return verifyEntitlement();
}

// ─── Claim Founder Map Pass ──────────────────────────────────────────────────
export async function claimFounderPass({ email = null } = {}) {
  const platform = detectPlatform();
  const installId = getOrCreateInstallId();

  const response = await claimFounderMapPass({
    anonymous_install_id: installId,
    platform,
    email,
  });

  return response?.data;
}

// ─── Purchase (web: Stripe | native: IAP adapter) ───────────────────────────
export async function purchaseFeature({ successUrl, cancelUrl, sourceSurface = 'paywall' } = {}) {
  const platform = detectPlatform();

  base44.analytics.track({
    eventName: 'beltline_map_purchase_started',
    properties: { feature_key: FEATURE_KEY, platform, price: PRICE_DISPLAY, source_surface: sourceSurface },
  });

  if (platform === 'ios') {
    // Future: window.webkit.messageHandlers.iap.postMessage({ sku: SKU })
    throw new Error('ios_iap_not_implemented');
  }

  if (platform === 'android') {
    // Future: Android.purchaseProduct(SKU)
    throw new Error('android_iap_not_implemented');
  }

  // Web: Stripe checkout
  const response = await createCheckout({
    sku: SKU,
    productName: 'Beltline Interactive Map',
    price: PRICE_DISPLAY,
    successUrl: successUrl || window.location.href,
    cancelUrl: cancelUrl || window.location.href,
  });

  const url = response?.data?.url;
  if (!url) throw new Error('checkout_url_missing');

  // Try top-level navigation first, fall back to new tab
  try {
    if (window.top && window.top !== window) {
      window.open(url, '_blank');
    } else {
      window.location.href = url;
    }
  } catch (e) {
    window.open(url, '_blank');
  }

  return { redirecting: true };
}

// ─── Restore purchases ───────────────────────────────────────────────────────
export async function restorePurchases() {
  base44.analytics.track({
    eventName: 'beltline_map_restore_started',
    properties: { feature_key: FEATURE_KEY },
  });

  const result = await syncEntitlements();

  base44.analytics.track({
    eventName: result.active ? 'beltline_map_restore_completed' : 'beltline_map_restore_failed',
    properties: { feature_key: FEATURE_KEY, found: result.active },
  });

  return result;
}

// ─── Platform detection ──────────────────────────────────────────────────────
// Only return 'ios'/'android' when running inside a native Capacitor shell,
// not just a mobile browser (which should use Stripe web checkout).
function detectPlatform() {
  if (typeof window === 'undefined') return 'web';
  const isNative = !!(window.Capacitor?.isNativePlatform?.());
  if (!isNative) return 'web';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'web';
}

export function getPlatform() {
  return detectPlatform();
}