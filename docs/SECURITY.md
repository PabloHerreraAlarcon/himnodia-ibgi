# Himnodia IBGI — Seguridad y Control de Acceso

Última revisión técnica: 2026-08-29

> **Nota de alcance**: Este documento describe los controles de acceso y mecanismos de protección implementados en el código fuente actual del repositorio. No constituye una auditoría formal de seguridad, prueba de penetración (*pentest*) ni certificación de ausencia de vulnerabilidades.

---

## Principio fundamental

Los controles de acceso, permisos y el filtrado de información privada se aplican en el backend (servidor y consultas a la base de datos) y no dependen únicamente de la visibilidad de elementos en la interfaz gráfica.

---

## Modelo de Roles y Permisos (RBAC)

El control de acceso está centralizado en `app/permissions.ts` a través de la función `getAccessContext()`, la cual evalúa la sesión activa de Supabase Auth cruzada con el estado (`status`) y rol (`role`) del usuario en la tabla `users` de Cloudflare D1.

| Nivel de Acceso / Rol | Descripción en el sistema | Capacidades comprobadas en backend |
| :--- | :--- | :--- |
| **Público / Anónimo** | Visitantes no autenticados o usuarios sin cuenta activa. | • Consulta canciones con `published = true` y `deleted_at IS NULL`.<br>• Acceso únicamente a recursos con `visibility = 'public'`.<br>• No recibe en la respuesta el campo de notas (`director_notes` en D1 / `directorNotes` en el payload) ni el detalle de participación (`instrumentation` en D1 / `musicians` en el payload). |
| **`musician`**<br>*(Equipo de alabanza)* | Integrantes del equipo de música con cuenta en estado `active`. | • Mismas capacidades de consulta pública.<br>• Acceso a recursos con `visibility = 'private'` mediante solicitud a `/api/resources/[id]`.<br>• Acceso al campo de participación musical (`instrumentation` en D1 / `musicians` en el payload). |
| **`coordinator`**<br>*(Coordinador)* | Líderes y directores de música con cuenta en estado `active`. | • Mismas capacidades que el rol `musician`.<br>• Acceso al campo de notas de dirección (`director_notes` en D1 / `directorNotes` en el payload).<br>• Creación (`POST /api/songs`) y edición (`PATCH /api/songs/[id]`) de canciones y recursos.<br>• Envío a la papelera (`POST /api/songs/[id]/trash`) y restauración (`DELETE /api/songs/[id]/trash`).<br>• Consulta de canciones en papelera (`GET /api/trash`). |
| **`admin`**<br>*(Administrador)* | Administradores de la plataforma con cuenta en estado `active`. | • Mismas capacidades que el rol `coordinator`.<br>• Acceso a la página de administración `/admin`.<br>• Invitación de usuarios (`POST /api/admin/users`) y modificación de roles y estados (`PATCH /api/admin/users`).<br>• Envío de correos de recuperación de contraseña (`POST /api/admin/users/recovery`).<br>• Eliminación definitiva de canciones en papelera (`DELETE /api/songs/[id]`).<br>• Importación masiva por lotes desde Google Drive (`POST /api/admin/import-drive`). |

El calendario de repertorios y ensayos requiere una cuenta activa. Los músicos solo reciben actividades publicadas o realizadas; administradores y coordinadores pueden consultar borradores y crear actividades. La autorización se valida en servidor en `/api/repertoire`.

Los presets de secciones son globales: cualquier integrante activo puede consultarlos junto con el repertorio, pero solo administradores y coordinadores pueden crearlos, aplicarlos o eliminarlos. Las escrituras validan origen y permisos en servidor. La aplicación se rechaza si el programa contiene secciones o alabanzas, evitando reemplazos accidentales.

---

## Mecanismos de seguridad implementados

