import assert from 'node:assert/strict';
import test from 'node:test';
import { auditActionsForCategory, describeAudit } from '../lib/audit.ts';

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
