# Himnodia IBGI — Modelo de datos

Última revisión técnica: 2026-09-02

## Motor y configuración

- **Motor**: Cloudflare D1, base de datos SQL basada en SQLite gestionada por Cloudflare
- **ORM**: Drizzle ORM (`drizzle-orm/sqlite-core`, `drizzle-orm/d1`)
- **Archivos de referencia**: `db/schema.ts` y `db/ensure-schema.ts`

---

## Tablas y esquemas comprobados

### 1. `users` (Usuarios y miembros del equipo)
Almacena los usuarios autorizados para acceder a los recursos privados y áreas administrativas.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` | Identificador único del usuario (o prefijo `invite:`). |
| `auth_subject` | `TEXT` | `UNIQUE` | UUID del usuario en Supabase Auth (`user.id`). |
| `email` | `TEXT` | `NOT NULL`, `UNIQUE` | Correo electrónico en minúsculas. |
| `first_name` | `TEXT` | `NOT NULL` | Nombre de pila. |
| `last_name` | `TEXT` | `NOT NULL` | Apellido. |
| `age` | `INTEGER` | Legado, opcional | Campo histórico conservado por compatibilidad; la aplicación ya no lo modifica. |
| `birth_date` | `TEXT` (`AAAA-MM-DD`) | Opcional | Fecha de nacimiento; la edad visible se calcula automáticamente. |
| `musical_code` | `TEXT` | Único cuando está informado | Nomenclatura breve utilizada en las designaciones. |
| `instruments` | `TEXT` (JSON) | Opcional | Capacidades musicales declaradas por el integrante. |
| `status` | `TEXT` | `NOT NULL`, `DEFAULT 'invited'` | Estado de la cuenta: `'active'`, `'invited'`, `'suspended'`. |
| `role` | `TEXT` | `NOT NULL`, `DEFAULT 'musician'` | Rol asignado: `'admin'`, `'coordinator'`, `'musician'`. |
| `created_at` | `INTEGER` (Timestamp) | `NOT NULL` | Fecha de creación/invitación. |
| `last_login_at` | `INTEGER` (Timestamp) | Opcional | Fecha del último ingreso registrado. |

**Índices**:
- `idx_users_email` (Único sobre `email`)
- `idx_users_auth_subject` (Único sobre `auth_subject`)
- `idx_users_musical_code` (Único sobre la nomenclatura normalizada cuando no existen duplicados)

---

### 2. `songs` (Catálogo de himnos y canciones)
Contiene la información musical, himnológica, histórica y el contenido de las letras.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador numérico de la canción. |
| `title` | `TEXT` | `NOT NULL` | Título del himno o canción. |
| `original_title`| `TEXT` | Opcional | Título en su idioma original (ej. inglés). |
| `year_written` | `INTEGER` | Opcional | Año numérico de composición. |
| `year_label` | `TEXT` | Opcional | Etiqueta de periodo (ej. "Siglo XX"). |
| `author` | `TEXT` | `NOT NULL` | Nombres de autores concatenados por coma (copia desnormalizada). |
| `translator` | `TEXT` | Opcional | Nombre del traductor o equipo de traducción. |
| `category` | `TEXT` | `NOT NULL` | Categoría: `'hymn'`, `'worship'`, `'exaltation'` (o legacy `'praise'`). |
| `theme` | `TEXT` | Opcional | Temáticas concatenadas (copia desnormalizada). |
| `history` | `TEXT` | Opcional | Reseña histórica y contexto de origen. |
| `director_notes`| `TEXT` | Opcional | Notas exclusivas para liderazgo (`coordinator` / `admin`). |
| `instrumentation`| `TEXT`| Opcional | Participación sugerida: `"Músicos"`, `"Instrumentistas"`, `"Voces + piano"`. |
| `scripture` | `TEXT` | Opcional | Citas bíblicas relacionadas (ej. "Apocalipsis 4:8"). |
| `musical_key` | `TEXT` | Opcional | Tonalidad musical (ej. `"C"`, `"Dm"`, `"F♯"`). |
| `time_signature` | `TEXT` | Opcional | Compás musical verificado (ej. `"3/4"`, `"4/4"`, `"6/8"`). |
| `bpm` | `INTEGER` | Opcional | Tempo en pulsaciones por minuto (30–260). |
| `lyrics` | `TEXT` | `NOT NULL` | Letra completa con secciones y estrofas. |
| `youtube_url` | `TEXT` | Opcional | Enlace a video de referencia en YouTube. |
| `published` | `INTEGER` (Boolean) | `NOT NULL`, `DEFAULT 0` | Si la canción está visible públicamente. |
| `created_by` | `TEXT` | `REFERENCES users(id)` | Usuario que creó el registro. |
| `created_at` | `INTEGER` (Timestamp) | `NOT NULL` | Fecha de creación. |
| `updated_by` | `TEXT` | `REFERENCES users(id)` | Último usuario que modificó el registro. |
| `updated_at` | `INTEGER` (Timestamp) | Opcional | Fecha de última modificación. |
| `archived_by` | `TEXT` | `REFERENCES users(id)` | Usuario que archivó el himno. |
| `archived_at` | `INTEGER` (Timestamp) | Opcional | Fecha de archivo; excluye el himno del repertorio activo. |
| `archive_reason` | `TEXT` | Opcional | Motivo breve y privado del archivo. |
| `deleted_by` | `TEXT` | `REFERENCES users(id)` | Usuario que envió el himno a la papelera. |
| `deleted_at` | `INTEGER` (Timestamp) | Opcional | Fecha de envío a papelera (*soft delete*). |

**Índices**:
- `idx_songs_published_created_at` (`published`, `created_at`)
- `idx_songs_deleted_at_created_at` (`deleted_at`, `created_at`)

---

### 3. `contributors` (Autores, compositores y colaboradores)
Catálogo normalizado de autores, traductores, compositores y arreglistas asociados al repertorio.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único del colaborador. |
| `name` | `TEXT` | `NOT NULL`, `UNIQUE` | Nombre canónico del colaborador. |
| `display_name` | `TEXT` | Opcional | Nombre para visualización si difiere. |
| `notes` | `TEXT` | Opcional | Notas biográficas o de contexto. |

**Índices**:
- `idx_contributors_name` (Único sobre `name`)

---

### 4. `song_contributors` (Relación Canción ↔ Colaboradores)
Tabla intermedia N:M que asocia colaboradores a un himno especificando su rol.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `song_id` | `INTEGER` | `NOT NULL`, `REFERENCES songs(id) ON DELETE CASCADE` | ID de la canción. |
| `contributor_id`| `INTEGER`| `NOT NULL`, `REFERENCES contributors(id) ON DELETE CASCADE`| ID del colaborador. |
| `role` | `TEXT` | `NOT NULL` | Rol: `'author'`, `'translator'`, `'composer'`, `'arranger'`. |
| `position` | `INTEGER` | `NOT NULL`, `DEFAULT 0` | Orden de visualización en la autoría. |

**Clave primaria compuesta**: `(song_id, contributor_id, role)`

---

### 5. `themes` (Temáticas teológicas)
Catálogo normalizado de temas bíblicos y doctrinales.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único del tema. |
| `name` | `TEXT` | `NOT NULL`, `UNIQUE` | Nombre descriptivo del tema. |
| `slug` | `TEXT` | `NOT NULL`, `UNIQUE` | Identificador URL-friendly. |

**Índices**:
- `idx_themes_name` (Único sobre `name`)
- `idx_themes_slug` (Único sobre `slug`)

---

### 6. `song_themes` (Relación Canción ↔ Temas)
Tabla intermedia N:M para asignar temáticas teológicas a un himno.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `song_id` | `INTEGER` | `NOT NULL`, `REFERENCES songs(id) ON DELETE CASCADE` | ID de la canción. |
| `theme_id` | `INTEGER` | `NOT NULL`, `REFERENCES themes(id) ON DELETE CASCADE` | ID del tema. |

**Clave primaria compuesta**: `(song_id, theme_id)`

---

### 7. `resources` (Recursos asociados a las canciones)
Archivos adjuntos (partituras, audios, acordes) subidos a Cloudflare R2 o enlazados a Google Drive.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador único del recurso. |
| `song_id` | `INTEGER` | `NOT NULL`, `REFERENCES songs(id) ON DELETE CASCADE` | ID de la canción relacionada. |
| `kind` | `TEXT` | `NOT NULL` | Tipo de recurso: `'score'`, `'chords'`, `'audio'`, `'video'`. |
| `label` | `TEXT` | `NOT NULL` | Título o descripción del recurso (ej. "Partitura SATB"). |
| `visibility` | `TEXT` | `NOT NULL`, `DEFAULT 'private'` | Visibilidad: `'public'` o `'private'`. |
| `object_key` | `TEXT` | Opcional | Clave del archivo si está alojado en Cloudflare R2. |
| `external_url` | `TEXT` | Opcional | URL externa del recurso; actualmente utilizada principalmente para recursos alojados en Google Drive. |
| `mime_type` | `TEXT` | Opcional | Tipo MIME del archivo (ej. `application/pdf`, `audio/mpeg`). |
| `created_at` | `INTEGER` (Timestamp) | `NOT NULL` | Fecha de creación del recurso. |

**Índices**:
- `idx_resources_song_id` (Sobre `song_id`)

---

### 8. `song_research_sources` (Fuentes de investigación)

Conserva la evidencia documental asociada a una propuesta de investigación himnológica.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador de la fuente. |
| `song_id` | `INTEGER` | `REFERENCES songs(id) ON DELETE CASCADE` | Himno investigado. |
| `title` | `TEXT` | `NOT NULL` | Título reconocible de la página, ficha o publicación. |
| `publisher` | `TEXT` | Opcional | Institución o publicación responsable. |
| `url` | `TEXT` | `NOT NULL` | Enlace HTTPS consultado. |
| `supports` | `TEXT` | `NOT NULL` | Campos o afirmaciones respaldados por la fuente. |
| `notes` | `TEXT` | Opcional | Discrepancias, límites o advertencias editoriales. |
| `accessed_at` | `INTEGER` | `NOT NULL` | Fecha de consulta. |
| `created_at` | `INTEGER` | `NOT NULL` | Fecha de incorporación al sistema. |

**Índice**: `idx_song_research_sources_song_id` sobre `song_id`.

### 9. `audit_log` (Registro de auditoría)
Registro persistente de acciones auditables realizadas en la aplicación.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Identificador del evento de auditoría. |
| `actor_id` | `TEXT` | `REFERENCES users(id)` | Usuario que ejecutó la acción. |
| `action` | `TEXT` | `NOT NULL` | Acción (ej. `'song.created'`, `'song.trashed'`, `'user.invited'`). |
| `entity_type` | `TEXT` | `NOT NULL` | Tipo de entidad afectada (ej. `'song'`, `'user'`, `'catalog'`). |
| `entity_id` | `TEXT` | Opcional | ID de la entidad involucrada. |
| `details` | `TEXT` (JSON) | Opcional | Metadatos y detalles de la acción en formato JSON. |
| `created_at` | `INTEGER` (Timestamp) | `NOT NULL` | Fecha y hora del evento. |

**Índices**:
- `idx_audit_log_created_at` (`created_at`)
- `idx_audit_log_actor_created_at` (`actor_id`, `created_at`)
- `idx_audit_log_action_created_at` (`action`, `created_at`)
- `idx_audit_log_entity` (`entity_type`, `entity_id`)

El panel administrativo consume este registro con paginación de 50 filas. Las vistas de canciones y las búsquedas no escriben en esta tabla; se reserva para acciones que modifican estado y eventos de acceso relevantes.

Las ediciones nuevas de una alabanza guardan en `details.changes` una lista acotada de campos modificados. Los metadatos públicos pueden conservar valores anterior y nuevo. Los campos de contenido (`lyrics`, `history`, `directorNotes`, fuentes y referencia audiovisual) solo conservan indicadores de presencia para informar “añadido”, “actualizado” o “retirado”; no duplican su contenido en auditoría. `details.resources` resume cantidades añadidas, actualizadas o retiradas.

---

### 10. `app_meta` (Metadatos y control de tareas internas)
Tabla clave-valor utilizada para registrar flags de semillas, backfills y otras tareas internas de mantenimiento.

| Columna | Tipo SQLite / Drizzle | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `key` | `TEXT` | `PRIMARY KEY` | Clave única del metadato (ej. `'catalog_seed_v1'`, `'drive_tonalities_v1'`). |
| `value` | `TEXT` | `NOT NULL` | Valor o JSON de control asociado. |

### 11. Planificación de cultos, conferencias y ensayos

La planificación musical utiliza tablas aditivas que no modifican los registros existentes del catálogo:

- `ministry_events`: actividad principal con tipo (`service`, `conference`, `rehearsal`), fecha, horario, lugar, estado y responsables.
- El tipo adicional `special` identifica actividades especiales con nombre libre obligatorio (por ejemplo, un aniversario). Utiliza las mismas tablas y relaciones. La columna `kind` ya es TEXT sin restricción CHECK de tipos: esta ampliación no necesita migración SQL ni reescribir filas. Los tipos y etiquetas se centralizan en `lib/event-kinds.ts`.
- `event_sections`: separadores visuales ordenados dentro del programa, como bienvenida, oración, locución, lectura bíblica, sermón u ofrenda. No contienen canciones.
- `event_section_presets`: hasta cinco configuraciones globales, ordenadas por `slot` y disponibles para todo el equipo. El nombre normalizado es único y cada registro conserva quién lo creó o actualizó.
- `event_section_preset_items`: tipo, nombre visible y posición de cada sección del preset. No guarda alabanzas, músicos, designaciones ni distribución; sus filas se eliminan en cascada al retirar el preset.
- `event_songs`: himnos publicados que ocupan posiciones independientes dentro de la misma secuencia del programa. `section_id` se conserva solamente para compatibilidad con registros iniciales y no se utiliza al añadir nuevos himnos.
- `event_assignments`: músicos convocados por rol. `electric_guitar` y `acoustic_guitar` son roles independientes.
- `event_song_assignments`: puestos instrumentales y voces asignados a cada alabanza; las voces se limitan de 1 a 4 y la primera dirige.
- `event_song_settings`: cantidad de voces y opción de instrumentistas diferentes por alabanza.
- `event_attendance`: un registro por actividad e integrante musical, identificado por la clave compuesta `event_id + user_id`. El estado admite `pending`, `present`, `late`, `absent` o `excused`, y conserva quién realizó la última actualización.
- `event_song_outcomes`: un resultado por fila de `event_songs`. El estado admite `pending`, `performed` o `skipped`, conserva quién lo registró y se elimina en cascada si se retira esa alabanza del programa.
- La distribución visual reutiliza `event_assignments`: los roles de familia instrumental y su `position` representan cada puesto sin duplicar la convocatoria en otra tabla.
- `rehearsal_targets`: cultos o conferencias futuras preparados por un ensayo.
- `rehearsal_studies`: título, resumen, transcripción y enlace de Google Forms del estudio bíblico de un ensayo.
- `study_materials`: presentaciones, documentos, transcripciones o enlaces asociados al estudio.

`event_songs` referencia `songs.id` y no guarda una tonalidad paralela. La tonalidad visible siempre procede de `songs.musical_key`; cualquier corrección debe realizarse en la ficha del himno.

### Conservación al editar un repertorio

- Publicar, volver a borrador, renombrar o reordenar elementos no elimina designaciones.
- Eliminar una sección conserva las alabanzas y las deja sin sección mediante `section_id = NULL`.
- Retirar una alabanza elimina únicamente su fila de `event_songs`; por integridad referencial también se eliminan solamente sus designaciones y ajustes específicos.
- Eliminar la actividad completa es la única operación que elimina todo el programa y sus designaciones. Requiere confirmación explícita con `BORRAR`.
- Guardar designaciones utiliza una operación atómica y una revisión de concurrencia. Si otra pestaña guardó cambios después de cargar el editor, el servidor responde con conflicto y exige recargar en vez de sobrescribir silenciosamente.
- Duplicar una actividad conserva intacta la original y copia el programa; las designaciones no se copian automáticamente.
- Aplicar un preset se permite únicamente sobre un programa completamente vacío. La operación crea todas sus secciones en un lote atómico y nunca reemplaza contenido existente.
- Finalizar una actividad exige que todas sus alabanzas tengan un resultado distinto de `pending`; no exige cerrar la asistencia. Los estados de `event_attendance` pueden completarse o corregirse de forma independiente después del cierre del repertorio.

---

## Políticas de borrado

- **Canciones (songs)**: Se implementa *soft delete* mediante las columnas `deleted_at` y `deleted_by`. Las consultas del catálogo general excluyen registros con `deleted_at IS NOT NULL`. La eliminación física (*hard delete*) solo está permitida para el rol `admin` desde `/papelera` para canciones previamente enviadas a la papelera, eliminando en cascada sus relaciones y los archivos físicos en R2.
- **Ciclo de vida**: `published = 0` con `archived_at IS NULL` representa un borrador; `published = 1` con `archived_at IS NULL` representa el repertorio activo; `archived_at IS NOT NULL` representa el archivo histórico. Archivar y restaurar son operaciones reversibles y diferentes de la papelera.
- **Compases verificados**: el backfill `drive_time_signatures_v1` completa únicamente `time_signature` vacío, exige coincidencia simultánea de ID y título y conserva en `app_meta` el resumen de la revisión de 184 PDF de acordes de Drive.
- **Relaciones intermedias y recursos**: Configurados con `ON DELETE CASCADE` en las claves foráneas hacia `songs.id`.

## Mantenimiento de datos

Los backfills editoriales históricos permanecen disponibles por compatibilidad, pero no se ejecutan durante tráfico normal. Solo pueden habilitarse temporalmente con `ALLOW_RUNTIME_DATA_MAINTENANCE=true` dentro de una ventana de mantenimiento controlada y después de crear un respaldo de D1. El valor normal y recomendado es `false`.

Cuando `d1_migrations` confirma la migración vigente, `ensureCatalogSchema()` termina inmediatamente y no ejecuta DDL con tráfico normal. La inicialización compatible solo se conserva para bases locales antiguas sin historial de migraciones.

La sincronización operativa local→producción se genera con `scripts/build-operational-sync.mjs`. El proceso exige una instantánea remota, comprueba integridad y claves foráneas, mapea el administrador remoto y emite exclusivamente inserciones controladas y actualizaciones explícitas de ciclo de vida.

La sincronización editorial local→producción se audita con `scripts/build-catalog-metadata-sync.mjs`. Requiere una instantánea SQL remota y produce un archivo idempotente que solo completa campos bibliográficos vacíos y fuentes documentales ausentes. Los conflictos se informan y se conserva siempre el valor de producción. No modifica letras, ciclo de vida, integrantes, autenticación, actividades, repertorios, designaciones ni recursos. Antes de aplicarla se debe exportar D1; `scripts/apply-d1-sql-batches.mjs` ejecuta el resultado en lotes que respetan cadenas SQL multilínea.

## Fotografías de perfil

Las fotografías no añaden columnas ni tablas a D1. Se guardan en R2 con la clave estable `profiles/{userId}/avatar.webp`; por ello una actualización reemplaza el objeto anterior y no afecta repertorios, designaciones ni relaciones del usuario.
