import assert from 'node:assert/strict';
import test from 'node:test';
import {
  hasWebpSignature,
  profileImageKey,
  roleLabel,
  userDisplayName,
  userInitials,
} from '../lib/user-profile.ts';

test('normaliza la identidad visible del perfil', () => {
  assert.equal(userDisplayName(' David ', ' Navarro '), 'David Navarro');
  assert.equal(userInitials('David', 'Navarro'), 'DN');
  assert.equal(roleLabel('coordinator'), 'Coordinador');
});

test('genera una clave R2 estable y acotada por integrante', () => {
  assert.equal(profileImageKey('member:27/a'), 'profiles/member:27_a/avatar.webp');
  assert.equal(profileImageKey('x'.repeat(240)).length, 201);
});

test('valida la firma binaria WebP antes de almacenar', () => {
  const valid = new TextEncoder().encode('RIFF1234WEBP');
  const invalid = new TextEncoder().encode('RIFF1234JPEG');
  assert.equal(hasWebpSignature(valid), true);
  assert.equal(hasWebpSignature(invalid), false);
  assert.equal(hasWebpSignature(new Uint8Array(4)), false);
});
