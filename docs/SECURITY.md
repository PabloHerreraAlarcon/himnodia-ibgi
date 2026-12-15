# Himnodia IBGI — Seguridad y Control de Acceso

Última revisión documental: 2026-12-15. Ver histórico de auditoría en [AUDITORIA_TECNICA_2026-09-08.md](AUDITORIA_TECNICA_2026-09-08.md) y [REMEDIACION_AUDITORIA_2026-09.md](REMEDIACION_AUDITORIA_2026-09.md).

> **Nota de alcance**: Este documento describe los controles de acceso y mecanismos de protección implementados y verificados en el código fuente actual del repositorio y desplegados en producción. No constituye una certificación formal de ausencia absoluta de vulnerabilidades ni reemplaza una prueba de penetración (*pentest*) externa.

---

## Principio fundamental

Los controles de acceso, permisos, filtrado de información privada y validación de integridad se aplican siempre en el **backend** (Cloudflare Workers y consultas a Cloudflare D1) y nunca dependen únicamente de ocultar elementos en la interfaz gráfica.

---

## Modelo de Roles y Permisos (RBAC)

> **Límite SaaS vigente**: Los roles descritos operan a nivel de **una sola instalación y base de datos D1**. `isAdmin` no es un permiso de operador global ni certifica aislamiento multiiglesia en una base compartida; `getAccessContext()` no incluye contexto de *tenant* por iglesia. No se deben alojar múltiples iglesias en la misma base D1 con los controles actuales. Ver [SAAS_AISLAMIENTO_Y_RETENCION.md](SAAS_AISLAMIENTO_Y_RETENCION.md).

El control de acceso está centralizado en `app/permissions.ts` mediante `getAccessContext()`, que cruza la sesión activa de **Supabase Auth** con el estado (`status`) y rol (`role`) del integrante en la tabla `users` de **Cloudflare D1**.

| Nivel de Acceso / Rol | Descripción | Capacidades verificadas en backend |
| :--- | :--- | :--- |
| **Público / Anónimo** | Visitantes no autenticados o usuarios sin cuenta activa. | • Consulta canciones con `published = 1`, `archived_at IS NULL` y `deleted_at IS NULL`.<br>• Acceso a fuentes bibliográficas públicas (`researchSources`: `title`, `publisher`, `url`, `supports`, `accessedAt`) y recursos con `visibility = 'public'`.<br>• El servidor omite del JSON las notas de dirección (`directorNotes`), las notas internas de fuentes (`notes`) y el detalle de participación (`musicians` / `instrumentation`). |
| **`viewer`** *(Lector)* | Integrantes con cuenta `active` de solo lectura general. | • Sesión autenticada de solo lectura pública.<br>• No accede a recursos privados (`visibility = 'private'`), notas de dirección ni operaciones de edición o administración. |
| **`musician`** *(Equipo de alabanza)* | Integrantes del ministerio con cuenta `active`. | • Mismas capacidades públicas.<br>• Acceso a recursos privados en R2 mediante `GET /api/resources/[id]`.<br>• Acceso al campo de participación musical (`instrumentation` / `musicians`).<br>• Acceso a `/perfil` y a actividades publicadas o finalizadas en `/repertorio`. |
| **`coordinator`** *(Coordinador)* | Líderes y directores de música con cuenta `active`. | • Mismas capacidades que `musician`.<br>• Acceso a notas de dirección (`directorNotes`) y notas internas de fuentes (`notes`).<br>• Creación (`POST /api/songs`), edición (`PATCH /api/songs/[id]`), cambio de estado, envío a papelera (`POST /api/songs/[id]/trash`), restauración (`DELETE /api/songs/[id]/trash`) y consulta de `/api/trash`.<br>• Planificación completa de actividades (incluidos borradores), presets globales, designaciones, confirmación de asistencia/repertorio y consulta de `/estadisticas`. |
| **`admin`** *(Administrador)* | Administradores de la plataforma con cuenta `active`. | • Mismas capacidades que `coordinator`.<br>• Acceso exclusivo a `/admin` (usuarios, roles, registro `audit_log` y seguridad) y `/admin/limpiezas` (revisión de retención R2).<br>• Invitación de integrantes (`POST /api/admin/users`), cambio de roles y suspensión (`PATCH /api/admin/users`) y envío de recuperación de contraseña (`POST /api/admin/users/recovery`).<br>• Eliminación definitiva de canciones desde `/papelera` (`DELETE /api/songs/[id]`, bloqueada si la canción está referenciada en algún repertorio). |

