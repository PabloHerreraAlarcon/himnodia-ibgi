import path from 'node:path';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const projectRoot = process.cwd();
const d1Dir = path.join(projectRoot, '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
const backupJsonPath = path.join(projectRoot, 'backups', 'catalogo-produccion-privado.json');
const backupsDir = path.join(projectRoot, 'backups');

if (!fs.existsSync(backupJsonPath)) {
  console.error(`Error: Archivo de respaldo no encontrado en ${backupJsonPath}`);
  process.exit(1);
}

// 1. Detectar archivo SQLite activo
const files = fs.readdirSync(d1Dir);
const targetFile = files.find(f => f.endsWith('.sqlite') && !f.startsWith('metadata') && !f.includes('backup') && !f.includes('bak'));

if (!targetFile) {
  console.error('Error: No se encontró la base de datos local SQLite de D1.');
  process.exit(1);
}

const dbPath = path.join(d1Dir, targetFile);
console.log(`[TARGET] Base de datos D1 local: ${targetFile}`);

// 2. Crear respaldo de la base SQLite local
if (!fs.existsSync(backupsDir)) {
  fs.mkdirSync(backupsDir, { recursive: true });
}
const dbBackupPath = path.join(backupsDir, `d1-local-pre-private-sync-${Date.now()}.sqlite`);
fs.copyFileSync(dbPath, dbBackupPath);
console.log(`[BACKUP] Copia de seguridad local creada en: ${dbBackupPath}`);

// 3. Cargar y parsear JSON privado
const privateData = JSON.parse(fs.readFileSync(backupJsonPath, 'utf8'));
const songs = privateData.songs;

if (!Array.isArray(songs) || songs.length !== 179) {
  console.error(`Error: Se esperaban 179 canciones, pero se encontraron ${songs?.length}`);
  process.exit(1);
}

console.log(`[DATA] 179 canciones cargadas desde el respaldo privado.`);

// 4. Ejecutar reconciliación transaccional
const db = new DatabaseSync(dbPath);
const now = Math.floor(Date.now() / 1000);

db.exec('BEGIN TRANSACTION;');

try {
  // A. Actualizar canciones (instrumentation y director_notes)
  const updateSong = db.prepare(`
    UPDATE songs 
    SET instrumentation = ?, director_notes = ? 
    WHERE id = ?;
  `);

  let updatedSongsCount = 0;
  for (const s of songs) {
    const numericId = parseInt(s.id.replace(/^db-/, ''), 10);
    const musicians = s.musicians ? String(s.musicians).trim() : '';
    const directorNotes = s.directorNotes ? String(s.directorNotes).trim() : '';

    updateSong.run(musicians, directorNotes, numericId);
    updatedSongsCount++;
  }
  console.log(`[SYNC] ${updatedSongsCount} canciones actualizadas con instrumentation y director_notes reales.`);

  // B. Reconciliar tabla resources (eliminar anteriores y reinsertar los 627 recursos exactos)
  db.exec('DELETE FROM resources;');

  const insertResource = db.prepare(`
    INSERT INTO resources (
      song_id,
      kind,
      label,
      visibility,
      object_key,
      external_url,
      mime_type,
      created_at
    ) VALUES (?, ?, ?, ?, NULL, ?, ?, ?);
  `);

  let insertedResourcesCount = 0;
  for (const s of songs) {
    const numericId = parseInt(s.id.replace(/^db-/, ''), 10);
    if (Array.isArray(s.resources)) {
      for (const r of s.resources) {
        const label = String(r.label || '').trim();
        const url = r.url ? String(r.url).trim() : null;
        const kind = r.kind === 'AUDIO' ? 'audio' : (label.toLowerCase().includes('acorde') || label.toLowerCase().includes('cifrado') ? 'chords' : 'score');
        const visibility = r.visibility === 'private' ? 'private' : 'public';
        const mimeType = kind === 'audio' ? 'audio/mpeg' : 'application/pdf';

        insertResource.run(numericId, kind, label, visibility, url, mimeType, now);
        insertedResourcesCount++;
      }
    }
  }
  console.log(`[SYNC] ${insertedResourcesCount} recursos insertados con visibility y URLs de Drive exactas.`);

  db.exec('COMMIT;');
  console.log('[SYNC] Transacción completada con éxito.');
} catch (error) {
  db.exec('ROLLBACK;');
  console.error('[ERROR] Error durante la sincronización. Transacción revertida.', error);
  process.exit(1);
}

// 5. Auditoría post-reconciliación
console.log('\n--- AUDITORÍA POST-RECONCILIACIÓN ---');

const totalSongs = db.prepare('SELECT COUNT(*) as c FROM songs;').get().c;
const songsWithMusicians = db.prepare("SELECT COUNT(*) as c FROM songs WHERE instrumentation IS NOT NULL AND trim(instrumentation) <> '';").get().c;
const countInstrumentistas = db.prepare("SELECT COUNT(*) as c FROM songs WHERE instrumentation = 'Instrumentistas';").get().c;
const countMusicos = db.prepare("SELECT COUNT(*) as c FROM songs WHERE instrumentation = 'Músicos';").get().c;
const countDirectorNotes = db.prepare("SELECT COUNT(*) as c FROM songs WHERE director_notes IS NOT NULL AND trim(director_notes) <> '';").get().c;

const totalResources = db.prepare('SELECT COUNT(*) as c FROM resources;').get().c;
const publicResources = db.prepare("SELECT COUNT(*) as c FROM resources WHERE visibility = 'public';").get().c;
const privateResources = db.prepare("SELECT COUNT(*) as c FROM resources WHERE visibility = 'private';").get().c;
const externalResources = db.prepare("SELECT COUNT(*) as c FROM resources WHERE external_url IS NOT NULL AND trim(external_url) <> '';").get().c;
const internalResources = db.prepare("SELECT COUNT(*) as c FROM resources WHERE object_key IS NOT NULL AND trim(object_key) <> '';").get().c;

const duplicateSongs = db.prepare('SELECT id, COUNT(*) as c FROM songs GROUP BY id HAVING c > 1;').all();
const duplicateResources = db.prepare('SELECT song_id, label, external_url, COUNT(*) as c FROM resources GROUP BY song_id, label, external_url HAVING c > 1;').all();

console.log(`1. Total canciones: ${totalSongs} (Esperado: 179)`);
console.log(`2. Canciones con participación: ${songsWithMusicians} (Esperado: 179)`);
console.log(`3. Canciones con Instrumentistas: ${countInstrumentistas} (Esperado: 73)`);
console.log(`4. Canciones con Músicos: ${countMusicos} (Esperado: 106)`);
console.log(`5. Canciones con director_notes: ${countDirectorNotes} (Esperado: 10)`);
console.log(`6. Total recursos: ${totalResources} (Esperado: 627)`);
console.log(`7. Recursos públicos: ${publicResources} (Esperado: 432)`);
console.log(`8. Recursos privados: ${privateResources} (Esperado: 195)`);
console.log(`9. Recursos externos (Google Drive): ${externalResources} (Esperado: 627)`);
console.log(`10. Recursos internos (R2): ${internalResources} (Esperado: 0)`);
console.log(`11. Canciones duplicadas: ${duplicateSongs.length === 0 ? '0 (Ninguna)' : JSON.stringify(duplicateSongs)}`);
console.log(`12. Recursos duplicados: ${duplicateResources.length === 0 ? '0 (Ninguno)' : JSON.stringify(duplicateResources)}`);

const allPassed = 
  totalSongs === 179 &&
  songsWithMusicians === 179 &&
  countInstrumentistas === 73 &&
  countMusicos === 106 &&
  countDirectorNotes === 10 &&
  totalResources === 627 &&
  publicResources === 432 &&
  privateResources === 195 &&
  externalResources === 627 &&
  internalResources === 0 &&
  duplicateSongs.length === 0 &&
  duplicateResources.length === 0;

if (allPassed) {
  console.log('\n[STATUS] TODAS LAS VALIDACIONES PASARON AL 100%.');
} else {
  console.error('\n[STATUS] ERROR: AL MENOS UNA VALIDACIÓN NO COINCIDE.');
  process.exit(1);
}