### 1. Filtrado de datos en el servidor
- En `lib/catalog.ts`, las notas del director (`directorNotes` en el objeto serializado / columna `director_notes` en D1) y la instrumentación detallada (`musicians` en el objeto serializado / columna `instrumentation` en D1) se omiten condicionalmente del payload JSON antes de enviarse al cliente si el usuario no cuenta con los permisos requeridos (`canViewDirectorNotes` o `canViewPrivate`).
- Los enlaces de `song_research_sources` se entregan únicamente a administradores y coordinadores (`canEdit`). El catálogo público no recibe estos datos de trabajo.
- Los recursos marcados como privados (`visibility = 'private'`) se excluyen del listado devuelto al cliente a menos que el usuario posea `canViewPrivate`.

### 2. Control de entrega de recursos privados (Cloudflare R2)
- El endpoint `GET /api/resources/[id]` (`app/api/resources/[id]/route.ts`) consulta la base de datos para comprobar si el recurso solicitado tiene `visibility = 'private'`.
- En caso de ser privado, valida la sesión del usuario mediante `getAccessContext()` y comprueba que cuente con `canViewPrivate`. Si la condición no se cumple, retorna una respuesta HTTP 401 o 403 y no solicita el objeto al bucket Cloudflare R2 (`env.FILES`).
- Para recursos entregados, establece encabezados HTTP de control de caché (`Cache-Control: private, max-age=300` si es privado) y prevención de MIME-sniffing (`X-Content-Type-Options: nosniff`).
- Las fotografías de perfil se entregan únicamente al propietario autenticado mediante `/api/profile/avatar`, con caché privada desactivada. Las escrituras validan origen, tamaño, MIME y firma binaria WebP antes de almacenar.

### 3. Gestión de credenciales y contraseñas
- La autenticación, verificación y almacenamiento de contraseñas se delegan a **Supabase Auth**.
- El esquema actual de Cloudflare D1 no contiene columnas destinadas a almacenar contraseñas ni hashes de contraseñas.
- En el formulario de cambio de contraseña (`app/auth/update-password/route.ts`), se valida en el servidor que la contraseña tenga un mínimo de 10 caracteres (`password.length >= 10`) y coincida con la confirmación antes de enviarla a Supabase (`client.auth.updateUser`).

### 4. Ciclo de invitación y activación
- Los administradores registran integrantes en la tabla `users` de D1 con estado `invited`.
- La ruta `POST /auth/activate` comprueba que el correo exista en `users` y no esté en estado `suspended`.
- Si el usuario es válido, se delega la emisión del enlace de acceso a Supabase Auth mediante `client.auth.signInWithOtp`.
- Al completar la autenticación por primera vez con dicho correo, la función `getAccessContext()` enlaza el `auth_subject` con el `user.id` de Supabase y actualiza el estado a `active`.
- Los usuarios con estado `suspended` no reciben contexto de acceso autorizado en `getAccessContext()`.

### 5. Validación de rutas de redirección
- La función `safeReturnPath()` (`app/auth/server.ts`) valida los parámetros de retorno (`return_to`, `next`):
  1. Exige que la ruta inicie con `/` y rechaza prefijos relativos al protocolo (`//`).
  2. Parsea la URL con una base local fija (`https://himnodia.local`) y comprueba que el origen no cambie.
  3. Rechaza rutas que apunten a rutas de autenticación (`/auth/*` o `/login`).
  4. Ante cualquier error de parseo o discrepancia, retorna de forma predeterminada la ruta raíz `'/'`.

