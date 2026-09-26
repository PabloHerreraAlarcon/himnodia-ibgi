import { EVENT_KINDS } from '../../../lib/event-kinds';
import { and, asc, gte, inArray, lt, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../db';
import { ensureCatalogSchema } from '../../../db/ensure-schema';
import { auditLog, eventSections, eventSongs, ministryEvents } from '../../../db/schema';
import { sameOrigin } from '../../auth/server';
import { getAccessContext } from '../../permissions';

export const dynamic = 'force-dynamic';

const eventKinds = EVENT_KINDS;
type EventKind = (typeof eventKinds)[number];

export async function GET(request: NextRequest) {
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canViewPrivate) return NextResponse.json({ error: 'Tu cuenta no tiene acceso al calendario.' }, { status: 403 });

  const from = parseDate(request.nextUrl.searchParams.get('from'));
  const to = parseDate(request.nextUrl.searchParams.get('to'));
  if (!from || !to || from >= to) return NextResponse.json({ error: 'El período solicitado no es válido.' }, { status: 422 });
  if (to.getTime() - from.getTime() > 370 * 24 * 60 * 60 * 1000) {
    return NextResponse.json({ error: 'El período solicitado es demasiado amplio.' }, { status: 422 });
  }

  const visibility = access.canEdit
    ? undefined
    : inArray(ministryEvents.status, ['published', 'completed']);
  const condition = visibility
    ? and(gte(ministryEvents.startsAt, from), lt(ministryEvents.startsAt, to), visibility)
    : and(gte(ministryEvents.startsAt, from), lt(ministryEvents.startsAt, to));

  const db = getDb();
  const rows = await db.select({
    id: ministryEvents.id,
    kind: ministryEvents.kind,
    title: ministryEvents.title,
    startsAt: ministryEvents.startsAt,
    endsAt: ministryEvents.endsAt,
    allDay: ministryEvents.allDay,
    location: ministryEvents.location,
    status: ministryEvents.status,
    isHistoricalRecord: ministryEvents.isHistoricalRecord,
  }).from(ministryEvents).where(condition).orderBy(asc(ministryEvents.startsAt), asc(ministryEvents.id)).all();

  const eventIds = rows.map(row => row.id);
  const [songCounts, sectionCounts] = eventIds.length ? await Promise.all([
    db.select({ eventId: eventSongs.eventId, count: sql<number>`count(*)` }).from(eventSongs).where(inArray(eventSongs.eventId, eventIds)).groupBy(eventSongs.eventId).all(),
    db.select({ eventId: eventSections.eventId, count: sql<number>`count(*)` }).from(eventSections).where(inArray(eventSections.eventId, eventIds)).groupBy(eventSections.eventId).all(),
  ]) : [[], []];
  const songCountByEvent = new Map(songCounts.map(row => [row.eventId, Number(row.count)]));
  const sectionCountByEvent = new Map(sectionCounts.map(row => [row.eventId, Number(row.count)]));

  return NextResponse.json({
    canEdit: access.canEdit,
    events: rows.map(row => ({
      id: row.id,
      kind: row.kind,
      title: row.title,
      startsAt: row.startsAt.toISOString(),
      endsAt: row.endsAt?.toISOString() ?? null,
      allDay: row.allDay,
      location: row.location ?? '',
      status: row.status,
      isHistoricalRecord: Boolean(row.isHistoricalRecord),
      songCount: songCountByEvent.get(row.id) ?? 0,
      sectionCount: sectionCountByEvent.get(row.id) ?? 0,
    })),
  }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite crear actividades.' }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer los datos de la actividad.' }, { status: 400 }); }
  if (!isRecord(body)) return NextResponse.json({ error: 'Los datos de la actividad no son válidos.' }, { status: 422 });

  const kind = eventKinds.includes(body.kind as EventKind) ? body.kind as EventKind : null;
  const title = cleanText(body.title, 120);
  const startsAt = parseDate(body.startsAt);
  const endsAt = body.endsAt ? parseDate(body.endsAt) : null;
  if (body.endsAt != null && body.endsAt !== '' && !endsAt) return NextResponse.json({ error: 'La fecha y hora de término no son válidas.' }, { status: 422 });
  const location = cleanText(body.location, 160);
  const notes = cleanText(body.notes, 2000);
  const allDay = body.allDay === true;
  const inviteAll = kind === 'rehearsal' && body.inviteAll === true;
  const isHistoricalRecord = body.isHistoricalRecord === true;

  if (!kind) return NextResponse.json({ error: 'Selecciona un tipo de actividad válido.' }, { status: 422 });
  if (!title) return NextResponse.json({ error: 'Escribe un nombre para la actividad.' }, { status: 422 });
  if (!startsAt) return NextResponse.json({ error: 'Selecciona una fecha y hora válidas.' }, { status: 422 });
  if (endsAt && endsAt <= startsAt) return NextResponse.json({ error: 'La hora de término debe ser posterior al inicio.' }, { status: 422 });

  const db = getDb();
  const now = new Date();
  const [createdRows] = await db.batch([db.insert(ministryEvents).values({
    kind,
    title,
    startsAt,
    endsAt,
    allDay,
    location: location || null,
    status: 'draft',
    notes: notes || null,
    inviteAll,
    isHistoricalRecord,
    createdBy: access.member.id,
    createdAt: now,
  }).returning({ id: ministryEvents.id }),
  db.insert(auditLog).values({
    actorId: access.member.id,
    action: 'ministry_event.created',
    entityType: 'ministry_event',
    entityId: sql`CAST(last_insert_rowid() AS TEXT)`,
    details: JSON.stringify({ kind, title, startsAt: startsAt.toISOString(), isHistoricalRecord }),
    createdAt: now,
  })]);
  const created = createdRows[0];

  return NextResponse.json({ id: created.id, message: 'Actividad creada como borrador.' }, { status: 201 });
}

function parseDate(value: unknown) {
  if (typeof value !== 'string' || value.length > 40) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function cleanText(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().replace(/[\u0000-\u001F]/g, ' ').replace(/\s+/g, ' ').slice(0, max) : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
