import assert from 'node:assert/strict';
import test from 'node:test';
import { navigationModulesFor } from '../lib/navigation-modules.ts';

const ids = access => navigationModulesFor(access).map(module => module.id);

test('la navegación pública ofrece biblioteca e ingreso', () => {
  assert.deepEqual(ids({ signedIn: false, canEdit: false, isAdmin: false }), ['library', 'profile']);
  assert.equal(navigationModulesFor({ signedIn: false, canEdit: false, isAdmin: false }).at(-1)?.label, 'Ingresar');
});

test('un músico ve biblioteca, repertorio y perfil', () => {
  assert.deepEqual(ids({ signedIn: true, canEdit: false, isAdmin: false }), ['library', 'repertoire', 'profile']);
});

test('coordinación añade la gestión editorial', () => {
  const modules = navigationModulesFor({ signedIn: true, canEdit: true, isAdmin: false });
  assert.deepEqual(modules.map(module => module.id), ['library', 'repertoire', 'editorial', 'profile']);
  assert.equal(modules.find(module => module.id === 'editorial')?.href, '/gestion');
});

test('administración conserva un máximo de cinco módulos', () => {
  const modules = navigationModulesFor({ signedIn: true, canEdit: true, isAdmin: true });
  assert.deepEqual(modules.map(module => module.id), ['library', 'repertoire', 'editorial', 'admin', 'profile']);
  assert.equal(modules.length, 5);
});
