import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ageFromBirthDate,
  buildAuthenticatedUserIdentity,
  formatBirthDate,
  getUserInitials,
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

test('normaliza la identidad visible del perfil y calcula iniciales canónicas', () => {
  assert.equal(userDisplayName(' David ', ' Navarro '), 'David Navarro');
  assert.equal(userInitials('David', 'Navarro'), 'DN');
  assert.equal(getUserInitials('David', 'Navarro'), 'DN');
  assert.equal(getUserInitials('Pablo', 'Herrera'), 'PH');
  assert.equal(getUserInitials('Elizabeth', 'Sepúlveda'), 'ES');
  assert.equal(roleLabel('coordinator'), 'Coordinador');
});

test('calcula iniciales robustas sin duplicar palabras ni usar email erróneamente', () => {
  // Caso de una sola palabra / solo primer nombre -> 1 letra, nunca 'DD'
  assert.equal(getUserInitials('David'), 'D');
  assert.equal(getUserInitials('David', ''), 'D');
  assert.equal(getUserInitials('', 'Navarro'), 'N');

  // Caso de nombre completo en un solo string
  assert.equal(getUserInitials('David Navarro'), 'DN');
  assert.equal(getUserInitials('  David   Navarro  '), 'DN');
  assert.equal(getUserInitials('Pablo Andrés Herrera Alarcón'), 'PA');

  // Manejo de acentos / caracteres Unicode en español
  assert.equal(getUserInitials('Álvaro', 'Éxodo'), 'ÁÉ');

  // Fallback seguro cuando llega un correo o prefijo de correo sin nombres
  assert.equal(getUserInitials('equipodealabanza.ibgi@gmail.com'), 'E');
  assert.equal(getUserInitials('equipodealabanza.ibgi'), 'E');

  // Fallback vacío
  assert.equal(getUserInitials(''), 'IB');
  assert.equal(getUserInitials('   '), 'IB');
});

test('construye la identidad autenticada unificada priorizando D1 sobre metadatos externos', () => {
  // Caso David Navarro: correo institucional equipo de alabanza, pero miembro D1 canónico David Navarro
  const identity = buildAuthenticatedUserIdentity({
    id: 'local_member_02_dn',
    firstName: 'David',
    lastName: 'Navarro',
    displayName: 'equipodealabanza.ibgi',
    email: 'equipodealabanza.ibgi@gmail.com',
    role: 'coordinator',
  });

  assert.equal(identity.id, 'local_member_02_dn');
  assert.equal(identity.firstName, 'David');
  assert.equal(identity.lastName, 'Navarro');
  assert.equal(identity.displayName, 'David Navarro');
  assert.equal(identity.initials, 'DN');
  assert.equal(identity.role, 'coordinator');
  assert.equal(identity.avatarUrl, '/api/profile/avatar');

  // Caso sin integrante D1 (cuenta pendiente o sólo Supabase Auth)
  const fallbackIdentity = buildAuthenticatedUserIdentity({
    id: 'auth_user_123',
    firstName: '',
    lastName: '',
    displayName: 'equipodealabanza.ibgi',
    email: 'equipodealabanza.ibgi@gmail.com',
    role: null,
  });

  assert.equal(fallbackIdentity.displayName, 'equipodealabanza.ibgi');
  assert.equal(fallbackIdentity.initials, 'E');
  assert.equal(fallbackIdentity.role, null);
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
