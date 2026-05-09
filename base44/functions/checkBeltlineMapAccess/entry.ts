import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  try {
    const body = await req.json();
    const { anonymous_install_id } = body;

    const now = new Date();

    // Get signed-in user if available
    const user = await base44.auth.me().catch(() => null);

    // Admin bypass
    if (user?.role === 'admin') {
      return Response.json({
        has_access: true,
        access_source: 'admin_grant',
        requires_purchase: false,
        show_founder_claim: false,
        show_restore_purchase: false,
      });
    }

    // Check entitlements for authenticated user
    if (user) {
      const entitlements = await base44.asServiceRole.entities.UserEntitlement.filter({
        user_id: user.id,
        status: 'active',
      });

      const hasAccess = entitlements.some(e =>
        e.entitlement_id === 'feature:beltline_interactive_map' ||
        e.entitlement_id === 'feature:atlanta_interactive_map' || // legacy compat
        e.feature_key === 'beltline_interactive_map'
      );

      if (hasAccess) {
        const match = entitlements.find(e =>
          e.entitlement_id === 'feature:beltline_interactive_map' ||
          e.entitlement_id === 'feature:atlanta_interactive_map' ||
          e.feature_key === 'beltline_interactive_map'
        );
        return Response.json({
          has_access: true,
          access_source: match?.provider || match?.source || 'purchased',
          requires_purchase: false,
          show_founder_claim: false,
          show_restore_purchase: true,
        });
      }
    }

    // Check anonymous install ID entitlement
    if (!user && anonymous_install_id) {
      const anonEntitlements = await base44.asServiceRole.entities.UserEntitlement.filter({
        anonymous_install_id,
        status: 'active',
      });

      const hasAccess = anonEntitlements.some(e =>
        e.entitlement_id === 'feature:beltline_interactive_map' ||
        e.feature_key === 'beltline_interactive_map'
      );

      if (hasAccess) {
        const match = anonEntitlements.find(e =>
          e.entitlement_id === 'feature:beltline_interactive_map' ||
          e.feature_key === 'beltline_interactive_map'
        );
        return Response.json({
          has_access: true,
          access_source: match?.provider || match?.source || 'promo',
          requires_purchase: false,
          show_founder_claim: false,
          show_restore_purchase: false,
        });
      }
    }

    // No entitlement — check founder claim window from AppConfig
    let show_founder_claim = false;
    let founder_claim_deadline = null;
    try {
      const configs = await base44.asServiceRole.entities.AppConfig.filter({
        config_key: 'beltline_map_access',
        active: true,
      });
      const config = configs?.[0];
      if (config) {
        const { founder_claim_enabled, founder_claim_deadline: deadline } = config.config_value;
        if (founder_claim_enabled && now < new Date(deadline)) {
          show_founder_claim = true;
          founder_claim_deadline = deadline;
        }
      }
    } catch (configErr) {
      console.warn('[checkBeltlineMapAccess] Could not load AppConfig:', configErr.message);
    }

    return Response.json({
      has_access: false,
      access_source: null,
      requires_purchase: !show_founder_claim,
      show_founder_claim,
      founder_claim_deadline,
      show_restore_purchase: true,
    });

  } catch (error) {
    console.error('[checkBeltlineMapAccess] Error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});