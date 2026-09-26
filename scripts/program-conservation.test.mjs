import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { saveDesignations } from '../lib/save-designations.ts';
import { saveAttendance } from '../lib/save-attendance.ts';

function createProgramFixture(t) {
  const sqlite = new DatabaseSync(':memory:');
  t.after(() => sqlite.close());

  sqlite.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE users (
      id TEXT PRIMARY KEY,
      first_name TEXT,
      last_name TEXT,
      musical_code TEXT,
      musical_status TEXT,
      status TEXT
    );

    CREATE TABLE ministry_events (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      assignment_mode TEXT NOT NULL DEFAULT 'fixed',
      starts_at INTEGER NOT NULL,
      ends_at INTEGER,
      status TEXT NOT NULL DEFAULT 'published',
      is_historical_record INTEGER NOT NULL DEFAULT 0,
      designation_write_token TEXT NOT NULL DEFAULT '',
      attendance_write_token TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL DEFAULT 0,
      updated_at INTEGER NOT NULL DEFAULT 0,
      updated_by TEXT NOT NULL DEFAULT 'system'
    );

    CREATE TABLE songs (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT,
      category TEXT NOT NULL DEFAULT 'hymn',
      published INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE event_sections (
      id INTEGER PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES ministry_events(id),
      title TEXT NOT NULL,
      position INTEGER NOT NULL
    );

    CREATE TABLE event_songs (
      id INTEGER PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES ministry_events(id),
      section_id INTEGER REFERENCES event_sections(id),
      song_id INTEGER NOT NULL REFERENCES songs(id),
      position INTEGER NOT NULL,
      notes TEXT
    );

    CREATE TABLE event_assignments (
      event_id INTEGER NOT NULL REFERENCES ministry_events(id),
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE event_song_settings (
      event_song_id INTEGER PRIMARY KEY REFERENCES event_songs(id) ON DELETE CASCADE,
      voice_count INTEGER NOT NULL DEFAULT 4,
      override_instruments INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE event_song_assignments (
      event_song_id INTEGER NOT NULL REFERENCES event_songs(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL,
      role TEXT NOT NULL,
      position INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE event_song_outcomes (
      event_song_id INTEGER PRIMARY KEY REFERENCES event_songs(id) ON DELETE CASCADE,
      status TEXT NOT NULL,
      recorded_by TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE event_attendance (
      event_id INTEGER NOT NULL REFERENCES ministry_events(id),
      user_id TEXT NOT NULL,
      status TEXT NOT NULL,
      recorded_by TEXT NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE audit_log (
      actor_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      details TEXT,
      created_at INTEGER NOT NULL
    );
  `);

  // Seed users
  sqlite.exec(`
    INSERT INTO users (id, first_name, last_name, status) VALUES
      ('u_admin', 'Admin', 'User', 'active'),
      ('u_singer1', 'Ana', 'Voz', 'active'),
      ('u_singer2', 'Beatriz', 'Voz', 'active'),
      ('u_singer3', 'Carlos', 'Voz', 'active'),
      ('u_piano', 'Pedro', 'Piano', 'active'),
      ('u_drums', 'David', 'Bateria', 'active'),
      ('u_bass', 'Bernardo', 'Bajo', 'active'),
      ('u_brass', 'Bruno', 'Bronce', 'active'),
      ('u_mandolin', 'Maria', 'Mandolina', 'active'),
      ('u_guitar', 'Gabriel', 'Guitarra', 'active');
  `);

  // Seed songs
  sqlite.exec(`
    INSERT INTO songs (id, title, author) VALUES
      (100, 'Sublime Gracia', 'John Newton'),
      (200, 'Castillo Fuerte', 'Martin Lutero'),
      (300, 'Grande es tu Fidelidad', 'Thomas Chisholm'),
      (400, 'Cuan Grande es El', 'Stuart Hine');
  `);

  // Seed ministry event
  sqlite.exec(`
    INSERT INTO ministry_events (id, title, assignment_mode, starts_at, ends_at, status, designation_write_token, attendance_write_token)
    VALUES (1, 'Culto Dominical', 'fixed', 1788703200, 1788710400, 'published', 'desig-token-1', 'att-token-1');
  `);

  // Seed sections
  sqlite.exec(`
    INSERT INTO event_sections (id, event_id, title, position) VALUES
      (1, 1, 'Apertura', 0),
      (2, 1, 'Mensaje', 3);
  `);

  // Seed event songs (entries 10, 20, 30)
  sqlite.exec(`
    INSERT INTO event_songs (id, event_id, section_id, song_id, position, notes) VALUES
      (10, 1, 1, 100, 1, 'Nota alabanza 1'),
      (20, 1, 1, 200, 2, 'Nota alabanza 2'),
      (30, 1, 2, 300, 4, 'Nota alabanza 3');
  `);

  // Seed song settings
  sqlite.exec(`
    INSERT INTO event_song_settings (event_song_id, voice_count, override_instruments) VALUES
      (10, 2, 0),
      (20, 3, 1),
      (30, 1, 0);
  `);

  // Seed song assignments
  sqlite.exec(`
    INSERT INTO event_song_assignments (event_song_id, user_id, role, position) VALUES
      (10, 'u_singer1', 'voice_1', 0),
      (10, 'u_singer2', 'voice_2', 1),
      (20, 'u_singer1', 'voice_1', 0),
      (20, 'u_singer3', 'voice_2', 1),
      (20, 'u_piano', 'piano', 0),
      (30, 'u_singer2', 'voice_1', 0);
  `);

  // Seed song outcomes
  sqlite.exec(`
    INSERT INTO event_song_outcomes (event_song_id, status, recorded_by, updated_at) VALUES
      (10, 'performed', 'u_admin', 1788710000),
      (20, 'performed', 'u_admin', 1788710000);
  `);

  // Seed event assignments (base and seating)
  sqlite.exec(`
    INSERT INTO event_assignments (event_id, user_id, role, position) VALUES
      (1, 'u_piano', 'piano', 0),
      (1, 'u_drums', 'drums', 1),
      (1, 'u_bass', 'bass', 2),
      (1, 'u_brass', 'brass', 0),
      (1, 'u_mandolin', 'mandolin', 0),
      (1, 'u_guitar', 'other', 0);
  `);

  // Seed event attendance
  sqlite.exec(`
    INSERT INTO event_attendance (event_id, user_id, status, recorded_by, updated_at) VALUES
      (1, 'u_singer1', 'present', 'u_admin', 1788703500),
      (1, 'u_piano', 'present', 'u_admin', 1788703500),
      (1, 'u_drums', 'absent', 'u_admin', 1788703500);
  `);

  // Seed initial audit log
  sqlite.exec(`
    INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at)
    VALUES ('u_admin', 'ministry_event.created', 'ministry_event', '1', '{}', 1788700000);
  `);

  const d1Adapter = {
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        run() {
          const result = sqlite.prepare(sql).run(...params);
          return { meta: { changes: Number(result.changes) } };
        },
      };
    },
    async batch(statements) {
      sqlite.exec('BEGIN');
      try {
        const results = statements.map(s => s.run());
        sqlite.exec('COMMIT');
        return results;
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };

  const getSnapshot = () => ({
    baseAssignments: sqlite.prepare("SELECT * FROM event_assignments WHERE role IN ('piano','drums','bass') ORDER BY role, user_id").all(),
    seatingAssignments: sqlite.prepare("SELECT * FROM event_assignments WHERE role IN ('brass','mandolin','other') ORDER BY role, user_id").all(),
    songSettings: sqlite.prepare('SELECT * FROM event_song_settings ORDER BY event_song_id').all(),
    songAssignments: sqlite.prepare('SELECT * FROM event_song_assignments ORDER BY event_song_id, role, user_id').all(),
    songOutcomes: sqlite.prepare('SELECT * FROM event_song_outcomes ORDER BY event_song_id').all(),
    attendance: sqlite.prepare('SELECT * FROM event_attendance ORDER BY user_id').all(),
    tokens: sqlite.prepare('SELECT designation_write_token, attendance_write_token FROM ministry_events WHERE id=1').get(),
  });

  return { sqlite, db: d1Adapter, getSnapshot };
}

test('reordenar programa conserva valores y relaciones de canciones, voces, base, distribución y asistencia', async t => {
  const { sqlite, db, getSnapshot } = createProgramFixture(t);
  const before = getSnapshot();

  // New order: Section 2 (pos 0), Song 30 (pos 1), Section 1 (pos 2), Song 20 (pos 3), Song 10 (pos 4)
  const newOrder = [
    { type: 'section', id: 2, position: 0 },
    { type: 'song', id: 30, position: 1 },
    { type: 'section', id: 1, position: 2 },
    { type: 'song', id: 20, position: 3 },
    { type: 'song', id: 10, position: 4 },
  ];

  // Execute batch ordering update identically to route
  const statements = newOrder.map(item =>
    item.type === 'section'
      ? db.prepare('UPDATE event_sections SET position=? WHERE id=?').bind(item.position, item.id)
      : db.prepare('UPDATE event_songs SET position=? WHERE id=?').bind(item.position, item.id),
  );
  statements.push(
    db.prepare('INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind('u_admin', 'ministry_event.program_reordered', 'ministry_event', '1', JSON.stringify({ items: newOrder.map(i => `${i.type}:${i.id}`) }), 1788705000),
  );
  await db.batch(statements);

  // Assert positions changed
  const songsPositions = sqlite.prepare('SELECT id, position FROM event_songs ORDER BY id').all().map(r => ({ ...r }));
  assert.deepEqual(songsPositions, [
    { id: 10, position: 4 },
    { id: 20, position: 3 },
    { id: 30, position: 1 },
  ]);

  // Assert ALL related data is 100% IDENTICAL
  const after = getSnapshot();
  assert.deepEqual(after.baseAssignments, before.baseAssignments);
  assert.deepEqual(after.seatingAssignments, before.seatingAssignments);
  assert.deepEqual(after.songSettings, before.songSettings);
  assert.deepEqual(after.songAssignments, before.songAssignments);
  assert.deepEqual(after.songOutcomes, before.songOutcomes);
  assert.deepEqual(after.attendance, before.attendance);
  assert.deepEqual(after.tokens, before.tokens);

  // Assert foreign keys are completely intact
  assert.deepEqual(sqlite.prepare('PRAGMA foreign_key_check').all(), []);
});

test('conflicto o fallo al reordenar revierte posiciones y conserva integridad', async t => {
  const { sqlite, db, getSnapshot } = createProgramFixture(t);
  const before = getSnapshot();
  const initialPositions = sqlite.prepare('SELECT id, position FROM event_songs ORDER BY id').all();

  // Simulate trigger failure during batch
  sqlite.exec("CREATE TRIGGER fail_order BEFORE UPDATE ON event_songs WHEN NEW.id=20 BEGIN SELECT RAISE(ABORT, 'order failure'); END;");

  const statements = [
    db.prepare('UPDATE event_songs SET position=? WHERE id=?').bind(0, 10),
    db.prepare('UPDATE event_songs SET position=? WHERE id=?').bind(1, 20),
  ];

  await assert.rejects(db.batch(statements), /order failure/);

  // Entire transaction rolled back
  assert.deepEqual(sqlite.prepare('SELECT id, position FROM event_songs ORDER BY id').all(), initialPositions);
  assert.deepEqual(getSnapshot(), before);
});

test('añadir canción al programa conserva canciones previas, asignaciones y asistencia, y previene sobrescritura obsoleta de designaciones', async t => {
  const { sqlite, db, getSnapshot } = createProgramFixture(t);
  const before = getSnapshot();

  // Add song 400 as entry 40
  const maxPos = sqlite.prepare('SELECT max(position) as m FROM event_songs WHERE event_id=1').get().m;
  sqlite.exec(`
    INSERT INTO event_songs (id, event_id, section_id, song_id, position, notes)
    VALUES (40, 1, 2, 400, ${maxPos + 1}, 'Nota alabanza 4');
    INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at)
    VALUES ('u_admin', 'event_song.added', 'ministry_event', '1', '{"eventSongId":40,"songId":400}', 1788706000);
  `);

  // Existing songs' data must be 100% preserved
  const afterAdd = getSnapshot();
  assert.deepEqual(afterAdd.baseAssignments, before.baseAssignments);
  assert.deepEqual(afterAdd.seatingAssignments, before.seatingAssignments);
  assert.deepEqual(afterAdd.attendance, before.attendance);
  assert.deepEqual(afterAdd.tokens, before.tokens);
  assert.deepEqual(afterAdd.songSettings, before.songSettings);
  assert.deepEqual(afterAdd.songAssignments, before.songAssignments);

  // Concurrency check: an in-flight designation save with the STALE program (expectedSongIds [10, 20, 30])
  // must FAIL atomically because event_songs count is now 4, not 3!
  const staleDesignationInput = {
    eventId: 1,
    expectedToken: 'desig-token-1',
    token: 'desig-token-2',
    actor: 'u_admin',
    now: 1788707000,
    assignmentMode: 'fixed',
    expectedSongIds: [10, 20, 30],
    base: [{ userId: 'u_piano', role: 'piano', position: 0 }],
    seating: null,
    settings: [
      { eventSongId: 10, voiceCount: 2, overrideInstruments: false },
      { eventSongId: 20, voiceCount: 3, overrideInstruments: true },
      { eventSongId: 30, voiceCount: 1, overrideInstruments: false },
    ],
    assignments: [
      { eventSongId: 10, userId: 'u_singer1', role: 'voice_1', position: 0 },
      { eventSongId: 20, userId: 'u_singer1', role: 'voice_1', position: 0 },
      { eventSongId: 30, userId: 'u_singer2', role: 'voice_1', position: 0 },
    ],
    auditDetails: '{}',
  };

  const savedStale = await saveDesignations(db, staleDesignationInput);
  assert.equal(savedStale, false); // Conflict! 0 modifications made

  // Verify token and data were untouched by the stale save
  assert.equal(sqlite.prepare('SELECT designation_write_token t FROM ministry_events WHERE id=1').get().t, 'desig-token-1');
  assert.deepEqual(getSnapshot(), afterAdd);

  // When updated with the fresh program [10, 20, 30, 40], saveDesignations succeeds
  const freshDesignationInput = {
    ...staleDesignationInput,
    expectedSongIds: [10, 20, 30, 40],
    settings: [
      ...staleDesignationInput.settings,
      { eventSongId: 40, voiceCount: 1, overrideInstruments: false },
    ],
    assignments: [
      ...staleDesignationInput.assignments,
      { eventSongId: 40, userId: 'u_singer3', role: 'voice_1', position: 0 },
    ],
  };

  const savedFresh = await saveDesignations(db, freshDesignationInput);
  assert.equal(savedFresh, true);
  assert.equal(sqlite.prepare('SELECT designation_write_token t FROM ministry_events WHERE id=1').get().t, 'desig-token-2');
});

test('retirar una canción con relaciones preserva las demás canciones, voces, base, distribución, asistencia y tokens', async t => {
  const { sqlite, db, getSnapshot } = createProgramFixture(t);

  // Capture non-removed songs (10 and 30) data before removal
  const nonRemovedSongsBefore = {
    settings: sqlite.prepare('SELECT * FROM event_song_settings WHERE event_song_id IN (10, 30) ORDER BY event_song_id').all(),
    assignments: sqlite.prepare('SELECT * FROM event_song_assignments WHERE event_song_id IN (10, 30) ORDER BY event_song_id, role, user_id').all(),
    outcomes: sqlite.prepare('SELECT * FROM event_song_outcomes WHERE event_song_id IN (10, 30) ORDER BY event_song_id').all(),
    baseAssignments: sqlite.prepare("SELECT * FROM event_assignments WHERE role IN ('piano','drums','bass') ORDER BY role, user_id").all(),
    seatingAssignments: sqlite.prepare("SELECT * FROM event_assignments WHERE role IN ('brass','mandolin','other') ORDER BY role, user_id").all(),
    attendance: sqlite.prepare('SELECT * FROM event_attendance ORDER BY user_id').all(),
    tokens: sqlite.prepare('SELECT designation_write_token, attendance_write_token FROM ministry_events WHERE id=1').get(),
  };

  // Perform deletion of entry 20 in a transaction with audit log (matching DELETE route)
  sqlite.exec('BEGIN');
  sqlite.exec(`
    DELETE FROM event_songs WHERE id=20 AND event_id=1;
    INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at)
    VALUES ('u_admin', 'event_song.removed', 'ministry_event', '1', '{"eventSongId":20,"songId":200}', 1788708000);
  `);
  sqlite.exec('COMMIT');

  // Verify entry 20 is gone and cascaded
  assert.equal(sqlite.prepare('SELECT count(*) n FROM event_songs WHERE id=20').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM event_song_settings WHERE event_song_id=20').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM event_song_assignments WHERE event_song_id=20').get().n, 0);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM event_song_outcomes WHERE event_song_id=20').get().n, 0);

  // Verify entries 10 and 30 retain ALL their settings, assignments, and outcomes
  const nonRemovedSongsAfter = {
    settings: sqlite.prepare('SELECT * FROM event_song_settings WHERE event_song_id IN (10, 30) ORDER BY event_song_id').all(),
    assignments: sqlite.prepare('SELECT * FROM event_song_assignments WHERE event_song_id IN (10, 30) ORDER BY event_song_id, role, user_id').all(),
    outcomes: sqlite.prepare('SELECT * FROM event_song_outcomes WHERE event_song_id IN (10, 30) ORDER BY event_song_id').all(),
    baseAssignments: sqlite.prepare("SELECT * FROM event_assignments WHERE role IN ('piano','drums','bass') ORDER BY role, user_id").all(),
    seatingAssignments: sqlite.prepare("SELECT * FROM event_assignments WHERE role IN ('brass','mandolin','other') ORDER BY role, user_id").all(),
    attendance: sqlite.prepare('SELECT * FROM event_attendance ORDER BY user_id').all(),
    tokens: sqlite.prepare('SELECT designation_write_token, attendance_write_token FROM ministry_events WHERE id=1').get(),
  };

  assert.deepEqual(nonRemovedSongsAfter, nonRemovedSongsBefore);
  assert.deepEqual(sqlite.prepare('PRAGMA foreign_key_check').all(), []);

  // Stale designation save attempt with old program [10, 20, 30] must fail
  const staleDesignationInput = {
    eventId: 1,
    expectedToken: 'desig-token-1',
    token: 'desig-token-3',
    actor: 'u_admin',
    now: 1788709000,
    assignmentMode: 'fixed',
    expectedSongIds: [10, 20, 30],
    base: [{ userId: 'u_piano', role: 'piano', position: 0 }],
    seating: null,
    settings: [
      { eventSongId: 10, voiceCount: 2, overrideInstruments: false },
      { eventSongId: 20, voiceCount: 3, overrideInstruments: true },
      { eventSongId: 30, voiceCount: 1, overrideInstruments: false },
    ],
    assignments: [
      { eventSongId: 10, userId: 'u_singer1', role: 'voice_1', position: 0 },
      { eventSongId: 20, userId: 'u_singer1', role: 'voice_1', position: 0 },
      { eventSongId: 30, userId: 'u_singer2', role: 'voice_1', position: 0 },
    ],
    auditDetails: '{}',
  };

  const savedStale = await saveDesignations(db, staleDesignationInput);
  assert.equal(savedStale, false);
  assert.equal(sqlite.prepare('SELECT designation_write_token t FROM ministry_events WHERE id=1').get().t, 'desig-token-1');
});

test('fallo transaccional al retirar canción restaura la canción y todas sus relaciones íntegramente', async t => {
  const { sqlite, getSnapshot } = createProgramFixture(t);
  const before = getSnapshot();

  sqlite.exec("CREATE TRIGGER fail_audit_on_remove BEFORE INSERT ON audit_log WHEN NEW.action='event_song.removed' BEGIN SELECT RAISE(ABORT, 'audit failed'); END;");

  assert.throws(() => {
    sqlite.exec('BEGIN');
    try {
      sqlite.exec(`
        DELETE FROM event_songs WHERE id=20 AND event_id=1;
        INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at)
        VALUES ('u_admin', 'event_song.removed', 'ministry_event', '1', '{}', 1788708000);
      `);
      sqlite.exec('COMMIT');
    } catch (err) {
      sqlite.exec('ROLLBACK');
      throw err;
    }
  }, /audit failed/);

  // Verify complete restoration
  const afterRollback = getSnapshot();
  assert.deepEqual(afterRollback, before);
  assert.equal(sqlite.prepare('SELECT count(*) n FROM event_songs WHERE id=20').get().n, 1);
  assert.deepEqual(sqlite.prepare('PRAGMA foreign_key_check').all(), []);
});
