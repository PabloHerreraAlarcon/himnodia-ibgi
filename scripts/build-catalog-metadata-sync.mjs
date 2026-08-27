import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const args = process.argv.slice(2);
const arg = (name) => {
  const index = args.indexOf(name);
  if (index === -1 || !args[index + 1]) throw new Error(`Falta ${name} <ruta>.`);
  return path.resolve(args[index + 1]);
};

const sourcePath = arg('--source');
const snapshotPath = arg('--remote-snapshot');
const outputPath = arg('--output');
const reportPath = arg('--report');

const fields = [
  'original_title',
  'year_written',
  'year_label',
  'author',
  'translator',
  'theme',
  'history',
  'director_notes',
  'instrumentation',
  'scripture',
  'musical_key',
  'time_signature',
  'bpm',
  'youtube_url',
];

const normalizeTitle = (value) => String(value ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .trim()
  .toLocaleLowerCase('es');

const normalizeLyrics = (value) => String(value ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase('es');
const normalizeComparable = (value) => typeof value === 'string'
  ? value.normalize('NFC').replace(/\r\n?/g, '\n').replace(/\n+/g, '\n').trim()
  : String(value ?? '');

const isEmpty = (value) => {
  if (value === null || value === undefined) return true;
  if (typeof value === 'number') return false;
  return ['', '-', 'desconocido', 'no informado'].includes(String(value).trim().toLocaleLowerCase('es'));
};

const sqlValue = (value) => {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return String(value);
  return `'${String(value).replaceAll("'", "''")}'`;
};

const source = new DatabaseSync(sourcePath, { readOnly: true });
const remote = new DatabaseSync(':memory:');
remote.exec('PRAGMA foreign_keys=OFF;');
remote.exec(fs.readFileSync(snapshotPath, 'utf8'));

const integrity = {
  source: source.prepare('PRAGMA integrity_check').get().integrity_check,
  remote: remote.prepare('PRAGMA integrity_check').get().integrity_check,
};
if (integrity.source !== 'ok' || integrity.remote !== 'ok') {
  throw new Error(`Falló integrity_check: ${JSON.stringify(integrity)}`);
}

const sourceSongs = source.prepare(`SELECT id, title, lyrics, ${fields.join(', ')} FROM songs WHERE deleted_at IS NULL`).all();
const remoteSongs = remote.prepare(`SELECT id, title, lyrics, ${fields.join(', ')} FROM songs WHERE deleted_at IS NULL`).all();

const indexUnique = (rows, label) => {
  const index = new Map();
  for (const row of rows) {
    const key = normalizeTitle(row.title);
    if (index.has(key)) throw new Error(`Título duplicado en ${label}: ${row.title}`);
    index.set(key, row);
  }
  return index;
};

const localByTitle = indexUnique(sourceSongs, 'local');
const remoteByTitle = indexUnique(remoteSongs, 'producción');
const remoteById = new Map(remoteSongs.map(song => [song.id, song]));
const matchedRemoteIds = new Set();
const localToRemote = new Map();
const fills = [];
const conflicts = [];

for (const [key, localSong] of localByTitle) {
  let remoteSong = remoteByTitle.get(key);
  if (!remoteSong) {
    const sameId = remoteById.get(localSong.id);
    if (sameId && normalizeLyrics(localSong.lyrics) && normalizeLyrics(localSong.lyrics) === normalizeLyrics(sameId.lyrics)) remoteSong = sameId;
  }
  if (!remoteSong) continue;
  matchedRemoteIds.add(remoteSong.id);
  localToRemote.set(localSong.id, remoteSong);
  const updates = {};
  for (const field of fields) {
    if (isEmpty(remoteSong[field]) && !isEmpty(localSong[field])) updates[field] = localSong[field];
    else if (!isEmpty(remoteSong[field]) && !isEmpty(localSong[field]) && normalizeComparable(remoteSong[field]) !== normalizeComparable(localSong[field])) {
      conflicts.push({ title: localSong.title, field, local: localSong[field], production: remoteSong[field] });
    }
  }
  if (Object.keys(updates).length) fills.push({ id: remoteSong.id, title: remoteSong.title, updates });
}

const sourceTableExists = source.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='song_research_sources'").get();
const remoteTableExists = remote.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='song_research_sources'").get();
const missingSources = [];
if (sourceTableExists && remoteTableExists) {
  const localSources = source.prepare('SELECT song_id, title, publisher, url, supports, notes, accessed_at, created_at FROM song_research_sources').all();
  const remoteUrls = new Set(remote.prepare('SELECT url FROM song_research_sources').all().map(row => row.url));
  const queuedUrls = new Set();
  for (const sourceRow of localSources) {
    const remoteSong = localToRemote.get(sourceRow.song_id);
    if (remoteSong && !remoteUrls.has(sourceRow.url) && !queuedUrls.has(sourceRow.url)) {
      queuedUrls.add(sourceRow.url);
      missingSources.push({ ...sourceRow, song_id: remoteSong.id, song_title: remoteSong.title });
    }
  }
}

const missingInProduction = sourceSongs.filter(song => !localToRemote.has(song.id)).map(song => song.title);
const missingInLocal = remoteSongs.filter(song => !matchedRemoteIds.has(song.id)).map(song => song.title);
const byField = {};
for (const fill of fills) for (const field of Object.keys(fill.updates)) byField[field] = (byField[field] ?? 0) + 1;

const report = {
  generatedAt: new Date().toISOString(),
  integrity,
  counts: {
    localSongs: sourceSongs.length,
    productionSongs: remoteSongs.length,
    songsToFill: fills.length,
    fieldsToFill: Object.values(byField).reduce((sum, count) => sum + count, 0),
    missingResearchSources: missingSources.length,
    conflictsPreserved: conflicts.length,
    missingInProduction: missingInProduction.length,
    missingInLocal: missingInLocal.length,
  },
  byField,
  fills,
  missingSources,
  conflicts,
  missingInProduction,
  missingInLocal,
};

const guards = (field) => field === 'year_written' || field === 'bpm'
  ? `${field} IS NULL`
  : `(${field} IS NULL OR lower(trim(${field})) IN ('', '-', 'desconocido', 'no informado'))`;

const sql = [
  '-- Generated additive metadata synchronization: local -> production.',
  '-- It never overwrites substantive production values.',
];
for (const fill of fills) {
  for (const [field, value] of Object.entries(fill.updates)) {
    sql.push(`UPDATE songs SET ${field}=${sqlValue(value)} WHERE id=${fill.id} AND title=${sqlValue(fill.title)} AND deleted_at IS NULL AND ${guards(field)};`);
  }
}
for (const sourceRow of missingSources) {
  sql.push(`INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) SELECT ${sourceRow.song_id},${sqlValue(sourceRow.title)},${sqlValue(sourceRow.publisher)},${sqlValue(sourceRow.url)},${sqlValue(sourceRow.supports)},${sqlValue(sourceRow.notes)},${sqlValue(sourceRow.accessed_at)},${sqlValue(sourceRow.created_at)} WHERE EXISTS (SELECT 1 FROM songs WHERE id=${sourceRow.song_id} AND title=${sqlValue(sourceRow.song_title)} AND deleted_at IS NULL) AND NOT EXISTS (SELECT 1 FROM song_research_sources WHERE url=${sqlValue(sourceRow.url)});`);
}
sql.push('');

remote.exec(`BEGIN IMMEDIATE;\n${sql.join('\n')}\nCOMMIT;`);
report.postValidation = {
  integrity: remote.prepare('PRAGMA integrity_check').get().integrity_check,
  researchSources: remote.prepare('SELECT COUNT(*) count FROM song_research_sources').get().count,
  andoConGozo: remote.prepare("SELECT history, scripture, time_signature FROM songs WHERE title='Ando con gozo'").get(),
};
if (report.postValidation.integrity !== 'ok') throw new Error('El parche generado no supera integrity_check.');

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(outputPath, sql.join('\n'));
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

console.log(JSON.stringify({ ...report.counts, byField, integrity }, null, 2));
