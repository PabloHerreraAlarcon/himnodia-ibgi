'use client';

import { useState } from 'react';
import { isJsonRecord, jsonString, readJsonRecord } from '../../lib/http-json';
import { MUSICAL_CAPABILITIES, parseMusicalCapabilities } from '../../lib/musical-members';
import { Alert, Button } from '../../lib/ui-core';

export type ManagedUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  musicalCode?: string | null;
  instruments?: string | null;
  role: 'admin' | 'coordinator' | 'musician' | 'viewer';
  status: 'active' | 'invited' | 'suspended';
  musicalStatus: 'active' | 'inactive' | 'historical';
  authLinked: boolean;
  lastLoginAt: string | null;
};

function isManagedUser(value: unknown): value is ManagedUser {
  if (!isJsonRecord(value)) return false;
  return typeof value.id === 'string'
    && typeof value.email === 'string'
    && typeof value.firstName === 'string'
    && typeof value.lastName === 'string'
    && (value.role === 'admin' || value.role === 'coordinator' || value.role === 'musician' || value.role === 'viewer')
    && (value.status === 'active' || value.status === 'invited' || value.status === 'suspended')
    && (value.musicalStatus === 'active' || value.musicalStatus === 'inactive' || value.musicalStatus === 'historical' || value.musicalStatus === undefined)
    && typeof value.authLinked === 'boolean'
    && (typeof value.lastLoginAt === 'string' || value.lastLoginAt === null);
}

