import { redirect } from 'next/navigation';
import { getAccessContext } from '../../../permissions';
import EventPlanner from '../event-planner';

export const dynamic='force-dynamic';

export default async function RepertoireViewPage({params}:{params:Promise<{id:string}>}) {
  const access=await getAccessContext();
  const {id:rawId}=await params;
  if (!access.user) redirect(`/login?next=${encodeURIComponent(`/repertorio/${rawId}/ver`)}`);
  if (!access.canViewPrivate) redirect('/?acceso=sin-permiso');
  const id=Number(rawId);
  if (!Number.isInteger(id)||id<=0) redirect('/repertorio');
  return <EventPlanner eventId={id} canEdit={false} viewMode/>;
}
