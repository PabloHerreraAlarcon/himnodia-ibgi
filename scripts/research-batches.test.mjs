import assert from 'node:assert/strict';
import test from 'node:test';
import * as worshipBatches from '../lib/worship-research-batches.ts';

test('los nueve lotes de adoración permanecen centralizados y verificables', () => {
  const entries = Object.entries(worshipBatches).sort(([a], [b]) => a.localeCompare(b));
  assert.equal(entries.length, 9);

  const ids = new Set();
  for (const [name, batch] of entries) {
    assert.match(name, /^worshipResearchBatch[1-9]$/);
    assert.ok(batch.length > 0);
    for (const item of batch) {
      assert.equal(ids.has(item.id), false, `ID duplicado en investigación de adoración: ${item.id}`);
      ids.add(item.id);
      assert.ok(item.title.trim());
      assert.ok(item.history.trim());
      assert.ok(item.scripture.trim());
      assert.ok(item.sources.length > 0);
      for (const source of item.sources) assert.equal(new URL(source.url).protocol, 'https:');
    }
  }
});
