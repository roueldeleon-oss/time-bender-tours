import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { consumePendingCheckout, isNativePlatform } from './SafeExternalUrl';

/**
 * Listens for Capacitor app resume events.
 * When the app returns to foreground (after system browser checkout or login),
 * refreshes auth state and checks for pending purchases.
 * 
 * Place this once in the Layout.
 */
export default function AppResumeHandler({ onAuthChange }) {
  useEffect(() => {
    if (!isNativePlatform()) return;

    const handleResume = async () => {
      // 1. Refresh auth state — user may have logged in via system browser
      try {
        const user = await base44.auth.me();
        if (onAuthChange) {
          onAuthChange(user);
        }
      } catch {
        if (onAuthChange) {
          onAuthChange(null);
        }
      }

      // 2. Check for pending checkout
      const pending = consumePendingCheckout();
      if (pending) {
        // The user just came back from Stripe checkout.
        // We can't know if they completed payment from the client alone,
        // but we can refresh their entitlements/purchases.
        // A webhook or server-side check is the proper verification.
        console.log('[AppResume] Pending checkout detected:', pending.productName);
      }
    };

    let listener;
    if (window.Capacitor?.Plugins?.App) {
      window.Capacitor.Plugins.App.addListener('appStateChange', (state) => {
        if (state.isActive) {
          handleResume();
        }
      }).then(l => { listener = l; });
    }

    // Also handle visibility change for web (tab switching)
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        handleResume();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (listener) listener.remove();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [onAuthChange]);

  return null;
}