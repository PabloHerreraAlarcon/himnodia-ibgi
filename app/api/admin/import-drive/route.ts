import { env } from 'cloudflare:workers';
import { NextResponse } from 'next/server';
import { ensureCatalogSchema } from '../../../../db/ensure-schema';
import { getAccessContext } from '../../../permissions';
import { musicalKeyValues } from '../../../../lib/musical-keys';
import { driveTonalityBackfill } from '../../../../lib/drive-tonality-backfill';
import { sameOrigin } from '../../../auth/server';
import { mutationAllowed } from '../../../../lib/mutation-rate-limit';

export const dynamic = 'force-dynamic';

const categories = new Set(['hymn', 'worship', 'exaltation']);
const participation = new Set(['Músicos', 'Instrumentistas']);
const resourceKinds = new Set(['score', 'chords', 'audio']);
const visibilities = new Set(['public', 'private']);
const documentedKeysByTitle = new Map(driveTonalityBackfill.map(([, title, musicalKey]) => [title.toLocaleLowerCase('es'), musicalKey]));

type ImportResource = { label: string; kind: 'score'|'chords'|'audio'; visibility: 'public'|'private'; url: string };
type ImportSong = { sourceFileId: string; title: string; category: 'hymn'|'worship'|'exaltation'; instrumentation: 'Músicos'|'Instrumentistas'; musicalKey?: string; lyrics: string; resources: ImportResource[] };

