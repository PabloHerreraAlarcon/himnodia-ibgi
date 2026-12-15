import { and, desc, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { AppLink as Link } from '../ui/app-link';
import { redirect } from 'next/navigation';
import { getDb } from '../../db';
import { ensureCatalogSchema } from '../../db/ensure-schema';
import { resources, songs, users } from '../../db/schema';
import { LogOut } from 'lucide-react';
import { logoutPath, requireAuthUser } from '../auth/server';
import { getAccessContext } from '../permissions';
import { getUserInitials } from '../../lib/user-profile';
import UserAdmin, { type ManagedUser } from './user-admin';
import ActivityLog, { type ActivitySearchParams } from './activity-log';
import { ResponsiveSidebar } from '../ui/responsive-sidebar';
import { Badge } from '../../lib/ui-core';

export const dynamic = 'force-dynamic';

type AdminSection = 'summary' | 'users' | 'activity' | 'security';

export default async function AdminPage({ searchParams }: { searchParams: Promise<ActivitySearchParams & { section?: string }> }) {
  const resolvedParams = await searchParams;
  const section = normalizeSection(resolvedParams.section);
  const user = await requireAuthUser('/admin');
  const access = await getAccessContext();
  if (!access.isAdmin) redirect('/?acceso=sin-permiso');
  await ensureCatalogSchema();
  const db = getDb();
  const [memberRows, songCount, draftCount, archiveCount, resourceCount] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)).all(),
    db.select({ count: sql<number>`count(*)` }).from(songs).where(and(eq(songs.published,true),isNull(songs.archivedAt),isNull(songs.deletedAt))).get(),
    db.select({ count: sql<number>`count(*)` }).from(songs).where(and(eq(songs.published,false),isNull(songs.archivedAt),isNull(songs.deletedAt))).get(),
    db.select({ count: sql<number>`count(*)` }).from(songs).where(and(isNotNull(songs.archivedAt),isNull(songs.deletedAt))).get(),
    db.select({ count: sql<number>`count(*)` }).from(resources).get(),
  ]);
  const managedUsers: ManagedUser[] = memberRows.map(member => ({
    id: member.id,
    email: member.email,
    firstName: member.firstName,
    lastName: member.lastName,
    musicalCode: member.musicalCode,
    instruments: member.instruments,
    role: member.role === 'leader' ? 'coordinator' : member.role === 'admin' || member.role === 'coordinator' || member.role === 'musician' || member.role === 'viewer' ? member.role : 'musician',
    status: member.status,
    musicalStatus: member.musicalStatus ?? 'active',
    authLinked: Boolean(member.authSubject),
    lastLoginAt: member.lastLoginAt?.toISOString() ?? null,
  }));
  const activeCount = managedUsers.filter(member => member.status === 'active').length;
  const invitedCount = managedUsers.filter(member => member.status === 'invited').length;

  const heading = section==='users'?'Usuarios y roles':section==='activity'?'Actividad':section==='security'?'Seguridad':'Panel general';
  const description = section==='users'?'Añade integrantes y controla sus permisos de acceso.':section==='activity'?'Revisa los cambios y accesos relevantes de Himnodia IBGI.':section==='security'?'Revisa cómo se protege la información pública y privada.':'Gestiona el acceso y la salud de Himnodia IBGI.';
  return <main className="app-shell admin-page-shell">
    <ResponsiveSidebar
      active="admin"
      signedIn
      canEdit={access.canEdit}
      isAdmin={access.isAdmin}
      displayName={access.identity?.displayName ?? user.displayName}
      role={access.role}
      returnTo={`/admin?section=${section}`}
      photoUrl="/api/profile/avatar"
      adminSection={section}
      drafts={draftCount?.count}
      archived={archiveCount?.count}
    />
    <section className="workspace admin-workspace">
      <div className="admin-main">
        <header className="admin-header"><div><p className="eyebrow">ADMINISTRACIÓN</p><h1>{heading}</h1><p>{description}</p></div><div className="signed-user"><span>{getUserInitials(access.identity?.displayName ?? user.displayName)}</span><div><b>{access.identity?.displayName ?? user.displayName}</b><small>Administrador</small></div><form method="post" action={logoutPath('/')}><button type="submit" aria-label="Cerrar sesión"><LogOut size={13} strokeWidth={2}/> Cerrar sesión</button></form></div></header>
        <nav className="admin-mobile-nav" aria-label="Secciones de administración"><Link href="/admin/limpiezas">Limpiezas</Link><Link className={section==='summary'?'active':''} href="/admin?section=summary">Resumen</Link><Link href="/estadisticas">Indicadores</Link><Link className={section==='users'?'active':''} href="/admin?section=users">Usuarios</Link><Link className={section==='activity'?'active':''} href="/admin?section=activity">Actividad</Link><Link className={section==='security'?'active':''} href="/admin?section=security">Seguridad</Link></nav>
        {section==='summary'&&<><div className="stat-grid"><article><small>USUARIOS ACTIVOS</small><strong>{activeCount}</strong><p>{invitedCount} {invitedCount===1?'invitación pendiente':'invitaciones pendientes'}</p></article><article><small>REPERTORIO</small><strong>{songCount?.count??0}</strong><p>Canciones activas</p></article><article><small>BORRADORES</small><strong>{draftCount?.count??0}</strong><p>Canciones en preparación</p></article><article><small>ARCHIVO</small><strong>{archiveCount?.count??0}</strong><p>Canciones conservadas</p></article><article><small>RECURSOS</small><strong>{resourceCount?.count??0}</strong><p>Archivos públicos y privados</p></article><article><small>MODELO DE ACCESO</small><strong>5</strong><p>Público, lectores, músicos, coordinación y administración</p></article></div><section className="admin-card admin-overview"><div><p className="eyebrow">ACCESOS RÁPIDOS</p><h2>Administración de Himnodia</h2><p>Estas áreas ya funcionan de manera independiente.</p></div><div className="admin-shortcuts"><Link href="/hymnos/nuevo"><b>Añadir canción</b><span>Publicar o guardar como borrador →</span></Link><Link href="/borradores"><b>Borradores</b><span>Completar futuras canciones →</span></Link><Link href="/archivo"><b>Archivo</b><span>Restaurar canciones conservadas →</span></Link><Link href="/papelera"><b>Papelera</b><span>Restaurar o eliminar canciones retiradas →</span></Link><Link href="/admin?section=users"><b>Usuarios y roles</b><span>Invitar integrantes y administrar permisos →</span></Link><Link href="/admin?section=activity"><b>Registro de actividad</b><span>Revisar cambios y accesos relevantes →</span></Link></div></section></>}
        {section==='users'&&<UserAdmin initialUsers={managedUsers} currentUserId={access.member!.id}/>}
        {section==='activity'&&<ActivityLog params={resolvedParams} actors={managedUsers.map(member=>({id:member.id,firstName:member.firstName,lastName:member.lastName}))}/>}
        {section==='security'&&<section className="security-controls"><article><span>01</span><div><h2>Biblioteca pública</h2><p>Las letras, historias y recursos marcados como públicos pueden consultarse sin iniciar sesión.</p></div><Badge tone="success" size="sm" dot>Activa</Badge></article><article><span>02</span><div><h2>Recursos privados</h2><p>Solo se entregan a integrantes activos del equipo, coordinadores y administradores autenticados.</p></div><Badge tone="brand" size="sm" dot>Protegidos</Badge></article><article><span>03</span><div><h2>Notas del director</h2><p>El servidor solo las entrega a administradores y coordinadores. El público y los instrumentistas no pueden recibirlas.</p></div><Badge tone="warning" size="sm" dot>Solo liderazgo</Badge></article><article><span>04</span><div><h2>Administración</h2><p>Solo un administrador puede invitar usuarios, cambiar roles o suspender accesos.</p></div><Badge tone="danger" size="sm" dot>Restringida</Badge></article><article><span>05</span><div><h2>Registro de acciones</h2><p>Las invitaciones, cambios de permisos y publicaciones sensibles quedan registradas para auditoría.</p></div><Badge tone="success" size="sm" dot>Activo</Badge></article></section>}
      </div>
    </section>
  </main>;
}

function normalizeSection(value?: string): AdminSection {
  return value==='users'||value==='activity'||value==='security'?value:'summary';
}
