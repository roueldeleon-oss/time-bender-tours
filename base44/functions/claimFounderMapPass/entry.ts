import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  try {
    const body = await req.json();
    const { anonymous_install_id, platform = 'unknown', email = null } = body;

    const now = new Date();

    // Get signed-in user if available (public app — no error if not)
    const user = await base44.auth.me().catch(() => null);

    if (!user && !anonymous_install_id) {
      return Response.json(
        { ok: false, error: 'A signed-in user or anonymous install ID is required.' },
        { status: 400 }
      );
    }

    // Load active AppConfig for beltline_map_access
    const configs = await base44.asServiceRole.entities.AppConfig.filter({
      config_key: 'beltline_map_access',
      active: true,
    });

    const config = configs?.[0];
    if (!config) {
      console.error('[claimFounderMapPass] AppConfig beltline_map_access not found');
      return Response.json(
        { ok: false, error: 'BeltLine Map access config is missing.' },
        { status: 500 }
      );
    }

    const { founder_claim_enabled, founder_cutoff_date, founder_claim_deadline } = config.config_value;

    if (!founder_claim_enabled) {
      return Response.json(
        { ok: false, error: 'Founder Map Pass claiming is not currently enabled.' },
        { status: 403 }
      );
    }

    if (now > new Date(founder_claim_deadline)) {
      return Response.json(
        { ok: false, error: 'The Founder Map Pass claim period has ended.' },
        { status: 403 }
      );
    }

    // Check for existing active entitlement (idempotency)
    let existing = [];
    if (user) {
      existing = await base44.asServiceRole.entities.UserEntitlement.filter({
        user_id: user.id,
        feature_key: 'beltline_interactive_map',
        status: 'active',
      });
    } else {
      existing = await base44.asServiceRole.entities.UserEntitlement.filter({
        anonymous_install_id,
        feature_key: 'beltline_interactive_map',
        status: 'active',
      });
    }

    if (existing?.length > 0) {
      console.log('[claimFounderMapPass] Already claimed:', existing[0].id);
      return Response.json({ ok: true, already_claimed: true, has_access: true, entitlement: existing[0] });
    }

    // Create the founder entitlement
    const entitlement = await base44.asServiceRole.entities.UserEntitlement.create({
      user_id: user?.id || null,
      entitlement_id: 'feature:beltline_interactive_map',
      feature_key: 'beltline_interactive_map',
      anonymous_install_id: user ? null : anonymous_install_id,
      purchase_type: 'promo',
      source: 'web',
      provider: 'promo',
      platform: platform === 'ios' ? 'ios' : platform === 'android' ? 'android' : 'web',
      granted_at: now.toISOString(),
      status: 'active',
      restore_supported: true,
      admin_notes: `Founder Map Pass granted during early-user transition period. Cutoff: ${founder_cutoff_date}. Email: ${email || user?.email || 'none'}.`,
    });

    console.log('[claimFounderMapPass] Founder pass granted:', entitlement.id, 'for', user?.id || anonymous_install_id);
    return Response.json({ ok: true, already_claimed: false, has_access: true, entitlement });

  } catch (error) {
    console.error('[claimFounderMapPass] Error:', error.message, error.stack);
    return Response.json(
      { ok: false, error: error.message || 'Unable to claim Founder Map Pass.' },
      { status: 500 }
    );
  }
});