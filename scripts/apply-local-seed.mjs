import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const projectRoot = process.cwd();
const d1Dir = path.join(projectRoot, '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
const sqlPath = path.join(projectRoot, 'seed-catalog-local.sql');

if (!fs.existsSync(d1Dir)) {
  console.error(`Error: D1 directory not found at ${d1Dir}`);
  process.exit(1);
}

if (!fs.existsSync(sqlPath)) {
  console.error(`Error: SQL seed file not found at ${sqlPath}`);
  process.exit(1);
}

// Find active sqlite file (excluding metadata and backups)
const files = fs.readdirSync(d1Dir);
const targetFile = files.find(f => f.endsWith('.sqlite') && !f.startsWith('metadata') && !f.includes('backup') && !f.includes('bak'));

if (!targetFile) {
  console.error('Error: Could not find active local D1 sqlite database file.');
  process.exit(1);
}

const dbPath = path.join(d1Dir, targetFile);
console.log(`[TARGET] Applying seed to local SQLite file: ${targetFile}`);

const sqlContent = fs.readFileSync(sqlPath, 'utf8');
const db = new DatabaseSync(dbPath);

console.log('[EXECUTION] Executing SQL script...');
db.exec(sqlContent);
console.log('[EXECUTION] SQL script executed successfully.');

// Verification Queries (FASE 5)
console.log('\n--- VERIFICATION REPORT (FASE 5) ---');

const songsCount = db.prepare('SELECT COUNT(*) as count FROM songs WHERE published = 1 AND deleted_at IS NULL;').get().count;
const totalSongsCount = db.prepare('SELECT COUNT(*) as count FROM songs;').get().count;
const contributorsCount = db.prepare('SELECT COUNT(*) as count FROM contributors;').get().count;
const songContributorsCount = db.prepare('SELECT COUNT(*) as count FROM song_contributors;').get().count;
const themesCount = db.prepare('SELECT COUNT(*) as count FROM themes;').get().count;
const songThemesCount = db.prepare('SELECT COUNT(*) as count FROM song_themes;').get().count;
const resourcesCount = db.prepare('SELECT COUNT(*) as count FROM resources;').get().count;
const minMaxSong = db.prepare('SELECT MIN(id) as minId, MAX(id) as maxId FROM songs;').get();
const metaSeed = db.prepare("SELECT value FROM app_meta WHERE key = 'catalog_seed_v1';").get()?.value;
const metaDrive = db.prepare("SELECT value FROM app_meta WHERE key = 'drive_tonalities_v1';").get()?.value;
const duplicateIds = db.prepare('SELECT id, COUNT(*) as c FROM songs GROUP BY id HAVING c > 1;').all();

console.log(`1. Active published songs: ${songsCount} (Expected: 179)`);
console.log(`2. Total songs: ${totalSongsCount}`);
console.log(`3. Contributors: ${contributorsCount}`);
console.log(`4. Song-Contributors links: ${songContributorsCount}`);
console.log(`5. Themes: ${themesCount}`);
console.log(`6. Song-Themes links: ${songThemesCount}`);
console.log(`7. Resources: ${resourcesCount}`);
console.log(`8. Song IDs Range: [min: ${minMaxSong.minId}, max: ${minMaxSong.maxId}]`);
console.log(`9. app_meta.catalog_seed_v1: ${metaSeed}`);
console.log(`10. app_meta.drive_tonalities_v1: ${metaDrive}`);
console.log(`11. Duplicate Song IDs: ${duplicateIds.length === 0 ? 'None (OK)' : JSON.stringify(duplicateIds)}`);

if (songsCount === 179 && duplicateIds.length === 0 && metaSeed === 'complete') {
  console.log('\n[STATUS] ALL VERIFICATIONS PASSED PERFECTLY (179 songs active in local D1).');
} else {
  console.error('\n[STATUS] VERIFICATION MISMATCH!');
  process.exit(1);
}
