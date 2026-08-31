import { redirect } from 'next/navigation';
import { eq } from 'drizzle-orm';
import { getDb } from '../../../../db';
import { ministryEvents } from '../../../../db/schema';
import { parseRepertoireEventId, repertoireEventSlug } from '../../../../lib/repertoire-paths';
import { getAccessContext } from '../../../permissions';
import EventPlanner from '../event-planner';

export const dynamic='force-dynamic';

export default async function RepertoireViewPage({params}:{params:Promise<{id:string}>}) {
  const access=await getAccessContext();
  const {id:rawId}=await params;
  if (!access.user) redirect(`/login?next=${encodeURIComponent(`/repertorio/${rawId}/ver`)}`);
  if (!access.canViewPrivate) redirect('/?acceso=sin-permiso');
  const id=parseRepertoireEventId(rawId);
  if (!id) redirect('/repertorio');
  const event=await getDb().select({id:ministryEvents.id,startsAt:ministryEvents.startsAt})
    .from(ministryEvents).where(eq(ministryEvents.id,id)).get();
  if (!event) redirect('/repertorio');
  const canonicalSlug=repertoireEventSlug(event);
  if (rawId!==canonicalSlug) redirect(`/repertorio/${canonicalSlug}/ver`);
  return <EventPlanner eventId={id} canEdit={false} viewMode/>;
}
