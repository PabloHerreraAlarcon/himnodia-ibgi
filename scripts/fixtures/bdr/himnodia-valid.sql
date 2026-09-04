-- Fixture Sintetico Himnodia IBGI para BDR Local Quick Restore
-- NO contiene datos reales ni PII.
PRAGMA defer_foreign_keys = TRUE;

CREATE TABLE IF NOT EXISTS "d1_migrations" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE,
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS "users" (
  id TEXT PRIMARY KEY,
  auth_subject TEXT UNIQUE,
  email TEXT NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  age INTEGER,
  birth_date TEXT,
  musical_code TEXT,
  instruments TEXT,
  status TEXT NOT NULL DEFAULT 'invited',
  musical_status TEXT NOT NULL DEFAULT 'active',
  role TEXT NOT NULL DEFAULT 'musician',
  created_at INTEGER NOT NULL,
  last_login_at INTEGER
);

CREATE TABLE IF NOT EXISTS "songs" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  original_title TEXT,
  year_written INTEGER,
  year_label TEXT,
  author TEXT NOT NULL,
  translator TEXT,
  category TEXT NOT NULL,
  theme TEXT,
  history TEXT,
  director_notes TEXT,
  requires_attention INTEGER NOT NULL DEFAULT 0,
  instrumentation TEXT,
  scripture TEXT,
  musical_key TEXT,
  time_signature TEXT,
  bpm INTEGER,
  lyrics TEXT NOT NULL,
  youtube_url TEXT,
  published INTEGER NOT NULL DEFAULT 0,
  created_by TEXT REFERENCES users(id),
  created_at INTEGER NOT NULL,
  updated_by TEXT REFERENCES users(id),
  updated_at INTEGER,
  archived_by TEXT REFERENCES users(id),
  archived_at INTEGER,
  archive_reason TEXT,
  deleted_by TEXT REFERENCES users(id),
  deleted_at INTEGER
);

CREATE TABLE IF NOT EXISTS "contributors" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  display_name TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS "song_contributors" (
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  contributor_id INTEGER NOT NULL REFERENCES contributors(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (song_id, contributor_id, role)
);

CREATE TABLE IF NOT EXISTS "themes" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS "song_themes" (
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  theme_id INTEGER NOT NULL REFERENCES themes(id) ON DELETE CASCADE,
  PRIMARY KEY (song_id, theme_id)
);

CREATE TABLE IF NOT EXISTS "resources" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  label TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'private',
  object_key TEXT,
  external_url TEXT,
  mime_type TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS "ministry_events" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  starts_at INTEGER NOT NULL,
  ends_at INTEGER,
  all_day INTEGER NOT NULL DEFAULT 0,
  location TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  assignment_mode TEXT NOT NULL DEFAULT 'fixed',
  notes TEXT,
  invite_all INTEGER NOT NULL DEFAULT 0,
  is_historical_record INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at INTEGER NOT NULL,
  updated_by TEXT REFERENCES users(id),
  updated_at INTEGER,
  published_by TEXT REFERENCES users(id),
  published_at INTEGER
);

CREATE TABLE IF NOT EXISTS "event_songs" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES ministry_events(id) ON DELETE CASCADE,
  section_id INTEGER,
  song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE RESTRICT,
  target_event_id INTEGER REFERENCES ministry_events(id) ON DELETE SET NULL,
  notes TEXT,
  position INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS "event_song_assignments" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_song_id INTEGER NOT NULL REFERENCES event_songs(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  position INTEGER NOT NULL DEFAULT 0
);

-- Registros sinteticos iniciales
INSERT INTO "d1_migrations" ("id", "name", "applied_at") VALUES (1, '0000_synthetic_test.sql', '2026-09-03 12:00:00');

INSERT INTO "users" ("id", "auth_subject", "email", "first_name", "last_name", "status", "musical_status", "role", "created_at")
VALUES ('user_test_01', 'auth_test_uuid_01', 'user_test_01@example.com', 'Usuario', 'Prueba', 'active', 'active', 'musician', 1725300000);

INSERT INTO "songs" ("id", "title", "author", "category", "lyrics", "published", "created_by", "created_at")
VALUES (1, 'Cancion Sintetica 1', 'Autor Sintetico', 'hymn', 'Estrofa 1\nLetra sintetica de prueba.', 1, 'user_test_01', 1725300000);

INSERT INTO "contributors" ("id", "name", "display_name")
VALUES (1, 'Colaborador Sintetico 1', 'Colaborador Sintetico 1');

INSERT INTO "song_contributors" ("song_id", "contributor_id", "role", "position")
VALUES (1, 1, 'author', 0);

INSERT INTO "themes" ("id", "name", "slug")
VALUES (1, 'Tema Sintetico 1', 'tema-sintetico-1');

INSERT INTO "song_themes" ("song_id", "theme_id")
VALUES (1, 1);

INSERT INTO "resources" ("id", "song_id", "kind", "label", "visibility", "created_at")
VALUES (1, 1, 'score', 'Partitura Sintetica 1', 'private', 1725300000);

INSERT INTO "ministry_events" ("id", "kind", "title", "starts_at", "created_by", "created_at")
VALUES (1, 'service', 'Culto de Prueba 1', 1725300000, 'user_test_01', 1725300000);

INSERT INTO "event_songs" ("id", "event_id", "song_id", "position")
VALUES (1, 1, 1, 0);

INSERT INTO "event_song_assignments" ("id", "event_song_id", "role", "user_id", "position")
VALUES (1, 1, 'piano', 'user_test_01', 0);
