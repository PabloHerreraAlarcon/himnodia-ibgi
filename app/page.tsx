import LibraryClient from './library-client';
import { loadCatalogPayload } from '../lib/catalog';

export const dynamic='force-dynamic';

export default async function Home({searchParams}:{searchParams:Promise<{song?:string}>}){
  const [payload,params]=await Promise.all([loadCatalogPayload(),searchParams]);
  const initialSelectedId=params.song&&payload.songs.some(song=>song.id===params.song)?params.song:payload.songs[0]?.id;
  return <LibraryClient initialPayload={payload} initialSelectedId={initialSelectedId}/>;
}
