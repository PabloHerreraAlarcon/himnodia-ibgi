import { requireChatGPTUser, chatGPTSignOutPath } from '../chatgpt-auth';

export const dynamic = 'force-dynamic';

const members = [
  { name:'Pablo Martínez', email:'pablo@avance.cl', role:'Administrador', status:'Activo', last:'Ahora' },
  { name:'Camila Rojas', email:'camila@avance.cl', role:'Líder de equipo', status:'Activo', last:'Hace 2 horas' },
  { name:'Tomás Silva', email:'tomas@avance.cl', role:'Músico', status:'Activo', last:'Ayer' },
  { name:'Sofía Contreras', email:'sofia@avance.cl', role:'Músico', status:'Invitado', last:'Sin ingreso' },
];

export default async function AdminPage(){
  const user=await requireChatGPTUser('/admin');
  return <main className="admin-shell">
    <aside className="admin-rail"><a href="/" className="brand church-brand" aria-label="IBGI, volver a la biblioteca"><img src="/brand/ibgi.svg" alt="IBGI"/></a><nav><a className="active" href="/admin">Resumen</a><a href="#usuarios">Usuarios y roles</a><a href="#seguridad">Seguridad</a><a href="/">← Volver a la biblioteca</a></nav></aside>
    <section className="admin-main"><header className="admin-header"><div><p className="eyebrow">ADMINISTRACIÓN</p><h1>Panel general</h1><p>Gestiona el acceso y la salud del repertorio.</p></div><div className="signed-user"><span>{user.displayName.slice(0,2).toUpperCase()}</span><div><b>{user.displayName}</b><small>Sesión protegida</small></div><a href={chatGPTSignOutPath('/')}>Salir</a></div></header>
      <div className="stat-grid"><article><small>USUARIOS ACTIVOS</small><strong>18</strong><p>2 invitaciones pendientes</p></article><article><small>REPERTORIO</small><strong>42</strong><p>36 publicaciones visibles</p></article><article><small>ARCHIVOS</small><strong>164</strong><p>Partituras y pistas</p></article><article><small>ÚLTIMOS 30 DÍAS</small><strong>286</strong><p>Accesos verificados</p></article></div>
      <section className="admin-card" id="usuarios"><div className="card-title"><div><p className="eyebrow">EQUIPO</p><h2>Usuarios y permisos</h2></div><button className="primary">＋ Invitar usuario</button></div><div className="user-table"><div className="user-row user-head"><span>USUARIO</span><span>ROL</span><span>ESTADO</span><span>ÚLTIMO ACCESO</span><span></span></div>{members.map(member=><div className="user-row" key={member.email}><span className="user-name"><i>{member.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</i><span><b>{member.name}</b><small>{member.email}</small></span></span><span><button className="role-pill">{member.role}⌄</button></span><span><em className={member.status==='Invitado'?'pending':''}>● {member.status}</em></span><span>{member.last}</span><button className="more">•••</button></div>)}</div></section>
      <section className="security-card" id="seguridad"><span>✓</span><div><h3>Protección activa</h3><p>Inicio de sesión administrado, permisos por rol, archivos privados y registro de acciones sensibles.</p></div><a href="#security">Ver controles</a></section>
    </section>
  </main>
}
