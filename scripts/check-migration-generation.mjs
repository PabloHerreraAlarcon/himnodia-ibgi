import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

export function generationIssues(files, entries) {
  const tags = entries.map(entry => entry.tag);
  return [
    ...files.filter(file => !tags.includes(file.slice(0, -4))).map(file => 'SQL fuera del diario: ' + file),
    ...tags.filter(tag => !files.includes(tag + '.sql')).map(tag => 'Entrada sin SQL: ' + tag),
    ...(new Set(tags).size !== tags.length ? ['Entradas duplicadas en el diario'] : []),
  ];
}

export function checkGeneration(directory = new URL('../drizzle/', import.meta.url)) {
  const files = readdirSync(directory).filter(name => /^\d{4}_.+\.sql$/.test(name)).sort();
  const journal = JSON.parse(readFileSync(new URL('meta/_journal.json', directory), 'utf8'));
  const issues = generationIssues(files, journal.entries);
  const last = journal.entries.at(-1);
  if (last && !existsSync(new URL('meta/' + String(last.idx).padStart(4, '0') + '_snapshot.json', directory))) {
    issues.push('Falta snapshot final del diario');
  }
  return issues;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const issues = checkGeneration();
  if (issues.length) {
    console.error('Generación bloqueada: reconciliar metadatos de Drizzle antes de generar SQL. No se modificó ningún archivo.\n' + issues.join('\n'));
    process.exitCode = 1;
  }
}
