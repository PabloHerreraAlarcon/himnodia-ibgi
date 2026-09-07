import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { canonicalThemesList, songThemesMapping } from '../lib/song-themes-mapping.ts';

const wrangler = path.resolve('node_modules/wrangler/bin/wrangler.js');

function runD1Remote(sql) {
  const result = spawnSync(process.execPath, [
    wrangler, 'd1', 'execute', 'himnodia-ibgi-production', '--remote',
    '--command', sql,
    '--json'
  ], {
    cwd: process.cwd(),
    encoding: 'utf8',
    windowsHide: true,
  });

  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout || 'Falló D1 remoto en producción');
  }

  const start = result.stdout.indexOf('[');
  if (start < 0) return [];
  return JSON.parse(result.stdout.slice(start))[0]?.results ?? [];
}

const sqlLiteral = input => input == null ? 'NULL' : `'${String(input).replaceAll("'", "''")}'`;

console.log('===============================================================');
console.log('MIGRACIÓN SEGURA A PRODUCCIÓN (Cloudflare D1: himnodia-ibgi-production)');
console.log('===============================================================\n');

// 1. Verificación previa de estado
const preSongs = runD1Remote('SELECT count(*) as c FROM songs;')[0]?.c ?? 0;
const preThemes = runD1Remote('SELECT count(*) as c FROM themes;')[0]?.c ?? 0;
const preSongThemes = runD1Remote('SELECT count(*) as c FROM song_themes;')[0]?.c ?? 0;
const preResources = runD1Remote('SELECT count(*) as c FROM resources;')[0]?.c ?? 0;
const preEvents = runD1Remote('SELECT count(*) as c FROM ministry_events;')[0]?.c ?? 0;

console.log(`Estado antes de migrar en PRODUCCIÓN:`);
console.log(`- Canciones: ${preSongs}`);
console.log(`- Temas en 'themes': ${preThemes}`);
console.log(`- Vínculos en 'song_themes': ${preSongThemes}`);
console.log(`- Recursos (control de integridad): ${preResources}`);
console.log(`- Eventos (control de integridad): ${preEvents}\n`);

if (preSongs !== 194) {
  throw new Error(`Se esperaban 194 canciones en producción, se encontraron ${preSongs}. Abortando por seguridad.`);
}

// 2. Sincronizar los 28 temas canónicos
console.log('1. Sincronizando 28 temáticas canónicas...');
const themeStatements = canonicalThemesList.map(t =>
  `INSERT INTO themes (name, slug) VALUES (${sqlLiteral(t.name)}, ${sqlLiteral(t.slug)}) ON CONFLICT(slug) DO UPDATE SET name = excluded.name;`
).join('\n');

runD1Remote(themeStatements);
console.log('[OK] 28 temáticas canónicas registradas.');

// 3. Obtener el mapa de IDs de los temas en producción
const dbThemes = runD1Remote('SELECT id, name, slug FROM themes;');
const themeIdByName = new Map(dbThemes.map(t => [t.name, t.id]));
for (const ct of canonicalThemesList) {
  if (!themeIdByName.has(ct.name)) {
    throw new Error(`Tema "${ct.name}" no encontrado en producción.`);
  }
}
const canonicalIds = canonicalThemesList.map(ct => themeIdByName.get(ct.name));

// 4. Preparar declaraciones SQL para las 194 canciones
console.log('2. Preparando actualización para 194 canciones...');
const statements = [];
for (const item of songThemesMapping) {
  // Limpiar relaciones anteriores de esta canción
  statements.push(`DELETE FROM song_themes WHERE song_id = ${item.id};`);

  // Insertar nuevas relaciones
  for (const themeName of item.themes) {
    const themeId = themeIdByName.get(themeName);
    statements.push(`INSERT OR IGNORE INTO song_themes (song_id, theme_id) VALUES (${item.id}, ${themeId});`);
  }

  // Actualizar campo desnormalizado songs.theme
  const textTheme = item.themes.join(', ');
  statements.push(`UPDATE songs SET theme = ${sqlLiteral(textTheme)}, updated_at = unixepoch() WHERE id = ${item.id};`);
}

