import { eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { getDb } from '../../../../db';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { auditLog, users } from '../../../../db/schema';
import { getAccessContext } from '../../../permissions';
import { sameOrigin } from '../../../auth/server';
import { isJsonRecord } from '../../../../lib/http-json';

export const dynamic = 'force-dynamic';

const ROLES = new Set(['admin', 'coordinator', 'musician']);
const STATUSES = new Set(['active', 'invited', 'suspended']);

export async function POST(request: Request) {
  const access = await getAccessContext();
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.isAdmin) return NextResponse.json({ error: 'Solo un administrador puede invitar usuarios.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  await ensureCatalogSchema();

  const body = await safeJson(request);
  const email = clean(String(body?.email ?? ''), 254).toLowerCase();
  const firstName = clean(String(body?.firstName ?? ''), 80);
  const lastName = clean(String(body?.lastName ?? ''), 120);
  const role = String(body?.role ?? '');
  if (!validEmail(email) || !firstName || !lastName || !ROLES.has(role)) {
    return NextResponse.json({ error: 'Revisa el nombre, correo y rol.' }, { status: 422 });
  }

  const db = getDb();
  const duplicate = await db.select({ id: users.id }).from(users).where(sql`lower(trim(${users.email})) = ${email}`).get();
  if (duplicate) return NextResponse.json({ error: 'Ya existe un usuario con ese correo.' }, { status: 409 });
  const createdAt = new Date();
  const id = `invite:${crypto.randomUUID()}`;
  await db.insert(users).values({ id, email, firstName, lastName, role: role as 'admin' | 'coordinator' | 'musician', status: 'invited', createdAt }).run();
  await db.insert(auditLog).values({ actorId: access.member!.id, action: 'user.invited', entityType: 'user', entityId: id, details: JSON.stringify({ email, role }), createdAt }).run();
  return NextResponse.json({ user: serialize({ id, email, firstName, lastName, role, status: 'invited', lastLoginAt: null }) }, { status: 201 });
}

export async function PATCH(request: Request) {
  const access = await getAccessContext();
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.isAdmin) return NextResponse.json({ error: 'Solo un administrador puede cambiar permisos.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  await ensureCatalogSchema();

  const body = await safeJson(request);
  const id = clean(String(body?.id ?? ''), 160);
  const role = String(body?.role ?? '');
  const status = String(body?.status ?? '');
  if (!id || !ROLES.has(role) || !STATUSES.has(status)) return NextResponse.json({ error: 'El cambio solicitado no es válido.' }, { status: 422 });
  if (id === access.member!.id && (role !== 'admin' || status !== 'active')) {
    return NextResponse.json({ error: 'No puedes quitar tu propio acceso administrativo.' }, { status: 409 });
  }

  const db = getDb();
  const existing = await db.select().from(users).where(eq(users.id, id)).get();
  if (!existing) return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 });
  await db.update(users).set({ role: role as 'admin' | 'coordinator' | 'musician', status: status as 'active' | 'invited' | 'suspended' }).where(eq(users.id, id)).run();
  await db.insert(auditLog).values({ actorId: access.member!.id, action: 'user.permissions_updated', entityType: 'user', entityId: id, details: JSON.stringify({ previousRole: existing.role, role, previousStatus: existing.status, status }), createdAt: new Date() }).run();
  return NextResponse.json({ ok: true });
}

async function safeJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return isJsonRecord(body) ? body : null;
  } catch {
    return null;
  }
}

function clean(value: string, max: number) {
  return value.trim().replace(/[\u0000-\u001F\u007F]/g, '').slice(0, max);
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function serialize(user: { id: string; email: string; firstName: string; lastName: string; role: string; status: string; lastLoginAt: Date | null }) {
  return { ...user, lastLoginAt: user.lastLoginAt?.toISOString() ?? null };
}
