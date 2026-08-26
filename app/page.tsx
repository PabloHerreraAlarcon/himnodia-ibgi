import LibraryClient from './library-client';
import { loadCatalogPayload } from '../lib/catalog';

export const dynamic='force-dynamic';
const initialCatalogSize=20;

export default async function Home({searchParams}:{searchParams:Promise<{song?:string}>}){
  const [payload,params]=await Promise.all([loadCatalogPayload(),searchParams]);
  const initialSelectedId=params.song&&payload.songs.some(song=>song.id===params.song)?params.song:payload.songs[0]?.id;
  const selectedSong=payload.songs.find(song=>song.id===initialSelectedId);
  const initialSongs=selectedSong&&payload.songs.indexOf(selectedSong)>=initialCatalogSize
    ? [selectedSong,...payload.songs.filter(song=>song.id!==selectedSong.id).slice(0,initialCatalogSize-1)]
    : payload.songs.slice(0,initialCatalogSize);
  return <LibraryClient initialPayload={{...payload,songs:initialSongs}} initialSelectedId={initialSelectedId}/>;
}
