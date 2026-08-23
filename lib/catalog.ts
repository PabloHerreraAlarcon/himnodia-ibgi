import { and, asc, eq, isNull } from 'drizzle-orm';
import { type NextRequest, type NextResponse } from 'next/server';
import { getDb } from '../db';
import { ensureCatalogSchema } from '../db/ensure-schema';
import { contributors, resources, songContributors, songs, songThemes, themes } from '../db/schema';
import { getAccessContext } from '../app/permissions';
import { musicalKeyName } from './musical-keys';

export type CatalogResource={label:string;kind:'PDF'|'AUDIO';meta:string;visibility?:'public'|'private';url?:string|null;external?:boolean};
export type CatalogViewer={signedIn:boolean;member:boolean;role:'admin'|'coordinator'|'musician'|null;displayName:string|null;canViewDirectorNotes:boolean;canEdit:boolean;isAdmin:boolean};
export type CatalogSong={id:string;title:string;originalTitle:string;authors:string[];translator:string;year:number|string|null;key:string;keyName:string;bpm:number|null;themes:string[];musicians:string;scripture:string;history:string;directorNotes?:string;requiresAttention?:boolean;lyric:string[];category?:'hymn'|'worship'|'exaltation';youtubeUrl?:string|null;resources:CatalogResource[]};
export type CatalogPayload={songs:CatalogSong[];viewer:CatalogViewer;catalogs:{titles:string[];contributors:string[];themes:string[]}};

export const seedTitles=['Santo, Santo, Santo','Castillo fuerte es nuestro Dios','Oh, criaturas del Señor','En Cristo solamente'];
export { participationOptions, type ParticipationOption } from './participation';
const seedContributors=['Reginald Heber','Juan Bautista Cabrera','Martín Lutero','Federico Fliedner','Francisco de Asís','William H. Draper','Vicente Mendoza','Keith Getty','Stuart Townend','Equipo Himnodia IBGI'];
const seedThemes=['Santidad de Dios','Trinidad','Adoración','Confianza','Soberanía de Dios','Perseverancia','Creación','Alabanza','Providencia','Evangelio','Cristología','Gracia'];

export async function loadCatalogPayload(request?: NextRequest, response?: NextResponse):Promise<CatalogPayload>{
  const access=await getAccessContext({ request, response });
  await ensureCatalogSchema();
  const db=getDb();
  const active=and(eq(songs.published,true),isNull(songs.deletedAt));
  const [hymnRows,peopleRows,themeLinkRows,fileRows,contributorRows,themeRows]=await Promise.all([
    db.select().from(songs).where(active).orderBy(asc(songs.title),asc(songs.id)).all(),
    db.select({songId:songContributors.songId,name:contributors.name,role:songContributors.role,position:songContributors.position})
      .from(songContributors).innerJoin(contributors,eq(songContributors.contributorId,contributors.id)).innerJoin(songs,eq(songContributors.songId,songs.id))
      .where(active).orderBy(asc(songContributors.songId),asc(songContributors.position)).all(),
    db.select({songId:songThemes.songId,name:themes.name}).from(songThemes).innerJoin(themes,eq(songThemes.themeId,themes.id)).innerJoin(songs,eq(songThemes.songId,songs.id))
      .where(active).orderBy(asc(songThemes.songId),asc(themes.name)).all(),
    db.select({songId:resources.songId,id:resources.id,kind:resources.kind,label:resources.label,visibility:resources.visibility,objectKey:resources.objectKey,externalUrl:resources.externalUrl})
      .from(resources).innerJoin(songs,eq(resources.songId,songs.id)).where(active).orderBy(asc(resources.songId),asc(resources.id)).all(),
    db.select({name:contributors.name}).from(contributors).orderBy(asc(contributors.name)).all(),
    db.select({name:themes.name}).from(themes).orderBy(asc(themes.name)).all(),
  ]);
  const peopleBySong=groupBy(peopleRows,row=>row.songId);
  const themesBySong=groupBy(themeLinkRows,row=>row.songId);
  const filesBySong=groupBy(fileRows,row=>row.songId);
  const result:CatalogSong[]=hymnRows.map(hymn=>{
    const people=peopleBySong.get(hymn.id)??[];
    const hymnThemes=themesBySong.get(hymn.id)??[];
    const authors=people.filter(person=>person.role==='author').map(person=>person.name);
    const translator=people.find(person=>person.role==='translator')?.name??hymn.translator??'';
    return {
      id:`db-${hymn.id}`,title:hymn.title,originalTitle:hymn.originalTitle??'',authors:authors.length?authors:splitList(hymn.author),translator,
      year:hymn.yearLabel??hymn.yearWritten,key:hymn.musicalKey??'',keyName:hymn.musicalKey?musicalKeyName(hymn.musicalKey):'',bpm:hymn.bpm,
      themes:hymnThemes.length?hymnThemes.map(theme=>theme.name):splitList(hymn.theme??''),musicians:access.canViewPrivate?hymn.instrumentation??'':'',scripture:hymn.scripture??'',
      history:hymn.history??'',directorNotes:access.canViewDirectorNotes?hymn.directorNotes??'':undefined,requiresAttention:access.canViewDirectorNotes?Boolean(hymn.requiresAttention):undefined,lyric:hymn.lyrics.split(/\r?\n/).filter(Boolean),
      category:hymn.category==='praise'?'worship':hymn.category as CatalogSong['category'],youtubeUrl:hymn.youtubeUrl,
      resources:(filesBySong.get(hymn.id)??[]).filter(file=>file.kind!=='video'&&(access.canViewPrivate||file.visibility==='public')).map(file=>({
        label:file.label,kind:file.kind==='audio'?'AUDIO':'PDF',visibility:file.visibility==='private'?'private':'public',
        meta:file.externalUrl?(file.kind==='audio'?'Audio en Google Drive':'Archivo en Google Drive'):file.kind==='audio'?'Audio subido':file.kind==='chords'?'Cifrado o acordes':'Partitura PDF',
        url:file.objectKey?`/api/resources/${file.id}`:file.externalUrl,external:Boolean(file.externalUrl&&!file.objectKey),
      })),
    };
  });
  result.sort((a, b) => a.title.localeCompare(b.title, "es", { sensitivity: "base" }));
  return {songs:result,viewer:{signedIn:Boolean(access.user),member:access.canViewPrivate,role:access.role,displayName:access.user?.displayName??null,canViewDirectorNotes:access.canViewDirectorNotes,canEdit:access.canEdit,isAdmin:access.isAdmin},catalogs:{
    titles:uniqueCaseInsensitive([...seedTitles,...hymnRows.map(hymn=>hymn.title)]),
    contributors:uniqueCaseInsensitive([...seedContributors,...contributorRows.map(row=>row.name)]),
    themes:uniqueCaseInsensitive([...seedThemes,...themeRows.map(row=>row.name)]),
  }};
}

function groupBy<T,K>(rows:T[],key:(row:T)=>K){const grouped=new Map<K,T[]>();for(const row of rows){const value=key(row);const list=grouped.get(value);if(list)list.push(row);else grouped.set(value,[row]);}return grouped;}
function splitList(value:string){return value.split(',').map(item=>item.trim()).filter(Boolean);}
function uniqueCaseInsensitive(values:string[]){const seen=new Set<string>();return values.filter(value=>{const key=value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('es');if(!key||seen.has(key))return false;seen.add(key);return true;});}
