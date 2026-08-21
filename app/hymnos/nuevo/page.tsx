import { requireChatGPTUser } from '../../chatgpt-auth';
import HymnForm from './hymn-form';

export const dynamic = 'force-dynamic';

export default async function NewHymnPage() {
  const user = await requireChatGPTUser('/hymnos/nuevo');
  return <HymnForm userName={user.displayName}/>;
}
