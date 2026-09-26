import { ArrowLeft } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getAccessContext } from '../permissions';
import { ResponsiveSidebar } from '../ui/responsive-sidebar';
import { AppLink as Link } from '../ui/app-link';
import { roleLabel } from '../../lib/user-profile';
import ProfileEditor from './profile-editor';
import styles from './profile.module.css';

export const dynamic = 'force-dynamic';

export default async function ProfilePage() {
  const access = await getAccessContext();
  if (!access.user) redirect('/login?return_to=%2Fperfil');
  if (!access.member || !access.role) redirect('/?acceso=sin-permiso');
  const member = access.member;

  return <main className="app-shell">
    <ResponsiveSidebar active="profile" signedIn canEdit={access.canEdit} isAdmin={access.isAdmin} displayName={access.identity?.displayName ?? `${member.firstName} ${member.lastName}`} role={access.role} returnTo="/perfil" photoUrl="/api/profile/avatar"/>
    <section className={`workspace ${styles.workspace}`}>
      <header className={styles.header}>
        <div><p className="eyebrow">MI CUENTA</p><h1>Perfil personal</h1><p>Tu identidad y acceso en Himnodia IBGI.</p></div>
        <Link className={styles.backLink} href="/">
          <ArrowLeft size={15} strokeWidth={2} />
          <span>Volver a la biblioteca</span>
        </Link>
      </header>
      <ProfileEditor profile={{
        firstName: member.firstName,
        lastName: member.lastName,
        birthDate: member.birthDate,
        email: member.email,
        musicalCode: member.musicalCode,
        roleLabel: roleLabel(access.role),
        lastAccess: formatLastAccess(member.lastLoginAt),
      }}/>
    </section>
  </main>;
}

function formatLastAccess(value: Date | null) {
  if (!value) return 'Sin ingreso registrado';
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santiago' }).format(value);
}
