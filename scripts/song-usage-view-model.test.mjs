import assert from 'node:assert/strict';
import test from 'node:test';
import './song-usage-aggregate-candidate.test.mjs';
import { computeSongUsageWindow, verifySongUsagePage } from '../lib/song-usage-view-model.ts';
import { summarizeSongUsage } from '../lib/song-usage-summary.ts';

test('ventanas: paridad de filtros e indicadores en 16 combinaciones sin mutar datos', () => {
  const reference = new Date('2026-09-08T12:00:00Z');
  const songs = Array.from({length:8},(_,s)=>({songId:s+1,performed:s===7?0:12,lastPerformedAt:null,
    timeline:Array.from({length:40},(_,i)=>({eventSongId:s*40+i,startsAt:new Date(reference.getTime()-(i-2)*25*86400000).toISOString(),
      eventKind:['service','conference','special'][i%3],status:s===7?'pending':['performed','skipped','pending'][i%3]}))}));
  const before=structuredClone(songs);
  for (const cutoff of [null,new Date('2026-01-01'),new Date('2026-03-08'),new Date('2025-09-08')]) {
    for (const kind of ['all','service','conference','special']) {
      const expected=songs.map(song=>{
        const filteredTimeline=song.timeline.filter(item=>new Date(item.startsAt)<=reference&&(!cutoff||new Date(item.startsAt)>=cutoff)&&(kind==='all'||item.eventKind===kind));
        const performedDates=filteredTimeline.filter(item=>item.status==='performed').map(item=>new Date(item.startsAt));
        return {...song,filteredTimeline,performedDates,filteredPerformed:performedDates.length,
          filteredScheduled:filteredTimeline.length,filteredSkipped:filteredTimeline.filter(item=>item.status==='skipped').length};
      });
      const actual=computeSongUsageWindow(songs,reference,cutoff,kind);
      for(let i=0;i<songs.length;i++) for(const field of ['filteredTimeline','performedDates','filteredPerformed','filteredScheduled','filteredSkipped']) assert.deepEqual(actual[i][field],expected[i][field]);
      assert.deepEqual(summarizeSongUsage(actual),summarizeSongUsage(expected));
    }
  }
  assert.deepEqual(songs,before);
  assert.deepEqual(computeSongUsageWindow([],reference,null,'all'),[]);
});

const timeline = [{ eventSongId: 4, eventId: 2, eventTitle: 'Culto', eventKind: 'service', startsAt: '2026-01-01T00:00:00.000Z', status: 'performed', eventPath: '/repertorio/2026-01-01-2' }];
test('valida tres páginas contra el historial sin perder ni modificar filas', () => {
  const expected = Array.from({ length: 43 }, (_, i) => ({ ...timeline[0], eventSongId: 100 - i }));
  const before = structuredClone(expected);
  const combined = [];
  for (const offset of [0, 20, 40]) {
    const items = expected.slice(offset, offset + 20);
    const nextCursor = offset === 40 ? null : 'cursor';
    combined.push(...verifySongUsagePage({ items, nextCursor }, expected, offset, 20).items);
  }
  assert.deepEqual(combined, before);
  assert.deepEqual(expected, before);
});

test('rechaza discrepancias de campos, omisiones y cursores inconsistentes', () => {
  for (const field of Object.keys(timeline[0])) {
    assert.throws(() => verifySongUsagePage({ items: [{ ...timeline[0], [field]: 'incorrecto' }], nextCursor: null }, timeline, 0, 20));
  }
  for (const data of [null, {}, { items: [], nextCursor: null }, { items: timeline, nextCursor: 'extra' },
    { items: timeline, nextCursor: '' }, { items: [...timeline, ...timeline], nextCursor: null }]) {
    assert.throws(() => verifySongUsagePage(data, timeline, 0, 20));
  }
});
