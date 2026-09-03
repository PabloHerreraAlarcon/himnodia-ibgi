import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  MAX_TIME_SIGNATURE_LENGTH,
  isValidTimeSignature,
  normalizeTimeSignature,
  timeSignatureOptions,
  timeSignatureValues,
} from '../lib/time-signatures.ts';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

function simulateApiClean(value, max = MAX_TIME_SIGNATURE_LENGTH) {
  return String(value ?? '')
    .trim()
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .slice(0, max);
}

function simulateApiValidation(rawFormValue) {
  const timeSignature = simulateApiClean(rawFormValue, MAX_TIME_SIGNATURE_LENGTH);
  if (timeSignature && !timeSignatureValues.has(timeSignature)) {
    return { ok: false, error: 'El compás seleccionado no es válido.' };
  }
  return { ok: true, value: timeSignature };
}

test('1. crear/validar himno con compás "4/4 lento" es válido y no se trunca', () => {
  assert.equal(timeSignatureValues.has('4/4 lento'), true);
  assert.equal(isValidTimeSignature('4/4 lento'), true);
  assert.equal(normalizeTimeSignature('4/4 lento'), '4/4 lento');

  // Comprueba que 9 caracteres ('4/4 lento') entran sin truncarse en MAX_TIME_SIGNATURE_LENGTH
  assert.ok('4/4 lento'.length <= MAX_TIME_SIGNATURE_LENGTH);
  const result = simulateApiValidation('4/4 lento');
  assert.equal(result.ok, true);
  assert.equal(result.value, '4/4 lento');
});

test('2. editar un himno que ya tenga "4/4 lento" sin cambiar compás conserva el valor exactamente', () => {
  const currentDbValue = '4/4 lento';
  // El formulario envía el valor predeterminado del registro
  const formPayload = currentDbValue;
  const result = simulateApiValidation(formPayload);
  assert.equal(result.ok, true);
  assert.equal(result.value, currentDbValue);
});

test('3. guardar compás "4/4" es válido', () => {
  assert.equal(timeSignatureValues.has('4/4'), true);
  assert.equal(isValidTimeSignature('4/4'), true);
  const result = simulateApiValidation('4/4');
  assert.equal(result.ok, true);
  assert.equal(result.value, '4/4');
});

test('4. guardar cualquiera de los compases oficiales actuales es válido', () => {
  for (const option of timeSignatureOptions) {
    assert.equal(timeSignatureValues.has(option), true, `Opción ${option} debe estar en timeSignatureValues`);
    assert.equal(isValidTimeSignature(option), true, `Opción ${option} debe ser válida`);
    assert.equal(normalizeTimeSignature(option), option);
    const result = simulateApiValidation(option);
    assert.equal(result.ok, true, `La validación de la API debe aceptar ${option}`);
    assert.equal(result.value, option);
  }
});

test('5. valores inválidos o truncados son rechazados por la validación', () => {
  const invalidSamples = [
    '4/4 rápido',
    '3/8',
    '13/8',
    'random',
    '4/4 lent', // el valor que quedaba antes al truncar a 8 caracteres
    '4/4 lento extra',
    'c',
    'C',
  ];

  for (const invalid of invalidSamples) {
    assert.equal(timeSignatureValues.has(invalid), false, `Valor no permitido: ${invalid}`);
    assert.equal(isValidTimeSignature(invalid), false, `Debe ser inválido: ${invalid}`);
    assert.equal(normalizeTimeSignature(invalid), null);
    const result = simulateApiValidation(invalid);
    assert.equal(result.ok, false, `La validación debe rechazar: ${invalid}`);
    assert.equal(result.error, 'El compás seleccionado no es válido.');
  }
});

test('6. "Sin especificar" (vacío, null, undefined) es válido y se almacena vacío sin error', () => {
  const emptySamples = ['', '   ', null, undefined];
  for (const empty of emptySamples) {
    assert.equal(isValidTimeSignature(empty), true);
    assert.equal(normalizeTimeSignature(empty), '');
    const result = simulateApiValidation(empty);
    assert.equal(result.ok, true);
    assert.equal(result.value, '');
  }
});

test('7. las rutas de creación y edición importan y usan MAX_TIME_SIGNATURE_LENGTH', () => {
  const createRoute = read('app/api/songs/route.ts');
  const editRoute = read('app/api/songs/[id]/route.ts');

  assert.match(createRoute, /import \{[^}]*MAX_TIME_SIGNATURE_LENGTH[^}]*\} from ['"].*time-signatures['"]/);
  assert.match(createRoute, /field\(form,\s*['"]timeSignature['"],\s*MAX_TIME_SIGNATURE_LENGTH,\s*false\)/);
  assert.doesNotMatch(createRoute, /field\(form,\s*['"]timeSignature['"],\s*8\b/);

  assert.match(editRoute, /import \{[^}]*MAX_TIME_SIGNATURE_LENGTH[^}]*\} from ['"].*time-signatures['"]/);
  assert.match(editRoute, /timeSignature\s*=\s*field\(form,\s*['"]timeSignature['"],\s*MAX_TIME_SIGNATURE_LENGTH\)/);
  assert.doesNotMatch(editRoute, /field\(form,\s*['"]timeSignature['"],\s*8\b/);
});
