import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const projectRoot = process.cwd();
const snapshotPath = path.join(projectRoot, 'backups', 'd1-production-snapshot-for-local-2026-09-02.sql');
const targetLocalDbPath = path.join(
  projectRoot,
  '.wrangler',
  'state',
  'v3',
  'd1',
  'miniflare-D1DatabaseObject',
  'c7c6c54b81e275a5eab7d164437bd119cb73310b41bad4d38bd11e579f64872f.sqlite'
);

if (!fs.existsSync(snapshotPath)) {
  console.error(`[ERROR] No existe el archivo de snapshot: ${snapshotPath}`);
  process.exit(1);
}

if (!fs.existsSync(targetLocalDbPath)) {
  console.error(`[ERROR] No existe la base D1 local en: ${targetLocalDbPath}`);
  process.exit(1);
}

console.log('==================================================');
console.log('IMPORTACIÓN EXCLUSIVAMENTE LOCAL DE SNAPSHOT D1');
console.log('==================================================');
console.log(`[ORIGEN]  ${snapshotPath}`);
console.log(`[DESTINO] ${targetLocalDbPath}`);
console.log('NOTA: Esta operación solo modifica archivos locales.');
console.log('NO se conecta a la red ni envía comandos a Cloudflare.');
console.log('--------------------------------------------------');

// 1. Construir la base en un archivo temporal local
const tempDbPath = path.join(projectRoot, 'scratch', 'temp_production_sync.sqlite');
if (fs.existsSync(tempDbPath)) fs.unlinkSync(tempDbPath);

console.log('[1/5] Inicializando base temporal limpia...');
const tempDb = new DatabaseSync(tempDbPath);
tempDb.exec('PRAGMA foreign_keys = OFF;');

console.log('[2/5] Leyendo y ejecutando SQL del snapshot...');
const sqlContent = fs.readFileSync(snapshotPath, 'utf8');
tempDb.exec(sqlContent);
console.log('  SQL ejecutado exitosamente.');

console.log('[3/5] Verificando y preservando cuentas de administración local...');
// Asegurar admin primario
const adminPrimary = tempDb.prepare("SELECT * FROM users WHERE email = 'pablo.herrera.alarcon@hotmail.es';").get();
if (adminPrimary) {
  tempDb.prepare("UPDATE users SET role = 'admin', status = 'active', auth_subject = '371db40e-59cd-4143-9431-82bcf22996a2' WHERE email = 'pablo.herrera.alarcon@hotmail.es';").run();
  console.log('  Admin primario (pablo.herrera.alarcon@hotmail.es) verificado y activo.');
}

// Asegurar admin secundario inacapmail para pruebas locales si existe en Supabase local
const adminSec = tempDb.prepare("SELECT * FROM users WHERE email = 'pablo.herrera65@inacapmail.cl';").get();
if (!adminSec) {
  tempDb.prepare(`
    INSERT INTO users (id, email, first_name, last_name, status, role, created_at, auth_subject, musical_status)
    VALUES ('user_local_dev_inacap', 'pablo.herrera65@inacapmail.cl', 'Pablo', 'Herrera', 'active', 'admin', strftime('%s','now'), 'df5c7c50-09d4-4fb8-aabb-9c3e755a4246', 'active');
  `).run();
  console.log('  Admin secundario (pablo.herrera65@inacapmail.cl) registrado para desarrollo local.');
} else {
  tempDb.prepare("UPDATE users SET role = 'admin', status = 'active', auth_subject = 'df5c7c50-09d4-4fb8-aabb-9c3e755a4246' WHERE email = 'pablo.herrera65@inacapmail.cl';").run();
  console.log('  Admin secundario (pablo.herrera65@inacapmail.cl) verificado y activo.');
}

tempDb.close();

console.log('[4/5] Reemplazando base D1 local activa en .wrangler...');
// Eliminar archivos WAL y SHM anteriores para evitar inconsistencias
for (const ext of ['-shm', '-wal']) {
  const extFile = targetLocalDbPath + ext;
  if (fs.existsSync(extFile)) {
    fs.unlinkSync(extFile);
    console.log(`  Eliminado ${path.basename(extFile)}`);
  }
}

// Copiar archivo temporal al destino definitivo
fs.copyFileSync(tempDbPath, targetLocalDbPath);
fs.unlinkSync(tempDbPath);
console.log('  Base D1 local actualizada correctamente.');

console.log('[5/5] Ejecutando reconciliación sobre D1 local...');
const localDb = new DatabaseSync(targetLocalDbPath);

