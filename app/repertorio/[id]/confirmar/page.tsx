import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { getDb } from '../../../../db';
import { ministryEvents } from '../../../../db/schema';
import { parseRepertoireEventId, repertoireEventSlug } from '../../../../lib/repertoire-paths';
import { getAccessContext } from '../../../permissions';
import EventConfirmation from './event-confirmation';

export const dynamic = 'force-dynamic';

export default async function EventConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { id: rawId } = await params;
  const query = await searchParams;
  const access = await getAccessContext();
  const returnPath = `/repertorio/${rawId}/confirmar`;

  if (!access.user) redirect(`/login?next=${encodeURIComponent(returnPath)}`);
  if (!access.canEdit) redirect('/?acceso=sin-permiso');

  const id = parseRepertoireEventId(rawId);
  if (!id) redirect('/repertorio');

  const event = await getDb().select({
    id: ministryEvents.id,
    kind: ministryEvents.kind,
    title: ministryEvents.title,
    startsAt: ministryEvents.startsAt,
    endsAt: ministryEvents.endsAt,
    allDay: ministryEvents.allDay,
    status: ministryEvents.status,
  }).from(ministryEvents).where(eq(ministryEvents.id, id)).get();

  if (!event) redirect('/repertorio');

  const canonicalSlug = repertoireEventSlug(event);
  if (rawId !== canonicalSlug) {
    const view = query.view === 'songs' ? '?view=songs' : '';
    redirect(`/repertorio/${canonicalSlug}/confirmar${view}`);
  }

  if (event.kind === 'rehearsal' || !['published', 'completed'].includes(event.status)) {
    redirect(`/repertorio/${canonicalSlug}`);
  }

  return <EventConfirmation
    event={{
      ...event,
      startsAt: event.startsAt.toISOString(),
      endsAt: event.endsAt?.toISOString() ?? null,
    }}
    initialView={query.view === 'songs' ? 'songs' : 'attendance'}
  />;
}
