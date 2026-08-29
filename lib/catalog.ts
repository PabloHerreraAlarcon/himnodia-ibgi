import { and, asc, eq, inArray, isNotNull, isNull, sql } from 'drizzle-orm';
import { type NextRequest, type NextResponse } from 'next/server';
import { getDb } from '../db';
import { ensureCatalogSchema } from '../db/ensure-schema';
import { contributors, resources, songContributors, songResearchSources, songs, songThemes, themes } from '../db/schema';
import { getAccessContext } from '../app/permissions';
import { musicalKeyName } from './musical-keys';
import { compareCatalogEntries } from './catalog-order';

export type CatalogResource={label:string;kind:'SCORE'|'CHORDS'|'AUDIO';meta:string;visibility?:'public'|'private';url?:string|null;external?:boolean};
export type ResearchSource={title:string;publisher:string;url:string;supports:string;notes?:string;accessedAt:string};
export type CatalogViewer={signedIn:boolean;member:boolean;role:'admin'|'coordinator'|'musician'|null;displayName:string|null;canViewDirectorNotes:boolean;canEdit:boolean;isAdmin:boolean};
export type CatalogSong={id:string;title:string;originalTitle:string;authors:string[];translator:string;year:number|string|null;key:string;keyName:string;timeSignature:string;bpm:number|null;themes:string[];musicians:string;scripture:string;history:string;researchSources?:ResearchSource[];directorNotes?:string;requiresAttention?:boolean;lyric:string[];category?:'hymn'|'worship'|'exaltation';youtubeUrl?:string|null;resources:CatalogResource[];detailLoaded?:boolean};
export type CatalogPayload={songs:CatalogSong[];totalSongs:number;viewer:CatalogViewer;catalogs:{titles:string[];contributors:string[];themes:string[]};workflow:{drafts:number;archived:number}};
export type CatalogLoadOptions={summary?:boolean;limit?:number;selectedId?:number;detailId?:number;includeSelectedDetail?:boolean};

export const seedTitles=['Santo, Santo, Santo','Castillo fuerte es nuestro Dios','Oh, criaturas del Señor','En Cristo solamente'];
export { participationOptions, type ParticipationOption } from './participation';
const seedContributors=['Reginald Heber','Juan Bautista Cabrera','Martín Lutero','Federico Fliedner','Francisco de Asís','William H. Draper','Vicente Mendoza','Keith Getty','Stuart Townend','Equipo Himnodia IBGI'];
const seedThemes=['Santidad de Dios','Trinidad','Adoración','Confianza','Soberanía de Dios','Perseverancia','Creación','Alabanza','Providencia','Evangelio','Cristología','Gracia'];

