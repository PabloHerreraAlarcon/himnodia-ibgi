import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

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
