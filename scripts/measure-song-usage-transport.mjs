import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { buildSongUsageCatalog } from '../lib/ministry-statistics.ts';
import { repertoireEventPath } from '../lib/repertoire-paths.ts';
import { packSongUsage, unpackSongUsage } from '../lib/song-usage-transport.ts';
import { SONG_USAGE_AGGREGATE_SQL } from '../lib/song-usage-aggregate.ts';

const path=process.argv[2];
let catalog, entries, aggregateRows;
if(path) {
  const db=new DatabaseSync(':memory:');
  try {
    db.exec('PRAGMA foreign_keys=OFF');
    db.exec(readFileSync(path,'utf8'));
    db.exec('PRAGMA foreign_keys=ON');
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(),[]);
    db.exec('PRAGMA query_only=ON');
    aggregateRows=db.prepare(SONG_USAGE_AGGREGATE_SQL).all(null,1788868800,'all');
    catalog=db.prepare('SELECT id AS songId,title,author,category,theme FROM songs WHERE published=1 AND archived_at IS NULL AND deleted_at IS NULL ORDER BY title').all();
    entries=db.prepare(`SELECT es.id AS eventSongId,e.id AS eventId,e.title AS eventTitle,e.kind AS eventKind,
      e.starts_at AS startsAt,e.status AS eventStatus,es.song_id AS songId,coalesce(o.status,'pending') AS outcome
      FROM event_songs es JOIN ministry_events e ON e.id=es.event_id
      JOIN songs s ON s.id=es.song_id LEFT JOIN event_song_outcomes o ON o.event_song_id=es.id
      WHERE e.status='completed' AND e.kind!='rehearsal' AND s.published=1 AND s.archived_at IS NULL AND s.deleted_at IS NULL`).all()
      .map(({startsAt,...row})=>({...row,eventStartsAt:new Date(startsAt*1000)}));
  } finally {db.close();}
} else {
  catalog=Array.from({length:180},(_,i)=>({songId:i+1,title:`Alabanza ${i+1}`,author:'Autor de prueba',category:'hymn',theme:null}));
  entries=Array.from({length:1200},(_,i)=>({eventSongId:i+1,eventId:Math.floor(i/10)+1,eventTitle:'Culto general del ministerio de alabanza',
    eventKind:'service',eventStartsAt:new Date(Date.UTC(2026,0,1)+Math.floor(i/10)*86400000),eventStatus:'completed',songId:i%180+1,
    outcome:['performed','skipped','pending'][i%3]}));
}
const before=buildSongUsageCatalog(catalog,entries).map(song=>({...song,
  firstPerformedAt:song.firstPerformedAt?.toISOString()??null,lastPerformedAt:song.lastPerformedAt?.toISOString()??null,
  timeline:song.timeline.map(item=>({...item,startsAt:item.startsAt.toISOString(),eventPath:repertoireEventPath({id:item.eventId,startsAt:item.startsAt})}))}));
const after=packSongUsage(before);
assert.deepEqual(unpackSongUsage(JSON.parse(JSON.stringify(after))),before);
const original=JSON.stringify(before),compact=JSON.stringify(after);
if(aggregateRows) {
  const catalogPayload=JSON.stringify(catalog),summaryPayload=JSON.stringify({items:aggregateRows});
  console.log(JSON.stringify({scope:'catalog-plus-summary-excludes-on-demand-detail-and-HTTP-overhead',
    previousJsonBytes:Buffer.byteLength(compact),newJsonBytes:Buffer.byteLength(catalogPayload)+Buffer.byteLength(summaryPayload),
    previousGzipBytes:gzipSync(compact).length,newGzipBytes:gzipSync(catalogPayload).length+gzipSync(summaryPayload).length}));
}
const previous=JSON.stringify({...after,songs:after.songs.map(song=>({...song,timeline:song.timeline.map(([eventSongId,eventId,status])=>({eventSongId,eventId,status}))}))});
console.log(JSON.stringify({dataset:path?'local-backup':'synthetic-120-events-1200-occurrences',equalResults:true,
  songs:before.length,occurrences:entries.length,eventMetadataCopiesBefore:entries.length,eventMetadataCopiesAfter:after.events.length,
  jsonBytesBefore:Buffer.byteLength(original),jsonBytesAfter:Buffer.byteLength(compact),
  gzipBytesBefore:gzipSync(original).length,gzipBytesAfter:gzipSync(compact).length,
  previousPackedJsonBytes:Buffer.byteLength(previous),previousPackedGzipBytes:gzipSync(previous).length,
  productionQueries:0,changesToDatabaseQueries:false}));
