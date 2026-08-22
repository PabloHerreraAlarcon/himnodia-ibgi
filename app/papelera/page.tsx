import { redirect } from 'next/navigation';
import { getAccessContext } from '../permissions';
import TrashManager from './trash-manager';

export const dynamic='force-dynamic';
export default async function TrashPage(){const access=await getAccessContext();if(!access.user)redirect('/login?next=%2Fpapelera');if(!access.canEdit)redirect('/?acceso=sin-permiso');return <TrashManager/>;}
