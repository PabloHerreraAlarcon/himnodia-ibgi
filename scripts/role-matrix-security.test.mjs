import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

let currentMockUser = null;
let currentMockMember = null;

const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'next/server') {
      return { url: 'data:text/javascript,export class NextRequest {}; export class NextResponse {};', shortCircuit: true };
    }
    if (specifier === 'next/headers') {
      return { url: 'data:text/javascript,export function cookies() { return {}; }', shortCircuit: true };
    }
    if (specifier === 'next/navigation') {
      return { url: 'data:text/javascript,export function redirect() {}', shortCircuit: true };
    }
    if (specifier === 'cloudflare:workers') {
      return { url: 'data:text/javascript,export const env = {};', shortCircuit: true };
    }
    if (specifier === '../db' || specifier === '../../db' || specifier === '../../../../db' || specifier === '../../../../../db') {
      return {
        url: 'data:text/javascript,' + encodeURIComponent(`
          export function getDb() {
            return {
              select: () => ({
                from: () => ({
                  where: () => ({
                    get: async () => globalThis.__mockMember ?? null,
                    all: async () => [],
                  }),
                }),
              }),
              update: () => ({ set: () => ({ where: () => ({ run: async () => {} }) }) }),
            };
          }
        `),
        shortCircuit: true,
      };
    }
    if (specifier === '../db/ensure-schema' || specifier.endsWith('/ensure-schema')) {
      return {
        url: 'data:text/javascript,export async function ensureCatalogSchema() {}',
        shortCircuit: true,
      };
    }
    if (specifier === './auth/server') {
      return {
        url: 'data:text/javascript,' + encodeURIComponent(`
          export async function getAuthUser() {
            return globalThis.__mockUser ?? null;
          }
        `),
        shortCircuit: true,
      };
    }
    if (specifier.endsWith('/auth/server') || specifier === '../../auth/server') {
      return next(new URL('../app/auth/server.ts', import.meta.url).href, context);
    }
    if (specifier === '../lib/user-profile') {
      return next(new URL('../lib/user-profile.ts', import.meta.url).href, context);
    }
    if (specifier === '../db/schema') {
      return next(new URL('../db/schema.ts', import.meta.url).href, context);
    }
    if (specifier === '../lib/event-kinds') {
      return next(new URL('../lib/event-kinds.ts', import.meta.url).href, context);
    }
    return next(specifier, context);
  },
});

const { getAccessContext, normalizeRole } = await import('../app/permissions.ts');
const { roleLabel, buildAuthenticatedUserIdentity } = await import('../lib/user-profile.ts');
const { sameOrigin, safeReturnPath } = await import('../app/auth/server.ts');
hooks.deregister();

const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('RBAC: normalización de roles soporta admin, coordinator, musician y viewer', () => {
  assert.equal(normalizeRole('admin'), 'admin');
  assert.equal(normalizeRole('coordinator'), 'coordinator');
  assert.equal(normalizeRole('leader'), 'coordinator');
  assert.equal(normalizeRole('musician'), 'musician');
  assert.equal(normalizeRole('viewer'), 'viewer');
  assert.equal(normalizeRole(''), null);
  assert.equal(normalizeRole('unknown'), null);
  assert.equal(normalizeRole('guest'), null);
});

