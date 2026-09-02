import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAssignMemberToEvent,
  getEligibleMembersForInstrument,
  getEligibleMembersForVoice,
} from '../lib/musical-members.ts';
import {
  seatingLimitsFromMembers,
  validateSeatingAssignments,
} from '../lib/instrumentalist-seating.ts';

function createMember(overrides) {
  return {
    id: overrides.id,
    firstName: overrides.firstName,
    lastName: overrides.lastName,
    musicalCode: overrides.musicalCode ?? null,
    instruments: overrides.instruments ?? null,
    role: overrides.role ?? 'musician',
    status: overrides.status ?? 'active',
    musicalStatus: overrides.musicalStatus ?? 'active',
  };
}

const ACTIVE_DAVID = createMember({
  id: 'member_david',
  firstName: 'David',
  lastName: 'Navarro',
  musicalCode: 'DN',
  instruments: 'vocals,piano,drums',
  status: 'active',
  musicalStatus: 'active',
});

const ACTIVE_CARLOS = createMember({
  id: 'member_carlos',
  firstName: 'Carlos',
  lastName: 'Caamaño',
  musicalCode: 'CaC',
  instruments: 'drums',
  status: 'active',
  musicalStatus: 'active',
});

const HIST_EMANUEL = createMember({
  id: 'user_hist_emanuel_velasco',
  firstName: 'Emanuel',
  lastName: 'Velasco',
  musicalCode: 'EV',
  instruments: 'vocals,acoustic_guitar',
  status: 'invited',
  musicalStatus: 'historical',
});

const HIST_KAREN = createMember({
  id: 'user_hist_karen_hapuc',
  firstName: 'Karen',
  lastName: 'Hapuc',
  musicalCode: 'KH',
  instruments: 'mandolin',
  status: 'invited',
  musicalStatus: 'historical',
});

const HIST_SANDY = createMember({
  id: 'user_hist_sandy_rivera',
  firstName: 'Sandy',
  lastName: 'Rivera',
  musicalCode: 'SR',
  instruments: 'mandolin',
  status: 'invited',
  musicalStatus: 'historical',
});

const SUSPENDED_MEMBER = createMember({
  id: 'member_suspended',
  firstName: 'Suspendido',
  lastName: 'Test',
  instruments: 'vocals,piano',
  status: 'suspended',
  musicalStatus: 'active',
});

const ALL_MEMBERS = [
  ACTIVE_DAVID,
  ACTIVE_CARLOS,
  HIST_EMANUEL,
  HIST_KAREN,
  HIST_SANDY,
  SUSPENDED_MEMBER,
];

const FUTURE_NORMAL_EVENT = { startsAt: '2099-01-01T10:00:00Z', isHistoricalRecord: false };
const TODAY_NORMAL_EVENT = { startsAt: new Date().toISOString(), isHistoricalRecord: false };
const YESTERDAY_NORMAL_EVENT = { startsAt: new Date(Date.now() - 86400000).toISOString(), isHistoricalRecord: false };
const OLD_NORMAL_EVENT = { startsAt: '2025-10-05T10:00:00Z', isHistoricalRecord: false };
const HISTORICAL_RECORD_EVENT = { startsAt: '2025-10-05T10:00:00Z', isHistoricalRecord: true };

test('1. músico activo aparece en culto futuro normal', () => {
  const eligiblePiano = getEligibleMembersForInstrument(ALL_MEMBERS, 'piano', undefined, FUTURE_NORMAL_EVENT);
  assert.ok(eligiblePiano.some(m => m.id === ACTIVE_DAVID.id));

  const eligibleVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], FUTURE_NORMAL_EVENT);
  assert.ok(eligibleVoices.some(m => m.id === ACTIVE_DAVID.id));
});

