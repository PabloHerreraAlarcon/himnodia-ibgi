import assert from 'node:assert/strict';
import test from 'node:test';
import './save-designations.test.mjs';
import {
  computeMusicalCode,
  getEligibleMembersForInstrument,
  getEligibleMembersForVoice,
  getVoiceRoles,
  hasCapability,
  parseMusicalCapabilities,
} from '../lib/musical-members.ts';
import {
  validateBaseAssignments,
  validateSongDesignations,
} from '../lib/designations-validation.ts';
import {
  clampSeatingCounts,
  memberSeatingGroups,
  seatingCountsFromAssignments,
  seatingLimitsFromMembers,
  validateSeatingAssignments,
} from '../lib/instrumentalist-seating.ts';
import { designationRevision } from '../lib/designation-revision.ts';
import { resolveDesignationInstrumentUserId } from '../lib/designation-instruments.ts';

const members = [
  member('member-a', 'Ana', 'Pérez', 'AP', 'vocals,piano'),
  member('member-b', 'Bruno', 'Soto', 'BS', 'vocals,drums'),
  member('member-c', 'Camila', 'Ríos', 'CR', 'bass'),
  member('member-d', 'Daniel', 'Rojas', 'DR', 'generic_guitar'),
  member('member-e', 'Elena', 'Mora', 'EM', 'mandolin'),
  member('member-f', 'Felipe', 'Lagos', 'FL', 'saxophone,trombone'),
  member('member-g', 'Gabriela', 'Núñez', 'GN', 'generic_guitar'),
];

test('las voces se limitan al rango aprobado de 1 a 4', () => {
  assert.equal(getVoiceRoles(0).length, 1);
  assert.equal(getVoiceRoles(12).length, 4);
  assert.equal(getVoiceRoles(4)[0].isLead, true);
  assert.equal(getVoiceRoles(4)[0].label, 'Voz 1');
});

test('las capacidades se normalizan y descartan valores desconocidos', () => {
  assert.deepEqual(parseMusicalCapabilities('Voz, piano,PIANO,desconocido'), ['vocals', 'piano']);
  assert.equal(hasCapability(members[0], 'vocals'), true);
  assert.equal(hasCapability(members[0], 'drums'), false);
});

test('cada selector recibe solamente integrantes habilitados', () => {
  assert.deepEqual(getEligibleMembersForInstrument(members, 'piano').map(item => item.id), ['member-a']);
  assert.deepEqual(getEligibleMembersForVoice(members).map(item => item.id), ['member-a', 'member-b']);
  assert.deepEqual(getEligibleMembersForVoice(members, 'member-a', ['member-b']).map(item => item.id), ['member-a']);
});

test('la nomenclatura explícita tiene prioridad y existe fallback estable', () => {
  assert.equal(computeMusicalCode('Ana', 'Pérez', 'APX'), 'APX');
  assert.equal(computeMusicalCode('Ana', 'Pérez'), 'AP');
});

test('el servidor rechaza integrantes sin capacidad y puestos simultáneos duplicados', () => {
  const memberMap = new Map(members.map(item => [item.id, item]));
  assert.match(validateBaseAssignments([{ role: 'bass', userId: 'member-a' }], memberMap).error, /capacidad/);
  assert.match(validateBaseAssignments([
    { role: 'piano', userId: 'member-a' },
    { role: 'drums', userId: 'member-a' },
  ], memberMap).error, /dos instrumentos/);
});

test('el servidor limita voces, evita duplicados y exige todas las alabanzas', () => {
  const memberMap = new Map(members.map(item => [item.id, item]));
  const songIds = new Set([10]);
  assert.match(validateSongDesignations([], songIds, memberMap, 'fixed').error, /Faltan alabanzas/);
  assert.match(validateSongDesignations([{ eventSongId: 10, voiceCount: 5, voices: {} }], songIds, memberMap, 'fixed').error, /1 y 4 voces/);
  assert.match(validateSongDesignations([{
    eventSongId: 10,
    voiceCount: 2,
    voices: { voice_1: 'member-a', voice_2: 'member-a' },
    overrideInstruments: false, instruments: {},
  }], songIds, memberMap, 'fixed').error, /dos voces/);
});

test('una designación válida preserva Voz 1 como dirección', () => {
  const memberMap = new Map(members.map(item => [item.id, item]));
  const result = validateSongDesignations([{
    eventSongId: 10,
    voiceCount: 2,
    voices: { voice_1: 'member-a', voice_2: 'member-b' },
    overrideInstruments: false,
    instruments: {},
  }], new Set([10]), memberMap, 'fixed');
  assert.equal('error' in result, false);
  if (!('error' in result)) assert.equal(result.designations[0].voices[0].role, 'voice_1');
});

