export type JsonRecord = Record<string, unknown>;

export async function readJsonRecord(response: Response): Promise<JsonRecord> {
  const raw = await response.text();
  if (!raw.trim()) return {};
  try {
    const value: unknown = JSON.parse(raw);
    return isJsonRecord(value) ? value : {};
  } catch {
    return {};
  }
}

export function jsonString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

export function jsonNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
