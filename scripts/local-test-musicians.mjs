import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

/**
 * INTEGRANTES REALES Y CAPACIDADES MUSICALES DE HIMNODIA IBGI
 * (Datos exclusivos de desarrollo local en SQLite Miniflare)
 */
export const LOCAL_MUSICAL_MEMBERS = [
  { id: 'user_1787443964069', firstName: 'Pablo', lastName: 'Herrera', musicalCode: 'PH', instruments: 'vocals,acoustic_guitar,drums', isExistingAdmin: true },
  { id: 'local_member_02_dn', firstName: 'David', lastName: 'Navarro', musicalCode: 'DN', instruments: 'vocals,piano,drums' },
  { id: 'local_member_03_es', firstName: 'Elizabeth', lastName: 'Sepúlveda', musicalCode: 'ES', instruments: 'vocals' },
  { id: 'local_member_04_js', firstName: 'Jairo', lastName: 'Sepúlveda', musicalCode: 'JS', instruments: 'vocals,drums' },
  { id: 'local_member_05_hs', firstName: 'Haydée', lastName: 'Sepúlveda', musicalCode: 'HS', instruments: 'vocals' },
  { id: 'local_member_06_yt', firstName: 'Yohanna', lastName: 'Tranamil', musicalCode: 'YT', instruments: 'vocals' },
  { id: 'local_member_07_cg', firstName: 'Consuelo', lastName: 'González', musicalCode: 'CG', instruments: 'vocals' },
  { id: 'local_member_08_fr', firstName: 'Freddy', lastName: 'Ríos', musicalCode: 'FR', instruments: 'bass' },
  { id: 'local_member_09_jr', firstName: 'John', lastName: 'Rivera', musicalCode: 'JR', instruments: 'electric_guitar,acoustic_guitar,piano,bass,drums' },
  { id: 'local_member_10_bc', firstName: 'Bastián', lastName: 'Campos', musicalCode: 'BC', instruments: 'bass,acoustic_guitar,electric_guitar,generic_guitar' },
  { id: 'local_member_11_cc', firstName: 'Cristian', lastName: 'Campos', musicalCode: 'CC', instruments: 'acoustic_guitar,electric_guitar,generic_guitar' },
  { id: 'local_member_12_jm', firstName: 'José', lastName: 'Méndez', musicalCode: 'JM', instruments: 'acoustic_guitar,electric_guitar,piano,generic_guitar' },
  { id: 'local_member_13_cm', firstName: 'Catalina', lastName: 'Meriño', musicalCode: 'CM', instruments: 'generic_guitar' },
  { id: 'local_member_14_cac', firstName: 'Catalina', lastName: 'Cabello', musicalCode: 'CaC', instruments: 'mandolin' },
  { id: 'local_member_15_ga', firstName: 'Génesis', lastName: 'Alvarado', musicalCode: 'GA', instruments: 'generic_guitar' },
  { id: 'local_member_16_mm', firstName: 'Maite', lastName: 'Muñoz', musicalCode: 'MM', instruments: 'mandolin' },
  { id: 'local_member_17_vh', firstName: 'Valeria', lastName: 'Herrera', musicalCode: 'VH', instruments: 'generic_guitar' },
  { id: 'local_member_18_tv', firstName: 'Trinidad', lastName: 'Vázquez', musicalCode: 'TV', instruments: 'mandolin' },
  { id: 'local_member_19_co', firstName: 'Carolina', lastName: 'Olguín', musicalCode: 'CO', instruments: 'mandolin' },
  { id: 'local_member_20_cr', firstName: 'Cindy', lastName: 'Ruz', musicalCode: 'CR', instruments: 'mandolin' },
  { id: 'local_member_21_db', firstName: 'Daniel', lastName: 'Bianco', musicalCode: 'DB', instruments: 'saxophone' },
  { id: 'local_member_22_vv', firstName: 'Víctor', lastName: 'Vázquez', musicalCode: 'VV', instruments: 'generic_guitar' },
  { id: 'local_member_23_dr', firstName: 'David', lastName: 'Rivera', musicalCode: 'DR', instruments: 'trombone' },
  { id: 'local_member_24_fer', firstName: 'Fernanda', lastName: 'Ramírez', musicalCode: 'FeR', instruments: 'mandolin' },
  { id: 'local_member_25_ia', firstName: 'Ingrid', lastName: 'Antinao', musicalCode: 'IA', instruments: 'mandolin' },
  { id: 'local_member_26_ja', firstName: 'Joanna', lastName: 'Alarcón', musicalCode: 'JA', instruments: 'mandolin' },
  { id: 'local_member_27_cca', firstName: 'Carlos', lastName: 'Caamaño', musicalCode: 'CCa', instruments: 'drums' },
];

