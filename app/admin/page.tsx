import { desc, sql } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { getDb } from '../../db';
import { ensureCatalogSchema } from '../../db/ensure-schema';
import { resources, songs, users } from '../../db/schema';
import { chatGPTSignOutPath, requireChatGPTUser } from '../chatgpt-auth';
import { getAccessContext } from '../permissions';
import UserAdmin, { type ManagedUser } from './user-admin';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await requireChatGPTUser('/admin');
  const access = await getAccessContext();
  if (!access.isAdmin) redirect('/?acceso=sin-permiso');
  await ensureCatalogSchema();
  const db = getDb();
  const [memberRows, songCount, resourceCount] = await Promise.all([
    db.select().from(users).orderBy(desc(users.createdAt)).all(),
    db.select({ count: sql<number>`count(*)` }).from(songs).get(),
    db.select({ count: sql<number>`count(*)` }).from(resources).get(),
  ]);
  const managedUsers: ManagedUser[] = memberRows.map(member => ({
    id: member.id,
    email: member.email,
    firstName: member.firstName,
    lastName: member.lastName,
    role: member.role === 'leader' ? 'coordinator' : member.role === 'admin' || member.role === 'coordinator' || member.role === 'musician' ? member.role : 'musician',
    status: member.status,
    lastLoginAt: member.lastLoginAt?.toISOString() ?? null,
  }));
  const activeCount = managedUsers.filter(member => member.status === 'active').length;
  const invitedCount = managedUsers.filter(member => member.status === 'invited').length;

  return <main className="admin-shell">
    <aside className="admin-rail"><a href="/" className="brand church-brand" aria-label="IBGI, volver a la biblioteca"><img src="/brand/ibgi.svg" alt="IBGI"/></a><nav><a className="active" href="/admin">Resumen</a><a href="#usuarios">Usuarios y roles</a><a href="#seguridad">Seguridad</a><a href="/">← Volver a la biblioteca</a></nav></aside>
    <section className="admin-main"><header className="admin-header"><div><p className="eyebrow">ADMINISTRACIÓN</p><h1>Panel general</h1><p>Gestiona el acceso y la salud de Himnodia IBGI.</p></div><div className="signed-user"><span>{user.displayName.slice(0,2).toUpperCase()}</span><div><b>{user.displayName}</b><small>Administrador</small></div><a href={chatGPTSignOutPath('/')}>Salir</a></div></header>
      <div className="stat-grid"><article><small>USUARIOS ACTIVOS</small><strong>{activeCount}</strong><p>{invitedCount} {invitedCount===1?'invitación pendiente':'invitaciones pendientes'}</p></article><article><small>REPERTORIO</small><strong>{songCount?.count??0}</strong><p>Himnos registrados</p></article><article><small>ARCHIVOS</small><strong>{resourceCount?.count??0}</strong><p>Recursos públicos y privados</p></article><article><small>MODELO DE ACCESO</small><strong>4</strong><p>Público, músicos, coordinación y administración</p></article></div>
      <UserAdmin initialUsers={managedUsers} currentUserId={user.userId}/>
      <section className="security-card" id="seguridad"><span>✓</span><div><h3>Protección activa</h3><p>Los permisos se validan en el servidor. Los recursos privados y las notas del director solo se entregan a integrantes autorizados.</p></div></section>
    </section>
  </main>;
}