export async function loadCatalogPayload(request?: NextRequest, response?: NextResponse, options:CatalogLoadOptions={}):Promise<CatalogPayload>{
  const access=await getAccessContext({ request, response });
  await ensureCatalogSchema();
  const db=getDb();
  const active=and(eq(songs.published,true),isNull(songs.archivedAt),isNull(songs.deletedAt));
  const summarySelection={id:songs.id,title:songs.title,originalTitle:songs.originalTitle,yearWritten:songs.yearWritten,yearLabel:songs.yearLabel,author:songs.author,translator:songs.translator,category:songs.category,theme:songs.theme,instrumentation:songs.instrumentation,musicalKey:songs.musicalKey,timeSignature:songs.timeSignature,bpm:songs.bpm,directorNotes:songs.directorNotes,requiresAttention:songs.requiresAttention};
  const baseQuery=options.summary
    ? db.select(summarySelection).from(songs).where(active).orderBy(asc(songs.title),asc(songs.id))
    : db.select().from(songs).where(active).orderBy(asc(songs.title),asc(songs.id));
  let hymnRows=(options.detailId
    ? await db.select().from(songs).where(and(active,eq(songs.id,options.detailId))).limit(1).all()
    : options.limit
      ? await baseQuery.limit(options.limit).all()
      : await baseQuery.all()) as Array<Partial<typeof songs.$inferSelect>&Pick<typeof songs.$inferSelect,'id'|'title'|'author'|'category'>>;
  hymnRows.sort(compareCatalogEntries);
  let requestedSummaryDetailId=options.summary&&options.includeSelectedDetail
    ? options.selectedId??hymnRows[0]?.id
    : undefined;
  if(requestedSummaryDetailId){
    let selected=await db.select().from(songs).where(and(active,eq(songs.id,requestedSummaryDetailId))).limit(1).get();
    if(!selected&&hymnRows[0]?.id){
      requestedSummaryDetailId=hymnRows[0].id;
      selected=await db.select().from(songs).where(and(active,eq(songs.id,requestedSummaryDetailId))).limit(1).get();
    }
    if(selected){
      const selectedIndex=hymnRows.findIndex(song=>song.id===selected.id);
      if(selectedIndex>=0)hymnRows[selectedIndex]=selected;
      else hymnRows=[selected,...hymnRows];
    }
  }
  if(!options.summary&&options.selectedId&&!hymnRows.some(song=>song.id===options.selectedId)){
    const selected=await db.select().from(songs).where(and(active,eq(songs.id,options.selectedId))).limit(1).get();
    if(selected)hymnRows=[selected,...hymnRows];
  }
  const songIds=hymnRows.map(song=>song.id);
  const detailIds=new Set(options.summary?[requestedSummaryDetailId].filter((id):id is number=>Boolean(id)):songIds);
  const scoped= songIds.length ? inArray(songContributors.songId,songIds) : sql`0=1`;
  const scopedThemes= songIds.length ? inArray(songThemes.songId,songIds) : sql`0=1`;
  const unboundedSummary=Boolean(options.summary&&!options.limit&&!options.detailId);
  const [peopleRows,themeLinkRows,fileRows,researchSourceRows,contributorRows,themeRows,titleRows,totalRow]=await Promise.all([
    unboundedSummary
      ? db.select({songId:songContributors.songId,name:contributors.name,role:songContributors.role,position:songContributors.position})
        .from(songContributors).innerJoin(contributors,eq(songContributors.contributorId,contributors.id)).innerJoin(songs,eq(songContributors.songId,songs.id))
        .where(active).orderBy(asc(songContributors.songId),asc(songContributors.position)).all()
      : db.select({songId:songContributors.songId,name:contributors.name,role:songContributors.role,position:songContributors.position})
        .from(songContributors).innerJoin(contributors,eq(songContributors.contributorId,contributors.id))
        .where(scoped).orderBy(asc(songContributors.songId),asc(songContributors.position)).all(),
    unboundedSummary
      ? db.select({songId:songThemes.songId,name:themes.name}).from(songThemes).innerJoin(themes,eq(songThemes.themeId,themes.id)).innerJoin(songs,eq(songThemes.songId,songs.id))
        .where(active).orderBy(asc(songThemes.songId),asc(themes.name)).all()
      : db.select({songId:songThemes.songId,name:themes.name}).from(songThemes).innerJoin(themes,eq(songThemes.themeId,themes.id))
        .where(scopedThemes).orderBy(asc(songThemes.songId),asc(themes.name)).all(),
    db.select({songId:resources.songId,id:resources.id,kind:resources.kind,label:resources.label,visibility:resources.visibility,objectKey:resources.objectKey,externalUrl:resources.externalUrl})
      .from(resources).where(detailIds.size?inArray(resources.songId,[...detailIds]):sql`0=1`).orderBy(asc(resources.songId),asc(resources.id)).all(),
    db.select().from(songResearchSources).where(detailIds.size?inArray(songResearchSources.songId,[...detailIds]):sql`0=1`).orderBy(asc(songResearchSources.songId),asc(songResearchSources.id)).all(),
    options.detailId?Promise.resolve([]):db.select({name:contributors.name}).from(contributors).orderBy(asc(contributors.name)).all(),
    options.detailId?Promise.resolve([]):db.select({name:themes.name}).from(themes).orderBy(asc(themes.name)).all(),
    options.detailId?Promise.resolve([]):db.select({title:songs.title}).from(songs).where(active).orderBy(asc(songs.title)).all(),
    options.detailId?Promise.resolve({count:hymnRows.length}):db.select({count:sql<number>`count(*)`}).from(songs).where(active).get(),
  ]);
  const peopleBySong=groupBy(peopleRows,row=>row.songId);
  const themesBySong=groupBy(themeLinkRows,row=>row.songId);
  const filesBySong=groupBy(fileRows,row=>row.songId);
  const sourcesBySong=groupBy(researchSourceRows,row=>row.songId);
  const result:CatalogSong[]=hymnRows.map(hymn=>{
    const people=peopleBySong.get(hymn.id)??[];
    const hymnThemes=themesBySong.get(hymn.id)??[];
    const authors=people.filter(person=>person.role==='author').map(person=>person.name);
    const translator=people.find(person=>person.role==='translator')?.name??hymn.translator??'';
    return {
      id:`db-${hymn.id}`,title:hymn.title,originalTitle:hymn.originalTitle??'',authors:authors.length?authors:splitList(hymn.author),translator,
      year:hymn.yearLabel??hymn.yearWritten??null,key:hymn.musicalKey??'',keyName:hymn.musicalKey?musicalKeyName(hymn.musicalKey):'',timeSignature:hymn.timeSignature??'',bpm:hymn.bpm??null,
      themes:hymnThemes.length?hymnThemes.map(theme=>theme.name):splitList(hymn.theme??''),musicians:access.canViewPrivate?hymn.instrumentation??'':'',scripture:hymn.scripture??'',
      history:hymn.history??'',researchSources:(sourcesBySong.get(hymn.id)??[]).map(row=>({title:row.title,publisher:row.publisher??'',url:row.url,supports:row.supports,notes:access.canEdit?row.notes??'':undefined,accessedAt:row.accessedAt.toISOString()})),directorNotes:access.canViewDirectorNotes?hymn.directorNotes??'':undefined,requiresAttention:access.canViewDirectorNotes?Boolean(hymn.requiresAttention):undefined,lyric:(hymn.lyrics??'').split(/\r?\n/).filter(Boolean),
      category:hymn.category==='praise'?'worship':hymn.category as CatalogSong['category'],youtubeUrl:hymn.youtubeUrl??null,
      resources:(filesBySong.get(hymn.id)??[]).filter(file=>file.kind!=='video'&&(access.canViewPrivate||file.visibility==='public')).map(file=>({
        label:file.label,kind:file.kind==='audio'?'AUDIO':file.kind==='chords'?'CHORDS':'SCORE',visibility:file.visibility==='private'?'private':'public',
        meta:file.externalUrl?(file.kind==='audio'?'Audio en Google Drive':'Archivo en Google Drive'):file.kind==='audio'?'Audio subido':file.kind==='chords'?'Cifrado o acordes':'Partitura PDF',
        url:file.objectKey?`/api/resources/${file.id}`:file.externalUrl,external:Boolean(file.externalUrl&&!file.objectKey),
      })),detailLoaded:detailIds.has(hymn.id),
    };
  });
  result.sort((left, right) => compareCatalogEntries(
    { id: Number(left.id.replace(/^db-/, '')), title: left.title },
    { id: Number(right.id.replace(/^db-/, '')), title: right.title },
  ));
  const [draftCount,archiveCount]=access.canEdit&&!options.detailId?await Promise.all([
    db.select({count:sql<number>`count(*)`}).from(songs).where(and(eq(songs.published,false),isNull(songs.archivedAt),isNull(songs.deletedAt))).get(),
    db.select({count:sql<number>`count(*)`}).from(songs).where(and(isNotNull(songs.archivedAt),isNull(songs.deletedAt))).get(),
  ]):[{count:0},{count:0}];
  return {songs:result,totalSongs:Number(totalRow?.count??0),viewer:{signedIn:Boolean(access.user),member:access.canViewPrivate,role:access.role,displayName:access.user?.displayName??null,canViewDirectorNotes:access.canViewDirectorNotes,canEdit:access.canEdit,isAdmin:access.isAdmin},catalogs:{
    titles:uniqueCaseInsensitive([...seedTitles,...titleRows.map(hymn=>hymn.title)]),
    contributors:uniqueCaseInsensitive([...seedContributors,...contributorRows.map(row=>row.name)]),
    themes:uniqueCaseInsensitive([...seedThemes,...themeRows.map(row=>row.name)]),
  },workflow:{drafts:Number(draftCount?.count??0),archived:Number(archiveCount?.count??0)}};
}

function groupBy<T,K>(rows:T[],key:(row:T)=>K){const grouped=new Map<K,T[]>();for(const row of rows){const value=key(row);const list=grouped.get(value);if(list)list.push(row);else grouped.set(value,[row]);}return grouped;}
function splitList(value:string){return value.split(',').map(item=>item.trim()).filter(Boolean);}
function uniqueCaseInsensitive(values:string[]){const seen=new Set<string>();return values.filter(value=>{const key=value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLocaleLowerCase('es');if(!key||seen.has(key))return false;seen.add(key);return true;});}
