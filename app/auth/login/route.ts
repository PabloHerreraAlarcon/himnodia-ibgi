import { type NextRequest, NextResponse } from 'next/server';
import { findMemberForAudit, recordAudit } from '../../../lib/audit-server';
import { createSupabaseRouteClient, safeReturnPath, sameOrigin } from '../server';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const form = await request.formData();
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 254);
  const password = String(form.get('password') ?? '').slice(0, 200);
  const returnTo = safeReturnPath(String(form.get('return_to') ?? '/'));
  const response = NextResponse.redirect(new URL(returnTo, request.url), 303);
  const client = createSupabaseRouteClient(request, response);
  if (!client) return redirectLogin(request, returnTo, 'configuracion');
  if (!validEmail(email) || !password) return redirectLogin(request, returnTo, 'credenciales');

  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) return redirectLogin(request, returnTo, 'credenciales');
  if (data.user) await recordLoginSafely(data.user.id, data.user.email ?? email);
  return response;
}

async function recordLoginSafely(userId: string, email: string) {
  try {
    const member = await findMemberForAudit({ userId, email });
    if (!member) return;
    await recordAudit({ actorId: member.id, action: 'auth.login_succeeded', entityType: 'auth', entityId: member.id, details: { method: 'password' } });
  } catch (error) {
    console.error('Failed to record successful login audit', error);
  }
}

function redirectLogin(request: Request, returnTo: string, error: string) {
  const url = new URL('/login', request.url);
  url.searchParams.set('error', error);
  url.searchParams.set('return_to', returnTo);
  return NextResponse.redirect(url, 303);
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
