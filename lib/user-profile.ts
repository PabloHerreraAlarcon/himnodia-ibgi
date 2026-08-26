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
