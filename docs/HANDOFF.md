# Continuación operativa — 2026-09-29

Para cualquier agente, sin depender del chat. Leer AGENTS.md completo y PROJECT_STATE.md.

## Estado actual: Distribución en 2 columnas en Actividades y aviso sobrio en Resumen

1. **Aviso sobrio en Resumen (`UnclosedAlertBanner`)**:
   - En la pestaña `Resumen`, se reemplazó el listado intrusivo por un banner compacto y limpio que avisa si existen actividades pasadas sin cerrar y enlaza directamente con `[ Ver en Actividades → ]`.
2. **Pestaña Actividades en dos columnas (`EventsView`)**:
   - **Columna izquierda (`RecentEventsCard`)**: Historial de cultos cerrados con título, fecha, cantidad de alabanzas y número de presentes. Cabecera con etiqueta de conteo `X finalizadas`.
   - **Columna derecha (`UnclosedEventsCard`)**: Actividades pasadas sin confirmación real. Cabecera con conteo `X pendientes`. Cada fila cuenta con ícono circular ámbar (`Clock`), fecha y alabanzas en una sola línea, etiqueta de estado (`Publicado` / `Borrador`) y botón de acción fijo verde Himnodia `Confirmar →` (enlace directo a `/repertorio/[fecha-id]/confirmar`).
3. **Pestaña Alabanzas (`SongUsageExplorer`)**:
   - Pastilla de aviso discreta en la cabecera que enlaza a la pestaña Actividades.
4. **Validaciones**:
   - 396 pruebas unitarias pasadas con 0 fallos (`scripts/unclosed-events-notice.test.mjs` incluida).
   - `typecheck` y `lint`: 0 errores.
   - `build`: 54 rutas generadas en 1.7s.
5. **Despliegue a Producción (Cloudflare Workers)**:
   - Git commit: `2e931fc` (`feat(statistics): mostrar aviso sobrio en resumen y actividades sin cerrar en 2 columnas`).
   - GitHub: rama `main` sincronizada con remoto `github`.
   - Worker publicado con éxito (Version ID: `648d30b2-c5fa-41ad-880f-cb87c491af93`).
   - Smoke test: `GET https://ibgi.himnodia.cl/` -> HTTP 200 OK.


1. **Persistencia obligatoria de designaciones antes de publicar (`event-planner.tsx`)**:
   - **Causa raíz del incidente en producción**: El botón `[ Publicar ]` llamaba directamente a `changeStatus('publish')`, ejecutando únicamente `PATCH /api/repertoire/[id]` con `{ action: 'publish' }` y navegando inmediatamente al calendario. Las designaciones instrumentales (base y por canción), las voces y la distribución de puestos permanecían en el estado de React y nunca se guardaban vía `PUT /api/repertoire/[id]/designations`, descartándose en la navegación.
   - **Solución implementada**: `saveAllAndExit({ publishAfter: true })` ahora guarda secuencialmente todas las designaciones y la distribución antes de invocar la acción de publicar. Si el guardado de designaciones falla por cualquier motivo (ej. conflicto concurrente), el proceso se detiene inmediatamente, reporta el error en pantalla y nunca cambia el estado a publicado ni abandona la página.
2. **Clarificación y jerarquía visual de botones de cabecera**:
   - En estado **Borrador (`draft`)**:
     - Botón secundario: `[ Guardar borrador ]` (persiste designaciones y conserva el culto en borrador).
     - Botón primario: `[ Publicar repertorio ]` (persiste designaciones y publica el repertorio para todo el equipo).
   - En estado **Publicado (`published`)**:
     - Botón único primario: `[ Guardar cambios ]`.
3. **Protección contra pérdida de datos y estado sucio (`isDirty`)**:
   - Se rastrean en tiempo real los cambios no guardados en equipo instrumental base, conteo y asignación de voces, excepciones instrumentales, pegado desde portapapeles y distribución en escenario.
   - Indicador visual `Cambios sin guardar` junto a la etiqueta de estado de la actividad.
   - Botón `← Calendario` interceptado: si hay cambios pendientes, abre un `ConfirmationDialog` modal advirtiendo del descarte accidental.
   - Event listener `beforeunload` en el navegador para evitar cierre de pestaña o recarga accidental mientras existan cambios sin guardar.
   - Enlace contextual de edición de alabanza (`SongRow`) configurado con `target="_blank"` para no abandonar la planificación en curso.
   - Acción `Volver a borrador` en el menú de opciones ahora guarda designaciones pendientes antes de cambiar el estado a borrador.
