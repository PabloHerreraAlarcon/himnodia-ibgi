import { type NextRequest, NextResponse } from 'next/server';
import { recordAudit } from '../../../lib/audit-server';
import { getAccessContext } from '../../permissions';
import { createSupabaseRouteClient, safeReturnPath, sameOrigin } from '../server';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  const returnTo = safeReturnPath(request.nextUrl.searchParams.get('return_to'));
  const response = NextResponse.redirect(new URL(returnTo, request.url), 303);
  const client = createSupabaseRouteClient(request, response);
  if (client) {
    try {
      const access = await getAccessContext({ request, response });
      if (access.member) await recordAudit({ actorId: access.member.id, action: 'auth.logout', entityType: 'auth', entityId: access.member.id });
    } catch (error) {
      console.error('Failed to record logout audit', error);
    }
    await client.auth.signOut();
  }
  return response;
}
