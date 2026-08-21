import { type NextRequest, NextResponse } from 'next/server';
import { createSupabaseRouteClient, sameOrigin } from '../server';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const form = await request.formData();
  const password = String(form.get('password') ?? '').slice(0, 200);
  const confirmation = String(form.get('confirmation') ?? '').slice(0, 200);
  if (password.length < 10 || password !== confirmation) {
    return NextResponse.redirect(new URL('/actualizar-contrasena?error=contrasena', request.url), 303);
  }
  const response = NextResponse.redirect(new URL('/?contrasena=actualizada', request.url), 303);
  const client = createSupabaseRouteClient(request, response);
  if (!client) return NextResponse.redirect(new URL('/actualizar-contrasena?error=configuracion', request.url), 303);
  const { data } = await client.auth.getUser();
  if (!data.user) return NextResponse.redirect(new URL('/login?error=sesion', request.url), 303);
  const { error } = await client.auth.updateUser({ password });
  if (error) return NextResponse.redirect(new URL('/actualizar-contrasena?error=contrasena', request.url), 303);
  return response;
}
