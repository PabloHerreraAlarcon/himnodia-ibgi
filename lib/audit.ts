export type AuditCategory = 'access' | 'users' | 'songs' | 'repertoire' | 'files' | 'system';

type AuditDefinition = {
  category: AuditCategory;
  title: string;
  summary: (details: AuditDetails) => string;
};

export type AuditDetails = Record<string, unknown>;

const definitions: Record<string, AuditDefinition> = {
  'auth.login_succeeded': define('access', 'Inició sesión', () => 'Acceso correcto a Himnodia IBGI.'),
  'auth.logout': define('access', 'Cerró sesión', () => 'La sesión se cerró de forma voluntaria.'),
  'user.invited': define('users', 'Invitó a un integrante', () => 'Se creó una nueva invitación.'),
  'user.permissions_updated': define('users', 'Cambió permisos de un integrante', details => permissionChange(details)),
  'user.password_recovery_sent': define('users', 'Envió recuperación de contraseña', details => named(details, 'email', 'Se envió un correo de recuperación.')),
  'user.profile_updated': define('users', 'Actualizó su perfil', () => 'Modificó información personal de su perfil.'),
  'user.avatar_updated': define('files', 'Cambió su fotografía', () => 'Actualizó su fotografía de perfil.'),
  'user.avatar_removed': define('files', 'Quitó su fotografía', () => 'Eliminó su fotografía de perfil.'),
  'song.created': define('songs', 'Publicó una alabanza', details => songName(details, 'La alabanza quedó publicada.')),
  'song.draft_created': define('songs', 'Creó un borrador', details => songName(details, 'Se creó una nueva ficha en borrador.')),
  'song.updated': define('songs', 'Editó una alabanza', details => songUpdateSummary(details)),
  'song.published': define('songs', 'Publicó una alabanza', details => songName(details, 'La ficha quedó disponible en el repertorio.')),
  'song.returned_to_draft': define('songs', 'Devolvió una alabanza a borrador', details => songName(details, 'La ficha dejó de estar publicada.')),
  'song.archived': define('songs', 'Archivó una alabanza', details => songName(details, 'La ficha se trasladó al archivo.')),
  'song.archive_restored': define('songs', 'Restauró una alabanza archivada', details => songName(details, 'La ficha volvió al repertorio.')),
  'song.trashed': define('songs', 'Envió una alabanza a la papelera', details => songName(details, 'La ficha se retiró temporalmente.')),
  'song.restored': define('songs', 'Restauró una alabanza', details => songName(details, 'La ficha salió de la papelera.')),
  'song.deleted_permanently': define('songs', 'Eliminó una alabanza definitivamente', details => songName(details, 'La ficha y sus archivos fueron eliminados.')),
  'ministry_event.created': define('repertoire', 'Creó una actividad', details => eventName(details, 'Se creó una actividad en el calendario.')),
  'ministry_event.duplicated': define('repertoire', 'Duplicó una actividad', details => eventName(details, 'Se creó una copia de la actividad.')),
  'ministry_event.published': define('repertoire', 'Publicó un repertorio', details => eventName(details, 'El repertorio quedó visible para el equipo.')),
  'ministry_event.details_updated': define('repertoire', 'Actualizó los datos de una actividad', details => eventName(details, 'Editó nombre, fecha, horario o lugar; se conservaron el programa y sus registros.')),
  'ministry_event.returned_to_draft': define('repertoire', 'Devolvió un repertorio a borrador', details => eventName(details, 'El repertorio volvió a edición.')),
  'ministry_event.deleted': define('repertoire', 'Eliminó una actividad', details => eventName(details, 'La actividad y su programa fueron eliminados.')),
  'ministry_event.program_reordered': define('repertoire', 'Reordenó un programa', () => 'Cambió el orden de secciones o alabanzas.'),
  'ministry_event.designations_updated': define('repertoire', 'Actualizó designaciones', () => 'Guardó cambios en músicos, voces o distribución.'),
  'ministry_event.attendance_updated': define('repertoire', 'Actualizó la asistencia', details => eventName(details, 'Guardó la asistencia del equipo de alabanza.')),
  'ministry_event.song_outcomes_updated': define('repertoire', 'Actualizó el registro musical', details => eventName(details, 'Confirmó qué alabanzas se interpretaron.')),
  'ministry_event.completed': define('repertoire', 'Finalizó una actividad', details => eventName(details, 'El registro quedó disponible para estadísticas.')),
  'ministry_event.reopened': define('repertoire', 'Reabrió una actividad', details => eventName(details, 'La actividad volvió a estar disponible para correcciones.')),
  'event_song.added': define('repertoire', 'Añadió una alabanza al programa', details => songName(details, 'Se incorporó una alabanza al repertorio.')),
  'event_song.removed': define('repertoire', 'Retiró una alabanza del programa', () => 'Se retiró una alabanza del repertorio.'),
  'event_section.created': define('repertoire', 'Añadió una sección', details => named(details, 'title', 'Se creó una sección en el programa.')),
  'event_section.updated': define('repertoire', 'Editó una sección', details => named(details, 'title', 'Se cambió el nombre de una sección.')),
  'event_section.removed': define('repertoire', 'Retiró una sección', details => named(details, 'title', 'Se retiró una sección del programa.')),
  'event_section_preset.created': define('repertoire', 'Guardó un preset de programa', details => named(details, 'name', 'El preset quedó disponible para todo el equipo.')),
  'event_section_preset.applied': define('repertoire', 'Aplicó un preset de programa', details => presetAppliedSummary(details)),
  'event_section_preset.removed': define('repertoire', 'Eliminó un preset de programa', details => named(details, 'name', 'El preset dejó de estar disponible.')),
  'drive.import.batch': define('system', 'Importó información desde Drive', details => countSummary(details, 'songs', 'alabanzas procesadas')),
  'drive.time_signature.backfill': define('system', 'Sincronizó compases verificados', () => 'Se aplicó una actualización documental controlada.'),
  'drive.tonality.backfill': define('system', 'Sincronizó tonalidades verificadas', () => 'Se aplicó una actualización documental controlada.'),
  'hymn.research_draft_added': define('system', 'Añadió investigación documental', () => 'Se incorporó información himnológica revisada.'),
  'hymn.research_existing_values_restored': define('system', 'Conservó información documental', () => 'Se restauraron datos comprobados de una ficha.'),
  'hymn.research_existing_history_restored': define('system', 'Conservó una reseña documental', () => 'Se restauró una reseña comprobada.'),
  'hymn.research_unsupported_assumption_removed': define('system', 'Corrigió información documental', () => 'Se retiró una afirmación que no contaba con respaldo suficiente.'),
  'hymn.research_batch_added': define('system', 'Añadió investigación documental', details => researchBatchSummary(details)),
  'song.research_batch_added': define('system', 'Añadió investigación documental', details => researchBatchSummary(details)),
};