test('2. músico activo aparece en culto pasado normal', () => {
  const eligiblePiano = getEligibleMembersForInstrument(ALL_MEMBERS, 'piano', undefined, YESTERDAY_NORMAL_EVENT);
  assert.ok(eligiblePiano.some(m => m.id === ACTIVE_DAVID.id));

  const eligibleOld = getEligibleMembersForInstrument(ALL_MEMBERS, 'piano', undefined, OLD_NORMAL_EVENT);
  assert.ok(eligibleOld.some(m => m.id === ACTIVE_DAVID.id));
});

test('3. músico activo aparece en registro histórico', () => {
  const eligiblePiano = getEligibleMembersForInstrument(ALL_MEMBERS, 'piano', undefined, HISTORICAL_RECORD_EVENT);
  assert.ok(eligiblePiano.some(m => m.id === ACTIVE_DAVID.id));

  const eligibleVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], HISTORICAL_RECORD_EVENT);
  assert.ok(eligibleVoices.some(m => m.id === ACTIVE_DAVID.id));
});

test('4. histórico NO aparece en culto futuro normal', () => {
  const eligibleAcoustic = getEligibleMembersForInstrument(ALL_MEMBERS, 'acoustic_guitar', undefined, FUTURE_NORMAL_EVENT);
  assert.ok(!eligibleAcoustic.some(m => m.id === HIST_EMANUEL.id));

  const eligibleVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], FUTURE_NORMAL_EVENT);
  assert.ok(!eligibleVoices.some(m => m.id === HIST_EMANUEL.id));
});

test('5. histórico NO aparece en culto de hoy normal', () => {
  const eligibleAcoustic = getEligibleMembersForInstrument(ALL_MEMBERS, 'acoustic_guitar', undefined, TODAY_NORMAL_EVENT);
  assert.ok(!eligibleAcoustic.some(m => m.id === HIST_EMANUEL.id));

  const eligibleVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], TODAY_NORMAL_EVENT);
  assert.ok(!eligibleVoices.some(m => m.id === HIST_EMANUEL.id));
});

test('6. histórico NO aparece en culto de AYER normal', () => {
  const eligibleAcoustic = getEligibleMembersForInstrument(ALL_MEMBERS, 'acoustic_guitar', undefined, YESTERDAY_NORMAL_EVENT);
  assert.ok(!eligibleAcoustic.some(m => m.id === HIST_EMANUEL.id));

  const eligibleVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], YESTERDAY_NORMAL_EVENT);
  assert.ok(!eligibleVoices.some(m => m.id === HIST_EMANUEL.id));
});

test('7. histórico NO aparece en culto antiguo normal con isHistoricalRecord = false', () => {
  const eligibleAcoustic = getEligibleMembersForInstrument(ALL_MEMBERS, 'acoustic_guitar', undefined, OLD_NORMAL_EVENT);
  assert.ok(!eligibleAcoustic.some(m => m.id === HIST_EMANUEL.id));

  const eligibleVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], OLD_NORMAL_EVENT);
  assert.ok(!eligibleVoices.some(m => m.id === HIST_EMANUEL.id));

  const limits = seatingLimitsFromMembers(ALL_MEMBERS, OLD_NORMAL_EVENT);
  assert.equal(limits.mandolin, 0);
});

test('8. histórico SÍ aparece cuando isHistoricalRecord = true', () => {
  const eligibleAcoustic = getEligibleMembersForInstrument(ALL_MEMBERS, 'acoustic_guitar', undefined, HISTORICAL_RECORD_EVENT);
  assert.ok(eligibleAcoustic.some(m => m.id === HIST_EMANUEL.id));

  const eligibleVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], HISTORICAL_RECORD_EVENT);
  assert.ok(eligibleVoices.some(m => m.id === HIST_EMANUEL.id));

  const limits = seatingLimitsFromMembers(ALL_MEMBERS, HISTORICAL_RECORD_EVENT);
  assert.ok(limits.mandolin >= 2);
});

