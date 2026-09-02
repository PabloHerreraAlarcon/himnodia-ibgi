import { and, asc, desc, eq, inArray, isNull, lt, ne, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../db';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { auditLog, eventAssignments, eventSections, eventSongAssignments, eventSongSettings, eventSongs, ministryEvents, songs, users } from '../../../../db/schema';
import { canAssignMemberToEvent, DEFAULT_VOICE_COUNT, isMusicalMember, type ActiveMember } from '../../../../lib/musical-members';
import { seatingGroupFromRole } from '../../../../lib/instrumentalist-seating';
import { DESIGNATION_INSTRUMENT_ROLES } from '../../../../lib/designations-validation';
import { designationRevision } from '../../../../lib/designation-revision';
import { sameOrigin } from '../../../auth/server';
import { getAccessContext } from '../../../permissions';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canViewPrivate) return NextResponse.json({ error: 'Tu cuenta no tiene acceso a esta actividad.' }, { status: 403 });

  const db = getDb();
  const event = await db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get();
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (!access.canEdit && !['published', 'completed'].includes(event.status)) {
    return NextResponse.json({ error: 'Esta actividad todavía no está publicada.' }, { status: 403 });
  }

  const [sectionRows, songRows, availableRows, previousServiceRows, baseAssignmentRows, activeUserRows] = await Promise.all([
    db.select().from(eventSections).where(eq(eventSections.eventId, id)).orderBy(asc(eventSections.position), asc(eventSections.id)).all(),
    db.select({
      id: eventSongs.id,
      sectionId: eventSongs.sectionId,
      songId: songs.id,
      title: songs.title,
      author: songs.author,
      instrumentation: songs.instrumentation,
      musicalKey: songs.musicalKey,
      notes: eventSongs.notes,
      position: eventSongs.position,
    }).from(eventSongs).innerJoin(songs, eq(eventSongs.songId, songs.id)).where(eq(eventSongs.eventId, id)).orderBy(asc(eventSongs.position), asc(eventSongs.id)).all(),
    access.canEdit ? db.select({ id: songs.id, title: songs.title, author: songs.author, musicalKey: songs.musicalKey })
      .from(songs).where(and(eq(songs.published, true), isNull(songs.archivedAt), isNull(songs.deletedAt))).orderBy(asc(songs.title), asc(songs.id)).all() : Promise.resolve([]),
    access.canEdit ? db.select({ songId: eventSongs.songId, kind: ministryEvents.kind, startsAt: ministryEvents.startsAt })
      .from(eventSongs)
      .innerJoin(ministryEvents, eq(eventSongs.eventId, ministryEvents.id))
      .where(and(
        inArray(ministryEvents.kind, ['service', 'conference']),
        inArray(ministryEvents.status, ['published', 'completed']),
        lt(ministryEvents.startsAt, event.startsAt),
      ))
      .orderBy(desc(ministryEvents.startsAt), desc(eventSongs.id)).all() : Promise.resolve([]),
    db.select().from(eventAssignments).where(eq(eventAssignments.eventId, id)).all(),
    db.select({
      id: users.id,
      firstName: users.firstName,
      lastName: users.lastName,
      musicalCode: users.musicalCode,
      instruments: users.instruments,
      role: users.role,
      status: users.status,
      musicalStatus: users.musicalStatus,
    }).from(users).where(ne(users.status, 'suspended')).orderBy(asc(users.firstName), asc(users.lastName)).all(),
  ]);

  const assignedUserIds = new Set<string>();
  for (const b of baseAssignmentRows) {
    if (b.userId) assignedUserIds.add(b.userId);
  }

  const songIds = songRows.map(row => row.id);
  const [songAssignmentRows, songSettingRows] = songIds.length > 0
    ? await Promise.all([
      db.select().from(eventSongAssignments).where(inArray(eventSongAssignments.eventSongId, songIds)).all(),
      db.select().from(eventSongSettings).where(inArray(eventSongSettings.eventSongId, songIds)).all(),
    ])
    : [[], []];

  const songAssignmentsBySong = new Map<number, { voices: Record<string, string>; instruments: Record<string, string> }>();
  for (const row of songAssignmentRows) {
    if (row.userId) assignedUserIds.add(row.userId);
    let entry = songAssignmentsBySong.get(row.eventSongId);
    if (!entry) {
      entry = { voices: {}, instruments: {} };
      songAssignmentsBySong.set(row.eventSongId, entry);
    }
    if (row.role.startsWith('voice_')) {
      entry.voices[row.role] = row.userId;
    } else {
      entry.instruments[row.role] = row.userId;
    }
  }

  // Editors need the full active roster to assign or replace people. A musician
  // only needs the names referenced by this published activity; do not expose
  // the rest of the active team through the detail endpoint.
  // Historical members assigned to this activity are always preserved.
  const activeMusicalMembers = activeUserRows.filter(u => {
    const member = u as ActiveMember;
    const isAssigned = assignedUserIds.has(u.id);
    if (!access.canEdit) return isAssigned;
    return isAssigned || (canAssignMemberToEvent(member, { isHistoricalRecord: event.isHistoricalRecord }) && isMusicalMember(member));
  });

  const songSettingsBySong = new Map<number, { voiceCount: number; overrideInstruments: boolean }>();
  for (const row of songSettingRows) {
    songSettingsBySong.set(row.eventSongId, {
      voiceCount: row.voiceCount,
      overrideInstruments: Boolean(row.overrideInstruments),
    });
  }

  const baseAssignments: Record<string, string> = {};
  const seatingAssignments: { userId: string; group: NonNullable<ReturnType<typeof seatingGroupFromRole>>; position: number }[] = [];
  for (const assignment of baseAssignmentRows) {
    if (DESIGNATION_INSTRUMENT_ROLES.includes(assignment.role as typeof DESIGNATION_INSTRUMENT_ROLES[number])) {
      baseAssignments[assignment.role] = assignment.userId;
    }
    const group = seatingGroupFromRole(assignment.role);
    if (group) seatingAssignments.push({ userId: assignment.userId, group, position: assignment.position });
  }

  const lastEventBySong = new Map<number, { kind:'service'|'conference'; startsAt:Date }>();
  for (const row of previousServiceRows) {
    if (row.kind === 'rehearsal') continue;
    if (!lastEventBySong.has(row.songId)) lastEventBySong.set(row.songId, { kind:row.kind, startsAt:row.startsAt });
  }

  return NextResponse.json({
    canEdit: access.canEdit,
    event: {
      id: event.id,
      kind: event.kind,
      title: event.title,
      startsAt: event.startsAt.toISOString(),
      endsAt: event.endsAt?.toISOString() ?? null,
      allDay: event.allDay,
      location: event.location ?? '',
      status: event.status,
      assignmentMode: event.assignmentMode || 'fixed',
      notes: event.notes ?? '',
      inviteAll: event.inviteAll,
      isHistoricalRecord: Boolean(event.isHistoricalRecord),
    },
    baseAssignments,
    seatingAssignments,
    designationRevision: designationRevision({
      assignmentMode: event.assignmentMode || 'fixed',
      eventAssignments: baseAssignmentRows,
      songAssignments: songAssignmentRows,
      songSettings: songSettingRows,
    }),
    sections: sectionRows.map(section => ({ id: section.id, kind: section.kind, title: section.title, startsAt: section.startsAt?.toISOString() ?? null, position: section.position })),
    songs: songRows.map(song => {
      const assignment = songAssignmentsBySong.get(song.id);
      const settings = songSettingsBySong.get(song.id);
      return {
        id: song.id,
        sectionId: song.sectionId,
        songId: song.songId,
        title: song.title,
        authors: splitAuthors(song.author),
        instrumentation: song.instrumentation ?? '',
        musicalKey: song.musicalKey ?? '',
        notes: song.notes ?? '',
        position: song.position,
        voiceCount: settings?.voiceCount ?? DEFAULT_VOICE_COUNT,
        overrideInstruments: settings?.overrideInstruments ?? false,
        voices: assignment?.voices ?? {},
        instruments: assignment?.instruments ?? {},
      };
    }),
    activeMembers: activeMusicalMembers,
    availableSongs: availableRows.map(song => ({
      id: song.id,
      title: song.title,
      authors: splitAuthors(song.author),
      musicalKey: song.musicalKey ?? '',
      lastEventAt: lastEventBySong.get(song.id)?.startsAt.toISOString() ?? null,
      lastEventKind: lastEventBySong.get(song.id)?.kind ?? null,
    })),
  }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite editar actividades.' }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer la acción.' }, { status: 400 }); }
  if (!isRecord(body) || !['publish', 'draft', 'update_historical_record'].includes(String(body.action))) {
    return NextResponse.json({ error: 'Acción no válida.' }, { status: 422 });
  }

  const db = getDb();
  const event = await db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get();
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  const action = String(body.action);
  const now = new Date();

  if (action === 'update_historical_record') {
    const isHistorical = body.isHistoricalRecord === true;
    await db.update(ministryEvents).set({
      isHistoricalRecord: isHistorical,
      updatedAt: now,
      updatedBy: access.member.id,
    }).where(eq(ministryEvents.id, id)).run();
    await recordAudit(isHistorical ? 'ministry_event.marked_historical' : 'ministry_event.marked_operational');
    return NextResponse.json({
      message: isHistorical
        ? 'Actividad configurada como registro histórico.'
        : 'Actividad configurada como culto operativo.',
      isHistoricalRecord: isHistorical,
    });
  }

  if (action === 'publish') {
    const songCount = await db.select({ count: sql<number>`count(*)` }).from(eventSongs).where(eq(eventSongs.eventId, id)).get();
    if (!songCount?.count) return NextResponse.json({ error: 'Añade al menos una canción antes de publicar.' }, { status: 409 });
    await db.update(ministryEvents).set({ status: 'published', publishedAt: now, publishedBy: access.member.id, updatedAt: now, updatedBy: access.member.id }).where(eq(ministryEvents.id, id)).run();
    await recordAudit('ministry_event.published');
    return NextResponse.json({ message: 'Repertorio publicado para los músicos.' });
  }

  await db.update(ministryEvents).set({ status: 'draft', publishedAt: null, publishedBy: null, updatedAt: now, updatedBy: access.member.id }).where(eq(ministryEvents.id, id)).run();
  await recordAudit('ministry_event.returned_to_draft');
  return NextResponse.json({ message: 'La actividad volvió a borrador.' });

  async function recordAudit(auditAction: string) {
    await db.insert(auditLog).values({ actorId: access.member!.id, action: auditAction, entityType: 'ministry_event', entityId: String(id), details: JSON.stringify({ title: event!.title }), createdAt: now }).run();
  }
}

