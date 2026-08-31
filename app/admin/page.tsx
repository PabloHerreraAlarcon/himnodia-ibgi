import { and, desc, eq, isNotNull, isNull, sql } from 'drizzle-orm';
import { AppLink as Link } from '../ui/app-link';
import { redirect } from 'next/navigation';
import { getDb } from '../../db';
import { ensureCatalogSchema } from '../../db/ensure-schema';
import { resources, songs, users } from '../../db/schema';
import { logoutPath, requireAuthUser } from '../auth/server';
import { getAccessContext } from '../permissions';
import UserAdmin, { type ManagedUser } from './user-admin';
import DriveImport from './drive-import';
import ActivityLog, { type ActivitySearchParams } from './activity-log';
import { MobileNavigation } from '../ui/mobile-navigation';

export const dynamic = 'force-dynamic';

type AdminSection = 'summary' | 'users' | 'activity' | 'security' | 'import';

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
    role: member.role === 'leader' ? 'coordinator' : member.role === 'admin' || member.role === 'coordinator' || member.role === 'musician' ? member.role : 'musician',
    status: member.status,
    lastLoginAt: member.lastLoginAt?.toISOString() ?? null,
  }));
  const activeCount = managedUsers.filter(member => member.status === 'active').length;
  const invitedCount = managedUsers.filter(member => member.status === 'invited').length;

  const heading = section==='users'?'Usuarios y roles':section==='activity'?'Actividad':section==='security'?'Seguridad':section==='import'?'Importar desde Drive':'Panel general';
  const description = section==='users'?'Añade integrantes y controla sus permisos de acceso.':section==='activity'?'Revisa los cambios y accesos relevantes de Himnodia IBGI.':section==='security'?'Revisa cómo se protege la información pública y privada.':section==='import'?'Incorpora un catálogo revisado sin modificar los archivos originales.':'Gestiona el acceso y la salud de Himnodia IBGI.';
  return <main className="admin-shell">
    <aside className="admin-rail"><Link href="/" className="brand church-brand" aria-label="IBGI, volver a la biblioteca"><img src="/brand/ibgi.svg" alt="IBGI"/></Link><nav><Link className={section==='summary'?'active':''} href="/admin?section=summary">Resumen</Link><Link className={section==='users'?'active':''} href="/admin?section=users">Usuarios y roles</Link><Link className={section==='activity'?'active':''} href="/admin?section=activity">Actividad</Link><Link className={section==='security'?'active':''} href="/admin?section=security">Seguridad</Link><Link className={section==='import'?'active':''} href="/admin?section=import">Importar desde Drive</Link><Link href="/papelera">Papelera</Link><Link href="/">← Volver a la biblioteca</Link></nav></aside>
    <section className="admin-main"><header className="admin-header"><div><p className="eyebrow">ADMINISTRACIÓN</p><h1>{heading}</h1><p>{description}</p></div><div className="signed-user"><span>{user.displayName.slice(0,2).toUpperCase()}</span><div><b>{user.displayName}</b><small>Administrador</small></div><a href={logoutPath('/')}>Cerrar sesión</a></div></header>
      <nav className="admin-mobile-nav" aria-label="Secciones de administración"><Link className={section==='summary'?'active':''} href="/admin?section=summary">Resumen</Link><Link className={section==='users'?'active':''} href="/admin?section=users">Usuarios</Link><Link className={section==='activity'?'active':''} href="/admin?section=activity">Actividad</Link><Link className={section==='security'?'active':''} href="/admin?section=security">Seguridad</Link><Link className={section==='import'?'active':''} href="/admin?section=import">Importar</Link></nav>
      {section==='summary'&&<><div className="stat-grid"><article><small>USUARIOS ACTIVOS</small><strong>{activeCount}</strong><p>{invitedCount} {invitedCount===1?'invitación pendiente':'invitaciones pendientes'}</p></article><article><small>REPERTORIO</small><strong>{songCount?.count??0}</strong><p>Himnos activos</p></article><article><small>BORRADORES</small><strong>{draftCount?.count??0}</strong><p>Himnos en preparación</p></article><article><small>ARCHIVO</small><strong>{archiveCount?.count??0}</strong><p>Himnos conservados</p></article><article><small>RECURSOS</small><strong>{resourceCount?.count??0}</strong><p>Archivos públicos y privados</p></article><article><small>MODELO DE ACCESO</small><strong>4</strong><p>Público, músicos, coordinación y administración</p></article></div><section className="admin-card admin-overview"><div><p className="eyebrow">ACCESOS RÁPIDOS</p><h2>Administración de Himnodia</h2><p>Estas áreas ya funcionan de manera independiente.</p></div><div className="admin-shortcuts"><Link href="/hymnos/nuevo"><b>Añadir himno</b><span>Publicar o guardar como borrador →</span></Link><Link href="/borradores"><b>Borradores</b><span>Completar futuros himnos →</span></Link><Link href="/archivo"><b>Archivo</b><span>Restaurar himnos conservados →</span></Link><Link href="/papelera"><b>Papelera</b><span>Restaurar o eliminar himnos retirados →</span></Link><Link href="/admin?section=users"><b>Usuarios y roles</b><span>Invitar integrantes y administrar permisos →</span></Link><Link href="/admin?section=activity"><b>Registro de actividad</b><span>Revisar cambios y accesos relevantes →</span></Link></div></section></>}
      {section==='users'&&<UserAdmin initialUsers={managedUsers} currentUserId={access.member!.id}/>}
      {section==='activity'&&<ActivityLog params={resolvedParams} actors={managedUsers.map(member=>({id:member.id,firstName:member.firstName,lastName:member.lastName}))}/>}
      {section==='import'&&<DriveImport/>}
      {section==='security'&&<section className="security-controls"><article><span>01</span><div><h2>Biblioteca pública</h2><p>Las letras, historias y recursos marcados como públicos pueden consultarse sin iniciar sesión.</p></div><strong>Activa</strong></article><article><span>02</span><div><h2>Recursos privados</h2><p>Solo se entregan a integrantes activos del equipo, coordinadores y administradores autenticados.</p></div><strong>Protegidos</strong></article><article><span>03</span><div><h2>Notas del director</h2><p>El servidor solo las entrega a administradores y coordinadores. El público y los instrumentistas no pueden recibirlas.</p></div><strong>Solo liderazgo</strong></article><article><span>04</span><div><h2>Administración</h2><p>Solo un administrador puede invitar usuarios, cambiar roles o suspender accesos.</p></div><strong>Restringida</strong></article><article><span>05</span><div><h2>Registro de acciones</h2><p>Las invitaciones, cambios de permisos y publicaciones sensibles quedan registradas para auditoría.</p></div><strong>Activo</strong></article></section>}
    </section>
    <MobileNavigation active="admin" signedIn canEdit isAdmin/>
  </main>;
}

function normalizeSection(value?: string): AdminSection {
  return value==='users'||value==='activity'||value==='security'||value==='import'?value:'summary';
}
