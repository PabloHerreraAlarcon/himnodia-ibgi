import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ageFromBirthDate,
  formatBirthDate,
  hasWebpSignature,
  normalizeBirthDate,
  profileImageKey,
  roleLabel,
  userDisplayName,
  userInitials,
} from '../lib/user-profile.ts';

test('valida la fecha de nacimiento y calcula la edad sin depender de la zona horaria', () => {
  const today = { year: 2026, month: 9, day: 1 };
  assert.equal(normalizeBirthDate('1990-09-01', today), '1990-09-01');
  assert.equal(ageFromBirthDate('1990-09-02', today), 35);
  assert.equal(ageFromBirthDate('1990-09-01', today), 36);
  assert.equal(normalizeBirthDate('2027-01-01', today), undefined);
  assert.equal(normalizeBirthDate('2024-02-30', today), undefined);
  assert.equal(formatBirthDate('1990-09-01'), '1 de septiembre de 1990');
});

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
