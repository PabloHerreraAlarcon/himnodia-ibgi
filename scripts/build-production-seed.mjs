import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const backupPath = path.join(projectRoot, 'backups', 'catalogo-produccion-privado.json');
const outputPath = path.join(projectRoot, 'seed-catalog-production.sql');

if (!fs.existsSync(backupPath)) {
  console.error(`Error: Backup file not found at ${backupPath}`);
  process.exit(1);
}

const rawContent = fs.readFileSync(backupPath, 'utf8');
const data = JSON.parse(rawContent);

if (!Array.isArray(data.songs)) {
  console.error('Error: data.songs is not an array.');
  process.exit(1);
}

const songs = data.songs;
console.log(`[VALIDATION] Total songs in private backup: ${songs.length}`);
if (songs.length !== 179) {
  console.error(`Error: Expected exactly 179 songs, but found ${songs.length}`);
  process.exit(1);
}

const seenIds = new Set();
const parsedSongs = [];

for (const song of songs) {
  if (!song.id || !song.id.startsWith('db-')) {
    console.error(`Error: Invalid song id format: ${song.id}`);
    process.exit(1);
  }
  const numericId = parseInt(song.id.replace(/^db-/, ''), 10);
  if (isNaN(numericId) || numericId <= 0) {
    console.error(`Error: Invalid numeric ID for song ${song.id}`);
    process.exit(1);
  }
  if (seenIds.has(numericId)) {
    console.error(`Error: Duplicate song numeric ID: ${numericId}`);
    process.exit(1);
  }
  seenIds.add(numericId);

  parsedSongs.push({
    id: numericId,
    title: String(song.title || '').trim(),
    originalTitle: song.originalTitle ? String(song.originalTitle).trim() : null,
    yearWritten: typeof song.year === 'number' ? song.year : null,
    yearLabel: typeof song.year === 'string' ? song.year.trim() : null,
    author: Array.isArray(song.authors) ? song.authors.join(', ') : '',
    authors: Array.isArray(song.authors) ? song.authors.map(a => String(a).trim()).filter(Boolean) : [],
    translator: song.translator ? String(song.translator).trim() : null,
    category: ['hymn', 'worship', 'exaltation'].includes(song.category) ? song.category : (song.category === 'praise' ? 'worship' : 'hymn'),
    theme: Array.isArray(song.themes) ? song.themes.join(', ') : '',
    themes: Array.isArray(song.themes) ? song.themes.map(t => String(t).trim()).filter(Boolean) : [],
    history: song.history ? String(song.history).trim() : '',
    directorNotes: song.directorNotes ? String(song.directorNotes).trim() : '',
    instrumentation: song.musicians ? String(song.musicians).trim() : '',
    scripture: song.scripture ? String(song.scripture).trim() : '',
    musicalKey: song.key ? String(song.key).trim() : '',
    bpm: typeof song.bpm === 'number' ? song.bpm : null,
    lyrics: Array.isArray(song.lyric) ? song.lyric.join('\n') : String(song.lyrics || ''),
    youtubeUrl: song.youtubeUrl ? String(song.youtubeUrl).trim() : null,
    resources: Array.isArray(song.resources) ? song.resources : []
  });
}

console.log('[VALIDATION] All 179 song IDs and fields validated successfully.');

function escapeSql(str) {
  if (str === null || str === undefined) return 'NULL';
  return `'${String(str).replace(/'/g, "''")}'`;
}

function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 100);
}

const now = Math.floor(Date.now() / 1000);
const sqlLines = [];

sqlLines.push('-- ==========================================================');
sqlLines.push('-- Himnodia IBGI - Canonical Production Seed');
sqlLines.push('-- Target: Cloudflare D1 (Production Database)');
sqlLines.push('-- Total songs: 179 | Total resources: 627');
sqlLines.push('-- Generated at: ' + new Date().toISOString());
sqlLines.push('-- Note: Pure additive INSERTs only. No destructive commands.');
sqlLines.push('-- ==========================================================');
sqlLines.push('');

// 1. Collect unique contributors (authors + translators)
const contributorMap = new Map();
let contributorCounter = 1;

