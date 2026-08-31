import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const value = name => {
  const index = args.indexOf(name);
  return index === -1 ? null : args[index + 1];
};
const worshipBatch = value('--worship-batch');
const worshipBatchNumber = worshipBatch == null ? null : Number(worshipBatch);
const hasWorshipBatch = Number.isInteger(worshipBatchNumber) && worshipBatchNumber >= 1 && worshipBatchNumber <= 9;
const modulePath = hasWorshipBatch ? 'lib/worship-research-batches.ts' : value('--module');
const exportName = hasWorshipBatch ? `worshipResearchBatch${worshipBatchNumber}` : value('--export');
const batchKey = hasWorshipBatch ? `worship_research_batch_${worshipBatchNumber}_v1` : value('--key');
const batchName = hasWorshipBatch ? `worship_${worshipBatchNumber}` : value('--name');
const config = value('--config') ?? 'wrangler.jsonc';
const binding = value('--binding') ?? 'DB';
const modes = ['--local', '--remote'].filter(mode => args.includes(mode));
if (!modulePath || !exportName || !batchKey || !batchName || modes.length !== 1) {
  throw new Error('Uso: --worship-batch <1-9> (--local|--remote), o --module <archivo.ts> --export <nombre> --key <app_meta> --name <lote> (--local|--remote)');
}

const imported = await import(pathToFileURL(path.resolve(modulePath)).href);
const batch = imported[exportName];
if (!Array.isArray(batch)) throw new Error(`La exportación ${exportName} no es un lote.`);

const wrangler = path.resolve('node_modules/wrangler/bin/wrangler.js');
const mode = modes[0];
const sqlLiteral = input => input == null ? 'NULL' : `'${String(input).replaceAll("'", "''")}'`;
const run = sql => {
  const result = spawnSync(process.execPath, [wrangler, 'd1', 'execute', binding, mode, '--config', config, '--command', sql, '--json'], {
    cwd: process.cwd(),
    encoding: 'utf8',
    windowsHide: true,
  });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout || 'Falló Wrangler.');
  return result.stdout;
};
const parseResults = output => {
  const start = output.indexOf('[');
  if (start < 0) return [];
  return JSON.parse(output.slice(start))[0]?.results ?? [];
};

const existingMeta = parseResults(run(`SELECT value FROM app_meta WHERE key=${sqlLiteral(batchKey)} LIMIT 1;`));
if (existingMeta.length) {
  console.log(`El lote ${batchName} ya estaba aplicado en ${mode.slice(2)}.`);
  process.exit(0);
}

const ids = batch.map(item => Number(item.id)).filter(Number.isInteger).join(',');
const currentRows = parseResults(run(`SELECT id,title,author,translator FROM songs WHERE id IN (${ids});`));
const currentById = new Map(currentRows.map(row => [Number(row.id), row]));
const statements = [];
const outcomes = [];

for (const item of batch) {
  const current = currentById.get(item.id);
  if (!current || current.title !== item.title) {
    outcomes.push({ id: item.id, title: item.title, matched: false, sources: 0 });
    continue;
  }
  const author = item.authors?.join(', ') ?? null;
  statements.push(`UPDATE songs SET author=CASE WHEN trim(coalesce(author,''))='' AND ${sqlLiteral(author)} IS NOT NULL THEN ${sqlLiteral(author)} ELSE author END, original_title=CASE WHEN trim(coalesce(original_title,''))='' AND ${sqlLiteral(item.originalTitle)} IS NOT NULL THEN ${sqlLiteral(item.originalTitle)} ELSE original_title END, translator=CASE WHEN trim(coalesce(translator,''))='' AND ${sqlLiteral(item.translator)} IS NOT NULL THEN ${sqlLiteral(item.translator)} ELSE translator END, year_written=CASE WHEN year_written IS NULL AND trim(coalesce(year_label,''))='' AND ${item.year ?? 'NULL'} IS NOT NULL THEN ${item.year ?? 'NULL'} ELSE year_written END, scripture=CASE WHEN trim(coalesce(scripture,''))='' AND ${sqlLiteral(item.scripture)} IS NOT NULL THEN ${sqlLiteral(item.scripture)} ELSE scripture END, history=CASE WHEN trim(coalesce(history,''))='' AND ${sqlLiteral(item.history)} IS NOT NULL THEN ${sqlLiteral(item.history)} ELSE history END, updated_at=unixepoch() WHERE id=${item.id} AND title=${sqlLiteral(item.title)}`);
  if (!String(current.author ?? '').trim() && item.authors) {
    item.authors.forEach((name, position) => {
      statements.push(`INSERT OR IGNORE INTO contributors (name) VALUES (${sqlLiteral(name)})`);
      statements.push(`INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ${item.id},id,'author',${position} FROM contributors WHERE name=${sqlLiteral(name)}`);
    });
  }
  if (!String(current.translator ?? '').trim() && item.translator) {
    statements.push(`INSERT OR IGNORE INTO contributors (name) VALUES (${sqlLiteral(item.translator)})`);
    statements.push(`INSERT OR IGNORE INTO song_contributors (song_id,contributor_id,role,position) SELECT ${item.id},id,'translator',0 FROM contributors WHERE name=${sqlLiteral(item.translator)}`);
  }
  for (const source of item.sources) {
    statements.push(`INSERT INTO song_research_sources (song_id,title,publisher,url,supports,notes,accessed_at,created_at) SELECT ${item.id},${sqlLiteral(source.title)},${sqlLiteral(source.publisher)},${sqlLiteral(source.url)},${sqlLiteral(source.supports)},${sqlLiteral(source.notes)},unixepoch(),unixepoch() WHERE NOT EXISTS (SELECT 1 FROM song_research_sources WHERE song_id=${item.id} AND url=${sqlLiteral(source.url)})`);
  }
  outcomes.push({ id: item.id, title: item.title, matched: true, sources: item.sources.length });
}

let chunk = '';
for (const statement of statements) {
  if (chunk && chunk.length + statement.length > 11000) {
    run(chunk);
    chunk = '';
  }
  chunk += `${statement};`;
}
if (chunk) run(chunk);

const details = JSON.stringify({ batch: batchName, outcomes, policy: 'fill_empty_fields_only_neutral_public_language_and_add_sources' });
run(`INSERT INTO app_meta (key,value) VALUES (${sqlLiteral(batchKey)},${sqlLiteral(details)}); INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (NULL,'song.research_batch_added','catalog',NULL,${sqlLiteral(details)},unixepoch());`);
console.log(`Lote ${batchName} aplicado en ${mode.slice(2)}: ${outcomes.filter(item => item.matched).length}/${batch.length} fichas.`);
