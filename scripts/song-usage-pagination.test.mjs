import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { decodeSongUsageCursor, encodeSongUsageCursor, takeSongUsagePage } from '../lib/song-usage-pagination.ts';
import { buildSongUsagePageQuery } from '../lib/song-usage-page-query.ts';
import './song-usage-http.test.mjs';
import './song-usage-history.test.mjs';

const rows = Array.from({length: 123}, (_, index) => ({ eventSongId: index + 1, startsAt: 1_000 - Math.floor(index / 3), title: `row-${index + 1}` }));

test('paginación keyset conserva orden, no duplica y cubre todo el conjunto', () => {
  const seen = [];
  let cursor = null;
  for (;;) {
    const page = takeSongUsagePage(rows, cursor, 17);
    seen.push(...page.items);
    if (!page.nextCursor) break;
    cursor = decodeSongUsageCursor(page.nextCursor);
    assert.ok(cursor);
  }
  assert.equal(seen.length, rows.length);
  assert.equal(new Set(seen.map(row => row.eventSongId)).size, rows.length);
  assert.deepEqual(seen, [...rows].sort((a, b) => b.startsAt - a.startsAt || b.eventSongId - a.eventSongId));
});

test('cursor inválido no permite saltar silenciosamente a otra página', () => {
  assert.equal(decodeSongUsageCursor('not-a-cursor'), null);
  assert.equal(decodeSongUsageCursor(encodeSongUsageCursor({startsAt: 1_000, eventSongId: 9})).eventSongId, 9);
  assert.throws(() => encodeSongUsageCursor({startsAt: -1, eventSongId: 1}), /Invalid/);
});

test('el límite queda acotado y nunca cambia la fuente original', () => {
  const before = structuredClone(rows);
  assert.equal(takeSongUsagePage(rows, null, 500).items.length, 50);
  assert.equal(takeSongUsagePage(rows, null, 0).items.length, 1);
  assert.deepEqual(rows, before);
});

test('la consulta futura usa binds, keyset estable y límite acotado', () => {
  const first = buildSongUsagePageQuery(7, null, 500);
  assert.match(first.sql, /ORDER BY me\.starts_at DESC, es\.id DESC/);
  assert.match(first.sql, /LIMIT \?/);
  assert.deepEqual(first.params, [7, 51]);
  const next = buildSongUsagePageQuery(7, {startsAt: 1_000, eventSongId: 9}, 17);
  assert.match(next.sql, /me\.starts_at < \? OR \(me\.starts_at = \? AND es\.id < \?\)/);
  assert.deepEqual(next.params, [7, 1_000, 1_000, 9, 18]);
  assert.throws(() => buildSongUsagePageQuery(0, null), /Invalid/);
});

test('SQL real recorre todas las páginas, excluye ensayos/borradores y conserva resultados ausentes', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE ministry_events(id INTEGER PRIMARY KEY,title TEXT,kind TEXT,starts_at INTEGER,status TEXT);
      CREATE TABLE songs(id INTEGER PRIMARY KEY,published INTEGER,archived_at INTEGER,deleted_at INTEGER);
      INSERT INTO songs VALUES(1,1,NULL,NULL),(2,1,NULL,NULL);
      CREATE TABLE event_songs(id INTEGER PRIMARY KEY,event_id INTEGER,song_id INTEGER);
      CREATE TABLE event_song_outcomes(event_song_id INTEGER PRIMARY KEY,status TEXT);`);
    for (let id = 1; id <= 240; id++) {
      db.prepare('INSERT INTO ministry_events VALUES(?,?,?,?,?)').run(id, 'Actividad', id % 11 === 0 ? 'rehearsal' : 'service', 1800000000 - Math.floor(id / 4), id % 13 === 0 ? 'draft' : 'completed');
      db.prepare('INSERT INTO event_songs VALUES(?,?,?)').run(id, id, id % 7 === 0 ? 2 : 1);
      if (id % 3) db.prepare('INSERT INTO event_song_outcomes VALUES(?,?)').run(id, id % 2 ? 'performed' : 'skipped');
    }
    db.exec('PRAGMA query_only=ON');
    const expected = db.prepare(`SELECT es.id AS event_song_id, me.id AS event_id, me.title AS event_title, me.kind AS event_kind, me.starts_at, o.status AS outcome
      FROM event_songs es JOIN ministry_events me ON me.id=es.event_id LEFT JOIN event_song_outcomes o ON o.event_song_id=es.id
      WHERE es.song_id=1 AND me.status='completed' AND me.kind!='rehearsal' ORDER BY me.starts_at DESC, es.id DESC`).all();
    for (const limit of [1, 17, 50]) {
      const actual = [];
      let cursor = null;
      for (let step = 0; step <= expected.length; step++) {
        const query = buildSongUsagePageQuery(1, cursor, limit);
        const result = db.prepare(query.sql).all(...query.params);
        const page = result.slice(0, limit);
        actual.push(...page);
        if (result.length <= limit) break;
        const last = page.at(-1);
        cursor = decodeSongUsageCursor(encodeSongUsageCursor({ startsAt: last.starts_at, eventSongId: last.event_song_id }));
      }
      assert.deepEqual(actual, expected);
      assert.equal(new Set(actual.map(row => row.event_song_id)).size, expected.length);
    }
    const empty = buildSongUsagePageQuery(999, null);
    assert.deepEqual(db.prepare(empty.sql).all(...empty.params), []);
    const filtered = buildSongUsagePageQuery(1, null, 50, { from: 1799999970, to: 1799999980, kind: 'service' });
    assert.deepEqual(db.prepare(filtered.sql).all(...filtered.params), expected.filter(row => row.starts_at >= 1799999970 && row.starts_at <= 1799999980).slice(0, 51));
  } finally { db.close(); }
});

test('límites y cursores no finitos se rechazan antes de consultar', () => {
  for (const limit of [NaN, Infinity, -Infinity]) assert.throws(() => buildSongUsagePageQuery(1, null, limit));
  assert.throws(() => buildSongUsagePageQuery(1, { startsAt: NaN, eventSongId: 1 }));
  assert.equal(decodeSongUsageCursor('a'.repeat(257)), null);
  assert.equal(decodeSongUsageCursor('%%%'), null);
});

test('la ruta local mantiene las barreras de lectura y no expone caché', () => {
  const route = fs.readFileSync(path.join(process.cwd(), 'app/api/statistics/song-usage/route.ts'), 'utf8');
  assert.match(route, /getAccessContext\(\{ request \}\)/);
  assert.match(route, /}, 401/);
  assert.match(route, /}, 403/);
  assert.match(route, /Cursor no válido/);
  assert.match(route, /Cache-Control.*private, no-store/);
  assert.doesNotMatch(route, /\.run\(|\.batch\(|INSERT|UPDATE|DELETE/i);
});
import './song-usage-effects.test.mjs';
