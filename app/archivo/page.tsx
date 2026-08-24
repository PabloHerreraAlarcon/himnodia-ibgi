import { redirect } from 'next/navigation';
import { getAccessContext } from '../permissions';
import LifecycleManager from '../lifecycle-manager';

export const dynamic='force-dynamic';

export default async function ArchivePage(){const access=await getAccessContext();if(!access.user)redirect('/login?next=%2Farchivo');if(!access.canEdit)redirect('/?acceso=sin-permiso');return <LifecycleManager state="archived"/>;}
