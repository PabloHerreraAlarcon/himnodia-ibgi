import path from 'node:path';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const projectRoot = process.cwd();
const d1Dir = path.join(projectRoot, '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
const backupJsonPath = path.join(projectRoot, 'backups', 'catalogo-produccion-privado.json');

const targetFile = fs.readdirSync(d1Dir).find(f => f.endsWith('.sqlite') && !f.startsWith('metadata') && !f.includes('backup') && !f.includes('bak'));
const db = new DatabaseSync(path.join(d1Dir, targetFile));
const json = JSON.parse(fs.readFileSync(backupJsonPath, 'utf8'));
const jsonSongs = json.songs;

console.log('====================================================');
console.log('AUDITORÍA DE INTEGRIDAD FINAL: D1 LOCAL vs JSON PRIVADO');
console.log('====================================================\n');

// 1. Conteo de canciones
const dbSongs = db.prepare('SELECT id, title, instrumentation, director_notes FROM songs;').all();
console.log(`1. Total de canciones:`);
console.log(`   - En JSON: ${jsonSongs.length}`);
console.log(`   - En D1:   ${dbSongs.length}`);
console.log(`   - Coinciden: ${jsonSongs.length === 179 && dbSongs.length === 179 ? 'SÍ (179 exactas)' : 'NO'}\n`);

// 2. Comprobación canción por canción (musicians y directorNotes)
const dbSongsMap = new Map(dbSongs.map(s => [s.id, s]));
const musMismatches = [];
const dirMismatches = [];
const missingInDb = [];

for (const js of jsonSongs) {
  const numId = parseInt(js.id.replace(/^db-/, ''), 10);
  const dbS = dbSongsMap.get(numId);
  if (!dbS) {
    missingInDb.push(js.id);
    continue;
  }

  const jMus = js.musicians ? String(js.musicians).trim() : '';
  const dMus = dbS.instrumentation ? String(dbS.instrumentation).trim() : '';
  if (jMus !== dMus) {
    musMismatches.push({ id: js.id, title: js.title, jsonMus: jMus, dbMus: dMus });
  }

  const jDir = js.directorNotes ? String(js.directorNotes).trim() : '';
  const dDir = dbS.director_notes ? String(dbS.director_notes).trim() : '';
  if (jDir !== dDir) {
    dirMismatches.push({ id: js.id, title: js.title, jsonDir: jDir, dbDir: dDir });
  }
}

const missingInJson = [];
for (const [id] of dbSongsMap) {
  if (!jsonSongs.some(js => parseInt(js.id.replace(/^db-/, ''), 10) === id)) {
    missingInJson.push(id);
  }
}

console.log(`2. Integridad de canciones y metadatos individuales:`);
console.log(`   - Canciones del JSON ausentes en D1: ${missingInDb.length === 0 ? '0 (Ninguna)' : missingInDb.join(', ')}`);
console.log(`   - Canciones de D1 ausentes en JSON: ${missingInJson.length === 0 ? '0 (Ninguna)' : missingInJson.join(', ')}`);
console.log(`   - Discrepancias en musicians (canción por canción): ${musMismatches.length === 0 ? '0 (100% coincidencia exacta)' : musMismatches.length}`);
console.log(`   - Discrepancias en directorNotes (canción por canción): ${dirMismatches.length === 0 ? '0 (100% coincidencia exacta)' : dirMismatches.length}\n`);

// 3. Auditoría de Recursos
const dbResources = db.prepare('SELECT id, song_id, kind, label, visibility, external_url FROM resources;').all();
const dbResPub = db.prepare("SELECT COUNT(*) as c FROM resources WHERE visibility = 'public';").get().c;
const dbResPriv = db.prepare("SELECT COUNT(*) as c FROM resources WHERE visibility = 'private';").get().c;

let jsonResTotal = 0;
let jsonResPub = 0;
let jsonResPriv = 0;

for (const js of jsonSongs) {
  if (Array.isArray(js.resources)) {
    jsonResTotal += js.resources.length;
    for (const r of js.resources) {
      if (r.visibility === 'private') jsonResPriv++;
      else jsonResPub++;
    }
  }
}

console.log(`3. Total y visibilidad de Recursos:`);
console.log(`   - Total en JSON: ${jsonResTotal} | Total en D1: ${dbResources.length}`);
console.log(`   - Públicos en JSON: ${jsonResPub} | Públicos en D1: ${dbResPub}`);
console.log(`   - Privados en JSON: ${jsonResPriv} | Privados en D1: ${dbResPriv}`);
console.log(`   - Coincidencia perfecta: ${jsonResTotal === 627 && dbResources.length === 627 && jsonResPub === 432 && dbResPub === 432 && jsonResPriv === 195 && dbResPriv === 195 ? 'SÍ' : 'NO'}\n`);

// 4. Recursos huérfanos y duplicados
const orphanRes = db.prepare('SELECT r.id, r.song_id FROM resources r LEFT JOIN songs s ON r.song_id = s.id WHERE s.id IS NULL;').all();
const dupSongs = db.prepare('SELECT id, COUNT(*) as c FROM songs GROUP BY id HAVING c > 1;').all();
const dupRes = db.prepare('SELECT song_id, label, external_url, COUNT(*) as c FROM resources GROUP BY song_id, label, external_url HAVING c > 1;').all();

console.log(`4. Verificación de anomalías:`);
console.log(`   - Recursos huérfanos (sin canción válida): ${orphanRes.length === 0 ? '0 (Ninguno)' : orphanRes.length}`);
console.log(`   - Canciones duplicadas en D1: ${dupSongs.length === 0 ? '0 (Ninguna)' : dupSongs.length}`);
console.log(`   - Recursos duplicados en D1: ${dupRes.length === 0 ? '0 (Ninguno)' : dupRes.length}\n`);

// 5. Comparación recurso por recurso
let resourceMismatch = 0;
for (const js of jsonSongs) {
  const numId = parseInt(js.id.replace(/^db-/, ''), 10);
  const dbSongRes = dbResources.filter(r => r.song_id === numId);
  const jsonSongRes = js.resources || [];

  if (dbSongRes.length !== jsonSongRes.length) {
    resourceMismatch++;
    continue;
  }

  for (const jr of jsonSongRes) {
    const found = dbSongRes.find(dr => 
      dr.label === jr.label.trim() && 
      dr.external_url === jr.url.trim() &&
      dr.visibility === (jr.visibility === 'private' ? 'private' : 'public')
    );
    if (!found) {
      resourceMismatch++;
    }
  }
}

console.log(`5. Mapeo exacto Recurso -> Canción:`);
console.log(`   - Discrepancias de asociación o URLs: ${resourceMismatch === 0 ? '0 (100% de los 627 recursos asociados y mapeados con URLs exactas)' : resourceMismatch}\n`);

const allPassed = 
  jsonSongs.length === 179 &&
  dbSongs.length === 179 &&
  musMismatches.length === 0 &&
  dirMismatches.length === 0 &&
  missingInDb.length === 0 &&
  missingInJson.length === 0 &&
  dbResources.length === 627 &&
  dbResPub === 432 &&
  dbResPriv === 195 &&
  orphanRes.length === 0 &&
  dupSongs.length === 0 &&
  dupRes.length === 0 &&
  resourceMismatch === 0;

if (allPassed) {
  console.log('[RESULTADO FINAL] AUDITORÍA DE INTEGRIDAD APROBADA AL 100%.');
} else {
  console.error('[RESULTADO FINAL] FALLÓ LA AUDITORÍA DE INTEGRIDAD.');
  process.exit(1);
}
