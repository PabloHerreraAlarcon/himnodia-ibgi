import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { canonicalThemesList, songThemesMapping } from '../lib/song-themes-mapping.ts';

// Localizar base de datos activa
const activeDbPath = path.join(process.cwd(), '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject', 'c7c6c54b81e275a5eab7d164437bd119cb73310b41bad4d38bd11e579f64872f.sqlite');
console.log(`Conectando a base de datos D1 local: ${activeDbPath}`);
const db = new DatabaseSync(activeDbPath);

console.log('===============================================================');
console.log('MIGRACIÓN SEGURA: ESTANDARIZACIÓN DE 28 TEMÁTICAS CANÓNICAS');
console.log('===============================================================\n');

// 1. Verificación previa de estado
const preSongsCount = db.prepare('SELECT count(*) as c FROM songs;').get().c;
const preThemesCount = db.prepare('SELECT count(*) as c FROM themes;').get().c;
const preSongThemesCount = db.prepare('SELECT count(*) as c FROM song_themes;').get().c;
const preResourcesCount = db.prepare('SELECT count(*) as c FROM resources;').get().c;

console.log(`Estado antes de migrar:`);
console.log(`- Canciones: ${preSongsCount}`);
console.log(`- Temas en tabla 'themes': ${preThemesCount}`);
console.log(`- Vínculos en 'song_themes': ${preSongThemesCount}`);
console.log(`- Recursos (control de no-afectación): ${preResourcesCount}\n`);

if (preSongsCount !== 182) {
  throw new Error(`Se esperaban 182 canciones, se encontraron ${preSongsCount}. Abortando por seguridad.`);
}

try {
  db.exec('BEGIN TRANSACTION;');

  // 2. Insertar o sincronizar las 28 temáticas canónicas
  const insertThemeStmt = db.prepare(`
    INSERT INTO themes (name, slug)
    VALUES (?, ?)
    ON CONFLICT(slug) DO UPDATE SET name = excluded.name;
  `);

  for (const item of canonicalThemesList) {
    insertThemeStmt.run(item.name, item.slug);
  }
  console.log(`[OK] 28 temáticas canónicas sincronizadas en tabla 'themes'.`);

  // 3. Crear mapa slug -> id y name -> id
  const dbThemes = db.prepare('SELECT id, name, slug FROM themes;').all();
  const themeIdByName = new Map(dbThemes.map(t => [t.name, t.id]));
  const canonicalThemeIds = new Set(canonicalThemesList.map(item => themeIdByName.get(item.name)));

  // Validar que todos los 28 temas tengan ID
  for (const item of canonicalThemesList) {
    if (!themeIdByName.has(item.name)) {
      throw new Error(`El tema canónico "${item.name}" no obtuvo ID en la base de datos.`);
    }
  }

  // 4. Actualizar cada canción
  const deleteSongThemesStmt = db.prepare('DELETE FROM song_themes WHERE song_id = ?;');
  const insertSongThemeStmt = db.prepare('INSERT INTO song_themes (song_id, theme_id) VALUES (?, ?);');
  const updateSongTextThemeStmt = db.prepare('UPDATE songs SET theme = ?, updated_at = unixepoch() WHERE id = ?;');

  let updatedSongs = 0;
  let totalLinksInserted = 0;

  for (const item of songThemesMapping) {
    const songId = item.id;
    // a. Limpiar vínculos existentes de esta canción
    deleteSongThemesStmt.run(songId);

    // b. Insertar nuevos vínculos canónicos
    for (const themeName of item.themes) {
      const themeId = themeIdByName.get(themeName);
      if (!themeId) {
        throw new Error(`Tema "${themeName}" no encontrado para canción ${songId}`);
      }
      insertSongThemeStmt.run(songId, themeId);
      totalLinksInserted++;
    }

    // c. Sincronizar columna desnormalizada songs.theme
    const commaSeparatedThemes = item.themes.join(', ');
    updateSongTextThemeStmt.run(commaSeparatedThemes, songId);
    updatedSongs++;
  }
  console.log(`[OK] ${updatedSongs} canciones actualizadas con ${totalLinksInserted} vínculos en 'song_themes'.`);

  // 5. Depurar temas huérfanos que no pertenecen a las 28 canónicas
  const orphanThemes = db.prepare(`
    SELECT t.id, t.name, count(st.song_id) as links
    FROM themes t
    LEFT JOIN song_themes st ON t.id = st.theme_id
    GROUP BY t.id
    HAVING links = 0;
  `).all().filter(t => !canonicalThemeIds.has(t.id));

  if (orphanThemes.length > 0) {
    const deleteOrphanStmt = db.prepare('DELETE FROM themes WHERE id = ?;');
    for (const ot of orphanThemes) {
      deleteOrphanStmt.run(ot.id);
    }
    console.log(`[OK] ${orphanThemes.length} temáticas obsoletas/duplicadas retiradas de 'themes'.`);
  }

  // 6. Registro en audit_log
  const auditDetails = JSON.stringify({
    action: 'themes_standardized_to_canonical_28',
    totalSongsUpdated: updatedSongs,
    totalLinksCreated: totalLinksInserted,
    canonicalThemesCount: canonicalThemesList.length,
    deprecatedThemesRemoved: orphanThemes.length
  });

  db.prepare(`
    INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at)
    VALUES (NULL, 'catalog.themes_standardized', 'catalog', NULL, ?, unixepoch());
  `).run(auditDetails);
  console.log(`[OK] Auditoría registrada en 'audit_log'.`);

  db.exec('COMMIT;');
  console.log('\n>>> TRANSACCIÓN CONFIRMADA CON ÉXITO (COMMIT) <<<');

} catch (error) {
  db.exec('ROLLBACK;');
  console.error('\n>>> ERROR DURANTE LA MIGRACIÓN: TRANSACCIÓN REVERTIDA (ROLLBACK) <<<');
  console.error(error);
  process.exit(1);
}

// 7. Verificación posterior inmediata
const postSongsCount = db.prepare('SELECT count(*) as c FROM songs;').get().c;
const postThemesCount = db.prepare('SELECT count(*) as c FROM themes;').get().c;
const postSongThemesCount = db.prepare('SELECT count(*) as c FROM song_themes;').get().c;
const postResourcesCount = db.prepare('SELECT count(*) as c FROM resources;').get().c;
const songsWithoutThemes = db.prepare("SELECT count(*) as c FROM songs WHERE theme IS NULL OR trim(theme) = '';").get().c;

console.log(`\n===============================================================`);
console.log(`VERIFICACIÓN POST-MIGRACIÓN:`);
console.log(`- Canciones totales: ${postSongsCount} (Esperado: 182) -> ${postSongsCount === 182 ? 'CORRECTO' : 'ERROR'}`);
console.log(`- Temas canónicos en 'themes': ${postThemesCount} (Esperado: 28) -> ${postThemesCount === 28 ? 'CORRECTO' : 'ERROR'}`);
console.log(`- Total enlaces en 'song_themes': ${postSongThemesCount} (Esperado: > 400) -> ${postSongThemesCount > 400 ? 'CORRECTO' : 'ERROR'}`);
console.log(`- Canciones sin temática: ${songsWithoutThemes} (Esperado: 0) -> ${songsWithoutThemes === 0 ? 'CORRECTO (100% cubierto)' : 'ERROR'}`);
console.log(`- Recursos intactos: ${postResourcesCount} (Esperado: ${preResourcesCount}) -> ${postResourcesCount === preResourcesCount ? 'CORRECTO (100% preservado)' : 'ERROR'}`);
console.log(`===============================================================`);
