import { eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { auditLog, users } from '../../../db/schema';
import { sameOrigin } from '../../auth/server';
import { getAccessContext } from '../../permissions';
import { isJsonRecord } from '../../../lib/http-json';

export const dynamic = 'force-dynamic';

export async function PATCH(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen de solicitud no permitido.' }, { status: 403 });
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.member || !access.role) return NextResponse.json({ error: 'Tu cuenta no está activa.' }, { status: 403 });

  const body = await safeJson(request);
  const firstName = cleanText(body?.firstName, 80);
  const lastName = cleanText(body?.lastName, 120);
  const age = normalizeAge(body?.age);
  if (!firstName || !lastName || age === undefined) {
    return NextResponse.json({ error: 'Revisa tu nombre, apellido y edad.' }, { status: 422 });
  }

  const db = getDb();
  await db.update(users).set({ firstName, lastName, age }).where(eq(users.id, access.member.id)).run();
  await db.insert(auditLog).values({
    actorId: access.member.id,
    action: 'user.profile_updated',
    entityType: 'user',
    entityId: access.member.id,
    details: JSON.stringify({ fields: ['firstName', 'lastName', 'age'] }),
    createdAt: new Date(),
  }).run();
  return NextResponse.json({ profile: { firstName, lastName, age } });
}

async function safeJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await request.json();
    return isJsonRecord(value) ? value : null;
  } catch {
    return null;
  }
}

function cleanText(value: unknown, maxLength: number) {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').slice(0, maxLength);
}

function normalizeAge(value: unknown): number | null | undefined {
  if (value === '' || value === null || value === undefined) return null;
  const age = Number(value);
  return Number.isInteger(age) && age >= 0 && age <= 120 ? age : undefined;
}