4. **Validaciones**:
   - `pnpm run check`: pasando el 100% de la suite CI.
   - `eslint`: 0 errores, 0 advertencias (`setIsDirty` integrado en deps de `useCallback` y limpieza de import no utilizado en `/admin`).
   - 393 pruebas pasadas con 0 fallos (incluyendo 3 pruebas nuevas de persistencia y publicación en `scripts/designation-editor-save.test.mjs`).
   - `tsc`: 0 errores.
   - `vinext build`: 54 rutas compiladas con éxito.
3. **Pestaña y etiqueta «Sobre la alabanza»**:
   - Actualizada la pestaña en la biblioteca (`app/library-client.tsx`) y el formulario (`app/hymnos/nuevo/hymn-form.tsx`) de *«Sobre el himno»* a *«Sobre la alabanza»* para abarcar con precisión canciones de categoría adoración, exaltación e himno.
4. **Nota documental permanente y recursos diversos**:
   - Removida la condición `{selected.history && ...}` en la pestaña «Sobre la alabanza»: el cuadro de advertencia de Nota documental ahora se muestra en todas las alabanzas, incluso si la reseña narrativa aún no ha sido redactada.
   - Actualizado el encabezado de la pestaña de recursos a «Letras, acordes, partituras y audios» y el texto de estado vacío a «esta alabanza».
5. **Normalización de términos a «canción» para evitar ambigüedad con el tipo himno**:
   - Botón superior de la biblioteca: `＋ Añadir canción`.
   - Menú contextual de la ficha: `Editar canción` y `Archivar canción`.
   - Formulario editorial (`hymn-form.tsx`): `Ficha de la canción`, `Identidad de la canción`, `Nombre de la canción *`, `Publicar canción` y avisos asociados.
   - Panel de administración (`/admin`): accesos directos y métricas a `Canciones activas`, `Canciones en preparación` y `Canciones conservadas`.
   - Diálogos y confirmaciones en Borradores, Archivo, Papelera y Calendario actualizados a «canción / canciones».
6. **Validaciones**:
   - 390 pruebas pasadas sin fallos.
   - `eslint`: 0 errores.
   - `tsc`: 0 errores.
   - `vinext build`: 54 rutas compiladas con éxito.
3. **Respaldo Integral Previo de Producción capturado y verificado**:
   - Archivo: `backups/d1-production-pre-deploy-20260925-212944.sql` (1.28 MB, 5.116 líneas de SQL).
   - Contiene la totalidad de los datos productivos (himnos, usuarios, eventos, asistencias, historial) verificado en local antes de cualquier alteración en la nube.
4. **Migraciones aditivas 0019 a 0022 aplicadas en Cloudflare D1**:
   - `0019_designation_write_token.sql`: token anti-sobrescritura para asignaciones de músicos.
   - `0020_attendance_write_token.sql`: token anti-sobrescritura para asistencia musical.
   - `0021_song_edit_token.sql`: token y trigger de invalidación para edición de canciones.
   - `0022_active_songs_title_index.sql`: índice compuesto `idx_songs_active_title` para aceleración del catálogo.
   - Verificación remota: `wrangler d1 migrations list` reporta cero migraciones pendientes. Cero datos perdidos o reescritos.
5. **Despliegue del Worker en Cloudflare Workers**:
   - Compilación: `vinext build` (Vite 8.2.2) completada exitosamente para las 54 rutas.
   - Despliegue: `himnodia-ibgi` publicado con éxito (Version ID: `202f73a6-0634-4ef5-a534-340754f45ff7`).
   - Assets estáticos y chunks de cliente subidos y validados en producción.
5. **Smoke Tests de Producción aprobados**:
   - `GET https://ibgi.himnodia.cl/`: HTTP 200 OK.
   - Servidor local en segundo plano: `pnpm dev --port 3000` activo para desarrollo continuo.

## Siguiente bloque / tareas recomendadas

1. **Verificación funcional por parte del usuario**:
   - Ingresar a `https://ibgi.himnodia.cl/` en el navegador.
   - Probar el nuevo menú desplegable de IBGI.
   - Confirmar la asistencia de una actividad en producción para comprobar que el aviso rojo desapareció en la nube tal como en local.
2. **Monitoreo inicial**:
   - Revisar métricas en Cloudflare Dashboard en las próximas 24 horas (CPU time < 5ms, cache hits > 80%).

## Límites y garantías preservadas

- Base de datos de producción intacta con respaldo íntegro resguardado en `backups/`.
- Cero borrado físico automático en R2.
- Repositorio Git limpio en `main`.

