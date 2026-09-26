'use client';

import { LogIn, LogOut } from 'lucide-react';
import { getUserInitials, roleLabel } from '../../lib/user-profile';
import { AppLink } from './app-link';

type SidebarProfileProps = {
  signedIn: boolean;
  displayName?: string | null;
  role?: 'admin' | 'coordinator' | 'musician' | 'viewer' | null;
  returnTo: string;
  photoUrl?: string | null;
};

export function SidebarProfile({ signedIn, displayName, role, returnTo, photoUrl }: SidebarProfileProps) {
  const name = signedIn ? displayName?.trim() || 'Integrante IBGI' : 'Visita pública';
  const subtitle = signedIn ? roleLabel(role) : 'Biblioteca congregacional';
  const initials = getUserInitials(name);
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
      ? <form method="post" action={`/auth/logout?return_to=${encodeURIComponent(returnTo)}`}><button type="submit" className="sidebar-profile-action"><LogOut size={14}/><span>Cerrar sesión</span></button></form>
      : <AppLink className="sidebar-profile-action" href="/login"><LogIn size={14}/><span>Iniciar sesión</span></AppLink>}
  </section>;
}
