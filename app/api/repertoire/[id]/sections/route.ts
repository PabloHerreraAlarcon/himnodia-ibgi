import { eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, eventSections, eventSongs, ministryEvents } from '../../../../../db/schema';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';

const sectionKinds = ['welcome','prayer','locution','scripture','sermon','offering','closing','session','custom'] as const;

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: 'Actividad no válida.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite editar actividades.' }, { status: 403 });
  const db = getDb();
  const event = await db.select().from(ministryEvents).where(eq(ministryEvents.id, id)).get();
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (event.kind === 'rehearsal') return NextResponse.json({ error: 'Los ensayos organizan canciones por cultos relacionados, no por secciones.' }, { status: 409 });

  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer la sección.' }, { status: 400 }); }
  if (!isRecord(body)) return NextResponse.json({ error: 'La sección no es válida.' }, { status: 422 });
  const kind = sectionKinds.includes(body.kind as (typeof sectionKinds)[number]) ? body.kind as (typeof sectionKinds)[number] : 'custom';
  const title = clean(body.title, 100);
  if (!title) return NextResponse.json({ error: 'Escribe el nombre de la sección.' }, { status: 422 });
  const [existingSections, existingSongs] = await Promise.all([
    db.select({ position: eventSections.position }).from(eventSections).where(eq(eventSections.eventId, id)).all(),
    db.select({ position: eventSongs.position }).from(eventSongs).where(eq(eventSongs.eventId, id)).all(),
  ]);
  const position = Math.max(-1, ...existingSections.map(item => item.position), ...existingSongs.map(item => item.position)) + 1;
  const created = await db.insert(eventSections).values({ eventId: id, kind, title, position }).returning({ id: eventSections.id }).get();
  const now = new Date();
  await db.insert(auditLog).values({ actorId: access.member.id, action: 'event_section.created', entityType: 'ministry_event', entityId: String(id), details: JSON.stringify({ sectionId: created.id, title }), createdAt: now }).run();
  return NextResponse.json({ id: created.id, message: 'Sección añadida.' }, { status: 201 });
}

function parseId(value: string) { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; }
function clean(value: unknown, max: number) { return typeof value === 'string' ? value.trim().replace(/[\u0000-\u001F]/g, ' ').replace(/\s+/g, ' ').slice(0, max) : ''; }
function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