function getLocalSqlitePath() {
  const d1Dir = path.join(process.cwd(), '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');
  if (!fs.existsSync(d1Dir)) {
    throw new Error('No se encontró el directorio local de Cloudflare D1 en .wrangler/state/...');
  }
  const file = fs.readdirSync(d1Dir).find(f => f.endsWith('.sqlite') && !f.startsWith('metadata') && !f.includes('backup'));
  if (!file) {
    throw new Error('No se encontró el archivo SQLite de D1 local.');
  }
  return path.join(d1Dir, file);
}

const action = process.argv[2] || 'seed';
const dbPath = getLocalSqlitePath();
const db = new DatabaseSync(dbPath);

console.log('----------------------------------------------------');
console.log('SCRIPT DE INTEGRANTES LOCALES — DESARROLLO (D1 LOCAL)');
console.log('----------------------------------------------------');

if (action === 'clean') {
  // 1. Limpiar asignaciones que referencien usuarios de prueba o miembros locales
  db.prepare("DELETE FROM event_assignments WHERE user_id LIKE 'test_user_%' OR user_id LIKE 'local_member_%'").run();
  db.prepare("DELETE FROM event_song_assignments WHERE user_id LIKE 'test_user_%' OR user_id LIKE 'local_member_%'").run();

  // 2. Eliminar exclusivamente usuarios ficticios y locales creados por el script
  const deletedOld = db.prepare("DELETE FROM users WHERE id LIKE 'test_user_%'").run();
  const deletedLocal = db.prepare("DELETE FROM users WHERE id LIKE 'local_member_%'").run();

  // 3. Restaurar musical_code/instruments en Pablo Herrera si fuera necesario
  db.prepare("UPDATE users SET musical_code = NULL, instruments = NULL WHERE id NOT LIKE 'local_member_%' AND role = 'admin'").run();

  console.log(`[LIMPIEZA] Eliminados registros ficticios anteriores (${deletedOld.changes}) y locales (${deletedLocal.changes}).`);
  console.log(`[LIMPIEZA] Administrador Pablo Herrera y usuarios preexistentes preservados intactos.`);
} else {
  // 1. Limpiar primero los 8 músicos ficticios anteriores (test_user_%) si quedaran
  db.prepare("DELETE FROM event_assignments WHERE user_id LIKE 'test_user_%'").run();
  db.prepare("DELETE FROM event_song_assignments WHERE user_id LIKE 'test_user_%'").run();
  const delFictitious = db.prepare("DELETE FROM users WHERE id LIKE 'test_user_%'").run();
  if (delFictitious.changes > 0) {
    console.log(`[LIMPIEZA] Eliminados ${delFictitious.changes} músicos ficticios anteriores.`);
  }

  // 2. Reutilizar y actualizar capacidades de Pablo Herrera
  const pabloConfig = LOCAL_MUSICAL_MEMBERS.find(m => m.isExistingAdmin);
  const adminUser = db.prepare("SELECT id, email, first_name, last_name, role FROM users WHERE first_name = 'Pablo' AND last_name = 'Herrera'").get();
  if (adminUser && pabloConfig) {
    db.prepare("UPDATE users SET musical_code = ?, instruments = ? WHERE id = ?").run(pabloConfig.musicalCode, pabloConfig.instruments, adminUser.id);
    console.log(`[ADMIN] Administrador existente actualizado: ${adminUser.first_name} ${adminUser.last_name} (ID: ${adminUser.id}, Rol: ${adminUser.role}, Código: ${pabloConfig.musicalCode}, Capacidades: ${pabloConfig.instruments})`);
  }

  // 3. Insertar o actualizar los 26 integrantes locales
  const now = Math.floor(Date.now() / 1000);
  const insertStmt = db.prepare(`
    INSERT INTO users (id, email, first_name, last_name, musical_code, instruments, role, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'musician', 'active', ?)
    ON CONFLICT(id) DO UPDATE SET
      first_name = excluded.first_name,
      last_name = excluded.last_name,
      musical_code = excluded.musical_code,
      instruments = excluded.instruments,
      status = 'active',
      role = 'musician'
  `);

  let insertedCount = 0;
  for (const m of LOCAL_MUSICAL_MEMBERS) {
    if (m.isExistingAdmin) continue;
    const localDevEmail = `${m.id}@ibgi.local`;
    insertStmt.run(m.id, localDevEmail, m.firstName, m.lastName, m.musicalCode, m.instruments, now);
    insertedCount++;
  }

  console.log(`[SEED LOCAL] Total integrantes actualizados: ${LOCAL_MUSICAL_MEMBERS.length} (1 admin reutilizado + ${insertedCount} integrantes locales con capacidades cargadas).`);
}
