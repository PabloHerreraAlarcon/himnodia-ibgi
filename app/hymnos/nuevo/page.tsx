import { requireChatGPTUser } from '../../chatgpt-auth';
import { redirect } from 'next/navigation';
import { getAccessContext } from '../../permissions';
import HymnForm from './hymn-form';

export const dynamic = 'force-dynamic';

export default async function NewHymnPage() {
  const user = await requireChatGPTUser('/hymnos/nuevo');
  const access = await getAccessContext();
  if (!access.canEdit) redirect('/?acceso=sin-permiso');
  return <HymnForm userName={user.displayName}/>;
}