const metrics = {
  activeSongs: localDb.prepare('SELECT count(*) as c FROM songs WHERE published = 1 AND archived_at IS NULL AND deleted_at IS NULL;').get().c,
  totalEvents: localDb.prepare("SELECT count(*) as c FROM ministry_events WHERE status = 'completed' AND kind != 'rehearsal';").get().c,
  totalPerformances: localDb.prepare(`
    SELECT count(*) as c FROM event_song_outcomes eso
    JOIN event_songs es ON eso.event_song_id = es.id
    JOIN ministry_events me ON es.event_id = me.id
    WHERE eso.status = 'performed' AND me.status = 'completed' AND me.kind != 'rehearsal';
  `).get().c,
  uniqueSongs: localDb.prepare(`
    SELECT count(DISTINCT es.song_id) as c FROM event_song_outcomes eso
    JOIN event_songs es ON eso.event_song_id = es.id
    JOIN ministry_events me ON es.event_id = me.id
    WHERE eso.status = 'performed' AND me.status = 'completed' AND me.kind != 'rehearsal';
  `).get().c,
  activeUsed: localDb.prepare(`
    WITH active_catalog AS (
      SELECT id FROM songs WHERE published = 1 AND archived_at IS NULL AND deleted_at IS NULL
    )
    SELECT count(DISTINCT es.song_id) as c FROM event_song_outcomes eso
    JOIN event_songs es ON eso.event_song_id = es.id
    JOIN ministry_events me ON es.event_id = me.id
    WHERE eso.status = 'performed' AND me.status = 'completed' AND me.kind != 'rehearsal'
      AND es.song_id IN (SELECT id FROM active_catalog);
  `).get().c,
  users: localDb.prepare('SELECT count(*) as c FROM users;').get().c,
  ministryEvents: localDb.prepare('SELECT count(*) as c FROM ministry_events;').get().c,
  eventSections: localDb.prepare('SELECT count(*) as c FROM event_sections;').get().c,
  eventSongs: localDb.prepare('SELECT count(*) as c FROM event_songs;').get().c,
  eventSongOutcomes: localDb.prepare('SELECT count(*) as c FROM event_song_outcomes;').get().c,
  eventAssignments: localDb.prepare('SELECT count(*) as c FROM event_assignments;').get().c,
  eventSongAssignments: localDb.prepare('SELECT count(*) as c FROM event_song_assignments;').get().c,
  eventSongSettings: localDb.prepare('SELECT count(*) as c FROM event_song_settings;').get().c,
  eventAttendance: localDb.prepare('SELECT count(*) as c FROM event_attendance;').get().c,
};

metrics.activeUnused = metrics.activeSongs - metrics.activeUsed;

console.log('\n--- RESULTADOS DE RECONCILIACIÓN EN LOCAL ---');
console.log(`- Canciones activas:                  ${metrics.activeSongs} (Esperado: 179)`);
console.log(`- Actividades finalizadas no-ensayo:  ${metrics.totalEvents} (Esperado: 30)`);
console.log(`- Interpretaciones confirmadas:       ${metrics.totalPerformances} (Esperado: 235)`);
console.log(`- Canciones distintas interpretadas:  ${metrics.uniqueSongs} (Esperado: 152)`);
console.log(`- activeUsed:                         ${metrics.activeUsed} (Esperado: 151)`);
console.log(`- activeUnused:                       ${metrics.activeUnused} (Esperado: 28)`);
console.log(`- users:                              ${metrics.users}`);
console.log(`- ministry_events (totales):          ${metrics.ministryEvents}`);
console.log(`- event_sections:                     ${metrics.eventSections}`);
console.log(`- event_songs:                        ${metrics.eventSongs}`);
console.log(`- event_song_outcomes:                ${metrics.eventSongOutcomes}`);
console.log(`- event_assignments:                  ${metrics.eventAssignments}`);
console.log(`- event_song_assignments:             ${metrics.eventSongAssignments}`);
console.log(`- event_song_settings:                ${metrics.eventSongSettings}`);
console.log(`- event_attendance:                   ${metrics.eventAttendance}`);

localDb.close();

if (
  metrics.activeSongs === 179 &&
  metrics.totalEvents === 30 &&
  metrics.totalPerformances === 235 &&
  metrics.uniqueSongs === 152 &&
  metrics.activeUsed === 151 &&
  metrics.activeUnused === 28
) {
  console.log('\n[ÉXITO] Todos los indicadores reconcilian al 100% con la producción auditada.');
} else {
  console.error('\n[ERROR] Se detectó discrepancia en la reconciliación local.');
  process.exit(1);
}
