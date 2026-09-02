import assert from 'node:assert/strict';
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
