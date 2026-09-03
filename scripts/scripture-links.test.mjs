import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {
  BIBLE_GATEWAY_BASE_URL,
  BIBLE_GATEWAY_VERSION,
  buildBibleGatewayUrl,
  splitScriptures,
} from '../lib/scripture.ts';

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('1. construye URL correcta para "Salmo 147:3"', () => {
  const ref = 'Salmo 147:3';
  const url = buildBibleGatewayUrl(ref);
  assert.equal(url, 'https://www.biblegateway.com/passage/?search=Salmo%20147%3A3&version=NBLA');
  assert.equal(ref, 'Salmo 147:3', 'No debe mutar la referencia original');
});

test('2. construye URL correcta para "Juan 8:34–36" con en-dash (guion largo)', () => {
  const ref = 'Juan 8:34–36';
  const url = buildBibleGatewayUrl(ref);
  assert.equal(url, 'https://www.biblegateway.com/passage/?search=Juan%208%3A34%E2%80%9336&version=NBLA');
  assert.equal(ref, 'Juan 8:34–36', 'No debe mutar la referencia original');
});

test('3. construye URL correcta para "Gálatas 2:20" con acento', () => {
  const ref = 'Gálatas 2:20';
  const url = buildBibleGatewayUrl(ref);
  assert.equal(url, 'https://www.biblegateway.com/passage/?search=G%C3%A1latas%202%3A20&version=NBLA');
  assert.equal(ref, 'Gálatas 2:20', 'No debe mutar la referencia original');
});

test('4. construye URL correcta para "Colosenses 1:13–14"', () => {
  const ref = 'Colosenses 1:13–14';
  const url = buildBibleGatewayUrl(ref);
  assert.equal(url, 'https://www.biblegateway.com/passage/?search=Colosenses%201%3A13%E2%80%9314&version=NBLA');
  assert.equal(ref, 'Colosenses 1:13–14', 'No debe mutar la referencia original');
});

test('5. construye URL correcta para "1 Corintios 6:19–20" con libro numerado', () => {
  const ref = '1 Corintios 6:19–20';
  const url = buildBibleGatewayUrl(ref);
  assert.equal(url, 'https://www.biblegateway.com/passage/?search=1%20Corintios%206%3A19%E2%80%9320&version=NBLA');
  assert.equal(ref, '1 Corintios 6:19–20', 'No debe mutar la referencia original');
});

test('6. soporte para otros libros numerados y con acento (2 Corintios 5:17, Éxodo 20:1–17)', () => {
  const ref1 = '2 Corintios 5:17';
  const url1 = buildBibleGatewayUrl(ref1);
  assert.equal(url1, 'https://www.biblegateway.com/passage/?search=2%20Corintios%205%3A17&version=NBLA');

  const ref2 = 'Éxodo 20:1–17';
  const url2 = buildBibleGatewayUrl(ref2);
  assert.equal(url2, 'https://www.biblegateway.com/passage/?search=%C3%89xodo%2020%3A1%E2%80%9317&version=NBLA');
});

test('7. limpia espacios en blanco accidentales al inicio y final', () => {
  const url = buildBibleGatewayUrl('   Salmo 23   ');
  assert.equal(url, 'https://www.biblegateway.com/passage/?search=Salmo%2023&version=NBLA');
});

test('8. splitScriptures separa por punto y coma y saltos de línea ignorando vacíos', () => {
  const raw = 'Salmo 147:3; Juan 8:34–36;\n  Gálatas 2:20 \n\n; Colosenses 1:13–14; 1 Corintios 6:19–20; ';
  const list = splitScriptures(raw);
  assert.deepEqual(list, [
    'Salmo 147:3',
    'Juan 8:34–36',
    'Gálatas 2:20',
    'Colosenses 1:13–14',
    '1 Corintios 6:19–20',
  ]);
  assert.deepEqual(splitScriptures(''), []);
  assert.deepEqual(splitScriptures(null), []);
  assert.deepEqual(splitScriptures(undefined), []);
});

test('9. constantes canónicas y seguridad de dominio fijo', () => {
  assert.equal(BIBLE_GATEWAY_BASE_URL, 'https://www.biblegateway.com/passage/');
  assert.equal(BIBLE_GATEWAY_VERSION, 'NBLA');
});

test('10. la ficha pública renderiza enlaces seguros con target, rel y aria-label accesible', () => {
  const client = read('app/library-client.tsx');
  assert.match(client, /buildBibleGatewayUrl\(reference\)/);
  assert.match(client, /target="_blank"/);
  assert.match(client, /rel="noopener noreferrer"/);
  assert.match(client, /aria-label=\{`Abrir \$\{reference\} en BibleGateway, versión NBLA`\}/);
});
