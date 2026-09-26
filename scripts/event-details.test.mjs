import assert from 'node:assert/strict';
import './event-details-request.test.mjs';
import './event-details-client.test.mjs';
import test from 'node:test';
import { eventLocalDateTime, eventLocalToISO, preservesEventDates, validateEventDetails } from '../lib/event-details.ts';
import { readFileSync } from 'node:fs';

test('la fecha queda protegida y permite cambiar solo las horas', () => {
  const original={startsAt:new Date('2026-09-06T14:00:00Z'),endsAt:new Date('2026-09-06T16:00:00Z')};
  assert.equal(preservesEventDates(original,{...original,startsAt:new Date('2026-09-06T15:00:00Z')}),true);
  assert.equal(preservesEventDates(original,{...original,startsAt:new Date('2026-09-07T14:00:00Z')}),false);
  assert.equal(preservesEventDates(original,{...original,endsAt:new Date('2026-09-07T16:00:00Z')}),false);
  assert.equal(preservesEventDates(original,{...original,endsAt:null}),true);
  const dialog=readFileSync(new URL('../app/repertorio/event-details-dialog.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(dialog,/type="datetime-local"/);
  assert.match(dialog,/Para guardar, marca la confirmación/);
});

test('edición usa una inserción preparada compatible con el lote D1', () => {
  const route=readFileSync(new URL('../app/api/repertoire/[id]/route.ts',import.meta.url),'utf8');
  const edit=route.slice(route.indexOf("if (action === 'update_details')"),route.indexOf("if (action === 'update_historical_record')"));
  assert.match(edit,/db\.insert\(auditLog\)\.select/);
  assert.doesNotMatch(edit,/db\.run\(sql/);
  assert.match(edit,/WHERE changes\(\) > 0/);
});

test('edición usa horario de Santiago en invierno y verano independientemente del equipo', () => {
  assert.equal(eventLocalToISO('2026-08-30T11:00'),'2026-08-30T15:00:00.000Z');
  assert.equal(eventLocalToISO('2026-09-06T11:00'),'2026-09-06T14:00:00.000Z');
  assert.equal(eventLocalDateTime('2026-09-06T14:00:00Z'),'2026-09-06T11:00');
  assert.equal(eventLocalToISO('2026-02-30T11:00'),null);
  assert.equal(eventLocalToISO('2026-09-06T00:30'),null);
  assert.equal(eventLocalToISO('2026-04-04T23:30'),null);
});
test('datos de actividad valida término y limita los campos que pueden cambiar', () => {
  const body={title:' Culto ',location:' Templo ',startsAt:'2026-09-06T14:00:00.000Z',endsAt:null,allDay:false,status:'draft',songs:[]};
  const {value}=validateEventDetails(body);
  assert.equal(value.title,'Culto');assert.equal(value.location,'Templo');
  assert.deepEqual(Object.keys(value).sort(),['allDay','endsAt','location','startsAt','title']);
  assert.match(validateEventDetails({...body,endsAt:'bad'}).error,/horario/);
  assert.match(validateEventDetails({...body,endsAt:body.startsAt}).error,/posterior/);
  assert.match(validateEventDetails({...body,title:' '}).error,/nombre/);
  assert.match(validateEventDetails({...body,location:'x'.repeat(161)}).error,/160/);
});
test('ambas pestañas permanecen montadas y comparten guardado y protección de salida', () => {
  const parent=readFileSync(new URL('../app/repertorio/[id]/attendance-panel.tsx',import.meta.url),'utf8');
  assert.match(parent,/hidden=\{view !== 'attendance'\}/);
  assert.match(parent,/hidden=\{view !== 'songs'\}/);
  assert.match(parent,/await completionRef.current.save\(\)/);
  assert.match(parent,/Guardar asistencia y repertorio/);
  assert.match(parent,/beforeunload/);
  assert.match(parent,/dirty \? 'Cambios sin guardar'/);
  const child=readFileSync(new URL('../app/repertorio/[id]/event-completion-panel.tsx',import.meta.url),'utf8');
  assert.match(child,/action === 'complete' && !await onSaveAll\(\)/);
  assert.match(child,/throw saveError/);
  assert.match(child,/const ready = pendingSongs === 0 && \(payload\?\.songs.length \?\? 0\) > 0;/);
});
