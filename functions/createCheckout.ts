import Stripe from 'npm:stripe@17.5.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const { priceId, successUrl, cancelUrl } = await req.json();

    if (!priceId) {
      console.error('[createCheckout] Missing priceId');
      return Response.json({ error: 'Price ID is required' }, { status: 400 });
    }

    console.log('[createCheckout] Creating session for price:', priceId);

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl || `${new URL(req.url).origin}/success`,
      cancel_url: cancelUrl || `${new URL(req.url).origin}/pricing`,
      metadata: {
        base44_app_id: Deno.env.get("BASE44_APP_ID")
      }
    });

    console.log('[createCheckout] Session created:', session.id);
    return Response.json({ checkoutUrl: session.url });
  } catch (error) {
    console.error('[createCheckout] Stripe error:', error.message, error.type || '');
    return Response.json({ error: error.message }, { status: 500 });
  }
});