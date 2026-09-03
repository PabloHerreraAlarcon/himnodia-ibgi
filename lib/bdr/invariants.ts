/**
 * Canonical Database Invariants for Himnodia IBGI
 * Derived strictly from docs/DATABASE.md and canonical Drizzle schema.
 */

export interface DatabaseInvariantDefinition {
  id: string;
  description: string;
  sql: string;
  expectedResultType: 'ZERO_ROWS' | 'SINGLE_ROW_OK' | 'COUNT_GREATER_THAN_ZERO';
}

export const CRITICAL_DATABASE_INVARIANTS: DatabaseInvariantDefinition[] = [
  {
    id: 'PRAGMA_INTEGRITY_CHECK',
    description: 'SQLite database structural integrity check',
    sql: 'PRAGMA integrity_check;',
    expectedResultType: 'SINGLE_ROW_OK',
  },
  {
    id: 'PRAGMA_FOREIGN_KEY_CHECK',
    description: 'Foreign key constraint violations check across all tables',
    sql: 'PRAGMA foreign_key_check;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'USERS_NOT_EMPTY',
    description: 'System must contain at least one user record',
    sql: 'SELECT COUNT(*) as count FROM users;',
    expectedResultType: 'COUNT_GREATER_THAN_ZERO',
  },
  {
    id: 'RESOURCES_SONG_RELATION',
    description: 'Every resource with a song_id must reference an existing song',
    sql: 'SELECT r.id, r.song_id FROM resources r LEFT JOIN songs s ON r.song_id = s.id WHERE s.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'SONG_CONTRIBUTORS_SONG_RELATION',
    description: 'Every song_contributors entry must reference an existing song',
    sql: 'SELECT sc.song_id FROM song_contributors sc LEFT JOIN songs s ON sc.song_id = s.id WHERE s.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'SONG_CONTRIBUTORS_CONTRIBUTOR_RELATION',
    description: 'Every song_contributors entry must reference an existing contributor',
    sql: 'SELECT sc.contributor_id FROM song_contributors sc LEFT JOIN contributors c ON sc.contributor_id = c.id WHERE c.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'SONG_THEMES_SONG_RELATION',
    description: 'Every song_themes entry must reference an existing song',
    sql: 'SELECT st.song_id FROM song_themes st LEFT JOIN songs s ON st.song_id = s.id WHERE s.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'SONG_THEMES_THEME_RELATION',
    description: 'Every song_themes entry must reference an existing theme',
    sql: 'SELECT st.theme_id FROM song_themes st LEFT JOIN themes t ON st.theme_id = t.id WHERE t.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'EVENT_SONGS_EVENT_RELATION',
    description: 'Every event_songs entry must reference an existing ministry_event',
    sql: 'SELECT es.event_id FROM event_songs es LEFT JOIN ministry_events me ON es.event_id = me.id WHERE me.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'EVENT_SONGS_SONG_RELATION',
    description: 'Every event_songs entry must reference an existing song',
    sql: 'SELECT es.song_id FROM event_songs es LEFT JOIN songs s ON es.song_id = s.id WHERE s.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'EVENT_SONG_ASSIGNMENTS_EVENT_SONG_RELATION',
    description: 'Every event_song_assignments entry must reference an existing event_song',
    sql: 'SELECT esa.event_song_id FROM event_song_assignments esa LEFT JOIN event_songs es ON esa.event_song_id = es.id WHERE es.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'EVENT_SONG_ASSIGNMENTS_USER_RELATION',
    description: 'Every event_song_assignments entry must reference an existing user',
    sql: 'SELECT esa.user_id FROM event_song_assignments esa LEFT JOIN users u ON esa.user_id = u.id WHERE u.id IS NULL;',
    expectedResultType: 'ZERO_ROWS',
  },
  {
    id: 'D1_MIGRATIONS_PRESENT',
    description: 'd1_migrations table must exist and track applied migrations (complementary check)',
    sql: 'SELECT COUNT(*) as count FROM d1_migrations;',
    expectedResultType: 'COUNT_GREATER_THAN_ZERO',
  },
];
