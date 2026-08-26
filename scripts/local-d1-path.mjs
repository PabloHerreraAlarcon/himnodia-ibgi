import fs from 'node:fs';
import path from 'node:path';

export function resolveLocalD1Path(args = process.argv.slice(2), projectRoot = process.cwd()) {
  const optionIndex = args.indexOf('--database');
  const explicit = optionIndex >= 0 ? args[optionIndex + 1] : null;

  if (optionIndex >= 0 && !explicit) {
    throw new Error('La opción --database requiere la ruta de un archivo SQLite.');
  }

  if (explicit) {
    const resolved = path.resolve(projectRoot, explicit);
    if (path.extname(resolved).toLowerCase() !== '.sqlite' || !fs.existsSync(resolved)) {
      throw new Error(`La base SQLite indicada no existe: ${resolved}`);
    }
    return resolved;
  }

  const d1Dir = path.join(projectRoot, '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
  if (!fs.existsSync(d1Dir)) {
    throw new Error(`No existe el directorio local de D1: ${d1Dir}`);
  }

  const candidates = fs.readdirSync(d1Dir)
    .filter(file => file.endsWith('.sqlite') && !file.startsWith('metadata') && !file.includes('backup') && !file.includes('bak'))
    .map(file => path.join(d1Dir, file));

  if (candidates.length === 0) {
    throw new Error('No se encontró ninguna base SQLite local de D1.');
  }
  if (candidates.length > 1) {
    const names = candidates.map(file => path.basename(file)).join(', ');
    throw new Error(`Hay varias bases SQLite locales (${names}). Usa --database <ruta> para elegir una explícitamente.`);
  }
  return candidates[0];
}