---

## Mecanismos de seguridad implementados y desplegados

### 1. Filtrado de datos en servidor y Política Editorial A12
- En `lib/catalog.ts`, las fuentes documentales bibliográficas (`researchSources`) son públicas para respaldar la historia e himnología (`title`, `publisher`, `url`, `supports`, `accessedAt`).
- Las notas internas de cada fuente (`notes`) y las notas pastorales/de dirección (`directorNotes`) están estrictamente reservadas para `admin` y `coordinator` (`canEdit` / `canViewDirectorNotes`). El backend omite estas propiedades del payload JSON para perfiles no autorizados (`undefined`), garantizando confidencialidad incluso inspeccionando el tráfico de red.
- Los recursos privados (`visibility = 'private'`) se excluyen del listado entregado al cliente si el usuario no posee `canViewPrivate`.
- `/api/songs` entrega por defecto el índice liviano; las fichas completas se solicitan individualmente vía `?detail=`, evitando reconstrucciones masivas anónimas en el Worker.

### 2. Entrega segura de recursos y avatares (Cloudflare R2)
- `GET /api/resources/[id]` (`app/api/resources/[id]/route.ts`) valida sesión y `canViewPrivate` antes de leer cualquier objeto del bucket `env.FILES`. Si no se cumple, responde HTTP `401` o `403` sin tocar R2.
- Establece `Cache-Control: private, max-age=300` para recursos privados y `X-Content-Type-Options: nosniff`.
- Soporta solicitudes condicionales `Range` y `ETag` (`206`, `304`, `416` y `412`) siempre después de validar autorización (`lib/resource-response.ts`).
- **Validación binaria de cargas (`lib/upload-validation.ts`)**: antes de escribir en R2, se comprueban tamaño, MIME declarado y firma binaria (*magic bytes*: `%PDF-`, `ID3`/MPEG, `RIFF...WAVE`, `OggS`, `ftyp` MP4/M4A).
- **Avatares (`/api/profile/avatar`)**: entregados únicamente al propietario autenticado con caché privada desactivada (`profiles/{userId}/avatar.webp`), validando origen, tamaño, MIME y firma binaria WebP.
- **Retención de 30 días sin borrado físico automático**: los flujos editoriales y de eliminación no tienen capacidad de borrado directo en R2; registran manifiestos en `app_meta` (`resource_cleanup_v1:`, `song_file_cleanup_v1:`) auditables en solo lectura desde `/admin/limpiezas` (`lib/cleanup-review.ts`).

### 3. Identidad, contraseñas y revocación multi-dispositivo
- La autenticación, verificación y almacenamiento de contraseñas se delegan por completo a **Supabase Auth** (`@supabase/ssr`). Cloudflare D1 no almacena contraseñas ni hashes.
- El cambio de contraseña (`app/auth/update-password/route.ts`) valida en servidor longitud mínima de 10 caracteres y confirmación coincidente.
- **Invitación y activación**: el administrador registra al usuario en D1 como `invited`; `POST /auth/activate` verifica existencia y que no esté `suspended`, delegando el envío OTP a Supabase. Al ingresar por primera vez, `getAccessContext()` vincula `auth_subject` con el UUID de Supabase y activa la cuenta.
- **Revocación en tiempo real multi-dispositivo**: como el estado (`status`) y el rol (`role`) se evalúan contra D1 en cada petición, una suspensión o degradación de rol corta o ajusta los permisos inmediatamente en todos los dispositivos activos sin esperar la expiración del JWT.

