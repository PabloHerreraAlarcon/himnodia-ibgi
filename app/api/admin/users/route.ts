import { and, eq, ne, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../db';
import { auditLog, users } from '../../../../db/schema';
import { getAccessContext } from '../../../permissions';
import { sameOrigin } from '../../../auth/server';
import { isJsonRecord } from '../../../../lib/http-json';
import { MUSICAL_CAPABILITIES, parseMusicalCapabilities } from '../../../../lib/musical-members';

export const dynamic = 'force-dynamic';

const ROLES = new Set(['admin', 'coordinator', 'musician', 'viewer']);
const STATUSES = new Set(['active', 'invited', 'suspended']);
const MUSICAL_STATUSES = new Set(['active', 'inactive', 'historical']);
const CAPABILITIES = new Set<string>(MUSICAL_CAPABILITIES.map(capability => capability.id));

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  const access = await getAccessContext({ request: request as NextRequest });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.isAdmin) return NextResponse.json({ error: 'Solo un administrador puede invitar usuarios.' }, { status: 403 });

  const body = await safeJson(request);
  const email = clean(String(body?.email ?? ''), 254).toLowerCase();
  const firstName = clean(String(body?.firstName ?? ''), 80);
  const lastName = clean(String(body?.lastName ?? ''), 120);
  const role = String(body?.role ?? '');
  const musicalStatus = body?.musicalStatus !== undefined && MUSICAL_STATUSES.has(String(body.musicalStatus))
    ? String(body.musicalStatus) as 'active' | 'inactive' | 'historical'
    : 'active';

  if (!validEmail(email) || !firstName || !lastName || !ROLES.has(role)) {
    return NextResponse.json({ error: 'Revisa el nombre, correo y rol.' }, { status: 422 });
  }

  const db = getDb();
  const duplicate = await db.select({ id: users.id }).from(users).where(sql`lower(trim(${users.email})) = ${email}`).get();
  if (duplicate) return NextResponse.json({ error: 'Ya existe un usuario con ese correo.' }, { status: 409 });
  const createdAt = new Date();
  const id = `invite:${crypto.randomUUID()}`;
  const musicalCode = normalizeMusicalCode(body?.musicalCode);
  const instruments = normalizeInstruments(body?.instruments);
  if (musicalCode === undefined || instruments === undefined) {
    return NextResponse.json({ error: 'Revisa la nomenclatura y las capacidades musicales.' }, { status: 422 });
  }
  if (musicalCode && await musicalCodeExists(db, musicalCode)) {
    return NextResponse.json({ error: 'Esa nomenclatura musical ya está siendo utilizada.' }, { status: 409 });
  }
  await db.insert(users).values({ id, email, firstName, lastName, musicalCode, instruments, role: role as 'admin' | 'coordinator' | 'musician' | 'viewer', status: 'invited', musicalStatus, createdAt }).run();
  await db.insert(auditLog).values({ actorId: access.member!.id, action: 'user.invited', entityType: 'user', entityId: id, details: JSON.stringify({ email, role, musicalCode, musicalStatus }), createdAt }).run();
  return NextResponse.json({ user: serialize({ id, email, firstName, lastName, musicalCode, instruments, role, status: 'invited', musicalStatus, lastLoginAt: null }) }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  const access = await getAccessContext({ request: request as NextRequest });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.isAdmin) return NextResponse.json({ error: 'Solo un administrador puede cambiar permisos.' }, { status: 403 });

  const body = await safeJson(request);
  const id = clean(String(body?.id ?? ''), 160);
  const role = body?.role !== undefined ? String(body.role) : undefined;
  const status = body?.status !== undefined ? String(body.status) : undefined;
  const musicalStatus = body?.musicalStatus !== undefined ? String(body.musicalStatus) : undefined;
  const musicalCode = body?.musicalCode !== undefined ? normalizeMusicalCode(body.musicalCode) : undefined;
  const instruments = body?.instruments !== undefined ? normalizeInstruments(body.instruments) : undefined;

  if (!id) return NextResponse.json({ error: 'El cambio solicitado no es válido.' }, { status: 422 });
  if (role !== undefined && !ROLES.has(role)) return NextResponse.json({ error: 'Rol no válido.' }, { status: 422 });
  if (status !== undefined && !STATUSES.has(status)) return NextResponse.json({ error: 'Estado no válido.' }, { status: 422 });
  if (musicalStatus !== undefined && !MUSICAL_STATUSES.has(musicalStatus)) return NextResponse.json({ error: 'Estado musical no válido.' }, { status: 422 });
  if (body?.musicalCode !== undefined && musicalCode === undefined) return NextResponse.json({ error: 'Nomenclatura musical no válida.' }, { status: 422 });
  if (body?.instruments !== undefined && instruments === undefined) return NextResponse.json({ error: 'Capacidades musicales no válidas.' }, { status: 422 });
  if (role === undefined && status === undefined && musicalStatus === undefined && musicalCode === undefined && instruments === undefined) {
    return NextResponse.json({ error: 'No se recibió ningún cambio.' }, { status: 422 });
  }

  if (id === access.member!.id && ((role !== undefined && role !== 'admin') || (status !== undefined && status !== 'active'))) {
    return NextResponse.json({ error: 'No puedes quitar tu propio acceso administrativo.' }, { status: 409 });
  }

  const db = getDb();
  const existing = await db.select().from(users).where(eq(users.id, id)).get();
  if (!existing) return NextResponse.json({ error: 'Usuario no encontrado.' }, { status: 404 });
  if (musicalCode && await musicalCodeExists(db, musicalCode, id)) {
    return NextResponse.json({ error: 'Esa nomenclatura musical ya está siendo utilizada.' }, { status: 409 });
  }

  const patchData: {
    role?: 'admin' | 'coordinator' | 'musician' | 'viewer';
    status?: 'active' | 'invited' | 'suspended';
    musicalStatus?: 'active' | 'inactive' | 'historical';
    musicalCode?: string | null;
    instruments?: string | null;
  } = {};

  if (role) patchData.role = role as 'admin' | 'coordinator' | 'musician' | 'viewer';
  if (status) patchData.status = status as 'active' | 'invited' | 'suspended';
  if (musicalStatus) patchData.musicalStatus = musicalStatus as 'active' | 'inactive' | 'historical';
  if (musicalCode !== undefined) patchData.musicalCode = musicalCode;
  if (instruments !== undefined) patchData.instruments = instruments;

  await db.update(users).set(patchData).where(eq(users.id, id)).run();
  await db.insert(auditLog).values({ actorId: access.member!.id, action: 'user.permissions_updated', entityType: 'user', entityId: id, details: JSON.stringify({ previousRole: existing.role, role: patchData.role ?? existing.role, previousStatus: existing.status, status: patchData.status ?? existing.status, previousMusicalStatus: existing.musicalStatus, musicalStatus: patchData.musicalStatus ?? existing.musicalStatus }), createdAt: new Date() }).run();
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

