import { eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, users } from '../../../../../db/schema';
import { appUrl, createSupabaseRouteClient, sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';
import { isJsonRecord } from '../../../../../lib/http-json';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.isAdmin) return NextResponse.json({ error: 'Solo un administrador puede enviar recuperaciones.' }, { status: 403 });
  const parsed: unknown = await request.json().catch(() => null);
  const body = isJsonRecord(parsed) ? parsed : null;
  const id = typeof body?.id === 'string' ? body.id.trim().slice(0, 160) : '';
  if (!id) return NextResponse.json({ error: 'Usuario no válido.' }, { status: 422 });
  await ensureCatalogSchema();
  const db = getDb();
  const member = await db.select().from(users).where(eq(users.id, id)).get();
  if (!member) return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 });
  const response = NextResponse.json({ ok: true });
  const client = createSupabaseRouteClient(request, response);
  if (!client) return NextResponse.json({ error: 'El servicio de acceso todavía no está configurado.' }, { status: 503 });
  const redirectTo = appUrl(request, '/auth/callback?next=/actualizar-contrasena').toString();
  const { error } = await client.auth.resetPasswordForEmail(member.email, { redirectTo });
  if (error) return NextResponse.json({ error: 'No pudimos enviar el correo en este momento.' }, { status: 502 });
  await db.insert(auditLog).values({ actorId: access.member!.id, action: 'user.password_recovery_sent', entityType: 'user', entityId: member.id, details: JSON.stringify({ email: member.email }), createdAt: new Date() }).run();
  return response;
}
