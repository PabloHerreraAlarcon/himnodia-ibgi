import assert from 'node:assert/strict';
import test from 'node:test';
import { packSongUsage, unpackSongUsage } from '../lib/song-usage-transport.ts';
import { computeSongUsageWindow } from '../lib/song-usage-view-model.ts';
import { summarizeSongUsage } from '../lib/song-usage-summary.ts';
import { gzipSync } from 'node:zlib';

const song = (songId, timeline=[]) => ({songId,title:'Alabanza',author:'',category:'hymn',theme:null,
  scheduled:timeline.length,performed:0,skipped:0,firstPerformedAt:null,lastPerformedAt:null,timeline});
const entry = (eventSongId, status) => ({eventSongId,eventId:35,eventTitle:'Culto general',eventKind:'service',
  startsAt:'2026-09-06T14:00:00.000Z',eventPath:'/repertorio/2026-09-06-35',status});

test('transporte preserva duplicados de canción, todos los estados, orden y catálogo sin uso', () => {
  const songs=[song(1,[entry(4,'performed'),entry(3,'skipped')]),song(2,[entry(2,'pending'),entry(1,'planned')]),song(3)];
  const before=structuredClone(songs);
  const packed=packSongUsage(songs);
  assert.equal(packed.events.length,1);
  assert.deepEqual(unpackSongUsage(JSON.parse(JSON.stringify(packed))),songs);
  assert.deepEqual(songs,before);
  assert.ok(Buffer.byteLength(JSON.stringify(packed))<Buffer.byteLength(JSON.stringify(songs)));
});

test('transporte vacío y eventos distintos conservan todos sus metadatos', () => {
  assert.deepEqual(unpackSongUsage(packSongUsage([])),[]);
  const songs=[song(1,[entry(1,'performed'),{...entry(2,'pending'),eventId:36,eventKind:'special',eventTitle:'Aniversario',startsAt:'2025-01-01T01:00:00Z',eventPath:'/repertorio/2024-12-31-36'}])];
  assert.deepEqual(unpackSongUsage(packSongUsage(songs)),songs);
});

test('datos contradictorios o incompletos no se silencian ni se asignan a otro culto', () => {
  assert.throws(()=>packSongUsage([song(1,[entry(1,'performed'),{...entry(2,'pending'),eventTitle:'Distinto'}])]),/Inconsistent/);
  const payload=packSongUsage([song(1,[entry(1,'performed')])]);
  payload.events=[];
  assert.throws(()=>unpackSongUsage(payload),/Missing/);
});

test('transporte compacto reduce bytes y conserva indicadores en todas las ventanas y tipos', () => {
  const source=Array.from({length:30},(_,s)=>song(s+1,Array.from({length:40},(_,i)=>({
    ...entry(s*40+i+1,['performed','skipped','pending','planned'][i%4]),
    eventId:i+1,eventKind:['service','conference','special'][i%3],
    startsAt:new Date(Date.UTC(2024,0,1)+i*30*86400000).toISOString(),
  }))));
  const packed=packSongUsage(source);
  const previous={...packed,songs:packed.songs.map(song=>({...song,timeline:song.timeline.map(([eventSongId,eventId,status])=>({eventSongId,eventId,status}))}))};
  assert.ok(gzipSync(JSON.stringify(packed)).length<gzipSync(JSON.stringify(previous)).length);
  const restored=unpackSongUsage(JSON.parse(JSON.stringify(packed)));
  assert.deepEqual(restored,source);
  const reference=new Date('2026-09-08T12:00:00Z');
  for(const cutoff of [null,new Date('2025-09-08'),new Date('2026-03-08'),new Date('2026-01-01')]) {
    for(const kind of ['all','service','conference','special']) {
      const expected=computeSongUsageWindow(source,reference,cutoff,kind);
      const actual=computeSongUsageWindow(restored,reference,cutoff,kind);
      assert.deepEqual(actual,expected);
      assert.deepEqual(summarizeSongUsage(actual),summarizeSongUsage(expected));
    }
  }
});
