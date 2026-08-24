import { type NextRequest, NextResponse } from 'next/server';
import { appUrl, createSupabaseRouteClient, sameOrigin } from '../server';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const form = await request.formData();
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 254);
  const response = NextResponse.redirect(new URL('/recuperar-contrasena?enviado=1', request.url), 303);
  const client = createSupabaseRouteClient(request, response);
  if (client && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const redirectTo = appUrl(request, '/auth/callback?next=/actualizar-contrasena').toString();
    await client.auth.resetPasswordForEmail(email, { redirectTo });
  }
  return response;
}
