import { useEffect } from 'react';
import { Platform } from '@/components/utils/NativePlugins';
import { registerPushToken } from '@/functions/registerPushToken';

/**
 * Silently registers the device push notification token with the backend.
 * Mount once in Layout — only activates on native Capacitor when a user is logged in.
 * Uses localStorage to avoid re-registering on every app launch.
 */
export default function PushTokenRegistrar({ user }) {
  useEffect(() => {
    // Only run on native with a logged-in user
    if (!Platform.isNative() || !user) return;

    // Skip if already registered this session (re-registers on next app install/update)
    const storedVersion = localStorage.getItem('push_token_registered_v');
    if (storedVersion === user.id) return;

    const PushNotifications = window.Capacitor?.Plugins?.PushNotifications;
    if (!PushNotifications) return;

    let registrationListener = null;
    let errorListener = null;

    const register = async () => {
      try {
        // Request permission — shows OS dialog first time
        const permResult = await PushNotifications.requestPermissions();
        if (permResult.receive !== 'granted') {
          console.log('[PushTokenRegistrar] Permission denied by user');
          return;
        }

        // Register with APNs / FCM
        await PushNotifications.register();

        // Listen for the token (fires once after register())
        registrationListener = await PushNotifications.addListener('registration', async (tokenData) => {
          const platform = Platform.isIOS() ? 'ios' : 'android';
          try {
            await registerPushToken({ token: tokenData.value, platform });
            localStorage.setItem('push_token_registered_v', user.id);
            console.log(`[PushTokenRegistrar] ✅ Token sent to backend (${platform})`);
          } catch (err) {
            console.error('[PushTokenRegistrar] Backend error:', err.message);
          }
          registrationListener?.remove();
        });

        errorListener = await PushNotifications.addListener('registrationError', (err) => {
          console.error('[PushTokenRegistrar] OS registration error:', err);
          errorListener?.remove();
        });

      } catch (error) {
        console.error('[PushTokenRegistrar] Setup error:', error.message);
      }
    };

    register();

    return () => {
      registrationListener?.remove();
      errorListener?.remove();
    };
  }, [user]);

  return null;
}