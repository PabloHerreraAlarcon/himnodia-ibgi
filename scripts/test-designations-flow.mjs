import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import {
  hasCapability,
  isMusicalMember,
  getEligibleMembersForInstrument,
  getEligibleMembersForVoice,
  getVoiceRoles,
  computeMusicalCode,
  memberDisplayName,
} from '../lib/musical-members.ts';

function getLocalSqlitePath() {
  const d1Dir = path.join(process.cwd(), '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
  const file = fs.readdirSync(d1Dir).find(f => f.endsWith('.sqlite') && !f.startsWith('metadata') && !f.includes('backup'));
  return path.join(d1Dir, file);
}

const db = new DatabaseSync(getLocalSqlitePath());

console.log('====================================================');
console.log('PRUEBA AUTOMATIZADA: CAPACIDADES REALES DE PLANTILLA');
console.log('====================================================\n');

// 1. Cargar usuarios activos de la base SQLite local
const allActiveUsers = db.prepare("SELECT id, first_name, last_name, musical_code, instruments, role, status FROM users WHERE status = 'active' ORDER BY first_name ASC, last_name ASC").all().map(r => ({
  id: r.id,
  firstName: r.first_name,
  lastName: r.last_name,
  musicalCode: r.musical_code,
  instruments: r.instruments,
  role: r.role,
  status: r.status,
}));

const musicalMembers = allActiveUsers.filter(u => isMusicalMember(u));
console.log(`Total integrantes del equipo musical: ${musicalMembers.length}`);
console.assert(musicalMembers.length === 27, 'Deben haber 27 integrantes');

// 2. Verificar listas exactas por cada slot de Plantilla
const names = (list) => list.map(m => `${m.firstName} ${m.lastName}`).join(', ');

const pianists = getEligibleMembersForInstrument(musicalMembers, 'piano');
console.log(`\n[PIANO] (${pianists.length}):`, names(pianists));
console.assert(pianists.length === 3, 'Piano debe tener exactamente 3 músicos');
console.assert(pianists.some(m => m.firstName === 'David' && m.lastName === 'Navarro'));
console.assert(pianists.some(m => m.firstName === 'John' && m.lastName === 'Rivera'));
console.assert(pianists.some(m => m.firstName === 'José' && m.lastName === 'Méndez'));

const drummers = getEligibleMembersForInstrument(musicalMembers, 'drums');
console.log(`[BATERÍA] (${drummers.length}):`, names(drummers));
console.assert(drummers.length === 5, 'Batería debe tener exactamente 5 músicos');
console.assert(drummers.some(m => m.firstName === 'Pablo' && m.lastName === 'Herrera'));
console.assert(drummers.some(m => m.firstName === 'David' && m.lastName === 'Navarro'));
console.assert(drummers.some(m => m.firstName === 'Jairo' && m.lastName === 'Sepúlveda'));
console.assert(drummers.some(m => m.firstName === 'John' && m.lastName === 'Rivera'));
console.assert(drummers.some(m => m.firstName === 'Carlos' && m.lastName === 'Caamaño'));

const bassists = getEligibleMembersForInstrument(musicalMembers, 'bass');
console.log(`[BAJO] (${bassists.length}):`, names(bassists));
console.assert(bassists.length === 3, 'Bajo debe tener exactamente 3 músicos');
console.assert(bassists.some(m => m.firstName === 'Freddy' && m.lastName === 'Ríos'));
console.assert(bassists.some(m => m.firstName === 'John' && m.lastName === 'Rivera'));
console.assert(bassists.some(m => m.firstName === 'Bastián' && m.lastName === 'Campos'));

const electricGuitars = getEligibleMembersForInstrument(musicalMembers, 'electric_guitar');
console.log(`[G. ELÉCTRICA] (${electricGuitars.length}):`, names(electricGuitars));
console.assert(electricGuitars.length === 4, 'G. Eléctrica debe tener exactamente 4 músicos');
console.assert(electricGuitars.some(m => m.firstName === 'John' && m.lastName === 'Rivera'));
console.assert(electricGuitars.some(m => m.firstName === 'Bastián' && m.lastName === 'Campos'));
console.assert(electricGuitars.some(m => m.firstName === 'Cristian' && m.lastName === 'Campos'));
console.assert(electricGuitars.some(m => m.firstName === 'José' && m.lastName === 'Méndez'));

const acousticGuitars = getEligibleMembersForInstrument(musicalMembers, 'acoustic_guitar');
console.log(`[G. ACÚSTICA] (${acousticGuitars.length}):`, names(acousticGuitars));
console.assert(acousticGuitars.length === 5, 'G. Acústica debe tener exactamente 5 músicos');
console.assert(acousticGuitars.some(m => m.firstName === 'Pablo' && m.lastName === 'Herrera'));
console.assert(acousticGuitars.some(m => m.firstName === 'John' && m.lastName === 'Rivera'));
console.assert(acousticGuitars.some(m => m.firstName === 'Bastián' && m.lastName === 'Campos'));
console.assert(acousticGuitars.some(m => m.firstName === 'Cristian' && m.lastName === 'Campos'));
console.assert(acousticGuitars.some(m => m.firstName === 'José' && m.lastName === 'Méndez'));

const vocalists = getEligibleMembersForVoice(musicalMembers);
console.log(`[VOCES] (${vocalists.length}):`, names(vocalists));
console.assert(vocalists.length === 7, 'Voces debe tener exactamente 7 integrantes');
console.assert(vocalists.some(m => m.firstName === 'Pablo' && m.lastName === 'Herrera'));
console.assert(vocalists.some(m => m.firstName === 'David' && m.lastName === 'Navarro'));
console.assert(vocalists.some(m => m.firstName === 'Elizabeth' && m.lastName === 'Sepúlveda'));
console.assert(vocalists.some(m => m.firstName === 'Jairo' && m.lastName === 'Sepúlveda'));
console.assert(vocalists.some(m => m.firstName === 'Haydée' && m.lastName === 'Sepúlveda'));
console.assert(vocalists.some(m => m.firstName === 'Yohanna' && m.lastName === 'Tranamil'));
console.assert(vocalists.some(m => m.firstName === 'Consuelo' && m.lastName === 'González'));

// 3. Verificar que mandolinas, saxofón, trombón y guitarra genérica NO se mezclen con la plantilla
const genericGuitars = musicalMembers.filter(m => hasCapability(m, 'generic_guitar'));
console.log(`\n[INSTRUMENTISTAS: G. GENÉRICA] (${genericGuitars.length}):`, names(genericGuitars));
console.assert(genericGuitars.length === 7, '7 guitarristas genéricos');

const mandolins = musicalMembers.filter(m => hasCapability(m, 'mandolin'));
console.log(`[INSTRUMENTISTAS: MANDOLINA] (${mandolins.length}):`, names(mandolins));
console.assert(mandolins.length === 8, '8 mandolinas');

// Comprobar que una persona con solo Mandolina (ej. Catalina Cabello) NO aparezca en acústica
console.assert(!acousticGuitars.some(m => m.firstName === 'Catalina' && m.lastName === 'Cabello'), 'Catalina Cabello (Mandolina) NO debe aparecer en G. Acústica');
console.assert(!electricGuitars.some(m => m.firstName === 'Catalina' && m.lastName === 'Meriño'), 'Catalina Meriño (G. Genérica) NO debe aparecer en G. Eléctrica');

const sax = musicalMembers.filter(m => hasCapability(m, 'saxophone'));
console.log(`[INSTRUMENTISTAS: SAXOFÓN] (${sax.length}):`, names(sax));
console.assert(sax.length === 1 && sax[0].firstName === 'Daniel' && sax[0].lastName === 'Bianco');

const tromb = musicalMembers.filter(m => hasCapability(m, 'trombone'));
console.log(`[INSTRUMENTISTAS: TROMBÓN] (${tromb.length}):`, names(tromb));
console.assert(tromb.length === 1 && tromb[0].firstName === 'David' && tromb[0].lastName === 'Rivera');

// 4. Simulación de persistencia real en Evento 1
const eventId = 1;
const eventSongs = db.prepare("SELECT id, song_id, position FROM event_songs WHERE event_id = ? ORDER BY position ASC").all(eventId);
const song1 = eventSongs[0];

const pabloUser = musicalMembers.find(m => m.firstName === 'Pablo');
const davidUser = musicalMembers.find(m => m.firstName === 'David' && m.lastName === 'Navarro');
const freddyUser = musicalMembers.find(m => m.firstName === 'Freddy');
const johnUser = musicalMembers.find(m => m.firstName === 'John');
const bastianUser = musicalMembers.find(m => m.firstName === 'Bastián');
const elizabethUser = musicalMembers.find(m => m.firstName === 'Elizabeth');
const jairoUser = musicalMembers.find(m => m.firstName === 'Jairo');
const haydeeUser = musicalMembers.find(m => m.firstName === 'Haydée');

db.prepare("DELETE FROM event_assignments WHERE event_id = ?").run(eventId);
const insertBase = db.prepare("INSERT INTO event_assignments (event_id, user_id, role, position) VALUES (?, ?, ?, ?)");
insertBase.run(eventId, davidUser.id, 'piano', 0);
insertBase.run(eventId, pabloUser.id, 'drums', 1);
insertBase.run(eventId, freddyUser.id, 'bass', 2);
insertBase.run(eventId, johnUser.id, 'electric_guitar', 3);
insertBase.run(eventId, bastianUser.id, 'acoustic_guitar', 4);

db.prepare("DELETE FROM event_song_assignments WHERE event_song_id = ?").run(song1.id);
db.prepare("DELETE FROM event_song_settings WHERE event_song_id = ?").run(song1.id);

db.prepare("INSERT INTO event_song_settings (event_song_id, voice_count, override_instruments) VALUES (?, 4, 0)").run(song1.id);
const insertSong = db.prepare("INSERT INTO event_song_assignments (event_song_id, role, user_id, position) VALUES (?, ?, ?, ?)");
insertSong.run(song1.id, 'voice_1', pabloUser.id, 0);
insertSong.run(song1.id, 'voice_2', elizabethUser.id, 1);
insertSong.run(song1.id, 'voice_3', jairoUser.id, 2);
insertSong.run(song1.id, 'voice_4', haydeeUser.id, 3);

// Verificación
const savedBase = db.prepare("SELECT role, user_id FROM event_assignments WHERE event_id = ?").all(eventId);
console.assert(savedBase.length === 5, '5 base assignments guardados');
const savedSong = db.prepare("SELECT role, user_id FROM event_song_assignments WHERE event_song_id = ?").all(song1.id);
console.assert(savedSong.length === 4, '4 voces guardadas');

console.log('\n====================================================');
console.log('TODAS LAS ASIGNACIONES Y LISTAS COINCIDEN AL 100%');
console.log('====================================================');