export async function POST(request: Request) {
  if(!sameOrigin(request)) return NextResponse.json({error:'Origen de solicitud no permitido.'},{status:403});
  await ensureCatalogSchema();
  const access=await getAccessContext();
  if(!access.user) return NextResponse.json({error:'Debes iniciar sesión.'},{status:401});
  if(!access.isAdmin) return NextResponse.json({error:'Solo un administrador puede realizar una importación masiva.'},{status:403});
  if(!(await mutationAllowed(access.member!.id,'drive:import'))) return NextResponse.json({error:'Has realizado demasiadas importaciones. Espera un minuto antes de volver a intentarlo.'},{status:429});

  let body: unknown;
  try{body=await request.json();}catch{return NextResponse.json({error:'No pudimos leer el archivo de importación.'},{status:400});}
  const requested=(body as {songs?:unknown})?.songs;
  if(!Array.isArray(requested)||requested.length===0||requested.length>20) return NextResponse.json({error:'Cada lote debe contener entre 1 y 20 canciones.'},{status:422});
  const songs: ImportSong[]=[];
  const sourceIds=new Set<string>();
  for(const raw of requested){
    const value=raw as Partial<ImportSong>;
    const sourceFileId=clean(String(value.sourceFileId??''),80);
    const title=clean(String(value.title??''),160);
    const category=String(value.category??'');
    const instrumentation=String(value.instrumentation??'');
    const musicalKey=clean(String(value.musicalKey??''),12)||documentedKeysByTitle.get(title.toLocaleLowerCase('es'))||'';
    const lyrics=clean(String(value.lyrics??''),20000);
    if(!/^[A-Za-z0-9_-]{10,}$/.test(sourceFileId)||sourceIds.has(sourceFileId)||!title||!categories.has(category)||!participation.has(instrumentation)||!(musicalKey===''||musicalKeyValues.has(musicalKey))||!lyrics) return NextResponse.json({error:`El registro “${title||'sin nombre'}” no es válido.`},{status:422});
    sourceIds.add(sourceFileId);
    if(!Array.isArray(value.resources)||value.resources.length===0||value.resources.length>24) return NextResponse.json({error:`Revisa los recursos de “${title}”.`},{status:422});
    const resources: ImportResource[]=[]; const driveIds=new Set<string>();
    for(const item of value.resources){
      const label=clean(String(item?.label??''),120), kind=String(item?.kind??''), visibility=String(item?.visibility??'');
      const drive=safeDriveFileUrl(String(item?.url??''));
      if(!label||!resourceKinds.has(kind)||!visibilities.has(visibility)||!drive||driveIds.has(drive.id)) return NextResponse.json({error:`Hay un recurso inválido o repetido en “${title}”.`},{status:422});
      if(kind==='audio'&&visibility!=='private') return NextResponse.json({error:`Los audios de “${title}” deben ser privados.`},{status:422});
      if(kind!=='audio'&&visibility!=='public') return NextResponse.json({error:`Los PDF de “${title}” deben ser públicos.`},{status:422});
      driveIds.add(drive.id); resources.push({label,kind:kind as ImportResource['kind'],visibility:visibility as ImportResource['visibility'],url:drive.url});
    }
    const letterId=resources.find(resource=>resource.label==='Letra completa')?.url.match(/\/d\/([^/]+)/)?.[1];
    if(letterId!==sourceFileId) return NextResponse.json({error:`La letra principal de “${title}” no coincide con su archivo de origen.`},{status:422});
    songs.push({sourceFileId,title,category:category as ImportSong['category'],instrumentation:instrumentation as ImportSong['instrumentation'],musicalKey,lyrics,resources});
  }

  const now=Math.floor(Date.now()/1000), actor=access.member!.id;
  let created=0,updated=0,resourcesAdded=0,resourcesUpdated=0;
  for(const song of songs){
    const letterUrl=`https://drive.google.com/file/d/${song.sourceFileId}/view`;
    let existing=await env.DB.prepare(`SELECT s.id FROM songs s INNER JOIN resources r ON r.song_id=s.id WHERE r.external_url=? LIMIT 1`).bind(letterUrl).first<{id:number}>();
    existing??=await env.DB.prepare(`SELECT id FROM songs WHERE lower(trim(title))=lower(trim(?)) AND deleted_at IS NULL LIMIT 1`).bind(song.title).first<{id:number}>();
    let songId:number;
    if(existing){
      songId=existing.id;
      await env.DB.prepare(`UPDATE songs SET title=?, category=?, instrumentation=?, musical_key=CASE WHEN ?<>'' THEN ? ELSE musical_key END, lyrics=?, published=1, updated_by=?, updated_at=? WHERE id=?`).bind(song.title,song.category,song.instrumentation,song.musicalKey??'',song.musicalKey??'',song.lyrics,actor,now,songId).run();
      updated++;
    }else{
      const inserted=await env.DB.prepare(`INSERT INTO songs (title,author,category,theme,history,director_notes,instrumentation,scripture,musical_key,lyrics,published,created_by,created_at) VALUES (?,'',?,'','','',?,'',?, ?,1,?,?) RETURNING id`).bind(song.title,song.category,song.instrumentation,song.musicalKey??'',song.lyrics,actor,now).first<{id:number}>();
      if(!inserted) throw new Error('No se pudo crear la canción.');
      songId=inserted.id; created++;
    }
    for(const resource of song.resources){
      const mime=resource.kind==='audio'?'audio/mpeg':'application/pdf';
      const current=await env.DB.prepare('SELECT id,song_id FROM resources WHERE external_url=? LIMIT 1').bind(resource.url).first<{id:number;song_id:number}>();
      if(current&&current.song_id===songId){
        await env.DB.prepare('UPDATE resources SET kind=?,label=?,visibility=?,mime_type=? WHERE id=?').bind(resource.kind,resource.label,resource.visibility,mime,current.id).run(); resourcesUpdated++;
      }else if(!current){
        await env.DB.prepare('INSERT INTO resources (song_id,kind,label,visibility,external_url,mime_type,created_at) VALUES (?,?,?,?,?,?,?)').bind(songId,resource.kind,resource.label,resource.visibility,resource.url,mime,now).run(); resourcesAdded++;
      }
    }
  }
  await env.DB.prepare(`INSERT INTO audit_log (actor_id,action,entity_type,entity_id,details,created_at) VALUES (?,'drive.import.batch','catalog',NULL,?,?)`).bind(actor,JSON.stringify({songs:songs.length,created,updated,resourcesAdded,resourcesUpdated}),now).run();
  return NextResponse.json({created,updated,resourcesAdded,resourcesUpdated});
}

function clean(value:string,max:number){return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').slice(0,max);}
function safeDriveFileUrl(value:string){try{const url=new URL(value);if(url.protocol!=='https:'||url.hostname!=='drive.google.com')return null;const match=url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]{10,})(?:\/|$)/);const id=match?.[1]??url.searchParams.get('id');if(!id||!/^[A-Za-z0-9_-]{10,}$/.test(id))return null;return{id,url:`https://drive.google.com/file/d/${id}/view`};}catch{return null;}}
