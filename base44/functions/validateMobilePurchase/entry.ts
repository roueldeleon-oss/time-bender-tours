/**
 * validateMobilePurchase — Backend receipt/token validation for iOS and Android IAP.
 * 
 * Required secrets (set in Dashboard > Settings > Environment Variables):
 *   APPLE_IAP_SHARED_SECRET  — from App Store Connect > App > In-App Purchases > App-Specific Shared Secret
 *   GOOGLE_PLAY_SERVICE_ACCOUNT_KEY — JSON string of Google Play service account key with androidpublisher scope
 * 
 * Called from IAPPurchase.js after a native purchase completes.
 */

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

// Maps store SKUs → entitlements (mirrors stripeWebhook.js)
const SKU_ENTITLEMENT_MAP = {
  // iOS SKUs (store_sku_ios)
  'com.timebendertours.neighborhoods':    { type: 'tour_bundle', tour_ids: ['t1','t2','t3','t4','t5','t6','t7'] },
  'com.timebendertours.pro_photo':        { type: 'feature', feature: 'pro_photo_tools' },
  'com.timebendertours.haunted_lens':     { type: 'feature', feature: 'haunted_lens' },
  'com.timebendertours.time_capsule':     { type: 'feature', feature: 'time_capsule_video' },
  'com.timebendertours.accessibility_plus': { type: 'feature', feature: 'accessibility_plus' },
  'com.timebendertours.friends_teams':    { type: 'feature', feature: 'friends_teams_mode' },
  'com.timebendertours.creator_tipjar':   { type: 'feature', feature: 'creator_tipjar' },
  'com.timebendertours.atlanta_map':      { type: 'feature', feature: 'atlanta_interactive_map' },
};

// ─── iOS Validation ────────────────────────────────────────────────────────────

async function validateIOS(receipt) {
  const sharedSecret = Deno.env.get('APPLE_IAP_SHARED_SECRET');
  if (!sharedSecret) {
    console.error('[validateMobilePurchase] APPLE_IAP_SHARED_SECRET not set');
    return { valid: false, error: 'Server misconfigured: missing Apple shared secret' };
  }

  const endpoints = [
    'https://buy.itunes.apple.com/verifyReceipt',
    'https://sandbox.itunes.apple.com/verifyReceipt'
  ];

  for (const url of endpoints) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        'receipt-data': receipt,
        'password': sharedSecret,
        'exclude-old-transactions': true
      })
    });
    const data = await res.json();
    if (data.status === 21007) continue; // sandbox receipt sent to production — retry sandbox
    if (data.status === 0) return { valid: true, data };
    console.error('[validateMobilePurchase] Apple status:', data.status);
    return { valid: false, error: `Apple verification failed (status ${data.status})` };
  }

  return { valid: false, error: 'Receipt validation failed on all Apple endpoints' };
}

// ─── Android Validation ────────────────────────────────────────────────────────

function pemToArrayBuffer(pem) {
  const base64 = pem.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\n/g, '');
  const binary = atob(base64);
  const buffer = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) buffer[i] = binary.charCodeAt(i);
  return buffer.buffer;
}

async function getGoogleAccessToken(serviceAccountKey) {
  const now = Math.floor(Date.now() / 1000);
  const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).replace(/=/g, '');
  const payload = btoa(JSON.stringify({
    iss: serviceAccountKey.client_email,
    scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  })).replace(/=/g, '');

  const signingInput = `${header}.${payload}`;
  const keyData = pemToArrayBuffer(serviceAccountKey.private_key);
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8', keyData, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']
  );
  const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cryptoKey, new TextEncoder().encode(signingInput));
  const sig = btoa(String.fromCharCode(...new Uint8Array(signature))).replace(/=/g, '');
  const jwt = `${signingInput}.${sig}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`
  });
  const tokenData = await tokenRes.json();
  return tokenData.access_token;
}

