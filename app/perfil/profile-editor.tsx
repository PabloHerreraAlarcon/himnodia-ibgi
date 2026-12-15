'use client';

import { KeyRound, UserRound } from 'lucide-react';
import { useRef, useState } from 'react';
import { jsonString, readJsonRecord } from '../../lib/http-json';
import { optimizeProfileImage } from '../../lib/profile-image-client';
import { Alert, Badge, Button } from '../../lib/ui-core';
import { ageFromBirthDate, formatBirthDate, userDisplayName, userInitials } from '../../lib/user-profile';
import styles from './profile.module.css';

type ProfileEditorProps = {
  profile: {
    firstName: string;
    lastName: string;
    birthDate: string | null;
    email: string;
    musicalCode: string | null;
    roleLabel: string;
    lastAccess: string;
  };
};

export default function ProfileEditor({ profile }: ProfileEditorProps) {
  const [tab, setTab] = useState<'personal' | 'security'>('personal');
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [birthDate, setBirthDate] = useState(profile.birthDate ?? '');
  const [avatarVersion, setAvatarVersion] = useState(0);
  const [avatarMissing, setAvatarMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const displayName = userDisplayName(firstName, lastName);
  const initials = userInitials(firstName, lastName);
  const calculatedAge = ageFromBirthDate(birthDate);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ firstName, lastName, birthDate }),
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar tu perfil.');
      setNotice('Tus datos personales quedaron actualizados.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos guardar tu perfil.');
    } finally {
      setBusy(false);
    }
  };

  const changePhoto = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true); setError(''); setNotice('Preparando la foto en WebP…');
    try {
      const optimized = await optimizeProfileImage(file);
      const response = await fetch('/api/profile/avatar', {
        method: 'PUT',
        headers: { 'Content-Type': 'image/webp', Accept: 'application/json' },
        body: optimized,
      });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos guardar la foto.');
      setAvatarMissing(false);
      setAvatarVersion(value => value + 1);
      setNotice(`Foto actualizada y optimizada (${Math.max(1, Math.round(optimized.size / 1024))} KB).`);
    } catch (reason) {
      setNotice('');
      setError(reason instanceof Error ? reason.message : 'No pudimos guardar la foto.');
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/profile/avatar', { method: 'DELETE', headers: { Accept: 'application/json' } });
      const body = await readJsonRecord(response);
      if (!response.ok) throw new Error(jsonString(body.error) || 'No pudimos quitar la foto.');
      setAvatarMissing(true);
      setAvatarVersion(value => value + 1);
      setNotice('Foto retirada. Volverán a mostrarse tus iniciales.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No pudimos quitar la foto.');
    } finally {
      setBusy(false);
    }
  };

  return <div className={styles.content}>
    <section className={styles.identityCard} aria-labelledby="profile-name">
      <div className={styles.avatarWrap}>
        <span className={styles.avatar}>
          {!avatarMissing&&<img key={avatarVersion} src={`/api/profile/avatar?v=${avatarVersion}`} alt="" onError={()=>setAvatarMissing(true)}/>}
          <strong aria-hidden="true">{initials}</strong>
        </span>
        <input ref={inputRef} className={styles.fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={changePhoto}/>
      </div>

      <div className={styles.identityCopy}>
        <div className={styles.nameLine}>
          <h2 id="profile-name">{displayName}</h2>
          {profile.musicalCode&&<Badge tone="neutral" size="sm" title="Nomenclatura musical">{profile.musicalCode}</Badge>}
        </div>
        <Badge tone="brand" size="sm" dot>{profile.roleLabel}</Badge>
        <div className={styles.photoActions}>
          <Button size="sm" icon="upload" disabled={busy} onClick={()=>inputRef.current?.click()}>Cambiar foto</Button>
          <Button size="sm" variant="outlined" icon="trash" disabled={busy||avatarMissing} onClick={removePhoto}>Quitar</Button>
        </div>
        <small>JPG, PNG o WebP · Recorte cuadrado y conversión automática a WebP.</small>
      </div>

      <dl className={styles.identityFacts}>
        <div><dt>Correo</dt><dd title={profile.email}>{profile.email}</dd></div>
        <div><dt>Fecha de nacimiento</dt><dd>{formatBirthDate(birthDate)}</dd></div>
        <div><dt>Edad</dt><dd>{calculatedAge===null?'No informada':`${calculatedAge} años`}</dd></div>
        <div><dt>Último acceso</dt><dd>{profile.lastAccess}</dd></div>
      </dl>
    </section>

    <nav className={styles.tabs} aria-label="Secciones del perfil">
      <button type="button" className={tab==='personal'?styles.active:''} onClick={()=>setTab('personal')}><UserRound size={16}/> Datos personales</button>
      <button type="button" className={tab==='security'?styles.active:''} onClick={()=>setTab('security')}><KeyRound size={16}/> Seguridad</button>
    </nav>

    {error&&<Alert className="profile-alert" tone="danger" onClose={()=>setError('')}>{error}</Alert>}
    {notice&&<Alert className="profile-alert" tone="success" onClose={()=>setNotice('')}>{notice}</Alert>}

    {tab==='personal'?<form className={styles.panel} onSubmit={saveProfile}>
      <div className={styles.panelHeading}><div><p className="eyebrow">INFORMACIÓN PERSONAL</p><h2>Datos de tu cuenta</h2></div><p>Estos datos identifican tu perfil dentro del equipo de alabanza.</p></div>
      <div className={styles.formGrid}>
        <label><span>Nombres</span><input value={firstName} onChange={event=>setFirstName(event.target.value)} required maxLength={80} autoComplete="given-name"/></label>
        <label><span>Apellidos</span><input value={lastName} onChange={event=>setLastName(event.target.value)} required maxLength={120} autoComplete="family-name"/></label>
        <label><span>Fecha de nacimiento <small>Opcional</small></span><input value={birthDate} onChange={event=>setBirthDate(event.target.value)} type="date" autoComplete="bday"/></label>
        <label><span>Correo electrónico</span><input value={profile.email} readOnly aria-readonly="true"/></label>
      </div>
      <div className={styles.formFooter}><p>El correo y el rol solo pueden ser administrados desde Usuarios y roles.</p><Button size="sm" loading={busy} type="submit">{busy?'Guardando…':'Guardar cambios'}</Button></div>
    </form>:<section className={styles.panel}>
      <div className={styles.panelHeading}><div><p className="eyebrow">ACCESO SEGURO</p><h2>Contraseña y sesión</h2></div><p>La contraseña se administra de forma segura mediante el servicio de autenticación.</p></div>
      <article className={styles.securityRow}><div><KeyRound size={19}/><span><b>Cambiar contraseña</b><small>Recibirás un enlace seguro en {profile.email}.</small></span></div><Button size="sm" variant="outlined" href="/recuperar-contrasena">Solicitar enlace</Button></article>
    </section>}
  </div>;
}
