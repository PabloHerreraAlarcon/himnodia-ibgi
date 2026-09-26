import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import {
  RETENTION_WINDOW_DAYS,
  RETENTION_WINDOW_MS,
  parseCleanupReview,
  parseCleanupDetails,
  computeRetentionBudget,
  listCleanupReview,
} from '../lib/cleanup-review.ts';

test('1. constante de retención fija la ventana obligatoria en exactamente 30 días', () => {
  assert.equal(RETENTION_WINDOW_DAYS, 30);
  assert.equal(RETENTION_WINDOW_MS, 30 * 24 * 60 * 60 * 1000);
});

test('2. manifiesto heredado resource_cleanup_v1 (array simple) preserva claves y clasifica antigüedad desconocida sin inventar fechas', () => {
  const job = { key: 'resource_cleanup_v1:test-uuid', value: '["song-12/score.pdf", "song-12/audio.mp3"]' };
  const keys = parseCleanupReview(job);
  assert.deepEqual(keys, ['song-12/score.pdf', 'song-12/audio.mp3']);

  const details = parseCleanupDetails(job);
  assert.equal(details.valid, true);
  assert.deepEqual(details.keys, ['song-12/score.pdf', 'song-12/audio.mp3']);
  assert.equal(details.retiredAt, null);
  assert.equal(details.minReviewDate, null);
  assert.equal(details.retentionStatus, 'unknown_age');
  assert.equal(details.daysRemaining, null);
  assert.match(details.origin, /Edición de recursos/);
});

