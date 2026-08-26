import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseRouteClient } from '../server';

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ error: 'Origen no válido.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Solicitud no válida.' }, { status: 400 });
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Solicitud no válida.' }, { status: 400 });
  }
  const { access_token: accessToken, refresh_token: refreshToken } = body as Record<string, unknown>;
  if (typeof accessToken !== 'string' || typeof refreshToken !== 'string' || !accessToken || !refreshToken) {
    return NextResponse.json({ error: 'Sesión de recuperación incompleta.' }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true });
  const client = createSupabaseRouteClient(request, response);
  if (!client) return NextResponse.json({ error: 'Autenticación no configurada.' }, { status: 503 });

  const { error } = await client.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  if (error) return NextResponse.json({ error: 'Enlace de recuperación no válido.' }, { status: 401 });
  return response;
}
