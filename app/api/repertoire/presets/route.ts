import { asc, eq, inArray } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../db';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { auditLog, eventSectionPresetItems, eventSectionPresets } from '../../../../db/schema';
import {
  cleanPresetName,
  MAX_GLOBAL_SECTION_PRESETS,
  normalizePresetName,
  parsePresetSections,
} from '../../../../lib/repertoire-presets';
import { sameOrigin } from '../../../auth/server';
import { getAccessContext } from '../../../permissions';

export async function GET(request: NextRequest) {
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canViewPrivate) return NextResponse.json({ error: 'Tu cuenta no tiene acceso a los presets.' }, { status: 403 });
  const db = getDb();
  const presets = await db.select().from(eventSectionPresets).orderBy(asc(eventSectionPresets.slot)).all();
  const items = presets.length
    ? await db.select().from(eventSectionPresetItems)
      .where(inArray(eventSectionPresetItems.presetId, presets.map(preset => preset.id)))
      .orderBy(asc(eventSectionPresetItems.presetId), asc(eventSectionPresetItems.position)).all()
    : [];
  const sectionsByPreset = new Map<number, typeof items>();
  for (const item of items) {
    const existing = sectionsByPreset.get(item.presetId);
    if (existing) existing.push(item); else sectionsByPreset.set(item.presetId, [item]);
  }
  return NextResponse.json({
    presets: presets.map(preset => ({
      id: preset.id,
      slot: preset.slot,
      name: preset.name,
      sections: (sectionsByPreset.get(preset.id) ?? []).map(item => ({
        kind: item.kind,
        title: item.title,
        position: item.position,
      })),
    })),
    limit: MAX_GLOBAL_SECTION_PRESETS,
    canManage: access.canEdit,
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite guardar presets.' }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'No pudimos leer el preset.' }, { status: 400 }); }
  if (!isRecord(body)) return NextResponse.json({ error: 'El preset no es válido.' }, { status: 422 });
  const name = cleanPresetName(body.name);
  const sections = parsePresetSections(body.sections);
  if (!name) return NextResponse.json({ error: 'Escribe un nombre para el preset.' }, { status: 422 });
  if (!sections) return NextResponse.json({ error: 'El preset debe contener entre 1 y 20 secciones válidas.' }, { status: 422 });

  const db = getDb();
  const existing = await db.select({ id: eventSectionPresets.id, slot: eventSectionPresets.slot, name: eventSectionPresets.name })
    .from(eventSectionPresets).orderBy(asc(eventSectionPresets.slot)).all();
  if (existing.some(preset => normalizePresetName(preset.name) === normalizePresetName(name))) {
    return NextResponse.json({ error: 'Ya existe un preset con ese nombre.' }, { status: 409 });
  }
  if (existing.length >= MAX_GLOBAL_SECTION_PRESETS) {
    return NextResponse.json({ error: 'Himnodia ya tiene cinco presets. Elimina uno antes de guardar otro.' }, { status: 409 });
  }
  const usedSlots = new Set(existing.map(preset => preset.slot));
  const slot = Array.from({ length: MAX_GLOBAL_SECTION_PRESETS }, (_, index) => index + 1).find(value => !usedSlots.has(value));
  if (!slot) return NextResponse.json({ error: 'No hay espacios disponibles para otro preset.' }, { status: 409 });

  let created: { id: number } | undefined;
  try {
    created = await db.insert(eventSectionPresets).values({
      slot,
      name,
      createdBy: access.member.id,
      createdAt: new Date(),
    }).returning({ id: eventSectionPresets.id }).get();
    const statements = [
      ...sections.map(section => db.insert(eventSectionPresetItems).values({ presetId: created!.id, ...section })),
      db.insert(auditLog).values({
        actorId: access.member.id,
        action: 'event_section_preset.created',
        entityType: 'event_section_preset',
        entityId: String(created.id),
        details: JSON.stringify({ name, sections: sections.length }),
        createdAt: new Date(),
      }),
    ];
    await db.batch(statements as [typeof statements[number], ...Array<typeof statements[number]>]);
  } catch (error) {
    if (created) await db.delete(eventSectionPresets).where(eq(eventSectionPresets.id, created.id)).run().catch(() => undefined);
    console.error('Failed to create event section preset', error);
    return NextResponse.json({ error: 'No pudimos guardar el preset. Revisa si otro usuario ocupó el último espacio.' }, { status: 409 });
  }
  return NextResponse.json({ id: created.id, slot, message: 'Preset guardado para todo el equipo.' }, { status: 201 });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
