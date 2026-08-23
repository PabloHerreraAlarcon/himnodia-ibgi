import { env } from 'cloudflare:workers';
import { seedSongs } from '../lib/seed-songs';
import { driveTonalityBackfill } from '../lib/drive-tonality-backfill';

let ready: Promise<void> | null = null;

export function ensureCatalogSchema() {
  ready ??= initialize();
  return ready;
}

async function initialize() {
  const db = env.DB;
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY NOT NULL, auth_subject TEXT, email TEXT NOT NULL, first_name TEXT NOT NULL, last_name TEXT NOT NULL, age INTEGER, status TEXT DEFAULT 'invited' NOT NULL, role TEXT DEFAULT 'musician' NOT NULL, created_at INTEGER NOT NULL, last_login_at INTEGER)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (email)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS songs (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, title TEXT NOT NULL, original_title TEXT, year_written INTEGER, year_label TEXT, author TEXT NOT NULL, translator TEXT, category TEXT NOT NULL, theme TEXT, history TEXT, director_notes TEXT, requires_attention INTEGER DEFAULT 0 NOT NULL, instrumentation TEXT, scripture TEXT, musical_key TEXT, bpm INTEGER, lyrics TEXT NOT NULL, youtube_url TEXT, published INTEGER DEFAULT 0 NOT NULL, created_by TEXT REFERENCES users(id), created_at INTEGER NOT NULL, updated_by TEXT REFERENCES users(id), updated_at INTEGER, deleted_by TEXT REFERENCES users(id), deleted_at INTEGER)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_songs_published_created_at ON songs (published, created_at)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS contributors (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, name TEXT NOT NULL, display_name TEXT, notes TEXT)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_contributors_name ON contributors (name)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS song_contributors (song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE, contributor_id INTEGER NOT NULL REFERENCES contributors(id) ON DELETE CASCADE, role TEXT NOT NULL, position INTEGER DEFAULT 0 NOT NULL, PRIMARY KEY(song_id, contributor_id, role))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS themes (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, name TEXT NOT NULL, slug TEXT NOT NULL)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_themes_name ON themes (name)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_themes_slug ON themes (slug)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS song_themes (song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE, theme_id INTEGER NOT NULL REFERENCES themes(id) ON DELETE CASCADE, PRIMARY KEY(song_id, theme_id))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS resources (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE, kind TEXT NOT NULL, label TEXT NOT NULL, visibility TEXT DEFAULT 'private' NOT NULL, object_key TEXT, external_url TEXT, mime_type TEXT, created_at INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_resources_song_id ON resources (song_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, actor_id TEXT REFERENCES users(id), action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT, details TEXT, created_at INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log (entity_type, entity_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)`),
  ]);
  const userColumns = await db.prepare('PRAGMA table_info(users)').all<{ name: string }>();
  if (!userColumns.results.some(column => column.name === 'auth_subject')) {
    await db.prepare('ALTER TABLE users ADD COLUMN auth_subject TEXT').run();
  }
  await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_auth_subject ON users (auth_subject)').run();
  const songColumns = await db.prepare('PRAGMA table_info(songs)').all<{ name: string }>();
  if (!songColumns.results.some(column => column.name === 'director_notes')) {
    await db.prepare('ALTER TABLE songs ADD COLUMN director_notes TEXT').run();
  }
  if (!songColumns.results.some(column => column.name === 'requires_attention')) {
    await db.prepare('ALTER TABLE songs ADD COLUMN requires_attention INTEGER DEFAULT 0 NOT NULL').run();
  }
  if (!songColumns.results.some(column => column.name === 'year_label')) {
    await db.prepare('ALTER TABLE songs ADD COLUMN year_label TEXT').run();
  }
  for (const column of [
    ['updated_by', 'TEXT REFERENCES users(id)'],
    ['updated_at', 'INTEGER'],
    ['deleted_by', 'TEXT REFERENCES users(id)'],
    ['deleted_at', 'INTEGER'],
  ] as const) {
    if (!songColumns.results.some(existing => existing.name === column[0])) {
      await db.prepare(`ALTER TABLE songs ADD COLUMN ${column[0]} ${column[1]}`).run();
    }
  }
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_songs_deleted_at_created_at ON songs (deleted_at, created_at)').run();
  const resourceColumns = await db.prepare('PRAGMA table_info(resources)').all<{ name: string }>();
  if (!resourceColumns.results.some(column => column.name === 'visibility')) {
    await db.prepare("ALTER TABLE resources ADD COLUMN visibility TEXT DEFAULT 'private' NOT NULL").run();
  }
  await db.prepare("UPDATE users SET role = 'coordinator' WHERE role = 'leader'").run();
  const seeded = await db.prepare("SELECT value FROM app_meta WHERE key = 'catalog_seed_v1'").first<{ value: string }>();
  if (!seeded) {
    const createdAt = Math.floor(Date.now() / 1000);
    for (const song of seedSongs) {
      const exists = await db.prepare('SELECT id FROM songs WHERE lower(trim(title)) = lower(trim(?)) LIMIT 1').bind(song.title).first();
      if (!exists) {
        await db.prepare(`INSERT INTO songs (title, original_title, year_written, author, translator, category, theme, history, director_notes, instrumentation, scripture, musical_key, bpm, lyrics, youtube_url, published, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?, 1, ?)`)
          .bind(song.title, song.originalTitle || null, song.year, song.authors.join(', '), song.translator || null, song.category, song.themes.join(', '), song.history, song.musicians, song.scripture, song.key, song.bpm, song.lyric.join('\n'), song.youtubeUrl ?? null, createdAt)
          .run();
      }
    }
    await db.prepare("INSERT INTO app_meta (key, value) VALUES ('catalog_seed_v1', 'complete')").run();
  }
  const tonalitiesApplied = await db.prepare("SELECT value FROM app_meta WHERE key = 'drive_tonalities_v1'").first<{ value: string }>();
  if (!tonalitiesApplied) {
    const updatedAt = Math.floor(Date.now() / 1000);
    let updated = 0;
    const statements = driveTonalityBackfill.map(([id, title, musicalKey]) => db.prepare("UPDATE songs SET musical_key = ?, updated_at = ? WHERE id = ? AND title = ? AND trim(coalesce(musical_key, '')) = ''")
      .bind(musicalKey, updatedAt, id, title));
    for (let index = 0; index < statements.length; index += 40) {
      const results = await db.batch(statements.slice(index, index + 40));
      updated += results.reduce((sum, result) => sum + Number(result.meta.changes ?? 0), 0);
    }
    const details = JSON.stringify({ reviewed: 103, verified: driveTonalityBackfill.length, updated, unresolved: ['Soy sano'], source: 'google_drive_read_only' });
    await db.batch([
      db.prepare("INSERT INTO app_meta (key, value) VALUES ('drive_tonalities_v1', ?)").bind(details),
      db.prepare("INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at) VALUES (NULL, 'drive.tonality.backfill', 'catalog', NULL, ?, ?)").bind(details, updatedAt),
    ]);
  }
  await db.prepare('PRAGMA optimize').run();
}