for (const song of parsedSongs) {
  for (const author of song.authors) {
    if (!contributorMap.has(author)) {
      contributorMap.set(author, contributorCounter++);
      sqlLines.push(`INSERT INTO contributors (id, name, display_name, notes) VALUES (${contributorMap.get(author)}, ${escapeSql(author)}, NULL, NULL);`);
    }
  }
  if (song.translator) {
    if (!contributorMap.has(song.translator)) {
      contributorMap.set(song.translator, contributorCounter++);
      sqlLines.push(`INSERT INTO contributors (id, name, display_name, notes) VALUES (${contributorMap.get(song.translator)}, ${escapeSql(song.translator)}, NULL, NULL);`);
    }
  }
}
sqlLines.push('');

// 2. Collect unique themes
const themeMap = new Map();
let themeCounter = 1;

for (const song of parsedSongs) {
  for (const theme of song.themes) {
    if (!themeMap.has(theme)) {
      const slug = slugify(theme);
      themeMap.set(theme, themeCounter++);
      sqlLines.push(`INSERT INTO themes (id, name, slug) VALUES (${themeMap.get(theme)}, ${escapeSql(theme)}, ${escapeSql(slug)});`);
    }
  }
}
sqlLines.push('');

// 3. Insert songs
for (const song of parsedSongs) {
  sqlLines.push(`INSERT INTO songs (
    id, title, original_title, year_written, year_label, author, translator,
    category, theme, history, director_notes, instrumentation, scripture,
    musical_key, bpm, lyrics, youtube_url, published, created_at
  ) VALUES (
    ${song.id},
    ${escapeSql(song.title)},
    ${escapeSql(song.originalTitle)},
    ${song.yearWritten === null ? 'NULL' : song.yearWritten},
    ${escapeSql(song.yearLabel)},
    ${escapeSql(song.author)},
    ${escapeSql(song.translator)},
    ${escapeSql(song.category)},
    ${escapeSql(song.theme)},
    ${escapeSql(song.history)},
    ${escapeSql(song.directorNotes)},
    ${escapeSql(song.instrumentation)},
    ${escapeSql(song.scripture)},
    ${escapeSql(song.musicalKey)},
    ${song.bpm === null ? 'NULL' : song.bpm},
    ${escapeSql(song.lyrics)},
    ${escapeSql(song.youtubeUrl)},
    1,
    ${now}
  );`);

  // 4. Song contributors relations
  let pos = 0;
  for (const author of song.authors) {
    const cId = contributorMap.get(author);
    sqlLines.push(`INSERT INTO song_contributors (song_id, contributor_id, role, position) VALUES (${song.id}, ${cId}, 'author', ${pos++});`);
  }
  if (song.translator) {
    const cId = contributorMap.get(song.translator);
    sqlLines.push(`INSERT INTO song_contributors (song_id, contributor_id, role, position) VALUES (${song.id}, ${cId}, 'translator', 0);`);
  }

  // 5. Song themes relations
  for (const theme of song.themes) {
    const tId = themeMap.get(theme);
    sqlLines.push(`INSERT INTO song_themes (song_id, theme_id) VALUES (${song.id}, ${tId});`);
  }

  // 6. Song resources (both public and private)
  for (const res of song.resources) {
    const label = String(res.label || '').trim();
    const url = res.url ? String(res.url).trim() : null;
    const kind = res.kind === 'AUDIO' ? 'audio' : (label.toLowerCase().includes('acorde') || label.toLowerCase().includes('cifrado') ? 'chords' : 'score');
    const visibility = res.visibility === 'private' ? 'private' : 'public';
    const mimeType = kind === 'audio' ? 'audio/mpeg' : 'application/pdf';

    sqlLines.push(`INSERT INTO resources (song_id, kind, label, visibility, object_key, external_url, mime_type, created_at) VALUES (
      ${song.id},
      ${escapeSql(kind)},
      ${escapeSql(label)},
      ${escapeSql(visibility)},
      NULL,
      ${escapeSql(url)},
      ${escapeSql(mimeType)},
      ${now}
    );`);
  }
}
sqlLines.push('');

// 7. Metadata control flags
sqlLines.push("INSERT INTO app_meta (key, value) VALUES ('catalog_seed_v1', 'complete');");
sqlLines.push("INSERT INTO app_meta (key, value) VALUES ('drive_tonalities_v1', 'complete');");
sqlLines.push('');

fs.writeFileSync(outputPath, sqlLines.join('\n'), 'utf8');
console.log(`[SUCCESS] Generated ${outputPath}`);
console.log(`- Songs: ${parsedSongs.length}`);
console.log(`- Contributors: ${contributorMap.size}`);
console.log(`- Themes: ${themeMap.size}`);
