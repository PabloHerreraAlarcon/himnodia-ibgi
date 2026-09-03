import { requireAuthUser } from '../../auth/server';
import { redirect } from 'next/navigation';
import { getAccessContext } from '../../permissions';
import HymnForm from './hymn-form';

export const dynamic = 'force-dynamic';

export default async function NewHymnPage() {
  const user = await requireAuthUser('/hymnos/nuevo');
  const access = await getAccessContext();
  if (!access.canEdit) redirect('/?acceso=sin-permiso');
  return <HymnForm userName={access.identity?.displayName ?? user.displayName}/>;
}