function normalizeMusicalCode(value: unknown): string | null | undefined {
  const code = clean(String(value ?? ''), 12);
  if (!code) return null;
  return /^[\p{L}\p{N}-]{1,12}$/u.test(code) ? code : undefined;
}

function normalizeInstruments(value: unknown): string | null | undefined {
  const raw = clean(String(value ?? ''), 200);
  if (!raw) return null;
  const requested = raw.split(',').map(item => item.trim().toLowerCase()).filter(Boolean);
  if (requested.some(item => !CAPABILITIES.has(item))) return undefined;
  return parseMusicalCapabilities(raw).join(',') || null;
}

async function musicalCodeExists(db: ReturnType<typeof getDb>, musicalCode: string, excludeId?: string) {
  const normalizedCode = musicalCode.trim().toLowerCase();
  const duplicate = await db.select({ id: users.id }).from(users)
    .where(excludeId
      ? and(sql`lower(trim(${users.musicalCode})) = ${normalizedCode}`, ne(users.id, excludeId))
      : sql`lower(trim(${users.musicalCode})) = ${normalizedCode}`)
    .get();
  return Boolean(duplicate);
}

function serialize(user: { id: string; email: string; firstName: string; lastName: string; musicalCode?: string | null; instruments?: string | null; role: string; status: string; musicalStatus?: string | null; authSubject?: string | null; lastLoginAt: Date | null }) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    musicalCode: user.musicalCode,
    instruments: user.instruments,
    role: user.role,
    status: user.status,
    musicalStatus: (user.musicalStatus || 'active') as 'active' | 'inactive' | 'historical',
    authLinked: Boolean(user.authSubject),
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
  };
}
