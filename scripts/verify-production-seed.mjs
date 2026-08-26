import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const projectRoot = process.cwd();
const sqlPath = path.join(projectRoot, 'seed-catalog-production.sql');

if (!fs.existsSync(sqlPath)) {
  console.error(`Error: File not found at ${sqlPath}`);
  process.exit(1);
}

const sqlContent = fs.readFileSync(sqlPath, 'utf8');
const stats = fs.statSync(sqlPath);

console.log('==================================================');
console.log('AUDITORÍA ESTÁTICA DEL SEED DE PRODUCCIÓN');
console.log('==================================================\n');

console.log(`1. Tamaño del archivo: ${(stats.size / 1024).toFixed(2)} KB (${stats.size.toLocaleString('es-CL')} bytes)`);

// Conteo por tabla
console.log('\n2. Conteo exacto de sentencias INSERT por tabla:');
const expectedCounts = {
  contributors: 48,
  themes: 38,
  songs: 179,
  song_contributors: 63,
  song_themes: 55,
  resources: 627,
  app_meta: 2
};

let allCountsMatch = true;
for (const [table, expected] of Object.entries(expectedCounts)) {
  const re = new RegExp(`INSERT INTO ${table} `, 'g');
  const actual = (sqlContent.match(re) || []).length;
  const match = actual === expected ? 'OK' : 'MISMATCH';
  if (actual !== expected) allCountsMatch = false;
  console.log(`   - INSERT INTO ${table.padEnd(20)}: ${actual.toString().padStart(4)} (Esperado: ${expected}) [${match}]`);
}

const totalInserts = (sqlContent.match(/INSERT INTO /g) || []).length;
console.log(`   - TOTAL SENTENCIAS INSERT:       ${totalInserts} (Esperado: 1.012)\n`);

// Verificación de comandos destructivos
console.log('3. Verificación de operaciones destructivas:');
const destructiveWords = ['DELETE', 'DROP', 'TRUNCATE', 'REPLACE', 'UPDATE', 'BEGIN', 'COMMIT', 'ALTER'];
let hasDestructive = false;
for (const word of destructiveWords) {
  const re = new RegExp(`(?:^|;\\s*)${word}\\b`, 'im');
  const found = re.test(sqlContent);
  if (found) hasDestructive = true;
  console.log(`   - Contiene ${word.padEnd(10)}: ${found ? 'SÍ (PELIGRO)' : 'NO (Limpio)'}`);
}

// Verificación de tablas prohibidas (usuarios, eventos, logs)
console.log('\n4. Verificación de exclusión de usuarios y eventos:');
const forbiddenTables = [
  'users', 'ministry_events', 'event_sections', 'event_songs',
  'event_assignments', 'event_song_assignments', 'event_song_settings',
  'rehearsal_targets', 'rehearsal_studies', 'study_materials', 'audit_log'
];

let hasForbidden = false;
for (const table of forbiddenTables) {
  const re = new RegExp(`INSERT INTO ${table}\\b`, 'i');
  const found = re.test(sqlContent);
  if (found) hasForbidden = true;
  console.log(`   - Inserciones en ${table.padEnd(25)}: ${found ? 'SÍ (PELIGRO)' : '0 (Limpio)'}`);
}

// Validación dinámica en base SQLite local en memoria
console.log('\n==================================================');
console.log('VALIDACIÓN DINÁMICA: D1 MIGRADA EN MEMORIA');
console.log('==================================================\n');

const db = new DatabaseSync(':memory:');

// Aplicar migraciones Drizzle 0000 a 0011
const drizzleDir = path.join(projectRoot, 'drizzle');
const drizzleFiles = fs.readdirSync(drizzleDir).filter(f => f.endsWith('.sql')).sort();
console.log(`Aplicando ${drizzleFiles.length} migraciones de Drizzle...`);

for (const file of drizzleFiles) {
  const migSql = fs.readFileSync(path.join(drizzleDir, file), 'utf8');
  const stmts = migSql.split('--> statement-breakpoint');
  for (const s of stmts) {
    const trimmed = s.trim();
    if (trimmed) db.exec(trimmed);
  }
}
console.log('Todas las migraciones se aplicaron con éxito.');

// Ejecutar el seed
console.log('Ejecutando seed-catalog-production.sql...');
db.exec(sqlContent);
console.log('Seed ejecutado exitosamente sin errores SQL.');

