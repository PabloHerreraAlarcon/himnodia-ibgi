import { redirect } from 'next/navigation';
import { getAccessContext } from '../permissions';
import LifecycleManager from '../lifecycle-manager';
import { ResponsiveSidebar } from '../ui/responsive-sidebar';

export const dynamic='force-dynamic';

export default async function DraftsPage(){const access=await getAccessContext();if(!access.user)redirect('/login?next=%2Fborradores');if(!access.canEdit)redirect('/?acceso=sin-permiso');return <main className="app-shell"><ResponsiveSidebar active="editorial" signedIn canEdit isAdmin={access.isAdmin} displayName={access.user.displayName} role={access.role} returnTo="/borradores" photoUrl="/api/profile/avatar"/><section className="workspace"><LifecycleManager state="draft"/></section></main>;}