export default function UserAdmin({ initialUsers, currentUserId }: { initialUsers: ManagedUser[]; currentUserId: string }) {
  const [members,setMembers]=useState(initialUsers);
  const [showInvite,setShowInvite]=useState(false);
  const [savingId,setSavingId]=useState<string|null>(null);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [profileId,setProfileId]=useState(initialUsers[0]?.id??'');
  const profileMember=members.find(member=>member.id===profileId)??null;

  const invite=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();setError('');setNotice('');const form=event.currentTarget;const data=new FormData(form);
    const payload={firstName:String(data.get('firstName')??''),lastName:String(data.get('lastName')??''),email:String(data.get('email')??''),role:String(data.get('role')??'musician')};
    const response=await fetch('/api/admin/users',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});
    const result:Record<string,unknown>=await readJsonRecord(response).catch(()=>({error:'Respuesta inesperada.'}));
    const user=isManagedUser(result.user)?result.user:null;
    if(!response.ok||!user){setError(jsonString(result.error)||'No pudimos añadir al usuario.');return;}
    setMembers(current=>[user,...current]);form.reset();setShowInvite(false);setNotice('Usuario añadido. Ya puedes enviarle su enlace de activación.');
  };

  const update=async(member:ManagedUser,patch:Partial<Pick<ManagedUser,'role'|'status'|'musicalStatus'|'musicalCode'|'instruments'>>)=>{
    const next={...member,...patch};setSavingId(member.id);setError('');setNotice('');
    const response=await fetch('/api/admin/users',{method:'PATCH',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({id:member.id,...patch})});
    const result:Record<string,unknown>=await readJsonRecord(response).catch(()=>({error:'Respuesta inesperada.'}));
    if(!response.ok){setError(jsonString(result.error)||'No pudimos actualizar los permisos.');setSavingId(null);return false;}
    setMembers(current=>current.map(item=>item.id===member.id?next:item));setSavingId(null);return true;
  };

  const saveMusicalProfile=async(event:React.FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(!profileMember)return;
    const data=new FormData(event.currentTarget);
    const instruments=MUSICAL_CAPABILITIES.filter(capability=>data.getAll('capability').includes(capability.id)).map(capability=>capability.id).join(',');
    const musicalStatus=String(data.get('musicalStatus')??'active') as ManagedUser['musicalStatus'];
    if(await update(profileMember,{musicalCode:String(data.get('musicalCode')??''),musicalStatus,instruments}))setNotice('Perfil musical actualizado.');
  };

  const sendAccountEmail=async(member:ManagedUser)=>{
    setSavingId(`recovery:${member.id}`);setError('');setNotice('');
    const activation=!member.authLinked;
    const response=activation
      ?await fetch('/auth/activate',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Accept:'application/json'},body:new URLSearchParams({email:member.email})})
      :await fetch('/api/admin/users/recovery',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({id:member.id})});
    const result:Record<string,unknown>=await readJsonRecord(response).catch(()=>({error:'Respuesta inesperada.'}));
    if(!response.ok){setError(jsonString(result.error)||'No pudimos enviar el enlace de recuperación.');setSavingId(null);return;}
    setSavingId(null);setNotice(activation?'Enlace de activación enviado.':'Enlace para recuperar la contraseña enviado.');
  };

  return <section className="admin-card" id="usuarios">
    <div className="card-title"><div><p className="eyebrow">EQUIPO</p><h2>Usuarios y permisos</h2></div><Button size="sm" variant={showInvite?'outlined':'solid'} icon={showInvite?'close':'plus'} onClick={()=>setShowInvite(value=>!value)}>{showInvite?'Cancelar':'Añadir usuario'}</Button></div>
    {showInvite&&<form className="invite-form" onSubmit={invite}><label><span>Nombre</span><input name="firstName" required maxLength={80}/></label><label><span>Apellido</span><input name="lastName" required maxLength={120}/></label><label><span>Correo</span><input name="email" type="email" required maxLength={254}/></label><label><span>Rol</span><select name="role" defaultValue="musician"><option value="musician">Equipo de alabanza</option><option value="viewer">Lector (solo lectura)</option><option value="coordinator">Coordinador</option><option value="admin">Administrador</option></select></label><Button size="sm" type="submit">Guardar invitación</Button></form>}
    {error&&<Alert className="admin-alert" tone="danger" onClose={()=>setError('')}>{error}</Alert>}
    {notice&&<Alert className="admin-alert" tone="success" onClose={()=>setNotice('')}>{notice}</Alert>}
    <div className="user-table"><div className="user-row user-head"><span>USUARIO</span><span>ROL</span><span>ESTADO</span><span>ÚLTIMO ACCESO</span><span>CUENTA</span></div>{members.map(member=><div className="user-row" key={member.id}><span className="user-name"><i>{`${member.firstName[0]??''}${member.lastName[0]??''}`}</i><span><b>{member.firstName} {member.lastName}</b><small>{member.email}</small></span></span><span><select className="role-pill" value={member.role} disabled={savingId===member.id||member.id===currentUserId} onChange={event=>update(member,{role:event.target.value as ManagedUser['role']})}><option value="musician">Equipo de alabanza</option><option value="viewer">Lector</option><option value="coordinator">Coordinador</option><option value="admin">Administrador</option></select></span><span><select className="status-select" value={member.status} disabled={savingId===member.id||member.id===currentUserId} onChange={event=>update(member,{status:event.target.value as ManagedUser['status']})}><option value="active">Activo</option><option value="invited">Invitado</option><option value="suspended">Suspendido</option></select></span><span>{member.lastLoginAt?new Intl.DateTimeFormat('es-CL',{dateStyle:'medium'}).format(new Date(member.lastLoginAt)):'Sin ingreso'}</span><span><Button size="sm" variant="outlined" className="recovery-button" disabled={savingId!==null||member.status==='suspended'} loading={savingId===`recovery:${member.id}`} onClick={()=>sendAccountEmail(member)}>{savingId===`recovery:${member.id}`?'Enviando…':member.authLinked?'Recuperar contraseña':'Enviar activación'}</Button></span></div>)}</div>
    <section className="musical-profile-editor" aria-labelledby="musical-profile-title">
      <div><p className="eyebrow">DESIGNACIONES</p><h3 id="musical-profile-title">Perfil musical</h3><p>Define la nomenclatura, estado ministerial y capacidades que habilitan a cada integrante en el constructor.</p></div>
      <label><span>Integrante</span><select value={profileId} onChange={event=>setProfileId(event.target.value)}>{members.map(member=><option key={member.id} value={member.id}>{member.firstName} {member.lastName}{member.musicalStatus === 'historical' ? ' (Histórico)' : member.musicalStatus === 'inactive' ? ' (Inactivo)' : ''}</option>)}</select></label>
      {profileMember&&<form key={`${profileMember.id}:${profileMember.musicalCode}:${profileMember.musicalStatus}:${profileMember.instruments}`} onSubmit={saveMusicalProfile}>
        <label><span>Nomenclatura musical</span><input name="musicalCode" defaultValue={profileMember.musicalCode??''} maxLength={12} placeholder="Ej. PH"/></label>
        <label><span>Participación ministerial</span><select name="musicalStatus" defaultValue={profileMember.musicalStatus ?? 'active'}><option value="active">Activo (participa en nuevos cultos)</option><option value="inactive">Inactivo (en receso temporal)</option><option value="historical">Histórico (retirado, conserva historial)</option></select></label>
        <fieldset><legend>Capacidades musicales</legend><div className="musical-capability-grid">{MUSICAL_CAPABILITIES.map(capability=><label key={capability.id}><input type="checkbox" name="capability" value={capability.id} defaultChecked={parseMusicalCapabilities(profileMember.instruments).includes(capability.id)}/><span>{capability.name}</span></label>)}</div></fieldset>
        <Button size="sm" type="submit" loading={savingId===profileMember.id}>{savingId===profileMember.id?'Guardando…':'Guardar perfil musical'}</Button>
      </form>}
    </section>
    <p className="permission-help">Los visitantes públicos no requieren una cuenta. Los usuarios añadidos aquí obtienen acceso privado al iniciar sesión con el mismo correo.</p>
  </section>;
}
