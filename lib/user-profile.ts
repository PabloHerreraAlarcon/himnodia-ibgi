export const PROFILE_IMAGE_MAX_SOURCE_BYTES = 5 * 1024 * 1024;
export const PROFILE_IMAGE_MAX_OUTPUT_BYTES = 450 * 1024;
export const PROFILE_IMAGE_MAX_EDGE = 512;
export const PROFILE_IMAGE_QUALITY = 0.82;

export type AuthenticatedUserIdentity = {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  role: 'admin' | 'coordinator' | 'musician' | 'viewer' | null;
  avatarUrl: string;
  initials: string;
};

export function userDisplayName(firstName: string, lastName: string) {
  return [firstName.trim(), lastName.trim()].filter(Boolean).join(' ') || 'Integrante IBGI';
}

/**
 * Obtiene las iniciales canónicas de un usuario o integrante.
 * Soporta firstName y lastName separados, o un único nombre completo / cadena identificadora.
 *
 * Reglas:
 * - Si existen nombre y apellido: primera letra de firstName + primera letra de lastName (ej. 'David', 'Navarro' -> 'DN').
 * - Si solo existe nombre (o una sola palabra): primera letra (ej. 'David' -> 'D', nunca 'DD').
 * - Si es nombre completo en un solo string: primera letra de la primera palabra + primera letra de la última (ej. 'David Navarro' -> 'DN').
 * - Si es correo: primera letra del usuario antes de @ (ej. 'equipodealabanza.ibgi@gmail.com' -> 'E', nunca 'EE').
 * - Normaliza mayúsculas en español de Chile, espacios múltiples y acentos.
 * - Fallback: 'IB'.
 */
export function getUserInitials(firstNameOrFullName: string, lastName?: string): string {
  const cleanFirst = (firstNameOrFullName ?? '').trim().replace(/\s+/g, ' ');
  const cleanLast = (lastName ?? '').trim().replace(/\s+/g, ' ');

  if (cleanFirst && cleanLast) {
    const f = cleanFirst[0]?.toLocaleUpperCase('es-CL') ?? '';
    const l = cleanLast[0]?.toLocaleUpperCase('es-CL') ?? '';
    return `${f}${l}` || 'IB';
  }

  const single = cleanFirst || cleanLast;
  if (!single) return 'IB';

  if (single.includes('@')) {
    const localPart = single.split('@')[0]?.trim() ?? '';
    const char = localPart[0]?.toLocaleUpperCase('es-CL');
    return char || 'IB';
  }

  const parts = single.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const f = parts[0][0]?.toLocaleUpperCase('es-CL') ?? '';
    const l = parts[parts.length - 1][0]?.toLocaleUpperCase('es-CL') ?? '';
    return `${f}${l}` || 'IB';
  }

  const char = parts[0]?.[0]?.toLocaleUpperCase('es-CL');
  return char || 'IB';
}

export const userInitials = getUserInitials;

export function buildAuthenticatedUserIdentity(params: {
  id?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  email?: string | null;
  role?: 'admin' | 'coordinator' | 'musician' | 'viewer' | null;
  photoUrl?: string | null;
}): AuthenticatedUserIdentity {
  const firstName = params.firstName?.trim() || '';
  const lastName = params.lastName?.trim() || '';
  const hasFirstOrLast = Boolean(firstName || lastName);
  const canonicalDisplayName = hasFirstOrLast
    ? userDisplayName(firstName, lastName)
    : params.displayName?.trim() || params.email?.split('@')[0] || 'Integrante IBGI';
  const initials = hasFirstOrLast
    ? getUserInitials(firstName, lastName)
    : getUserInitials(canonicalDisplayName);

  return {
    id: params.id || '',
    firstName,
    lastName,
    displayName: canonicalDisplayName,
    email: params.email || '',
    role: params.role || null,
    avatarUrl: params.photoUrl || '/api/profile/avatar',
    initials,
  };
}

export function roleLabel(role: 'admin' | 'coordinator' | 'musician' | 'viewer' | null | undefined) {
  if (role === 'admin') return 'Administrador';
  if (role === 'coordinator') return 'Coordinador';
  if (role === 'musician') return 'Equipo de alabanza';
  if (role === 'viewer') return 'Lector';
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