test('3. manifiesto heredado song_file_cleanup_v1 preserva título y clasifica antigüedad desconocida sin inventar fechas', () => {
  const job = { key: 'song_file_cleanup_v1:42', value: JSON.stringify({ title: 'Sublime Gracia', objectKeys: ['hymn-42/sheet.pdf'] }) };
  const keys = parseCleanupReview(job);
  assert.deepEqual(keys, ['hymn-42/sheet.pdf']);

  const details = parseCleanupDetails(job);
  assert.equal(details.valid, true);
  assert.equal(details.title, 'Sublime Gracia');
  assert.equal(details.retiredAt, null);
  assert.equal(details.minReviewDate, null);
  assert.equal(details.retentionStatus, 'unknown_age');
  assert.equal(details.daysRemaining, null);
  assert.match(details.origin, /Ficha de himno #42/);
  assert.match(details.origin, /Sublime Gracia/);
});

test('4. manifiesto reciente dentro de los 30 días se clasifica como in_retention con días restantes', () => {
  const now = Date.parse('2026-09-24T12:00:00.000Z');
  const retiredAtMs = now - 5 * 24 * 60 * 60 * 1000; // retirado hace 5 días
  const job = {
    key: 'resource_cleanup_v1:recent-edit',
    value: JSON.stringify({ keys: ['old-file.pdf'], retiredAt: retiredAtMs, reason: 'resource.replaced' }),
  };

  const keys = parseCleanupReview(job);
  assert.deepEqual(keys, ['old-file.pdf']);

  const details = parseCleanupDetails(job, now);
  assert.equal(details.valid, true);
  assert.equal(details.retiredAt, new Date(retiredAtMs).toISOString());
  assert.equal(details.minReviewDate, new Date(retiredAtMs + RETENTION_WINDOW_MS).toISOString());
  assert.equal(details.retentionStatus, 'in_retention');
  assert.equal(details.daysRemaining, 25);
});

test('5. manifiesto que superó los 30 días se clasifica como review_eligible sin días restantes', () => {
  const now = Date.parse('2026-09-24T12:00:00.000Z');
  const retiredAtMs = now - 35 * 24 * 60 * 60 * 1000; // retirado hace 35 días
  const job = {
    key: 'song_file_cleanup_v1:99',
    value: JSON.stringify({ title: 'Himno Antiguo', objectKeys: ['hymn-99/lead.pdf'], retiredAt: retiredAtMs }),
  };

  const details = parseCleanupDetails(job, now);
  assert.equal(details.valid, true);
  assert.equal(details.retentionStatus, 'review_eligible');
  assert.equal(details.daysRemaining, 0);
  assert.equal(details.minReviewDate, new Date(retiredAtMs + RETENTION_WINDOW_MS).toISOString());
});

test('6. manifiesto inválido o corrupto se marca como no válido y no interpretable', () => {
  const corruptJob = { key: 'resource_cleanup_v1:broken', value: '{bad-json' };
  const details = parseCleanupDetails(corruptJob);
  assert.equal(details.valid, false);
  assert.equal(details.keys, null);
  assert.equal(details.retentionStatus, 'unknown_age');
  assert.match(details.origin, /no interpretable/i);
});

test('7. computeRetentionBudget calcula métricas de inventario, archivos desvinculados y presupuestos', () => {
  const sampleItems = [
    { files: 3, protectedFiles: 1, retentionStatus: 'in_retention' },
    { files: 2, protectedFiles: 0, retentionStatus: 'review_eligible' },
    { files: 1, protectedFiles: 1, retentionStatus: 'unknown_age' },
  ];
  const budget = computeRetentionBudget(sampleItems);
  assert.equal(budget.totalJobs, 3);
  assert.equal(budget.totalFiles, 6);
  assert.equal(budget.protectedFiles, 2);
  assert.equal(budget.unreferencedFiles, 4);
  assert.equal(budget.inRetentionJobs, 1);
  assert.equal(budget.reviewEligibleJobs, 1);
  assert.equal(budget.unknownAgeJobs, 1);
  assert.equal(budget.retentionWindowDays, 30);
  assert.match(budget.safePolicyNote, /nunca elimina archivos/i);
});

test('8. garantía de conservación: cleanup-review y page de limpiezas carecen de capacidades de borrado físico', () => {
  for (const path of ['lib/cleanup-review.ts', 'app/admin/limpiezas/page.tsx']) {
    const text = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /R2Bucket|\.delete\(|finalizeEmptyCleanupJob|queueFileRetention/);
  }
});

test('9. listCleanupReview integra consulta acotada, presupuesto de 30 días y preserva aislamiento', async () => {
  const sqlite = new DatabaseSync(':memory:');
  const binding = {
    prepare(query) {
      let args = [];
      return {
        bind(...values) {
          args = values;
          return this;
        },
        async all() {
          return { results: sqlite.prepare(query).all(...args) };
        },
      };
    },
  };

  try {
    sqlite.exec(`
      CREATE TABLE app_meta(key TEXT PRIMARY KEY, value TEXT);
      CREATE TABLE resources(object_key TEXT);
      CREATE TABLE study_materials(object_key TEXT);
    `);

    const now = Date.parse('2026-09-24T12:00:00.000Z');
    const recentTime = now - 10 * 24 * 60 * 60 * 1000; // 10 días atrás (in_retention)
    const oldTime = now - 40 * 24 * 60 * 60 * 1000; // 40 días atrás (review_eligible)

    // Job 1: reciente (en retención, 20 días restantes)
    sqlite.prepare('INSERT INTO app_meta VALUES(?,?)').run(
      'resource_cleanup_v1:job-recent',
      JSON.stringify({ keys: ['recent.pdf'], retiredAt: recentTime, reason: 'resource.replaced' })
    );

    // Job 2: antiguo (+30 días cumplidos, elegible)
    sqlite.prepare('INSERT INTO app_meta VALUES(?,?)').run(
      'song_file_cleanup_v1:100',
      JSON.stringify({ title: 'Castillo Fuerte', objectKeys: ['castle.pdf', 'profiles/pastor.webp'], retiredAt: oldTime })
    );

    // Job 3: heredado sin fecha (antigüedad desconocida)
    sqlite.prepare('INSERT INTO app_meta VALUES(?,?)').run(
      'resource_cleanup_v1:job-legacy',
      JSON.stringify(['legacy.mp3'])
    );

    // Referencia viva para recent.pdf
    sqlite.exec("INSERT INTO resources VALUES('recent.pdf')");

    const result = await listCleanupReview(binding, '', now);

    assert.equal(result.jobs.length, 3);
    assert.equal(result.nextCursor, null);

    const jobRecent = result.jobs.find(j => j.id.includes('job-recent'));
    assert.ok(jobRecent);
    assert.equal(jobRecent.retentionStatus, 'in_retention');
    assert.equal(jobRecent.daysRemaining, 20);
    assert.equal(jobRecent.files, 1);
    assert.equal(jobRecent.protectedFiles, 1); // protegido por resources

    const jobOld = result.jobs.find(j => j.id.includes('100'));
    assert.ok(jobOld);
    assert.equal(jobOld.retentionStatus, 'review_eligible');
    assert.equal(jobOld.daysRemaining, 0);
    assert.equal(jobOld.files, 2);
    assert.equal(jobOld.protectedFiles, 1); // protegido por profiles/* avatar
    assert.equal(jobOld.title, 'Castillo Fuerte');

    const jobLegacy = result.jobs.find(j => j.id.includes('job-legacy'));
    assert.ok(jobLegacy);
    assert.equal(jobLegacy.retentionStatus, 'unknown_age');
    assert.equal(jobLegacy.retiredAt, null);
    assert.equal(jobLegacy.minReviewDate, null);
    assert.equal(jobLegacy.daysRemaining, null);

    // Verificación del presupuesto integrado
    assert.equal(result.budget.totalJobs, 3);
    assert.equal(result.budget.totalFiles, 4);
    assert.equal(result.budget.protectedFiles, 2);
    assert.equal(result.budget.unreferencedFiles, 2);
    assert.equal(result.budget.inRetentionJobs, 1);
    assert.equal(result.budget.reviewEligibleJobs, 1);
    assert.equal(result.budget.unknownAgeJobs, 1);
    assert.equal(result.budget.retentionWindowDays, 30);
  } finally {
    sqlite.close();
  }
});
