import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

test('snapshot 0016: diferencias con serializador actual permanecen explícitas', () => {
  const report = JSON.parse(execFileSync(process.execPath, [
    '--experimental-strip-types', fileURLToPath(new URL('./inspect-drizzle-baseline.mjs', import.meta.url)),
  ], { encoding: 'utf8', timeout: 30000 }));
  assert.equal(report.writes, 0);
  assert.deepEqual(report.changes, [
    {table:'ministry_events',field:'columns',name:'is_historical_record',change:'added'},
    {table:'songs',field:'indexes',name:'idx_songs_archived_at_created_at',change:'added'},
    {table:'songs',field:'indexes',name:'idx_songs_active_title',change:'added'},
    {table:'users',field:'columns',name:'musical_status',change:'added'},
  ]);
});

test('paridad de esquema: no admite desviaciones nuevas respecto de compatibilidad documentada', () => {
  // The comparator creates only an in-memory SQLite database. Do not run
  // drizzle-kit or Wrangler migrations here, and do not infer applied status.
  const report = JSON.parse(execFileSync(process.execPath, [
    '--experimental-strip-types', fileURLToPath(new URL('./compare-schema.mjs', import.meta.url)),
  ], { encoding: 'utf8', timeout: 30000 }));
  for (const field of ['foreignKeyDifferences', 'columnDifferences', 'defaultDifferences',
    'checkDifferences', 'indexDifferences', 'indexesRequiringExpressionReview']) {
    assert.deepEqual(report[field], [], field);
  }
  assert.equal(report.productionQueries, 0);
  assert.ok(report.checkedForeignKeys >= 36);
  assert.ok(report.checkedIndexes >= 30);
  // Explicit compatibility debt, NOT a certification of complete parity.
  // Remove entries only after resolving their migration/runtime implications.
  assert.deepEqual(report.differences, [
    { table: 'ministry_events', missingInDrizzle: ['designation_write_token', 'attendance_write_token'],
      missingInSql: [], indexesOnlySql: [], indexesOnlyDrizzle: [] },
    { table: 'songs', missingInDrizzle: ['edit_token'], missingInSql: [],
      indexesOnlySql: [], indexesOnlyDrizzle: [] },
  ]);
  assert.deepEqual(report.initializerCheckDifferences, [
    { table: 'ministry_events', initializer: ["assignment_modein('fixed','song')"], migrations: [] },
  ]);
  assert.deepEqual(report.unjournaled, [
    '0017_add_musical_status.sql', '0018_add_is_historical_record.sql',
    '0019_designation_write_token.sql', '0020_attendance_write_token.sql',
    '0021_song_edit_token.sql', '0022_active_songs_title_index.sql',
  ]);
});
