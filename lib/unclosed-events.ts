export type UnclosedEventItem = {
  id: number;
  slug: string;
  title: string;
  kind: string;
  status: 'published' | 'draft';
  startsAt: string;
  songCount: number;
};

export function formatUnclosedEventDate(isoString: string): string {
  const date = new Date(isoString);
  const formatted = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function unclosedEventDestination(event: { slug: string; status: 'published' | 'draft' }): string {
  return event.status === 'published' ? `/repertorio/${event.slug}/confirmar` : `/repertorio/${event.slug}`;
}
