import Stripe from 'npm:stripe@17.5.0';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

// Product SKU to Price ID mapping
const PRICE_MAP = {
  'bundle_premium_neighborhood_pack': 'price_1T1cs2D3ILkUkm0mhObf6eBk',
  'addon_pro_photo_tools': 'price_1T1cs2D3ILkUkm0m9DtkFUXi',
  'addon_haunted_atl_lens': 'price_1T1cs2D3ILkUkm0mL1jXMhs5',
  'addon_time_capsule_keepsake': 'price_1T1cs2D3ILkUkm0ml90riFN7',
  'addon_accessibility_plus': 'price_1T1cs2D3ILkUkm0mhC90a8Cz',
  'addon_friends_teams_mode': 'price_1T1cs2D3ILkUkm0maW9RJRad',
  'addon_creator_tipjar_unlockables': 'price_1T1cs2D3ILkUkm0mGzJRewMA',
  'feature_atlanta_interactive_map': 'price_1T6DnUD3ILkUkm0mTotNOB1K',
  'addon_transformation_atlanta': 'price_1T8XeqD3ILkUkm0m6qwwLsLY',
  'feature_beltline_interactive_map': 'price_1TGA4ID3ILkUkm0mB089lar6'
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { sku, successUrl, cancelUrl } = await req.json();

    console.log('[createCheckout] Request:', { sku, successUrl, cancelUrl });

    if (!sku || !PRICE_MAP[sku]) {
      console.error('[createCheckout] Invalid SKU:', sku);
      return Response.json({ error: 'Invalid product SKU' }, { status: 400 });
    }

    // Get user if authenticated (optional for public app)
    let userId = null;
    let userEmail = null;
    try {
      const user = await base44.auth.me();
      userId = user.id;
      userEmail = user.email;
      console.log('[createCheckout] Authenticated user:', userId);
    } catch (error) {
      console.log('[createCheckout] No authenticated user (public checkout)');
    }

    const priceId = PRICE_MAP[sku];

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: successUrl || `${req.headers.get('origin')}/Success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${req.headers.get('origin')}/`,
      customer_email: userEmail || undefined,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        sku: sku,
        user_id: userId || 'anonymous',
      },
    });

    console.log('[createCheckout] Session created:', session.id);

    return Response.json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('[createCheckout] Error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});