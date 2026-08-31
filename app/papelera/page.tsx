import { redirect } from 'next/navigation';
import { getAccessContext } from '../permissions';
import TrashManager from './trash-manager';
import { ResponsiveSidebar } from '../ui/responsive-sidebar';

export const dynamic='force-dynamic';
export default async function TrashPage(){const access=await getAccessContext();if(!access.user)redirect('/login?next=%2Fpapelera');if(!access.canEdit)redirect('/?acceso=sin-permiso');return <main className="app-shell"><ResponsiveSidebar active="editorial" signedIn canEdit isAdmin={access.isAdmin} displayName={access.user.displayName} role={access.role} returnTo="/papelera" photoUrl="/api/profile/avatar"/><section className="workspace"><TrashManager/></section></main>;}
