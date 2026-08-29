import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MAX_GLOBAL_SECTION_PRESETS,
  MAX_PRESET_SECTIONS,
  cleanPresetName,
  normalizePresetName,
  parsePresetSections,
} from '../lib/repertoire-presets.ts';

test('los presets son globales y se limitan a cinco configuraciones', () => {
  assert.equal(MAX_GLOBAL_SECTION_PRESETS, 5);
  assert.equal(MAX_PRESET_SECTIONS, 20);
});

test('normaliza nombres compartidos sin duplicarlos por mayúsculas o tildes', () => {
  assert.equal(normalizePresetName('  Culto de Oración  '), 'culto de oracion');
  assert.equal(normalizePresetName('culto de oracion'), 'culto de oracion');
  assert.equal(cleanPresetName('  Culto\n habitual  '), 'Culto habitual');
});

test('el preset conserva únicamente tipo, nombre y orden de las secciones', () => {
  const parsed = parsePresetSections([
    { kind: 'welcome', title: 'Bienvenida y oración', songIds: [1, 2] },
    { kind: 'scripture', title: 'Lectura bíblica', musicians: ['DN'] },
  ]);

  assert.deepEqual(parsed, [
    { kind: 'welcome', title: 'Bienvenida y oración', position: 0 },
    { kind: 'scripture', title: 'Lectura bíblica', position: 1 },
  ]);
});

test('rechaza presets vacíos, demasiado extensos o con tipos desconocidos', () => {
  assert.equal(parsePresetSections([]), null);
  assert.equal(parsePresetSections([{ kind: 'unknown', title: 'Sección' }]), null);
  assert.equal(parsePresetSections([{ kind: 'prayer', title: '   ' }]), null);
  assert.equal(parsePresetSections(Array.from({ length: 21 }, () => ({ kind: 'custom', title: 'Sección' }))), null);
});
