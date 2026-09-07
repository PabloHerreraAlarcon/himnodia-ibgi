export const EVENT_TIME_ZONE = 'America/Santiago';

export function preservesEventDates(original: { startsAt: Date; endsAt: Date | null }, next: { startsAt: Date; endsAt: Date | null }) {
  const day = (date: Date) => eventLocalDateTime(date.toISOString()).slice(0, 10);
  return day(original.startsAt) === day(next.startsAt)
    && (!next.endsAt || day(original.endsAt ?? original.startsAt) === day(next.endsAt));
}

export function eventLocalDateTime(value: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: EVENT_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(value));
  const get = (type: string) => parts.find(p => p.type === type)!.value;
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

// Resolve the church's wall clock, not the browser's time zone. Reject DST gaps
// and ambiguous repeated times instead of silently moving the activity.
export function eventLocalToISO(value: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const nominal = Date.parse(`${value}:00Z`);
  if (!Number.isFinite(nominal)) return null;
  const matches: string[] = [];
  for (let offset = -14 * 60; offset <= 14 * 60; offset += 15) {
    const candidate = new Date(nominal + offset * 60000).toISOString();
    if (eventLocalDateTime(candidate) === value) matches.push(candidate);
  }
  return matches.length === 1 ? matches[0] : null;
}

export function validateEventDetails(body: Record<string, unknown>) {
  if (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 120) return { error: 'Escribe un nombre de hasta 120 caracteres.' } as const;
  if (typeof body.location !== 'string' || body.location.trim().length > 160) return { error: 'El lugar admite hasta 160 caracteres.' } as const;
  const date = (value: unknown) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value) || !Number.isFinite(Date.parse(value))) return null;
    const parsed = new Date(value);
    return parsed.toISOString() === (value.includes('.') ? value : value.replace('Z','.000Z')) ? parsed : null;
  };
  const startsAt = date(body.startsAt), endsAt = body.endsAt === null ? null : date(body.endsAt);
  if (!startsAt || (body.endsAt !== null && !endsAt)) return { error: 'Selecciona una fecha y horario válidos.' } as const;
  if (endsAt && endsAt <= startsAt) return { error: 'El término debe ser posterior al inicio.' } as const;
  if (typeof body.allDay !== 'boolean') return { error: 'Revisa la opción de jornada completa.' } as const;
  return { value: { title: body.title.trim(), location: body.location.trim() || null, startsAt, endsAt, allDay: body.allDay } } as const;
}