### 6. Registro de eventos en `audit_log`
El código fuente registra formalmente eventos en la tabla `audit_log` para las siguientes acciones comprobadas:
- `song.draft_created`, `song.published`, `song.returned_to_draft`, `song.archived` y `song.archive_restored`: Transiciones privadas y reversibles del ciclo de vida del repertorio.
- `drive.time_signature.backfill`: Aplicación controlada de compases explícitos verificados en los PDF de acordes de Google Drive.
- `song.created`: Creación de un himno y metadatos de recursos (`app/api/songs/route.ts`).
- `song.updated`: Edición de metadatos o recursos de un himno (`app/api/songs/[id]/route.ts`).
- `song.trashed`: Envío de una canción a la papelera (`app/api/songs/[id]/trash/route.ts`).
- `song.restored`: Restauración de una canción desde la papelera (`app/api/songs/[id]/trash/route.ts`).
- `song.deleted_permanently`: Eliminación definitiva de base de datos y R2 (`app/api/songs/[id]/route.ts`).
- `user.invited`: Creación de un registro de usuario invitado (`app/api/admin/users/route.ts`).
- `user.permissions_updated`: Modificación de rol o estado de un integrante (`app/api/admin/users/route.ts`).
- `user.password_recovery_sent`: Envío administrativo de solicitud de recuperación (`app/api/admin/users/recovery/route.ts`).
- `user.profile_updated`, `user.avatar_updated` y `user.avatar_removed`: cambios personales realizados por el integrante autenticado.
- `event_section_preset.created`, `event_section_preset.applied` y `event_section_preset.removed`: creación, uso y eliminación de presets globales del programa, incluyendo nombre y cantidad de secciones sin contenido sensible.
- `drive.import.batch`: Proceso de importación masiva por lotes (`app/api/admin/import-drive/route.ts`).
- `drive.tonality.backfill`: Aplicación de backfill de tonalidades inicial (`db/ensure-schema.ts`).
- `auth.login_succeeded` y `auth.logout`: inicio correcto y cierre voluntario de sesión. No almacenan contraseña, token, cookie, dirección IP ni credenciales.

La consulta del registro completo se limita al rol `admin` en `/admin?section=activity`. La interfaz no muestra el JSON original: traduce las acciones mediante una taxonomía central y solo expone detalles incluidos expresamente en una lista segura. En ediciones de alabanzas muestra diferencias de metadatos, pero letra, reseña y notas privadas se reducen a “añadida”, “actualizada” o “retirada” y nunca se copian al registro. La navegación, las búsquedas y cada visualización de canciones no se registran como auditoría para evitar vigilancia innecesaria y escrituras masivas en D1.

---

## Variables de entorno y configuración sensible

- Las variables con prefijo `NEXT_PUBLIC_*` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`) son expuestas al cliente y no deben contener claves privadas o roles de servicio (*service role keys*).
- Los archivos `.env*` locales están especificados en `.gitignore` para evitar su inclusión en el repositorio Git.

---

## Estado de observaciones de seguridad

La estabilización posterior a la auditoría dejó el siguiente estado:

1. **Validación de origen (`sameOrigin`) — resuelta**:
   - Las operaciones mutables rechazan solicitudes sin una cabecera `Origin` válida y utilizan un helper centralizado.
2. **URLs de redirección — resuelta**:
   - Los enlaces de activación y recuperación priorizan el origen configurado en `NEXT_PUBLIC_SITE_URL` mediante `appUrl()`.
3. **Validación de archivos — reforzada**:
   - Además del MIME y tamaño declarados, los PDF y audios subidos se validan por su firma binaria antes de almacenarse en R2.
4. **Control de tasa de solicitudes (*rate limiting*) — resuelto**:
   - `POST /api/songs`, `PATCH /api/songs/[id]` y la importación administrativa usan el binding `MUTATION_RATE_LIMITER`. El límite se calcula por integrante autenticado y operación, devuelve HTTP 429 con un mensaje visible y evita depender de direcciones IP compartidas.
   - El contador de Cloudflare es local por centro de datos y deliberadamente aproximado; protege recursos costosos, pero no se utiliza como sistema de contabilidad.
5. **Mantenimiento de DDL en tiempo de ejecución — reducido a compatibilidad local**:
   - Si D1 registra la migración vigente, `ensureCatalogSchema()` retorna antes de ejecutar DDL. Solo bases antiguas sin historial de migraciones recorren la inicialización compatible.
   - Los backfills y cambios históricos requieren `ALLOW_RUNTIME_DATA_MAINTENANCE=true` dentro de una ventana controlada y con respaldo.
6. **Cabeceras de seguridad — implementadas**:
   - Las respuestas de aplicación bloquean su inclusión en marcos externos y declaran políticas de tipo de contenido, procedencia, permisos del navegador y transporte HTTPS.
7. **Carga pública del catálogo — acotada**:
   - `/api/songs` entrega por defecto el índice liviano. Las fichas completas requieren el parámetro `detail`, evitando reconstrucciones anónimas del catálogo completo en el Worker.
