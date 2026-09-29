# Continuación operativa — 2026-09-29

Para cualquier agente, sin depender del chat. Leer AGENTS.md completo y PROJECT_STATE.md.

## Estado actual: Botones 2×2 en calendario, enlaces a alabanzas en repertorio y pestaña «Sobre la alabanza»

1. **Cuadrícula 2×2 en acciones del calendario (`/repertorio`)**:
   - Reordenados los botones a una cuadrícula uniforme de 2 filas × 2 columnas:
     - Fila superior: `[ Ver repertorio ]` y `[ Confirmar asistencia y repertorio ]`.
     - Fila inferior: `[ Editar contenido ]` y `[ ··· Más acciones ]`.
   - Soporte automático para expandirse a ancho completo cuando hay un solo botón visible.
2. **Alabanzas clickeables en repertorios publicados**:
   - Títulos de canciones en fichas de repertorio y planificador ahora son interactivos y navegan en la misma pestaña hacia `/?song=db-${id}#biblioteca`.
   - Incorporada la página canónica `app/hymnos/[id]/page.tsx` para redirigir accesos directos a `/hymnos/db-[id]` hacia la biblioteca con la alabanza abierta, eliminando errores 404.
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
   - Despliegue: `himnodia-ibgi` publicado con éxito (Version ID: `a57e6a89-7a87-46e3-b008-a196060f3503`).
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