export async function DELETE(request:NextRequest, context:{params:Promise<{id:string}>}) {
  if (!sameOrigin(request)) return NextResponse.json({ error:'Origen no permitido.' }, { status:403 });
  if (request.headers.get('x-confirm-delete')!=='BORRAR') return NextResponse.json({ error:'Escribe BORRAR para confirmar la eliminación.' }, { status:422 });
  const id=parseId((await context.params).id);
  if (!id) return NextResponse.json({ error:'Actividad no válida.' }, { status:404 });
  await ensureCatalogSchema();
  const access=await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error:'Debes iniciar sesión.' }, { status:401 });
  if (!access.canEdit||!access.member) return NextResponse.json({ error:'Tu rol no permite eliminar actividades.' }, { status:403 });
  const db=getDb();
  const event=await db.select().from(ministryEvents).where(eq(ministryEvents.id,id)).get();
  if (!event) return NextResponse.json({ error:'La actividad no existe.' }, { status:404 });
  const now=new Date();
  await db.batch([
    db.delete(ministryEvents).where(eq(ministryEvents.id,id)),
    db.insert(auditLog).values({actorId:access.member.id,action:'ministry_event.deleted',entityType:'ministry_event',entityId:String(id),details:JSON.stringify({title:event.title,kind:event.kind,startsAt:event.startsAt.toISOString()}),createdAt:now}),
  ]);
  return NextResponse.json({ message:'Actividad eliminada del calendario.' });
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
function splitAuthors(value: string) { return value.split(',').map(item => item.trim()).filter(Boolean); }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