### 4. Protección CSRF, redirecciones y cabeceras HTTP
- **Validación de origen (`sameOrigin`)**: todas las mutaciones (`POST`, `PATCH`, `PUT`, `DELETE`), incluidos `/auth/logout` y `/auth/recovery-session`, exigen cabecera `Origin` coincidente con el origen de la solicitud.
- **URLs canónicas (`appUrl`)**: los enlaces de activación y recuperación priorizan `NEXT_PUBLIC_SITE_URL`.
- **Anti open-redirect (`safeReturnPath`)**: exige rutas relativas iniciadas con `/`, rechaza prefijos relativos al protocolo (`//`), esquemas externos (`javascript:`, `data:`) y bucles hacia `/login` o `/auth/*`.
- **Cabeceras de seguridad (`proxy.ts`)**: aplicadas en el borde a todas las respuestas de la aplicación:
  - `Content-Security-Policy: frame-ancestors 'none'`
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`

### 5. Control de tasa (*Rate Limiting*) y concurrencia optimista
- **Rate Limiting (`lib/mutation-rate-limit.ts`)**: `POST /api/songs` y `PATCH /api/songs/[id]` utilizan el binding `env.MUTATION_RATE_LIMITER` (**20 solicitudes cada 60 segundos** por clave `${memberId}:${operation}`), evitando bloqueos injustos por IP compartida y devolviendo HTTP `429`.
- **Anti-sobrescritura (migraciones `0019`–`0021` aplicadas en local y producción)**:
  - `ministry_events.designation_write_token` (`lib/save-designations.ts`)
  - `ministry_events.attendance_write_token` (`lib/save-attendance.ts`)
  - `songs.edit_token` + trigger SQL `songs_invalidate_edit_token` (`lib/song-write-guard.ts`)
  - Las escrituras condicionan el lote atómico D1 a la revisión esperada y devuelven `409 Conflict` o `428 Precondition Required` ante ediciones simultáneas, protegiendo los datos sin pérdida silenciosa.

### 6. Protecciones de esquema, dependencias y respaldos (BDR)
- **Bloqueo DDL en producción**: `ensureCatalogSchema()` (`db/ensure-schema.ts`) retorna inmediatamente si la migración vigente está registrada y rechaza cualquier reconstrucción de tablas o carga de semillas fuera de `NODE_ENV=development`. Los backfills históricos requieren `ALLOW_RUNTIME_DATA_MAINTENANCE=true` explícito.
- **Dependencias y runtime**: `next@16.3.6` (0 vulnerabilidades críticas). En producción, la aplicación se ejecuta en V8 isolates de Cloudflare Workers (`nodejs_compat`), sin exponer un servidor Node.js ni el endpoint de optimización AVIF.
- **Respaldos verificables (BDR)**: el workflow `.github/workflows/bdr-production-manual.yml` separa estrictamente credenciales (`CLOUDFLARE_D1_TOKEN` solo para exportación de lectura y credenciales R2 aisladas para escritura inmutable `If-None-Match: *` en `himnodia-bdr-backups`), verifica integridad con 9 pruebas de *Quick Restore* en SQLite aislado y revalida SHA-256 tras la subida.

### 7. Registro de eventos en `audit_log`
Se registran de forma persistente los cambios de estado y accesos relevantes (sin almacenar contraseñas, tokens, cookies, IPs ni texto completo de letras o notas privadas):
- **Ciclo editorial**: `song.draft_created`, `song.created`, `song.updated`, `song.published`, `song.returned_to_draft`, `song.archived`, `song.archive_restored`, `song.trashed`, `song.restored`, `song.deleted_permanently`.
- **Usuarios y accesos**: `user.invited`, `user.permissions_updated`, `user.password_recovery_sent`, `user.profile_updated`, `user.avatar_updated`, `user.avatar_removed`, `auth.login_succeeded`, `auth.logout`.
- **Repertorio y presets**: `event_section_preset.created`, `event_section_preset.applied`, `event_section_preset.removed` y eventos de actividad.
- **Mantenimiento histórico**: `drive.tonality.backfill`, `drive.time_signature.backfill`, `drive.import.batch` (solo lectura histórica).

La consulta completa en `/admin?section=activity` exige rol `admin`, pagina de 50 en 50 y traduce cada registro mediante una lista segura en `lib/audit.ts`.

---

## Variables de entorno y secretos

- Las variables `NEXT_PUBLIC_*` (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`) son públicas en build-time y **nunca** deben contener llaves privadas ni `service_role`.
- Los archivos `.env*` están ignorados en `.gitignore`.
- Los secretos de CI/BDR residen exclusivamente en GitHub Secrets con alcance acotado al paso que los requiere.

---

## Verificación automatizada de seguridad

Los controles descritos se verifican en cada PR y push a `main` mediante `pnpm run check` (`.github/workflows/quality.yml`), incluyendo:
- `scripts/role-matrix-security.test.mjs` (matriz RBAC completa, rol `viewer`, revocación multi-dispositivo, `safeReturnPath`, `sameOrigin` y política editorial A12).
- `scripts/security-baseline.test.mjs` (cabeceras de seguridad, R2, logout POST, bloqueo DDL en producción).
- Suites de concurrencia, integridad D1/R2 y retención de 30 días (`test:remediation` y `test:remediation-integration`).
