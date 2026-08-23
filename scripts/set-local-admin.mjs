import path from 'node:path';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const emailArg = process.argv[2]?.trim().toLowerCase();

if (!emailArg || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailArg)) {
  console.error('Uso: node scripts/set-local-admin.mjs <correo@ejemplo.com>');
  process.exit(1);
}

const projectRoot = process.cwd();
const d1Dir = path.join(projectRoot, '.wrangler', 'state', 'v3', 'd1', 'miniflare-D1DatabaseObject');

if (!fs.existsSync(d1Dir)) {
  console.error(`Error: Directorio local D1 no encontrado en ${d1Dir}`);
  process.exit(1);
}

// Detectar base de datos SQLite local activa de Miniflare
const files = fs.readdirSync(d1Dir);
const targetFile = files.find(f => f.endsWith('.sqlite') && !f.startsWith('metadata') && !f.includes('backup') && !f.includes('bak'));

if (!targetFile) {
  console.error('Error: No se encontró el archivo de base de datos SQLite local de D1.');
  process.exit(1);
}

const dbPath = path.join(d1Dir, targetFile);
console.log(`[TARGET] Conectando a base de datos D1 local: ${targetFile}`);

const db = new DatabaseSync(dbPath);

// Verificar si el usuario ya existe
const existing = db.prepare('SELECT * FROM users WHERE lower(trim(email)) = lower(trim(?));').get(emailArg);

if (existing) {
  console.log('[INFO] El usuario ya existe en la base de datos local:');
  console.log(JSON.stringify(existing, null, 2));

  if (existing.role === 'admin' && existing.status === 'active') {
    console.log('[OK] El usuario ya cuenta con rol admin y estado active.');
  } else {
    db.prepare("UPDATE users SET role = 'admin', status = 'active' WHERE id = ?;").run(existing.id);
    const updated = db.prepare('SELECT * FROM users WHERE id = ?;').get(existing.id);
    console.log('[ACTUALIZADO] Rol y estado actualizados a admin/active:');
    console.log(JSON.stringify(updated, null, 2));
  }
} else {
  const id = `user_${Date.now()}`;
  const now = Math.floor(Date.now() / 1000);
  const nameParts = emailArg.split('@')[0].split(/[._-]/).filter(Boolean);
  const firstName = nameParts[0] ? nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1) : 'Usuario';
  const lastName = nameParts[1] ? nameParts[1].charAt(0).toUpperCase() + nameParts[1].slice(1) : 'Local';

  db.prepare(`
    INSERT INTO users (
      id,
      auth_subject,
      email,
      first_name,
      last_name,
      age,
      status,
      role,
      created_at,
      last_login_at
    ) VALUES (?, NULL, ?, ?, ?, NULL, 'active', 'admin', ?, NULL);
  `).run(id, emailArg, firstName, lastName, now);

  const inserted = db.prepare('SELECT * FROM users WHERE id = ?;').get(id);
  console.log('[CREADO] Usuario administrador local insertado exitosamente:');
  console.log(JSON.stringify(inserted, null, 2));
}

const count = db.prepare('SELECT COUNT(*) as count FROM users;').get().count;
console.log(`\nTotal de usuarios registrados en D1 local: ${count}`);