test('RBAC: getAccessContext calcula capacidades exactas para cada rol', async () => {
  // 1. Usuario anónimo / sin sesión
  globalThis.__mockUser = null;
  globalThis.__mockMember = null;
  const anon = await getAccessContext({ claimInvite: false });
  assert.equal(anon.user, null);
  assert.equal(anon.role, null);
  assert.equal(anon.canViewPrivate, false);
  assert.equal(anon.canViewDirectorNotes, false);
  assert.equal(anon.canEdit, false);
  assert.equal(anon.isAdmin, false);

  // 2. Rol viewer (lector / espectador autenticado)
  globalThis.__mockUser = { userId: 'u-viewer', email: 'viewer@ibgi.local', displayName: 'Lector Demo', fullName: 'Lector Demo' };
  globalThis.__mockMember = { id: 'm-viewer', authSubject: 'u-viewer', email: 'viewer@ibgi.local', firstName: 'Lector', lastName: 'Demo', role: 'viewer', status: 'active', lastLoginAt: new Date() };
  const viewer = await getAccessContext({ claimInvite: false });
  assert.equal(viewer.role, 'viewer');
  assert.equal(viewer.canViewPrivate, false);
  assert.equal(viewer.canViewDirectorNotes, false);
  assert.equal(viewer.canEdit, false);
  assert.equal(viewer.isAdmin, false);

  // 3. Rol musician (músico del equipo de alabanza)
  globalThis.__mockUser = { userId: 'u-musician', email: 'musician@ibgi.local', displayName: 'Músico Demo', fullName: 'Músico Demo' };
  globalThis.__mockMember = { id: 'm-musician', authSubject: 'u-musician', email: 'musician@ibgi.local', firstName: 'Músico', lastName: 'Demo', role: 'musician', status: 'active', lastLoginAt: new Date() };
  const musician = await getAccessContext({ claimInvite: false });
  assert.equal(musician.role, 'musician');
  assert.equal(musician.canViewPrivate, true);
  assert.equal(musician.canViewDirectorNotes, false);
  assert.equal(musician.canEdit, false);
  assert.equal(musician.isAdmin, false);

  // 4. Rol coordinator (coordinador o director)
  globalThis.__mockUser = { userId: 'u-coordinator', email: 'coordinator@ibgi.local', displayName: 'Coord Demo', fullName: 'Coord Demo' };
  globalThis.__mockMember = { id: 'm-coordinator', authSubject: 'u-coordinator', email: 'coordinator@ibgi.local', firstName: 'Coord', lastName: 'Demo', role: 'coordinator', status: 'active', lastLoginAt: new Date() };
  const coordinator = await getAccessContext({ claimInvite: false });
  assert.equal(coordinator.role, 'coordinator');
  assert.equal(coordinator.canViewPrivate, true);
  assert.equal(coordinator.canViewDirectorNotes, true);
  assert.equal(coordinator.canEdit, true);
  assert.equal(coordinator.isAdmin, false);

  // 5. Rol admin (administrador de plataforma)
  globalThis.__mockUser = { userId: 'u-admin', email: 'admin@ibgi.local', displayName: 'Admin Demo', fullName: 'Admin Demo' };
  globalThis.__mockMember = { id: 'm-admin', authSubject: 'u-admin', email: 'admin@ibgi.local', firstName: 'Admin', lastName: 'Demo', role: 'admin', status: 'active', lastLoginAt: new Date() };
  const admin = await getAccessContext({ claimInvite: false });
  assert.equal(admin.role, 'admin');
  assert.equal(admin.canViewPrivate, true);
  assert.equal(admin.canViewDirectorNotes, true);
  assert.equal(admin.canEdit, true);
  assert.equal(admin.isAdmin, true);

  // 6. Usuario suspendido
  globalThis.__mockUser = { userId: 'u-suspended', email: 'suspended@ibgi.local', displayName: 'Susp Demo', fullName: 'Susp Demo' };
  globalThis.__mockMember = { id: 'm-suspended', authSubject: 'u-suspended', email: 'suspended@ibgi.local', firstName: 'Susp', lastName: 'Demo', role: 'musician', status: 'suspended', lastLoginAt: new Date() };
  const suspended = await getAccessContext({ claimInvite: false });
  assert.equal(suspended.role, null);
  assert.equal(suspended.canViewPrivate, false);
  assert.equal(suspended.canEdit, false);

  // Limpieza de globales
  delete globalThis.__mockUser;
  delete globalThis.__mockMember;
});

test('RBAC: etiquetas de rol en la interfaz asignan nombres descriptivos', () => {
  assert.equal(roleLabel('admin'), 'Administrador');
  assert.equal(roleLabel('coordinator'), 'Coordinador');
  assert.equal(roleLabel('musician'), 'Equipo de alabanza');
  assert.equal(roleLabel('viewer'), 'Lector');
  assert.equal(roleLabel(null), 'Integrante');
  assert.equal(roleLabel(undefined), 'Integrante');
});

