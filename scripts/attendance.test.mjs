import assert from 'node:assert/strict';
import './attendance-editor-save.test.mjs';
import test from 'node:test';
import { normalizeAttendanceRecords } from '../lib/attendance.ts';

const required = new Set(['member-a', 'member-b']);

test('la asistencia exige a todo el equipo musical activo', () => {
  const result = normalizeAttendanceRecords([{ userId: 'member-a', status: 'present' }], required);
  assert.match(result.error, /todo el equipo musical activo/);
});

test('la asistencia rechaza duplicados, estados e integrantes desconocidos', () => {
  assert.match(normalizeAttendanceRecords([
    { userId: 'member-a', status: 'present' },
    { userId: 'member-a', status: 'late' },
  ], required).error, /más de una vez/);
  assert.match(normalizeAttendanceRecords([
    { userId: 'member-a', status: 'desconocido' },
    { userId: 'member-b', status: 'present' },
  ], required).error, /estado no válido/);
  assert.match(normalizeAttendanceRecords([
    { userId: 'member-a', status: 'present' },
    { userId: 'member-b', status: 'present' },
    { userId: 'member-x', status: 'present' },
  ], required).error, /integrante no válido/);
});

test('la asistencia conserva los cinco estados permitidos', () => {
  const records = [
    { userId: 'member-a', status: 'late' },
    { userId: 'member-b', status: 'excused' },
  ];
  assert.deepEqual(normalizeAttendanceRecords(records, required), { records });
});

test('un integrante histórico inactivo puede conservarse sin dejar de exigir los activos', () => {
  const records = [
    { userId: 'member-a', status: 'present' },
    { userId: 'member-b', status: 'absent' },
    { userId: 'member-old', status: 'excused' },
  ];
  assert.deepEqual(normalizeAttendanceRecords(records, required, new Set([...required, 'member-old'])), { records });
});
test('la asistencia requiere revisión del cliente y conserva los cambios ante conflicto', async () => {
  const { readFileSync } = await import('node:fs');
  const route = readFileSync(new URL('../app/api/repertoire/[id]/attendance/route.ts', import.meta.url), 'utf8');
  const panel = readFileSync(new URL('../app/repertorio/[id]/attendance-panel.tsx', import.meta.url), 'utf8');
  assert.match(route, /status: 428/);
  assert.match(route, /expectedToken: body.revision/);
  assert.ok(route.indexOf('SELECT attendance_write_token') < route.indexOf('const [event, userRows, attendanceRows]'));
  assert.ok(route.indexOf('normalizeAttendanceRecords(body.records') < route.indexOf('await saveAttendance'));
  assert.match(panel, /JSON.stringify\(\{ revision, records:/);
  const save = panel.slice(panel.indexOf('async function saveAll'));
  assert.ok(save.indexOf('if (!response.ok) throw') < save.indexOf('setDirty(false)'));
  assert.doesNotMatch(save, /setMembers\(|await load\(/);
});
