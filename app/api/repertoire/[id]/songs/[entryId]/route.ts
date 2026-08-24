import { and, eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../../db';
import { ensureCatalogSchema } from '../../../../../../db/ensure-schema';
import { auditLog, eventSongs, ministryEvents } from '../../../../../../db/schema';
import { sameOrigin } from '../../../../../auth/server';
import { getAccessContext } from '../../../../../permissions';

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string; entryId: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const params = await context.params;
  const eventId = parseId(params.id), entryId = parseId(params.entryId);
  if (!eventId || !entryId) return NextResponse.json({ error: 'Canción no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite editar actividades.' }, { status: 403 });
  const db = getDb();
  const event = await db.select({ id: ministryEvents.id }).from(ministryEvents).where(eq(ministryEvents.id, eventId)).get();
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  const entry = await db.select().from(eventSongs).where(and(eq(eventSongs.id, entryId), eq(eventSongs.eventId, eventId))).get();
  if (!entry) return NextResponse.json({ error: 'La canción ya no está en esta actividad.' }, { status: 404 });
  await db.delete(eventSongs).where(and(eq(eventSongs.id, entryId), eq(eventSongs.eventId, eventId))).run();
  await db.insert(auditLog).values({ actorId: access.member.id, action: 'event_song.removed', entityType: 'ministry_event', entityId: String(eventId), details: JSON.stringify({ eventSongId: entryId, songId: entry.songId }), createdAt: new Date() }).run();
  return NextResponse.json({ message: 'Canción retirada del repertorio.' });
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