export const auditCategories: Array<{ value: AuditCategory | 'all'; label: string }> = [
  { value: 'all', label: 'Todas las áreas' },
  { value: 'access', label: 'Accesos' },
  { value: 'users', label: 'Usuarios' },
  { value: 'songs', label: 'Alabanzas' },
  { value: 'repertoire', label: 'Repertorios' },
  { value: 'files', label: 'Archivos y fotos' },
  { value: 'system', label: 'Sistema' },
];

export function describeAudit(action: string, rawDetails: string | null) {
  const details = parseDetails(rawDetails);
  const definition = definitions[action] ?? fallbackDefinition(action);
  return { ...definition, summary: definition.summary(details), facts: safeFacts(action, details) };
}

export function auditActionsForCategory(category: AuditCategory) {
  return Object.entries(definitions).filter(([, definition]) => definition.category === category).map(([action]) => action);
}

function define(category: AuditCategory, title: string, summary: AuditDefinition['summary']): AuditDefinition {
  return { category, title, summary };
}

function parseDetails(value: string | null): AuditDetails {
  if (!value) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as AuditDetails : {};
  } catch {
    return {};
  }
}

function fallbackDefinition(action: string): AuditDefinition {
  const category: AuditCategory = action.startsWith('user.') || action.startsWith('auth.') ? 'users' : action.startsWith('song.') || action.startsWith('hymn.') ? 'songs' : action.startsWith('event_') || action.startsWith('ministry_event.') ? 'repertoire' : 'system';
  return define(category, 'Registró una acción', () => 'Se realizó una operación registrada por Himnodia IBGI.');
}

