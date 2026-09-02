const DATE_SLUG_WITH_ID = /^(\d{4}-\d{2}-\d{2})-(\d+)$/;
const NUMERIC_ID = /^\d+$/;

export type RepertoirePathEvent = { id: number; startsAt: string | Date };

export function repertoireEventSlug(event: RepertoirePathEvent) {
  return `${repertoireEventDateKey(event.startsAt)}-${event.id}`;
}

export function repertoireEventPath(event: RepertoirePathEvent, viewMode = false) {
  return `/repertorio/${repertoireEventSlug(event)}${viewMode ? '/ver' : ''}`;
}

export function parseRepertoireEventId(value: string) {
  const match = DATE_SLUG_WITH_ID.exec(value);
  const candidate = match?.[2] ?? (NUMERIC_ID.test(value) ? value : '');
  const id = Number(candidate);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const SANTIAGO_DATE_KEY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Santiago',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function repertoireEventDateKey(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error('Fecha de actividad no válida.');
  const parts = SANTIAGO_DATE_KEY_FORMATTER.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function repertoireEventMonthKey(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error('Fecha de actividad no válida.');
  const parts = SANTIAGO_DATE_KEY_FORMATTER.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}`;
}
