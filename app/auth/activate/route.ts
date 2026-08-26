import { sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureCatalogSchema } from '../../../db/ensure-schema';
import { users } from '../../../db/schema';
import { appUrl, createSupabaseRouteClient, sameOrigin } from '../server';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const form = await request.formData();
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 254);
  const wantsJson = request.headers.get('accept')?.includes('application/json');
  const done = wantsJson ? NextResponse.json({ ok: true }) : NextResponse.redirect(new URL('/activar-cuenta?enviado=1', request.url), 303);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return done;

  await ensureCatalogSchema();
  const member = await getDb().select({ status: users.status }).from(users)
    .where(sql`lower(trim(${users.email})) = ${email}`).get();
  if (!member || member.status === 'suspended') return done;

  const client = createSupabaseRouteClient(request, done);
  if (!client) return wantsJson ? NextResponse.json({ error: 'La activación todavía no está disponible.' }, { status: 503 }) : NextResponse.redirect(new URL('/activar-cuenta?error=configuracion', request.url), 303);
  const emailRedirectTo = appUrl(request, '/auth/callback?next=/actualizar-contrasena').toString();
  const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo } });
  if (error) {
    return wantsJson
      ? NextResponse.json({ error: 'No pudimos enviar el enlace de activación. Espera unos minutos y vuelve a intentarlo.' }, { status: 502 })
      : NextResponse.redirect(new URL('/activar-cuenta?error=envio', request.url), 303);
  }
  return done;
}