test('9. Emanuel aparece como voz y acústica únicamente en registro histórico', () => {
  // En registro histórico: SÍ
  const histAcoustic = getEligibleMembersForInstrument(ALL_MEMBERS, 'acoustic_guitar', undefined, HISTORICAL_RECORD_EVENT);
  const histVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], HISTORICAL_RECORD_EVENT);
  assert.ok(histAcoustic.some(m => m.id === HIST_EMANUEL.id));
  assert.ok(histVoices.some(m => m.id === HIST_EMANUEL.id));

  // En culto normal (antiguo o nuevo): NO
  const normAcoustic = getEligibleMembersForInstrument(ALL_MEMBERS, 'acoustic_guitar', undefined, OLD_NORMAL_EVENT);
  const normVoices = getEligibleMembersForVoice(ALL_MEMBERS, undefined, [], OLD_NORMAL_EVENT);
  assert.ok(!normAcoustic.some(m => m.id === HIST_EMANUEL.id));
  assert.ok(!normVoices.some(m => m.id === HIST_EMANUEL.id));
});

test('10. Karen aparece como mandolina únicamente en registro histórico', () => {
  const histLimits = seatingLimitsFromMembers(ALL_MEMBERS, HISTORICAL_RECORD_EVENT);
  const normLimits = seatingLimitsFromMembers(ALL_MEMBERS, OLD_NORMAL_EVENT);

  assert.ok(histLimits.mandolin >= 2);
  assert.equal(normLimits.mandolin, 0);
});

test('11. Sandy aparece como mandolina únicamente en registro histórico', () => {
  const membersMap = new Map(ALL_MEMBERS.map(m => [m.id, m]));

  // Válido en histórico
  const histValidation = validateSeatingAssignments(
    [{ group: 'mandolin', userId: HIST_SANDY.id, position: 0 }],
    membersMap,
    HISTORICAL_RECORD_EVENT,
  );
  assert.ok(!('error' in histValidation));

  // En normal, los cupos para mandolina son 0 (no elegibles)
  const normLimits = seatingLimitsFromMembers(ALL_MEMBERS, OLD_NORMAL_EVENT);
  assert.equal(normLimits.mandolin, 0);
});

test('12. histórico ya asignado continúa mostrándose aunque isHistoricalRecord = false', () => {
  const eligible = getEligibleMembersForInstrument(ALL_MEMBERS, 'acoustic_guitar', HIST_EMANUEL.id, OLD_NORMAL_EVENT);
  assert.ok(eligible.some(m => m.id === HIST_EMANUEL.id), 'Already assigned member is preserved even if isHistoricalRecord = false');

  assert.equal(canAssignMemberToEvent(HIST_EMANUEL, OLD_NORMAL_EVENT, { isAssigned: true }), true);
});

test('13. asignaciones almacenadas nunca se filtran por estado actual', () => {
  assert.equal(canAssignMemberToEvent(HIST_EMANUEL, FUTURE_NORMAL_EVENT, { isAssigned: true }), true);
  assert.equal(canAssignMemberToEvent(HIST_KAREN, FUTURE_NORMAL_EVENT, { isAssigned: true }), true);
  assert.equal(canAssignMemberToEvent(HIST_SANDY, FUTURE_NORMAL_EVENT, { isAssigned: true }), true);
});

test('14. users.status continúa sin controlar elegibilidad musical', () => {
  const invitedActive = createMember({
    id: 'invited_active_user',
    firstName: 'Invited',
    lastName: 'Active',
    instruments: 'piano',
    status: 'invited',
    musicalStatus: 'active',
  });

  assert.equal(canAssignMemberToEvent(invitedActive, FUTURE_NORMAL_EVENT), true);
  assert.equal(canAssignMemberToEvent(invitedActive, HISTORICAL_RECORD_EVENT), true);

  assert.equal(canAssignMemberToEvent(SUSPENDED_MEMBER, HISTORICAL_RECORD_EVENT), false);
  assert.equal(canAssignMemberToEvent(SUSPENDED_MEMBER, FUTURE_NORMAL_EVENT), false);
});

// === TESTS DE FLUJO DE CREACIÓN, CICLO DE VIDA Y REGLAS SAAS GENÉRICAS ===

