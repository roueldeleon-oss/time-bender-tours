import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const caller = await base44.auth.me();
    if (!caller || caller.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { email } = await req.json();
    if (!email) return Response.json({ error: 'email required' }, { status: 400 });

    const users = await base44.asServiceRole.entities.User.filter({ email });
    if (!users || users.length === 0) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const user = users[0];
    await base44.asServiceRole.entities.User.delete(user.id);
    console.log(`[adminDeleteUser] Deleted user ${email} (id: ${user.id})`);

    return Response.json({ success: true, deleted: email });
  } catch (error) {
    console.error('[adminDeleteUser] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});