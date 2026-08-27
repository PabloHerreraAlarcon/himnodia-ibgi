import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const value = (name, fallback) => {
  const index = args.indexOf(name);
  return index === -1 ? fallback : args[index + 1];
};

const input = value('--file');
if (!input) throw new Error('Falta --file <ruta>.');
const binding = value('--binding', 'DB');
const config = value('--config', 'dist/server/wrangler.json');
const maxChars = Number(value('--max-chars', '12000'));
const wrangler = path.resolve('node_modules/wrangler/bin/wrangler.js');

const splitSqlStatements = (sql) => {
  const statements = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < sql.length; index += 1) {
    const character = sql[index];
    if (character === "'") {
      if (quoted && sql[index + 1] === "'") {
        current += "''";
        index += 1;
        continue;
      }
      quoted = !quoted;
    }
    if (character === ';' && !quoted) {
      const statement = current.trim();
      if (statement) statements.push(statement);
      current = '';
    } else current += character;
  }
  if (quoted) throw new Error('El archivo SQL termina dentro de una cadena sin cerrar.');
  if (current.trim()) statements.push(current.trim());
  return statements;
};

const rawSql = fs.readFileSync(path.resolve(input), 'utf8').replace(/^--.*$/gm, '');
const statements = splitSqlStatements(rawSql);

const batches = [];
let current = [];
let length = 0;
for (const statement of statements) {
  if (current.length && length + statement.length + 1 > maxChars) {
    batches.push(current);
    current = [];
    length = 0;
  }
  current.push(`${statement};`);
  length += statement.length + 2;
}
if (current.length) batches.push(current);

for (let index = 0; index < batches.length; index += 1) {
  const sql = batches[index].join('\n');
  const result = spawnSync(process.execPath, [wrangler, 'd1', 'execute', binding, '--remote', '--config', config, '--command', sql], {
    cwd: process.cwd(),
    encoding: 'utf8',
    windowsHide: true,
  });
  if (result.status !== 0) {
    process.stderr.write(result.stdout ?? '');
    process.stderr.write(result.stderr ?? '');
    throw new Error(`Falló el lote ${index + 1} de ${batches.length}. El archivo es idempotente y se puede reanudar.`);
  }
  console.log(`Lote ${index + 1}/${batches.length} aplicado (${batches[index].length} sentencias).`);
}

console.log(`Sincronización terminada: ${statements.length} sentencias en ${batches.length} lotes.`);
