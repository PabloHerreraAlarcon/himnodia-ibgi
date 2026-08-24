import { and, asc, desc, eq, inArray, isNull, lt, sql } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../db';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { auditLog, eventSections, eventSongs, ministryEvents, songs } from '../../../../db/schema';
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

  const [sectionRows, songRows, availableRows, previousServiceRows] = await Promise.all([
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
  ]);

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
      notes: event.notes ?? '',
      inviteAll: event.inviteAll,
    },
    sections: sectionRows.map(section => ({ id: section.id, kind: section.kind, title: section.title, startsAt: section.startsAt?.toISOString() ?? null, position: section.position })),
    songs: songRows.map(song => ({ id: song.id, sectionId: song.sectionId, songId: song.songId, title: song.title, authors: splitAuthors(song.author), instrumentation: song.instrumentation ?? '', musicalKey: song.musicalKey ?? '', notes: song.notes ?? '', position: song.position })),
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
  if (!isRecord(body) || !['publish', 'draft'].includes(String(body.action))) return NextResponse.json({ error: 'Acción no válida.' }, { status: 422 });

  const db = getDb();
  const event = await db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get();
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  const action = String(body.action);
  const now = new Date();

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
