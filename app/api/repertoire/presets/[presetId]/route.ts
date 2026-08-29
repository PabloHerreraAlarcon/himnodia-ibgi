import { eq } from 'drizzle-orm';
import { type NextRequest, NextResponse } from 'next/server';
import { getDb } from '../../../../../db';
import { ensureCatalogSchema } from '../../../../../db/ensure-schema';
import { auditLog, eventSectionPresets } from '../../../../../db/schema';
import { sameOrigin } from '../../../../auth/server';
import { getAccessContext } from '../../../../permissions';

export async function DELETE(request: NextRequest, context: { params: Promise<{ presetId: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Origen no permitido.' }, { status: 403 });
  const presetId = parseId((await context.params).presetId);
  if (!presetId) return NextResponse.json({ error: 'Preset no válido.' }, { status: 404 });
  await ensureCatalogSchema();
  const access = await getAccessContext({ request });
  if (!access.user) return NextResponse.json({ error: 'Debes iniciar sesión.' }, { status: 401 });
  if (!access.canEdit || !access.member) return NextResponse.json({ error: 'Tu rol no permite eliminar presets.' }, { status: 403 });
  const db = getDb();
  const preset = await db.select().from(eventSectionPresets).where(eq(eventSectionPresets.id, presetId)).get();
  if (!preset) return NextResponse.json({ error: 'El preset ya no existe.' }, { status: 404 });
  await db.batch([
    db.delete(eventSectionPresets).where(eq(eventSectionPresets.id, presetId)),
    db.insert(auditLog).values({
      actorId: access.member.id,
      action: 'event_section_preset.removed',
      entityType: 'event_section_preset',
      entityId: String(presetId),
      details: JSON.stringify({ name: preset.name }),
      createdAt: new Date(),
    }),
  ]);
  return NextResponse.json({ message: 'Preset eliminado.' });
}

function parseId(value: string) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
