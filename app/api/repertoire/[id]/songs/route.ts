import { and, eq, isNull } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, eventSections, eventSongs, ministryEvents, songs } from '../../../../../db/schema';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite editar actividades.' }, { status: 403 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer la canción.' }, { status: 400 }); }
  if (!isRecord(body)) return NextResponse.json({ error: 'La canción no es válida.' }, { status: 422 });
  const songId = Number(body.songId);
  const notes = clean(body.notes, 500);
  if (!Number.isInteger(songId) || songId <= 0) return NextResponse.json({ error: 'Selecciona una canción.' }, { status: 422 });

  const db = getDb();
  const [event, song] = await Promise.all([
    db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get(),
    db.select().from(songs).where(and(eq(songs.id, songId), eq(songs.published, true), isNull(songs.archivedAt), isNull(songs.deletedAt))).get(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (!song) return NextResponse.json({ error: 'La canción no está publicada en la biblioteca.' }, { status: 409 });
  const [existingSections, existingSongs] = await Promise.all([
    db.select({ position: eventSections.position }).from(eventSections).where(eq(eventSections.eventId, id)).all(),
    db.select({ position: eventSongs.position }).from(eventSongs).where(eq(eventSongs.eventId, id)).all(),
  ]);
  const position = Math.max(-1, ...existingSections.map(item => item.position), ...existingSongs.map(item => item.position)) + 1;
  const created = await db.insert(eventSongs).values({ eventId: id, sectionId: null, songId, notes: notes || null, position }).returning({ id: eventSongs.id }).get();
  const now = new Date();
  await db.insert(auditLog).values({ actorId: access.member.id, action: 'event_song.added', entityType: 'ministry_event', entityId: String(id), details: JSON.stringify({ eventSongId: created.id, songId, title: song.title }), createdAt: now }).run();
  return NextResponse.json({ id: created.id, message: 'Canción añadida al repertorio.' }, { status: 201 });
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
function clean(value: unknown, max: number) { return typeof value === 'string' ? value.trim().replace(/[\u0000-\u001F]/g, ' ').replace(/\s+/g, ' ').slice(0, max) : ''; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
