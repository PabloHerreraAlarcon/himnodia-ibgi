'use client';

import { LogIn, LogOut } from 'lucide-react';
import { roleLabel, userInitials } from '../../lib/user-profile';
import { AppLink } from './app-link';

type SidebarProfileProps = {
  signedIn: boolean;
  displayName?: string | null;
  role?: 'admin' | 'coordinator' | 'musician' | null;
  returnTo: string;
  photoUrl?: string | null;
};

export function SidebarProfile({ signedIn, displayName, role, returnTo, photoUrl }: SidebarProfileProps) {
  const name = signedIn ? displayName?.trim() || 'Integrante IBGI' : 'Visita pública';
  const subtitle = signedIn ? roleLabel(role) : 'Biblioteca congregacional';
  const nameParts = name.split(/\s+/).filter(Boolean);
  const initials = userInitials(nameParts[0] ?? '', nameParts.at(-1) ?? '');
  const avatarUrl = signedIn ? photoUrl ?? '/api/profile/avatar' : null;

  const identity = <>
    <span className={`sidebar-profile-avatar${avatarUrl?' has-photo':''}`} aria-hidden="true">
      <span>{initials}</span>
      {avatarUrl?<img src={avatarUrl} alt="" onError={event=>{event.currentTarget.hidden=true}}/>:null}
    </span>
    <span className="sidebar-profile-copy">
      <small>{signedIn?'CUENTA ACTIVA':'HIMNODIA IBGI'}</small>
      <b title={name}>{name}</b>
      <span>{subtitle}</span>
    </span>
  </>;

  return <section className="sidebar-profile" aria-label={signedIn?'Cuenta de usuario':'Acceso a Himnodia'}>
    {signedIn
      ? <AppLink className="sidebar-profile-identity" href="/perfil" aria-label={`Abrir el perfil de ${name}`}>{identity}</AppLink>
      : <div className="sidebar-profile-identity">{identity}</div>}
    {signedIn
      ? <a className="sidebar-profile-action" href={`/auth/logout?return_to=${encodeURIComponent(returnTo)}`}><LogOut size={14}/><span>Cerrar sesión</span></a>
      : <AppLink className="sidebar-profile-action" href="/login"><LogIn size={14}/><span>Iniciar sesión</span></AppLink>}
  </section>;
}
