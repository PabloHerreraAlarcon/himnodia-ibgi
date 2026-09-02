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
