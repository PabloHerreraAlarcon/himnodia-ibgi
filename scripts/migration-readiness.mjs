import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Accepts a SQLite handle; only fixed metadata queries, never repair or migrate.
export function inspectMigrationReadiness(db) {
  const issues=[];
  for(const [table,column] of [['ministry_events','designation_write_token'],['ministry_events','attendance_write_token'],['songs','edit_token']]) {
    const row=db.prepare(`PRAGMA table_info("${table}")`).all().find(row=>row.name===column);
    if(!row || row.type.toUpperCase()!=='TEXT' || row.notnull!==1 || row.dflt_value!=="''") issues.push('Columna ausente o incompatible: '+table+'.'+column);
  }
  const trigger=db.prepare("SELECT sql FROM sqlite_master WHERE type='trigger' AND name='songs_invalidate_edit_token'").get();
  const normalize=sql=>sql.replace(/\s+/g,'').replace(/;$/,'').toLowerCase();
  const expected='CREATE TRIGGER songs_invalidate_edit_token AFTER UPDATE ON songs WHEN NEW.edit_token = OLD.edit_token BEGIN UPDATE songs SET edit_token = lower(hex(randomblob(16))) WHERE id = NEW.id; END';
  if(!trigger || normalize(trigger.sql)!==normalize(expected)) issues.push('Trigger ausente o diferente del esperado');
  const index=db.prepare("PRAGMA index_info('idx_songs_active_title')").all().map(row=>row.name);
  const indexMeta=db.prepare("PRAGMA index_list('songs')").all().find(row=>row.name==='idx_songs_active_title');
  const indexDetails=db.prepare("PRAGMA index_xinfo('idx_songs_active_title')").all().filter(row=>row.key===1);
  if(JSON.stringify(index)!==JSON.stringify(['published','archived_at','deleted_at','title','id']) ||
    !indexMeta || indexMeta.unique!==0 || indexMeta.partial!==0 ||
    indexDetails.some(row=>row.desc!==0 || row.coll!=='BINARY')) issues.push('Índice activo ausente o incompatible');
  const journal=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='d1_migrations'").get();
  const recorded=journal ? db.prepare('SELECT name FROM d1_migrations').all().map(row=>row.name) : [];
  for(const name of ['0019_designation_write_token.sql','0020_attendance_write_token.sql','0021_song_edit_token.sql','0022_active_songs_title_index.sql']) {
    if(!recorded.includes(name)) issues.push('Aplicación no registrada: '+name);
  }
  return {scope:'local SQLite metadata for 0019–0022 only',checksPassed:issues.length===0,issues,
    limitation:'No certifica datos, permisos, configuración productiva ni autorización de despliegue'};
}

export function migrationStatusMessage(report) {
  if (report.checksPassed) return 'Metadatos de 0019–0022 verificados; faltan las demás validaciones de compatibilidad y despliegue.';
  return 'Base no lista: ' + report.issues.join('; ') + '. No aplicar ni generar migraciones automáticamente.';
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if(!process.argv[2]) throw Error('Indica una copia SQLite local. No admite SQL ni conexión remota.');
  const db=new DatabaseSync(resolve(process.argv[2]),{readOnly:true});
  try {
    db.exec('PRAGMA query_only=ON');
    const report=inspectMigrationReadiness(db);
    console.log(JSON.stringify({...report,message:migrationStatusMessage(report)},null,2));
    if(!report.checksPassed) process.exitCode=1;
  } finally {db.close();}
}
