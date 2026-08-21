import { env } from 'cloudflare:workers';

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
    db.prepare(`CREATE TABLE IF NOT EXISTS songs (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, title TEXT NOT NULL, original_title TEXT, year_written INTEGER, author TEXT NOT NULL, translator TEXT, category TEXT NOT NULL, theme TEXT, history TEXT, director_notes TEXT, instrumentation TEXT, scripture TEXT, musical_key TEXT, bpm INTEGER, lyrics TEXT NOT NULL, youtube_url TEXT, published INTEGER DEFAULT 0 NOT NULL, created_by TEXT REFERENCES users(id), created_at INTEGER NOT NULL)`),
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
  const resourceColumns = await db.prepare('PRAGMA table_info(resources)').all<{ name: string }>();
  if (!resourceColumns.results.some(column => column.name === 'visibility')) {
    await db.prepare("ALTER TABLE resources ADD COLUMN visibility TEXT DEFAULT 'private' NOT NULL").run();
  }
  await db.prepare("UPDATE users SET role = 'coordinator' WHERE role = 'leader'").run();
  await db.prepare('PRAGMA optimize').run();
}
