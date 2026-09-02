import { asc, eq } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, eventAttendance, ministryEvents, users } from '../../../../../db/schema';
import { normalizeAttendanceRecords } from '../../../../../lib/attendance';
import { isMusicalActive, isMusicalMember, type ActiveMember } from '../../../../../lib/musical-members';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit) return NextResponse.json({ error: 'Tu rol no permite consultar la asistencia.' }, { status: 403 });

  const db = getDb();
  const [event, userRows, attendanceRows] = await Promise.all([
    db.select({ id: ministryEvents.id, title: ministryEvents.title, startsAt: ministryEvents.startsAt, status: ministryEvents.status })
      .from(ministryEvents).where(eq(ministryEvents.id, id)).get(),
    db.select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      musicalCode: users.musicalCode,
      instruments: users.instruments,
      role: users.role,
      status: users.status,
      musicalStatus: users.musicalStatus,
    }).from(users).orderBy(asc(users.firstName), asc(users.lastName)).all(),
    db.select().from(eventAttendance).where(eq(eventAttendance.eventId, id)).all(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });

  const recordedByUser = new Map(attendanceRows.map(row => [row.userId, row]));
  const memberRows = userRows.filter(user => {
    const member = user as ActiveMember;
    return recordedByUser.has(user.id) || (isMusicalActive(member) && isMusicalMember(member));
  });

  return NextResponse.json({
    event: { ...event, startsAt: event.startsAt.toISOString() },
    recorded: attendanceRows.length > 0,
    members: memberRows.map(member => {
      const activeMember = member as ActiveMember;
      return {
        id: member.id,
        firstName: member.firstName,
        lastName: member.lastName,
        musicalCode: member.musicalCode,
        instruments: member.instruments,
        active: isMusicalActive(activeMember),
        status: recordedByUser.get(member.id)?.status ?? 'pending',
      };
    }),
  }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite registrar asistencia.' }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer la asistencia.' }, { status: 400 }); }
  if (!isRecord(body)) return NextResponse.json({ error: 'La asistencia no tiene un formato válido.' }, { status: 422 });

  const db = getDb();
  const [event, userRows, previousRows] = await Promise.all([
    db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get(),
    db.select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      musicalCode: users.musicalCode,
      instruments: users.instruments,
      role: users.role,
      status: users.status,
      musicalStatus: users.musicalStatus,
    }).from(users).all(),
    db.select({ userId: eventAttendance.userId }).from(eventAttendance).where(eq(eventAttendance.eventId, id)).all(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (event.status === 'cancelled') return NextResponse.json({ error: 'No se registra asistencia en una actividad cancelada.' }, { status: 409 });

  const activeMusicalIds = new Set(userRows
    .filter(user => isMusicalActive(user as ActiveMember) && isMusicalMember(user as ActiveMember))
    .map(user => user.id));
  const allowedIds = new Set([...activeMusicalIds, ...previousRows.map(row => row.userId)]);
  const normalized = normalizeAttendanceRecords(body.records, activeMusicalIds, allowedIds);
  if ('error' in normalized) return NextResponse.json({ error: normalized.error }, { status: 422 });

  const now = new Date();
  const operations: BatchItem<'sqlite'>[] = [
    db.delete(eventAttendance).where(eq(eventAttendance.eventId, id)),
  ];
  for (const record of normalized.records) {
    operations.push(db.insert(eventAttendance).values({
      eventId: id,
      userId: record.userId,
      status: record.status,
      recordedBy: access.member!.id,
      updatedAt: now,
    }));
  }
  operations.push(db.insert(auditLog).values({
    actorId: access.member.id,
    action: 'ministry_event.attendance_updated',
    entityType: 'ministry_event',
    entityId: String(id),
    details: JSON.stringify({ title: event.title, membersCount: normalized.records.length }),
    createdAt: now,
  }));
  await db.batch(operations as [typeof operations[number], ...typeof operations[number][]]);
  return NextResponse.json({ message: 'Asistencia guardada correctamente.' });
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
