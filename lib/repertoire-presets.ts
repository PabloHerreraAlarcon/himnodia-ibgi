export const MAX_GLOBAL_SECTION_PRESETS = 5;
export const MAX_PRESET_SECTIONS = 20;

export const repertoireSectionKinds = [
  'welcome',
  'prayer',
  'locution',
  'scripture',
  'sermon',
  'offering',
  'closing',
  'session',
  'custom',
] as const;

export type RepertoireSectionKind = (typeof repertoireSectionKinds)[number];
export type RepertoirePresetSection = { kind: RepertoireSectionKind; title: string; position: number };
export type RepertoireSectionPreset = { id: number; slot: number; name: string; sections: RepertoirePresetSection[] };

const sectionKinds = new Set<string>(repertoireSectionKinds);

export function cleanPresetName(value: unknown) {
  return cleanText(value, 60);
}

export function normalizePresetName(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').trim();
}

export function parsePresetSections(value: unknown): RepertoirePresetSection[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_PRESET_SECTIONS) return null;
  const sections: RepertoirePresetSection[] = [];
  for (let position = 0; position < value.length; position += 1) {
    const item = value[position];
    if (!isRecord(item)) return null;
    const kind = typeof item.kind === 'string' && sectionKinds.has(item.kind) ? item.kind as RepertoireSectionKind : null;
    const title = cleanText(item.title, 100);
    if (!kind || !title) return null;
    sections.push({ kind, title, position });
  }
  return sections;
}

function cleanText(value: unknown, max: number) {
  return typeof value === 'string'
    ? value.trim().replace(/[\u0000-\u001F]/g, ' ').replace(/\s+/g, ' ').slice(0, max)
    : '';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