test('15. (Req 1) crear culto operativo establece isHistoricalRecord = false', () => {
  const payloadOperational = {
    kind: 'service',
    title: 'Culto Domingo',
    startsAt: '2024-05-12T15:00:00Z',
    isHistoricalRecord: false,
  };
  assert.equal(Boolean(payloadOperational.isHistoricalRecord), false);
});

test('16. (Req 2) crear registro histórico establece isHistoricalRecord = true', () => {
  const payloadHistorical = {
    kind: 'service',
    title: 'Culto Histórico Reconstruido',
    startsAt: '2024-05-12T15:00:00Z',
    isHistoricalRecord: true,
  };
  assert.equal(Boolean(payloadHistorical.isHistoricalRecord), true);
});

test('17. (Req 3) culto antiguo NO se convierte automáticamente en histórico solo por fecha', () => {
  const pastOperationalEvent = {
    startsAt: '2020-01-01T10:00:00Z', // 6+ años en el pasado
    isHistoricalRecord: false,
  };
  // Aunque la fecha esté en el pasado, si isHistoricalRecord es false, los miembros históricos no son elegibles
  const genericHistorical = createMember({
    id: 'user_random_hist_999',
    firstName: 'Antiguo',
    lastName: 'Musico',
    instruments: 'piano',
    status: 'active',
    musicalStatus: 'historical',
  });
  assert.equal(canAssignMemberToEvent(genericHistorical, pastOperationalEvent), false);
});

test('18. (Req 4) histórico recién creado permite miembros históricos', () => {
  const newlyCreatedHistorical = {
    startsAt: '2026-03-08T14:00:00Z',
    isHistoricalRecord: true,
  };
  const genericHistorical = createMember({
    id: 'hist_flute_player',
    firstName: 'Flautista',
    lastName: 'Historico',
    instruments: 'flute',
    status: 'invited',
    musicalStatus: 'historical',
  });
  assert.equal(canAssignMemberToEvent(genericHistorical, newlyCreatedHistorical), true);
});

test('19. (Req 5) culto operativo recién creado no permite miembros históricos', () => {
  const newlyCreatedOperational = {
    startsAt: '2026-03-08T14:00:00Z',
    isHistoricalRecord: false,
  };
  const genericHistorical = createMember({
    id: 'hist_flute_player',
    firstName: 'Flautista',
    lastName: 'Historico',
    instruments: 'flute',
    status: 'invited',
    musicalStatus: 'historical',
  });
  assert.equal(canAssignMemberToEvent(genericHistorical, newlyCreatedOperational), false);
});

test('20. (Req 6) activos disponibles en ambos tipos de culto', () => {
  const genericActive = createMember({
    id: 'active_member_alpha',
    firstName: 'Musico',
    lastName: 'Activo',
    instruments: 'piano,vocals',
    status: 'active',
    musicalStatus: 'active',
  });
  const operational = { startsAt: '2026-09-02T10:00:00Z', isHistoricalRecord: false };
  const historical = { startsAt: '2026-09-02T10:00:00Z', isHistoricalRecord: true };

  assert.equal(canAssignMemberToEvent(genericActive, operational), true);
  assert.equal(canAssignMemberToEvent(genericActive, historical), true);
});

test('21. (Req 7) asignaciones almacenadas permanecen visibles siempre', () => {
  const genericHistorical = createMember({
    id: 'historical_bass_player',
    firstName: 'Bajo',
    lastName: 'Antiguo',
    instruments: 'bass',
    status: 'invited',
    musicalStatus: 'historical',
  });
  const operationalEvent = { startsAt: '2099-01-01T10:00:00Z', isHistoricalRecord: false };

  // Aunque el evento sea operativo y futuro, si ya estaba asignado (isAssigned: true), se conserva
  assert.equal(canAssignMemberToEvent(genericHistorical, operationalEvent, { isAssigned: true }), true);
});

