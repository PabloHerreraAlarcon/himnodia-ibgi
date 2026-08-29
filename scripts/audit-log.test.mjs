import assert from 'node:assert/strict';
import test from 'node:test';
import { auditActionsForCategory, describeAudit } from '../lib/audit.ts';
import { buildSongAuditChanges } from '../lib/song-audit.ts';

test('translates known audit actions into clear Spanish', () => {
  const event = describeAudit('song.updated', JSON.stringify({ title: 'Contempla a Dios' }));
  assert.equal(event.category, 'songs');
  assert.equal(event.title, 'Editó una alabanza');
  assert.match(event.summary, /Contempla a Dios/);
});

test('only exposes explicitly allowed audit detail fields', () => {
  const event = describeAudit('user.permissions_updated', JSON.stringify({
    previousRole: 'musician',
    role: 'coordinator',
    password: 'never-show-this',
    token: 'never-show-this-either',
    lyrics: 'private content',
  }));
  assert.deepEqual(event.facts, [
    { label: 'Rol anterior', value: 'Músico' },
    { label: 'Rol nuevo', value: 'Coordinador' },
  ]);
  assert.doesNotMatch(JSON.stringify(event), /never-show|private content/);
});

test('keeps access filtering separate from content changes', () => {
  const accessActions = auditActionsForCategory('access');
  assert.deepEqual(accessActions.sort(), ['auth.login_succeeded', 'auth.logout']);
  assert.equal(auditActionsForCategory('songs').includes('song.updated'), true);
  assert.equal(accessActions.includes('song.updated'), false);
});

test('unknown actions receive a safe generic description', () => {
  const event = describeAudit('future.action', '{"rawSecret":"hidden"}');
  assert.equal(event.title, 'Registró una acción');
  assert.deepEqual(event.facts, []);
});

test('describes exact hymn fields without exposing private content', () => {
  const event = describeAudit('song.updated', JSON.stringify({
    title: 'Contempla a Dios',
    changes: [
      { field: 'musicalKey', kind: 'value', before: 'C', after: 'D' },
      { field: 'timeSignature', kind: 'value', before: '4/4', after: '4/4 lento' },
      { field: 'lyrics', kind: 'content', before: 'secret old lyrics', after: 'secret new lyrics' },
      { field: 'directorNotes', kind: 'value', before: 'private note', after: 'another private note' },
    ],
    resources: { added: 1, updated: 0, removed: 0 },
  }));
  assert.equal(event.summary, 'Contempla a Dios: 5 cambios registrados.');
  assert.deepEqual(event.facts, [
    { label: 'Tonalidad', value: 'C → D' },
    { label: 'Compás', value: '4/4 → 4/4 lento' },
    { label: 'Letra', value: 'Actualizada' },
    { label: 'Notas privadas del director', value: 'Actualizada' },
    { label: 'Recursos', value: '1 añadidos' },
  ]);
  assert.doesNotMatch(JSON.stringify(event), /secret old|secret new|private note/);
});

test('recovers affected hymn names from historical research batches', () => {
  const event = describeAudit('song.research_batch_added', JSON.stringify({ outcomes: [
    { id: 82, title: 'Él vive hoy', matched: true, sources: 2 },
    { id: 83, title: 'Él es digno', matched: true, sources: 2 },
  ] }));
  assert.equal(event.summary, 'Se actualizaron 2 fichas: Él vive hoy, Él es digno.');
  assert.deepEqual(event.facts, [{ label: 'Alabanzas afectadas', value: 'Él vive hoy · Él es digno' }]);
});

test('computes metadata differences and masks content values at the source', () => {
  const base = {
    title:'Himno',originalTitle:null,year:2020,authors:'Autor',translator:null,category:'hymn',themes:'Gracia',history:'old history',directorNotes:'private old',requiresAttention:false,instrumentation:'Músicos',scripture:'Salmo 1',musicalKey:'C',timeSignature:'4/4',bpm:80,lyrics:'old lyrics',youtubeUrl:null,researchSources:'[]',
  };
  const changes = buildSongAuditChanges(base, { ...base, musicalKey:'D', lyrics:'new lyrics', directorNotes:'private new' });
  assert.deepEqual(changes, [
    { field:'directorNotes', kind:'content', before:true, after:true },
    { field:'musicalKey', kind:'value', before:'C', after:'D' },
    { field:'lyrics', kind:'content', before:true, after:true },
  ]);
  assert.doesNotMatch(JSON.stringify(changes), /old lyrics|new lyrics|private old|private new/);
});

test('describe la creación, aplicación y eliminación de presets compartidos', () => {
  const created = describeAudit('event_section_preset.created', JSON.stringify({
    name: 'Culto habitual',
    sections: 6,
  }));
  const applied = describeAudit('event_section_preset.applied', JSON.stringify({
    name: 'Culto habitual',
    eventTitle: 'Culto general',
    sections: 6,
  }));
  const removed = describeAudit('event_section_preset.removed', JSON.stringify({
    name: 'Culto habitual',
  }));

  assert.equal(created.title, 'Guardó un preset de programa');
  assert.deepEqual(created.facts, [{ label: 'Secciones', value: '6' }]);
  assert.equal(applied.title, 'Aplicó un preset de programa');
  assert.match(applied.summary, /Culto general/);
  assert.equal(removed.title, 'Eliminó un preset de programa');
});