// Foreign Key Check
const fkCheck = db.prepare('PRAGMA foreign_key_check;').all();
console.log(`\n5. PRAGMA foreign_key_check: ${fkCheck.length === 0 ? 'LIMPIO (0 violaciones de FK)' : JSON.stringify(fkCheck)}`);

// Integrity Check
const intCheck = db.prepare('PRAGMA integrity_check;').all();
console.log(`6. PRAGMA integrity_check:   ${JSON.stringify(intCheck[0])}`);

// Conteos reales en la BD
console.log('\n7. Conteos reales en la base de datos resultante:');
const countSongs = db.prepare('SELECT COUNT(*) as c FROM songs;').get().c;
const countPublished = db.prepare('SELECT COUNT(*) as c FROM songs WHERE published = 1 AND deleted_at IS NULL;').get().c;
const countResources = db.prepare('SELECT COUNT(*) as c FROM resources;').get().c;
const countPublicRes = db.prepare("SELECT COUNT(*) as c FROM resources WHERE visibility = 'public';").get().c;
const countPrivateRes = db.prepare("SELECT COUNT(*) as c FROM resources WHERE visibility = 'private';").get().c;
const countContributors = db.prepare('SELECT COUNT(*) as c FROM contributors;').get().c;
const countSongContrib = db.prepare('SELECT COUNT(*) as c FROM song_contributors;').get().c;
const countThemes = db.prepare('SELECT COUNT(*) as c FROM themes;').get().c;
const countSongThemes = db.prepare('SELECT COUNT(*) as c FROM song_themes;').get().c;
const countMeta = db.prepare('SELECT COUNT(*) as c FROM app_meta;').get().c;
const countUsers = db.prepare('SELECT COUNT(*) as c FROM users;').get().c;
const countEvents = db.prepare('SELECT COUNT(*) as c FROM ministry_events;').get().c;

console.log(`   - songs totales:             ${countSongs}`);
console.log(`   - songs publicadas activas:  ${countPublished}`);
console.log(`   - resources totales:         ${countResources}`);
console.log(`   - resources públicos:        ${countPublicRes}`);
console.log(`   - resources privados:        ${countPrivateRes}`);
console.log(`   - contributors:              ${countContributors}`);
console.log(`   - song_contributors:         ${countSongContrib}`);
console.log(`   - themes:                    ${countThemes}`);
console.log(`   - song_themes:               ${countSongThemes}`);
// Verificación de datos privados específicos
const countDirectorNotes = db.prepare("SELECT COUNT(*) as c FROM songs WHERE director_notes IS NOT NULL AND trim(director_notes) <> '';").get().c;
const countMusicos = db.prepare("SELECT COUNT(*) as c FROM songs WHERE instrumentation = 'Músicos';").get().c;
const countInstrumentistas = db.prepare("SELECT COUNT(*) as c FROM songs WHERE instrumentation = 'Instrumentistas';").get().c;

console.log(`   - director_notes presentes:  ${countDirectorNotes} (Esperado: 10)`);
console.log(`   - songs con 'Músicos':       ${countMusicos} (Esperado: 106)`);
console.log(`   - songs con 'Instrumentistas': ${countInstrumentistas} (Esperado: 73)`);
console.log(`   - users (debe ser 0):        ${countUsers}`);
console.log(`   - ministry_events (0):       ${countEvents}`);

const allValid = 
  allCountsMatch &&
  !hasDestructive &&
  !hasForbidden &&
  fkCheck.length === 0 &&
  countSongs === 179 &&
  countPublished === 179 &&
  countResources === 627 &&
  countPublicRes === 432 &&
  countPrivateRes === 195 &&
  countContributors === 48 &&
  countSongContrib === 63 &&
  countThemes === 38 &&
  countSongThemes === 55 &&
  countDirectorNotes === 10 &&
  countMusicos === 106 &&
  countInstrumentistas === 73 &&
  countMeta === 2 &&
  countUsers === 0 &&
  countEvents === 0;

console.log('\n==================================================');
if (allValid) {
  console.log('VEREDICTO FINAL: EL SEED ES 100% SEGURO Y VÁLIDO PARA PRODUCCIÓN.');
} else {
  console.error('VEREDICTO FINAL: SE DETECTARON ANOMALÍAS.');
  process.exit(1);
}
console.log('==================================================');
