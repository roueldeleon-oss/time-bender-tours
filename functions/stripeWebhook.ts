import Stripe from 'npm:stripe@17.5.0';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

// SKU to entitlement mapping
const ENTITLEMENT_MAP = {
  'bundle_premium_neighborhood_pack': {
    type: 'tour_bundle',
    tour_ids: [
      '6963e75fb69dbfd8037157a0', // Sweet Auburn
      '6963e75fb69dbfd80371579c', // South Downtown
      '6963e75fb69dbfd8037157a3', // Candler Park
      '6963e75fb69dbfd80371579d', // Castleberry Hill
      '6963e75fb69dbfd80371579e', // Atlanta University Center Tour (West End)
      '6963e75fb69dbfd8037157a2', // Little Five Points
      '6963e75fb69dbfd80371579f', // Summerhill
    ],
  },
  'addon_pro_photo_tools': {
    type: 'feature',
    feature_flag: 'pro_photo_tools',
  },
  'addon_haunted_atl_lens': {
    type: 'feature',
    feature_flag: 'haunted_lens',
  },
  'addon_time_capsule_keepsake': {
    type: 'feature',
    feature_flag: 'time_capsule_video',
  },
  'addon_accessibility_plus': {
    type: 'feature',
    feature_flag: 'accessibility_plus',
  },
  'addon_friends_teams_mode': {
    type: 'feature',
    feature_flag: 'friends_teams_mode',
  },
  'addon_creator_tipjar_unlockables': {
    type: 'feature',
    feature_flag: 'creator_tipjar',
  },
  'feature_atlanta_interactive_map': {
    type: 'feature',
    feature_flag: 'atlanta_interactive_map',
  },
};

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

    if (!webhookSecret) {
      console.error('[stripeWebhook] STRIPE_WEBHOOK_SECRET not set');
      return Response.json({ error: 'Webhook secret not configured' }, { status: 500 });
    }

    // Verify webhook signature
    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
    } catch (err) {
      console.error('[stripeWebhook] Signature verification failed:', err.message);
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    console.log('[stripeWebhook] Event received:', event.type, event.id);

    // Handle checkout.session.completed
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const { sku, user_id } = session.metadata;

      console.log('[stripeWebhook] Processing purchase:', { sku, user_id, session_id: session.id });

      // Check if already processed (idempotency)
      const existing = await base44.asServiceRole.entities.Purchase.filter({
        store_transaction_id: session.id,
      });

      if (existing.length > 0) {
        console.log('[stripeWebhook] Purchase already processed:', session.id);
        return Response.json({ received: true, note: 'Already processed' });
      }

      // Create purchase record
      const purchase = await base44.asServiceRole.entities.Purchase.create({
        purchase_id: session.id,
        user_id: user_id === 'anonymous' ? null : user_id,
        platform: 'web',
        store_sku: sku,
        store_transaction_id: session.id,
        receipt_or_token: session.payment_intent,
        validated: true,
        validated_at: new Date().toISOString(),
        raw_response: session,
      });

      console.log('[stripeWebhook] Purchase record created:', purchase.id);

      // Grant entitlements
      if (user_id && user_id !== 'anonymous') {
        const entitlement = ENTITLEMENT_MAP[sku];

        if (entitlement) {
          if (entitlement.type === 'tour_bundle') {
            // Grant tour access entitlements
            for (const tourId of entitlement.tour_ids) {
              await base44.asServiceRole.entities.UserEntitlement.create({
                user_id: user_id,
                entitlement_id: `tour:${tourId}`,
                source: 'web',
                granted_at: new Date().toISOString(),
                status: 'active',
              });
            }
            console.log('[stripeWebhook] Granted tour bundle access:', entitlement.tour_ids.length, 'tours');
          } else if (entitlement.type === 'feature') {
            // Grant feature flag entitlement
            await base44.asServiceRole.entities.UserEntitlement.create({
              user_id: user_id,
              entitlement_id: `feature:${entitlement.feature_flag}`,
              source: 'web',
              granted_at: new Date().toISOString(),
              status: 'active',
            });
            console.log('[stripeWebhook] Granted feature access:', entitlement.feature_flag);
          }
        } else {
          console.warn('[stripeWebhook] No entitlement mapping found for SKU:', sku);
        }
      } else {
        console.warn('[stripeWebhook] No user_id in metadata - cannot grant entitlements');
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('[stripeWebhook] Error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});