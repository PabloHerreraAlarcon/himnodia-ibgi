import assert from 'node:assert/strict';
import './fresh-schema.test.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

test('Drizzle y migraciones conservan tipos, obligatoriedad y relaciones declaradas',()=>{
  const result=JSON.parse(execFileSync(process.execPath,['--experimental-strip-types',fileURLToPath(new URL('./compare-schema.mjs',import.meta.url))],{encoding:'utf8'}));
  assert.ok(result.checkedForeignKeys>=36);
  assert.deepEqual(result.foreignKeyDifferences,[]);
  assert.deepEqual(result.columnDifferences,[]);
  assert.deepEqual(result.defaultDifferences,[]);
  assert.deepEqual(result.checkDifferences,[]);
  assert.ok(result.checkedIndexes>=29);
  assert.deepEqual(result.indexesRequiringExpressionReview,[]);
  assert.deepEqual(result.indexDifferences,[]);
  assert.equal(result.productionQueries,0);
  assert.equal(result.initializerTablesCompared,23);
  assert.deepEqual(result.initializerCheckDifferences,[{
    table:'ministry_events',initializer:["assignment_modein('fixed','song')"],migrations:[],
  }]);
  // Known compatibility omissions are reported, not silently applied to databases.
  assert.ok(result.differences.every(table=>table.missingInSql.length===0));
});

test('0022 real conserva catálogo sintético y elimina ordenamiento temporal',()=>{
  const result=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('./measure-active-song-index.mjs',import.meta.url))],{encoding:'utf8'}));
  assert.equal(result.equalResults,true);
  assert.equal(result.productionQueries,0);
  assert.ok(result.returnedRows>0);
  assert.match(result.afterPlan,/idx_songs_active_title/);
  assert.doesNotMatch(result.afterPlan,/TEMP B-TREE/);
});
