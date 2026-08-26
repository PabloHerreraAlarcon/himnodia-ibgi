import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const args = process.argv.slice(2);
const sourcePath = requiredPath('--source');
const remoteSnapshotPath = requiredPath('--remote-snapshot');
const outputPath = outputFile('--output');
const remoteAdminId = requiredValue('--remote-admin-id');
const missingSongIds = numberList('--include-song-ids');
const lifecycleSongIds = numberList('--lifecycle-song-ids');

const db = new DatabaseSync(sourcePath, { readOnly: true });
const remote = loadRemoteSnapshot(remoteSnapshotPath);
const integrity = db.prepare('PRAGMA integrity_check').get()?.integrity_check;
const foreignKeyProblems = db.prepare('PRAGMA foreign_key_check').all();
if (integrity !== 'ok' || foreignKeyProblems.length > 0) {
  throw new Error('La base fuente no superó las comprobaciones de integridad.');
}

const localAdmins = db.prepare("SELECT id FROM users WHERE role = 'admin'").all();
if (localAdmins.length !== 1) throw new Error(`Se esperaba un administrador local y se encontraron ${localAdmins.length}.`);
const localAdminId = String(localAdmins[0].id);
if (!remote.prepare("SELECT 1 FROM users WHERE id = ? AND role = 'admin'").get(remoteAdminId)) {
  throw new Error(`El administrador remoto ${remoteAdminId} no existe en el respaldo de producción.`);
}
for (const table of ['ministry_events', 'event_sections', 'event_songs', 'event_assignments', 'event_song_assignments', 'event_song_settings']) {
  const count = remote.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get().count;
  if (count !== 0) throw new Error(`La tabla remota ${table} ya contiene ${count} registros. Genera un plan diferencial nuevo.`);
}
const remapUserId = value => value === localAdminId ? remoteAdminId : value;

const statements = [];
const summary = {};

const users = db.prepare("SELECT * FROM users WHERE id <> ? ORDER BY id").all(localAdminId);
for (const user of users) {
  const collision = remote.prepare('SELECT id FROM users WHERE id = ? OR lower(trim(email)) = lower(trim(?))').get(user.id, user.email);
  if (collision) throw new Error(`Existe una colisión remota para el usuario local ${user.id}.`);
}
summary.users = users.length;
insertRows('users', users);

const missingSongs = selectByIds('songs', 'id', missingSongIds).map(row => remapUserReferences(row, ['created_by', 'updated_by', 'archived_by', 'deleted_by']));
for (const song of missingSongs) {
  if (remote.prepare('SELECT 1 FROM songs WHERE id = ?').get(song.id)) throw new Error(`La alabanza ${song.id} ya existe en producción.`);
}
summary.songs = missingSongs.length;
insertRows('songs', missingSongs);

const contributorLinks = selectByIds('song_contributors', 'song_id', missingSongIds);
const localContributors = selectByIds('contributors', 'id', unique(contributorLinks.map(row => row.contributor_id)));
const contributorPlan = planNamedRows('contributors', localContributors, 'name');
const contributors = contributorPlan.rows;
const mappedContributorLinks = contributorLinks.map(row => ({ ...row, contributor_id: contributorPlan.idMap.get(row.contributor_id) }));
const themeLinks = selectByIds('song_themes', 'song_id', missingSongIds);
const localThemes = selectByIds('themes', 'id', unique(themeLinks.map(row => row.theme_id)));
const themePlan = planNamedRows('themes', localThemes, 'slug');
const themes = themePlan.rows;
const mappedThemeLinks = themeLinks.map(row => ({ ...row, theme_id: themePlan.idMap.get(row.theme_id) }));
const resources = remapIntegerIds('resources', selectByIds('resources', 'song_id', missingSongIds));
const researchSources = remapIntegerIds('song_research_sources', selectByIds('song_research_sources', 'song_id', missingSongIds));

summary.contributors = contributors.length;
summary.themes = themes.length;
summary.resources = resources.length;
insertRows('contributors', contributors);
insertRows('themes', themes);
insertRows('song_contributors', mappedContributorLinks);
insertRows('song_themes', mappedThemeLinks);
insertRows('resources', resources);
insertRows('song_research_sources', researchSources);

for (const song of selectByIds('songs', 'id', lifecycleSongIds)) {
  const values = remapUserReferences(song, ['updated_by', 'archived_by', 'deleted_by']);
  statements.push(`UPDATE songs SET published=${literal(values.published)}, updated_by=${literal(values.updated_by)}, updated_at=${literal(values.updated_at)}, archived_by=${literal(values.archived_by)}, archived_at=${literal(values.archived_at)}, archive_reason=${literal(values.archive_reason)}, deleted_by=${literal(values.deleted_by)}, deleted_at=${literal(values.deleted_at)} WHERE id=${literal(values.id)};`);
}
summary.lifecycleUpdates = lifecycleSongIds.length;

