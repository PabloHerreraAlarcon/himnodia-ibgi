export const BIBLE_GATEWAY_BASE_URL = 'https://www.biblegateway.com/passage/';
export const BIBLE_GATEWAY_VERSION = 'NBLA';

/**
 * Divide una cadena de referencias bíblicas delimitadas por punto y coma o saltos de línea.
 */
export function splitScriptures(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(/[;\n]+/)
    .map((reference) => reference.trim())
    .filter(Boolean);
}

/**
 * Construye la URL fija hacia BibleGateway con la versión NBLA (Nueva Biblia de las Américas).
 * Codifica correctamente caracteres como acentos, espacios, dos puntos, guiones y en-dash (–).
 */
export function buildBibleGatewayUrl(reference: string, version: string = BIBLE_GATEWAY_VERSION): string {
  const trimmed = reference.trim();
  return `${BIBLE_GATEWAY_BASE_URL}?search=${encodeURIComponent(trimmed)}&version=${encodeURIComponent(version)}`;
}
