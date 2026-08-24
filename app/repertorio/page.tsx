import { redirect } from 'next/navigation';
import { getAccessContext } from '../permissions';
import RepertoireCalendar from './repertoire-calendar';

export const dynamic = 'force-dynamic';

export default async function RepertoirePage({ searchParams }: { searchParams:Promise<{date?:string;published?:string}> }) {
  const access = await getAccessContext();
  if (!access.user) redirect('/login?next=%2Frepertorio');
  if (!access.canViewPrivate) redirect('/?acceso=sin-permiso');
  const query=await searchParams;
  const initialDate=/^\d{4}-\d{2}-\d{2}$/.test(query.date??'')?query.date:undefined;

  return <RepertoireCalendar
    canEdit={access.canEdit}
    displayName={access.user.displayName}
    role={access.role ?? 'musician'}
    initialDate={initialDate}
    initialNotice={query.published?'Repertorio publicado y disponible para los músicos.':''}
  />;
}