const operationalTables = [
  ['ministry_events', ['created_by', 'updated_by', 'published_by']],
  ['event_sections', []],
  ['event_songs', []],
  ['event_assignments', ['user_id']],
  ['event_song_assignments', ['user_id']],
  ['event_song_settings', []],
  ['rehearsal_targets', []],
  ['rehearsal_studies', []],
  ['study_materials', []],
];

for (const [table, userColumns] of operationalTables) {
  const rows = db.prepare(`SELECT * FROM ${table}`).all().map(row => remapUserReferences(row, userColumns));
  summary[table] = rows.length;
  insertRows(table, rows);
}

const sql = [
  '-- Generado por scripts/build-operational-sync.mjs',
  '-- Sincronización operativa: no reemplaza el catálogo publicado ni los recursos existentes.',
  'PRAGMA defer_foreign_keys=TRUE;',
  ...statements,
].join('\n') + '\n';

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, sql, { encoding: 'utf8', flag: 'wx' });
db.close();
remote.close();

console.log(JSON.stringify({ source: path.basename(sourcePath), output: path.basename(outputPath), summary }, null, 2));

function insertRows(table, rows) {
  for (const row of rows) {
    const columns = Object.keys(row);
    if (columns.length === 0) continue;
    statements.push(`INSERT OR ABORT INTO ${table} (${columns.map(identifier).join(', ')}) VALUES (${columns.map(column => literal(row[column])).join(', ')});`);
  }
}

function selectByIds(table, column, ids) {
  if (ids.length === 0) return [];
  const placeholders = ids.map(() => '?').join(',');
  return db.prepare(`SELECT * FROM ${table} WHERE ${column} IN (${placeholders}) ORDER BY ${column}`).all(...ids);
}

function remapUserReferences(row, columns) {
  const result = { ...row };
  for (const column of columns) result[column] = remapUserId(result[column]);
  return result;
}

function planNamedRows(table, localRows, identityColumn) {
  const remoteRows = remote.prepare(`SELECT * FROM ${table}`).all();
  const remoteByIdentity = new Map(remoteRows.map(row => [normalize(row[identityColumn]), row]));
  const usedIds = new Set(remoteRows.map(row => Number(row.id)));
  let nextId = Math.max(0, ...usedIds, ...localRows.map(row => Number(row.id))) + 1;
  const rows = [];
  const idMap = new Map();
  for (const row of localRows) {
    const existing = remoteByIdentity.get(normalize(row[identityColumn]));
    if (existing) {
      idMap.set(row.id, existing.id);
      continue;
    }
    let id = Number(row.id);
    while (usedIds.has(id)) id = nextId++;
    usedIds.add(id);
    rows.push({ ...row, id });
    idMap.set(row.id, id);
  }
  return { rows, idMap };
}

function remapIntegerIds(table, rows) {
  const usedIds = new Set(remote.prepare(`SELECT id FROM ${table}`).all().map(row => Number(row.id)));
  let nextId = Math.max(0, ...usedIds, ...rows.map(row => Number(row.id))) + 1;
  return rows.map(row => {
    let id = Number(row.id);
    while (usedIds.has(id)) id = nextId++;
    usedIds.add(id);
    return { ...row, id };
  });
}

function loadRemoteSnapshot(file) {
  const snapshot = new DatabaseSync(':memory:');
  snapshot.exec('PRAGMA foreign_keys=OFF');
  snapshot.exec(fs.readFileSync(file, 'utf8'));
  return snapshot;
}

function normalize(value) { return String(value ?? '').trim().toLocaleLowerCase('es'); }

function unique(values) { return [...new Set(values)]; }
function identifier(value) { return `"${String(value).replaceAll('"', '""')}"`; }
function literal(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number' || typeof value === 'bigint') return String(value);
  return `'${String(value).replaceAll("'", "''")}'`;
}
function requiredValue(name) {
  const index = args.indexOf(name);
  const value = index >= 0 ? args[index + 1] : null;
  if (!value) throw new Error(`Falta ${name} <valor>.`);
  return value;
}
function requiredPath(name) {
  const value = path.resolve(requiredValue(name));
  if (!fs.existsSync(value)) throw new Error(`No existe el archivo indicado en ${name}: ${value}`);
  return value;
}
function outputFile(name) {
  const value = path.resolve(requiredValue(name));
  if (fs.existsSync(value)) throw new Error(`El archivo de salida ya existe: ${value}`);
  return value;
}
function numberList(name) {
  const values = requiredValue(name).split(',').map(value => Number(value.trim()));
  if (values.some(value => !Number.isInteger(value) || value < 1)) throw new Error(`${name} contiene identificadores inválidos.`);
  return unique(values);
}
