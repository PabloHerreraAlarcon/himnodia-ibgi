import { asc, eq } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, eventAttendance, eventSongOutcomes, eventSongs, ministryEvents, songs, users } from '../../../../../db/schema';
import { canCompleteEvent, normalizeSongOutcomes } from '../../../../../lib/event-completion';
import { isMusicalMember, type ActiveMember } from '../../../../../lib/musical-members';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit) return NextResponse.json({ error: 'Tu rol no permite consultar el cierre.' }, { status: 403 });

  const db = getDb();
  const [event, songRows, outcomeRows] = await Promise.all([
    db.select({ id: ministryEvents.id, kind: ministryEvents.kind, status: ministryEvents.status })
      .from(ministryEvents).where(eq(ministryEvents.id, id)).get(),
    db.select({ eventSongId: eventSongs.id, songId: songs.id, title: songs.title, musicalKey: songs.musicalKey, position: eventSongs.position })
      .from(eventSongs).innerJoin(songs, eq(eventSongs.songId, songs.id))
      .where(eq(eventSongs.eventId, id)).orderBy(asc(eventSongs.position), asc(eventSongs.id)).all(),
    db.select().from(eventSongOutcomes)
      .innerJoin(eventSongs, eq(eventSongOutcomes.eventSongId, eventSongs.id))
      .where(eq(eventSongs.eventId, id)).all(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  const outcomeByEntry = new Map(outcomeRows.map(row => [row.event_song_outcomes.eventSongId, row.event_song_outcomes.status]));
  return NextResponse.json({
    event,
    songs: songRows.map(song => ({ ...song, musicalKey: song.musicalKey ?? '', status: outcomeByEntry.get(song.eventSongId) ?? 'pending' })),
  }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite registrar el cierre.' }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer el registro.' }, { status: 400 }); }
  if (!isRecord(body)) return NextResponse.json({ error: 'El registro no tiene un formato válido.' }, { status: 422 });
  const db = getDb();
  const [event, songRows] = await Promise.all([
    db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get(),
    db.select({ id: eventSongs.id }).from(eventSongs).where(eq(eventSongs.eventId, id)).all(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (event.kind === 'rehearsal') return NextResponse.json({ error: 'El cierre de alabanzas se utiliza en cultos y conferencias.' }, { status: 409 });
  if (event.status === 'draft' || event.status === 'cancelled') return NextResponse.json({ error: 'Publica la actividad antes de registrar su resultado.' }, { status: 409 });
  if (event.status === 'completed') return NextResponse.json({ error: 'Reabre la actividad antes de modificar su registro.' }, { status: 409 });
  const normalized = normalizeSongOutcomes(body.outcomes, new Set(songRows.map(song => song.id)));
  if ('error' in normalized) return NextResponse.json({ error: normalized.error }, { status: 422 });

  const now = new Date();
  const operations: BatchItem<'sqlite'>[] = [];
  // Remove only the known entries of the current activity.
  for (const song of songRows) operations.push(db.delete(eventSongOutcomes).where(eq(eventSongOutcomes.eventSongId, song.id)));
  if (normalized.records.length > 0) operations.push(db.insert(eventSongOutcomes).values(normalized.records.map(record => ({
    eventSongId: record.eventSongId,
    status: record.status,
    recordedBy: access.member!.id,
    updatedAt: now,
  }))));
  operations.push(db.insert(auditLog).values({
    actorId: access.member.id,
    action: 'ministry_event.song_outcomes_updated',
    entityType: 'ministry_event',
    entityId: String(id),
    details: JSON.stringify({ title: event.title, songsCount: normalized.records.length }),
    createdAt: now,
  }));
  await db.batch(operations as [typeof operations[number], ...typeof operations[number][]]);
  return NextResponse.json({ message: 'Resultado de las alabanzas guardado.' });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite finalizar actividades.' }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer la acción.' }, { status: 400 }); }
  if (!isRecord(body) || !['complete', 'reopen'].includes(String(body.action))) return NextResponse.json({ error: 'Acción no válida.' }, { status: 422 });

  const db = getDb();
  const event = await db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get();
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (event.kind === 'rehearsal') return NextResponse.json({ error: 'Este cierre se utiliza en cultos y conferencias.' }, { status: 409 });
  const action = String(body.action);
  const now = new Date();

  if (action === 'reopen') {
    if (event.status !== 'completed') return NextResponse.json({ error: 'La actividad no está finalizada.' }, { status: 409 });
    await db.batch([
      db.update(ministryEvents).set({ status: 'published', updatedBy: access.member.id, updatedAt: now }).where(eq(ministryEvents.id, id)),
      db.insert(auditLog).values({ actorId: access.member.id, action: 'ministry_event.reopened', entityType: 'ministry_event', entityId: String(id), details: JSON.stringify({ title: event.title }), createdAt: now }),
    ]);
    return NextResponse.json({ message: 'Actividad reabierta para correcciones.', status: 'published' });
  }

  if (event.status !== 'published') return NextResponse.json({ error: 'Solo una actividad publicada puede finalizarse.' }, { status: 409 });
  const [attendanceRows, activeUsers, songRows, outcomeRows] = await Promise.all([
    db.select().from(eventAttendance).where(eq(eventAttendance.eventId, id)).all(),
    db.select({ id: users.id, role: users.role, musicalCode: users.musicalCode, instruments: users.instruments, status: users.status })
      .from(users).where(eq(users.status, 'active')).all(),
    db.select({ id: eventSongs.id }).from(eventSongs).where(eq(eventSongs.eventId, id)).all(),
    db.select().from(eventSongOutcomes).innerJoin(eventSongs, eq(eventSongOutcomes.eventSongId, eventSongs.id))
      .where(eq(eventSongs.eventId, id)).all(),
  ]);
  const requiredMemberIds = new Set(activeUsers.filter(user => isMusicalMember(user as ActiveMember)).map(user => user.id));
  const attendanceByMember = new Map(attendanceRows.map(row => [row.userId, row.status]));
  const songOutcomeByEntry = new Map(outcomeRows.map(row => [row.event_song_outcomes.eventSongId, row.event_song_outcomes.status]));
  const readiness = canCompleteEvent(
    [...requiredMemberIds].map(userId => attendanceByMember.get(userId) ?? 'pending'),
    songRows.map(song => songOutcomeByEntry.get(song.id) ?? 'pending'),
  );
  if (!readiness.ok) return NextResponse.json({ error: readiness.error }, { status: 409 });
  await db.batch([
    db.update(ministryEvents).set({ status: 'completed', updatedBy: access.member.id, updatedAt: now }).where(eq(ministryEvents.id, id)),
    db.insert(auditLog).values({ actorId: access.member.id, action: 'ministry_event.completed', entityType: 'ministry_event', entityId: String(id), details: JSON.stringify({ title: event.title, attendanceCount: attendanceRows.length, songsCount: songRows.length }), createdAt: now }),
  ]);
  return NextResponse.json({ message: 'Actividad finalizada y disponible para estadísticas.', status: 'completed' });
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