function named(details: AuditDetails, key: string, fallback: string) {
  const value = textValue(details[key]);
  return value ? `${fallback.replace(/\.$/, '')}: ${value}.` : fallback;
}

function songName(details: AuditDetails, fallback: string) {
  return named(details, 'title', fallback);
}

function songUpdateSummary(details: AuditDetails) {
  const title = textValue(details.title);
  const changes = Array.isArray(details.changes) ? details.changes.length : 0;
  const resources = resourceChangeCount(details.resources);
  const total = changes + resources;
  if (total > 0) return `${title ? `${title}: ` : ''}${total} ${total === 1 ? 'cambio registrado' : 'cambios registrados'}.`;
  return `${title ? `Se guardaron cambios en la ficha: ${title}. ` : ''}Este registro anterior no conserva el desglose por campo.`;
}

function researchBatchSummary(details: AuditDetails) {
  const titles = outcomeTitles(details.outcomes);
  if (!titles.length) return 'Se incorporó un lote de información himnológica.';
  const visible = titles.slice(0, 3).join(', ');
  const remaining = titles.length - 3;
  return `Se actualizaron ${titles.length} ${titles.length === 1 ? 'ficha' : 'fichas'}: ${visible}${remaining > 0 ? ` y ${remaining} más` : ''}.`;
}

function eventName(details: AuditDetails, fallback: string) {
  return named(details, 'title', fallback);
}

function presetAppliedSummary(details: AuditDetails) {
  const name = textValue(details.name);
  const eventTitle = textValue(details.eventTitle);
  if (name && eventTitle) return `Aplicó “${name}” en ${eventTitle}.`;
  if (name) return `Aplicó el preset “${name}”.`;
  return 'Se precargaron las secciones del culto.';
}

function permissionChange(details: AuditDetails) {
  const previousRole = roleLabel(details.previousRole);
  const role = roleLabel(details.role);
  const previousStatus = statusLabel(details.previousStatus);
  const status = statusLabel(details.status);
  if (previousRole && role && previousRole !== role) return `Cambió el rol de ${previousRole} a ${role}.`;
  if (previousStatus && status && previousStatus !== status) return `Cambió el estado de ${previousStatus} a ${status}.`;
  return 'Actualizó el rol o el estado de acceso.';
}

function countSummary(details: AuditDetails, key: string, label: string) {
  return typeof details[key] === 'number' ? `${details[key]} ${label}.` : 'Se completó una operación por lotes.';
}

function safeFacts(action: string, details: AuditDetails) {
  const allowed: Array<[string, string]> = [
    ['previousRole', 'Rol anterior'], ['role', 'Rol nuevo'], ['previousStatus', 'Estado anterior'], ['status', 'Estado nuevo'],
    ['publicationIntent', 'Estado de guardado'], ['newUploads', 'Archivos subidos'], ['newDriveResources', 'Recursos de Drive'],
    ['songs', 'Alabanzas procesadas'], ['created', 'Creadas'], ['updated', 'Actualizadas'], ['resourcesAdded', 'Recursos añadidos'],
    ['sections', 'Secciones'],
  ];
  const basicFacts = allowed.flatMap(([key, label]) => {
    const value = details[key];
    if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') return [];
    return [{ label, value: displayValue(key, value) }];
  });
  const changeFacts = safeChangeFacts(details.changes);
  const resourceFacts = safeResourceFacts(details.resources);
  const titles = outcomeTitles(details.outcomes);
  const outcomeFacts = titles.length ? [{ label: 'Alabanzas afectadas', value: titles.join(' · ').slice(0, 600) }] : [];
  const legacyFact = action === 'song.updated' && !changeFacts.length && !resourceFacts.length
    ? [{ label: 'Nivel de detalle', value: 'Edición anterior al registro por campos' }]
    : [];
  return [...changeFacts, ...resourceFacts, ...outcomeFacts, ...basicFacts, ...legacyFact];
}

