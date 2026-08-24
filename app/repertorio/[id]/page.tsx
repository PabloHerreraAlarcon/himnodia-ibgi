import { redirect } from 'next/navigation';
import { getAccessContext } from '../../permissions';
import EventPlanner from './event-planner';

export const dynamic = 'force-dynamic';

export default async function EventPlannerPage({ params }: { params: Promise<{ id: string }> }) {
  const access = await getAccessContext();
  if (!access.user) redirect(`/login?next=${encodeURIComponent(`/repertorio/${(await params).id}`)}`);
  if (!access.canViewPrivate) redirect('/?acceso=sin-permiso');
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) redirect('/repertorio');
  return <EventPlanner eventId={id} canEdit={access.canEdit}/>;
}
