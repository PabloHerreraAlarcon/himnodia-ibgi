'use client';

import { LogIn, LogOut } from 'lucide-react';
import { Avatar, Tooltip } from '../../lib/ui-core';
import { roleLabel } from '../../lib/user-profile';
import { AppLink } from './app-link';

type SidebarProfileProps = {
  signedIn: boolean;
  collapsed?: boolean;
  displayName?: string | null;
  role?: 'admin' | 'coordinator' | 'musician' | 'viewer' | null;
  returnTo: string;
  photoUrl?: string | null;
};

export function SidebarProfile({ signedIn, collapsed = false, displayName, role, returnTo, photoUrl }: SidebarProfileProps) {
  const name = signedIn ? displayName?.trim() || 'Integrante IBGI' : 'Visita pública';
  const subtitle = signedIn ? roleLabel(role) : 'Biblioteca congregacional';
  const avatarUrl = signedIn ? photoUrl ?? '/api/profile/avatar' : undefined;

  const identity = <>
    <Avatar name={name} src={avatarUrl} size="sm" />
    <span className="sidebar-profile-copy">
      <b title={name}>{name}</b>
      <span>{subtitle}</span>
    </span>
  </>;

  return <section className="sidebar-profile" aria-label={signedIn?'Cuenta de usuario':'Acceso a Himnodia'}>
    {signedIn
      ? <Tooltip content={name} side="right" describes={false} disabled={!collapsed}><AppLink className="sidebar-profile-identity" href="/perfil" aria-label={`Abrir el perfil de ${name}`}>{identity}</AppLink></Tooltip>
      : <div className="sidebar-profile-identity">{identity}</div>}
    {signedIn
      ? <form method="post" action={`/auth/logout?return_to=${encodeURIComponent(returnTo)}`}><Tooltip content="Cerrar sesión" side="right" describes={false}><button type="submit" className="sidebar-profile-action" aria-label="Cerrar sesión"><LogOut size={16}/></button></Tooltip></form>
      : <Tooltip content="Iniciar sesión" side="right" describes={false}><AppLink className="sidebar-profile-action" href="/login" aria-label="Iniciar sesión"><LogIn size={16}/></AppLink></Tooltip>}
  </section>;
}
