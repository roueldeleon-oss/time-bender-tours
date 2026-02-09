/**
 * Platform-safe external URL handler.
 * 
 * In a Capacitor WebView, navigating to an external URL (Stripe checkout,
 * OAuth login) can trap the user outside the app. This utility opens
 * external URLs in the system browser on native, and does a normal
 * redirect on web.
 */

function isNativePlatform() {
  return window.Capacitor?.isNativePlatform?.() || false;
}

/**
 * Open an external URL safely based on platform.
 * - Web: redirects via window.location.href
 * - Native (Capacitor): opens in system browser so the WebView stays intact
 */
export function openExternalUrl(url) {
  if (isNativePlatform()) {
    // Use Capacitor Browser plugin if available, otherwise window.open with _system
    if (window.Capacitor?.Plugins?.Browser) {
      window.Capacitor.Plugins.Browser.open({ url });
    } else {
      window.open(url, '_system');
    }
  } else {
    window.location.href = url;
  }
}

/**
 * Handle Stripe checkout in a platform-safe way.
 * On native, opens in system browser and stores pending checkout state
 * so the app can verify on resume.
 */
export function openCheckout(checkoutUrl, productName) {
  if (isNativePlatform()) {
    // Store pending purchase info so AppResumeHandler can check on return
    localStorage.setItem('pendingCheckout', JSON.stringify({
      productName,
      timestamp: Date.now()
    }));
    openExternalUrl(checkoutUrl);
  } else {
    window.location.href = checkoutUrl;
  }
}

/**
 * Handle auth redirect in a platform-safe way.
 * On native, opens login in system browser. On web, uses normal redirect.
 */
export function safeRedirectToLogin(base44Auth, nextUrl) {
  if (isNativePlatform()) {
    // Store where the user wanted to go
    if (nextUrl) {
      localStorage.setItem('postLoginRedirect', nextUrl);
    }
    // Open login in system browser — Base44 will redirect back to the app's URL
    // On resume, AppResumeHandler will check auth state
    const loginUrl = nextUrl 
      ? `${window.location.origin}/login?next=${encodeURIComponent(nextUrl)}`
      : `${window.location.origin}/login`;
    openExternalUrl(loginUrl);
  } else {
    base44Auth.redirectToLogin(nextUrl);
  }
}

/**
 * Check if there's a pending checkout that completed while in system browser.
 * Returns the pending checkout info if found, and clears it.
 */
export function consumePendingCheckout() {
  const raw = localStorage.getItem('pendingCheckout');
  if (!raw) return null;
  
  localStorage.removeItem('pendingCheckout');
  
  const pending = JSON.parse(raw);
  // Only valid if less than 30 minutes old
  if (Date.now() - pending.timestamp > 30 * 60 * 1000) {
    return null;
  }
  return pending;
}

export { isNativePlatform };