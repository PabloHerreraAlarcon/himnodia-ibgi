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
