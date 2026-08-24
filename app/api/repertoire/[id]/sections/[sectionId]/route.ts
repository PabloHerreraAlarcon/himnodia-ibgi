import { and, eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../../db';
import { ensureCatalogSchema } from '../../../../../../db/ensure-schema';
import { auditLog, eventSections, eventSongs, ministryEvents } from '../../../../../../db/schema';
import { sameOrigin } from '../../../../../auth/server';
import { getAccessContext } from '../../../../../permissions';

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string; sectionId: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const params = await context.params;
  const eventId = parseId(params.id), sectionId = parseId(params.sectionId);
  if (!eventId || !sectionId) return NextResponse.json({ error: 'Sección no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite editar actividades.' }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer la sección.' }, { status: 400 }); }
  if (!isRecord(body)) return NextResponse.json({ error: 'La sección no es válida.' }, { status: 422 });
  const title = clean(body.title, 100);
  if (!title) return NextResponse.json({ error: 'Escribe el nombre visible de la sección.' }, { status: 422 });
  const db = getDb();
  const [event, section] = await Promise.all([
    db.select({ id: ministryEvents.id }).from(ministryEvents).where(eq(ministryEvents.id, eventId)).get(),
    db.select().from(eventSections).where(and(eq(eventSections.id, sectionId), eq(eventSections.eventId, eventId))).get(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (!section) return NextResponse.json({ error: 'La sección ya no existe.' }, { status: 404 });
  await db.update(eventSections).set({ title }).where(and(eq(eventSections.id, sectionId), eq(eventSections.eventId, eventId))).run();
  await db.insert(auditLog).values({ actorId: access.member.id, action: 'event_section.updated', entityType: 'ministry_event', entityId: String(eventId), details: JSON.stringify({ sectionId, previousTitle: section.title, title }), createdAt: new Date() }).run();
  return NextResponse.json({ message: 'Sección actualizada.' });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string; sectionId: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const params = await context.params;
  const eventId = parseId(params.id), sectionId = parseId(params.sectionId);
  if (!eventId || !sectionId) return NextResponse.json({ error: 'Sección no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite editar actividades.' }, { status: 403 });
  const db = getDb();
  const [event, section] = await Promise.all([
    db.select({ id: ministryEvents.id }).from(ministryEvents).where(eq(ministryEvents.id, eventId)).get(),
    db.select().from(eventSections).where(and(eq(eventSections.id, sectionId), eq(eventSections.eventId, eventId))).get(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (!section) return NextResponse.json({ error: 'La sección ya no existe.' }, { status: 404 });

  // Canciones antiguas que estuvieron asociadas a una sección se conservan como elementos independientes.
  await db.update(eventSongs).set({ sectionId: null }).where(and(eq(eventSongs.eventId, eventId), eq(eventSongs.sectionId, sectionId))).run();
  await db.delete(eventSections).where(and(eq(eventSections.id, sectionId), eq(eventSections.eventId, eventId))).run();
  await db.insert(auditLog).values({ actorId: access.member.id, action: 'event_section.removed', entityType: 'ministry_event', entityId: String(eventId), details: JSON.stringify({ sectionId, title: section.title }), createdAt: new Date() }).run();
  return NextResponse.json({ message: 'Sección retirada. Los himnos permanecen en el programa.' });
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
function clean(value: unknown, max: number) { return typeof value === 'string' ? value.trim().replace(/[\u0000-\u001F]/g, ' ').replace(/\s+/g, ' ').slice(0, max) : ''; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
