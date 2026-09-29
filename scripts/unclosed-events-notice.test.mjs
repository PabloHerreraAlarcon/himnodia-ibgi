import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { formatUnclosedEventDate, unclosedEventDestination } from '../lib/unclosed-events.ts';

test('formatUnclosedEventDate formatea fechas correctamente en español de Chile', () => {
  const formatted = formatUnclosedEventDate('2026-08-30T15:00:00.000Z');
  assert.equal(formatted.includes('Domingo'), true);
  assert.equal(formatted.includes('30'), true);
  assert.equal(formatted.includes('agosto'), true);
  assert.equal(formatted.includes('2026'), true);
});

test('enlaces de destino distinguen eventos publicados de borradores', () => {
  const publishedEvt = {
    id: 1,
    slug: '2026-08-30-1',
    status: 'published',
  };
  const draftEvt = {
    id: 2,
    slug: '2026-09-06-2',
    status: 'draft',
  };

  assert.equal(unclosedEventDestination(publishedEvt), '/repertorio/2026-08-30-1/confirmar');
  assert.equal(unclosedEventDestination(draftEvt), '/repertorio/2026-09-06-2');
});

test('consulta de cultos sin cerrar filtra ensayos, cancelados, finalizados y futuros', t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());

  db.exec(`
    CREATE TABLE ministry_events (
      id INTEGER PRIMARY KEY,
      title TEXT,
      kind TEXT,
      status TEXT,
      starts_at INTEGER
    );
    CREATE TABLE event_songs (
      id INTEGER PRIMARY KEY,
      event_id INTEGER
    );
  `);

  const now = 1788000000; // Reference timestamp

  // 1. Past published service (SHOULD BE INCLUDED)
  db.exec(`INSERT INTO ministry_events VALUES (1, 'Culto general', 'service', 'published', ${now - 86400});`);
  db.exec(`INSERT INTO event_songs VALUES (101, 1), (102, 1), (103, 1);`);

  // 2. Past completed service (SHOULD BE EXCLUDED)
  db.exec(`INSERT INTO ministry_events VALUES (2, 'Culto general cerrado', 'service', 'completed', ${now - 172800});`);
  db.exec(`INSERT INTO event_songs VALUES (104, 2);`);

  // 3. Past cancelled service (SHOULD BE EXCLUDED)
  db.exec(`INSERT INTO ministry_events VALUES (3, 'Culto cancelado', 'service', 'cancelled', ${now - 259200});`);

  // 4. Past rehearsal (SHOULD BE EXCLUDED)
  db.exec(`INSERT INTO ministry_events VALUES (4, 'Ensayo semanal', 'rehearsal', 'published', ${now - 86400});`);

  // 5. Future service (SHOULD BE EXCLUDED)
  db.exec(`INSERT INTO ministry_events VALUES (5, 'Culto futuro', 'service', 'published', ${now + 86400});`);

  // 6. Past draft service (SHOULD BE INCLUDED)
  db.exec(`INSERT INTO ministry_events VALUES (6, 'Culto borrador pasado', 'service', 'draft', ${now - 50000});`);

  const query = `
    SELECT me.id, me.title, me.kind, me.status, me.starts_at, count(es.id) as song_count
    FROM ministry_events me
    LEFT JOIN event_songs es ON es.event_id = me.id
    WHERE me.kind != 'rehearsal'
      AND me.status != 'completed'
      AND me.status != 'cancelled'
      AND me.starts_at <= ?
    GROUP BY me.id, me.title, me.kind, me.status, me.starts_at
    ORDER BY me.starts_at DESC
  `;

  const rows = db.prepare(query).all(now);

  assert.equal(rows.length, 2);
  // Event 6 is more recent than event 1
  assert.equal(rows[0].id, 6);
  assert.equal(rows[0].status, 'draft');
  assert.equal(rows[0].song_count, 0);

  assert.equal(rows[1].id, 1);
  assert.equal(rows[1].status, 'published');
  assert.equal(rows[1].song_count, 3);
});
