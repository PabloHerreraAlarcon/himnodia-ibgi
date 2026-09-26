import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import './song-deletion.test.mjs';
import './song-edit-preservation.test.mjs';
import './audit-readonly.test.mjs';
import './role-matrix-security.test.mjs';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('la revisión de limpieza exige administrador y no ejecuta borrados', () => {
  const page=read('app/admin/limpiezas/page.tsx');
  assert.ok(page.indexOf('if (!access.isAdmin)')<page.indexOf('await listCleanupReview'));
  assert.doesNotMatch(page,/finalizeEmptyCleanupJob|queueFileRetention|FILES\./);
  const helper=read('lib/cleanup-review.ts');
  assert.match(helper,/LIMIT 21/);
  assert.doesNotMatch(helper,/DELETE FROM|UPDATE |INSERT INTO|files\.delete/);
});

test('las descargas parciales validan permisos antes de acceder a R2',()=>{
  const source=read('app/api/resources/[id]/route.ts');
  assert.ok(source.indexOf('if (!access.canViewPrivate)')<source.indexOf('return resourceResponse'));
  assert.ok(source.indexOf('resource.archivedAt')<source.indexOf('return resourceResponse'));
});

test('cerrar sesión requiere POST y origen válido, también desde ambos consumidores', () => {
  const route = read('app/auth/logout/route.ts');
  assert.match(route, /export async function POST/);
  assert.doesNotMatch(route, /export async function GET/);
  assert.ok(route.indexOf('if (!sameOrigin(request))') < route.indexOf('client.auth.signOut()'));
  assert.match(read('app/ui/sidebar-profile.tsx'), /form method="post" action=/);
  assert.match(read('app/admin/page.tsx'), /form method="post" action=\{logoutPath/);
});

test('Más acciones conserva clics interiores y admite Escape y cambio de foco', () => {
  const route = read('app/repertorio/repertoire-calendar.tsx');
  assert.match(route, /!container\?\.contains\(event.target\)/);
  assert.match(route, /event.key !== 'Escape'/);
  assert.match(route, /trigger\?\.focus\(\)/);
  for (const event of ['pointerdown', 'focusin', 'keydown']) {
    assert.ok(route.includes(`addEventListener('${event}'`));
    assert.ok(route.includes(`removeEventListener('${event}'`));
  }
});

test('el borrado definitivo rechaza himnos usados antes de tocar R2', () => {
  const route = read('app/api/songs/[id]/route.ts').split('export async function DELETE')[1];
  assert.ok(route);
  const guardedDelete = route.indexOf('await deleteSongRecoverably');
  assert.ok(guardedDelete > route.indexOf('if(!access.isAdmin)'));
  assert.doesNotMatch(route, /env.FILES.delete/);
  assert.match(route, /status:409/);
});

test('todas las respuestas de aplicación reciben cabeceras de seguridad', () => {
  const proxy = read('proxy.ts');
  for (const header of [
    'Content-Security-Policy',
    'X-Frame-Options',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'Permissions-Policy',
    'Strict-Transport-Security',
  ]) {
    assert.match(proxy, new RegExp(`headers\\.set\\('${header}'`));
  }
  assert.match(proxy, /return withSecurityHeaders\(response\)/);
});

test('la sesión de recuperación exige el mismo origen que las demás mutaciones', () => {
  const route = read('app/auth/recovery-session/route.ts');
  assert.match(route, /createSupabaseRouteClient, sameOrigin/);
  assert.match(route, /if \(!sameOrigin\(request\)\)/);
  assert.doesNotMatch(route, /if \(origin &&/);
});

test('el panel distingue permisos activos de una cuenta de acceso ya vinculada', () => {
  const page = read('app/admin/page.tsx');
  const admin = read('app/admin/user-admin.tsx');
  const usersRoute = read('app/api/admin/users/route.ts');
  assert.match(page, /authLinked: Boolean\(member\.authSubject\)/);
  assert.match(admin, /const activation=!member\.authLinked/);
  assert.match(admin, /member\.authLinked\?'Recuperar contraseña':'Enviar activación'/);
  assert.match(usersRoute, /authLinked: Boolean\(user\.authSubject\)/);
});

test('la importación manual retirada no deja interfaz ni endpoint huérfanos', () => {
  const admin = read('app/admin/page.tsx');
  assert.equal(fs.existsSync(new URL('../app/admin/drive-import.tsx', import.meta.url)), false);
  assert.equal(fs.existsSync(new URL('../app/api/admin/import-drive/route.ts', import.meta.url)), false);
  assert.doesNotMatch(admin, /section=import|DriveImport|Importar desde Drive/);
});

test('la participación se muestra en la ficha solo a integrantes autenticados', () => {
  const library = read('app/library-client.tsx');
  assert.match(library, /viewer\.member&&<div className="designation-block">/);
  assert.match(library, /<small>DESIGNACIÓN<\/small><span className="participation-chip">/);
  assert.match(library, /\{selected\.musicians\|\|'Sin especificar'\}<\/span>/);
  assert.doesNotMatch(library, /className="song-meta"/);
});
test('el arranque no reconstruye tablas ni carga semillas fuera de desarrollo', () => {
  const source = read('db/ensure-schema.ts');
  const guard = source.indexOf("if (process.env.NODE_ENV !== 'development')");
  assert.ok(guard > source.indexOf('if (await hasCurrentMigration(db)) return;'));
  assert.ok(guard < source.indexOf("import('../lib/seed-songs')"));
  assert.ok(guard < source.indexOf('CREATE TABLE'));
  assert.match(source.slice(guard, source.indexOf("import('../lib/seed-songs')")), /throw new Error/);
});
