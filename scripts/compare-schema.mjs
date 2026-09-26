import { registerHooks } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { getTableConfig, SQLiteTable, SQLiteSyncDialect } from 'drizzle-orm/sqlite-core';
import { is } from 'drizzle-orm';

// Inspect declarations; never invoke drizzle-kit generate or a remote binding.
const hooks=registerHooks({resolve(specifier,context,next){
  if(context.parentURL?.endsWith('/db/schema.ts')&&specifier==='../lib/event-kinds') return next('../lib/event-kinds.ts',context);
  return next(specifier,context);
}});
const schema=await import('../db/schema.ts'); hooks.deregister();
const db=new DatabaseSync(':memory:');
const dialect=new SQLiteSyncDialect();
// Preserve case and whitespace inside SQL string literals: both affect CHECK semantics.
const normalize=value=>value.split(/('(?:''|[^'])*')/g).map((part,index)=>index%2?part:part.replace(/"[^"]+"\./g,'').replace(/["`]/g,'').replace(/\s+/g,'').toLowerCase()).join('');
function checks(sql){
  const values=[];const pattern=/\bCHECK\s*\(/gi;let match;
  while((match=pattern.exec(sql))){let depth=1,quote=false,end=pattern.lastIndex;
    for(;end<sql.length&&depth;end++){const ch=sql[end];if(ch==="'"){if(quote&&sql[end+1]==="'"){end++;continue;}quote=!quote;}else if(!quote){if(ch==='(')depth++;if(ch===')')depth--;}}
    if(depth)throw Error('Unbalanced CHECK');values.push(normalize(sql.slice(pattern.lastIndex,end-1)));pattern.lastIndex=end;
  }return values.sort();
}
try {
  db.exec('PRAGMA foreign_keys=ON');
  const dir=new URL('../drizzle/',import.meta.url);
  const files=readdirSync(dir).filter(name=>/^\d{4}_.+\.sql$/.test(name)).sort();
  for(const file of files) db.exec(readFileSync(new URL(file,dir),'utf8'));
  const differences=[];
  const foreignKeyDifferences=[];
  const columnDifferences=[];
  const indexDifferences=[];
  const defaultDifferences=[];
  const checkDifferences=[];
  const indexesRequiringExpressionReview=[];
  let checkedIndexes=0;
  let checkedForeignKeys=0;
  for(const table of Object.values(schema).filter(value=>is(value,SQLiteTable))){
    const config=getTableConfig(table);
    const quote=value=>'"'+value.replaceAll('"','""')+'"';
    const actual=db.prepare(`PRAGMA table_info(${quote(config.name)})`).all();
    const tableSql=db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name=?").get(config.name).sql;
    const sqlChecks=checks(tableSql);
    const declaredChecks=config.checks.map(check=>normalize(dialect.sqlToQuery(check.value).sql)).sort();
    if(JSON.stringify(sqlChecks)!==JSON.stringify(declaredChecks))checkDifferences.push({table:config.name,sql:sqlChecks,drizzle:declaredChecks});
    for(const column of config.columns){
      const row=actual.find(item=>item.name===column.name);
      if(!row)continue;
      const expectedDefault=column.default===undefined?null:typeof column.default==='boolean'?Number(column.default):column.default;
      const actualDefault=row.dflt_value===null?null:db.prepare(`SELECT ${row.dflt_value} AS value`).get().value;
      if(expectedDefault!==actualDefault)defaultDifferences.push({table:config.name,column:column.name,sql:actualDefault,drizzle:expectedDefault});
      if(row.type.toLowerCase()!==column.getSQLType().toLowerCase() || Boolean(row.notnull)!==column.notNull){
        columnDifferences.push({table:config.name,column:column.name,sql:{type:row.type,notNull:Boolean(row.notnull)},drizzle:{type:column.getSQLType(),notNull:column.notNull}});
      }
    }
    const sqlKeys=new Map();
    for(const row of db.prepare(`PRAGMA foreign_key_list(${quote(config.name)})`).all()){
      if(!sqlKeys.has(row.id))sqlKeys.set(row.id,{table:row.table,columns:[],foreignColumns:[],onDelete:row.on_delete.toLowerCase(),onUpdate:row.on_update.toLowerCase()});
      const key=sqlKeys.get(row.id);key.columns[row.seq]=row.from;key.foreignColumns[row.seq]=row.to;
    }
    const declaredKeys=config.foreignKeys.map(key=>{
      const ref=key.reference();
      return {table:getTableConfig(ref.foreignTable).name,columns:ref.columns.map(c=>c.name),foreignColumns:ref.foreignColumns.map(c=>c.name),onDelete:key.onDelete??'no action',onUpdate:key.onUpdate??'no action'};
    });
    checkedForeignKeys+=declaredKeys.length;
    const canonical=keys=>keys.map(key=>JSON.stringify(key)).sort();
    const sqlCanonical=canonical([...sqlKeys.values()]);
    const declaredCanonical=canonical(declaredKeys);
    if(JSON.stringify(sqlCanonical)!==JSON.stringify(declaredCanonical))foreignKeyDifferences.push({table:config.name,onlySql:sqlCanonical.filter(key=>!declaredCanonical.includes(key)).map(JSON.parse),onlyDrizzle:declaredCanonical.filter(key=>!sqlCanonical.includes(key)).map(JSON.parse)});
    const declared=config.columns.map(column=>column.name);
    const missingInDrizzle=actual.map(column=>column.name).filter(name=>!declared.includes(name));
    const missingInSql=declared.filter(name=>!actual.some(column=>column.name===name));
    const sqlIndexes=db.prepare(`PRAGMA index_list(${quote(config.name)})`).all().filter(index=>index.origin==='c').map(index=>index.name);
    const declaredIndexes=config.indexes.map(index=>index.config.name);
    for(const {config:index} of config.indexes){
      const stored=db.prepare(`PRAGMA index_list(${quote(config.name)})`).all().find(row=>row.name===index.name);
      if(!stored)continue;
      if(index.where||stored.partial){
        indexesRequiringExpressionReview.push({table:config.name,index:index.name});continue;
      }
      if(index.columns.some(column=>typeof column.name!=='string')){
        const sql=db.prepare("SELECT sql FROM sqlite_master WHERE type='index' AND name=?").get(index.name).sql;
        const expression=sql.slice(sql.indexOf('(')+1,sql.lastIndexOf(')'));
        const expected=index.columns.map(column=>typeof column.name==='string'?column.name:dialect.sqlToQuery(column,'indexes').sql).join(',');
        checkedIndexes++;
        if(normalize(expression)!==normalize(expected)||Boolean(stored.unique)!==index.unique)indexDifferences.push({table:config.name,index:index.name,sql:expression,drizzle:expected});
        continue;
      }
      const columns=db.prepare(`PRAGMA index_xinfo(${quote(index.name)})`).all().filter(row=>row.key===1);
      const expected={unique:index.unique,columns:index.columns.map(column=>column.name)};
      const observed={unique:Boolean(stored.unique),columns:columns.map(column=>column.name)};
      checkedIndexes++;
      if(JSON.stringify(expected)!==JSON.stringify(observed)||columns.some(column=>column.desc!==0||column.coll!=='BINARY'))
        indexDifferences.push({table:config.name,index:index.name,expected,observed,details:columns});
    }
    const indexesOnlySql=sqlIndexes.filter(name=>!declaredIndexes.includes(name));
    const indexesOnlyDrizzle=declaredIndexes.filter(name=>!sqlIndexes.includes(name));
    if(missingInDrizzle.length||missingInSql.length||indexesOnlySql.length||indexesOnlyDrizzle.length)
      differences.push({table:config.name,missingInDrizzle,missingInSql,indexesOnlySql,indexesOnlyDrizzle});
  }
  const journal=JSON.parse(readFileSync(new URL('meta/_journal.json',dir),'utf8'));
  // Static inspection only: never execute the legacy initializer or its seeds.
  const initializer=readFileSync(new URL('../db/ensure-schema.ts',import.meta.url),'utf8');
  const initializerCheckDifferences=[];
  let initializerTablesCompared=0;
  for(const match of initializer.matchAll(/CREATE TABLE IF NOT EXISTS (\w+) ([^`]+)`/g)){
    const stored=db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name=?").get(match[1]);
    if(!stored)continue;
    initializerTablesCompared++;
    const legacy=checks(match[2]),migrated=checks(stored.sql);
    if(JSON.stringify(legacy)!==JSON.stringify(migrated))initializerCheckDifferences.push({table:match[1],initializer:legacy,migrations:migrated});
  }
  const unjournaled=files.filter(file=>!journal.entries.some(entry=>entry.tag+'.sql'===file));
  console.log(JSON.stringify({scope:'columns, types, nullability, literal defaults, normalized CHECK text, indexes and grouped foreign keys; partial indexes explicitly deferred; initializer CHECK comparison is static and excludes ALTER paths',migrations:files.length,checkedForeignKeys,foreignKeyDifferences,columnDifferences,defaultDifferences,checkDifferences,checkedIndexes,indexDifferences,indexesRequiringExpressionReview,differences,initializerTablesCompared,initializerCheckDifferences,unjournaled,productionQueries:0},null,2));
}finally{db.close();}