// 5. Ejecutar en lotes seguros (chunks)
console.log(`3. Ejecutando ${statements.length} instrucciones SQL en lotes seguros...`);
let chunk = '';
let chunkCount = 0;
for (const stmt of statements) {
  if (chunk && chunk.length + stmt.length > 10000) {
    runD1Remote(chunk);
    chunk = '';
    chunkCount++;
    process.stdout.write(`   Lote ${chunkCount} completado...\n`);
  }
  chunk += `${stmt}\n`;
}
if (chunk) {
  runD1Remote(chunk);
  chunkCount++;
  process.stdout.write(`   Lote ${chunkCount} completado...\n`);
}
console.log('[OK] Todas las canciones y vínculos fueron actualizados.');

// 6. Depurar temáticas obsoletas de la tabla 'themes'
console.log('4. Depurando temáticas obsoletas sin uso...');
const cleanupSql = `
  DELETE FROM themes
  WHERE id NOT IN (${canonicalIds.join(',')})
    AND id NOT IN (SELECT DISTINCT theme_id FROM song_themes);
`;
runD1Remote(cleanupSql);
console.log('[OK] Temáticas obsoletas retiradas de producción.');

// 7. Registro en audit_log de producción
const auditDetails = JSON.stringify({
  action: 'themes_standardized_to_canonical_28_production',
  totalSongsUpdated: songThemesMapping.length,
  canonicalThemesCount: canonicalThemesList.length,
});
runD1Remote(`
  INSERT INTO audit_log (actor_id, action, entity_type, entity_id, details, created_at)
  VALUES (NULL, 'catalog.themes_standardized', 'catalog', NULL, ${sqlLiteral(auditDetails)}, unixepoch());
`);
console.log('[OK] Auditoría registrada en producción.');

// 8. Verificación de Integridad Inmediata en Producción
console.log('\n===============================================================');
console.log('VERIFICACIÓN FINAL EN PRODUCCIÓN:');
const postSongs = runD1Remote('SELECT count(*) as c FROM songs;')[0].c;
const postThemes = runD1Remote('SELECT count(*) as c FROM themes;')[0].c;
const postSongThemes = runD1Remote('SELECT count(*) as c FROM song_themes;')[0].c;
const postEmptyThemes = runD1Remote("SELECT count(*) as c FROM songs WHERE theme IS NULL OR trim(theme) = '';")[0].c;
const postResources = runD1Remote('SELECT count(*) as c FROM resources;')[0].c;
const postEvents = runD1Remote('SELECT count(*) as c FROM ministry_events;')[0].c;

console.log(`- Canciones en producción: ${postSongs} (Esperado: 194) -> ${postSongs === 194 ? 'CORRECTO' : 'ERROR'}`);
console.log(`- Temáticas en 'themes': ${postThemes} (Esperado: 28) -> ${postThemes === 28 ? 'CORRECTO' : 'ERROR'}`);
console.log(`- Vínculos en 'song_themes': ${postSongThemes} (Esperado: > 500) -> ${postSongThemes > 500 ? 'CORRECTO' : 'ERROR'}`);
console.log(`- Canciones sin temática: ${postEmptyThemes} (Esperado: 0) -> ${postEmptyThemes === 0 ? 'CORRECTO (100% cubierto)' : 'ERROR'}`);
console.log(`- Recursos intactos: ${postResources} (Esperado: ${preResources}) -> ${postResources === preResources ? 'CORRECTO (100% preservado)' : 'ERROR'}`);
console.log(`- Eventos intactos: ${postEvents} (Esperado: ${preEvents}) -> ${postEvents === preEvents ? 'CORRECTO (100% preservado)' : 'ERROR'}`);
console.log('===============================================================');