const changeFields: Record<string, { label: string; content?: boolean }> = {
  title:{label:'Título'},originalTitle:{label:'Título original'},year:{label:'Año o periodo'},authors:{label:'Autoría'},translator:{label:'Traducción'},category:{label:'Categoría'},themes:{label:'Temáticas'},history:{label:'Información y contexto',content:true},directorNotes:{label:'Notas privadas del director',content:true},requiresAttention:{label:'Requiere revisión'},instrumentation:{label:'Participación'},scripture:{label:'Referencias bíblicas'},musicalKey:{label:'Tonalidad'},timeSignature:{label:'Compás'},bpm:{label:'Tempo'},lyrics:{label:'Letra',content:true},youtubeUrl:{label:'Referencia audiovisual',content:true},researchSources:{label:'Fuentes documentales',content:true},
};

function safeChangeFacts(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 24).flatMap(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return [];
    const change = item as Record<string, unknown>;
    const field = typeof change.field === 'string' ? change.field : null;
    const config = field ? changeFields[field] : undefined;
    if (!config) return [];
    if (config.content) return [{ label: config.label, value: contentChangeLabel(change.before, change.after) }];
    return [{ label: config.label, value: `${auditValue(field!, change.before)} → ${auditValue(field!, change.after)}` }];
  });
}

function safeResourceFacts(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
  const resources = value as Record<string, unknown>;
  const parts = [['added','añadidos'],['updated','actualizados'],['removed','retirados']].flatMap(([key,label]) => typeof resources[key] === 'number' && resources[key] > 0 ? [`${resources[key]} ${label}`] : []);
  return parts.length ? [{ label: 'Recursos', value: parts.join(', ') }] : [];
}

function resourceChangeCount(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return 0;
  return ['added','updated','removed'].reduce((total,key) => {
    const count = (value as Record<string, unknown>)[key];
    return total + (typeof count === 'number' && count > 0 ? count : 0);
  },0);
}

function outcomeTitles(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 30).flatMap(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return [];
    const outcome = item as Record<string, unknown>;
    return outcome.matched !== false && typeof outcome.title === 'string' && outcome.title.trim() ? [outcome.title.trim().slice(0, 160)] : [];
  });
}

function contentChangeLabel(before: unknown, after: unknown) {
  if (!before && after) return 'Añadida';
  if (before && !after) return 'Retirada';
  return 'Actualizada';
}

function auditValue(field: string, value: unknown) {
  if (value === null || value === undefined || value === '') return 'Sin información';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (field === 'category') return value === 'hymn' ? 'Himno' : value === 'worship' ? 'Adoración' : value === 'exaltation' ? 'Exaltación' : String(value).slice(0, 120);
  return typeof value === 'string' || typeof value === 'number' ? String(value).slice(0, 120) : 'Actualizado';
}

function displayValue(key: string, value: string | number | boolean) {
  if (key.toLowerCase().includes('role')) return roleLabel(value) ?? String(value);
  if (key.toLowerCase().includes('status')) return statusLabel(value) ?? String(value);
  if (value === true) return 'Sí';
  if (value === false) return 'No';
  return String(value).slice(0, 120);
}

function textValue(value: unknown) {
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, 160) : null;
}

export function roleLabel(value: unknown) {
  return value === 'admin' ? 'Administrador' : value === 'coordinator' || value === 'leader' ? 'Coordinador' : value === 'musician' ? 'Músico' : null;
}

function statusLabel(value: unknown) {
  return value === 'active' ? 'Activo' : value === 'invited' ? 'Invitado' : value === 'suspended' ? 'Suspendido' : null;
}
