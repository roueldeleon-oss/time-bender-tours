import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const ENTITIES_TO_CLEAN = [
  'InfoSpot', 'EarlyAccessLead', 'AuditEvent', 'TourRating',
  'UserEntitlement', 'Purchase', 'AccessibilityProfile',
  'UserProgress', 'UserItinerary', 'ItineraryItem',
  'Notification', 'CreatorProfile', 'GroupSession',
  'MemberPresence', 'LeaderboardEvent', 'TestResult'
];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log(`[deleteAccount] Starting deletion for: ${user.email}`);

    // Clean user-owned records sequentially to avoid rate limits
    for (const entityName of ENTITIES_TO_CLEAN) {
      try {
        const records = await base44.asServiceRole.entities[entityName].filter({ created_by: user.email });
        for (const record of records) {
          await base44.asServiceRole.entities[entityName].delete(record.id);
        }
        if (records.length > 0) {
          console.log(`[deleteAccount] Removed ${records.length} ${entityName} records`);
        }
      } catch (e) {
        console.warn(`[deleteAccount] Skipped ${entityName}: ${e.message}`);
      }
    }

    // Permanently delete the user record so the email is freed up for re-registration
    try {
      await base44.asServiceRole.entities.User.delete(user.id);
      console.log(`[deleteAccount] User permanently deleted for ${user.email}`);
    } catch (e) {
      console.warn(`[deleteAccount] Could not delete user record: ${e.message}`);
    }

    console.log(`[deleteAccount] Deletion complete for: ${user.email}`);
    return Response.json({ success: true, message: 'Account permanently deleted.' });
  } catch (error) {
    console.error('[deleteAccount] Fatal error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});