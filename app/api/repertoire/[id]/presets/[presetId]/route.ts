import { asc, eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../../db';
import { ensureCatalogSchema } from '../../../../../../db/ensure-schema';
import { auditLog, eventSectionPresetItems, eventSectionPresets, eventSections, eventSongs, ministryEvents } from '../../../../../../db/schema';
import { sameOrigin } from '../../../../../auth/server';
import { getAccessContext } from '../../../../../permissions';

export async function POST(request: NextRequest, context: { params: Promise<{ id: string; presetId: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const params = await context.params;
  const eventId = parseId(params.id);
  const presetId = parseId(params.presetId);
  if (!eventId || !presetId) return NextResponse.json({ error: 'Actividad o preset no válido.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite aplicar presets.' }, { status: 403 });
  const db = getDb();
  const [event, preset, items, sections, songs] = await Promise.all([
    db.select().from(ministryEvents).where(eq(ministryEvents.id, eventId)).get(),
    db.select().from(eventSectionPresets).where(eq(eventSectionPresets.id, presetId)).get(),
    db.select().from(eventSectionPresetItems).where(eq(eventSectionPresetItems.presetId, presetId)).orderBy(asc(eventSectionPresetItems.position)).all(),
    db.select({ id: eventSections.id }).from(eventSections).where(eq(eventSections.eventId, eventId)).all(),
    db.select({ id: eventSongs.id }).from(eventSongs).where(eq(eventSongs.eventId, eventId)).all(),
  ]);
  if (!event) return NextResponse.json({ error: 'La actividad no existe.' }, { status: 404 });
  if (event.kind === 'rehearsal') return NextResponse.json({ error: 'Los ensayos no utilizan secciones de culto.' }, { status: 409 });
  if (!preset || !items.length) return NextResponse.json({ error: 'El preset ya no está disponible.' }, { status: 404 });
  if (sections.length || songs.length) {
    return NextResponse.json({ error: 'Para proteger el programa actual, los presets solo se aplican cuando está completamente vacío.' }, { status: 409 });
  }
  const statements = [
    ...items.map(item => db.insert(eventSections).values({
      eventId,
      kind: item.kind,
      title: item.title,
      position: item.position,
    })),
    db.insert(auditLog).values({
      actorId: access.member.id,
      action: 'event_section_preset.applied',
      entityType: 'ministry_event',
      entityId: String(eventId),
      details: JSON.stringify({ name: preset.name, eventTitle: event.title, sections: items.length }),
      createdAt: new Date(),
    }),
  ];
  await db.batch(statements as [typeof statements[number], ...Array<typeof statements[number]>]);
  return NextResponse.json({ message: `Preset “${preset.name}” aplicado.` });
}

function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
