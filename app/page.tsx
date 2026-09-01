import LibraryClient from './library-client';
import { loadCatalogPayload } from '../lib/catalog';

export const dynamic='force-dynamic';
const initialCatalogSize=20;

export default async function Home({searchParams}:{searchParams:Promise<{song?:string;leadership?:string}>}){
  const params=await searchParams;
  const requestedId=Number(params.song?.replace(/^db-/,''));
  const payload=await loadCatalogPayload(undefined,undefined,{
    summary:true,
    limit:initialCatalogSize,
    includeSelectedDetail:true,
    selectedId:Number.isInteger(requestedId)&&requestedId>0?requestedId:undefined,
  });
  const initialSelectedId=params.song&&payload.songs.some(song=>song.id===params.song)?params.song:payload.songs[0]?.id;
  const initialLeadershipFilter=params.leadership==='with_notes'||params.leadership==='requires_attention'?params.leadership:'all';
  return <LibraryClient initialPayload={payload} initialSelectedId={initialSelectedId} initialLeadershipFilter={initialLeadershipFilter}/>;
}
