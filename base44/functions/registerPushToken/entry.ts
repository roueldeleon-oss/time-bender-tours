/**
 * registerPushToken — Stores a device push token on the authenticated user's record.
 * Called by PushTokenRegistrar.jsx after the OS grants notification permission.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { token, platform } = await req.json();

    if (!token || !platform) {
      return Response.json({ error: 'Missing required fields: token, platform' }, { status: 400 });
    }

    if (!['ios', 'android'].includes(platform)) {
      return Response.json({ error: 'Invalid platform — must be ios or android' }, { status: 400 });
    }

    // Store token on user record (overwrites previous token for this device session)
    await base44.auth.updateMe({
      push_token: token,
      push_platform: platform
    });

    console.log(`[registerPushToken] ✅ Token registered — user: ${user.email}, platform: ${platform}`);
    return Response.json({ success: true });

  } catch (error) {
    console.error('[registerPushToken] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});