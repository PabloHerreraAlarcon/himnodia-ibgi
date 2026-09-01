export const PROFILE_IMAGE_MAX_SOURCE_BYTES = 5 * 1024 * 1024;
export const PROFILE_IMAGE_MAX_OUTPUT_BYTES = 450 * 1024;
export const PROFILE_IMAGE_MAX_EDGE = 512;
export const PROFILE_IMAGE_QUALITY = 0.82;

export function userDisplayName(firstName: string, lastName: string) {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || 'Integrante IBGI';
}

export function userInitials(firstName: string, lastName: string) {
  const initials = [firstName, lastName]
    .map(value => value.trim()[0]?.toLocaleUpperCase('es-CL'))
    .filter(Boolean)
    .join('');
  return initials || 'IB';
}

export function roleLabel(role: 'admin' | 'coordinator' | 'musician' | null | undefined) {
  if (role === 'admin') return 'Administrador';
  if (role === 'coordinator') return 'Coordinador';
  if (role === 'musician') return 'Equipo de alabanza';
  return 'Integrante';
}

export function normalizeBirthDate(value: unknown, today = currentDateParts()): string | null | undefined {
  if (value === '' || value === null || value === undefined) return null;
  if (typeof value !== 'string') return undefined;
  const parsed = parseIsoDate(value);
  if (!parsed) return undefined;
  const age = ageFromParts(parsed, today);
  return age >= 0 && age <= 120 ? value : undefined;
}

export function ageFromBirthDate(value: string | null | undefined, today = currentDateParts()) {
  const parsed = value ? parseIsoDate(value) : null;
  if (!parsed) return null;
  const age = ageFromParts(parsed, today);
  return age >= 0 && age <= 120 ? age : null;
}

export function formatBirthDate(value: string | null | undefined) {
  const parsed = value ? parseIsoDate(value) : null;
  if (!parsed) return 'No informada';
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)));
}

export function profileImageKey(userId: string) {
  const safeId = userId.replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 180);
  return `profiles/${safeId}/avatar.webp`;
}

export function hasWebpSignature(bytes: Uint8Array) {
  return bytes.length >= 12
    && ascii(bytes, 0, 4) === 'RIFF'
    && ascii(bytes, 8, 12) === 'WEBP';
}

function ascii(bytes: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...bytes.slice(start, end));
}

type DateParts = { year: number; month: number; day: number };

function parseIsoDate(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return date.getUTCFullYear() === parts.year && date.getUTCMonth() === parts.month - 1 && date.getUTCDate() === parts.day ? parts : null;
}

function ageFromParts(birth: DateParts, today: DateParts) {
  let age = today.year - birth.year;
  if (today.month < birth.month || (today.month === birth.month && today.day < birth.day)) age -= 1;
  return age;
}

function currentDateParts(): DateParts {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'America/Santiago', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(part => part.type === type)?.value);
  return { year: value('year'), month: value('month'), day: value('day') };
}