async function validateAndroid(storeSku, purchaseToken) {
  const keyJson = Deno.env.get('GOOGLE_PLAY_SERVICE_ACCOUNT_KEY');
  if (!keyJson) {
    console.error('[validateMobilePurchase] GOOGLE_PLAY_SERVICE_ACCOUNT_KEY not set');
    return { valid: false, error: 'Server misconfigured: missing Google service account key' };
  }

  const serviceAccountKey = JSON.parse(keyJson);
  const accessToken = await getGoogleAccessToken(serviceAccountKey);
  const packageName = 'com.timebendertours.app';

  const verifyRes = await fetch(
    `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${packageName}/purchases/products/${storeSku}/tokens/${purchaseToken}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const verifyData = await verifyRes.json();
  // purchaseState 0 = purchased
  if (verifyData.purchaseState === 0) return { valid: true, data: verifyData };
  console.error('[validateMobilePurchase] Android purchase state:', verifyData.purchaseState, verifyData);
  return { valid: false, error: `Google Play purchase not in completed state (state ${verifyData.purchaseState})` };
}

// ─── Main Handler ──────────────────────────────────────────────────────────────

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { platform, receipt, store_sku, purchase_token, transaction_id } = await req.json();

    if (!platform || !store_sku) {
      return Response.json({ error: 'Missing required fields: platform, store_sku' }, { status: 400 });
    }

    // Idempotency — ignore duplicate submissions
    if (transaction_id) {
      const existing = await base44.asServiceRole.entities.Purchase.filter({ store_transaction_id: transaction_id });
      if (existing.length > 0) {
        console.log(`[validateMobilePurchase] Duplicate transaction ${transaction_id} — skipping`);
        return Response.json({ success: true, message: 'Already processed', idempotent: true });
      }
    }

    // Validate with store
    let validationResult;
    if (platform === 'ios') {
      if (!receipt) return Response.json({ error: 'receipt required for iOS' }, { status: 400 });
      validationResult = await validateIOS(receipt);
    } else if (platform === 'android') {
      if (!purchase_token) return Response.json({ error: 'purchase_token required for Android' }, { status: 400 });
      validationResult = await validateAndroid(store_sku, purchase_token);
    } else {
      return Response.json({ error: 'Invalid platform — must be ios or android' }, { status: 400 });
    }

    if (!validationResult.valid) {
      console.error(`[validateMobilePurchase] Validation failed for ${store_sku}:`, validationResult.error);
      return Response.json({ error: 'Purchase validation failed', detail: validationResult.error }, { status: 400 });
    }

    // Record purchase
    await base44.asServiceRole.entities.Purchase.create({
      user_id: user.id,
      platform,
      store_sku,
      store_transaction_id: transaction_id || null,
      receipt_or_token: receipt || purchase_token,
      validated: true,
      validated_at: new Date().toISOString(),
      raw_response: validationResult.data
    });

    // Grant entitlements
    const entitlement = SKU_ENTITLEMENT_MAP[store_sku];
    if (entitlement) {
      if (entitlement.type === 'tour_bundle') {
        for (const tourId of entitlement.tour_ids) {
          await base44.asServiceRole.entities.UserEntitlement.create({
            user_id: user.id,
            entitlement_id: `tour:${tourId}`,
            source: platform,
            granted_at: new Date().toISOString(),
            status: 'active'
          });
        }
      } else if (entitlement.type === 'feature') {
        await base44.asServiceRole.entities.UserEntitlement.create({
          user_id: user.id,
          entitlement_id: `feature:${entitlement.feature}`,
          source: platform,
          granted_at: new Date().toISOString(),
          status: 'active'
        });
      }
      console.log(`[validateMobilePurchase] ✅ Entitlement granted: ${store_sku} → user ${user.id} (${platform})`);
    } else {
      console.warn(`[validateMobilePurchase] No entitlement mapping found for SKU: ${store_sku}`);
    }

    return Response.json({ success: true, entitlement_granted: !!entitlement });

  } catch (error) {
    console.error('[validateMobilePurchase] Unexpected error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});