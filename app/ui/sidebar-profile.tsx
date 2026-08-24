'use client';

import { LogIn, LogOut } from 'lucide-react';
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
  const initials = name.split(/\s+/).filter(Boolean).slice(0,2).map(part=>part[0]?.toUpperCase()).join('') || 'IB';

  return <section className="sidebar-profile" aria-label={signedIn?'Cuenta de usuario':'Acceso a Himnodia'}>
    <div className="sidebar-profile-identity">
      <span className={`sidebar-profile-avatar${photoUrl?' has-photo':''}`} aria-hidden="true">
        {photoUrl?<img src={photoUrl} alt=""/>:initials}
      </span>
      <span className="sidebar-profile-copy">
        <small>{signedIn?'CUENTA ACTIVA':'HIMNODIA IBGI'}</small>
        <b title={name}>{name}</b>
        <span>{subtitle}</span>
      </span>
    </div>
    {signedIn
      ? <a className="sidebar-profile-action" href={`/auth/logout?return_to=${encodeURIComponent(returnTo)}`}><LogOut size={14}/><span>Cerrar sesión</span></a>
      : <AppLink className="sidebar-profile-action" href="/login"><LogIn size={14}/><span>Iniciar sesión</span></AppLink>}
  </section>;
}

function roleLabel(role: SidebarProfileProps['role']) {
  if(role==='admin')return 'Administrador';
  if(role==='coordinator')return 'Coordinador';
  if(role==='musician')return 'Equipo de alabanza';
  return 'Integrante';
}
