export const timeSignatureOptions = [
  '2/2',
  '2/4',
  '3/4',
  '4/4',
  '4/4 lento',
  '5/4',
  '6/8',
  '7/8',
  '9/8',
  '12/8',
] as const;

export type TimeSignature = (typeof timeSignatureOptions)[number];

export const timeSignatureValues = new Set<string>(timeSignatureOptions);

export const MAX_TIME_SIGNATURE_LENGTH = 16;

/**
 * Normaliza y valida una entrada de compás.
 * Devuelve:
 * - `''` cuando el valor es nulo, indefinido o vacío.
 * - El compás válido canonical cuando coincide con `timeSignatureOptions`.
 * - `null` cuando el valor no es válido.
 */
export function normalizeTimeSignature(value: unknown): string | null {
  if (value === null || value === undefined) return '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return '';
  return timeSignatureValues.has(trimmed) ? trimmed : null;
}

export function isValidTimeSignature(value: unknown): boolean {
  return normalizeTimeSignature(value) !== null;
}