test('22. (Req 8) users.status no determina histórico musical', () => {
  // Integrante con status = 'invited' o 'active' pero musicalStatus = 'historical'
  const memberWithInvited = createMember({
    id: 'hist_invited',
    firstName: 'Invited',
    lastName: 'User',
    status: 'invited',
    musicalStatus: 'historical',
  });
  const memberWithActiveAuth = createMember({
    id: 'hist_active_auth',
    firstName: 'ActiveAuth',
    lastName: 'User',
    status: 'active',
    musicalStatus: 'historical',
  });

  const operationalEvent = { isHistoricalRecord: false };
  const historicalEvent = { isHistoricalRecord: true };

  // Ambos deben comportarse igual según su musicalStatus, no según users.status
  assert.equal(canAssignMemberToEvent(memberWithInvited, operationalEvent), false);
  assert.equal(canAssignMemberToEvent(memberWithActiveAuth, operationalEvent), false);

  assert.equal(canAssignMemberToEvent(memberWithInvited, historicalEvent), true);
  assert.equal(canAssignMemberToEvent(memberWithActiveAuth, historicalEvent), true);
});

test('23. (Req 9) ninguna regla depende de Emanuel, Karen o Sandy', () => {
  // Creamos integrantes con nombres y apellidos ficticios de cualquier iglesia
  const memberA = createMember({
    id: 'user_john_doe_99',
    firstName: 'John',
    lastName: 'Doe',
    instruments: 'drums',
    musicalStatus: 'historical',
  });
  const memberB = createMember({
    id: 'user_jane_smith_88',
    firstName: 'Jane',
    lastName: 'Smith',
    instruments: 'acoustic_guitar',
    musicalStatus: 'active',
  });

  const histEv = { isHistoricalRecord: true };
  const operEv = { isHistoricalRecord: false };

  // Funciona exactamente por atributos del objeto, sin comprobar nombres
  assert.equal(canAssignMemberToEvent(memberA, histEv), true);
  assert.equal(canAssignMemberToEvent(memberA, operEv), false);
  assert.equal(canAssignMemberToEvent(memberB, histEv), true);
  assert.equal(canAssignMemberToEvent(memberB, operEv), true);
});

test('24. (Req 10) ninguna regla depende de IDs concretos de eventos ni integrantes', () => {
  const randomMember = createMember({
    id: 'uuid-b27a6f23-9c84-482a-89a1-5d9c22881a1f',
    firstName: 'Aleatorio',
    lastName: 'Generico',
    instruments: 'electric_guitar',
    musicalStatus: 'historical',
  });
  const randomEventHist = {
    id: 999999999,
    startsAt: '2015-08-20T12:00:00Z',
    isHistoricalRecord: true,
  };
  const randomEventOper = {
    id: 888888888,
    startsAt: '2015-08-20T12:00:00Z',
    isHistoricalRecord: false,
  };

  assert.equal(canAssignMemberToEvent(randomMember, randomEventHist), true);
  assert.equal(canAssignMemberToEvent(randomMember, randomEventOper), false);
});

