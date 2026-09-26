import { env } from 'cloudflare:workers';

let ready: Promise<void> | null = null;
const CURRENT_MIGRATION = '0018_add_is_historical_record.sql';

export function ensureCatalogSchema() {
  ready ??= initialize().catch(error => {
    ready = null;
    throw error;
  });
  return ready;
}

async function initialize() {
  const db = env.DB;
  if (await hasCurrentMigration(db)) return;
  // Production must never create tables or replay historical data during a
  // request. Missing migrations require an explicit, reviewed deployment step.
  if (process.env.NODE_ENV !== 'development') {
    throw new Error(`Falta la migración ${CURRENT_MIGRATION}. La recuperación automática del esquema solo está permitida en desarrollo.`);
  }
  // Las bases ya migradas toman la salida rápida anterior. Estos catálogos
  // históricos solo se cargan para recuperar una base local antigua; dejarlos
  // como imports estáticos aumentaba innecesariamente el arranque del Worker.
  const [
    { seedSongs },
    { driveTonalityBackfill },
    { driveTimeSignatureBackfill },
    { hymnResearchPilot },
    { hymnResearchBatch1 },
    { hymnResearchBatch2 },
    { hymnResearchBatch3 },
    { hymnResearchBatch4 },
    { hymnResearchBatch5 },
    { hymnResearchBatch6 },
    { hymnResearchBatch7 },
    { hymnResearchBatch8 },
    { hymnResearchBatch9 },
    { hymnResearchBatch10 },
    { hymnResearchBatch11 },
    { hymnResearchBatch12 },
    { hymnResearchBatch13 },
    { hymnResearchBatch14 },
    { hymnResearchBatch15 },
    { worshipResearchBatch1 },
    { worshipResearchBatch2 },
    { worshipResearchBatch3 },
    { worshipResearchBatch4 },
  ] = await Promise.all([
    import('../lib/seed-songs'),
    import('../lib/drive-tonality-backfill'),
    import('../lib/drive-time-signature-backfill'),
    import('../lib/hymn-research-pilot'),
    import('../lib/hymn-research-batch-1'),
    import('../lib/hymn-research-batch-2'),
    import('../lib/hymn-research-batch-3'),
    import('../lib/hymn-research-batch-4'),
    import('../lib/hymn-research-batch-5'),
    import('../lib/hymn-research-batch-6'),
    import('../lib/hymn-research-batch-7'),
    import('../lib/hymn-research-batch-8'),
    import('../lib/hymn-research-batch-9'),
    import('../lib/hymn-research-batch-10'),
    import('../lib/hymn-research-batch-11'),
    import('../lib/hymn-research-batch-12'),
    import('../lib/hymn-research-batch-13'),
    import('../lib/hymn-research-batch-14'),
    import('../lib/hymn-research-batch-15'),
    import('../lib/worship-research-batch-1'),
    import('../lib/worship-research-batch-2'),
    import('../lib/worship-research-batch-3'),
    import('../lib/worship-research-batch-4'),
  ]);
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY NOT NULL, auth_subject TEXT, email TEXT NOT NULL, first_name TEXT NOT NULL, last_name TEXT NOT NULL, age INTEGER, birth_date TEXT, musical_code TEXT, instruments TEXT, status TEXT DEFAULT 'invited' NOT NULL, musical_status TEXT DEFAULT 'active' NOT NULL, role TEXT DEFAULT 'musician' NOT NULL, created_at INTEGER NOT NULL, last_login_at INTEGER)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (email)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS songs (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, title TEXT NOT NULL, original_title TEXT, year_written INTEGER, year_label TEXT, author TEXT NOT NULL, translator TEXT, category TEXT NOT NULL, theme TEXT, history TEXT, director_notes TEXT, requires_attention INTEGER DEFAULT 0 NOT NULL, instrumentation TEXT, scripture TEXT, musical_key TEXT, time_signature TEXT, bpm INTEGER, lyrics TEXT NOT NULL, youtube_url TEXT, published INTEGER DEFAULT 0 NOT NULL, created_by TEXT REFERENCES users(id), created_at INTEGER NOT NULL, updated_by TEXT REFERENCES users(id), updated_at INTEGER, archived_by TEXT REFERENCES users(id), archived_at INTEGER, archive_reason TEXT, deleted_by TEXT REFERENCES users(id), deleted_at INTEGER)`),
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
    db.prepare(`CREATE TABLE IF NOT EXISTS song_research_sources (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE CASCADE, title TEXT NOT NULL, publisher TEXT, url TEXT NOT NULL, supports TEXT NOT NULL, notes TEXT, accessed_at INTEGER NOT NULL, created_at INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_song_research_sources_song_id ON song_research_sources (song_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, actor_id TEXT REFERENCES users(id), action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT, details TEXT, created_at INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_audit_log_created_at ON audit_log (created_at)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_audit_log_actor_created_at ON audit_log (actor_id, created_at)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_audit_log_action_created_at ON audit_log (action, created_at)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_audit_log_entity ON audit_log (entity_type, entity_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS ministry_events (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, starts_at INTEGER NOT NULL, ends_at INTEGER, all_day INTEGER DEFAULT 0 NOT NULL, location TEXT, status TEXT DEFAULT 'draft' NOT NULL, assignment_mode TEXT DEFAULT 'fixed' NOT NULL CHECK (assignment_mode IN ('fixed','song')), notes TEXT, invite_all INTEGER DEFAULT 0 NOT NULL, is_historical_record INTEGER DEFAULT 0 NOT NULL, created_by TEXT NOT NULL REFERENCES users(id), created_at INTEGER NOT NULL, updated_by TEXT REFERENCES users(id), updated_at INTEGER, published_by TEXT REFERENCES users(id), published_at INTEGER)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_ministry_events_starts_at ON ministry_events (starts_at)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_ministry_events_status_starts_at ON ministry_events (status, starts_at)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_sections (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, event_id INTEGER NOT NULL REFERENCES ministry_events(id) ON DELETE CASCADE, kind TEXT DEFAULT 'custom' NOT NULL, title TEXT NOT NULL, starts_at INTEGER, position INTEGER DEFAULT 0 NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_sections_event_position ON event_sections (event_id, position)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_section_presets (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, slot INTEGER NOT NULL CHECK (slot BETWEEN 1 AND 5), name TEXT NOT NULL, created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, created_at INTEGER NOT NULL, updated_by TEXT REFERENCES users(id) ON DELETE RESTRICT, updated_at INTEGER)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_event_section_presets_slot ON event_section_presets (slot)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_event_section_presets_name ON event_section_presets (lower(trim(name)))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_section_preset_items (preset_id INTEGER NOT NULL REFERENCES event_section_presets(id) ON DELETE CASCADE, position INTEGER NOT NULL CHECK (position BETWEEN 0 AND 19), kind TEXT DEFAULT 'custom' NOT NULL, title TEXT NOT NULL, PRIMARY KEY (preset_id, position))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_songs (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, event_id INTEGER NOT NULL REFERENCES ministry_events(id) ON DELETE CASCADE, section_id INTEGER REFERENCES event_sections(id) ON DELETE CASCADE, song_id INTEGER NOT NULL REFERENCES songs(id) ON DELETE RESTRICT, target_event_id INTEGER REFERENCES ministry_events(id) ON DELETE SET NULL, notes TEXT, position INTEGER DEFAULT 0 NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_songs_event_position ON event_songs (event_id, position)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_songs_section_position ON event_songs (section_id, position)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_songs_song_id ON event_songs (song_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_assignments (event_id INTEGER NOT NULL REFERENCES ministry_events(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, role TEXT NOT NULL, notes TEXT, position INTEGER DEFAULT 0 NOT NULL, PRIMARY KEY (event_id, user_id, role))`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_assignments_user_id ON event_assignments (user_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_song_assignments (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, event_song_id INTEGER NOT NULL REFERENCES event_songs(id) ON DELETE CASCADE, role TEXT NOT NULL CHECK (role IN ('piano','drums','bass','electric_guitar','acoustic_guitar','voice_1','voice_2','voice_3','voice_4')), user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, position INTEGER DEFAULT 0 NOT NULL)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_event_song_assignments_slot ON event_song_assignments (event_song_id, role)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_song_assignments_song ON event_song_assignments (event_song_id)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_song_assignments_user ON event_song_assignments (user_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_song_settings (event_song_id INTEGER PRIMARY KEY NOT NULL REFERENCES event_songs(id) ON DELETE CASCADE, voice_count INTEGER DEFAULT 1 NOT NULL CHECK (voice_count BETWEEN 1 AND 4), override_instruments INTEGER DEFAULT 0 NOT NULL CHECK (override_instruments IN (0, 1)))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_attendance (event_id INTEGER NOT NULL REFERENCES ministry_events(id) ON DELETE CASCADE, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending','present','late','absent','excused')), recorded_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, updated_at INTEGER NOT NULL, PRIMARY KEY (event_id, user_id))`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_attendance_event_status ON event_attendance (event_id, status)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_attendance_user_event ON event_attendance (user_id, event_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS event_song_outcomes (event_song_id INTEGER PRIMARY KEY NOT NULL REFERENCES event_songs(id) ON DELETE CASCADE, status TEXT DEFAULT 'pending' NOT NULL CHECK (status IN ('pending','performed','skipped')), recorded_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT, updated_at INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_event_song_outcomes_status ON event_song_outcomes (status)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS rehearsal_targets (rehearsal_id INTEGER NOT NULL REFERENCES ministry_events(id) ON DELETE CASCADE, target_event_id INTEGER NOT NULL REFERENCES ministry_events(id) ON DELETE CASCADE, PRIMARY KEY (rehearsal_id, target_event_id))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS rehearsal_studies (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, rehearsal_id INTEGER NOT NULL REFERENCES ministry_events(id) ON DELETE CASCADE, title TEXT NOT NULL, summary TEXT, transcript TEXT, form_url TEXT, created_at INTEGER NOT NULL, updated_at INTEGER)`),
    db.prepare(`CREATE UNIQUE INDEX IF NOT EXISTS idx_rehearsal_studies_rehearsal ON rehearsal_studies (rehearsal_id)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS study_materials (id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, study_id INTEGER NOT NULL REFERENCES rehearsal_studies(id) ON DELETE CASCADE, kind TEXT NOT NULL, label TEXT NOT NULL, external_url TEXT, object_key TEXT, mime_type TEXT, position INTEGER DEFAULT 0 NOT NULL, created_at INTEGER NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_study_materials_study_position ON study_materials (study_id, position)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)`),
  ]);
  const userColumns = await db.prepare('PRAGMA table_info(users)').all<{ name: string }>();
  if (!userColumns.results.some(column => column.name === 'auth_subject')) {
    await db.prepare('ALTER TABLE users ADD COLUMN auth_subject TEXT').run();
  }
  if (!userColumns.results.some(column => column.name === 'musical_code')) {
    await db.prepare('ALTER TABLE users ADD COLUMN musical_code TEXT').run();
  }
  if (!userColumns.results.some(column => column.name === 'instruments')) {
    await db.prepare('ALTER TABLE users ADD COLUMN instruments TEXT').run();
  }
  if (!userColumns.results.some(column => column.name === 'birth_date')) {
    await db.prepare('ALTER TABLE users ADD COLUMN birth_date TEXT').run();
  }
  if (!userColumns.results.some(column => column.name === 'musical_status')) {
    await db.prepare("ALTER TABLE users ADD COLUMN musical_status TEXT DEFAULT 'active' NOT NULL").run();
  }
  await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_auth_subject ON users (auth_subject)').run();
  const duplicateMusicalCode = await db.prepare("SELECT lower(trim(musical_code)) AS normalized_code FROM users WHERE trim(coalesce(musical_code, '')) <> '' GROUP BY lower(trim(musical_code)) HAVING count(*) > 1 LIMIT 1").first();
  if (!duplicateMusicalCode) {
    await db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_users_musical_code ON users (lower(trim(musical_code)))').run();
  }
  const eventColumns = await db.prepare('PRAGMA table_info(ministry_events)').all<{ name: string }>();
  if (!eventColumns.results.some(column => column.name === 'assignment_mode')) {
    await db.prepare("ALTER TABLE ministry_events ADD COLUMN assignment_mode TEXT DEFAULT 'fixed' NOT NULL").run();
  }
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
    ['time_signature', 'TEXT'],
    ['updated_by', 'TEXT REFERENCES users(id)'],
    ['updated_at', 'INTEGER'],
    ['archived_by', 'TEXT REFERENCES users(id)'],
    ['archived_at', 'INTEGER'],
    ['archive_reason', 'TEXT'],
    ['deleted_by', 'TEXT REFERENCES users(id)'],
    ['deleted_at', 'INTEGER'],
  ] as const) {
    if (!songColumns.results.some(existing => existing.name === column[0])) {
      await db.prepare(`ALTER TABLE songs ADD COLUMN ${column[0]} ${column[1]}`).run();
    }
  }
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_songs_deleted_at_created_at ON songs (deleted_at, created_at)').run();
  await db.prepare('CREATE INDEX IF NOT EXISTS idx_songs_archived_at_created_at ON songs (archived_at, created_at)').run();
  const resourceColumns = await db.prepare('PRAGMA table_info(resources)').all<{ name: string }>();
  if (!resourceColumns.results.some(column => column.name === 'visibility')) {
    await db.prepare("ALTER TABLE resources ADD COLUMN visibility TEXT DEFAULT 'private' NOT NULL").run();
  }
  if (process.env.ALLOW_RUNTIME_DATA_MAINTENANCE !== 'true') {
    await db.prepare('PRAGMA optimize').run();
    return;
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
    const details = JSON.stringify({ reviewed: 103, matched: driveTonalityBackfill.length, updated, unresolved: ['Soy sano'], source: 'google_drive_read_only' });
    await db.batch([
      db.prepare("INSERT INTO app_meta (key, value) VALUES ('drive_tonalities_v1', ?)").bind(details),
      db.prepare("INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at) VALUES (NULL, 'drive.tonality.backfill', 'catalog', NULL, ?, ?)").bind(details, updatedAt),
    ]);
  }
  const timeSignaturesApplied = await db.prepare("SELECT value FROM app_meta WHERE key = 'drive_time_signatures_v1'").first<{ value: string }>();
  if (!timeSignaturesApplied) {
    const updatedAt = Math.floor(Date.now() / 1000);
    let updated = 0;
    const statements = driveTimeSignatureBackfill.map(([id, title, timeSignature]) => db.prepare("UPDATE songs SET time_signature = ?, updated_at = ? WHERE id = ? AND title = ? AND trim(coalesce(time_signature, '')) = ''")
      .bind(timeSignature, updatedAt, id, title));
    for (let index = 0; index < statements.length; index += 40) {
      const results = await db.batch(statements.slice(index, index + 40));
      updated += results.reduce((sum, result) => sum + Number(result.meta.changes ?? 0), 0);
    }
    const details = JSON.stringify({ reviewedFiles: 184, explicitTimeSignatures: 116, matchedSongs: driveTimeSignatureBackfill.length, updated, unmatchedExplicit: ['Dios cuidará de ti', 'En las olas furiosas'], sourceFolderId: '1JvMR9XPuRsHbB3HjabyFdVAbvXqmPfmp', policy: 'explicit_label_and_exact_title_only' });
    await db.batch([
      db.prepare("INSERT INTO app_meta (key, value) VALUES ('drive_time_signatures_v1', ?)").bind(details),
      db.prepare("INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at) VALUES (NULL, 'drive.time_signature.backfill', 'catalog', NULL, ?, ?)").bind(details, updatedAt),
    ]);
  }
  const researchPilotApplied=await db.prepare("SELECT value FROM app_meta WHERE key = 'hymn_research_pilot_v1'").first<{value:string}>();
  if(!researchPilotApplied){
    const now=Math.floor(Date.now()/1000);
    const current=await db.prepare('SELECT id, title FROM songs WHERE id=? AND title=?').bind(hymnResearchPilot.id,hymnResearchPilot.title).first<{id:number;title:string}>();
    let updated=0;
    if(current){
      const statements=[
        db.prepare("UPDATE songs SET scripture=CASE WHEN trim(coalesce(scripture, ''))='' THEN ? ELSE scripture END, updated_at=? WHERE id=? AND title=?").bind(hymnResearchPilot.scripture,now,hymnResearchPilot.id,hymnResearchPilot.title),
        db.prepare('DELETE FROM song_research_sources WHERE song_id=?').bind(hymnResearchPilot.id),
        ...hymnResearchPilot.sources.map(source=>db.prepare('INSERT INTO song_research_sources (song_id, title, publisher, url, supports, notes, accessed_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(hymnResearchPilot.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now)),
      ];
      const results=await db.batch(statements);updated=Number(results[0]?.meta.changes??0);
    }
    const details=JSON.stringify({songId:hymnResearchPilot.id,title:hymnResearchPilot.title,updated,sources:hymnResearchPilot.sources.length,policy:'add_sources_and_preserve_existing_values'});
    await db.batch([db.prepare("INSERT INTO app_meta (key, value) VALUES ('hymn_research_pilot_v1', ?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at) VALUES (NULL, 'hymn.research_draft_added', 'song', ?, ?, ?)").bind(String(hymnResearchPilot.id),details,now)]);
  }
  const conservationCorrectionApplied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_conservation_v2'").first<{value:string}>();
  if(!conservationCorrectionApplied){
    const now=Math.floor(Date.now()/1000),snapshot=hymnResearchPilot.originalSnapshot;
    await db.prepare("INSERT OR IGNORE INTO contributors (name) VALUES (?)").bind(snapshot.translator).run();
    const results=await db.batch([
      db.prepare("UPDATE songs SET original_title=CASE WHEN original_title='Forward' THEN ? ELSE original_title END, year_written=CASE WHEN year_written=1900 AND year_label IS NULL THEN ? ELSE year_written END, translator=CASE WHEN translator='Anónimo' THEN ? ELSE translator END, history=CASE WHEN history=? THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?").bind(snapshot.originalTitle,snapshot.year,snapshot.translator,hymnResearchPilot.assistedHistory,snapshot.history,now,hymnResearchPilot.id,hymnResearchPilot.title),
      db.prepare("DELETE FROM song_contributors WHERE song_id=? AND role='translator' AND contributor_id IN (SELECT id FROM contributors WHERE name='Anónimo')").bind(hymnResearchPilot.id),
      db.prepare("INSERT OR IGNORE INTO song_contributors (song_id, contributor_id, role, position) SELECT ?, id, 'translator', 0 FROM contributors WHERE name=? AND EXISTS (SELECT 1 FROM songs WHERE id=? AND translator=?)").bind(hymnResearchPilot.id,snapshot.translator,hymnResearchPilot.id,snapshot.translator),
    ]);
    const details=JSON.stringify({songId:hymnResearchPilot.id,restoredExistingValues:Number(results[0]?.meta.changes??0),policy:'never_replace_existing_hymn_metadata'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_conservation_v2',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_existing_values_restored','song',?,?,?)").bind(String(hymnResearchPilot.id),details,now)]);
  }
  const historyCorrectionApplied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_conservation_v3'").first<{value:string}>();
  if(!historyCorrectionApplied){
    const now=Math.floor(Date.now()/1000),snapshot=hymnResearchPilot.originalSnapshot;
    const result=await db.prepare("UPDATE songs SET history=?, updated_at=? WHERE id=? AND title=? AND replace(history,char(13),'')=?").bind(snapshot.history,now,hymnResearchPilot.id,hymnResearchPilot.title,hymnResearchPilot.assistedHistory).run();
    const details=JSON.stringify({songId:hymnResearchPilot.id,restoredHistory:Number(result.meta.changes??0),policy:'preserve_preexisting_information_and_context'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_conservation_v3',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_existing_history_restored','song',?,?,?)").bind(String(hymnResearchPilot.id),details,now)]);
  }
  const researchBatch1Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_1_v1'").first<{value:string}>();
  if(!researchBatch1Applied){
    const now=Math.floor(Date.now()/1000);
    const outcomes:Array<{id:number;title:string;updated:number;sources:number}> = [];
    for(const hymn of hymnResearchBatch1){
      const current=await db.prepare('SELECT id, title FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string}>();
      if(!current){
        outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});
        continue;
      }
      const result=await db.prepare(`UPDATE songs SET
        scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END,
        history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END,
        updated_at=?
        WHERE id=? AND title=?`)
        .bind(hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      for(const source of hymn.sources){
        const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();
        if(!exists){
          await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)')
            .bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();
        }
      }
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_1',outcomes,policy:'fill_empty_fields_only_preserve_existing_values_and_add_sources'});
    await db.batch([
      db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_1_v1',?)").bind(details),
      db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now),
    ]);
  }
  const researchBatch2Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_2_v1'").first<{value:string}>();
  if(!researchBatch2Applied){
    const now=Math.floor(Date.now()/1000);
    const outcomes:Array<{id:number;title:string;updated:number;sources:number}> = [];
    for(const hymn of hymnResearchBatch2){
      const current=await db.prepare('SELECT id, title FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string}>();
      if(!current){
        outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});
        continue;
      }
      const result=await db.prepare(`UPDATE songs SET
        scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END,
        history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END,
        updated_at=?
        WHERE id=? AND title=?`)
        .bind(hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      for(const source of hymn.sources){
        const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();
        if(!exists){
          await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)')
            .bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();
        }
      }
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_2',outcomes,policy:'fill_empty_fields_only_preserve_existing_values_and_add_sources'});
    await db.batch([
      db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_2_v1',?)").bind(details),
      db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now),
    ]);
  }
  const researchBatch3Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_3_v1'").first<{value:string}>();
  if(!researchBatch3Applied){
    const now=Math.floor(Date.now()/1000);
    const outcomes:Array<{id:number;title:string;updated:number;sources:number}> = [];
    for(const hymn of hymnResearchBatch3){
      const current=await db.prepare(`SELECT id,title,author,original_title,translator,year_written,year_label
        FROM songs WHERE id=? AND title=?`).bind(hymn.id,hymn.title).first<{
          id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null;
        }>();
      if(!current){
        outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});
        continue;
      }
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET
        author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END,
        original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END,
        translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END,
        year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END,
        scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END,
        history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END,
        updated_at=?
        WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){
        for(let position=0;position<hymn.authors.length;position+=1){
          const name=hymn.authors[position];
          await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();
          await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?")
            .bind(hymn.id,position,name).run();
        }
      }
      if(!current.translator?.trim()&&hymn.translator){
        await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();
        await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?")
          .bind(hymn.id,hymn.translator).run();
      }
      for(const source of hymn.sources){
        const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();
        if(!exists){
          await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)')
            .bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();
        }
      }
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_3',outcomes,policy:'fill_empty_fields_only_preserve_existing_values_and_add_sources'});
    await db.batch([
      db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_3_v1',?)").bind(details),
      db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now),
    ]);
  }
  const researchBatch4Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_4_v1'").first<{value:string}>();
  if(!researchBatch4Applied){
    const now=Math.floor(Date.now()/1000);
    const outcomes:Array<{id:number;title:string;updated:number;sources:number}> = [];
    for(const hymn of hymnResearchBatch4){
      const current=await db.prepare(`SELECT id,title,author,original_title,translator,year_written,year_label
        FROM songs WHERE id=? AND title=?`).bind(hymn.id,hymn.title).first<{
          id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null;
        }>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET
        author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END,
        original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END,
        translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END,
        year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END,
        scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END,
        history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END,
        updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){
        for(let position=0;position<hymn.authors.length;position+=1){
          const name=hymn.authors[position];
          await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();
          await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();
        }
      }
      if(!current.translator?.trim()&&hymn.translator){
        await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();
        await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();
      }
      for(const source of hymn.sources){
        const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();
        if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();
      }
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_4',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([
      db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_4_v1',?)").bind(details),
      db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now),
    ]);
  }
  const researchBatch5Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_5_v1'").first<{value:string}>();
  if(!researchBatch5Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch5){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`).bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors)for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_5',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_5_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch6Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_6_v1'").first<{value:string}>();
  if(!researchBatch6Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch6){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_6',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_6_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch7Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_7_v1'").first<{value:string}>();
  if(!researchBatch7Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch7){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_7',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_7_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch8Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_8_v1'").first<{value:string}>();
  if(!researchBatch8Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch8){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_8',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_8_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch9Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_9_v1'").first<{value:string}>();
  if(!researchBatch9Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch9){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_9',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_9_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch10Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_10_v1'").first<{value:string}>();
  if(!researchBatch10Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch10){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_10',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_10_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch11Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_11_v1'").first<{value:string}>();
  if(!researchBatch11Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch11){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_11',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_11_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch12Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_12_v1'").first<{value:string}>();
  if(!researchBatch12Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch12){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_12',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_12_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch13Applied=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_13_v1'").first<{value:string}>();
  if(!researchBatch13Applied){
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of hymnResearchBatch13){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:'hymns_13',outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_13_v1',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  for(const [batchKey,batchName,batch] of [
    ['hymn_research_batch_14_v1','hymns_14',hymnResearchBatch14],
    ['hymn_research_batch_15_v1','hymns_15',hymnResearchBatch15],
    ['worship_research_batch_1_v1','worship_1',worshipResearchBatch1],
    ['worship_research_batch_2_v1','worship_2',worshipResearchBatch2],
    ['worship_research_batch_3_v1','worship_3',worshipResearchBatch3],
    ['worship_research_batch_4_v1','worship_4',worshipResearchBatch4],
  ] as const){
    const applied=await db.prepare('SELECT value FROM app_meta WHERE key=?').bind(batchKey).first<{value:string}>();
    if(applied)continue;
    const now=Math.floor(Date.now()/1000),outcomes:Array<{id:number;title:string;updated:number;sources:number}>=[];
    for(const hymn of batch){
      const current=await db.prepare('SELECT id,title,author,original_title,translator,year_written,year_label FROM songs WHERE id=? AND title=?').bind(hymn.id,hymn.title).first<{id:number;title:string;author:string;original_title:string|null;translator:string|null;year_written:number|null;year_label:string|null}>();
      if(!current){outcomes.push({id:hymn.id,title:hymn.title,updated:0,sources:0});continue;}
      const author=hymn.authors?.join(', ')??null;
      const result=await db.prepare(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ? IS NOT NULL THEN ? ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ? IS NOT NULL THEN ? ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ? IS NOT NULL THEN ? ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ? IS NOT NULL THEN ? ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ? IS NOT NULL THEN ? ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ? IS NOT NULL THEN ? ELSE history END, updated_at=? WHERE id=? AND title=?`)
        .bind(author,author,hymn.originalTitle??null,hymn.originalTitle??null,hymn.translator??null,hymn.translator??null,hymn.year??null,hymn.year??null,hymn.scripture??null,hymn.scripture??null,hymn.history??null,hymn.history??null,now,hymn.id,hymn.title).run();
      if(!current.author.trim()&&hymn.authors){for(let position=0;position<hymn.authors.length;position+=1){const name=hymn.authors[position];await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(name).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'author',? FROM contributors WHERE name=?").bind(hymn.id,position,name).run();}}
      if(!current.translator?.trim()&&hymn.translator){await db.prepare('INSERT OR IGNORE INTO contributors (name) VALUES (?)').bind(hymn.translator).run();await db.prepare("INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ?,id,'translator',0 FROM contributors WHERE name=?").bind(hymn.id,hymn.translator).run();}
      for(const source of hymn.sources){const exists=await db.prepare('SELECT id FROM song_research_sources WHERE song_id=? AND url=? LIMIT 1').bind(hymn.id,source.url).first();if(!exists)await db.prepare('INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) VALUES (?,?,?,?,?,?,?,?)').bind(hymn.id,source.title,source.publisher,source.url,source.supports,source.notes,now,now).run();}
      outcomes.push({id:hymn.id,title:hymn.title,updated:Number(result.meta.changes??0),sources:hymn.sources.length});
    }
    const details=JSON.stringify({batch:batchName,outcomes,policy:'fill_empty_fields_only_neutral_public_language_and_add_sources'});
    await db.batch([db.prepare('INSERT INTO app_meta (key,value) VALUES (?,?)').bind(batchKey,details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'song.research_batch_added','catalog',NULL,?,?)").bind(details,now)]);
  }
  const researchBatch5Correction=await db.prepare("SELECT value FROM app_meta WHERE key='hymn_research_batch_5_conservation_v2'").first<{value:string}>();
  if(!researchBatch5Correction){
    const now=Math.floor(Date.now()/1000);
    const result=await db.prepare("UPDATE songs SET original_title=NULL,updated_at=? WHERE id=36 AND title='Un día Cristo volverá' AND original_title='He Is Coming Again'").bind(now).run();
    const details=JSON.stringify({songId:36,clearedUnsupportedAssumption:Number(result.meta.changes??0),policy:'leave_undocumented_fields_empty'});
    await db.batch([db.prepare("INSERT INTO app_meta (key,value) VALUES ('hymn_research_batch_5_conservation_v2',?)").bind(details),db.prepare("INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'hymn.research_unsupported_assumption_removed','song','36',?,?)").bind(details,now)]);
  }
  await db.prepare('PRAGMA optimize').run();
}

async function hasCurrentMigration(db: D1Database) {
  try {
    const migration = await db.prepare('SELECT 1 AS applied FROM d1_migrations WHERE name = ? LIMIT 1')
      .bind(CURRENT_MIGRATION)
      .first<{ applied: number }>();
    return migration?.applied === 1;
  } catch {
    // Las bases locales antiguas pueden no tener el registro de migraciones.
    // En ese caso conservamos la inicialización compatible que sigue abajo.
    return false;
  }
}