test('designación incompleta o mal tipada nunca se convierte en puestos vacíos', () => {
  const valid={eventSongId:10,voiceCount:1,overrideInstruments:true,voices:{},instruments:{}};
  for(const field of ['voices','instruments','overrideInstruments']) {
    const missing={...valid};delete missing[field];
    assert.ok('error' in validateSongDesignations([missing],new Set([10]),new Map(),'fixed'));
    for(const invalid of [null,[],0,'']) {
      assert.ok('error' in validateSongDesignations([{...valid,[field]:invalid}],new Set([10]),new Map(),'fixed'));
    }
  }
  for(const field of ['voices','instruments']) {
    const role=field==='voices'?'voice_1':'piano';
    assert.ok('error' in validateSongDesignations([{...valid,[field]:{[role]:null}}],new Set([10]),new Map(),'fixed'));
  }
  for(const mode of ['fixed','song']) {
    const result=validateSongDesignations([valid],new Set([10]),new Map(),mode);
    assert.deepEqual(result.designations[0].voices,[]);
    assert.deepEqual(result.designations[0].instruments,[]);
  }
  assert.ok('error' in validateBaseAssignments([{role:'piano'}],new Map()));
  assert.deepEqual(validateBaseAssignments([{role:'piano',userId:''}],new Map()).assignments,[]);
});

test('una excepción por alabanza no recupera músicos del equipo base', () => {
  const baseAssignments = { piano: 'member-a', drums: 'member-b', bass: 'member-c' };
  const songData = {
    id: 10,
    songId: 1,
    title: 'Solo teclado',
    musicalKey: 'C',
    voiceCount: 1,
    overrideInstruments: true,
    voices: {},
    instruments: { piano: 'member-a' },
  };

  assert.equal(resolveDesignationInstrumentUserId(songData, baseAssignments, 'piano'), 'member-a');
  assert.equal(resolveDesignationInstrumentUserId(songData, baseAssignments, 'drums'), undefined);
  assert.equal(resolveDesignationInstrumentUserId(songData, baseAssignments, 'bass'), undefined);
  assert.equal(
    resolveDesignationInstrumentUserId({ ...songData, overrideInstruments: false }, baseAssignments, 'drums'),
    'member-b',
  );
});

test('la distribución reconoce grupos y persiste únicamente puestos concretos', () => {
  const memberMap = new Map(members.map(item => [item.id, item]));
  assert.deepEqual(memberSeatingGroups(members[3]), ['guitar']);
  assert.deepEqual(memberSeatingGroups(members[5]), ['brass']);
  const result = validateSeatingAssignments([
    { userId: 'member-d', group: 'guitar', position: 0 },
    { userId: 'member-e', group: 'mandolin', position: 0 },
    { userId: 'member-f', group: 'brass', position: 0 },
  ], memberMap);
  assert.equal('error' in result, false);
  if (!('error' in result)) assert.deepEqual(result.assignments.map(item => item.role), ['other', 'mandolin', 'brass']);
});

test('la distribución rechaza capacidades incorrectas, duplicados y puestos ocupados', () => {
  const memberMap = new Map(members.map(item => [item.id, item]));
  assert.match(validateSeatingAssignments([{ userId: 'member-a', group: 'mandolin', position: 0 }], memberMap).error, /no pertenece/);
  assert.match(validateSeatingAssignments([{ userId: 'member-e', group: 'mandolin', position: -1 }], memberMap).error, /ubicación/);
  assert.match(validateSeatingAssignments([{ userId: 'member-f', group: 'brass', position: 1 }], memberMap).error, /cantidad de integrantes/);
  assert.match(validateSeatingAssignments([
    { userId: 'member-d', group: 'guitar', position: 0 },
    { userId: 'member-d', group: 'guitar', position: 1 },
  ], memberMap).error, /dos lugares/);
  assert.match(validateSeatingAssignments([
    { userId: 'member-d', group: 'guitar', position: 0 },
    { userId: 'member-g', group: 'guitar', position: 0 },
  ], memberMap).error, /mismo puesto/);
});

test('la cantidad de puestos se limita por integrantes compatibles y conserva puestos ocupados', () => {
  const limits = seatingLimitsFromMembers(members);
  assert.deepEqual(limits, { brass: 1, guitar: 2, mandolin: 1 });
  const counts = seatingCountsFromAssignments([
    { userId: 'member-d', group: 'guitar', position: 8 },
    { userId: 'member-e', group: 'mandolin', position: 6 },
  ], limits);
  assert.deepEqual(counts, { brass: 1, guitar: 2, mandolin: 1 });
  assert.deepEqual(
    clampSeatingCounts({ brass: 27, guitar: 4, mandolin: 5 }, limits),
    { brass: 1, guitar: 2, mandolin: 1 },
  );
});

test('la revisión de designaciones es estable y detecta ediciones concurrentes', () => {
  const state = {
    assignmentMode: 'fixed',
    eventAssignments: [
      { role: 'piano', userId: 'member-a', position: 0 },
      { role: 'bass', userId: 'member-c', position: 1 },
    ],
    songAssignments: [
      { eventSongId: 10, role: 'voice_1', userId: 'member-a', position: 0 },
    ],
    songSettings: [
      { eventSongId: 10, voiceCount: 1, overrideInstruments: false },
    ],
  };
  const reordered = { ...state, eventAssignments: [...state.eventAssignments].reverse() };
  assert.equal(designationRevision(state), designationRevision(reordered));
  assert.notEqual(
    designationRevision(state),
    designationRevision({ ...state, songAssignments: [{ ...state.songAssignments[0], userId: 'member-b' }] }),
  );
});

function member(id, firstName, lastName, musicalCode, instruments) {
  return { id, firstName, lastName, musicalCode, instruments, role: 'musician', status: 'active' };
}