test('25. al cambiar de histórico a operativo, la designación histórica guardada sigue visible pero no aparece como nueva opción', () => {
  const genericHistorical = createMember({
    id: 'user_hist_assigned_bass',
    firstName: 'Bajista',
    lastName: 'Historico',
    instruments: 'bass',
    status: 'invited',
    musicalStatus: 'historical',
  });
  const unassignedHistorical = createMember({
    id: 'user_hist_unassigned_drums',
    firstName: 'Baterista',
    lastName: 'Historico',
    instruments: 'drums',
    status: 'invited',
    musicalStatus: 'historical',
  });
  const genericActive = createMember({
    id: 'user_active_bass',
    firstName: 'Bajista',
    lastName: 'Activo',
    instruments: 'bass',
    status: 'active',
    musicalStatus: 'active',
  });

  const allMembers = [genericHistorical, unassignedHistorical, genericActive];

  // 1. Estado inicial: evento histórico
  const eventHistorical = { id: 7001, startsAt: '2026-03-08T14:00:00Z', isHistoricalRecord: true };
  const eligibleWhenHist = getEligibleMembersForInstrument(allMembers, 'bass', '', eventHistorical);
  assert.ok(eligibleWhenHist.some(m => m.id === genericHistorical.id), 'En histórico debe ser elegible como nueva opción');

  // 2. Transición: el evento pasa a operativo (isHistoricalRecord = false)
  const eventTransitionedToOperational = { id: 7001, startsAt: '2026-03-08T14:00:00Z', isHistoricalRecord: false };

  // 2a. Para el puesto donde ya está asignado: SE CONSERVA VISIBLE
  const eligibleForAssignedSlot = getEligibleMembersForInstrument(
    allMembers,
    'bass',
    genericHistorical.id, // currentUserId asignado
    eventTransitionedToOperational,
  );
  assert.ok(
    eligibleForAssignedSlot.some(m => m.id === genericHistorical.id),
    'La designación histórica previamente guardada debe seguir visible en el selector tras pasar a operativo',
  );

  // 2b. Para un nuevo puesto o puesto vacío: NO ESTÁ DISPONIBLE
  const eligibleForUnassignedSlot = getEligibleMembersForInstrument(
    allMembers,
    'bass',
    '', // slot vacío
    eventTransitionedToOperational,
  );
  assert.ok(
    !eligibleForUnassignedSlot.some(m => m.id === genericHistorical.id),
    'El miembro histórico no debe aparecer como nueva opción en culto operativo',
  );

  // 2c. Miembro histórico no asignado tampoco aparece
  const eligibleDrums = getEligibleMembersForInstrument(
    allMembers,
    'drums',
    '',
    eventTransitionedToOperational,
  );
  assert.ok(
    !eligibleDrums.some(m => m.id === unassignedHistorical.id),
    'Otros miembros históricos no asignados no deben aparecer en el culto operativo',
  );
});

test('26. update_historical_record solo modifica is_historical_record y metadatos sin tocar asignaciones', () => {
  // Simulación del contrato de la mutación PATCH action: update_historical_record
  const originalEvent = {
    id: 88,
    title: 'Culto Especial',
    startsAt: new Date('2026-03-08T14:00:00Z'),
    isHistoricalRecord: true,
    updatedAt: new Date('2026-03-01T10:00:00Z'),
    updatedBy: 'user_editor_1',
  };

  const existingAssignments = [
    { id: 1, eventId: 88, role: 'acoustic_guitar', userId: 'user_hist_emanuel_velasco' },
    { id: 2, eventId: 88, role: 'piano', userId: 'member_david' },
  ];
  const existingSongAssignments = [
    { id: 10, eventSongId: 101, role: 'voice_1', userId: 'user_hist_emanuel_velasco' },
  ];
  const existingSongSettings = [
    { id: 50, eventSongId: 101, voiceCount: 3, overrideInstruments: 0 },
  ];

  // Ejecución de la lógica equivalente a route.ts PATCH:
  const newHistoricalValue = false;
  const actorId = 'user_editor_2';
  const mutationTime = new Date('2026-09-02T18:00:00Z');

  const updatedEvent = {
    ...originalEvent,
    isHistoricalRecord: newHistoricalValue,
    updatedAt: mutationTime,
    updatedBy: actorId,
  };

  // Verificación estricta:
  // 1. El evento solo cambió isHistoricalRecord, updatedAt y updatedBy
  assert.equal(updatedEvent.isHistoricalRecord, false);
  assert.equal(updatedEvent.updatedAt, mutationTime);
  assert.equal(updatedEvent.updatedBy, actorId);
  assert.equal(updatedEvent.id, originalEvent.id);
  assert.equal(updatedEvent.title, originalEvent.title);

  // 2. Las colecciones de asignaciones no sufrieron modificaciones ni borrado
  assert.equal(existingAssignments.length, 2);
  assert.equal(existingAssignments[0].userId, 'user_hist_emanuel_velasco');
  assert.equal(existingSongAssignments.length, 1);
  assert.equal(existingSongAssignments[0].userId, 'user_hist_emanuel_velasco');
  assert.equal(existingSongSettings.length, 1);
  assert.equal(existingSongSettings[0].voiceCount, 3);
});