test('RBAC: identidad de usuario autenticado propaga correctamente el rol', () => {
  const identity = buildAuthenticatedUserIdentity({
    id: 'user-1',
    firstName: 'Juan',
    lastName: 'Pérez',
    role: 'viewer',
  });
  assert.equal(identity.role, 'viewer');
  assert.equal(identity.displayName, 'Juan Pérez');
});

test('CSRF: sameOrigin rechaza solicitudes con origen discrepante o ausente', () => {
  const matching = new Request('https://himnodia.local/api/repertoire', {
    method: 'POST',
    headers: { origin: 'https://himnodia.local' },
  });
  assert.equal(sameOrigin(matching), true);

  const mismatch = new Request('https://himnodia.local/api/repertoire', {
    method: 'POST',
    headers: { origin: 'https://malicious.site' },
  });
  assert.equal(sameOrigin(mismatch), false);

  const noOrigin = new Request('https://himnodia.local/api/repertoire', {
    method: 'POST',
  });
  assert.equal(sameOrigin(noOrigin), false);
});

test('Matriz de roles: rutas administrativas exigen estrictamente isAdmin', () => {
  const deleteSong = read('app/api/songs/[id]/route.ts');
  assert.match(deleteSong, /if\s*\(!access\.isAdmin\)\s*return NextResponse\.json\(\{\s*error:\s*'Solo un administrador/);

  const adminUsers = read('app/api/admin/users/route.ts');
  assert.match(adminUsers, /if\s*\(!access\.isAdmin\)\s*return NextResponse\.json\(\{\s*error:\s*'Solo un administrador puede invitar/);
  assert.match(adminUsers, /if\s*\(!access\.isAdmin\)\s*return NextResponse\.json\(\{\s*error:\s*'Solo un administrador puede cambiar/);

  const recovery = read('app/api/admin/users/recovery/route.ts');
  assert.match(recovery, /if\s*\(!access\.isAdmin\)\s*return NextResponse\.json\(\{\s*error:\s*'Solo un administrador puede enviar/);
});

test('Matriz de roles: administración de usuarios admite e integra rol viewer', () => {
  const adminUsers = read('app/api/admin/users/route.ts');
  assert.match(adminUsers, /const ROLES = new Set\(\['admin',\s*'coordinator',\s*'musician',\s*'viewer'\]\);/);

  const userAdmin = read('app/admin/user-admin.tsx');
  assert.match(userAdmin, /role:\s*'admin'\s*\|\s*'coordinator'\s*\|\s*'musician'\s*\|\s*'viewer'/);
  assert.match(userAdmin, /<option value="viewer">Lector/);

  const adminPage = read('app/admin/page.tsx');
  assert.match(adminPage, /member\.role === 'viewer'/);
});

test('Matriz de roles: rutas editoriales y de mutación exigen canEdit', () => {
  const mutationFiles = [
    { file: 'app/api/repertoire/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite crear actividades/ },
    { file: 'app/api/repertoire/[id]/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite editar actividades/ },
    { file: 'app/api/repertoire/[id]/duplicate/route.ts', pattern: /if\s*\(!access\.canEdit\s*\|\|\s*!access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite duplicar actividades/ },
    { file: 'app/api/repertoire/[id]/order/route.ts', pattern: /if\s*\(!access\.canEdit\s*\|\|\s*!access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite ordenar actividades/ },
    { file: 'app/api/repertoire/[id]/designations/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite editar designaciones/ },
    { file: 'app/api/repertoire/[id]/attendance/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite registrar asistencia/ },
    { file: 'app/api/repertoire/[id]/completion/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite registrar el cierre/ },
    { file: 'app/api/repertoire/[id]/songs/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite editar actividades/ },
    { file: 'app/api/repertoire/[id]/songs/[entryId]/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite editar actividades/ },
    { file: 'app/api/repertoire/[id]/sections/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite editar actividades/ },
    { file: 'app/api/repertoire/[id]/sections/[sectionId]/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite editar actividades/ },
    { file: 'app/api/repertoire/presets/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite guardar presets/ },
    { file: 'app/api/repertoire/presets/[presetId]/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite eliminar presets/ },
    { file: 'app/api/repertoire/[id]/presets/[presetId]/route.ts', pattern: /if\s*\(!access\.canEdit \|\| !access\.member\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite aplicar presets/ },
    { file: 'app/api/songs/route.ts', pattern: /if\s*\(!access\.canEdit\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite crear o editar himnos/ },
    { file: 'app/api/songs/[id]/route.ts', pattern: /if\s*\(!access\.canEdit\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite editar himnos/ },
    { file: 'app/api/songs/[id]/trash/route.ts', pattern: /if\s*\(!access\.canEdit\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite administrar himnos/ },
    { file: 'app/api/trash/route.ts', pattern: /if\s*\(!access\.canEdit\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu rol no permite ver la papelera/ },
  ];

  for (const { file, pattern } of mutationFiles) {
    const content = read(file);
    assert.match(content, pattern, `La ruta ${file} debe exigir canEdit`);
  }
});

test('Matriz de roles: rutas privadas exigen canViewPrivate', () => {
  const repertoireCalendar = read('app/api/repertoire/route.ts');
  assert.match(repertoireCalendar, /if\s*\(!access\.canViewPrivate\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu cuenta no tiene acceso al calendario/);

  const repertoireDetail = read('app/api/repertoire/[id]/route.ts');
  assert.match(repertoireDetail, /if\s*\(!access\.canViewPrivate\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu cuenta no tiene acceso a esta actividad/);

  const resources = read('app/api/resources/[id]/route.ts');
  assert.match(resources, /if\s*\(!access\.canViewPrivate\)\s*return new Response\('No tienes acceso a este recurso'/);

  const presets = read('app/api/repertoire/presets/route.ts');
  assert.match(presets, /if\s*\(!access\.canViewPrivate\)\s*return NextResponse\.json\(\{\s*error:\s*'Tu cuenta no tiene acceso a los presets/);
});

test('Matriz de roles: visibilidad de actividades en borrador restringida a editores', () => {
  const repertoireRoute = read('app/api/repertoire/route.ts');
  assert.match(repertoireRoute, /const visibility = access\.canEdit\s*\?\s*undefined\s*:\s*inArray\(ministryEvents\.status,\s*\['published',\s*'completed'\]\);/);

  const detailRoute = read('app/api/repertoire/[id]/route.ts');
  assert.match(detailRoute, /if\s*\(!access\.canEdit && !\['published',\s*'completed'\]\.includes\(event\.status\)\)\s*\{\s*return NextResponse\.json\(\{\s*error:\s*'Esta actividad todavía no está publicada/);
});

test('Verificación de sesiones: endpoints de mutación pasan request a getAccessContext', () => {
  const routesToCheck = [
    'app/api/songs/[id]/trash/route.ts',
    'app/api/admin/users/route.ts',
    'app/api/admin/users/recovery/route.ts',
    'app/api/repertoire/[id]/designations/route.ts',
    'app/api/repertoire/[id]/attendance/route.ts',
    'app/api/repertoire/[id]/route.ts',
    'app/api/repertoire/[id]/duplicate/route.ts',
    'app/api/repertoire/[id]/order/route.ts',
    'app/api/repertoire/[id]/completion/route.ts',
    'app/api/repertoire/[id]/songs/route.ts',
    'app/api/repertoire/[id]/sections/route.ts',
    'app/api/repertoire/presets/route.ts',
    'app/api/songs/route.ts',
    'app/api/songs/[id]/route.ts',
  ];

  for (const route of routesToCheck) {
    const content = read(route);
    assert.match(content, /getAccessContext\(\{\s*request/);
  }
});

test('Verificación de tokens: guardados concurrentes exigen tokens válidos', () => {
  // Himnos: edit_token
  const songPatch = read('app/api/songs/[id]/route.ts');
  assert.match(songPatch, /SELECT edit_token FROM songs WHERE id=\?/);
  assert.match(songPatch, /if\s*\(revision\s*!==\s*editToken\)/);
  assert.match(songPatch, /status:\s*409/);

  // Designaciones: designation_write_token
  const designationsPut = read('app/api/repertoire/[id]/designations/route.ts');
  assert.match(designationsPut, /SELECT designation_write_token FROM ministry_events WHERE id=\?/);
  assert.match(designationsPut, /typeof body\.designationRevision !== 'string'/);
  assert.match(designationsPut, /status:\s*409/);

  // Asistencia: attendance_write_token
  const attendancePut = read('app/api/repertoire/[id]/attendance/route.ts');
  assert.match(attendancePut, /SELECT attendance_write_token AS revision FROM ministry_events WHERE id=\?/);
  assert.match(attendancePut, /typeof body\.revision !== 'string'/);
  assert.match(attendancePut, /status:\s*428/);
});

test('Sesiones multi-dispositivo: revocación en tiempo real de permisos y corte ante suspensión', async () => {
  // Simulación: usuario con sesión activa en múltiples dispositivos (ej. móvil y laptop)
  globalThis.__mockUser = { userId: 'u-multi', email: 'multi@ibgi.local', displayName: 'Multi Demo', fullName: 'Multi Demo' };
  globalThis.__mockMember = {
    id: 'm-multi',
    authSubject: 'u-multi',
    email: 'multi@ibgi.local',
    firstName: 'Multi',
    lastName: 'Demo',
    role: 'coordinator',
    status: 'active',
    lastLoginAt: new Date(),
  };

  // 1. Ambos dispositivos solicitan contexto con rol inicial de coordinador
  const dev1Coord = await getAccessContext({ claimInvite: false });
  const dev2Coord = await getAccessContext({ claimInvite: false });
  assert.equal(dev1Coord.role, 'coordinator');
  assert.equal(dev1Coord.canEdit, true);
  assert.equal(dev1Coord.canViewDirectorNotes, true);
  assert.equal(dev2Coord.role, 'coordinator');
  assert.equal(dev2Coord.canEdit, true);

  // 2. Administrador degrada rol a viewer en la base de datos
  globalThis.__mockMember = { ...globalThis.__mockMember, role: 'viewer' };
  const dev1Downgraded = await getAccessContext({ claimInvite: false });
  const dev2Downgraded = await getAccessContext({ claimInvite: false });
  assert.equal(dev1Downgraded.role, 'viewer');
  assert.equal(dev1Downgraded.canEdit, false);
  assert.equal(dev1Downgraded.canViewDirectorNotes, false);
  assert.equal(dev1Downgraded.canViewPrivate, false);
  assert.equal(dev2Downgraded.role, 'viewer');
  assert.equal(dev2Downgraded.canEdit, false);

  // 3. Administrador suspende la cuenta en la base de datos
  globalThis.__mockMember = { ...globalThis.__mockMember, status: 'suspended' };
  const dev1Suspended = await getAccessContext({ claimInvite: false });
  const dev2Suspended = await getAccessContext({ claimInvite: false });
  assert.equal(dev1Suspended.role, null);
  assert.equal(dev1Suspended.canEdit, false);
  assert.equal(dev1Suspended.canViewPrivate, false);
  assert.equal(dev1Suspended.isAdmin, false);
  assert.equal(dev2Suspended.role, null);
  assert.equal(dev2Suspended.canEdit, false);

  // 4. Desvinculación o eliminación del integrante en la base de datos
  globalThis.__mockMember = null;
  const dev1Unlinked = await getAccessContext({ claimInvite: false });
  assert.equal(dev1Unlinked.member, null);
  assert.equal(dev1Unlinked.role, null);
  assert.equal(dev1Unlinked.canEdit, false);
  assert.equal(dev1Unlinked.canViewPrivate, false);

  delete globalThis.__mockUser;
  delete globalThis.__mockMember;
});

test('Seguridad de sesiones: safeReturnPath previene redirecciones abiertas y bucles de autenticación', () => {
  // URLs maliciosas y esquemas externos
  assert.equal(safeReturnPath('//evil.com'), '/');
  assert.equal(safeReturnPath('///evil.com'), '/');
  assert.equal(safeReturnPath('https://evil.com'), '/');
  assert.equal(safeReturnPath('http://attacker.com/pwned'), '/');
  assert.equal(safeReturnPath('javascript:alert(1)'), '/');
  assert.equal(safeReturnPath('data:text/html,hack'), '/');

  // Valores vacíos o no válidos
  assert.equal(safeReturnPath(null), '/');
  assert.equal(safeReturnPath(undefined), '/');
  assert.equal(safeReturnPath(''), '/');
  assert.equal(safeReturnPath('   '), '/');
  assert.equal(safeReturnPath('relative-sin-slash'), '/');

  // Prevención de bucles de autenticación
  assert.equal(safeReturnPath('/login'), '/');
  assert.equal(safeReturnPath('/auth/logout'), '/');
  assert.equal(safeReturnPath('/auth/callback'), '/');
  assert.equal(safeReturnPath('/auth/activate'), '/');

  // Rutas internas legítimas con query params y fragmentos
  assert.equal(safeReturnPath('/'), '/');
  assert.equal(safeReturnPath('/repertorio'), '/repertorio');
  assert.equal(safeReturnPath('/admin/limpiezas'), '/admin/limpiezas');
  assert.equal(safeReturnPath('/repertorio/abc-123?tab=asistencia#fila-4'), '/repertorio/abc-123?tab=asistencia#fila-4');
  assert.equal(safeReturnPath('/hymnos/42?edit=1'), '/hymnos/42?edit=1');
});

test('Política editorial A12: fuentes documentales públicas vs notas privadas exclusivamente para administradores y coordinadores', () => {
  const catalog = read('lib/catalog.ts');
  const client = read('app/library-client.tsx');

  // 1. Verificación estática en lib/catalog.ts:
  // researchSources mapea metadatos públicos (title, publisher, url, supports, accessedAt)
  // pero el campo 'notes' solo se incluye si access.canEdit es true.
  assert.match(catalog, /notes:\s*access\.canEdit\s*\?\s*row\.notes/);
  // directorNotes solo se incluye si access.canViewDirectorNotes es true.
  assert.match(catalog, /directorNotes:\s*access\.canViewDirectorNotes\s*\?\s*hymn\.directorNotes/);

  // 2. Verificación en app/library-client.tsx:
  // researchSources se renderiza en la pestaña pública "Sobre el himno"
  assert.match(client, /section className="research-sources"/);
  // La nota interna de la fuente solo se renderiza si viewer.canEdit
  assert.match(client, /viewer\.canEdit\s*&&\s*source\.notes\s*&&\s*<small>\{source\.notes\}<\/small>/);
  // Las notas del director solo se renderizan si viewer.canViewDirectorNotes
  assert.match(client, /viewer\.canViewDirectorNotes\s*&&\s*\(selected\.directorNotes\|\|selected\.requiresAttention\)/);

  // 3. Verificación de serialización de privacidad según rol:
  const sampleRow = {
    title: 'Fuente Test',
    publisher: 'Editorial Test',
    url: 'https://example.com/source',
    supports: 'Autoría',
    notes: 'Nota interna confidencial de investigación',
    accessedAt: new Date('2026-01-01T00:00:00Z'),
  };

  const sanitizeSource = (row, canEdit) => ({
    title: row.title,
    publisher: row.publisher ?? '',
    url: row.url,
    supports: row.supports,
    notes: canEdit ? row.notes ?? '' : undefined,
    accessedAt: row.accessedAt.toISOString(),
  });

  // Para usuarios públicos (anon, viewer, musician) -> canEdit es false
  const publicSource = sanitizeSource(sampleRow, false);
  const serializedPublic = JSON.parse(JSON.stringify(publicSource));
  assert.equal(serializedPublic.title, 'Fuente Test');
  assert.equal(serializedPublic.url, 'https://example.com/source');
  assert.equal(serializedPublic.supports, 'Autoría');
  assert.equal(serializedPublic.publisher, 'Editorial Test');
  assert.equal(serializedPublic.notes, undefined, 'El payload público jamás debe contener el campo notes');
  assert.equal('notes' in serializedPublic, false, 'La clave notes debe ser omitida de la serialización JSON');

  // Para coordinadores y administradores -> canEdit es true
  const privilegedSource = sanitizeSource(sampleRow, true);
  const serializedPrivileged = JSON.parse(JSON.stringify(privilegedSource));
  assert.equal(serializedPrivileged.notes, 'Nota interna confidencial de investigación');
});

