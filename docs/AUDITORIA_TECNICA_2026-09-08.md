# Auditoría técnica de Himnodia — 8 de septiembre de 2026

## Alcance y dictamen

**Informe de diagnóstico inicial, conservado como evidencia histórica.** Las afirmaciones de falta de acceso y ausencia de correcciones de este informe describen el inicio de la auditoría. El acceso productivo se recuperó posteriormente y hay correcciones locales verificadas. Consultar [estado actual de remediación](REMEDIACION_AUDITORIA_2026-09.md) para resultados vigentes; no interpretar los hallazgos originales como prueba de que el código local sigue idéntico.

Revisión estática del checkout `3a8286d`, ejecución del pipeline local y análisis de dependencias. Solo se modificó documentación. No se hicieron migraciones, correcciones funcionales, commits, despliegues ni escrituras productivas.

**Hay deuda técnica y riesgos funcionales relevantes. No se certifica todavía la integridad de producción ni el funcionamiento completo de la plataforma.** La consulta remota de D1 fue rechazada por falta de autenticación de Wrangler. No se obtuvieron conteos actuales, `foreign_key_check`, inventario R2 ni métricas de consumo. La auditoría integral queda abierta para esas comprobaciones y QA interactivo por roles/dispositivos.

Se distinguen defectos comprobables en código de consecuencias condicionadas a concurrencia o datos concretos. Ningún hallazgo implica que ya se haya perdido información en producción.

## Prioridades

### A01 — Alta: eliminación R2 anterior a la confirmación relacional

Evidencia: `app/api/songs/[id]/route.ts:150-167`, `db/schema.ts` (`event_songs.song_id`, `ON DELETE RESTRICT`). El DELETE definitivo borra objetos R2 y luego intenta borrar la canción en D1. Si un repertorio referencia ese himno, la FK puede rechazar el segundo paso cuando los archivos ya no existen. También puede ocurrir ante un fallo de D1. Si solo algunos borrados R2 fallan, la respuesta conserva el himno pero no restaura los objetos ya borrados.

Propuesta: comprobar referencias antes de cualquier eliminación externa; diseñar una eliminación recuperable con trabajo pendiente/reintento, conservación temporal y trazabilidad. D1 y R2 no comparten transacción. No basta invertir el orden sin resolver los huérfanos. QA en copia aislada: himno referenciado, fallo parcial de R2, fallo SQL, reintento y restauración. No ejecutar esta prueba en producción.

### A02 — Alta: concurrencia de designaciones no protegida hasta el commit

Evidencia: `app/api/repertoire/[id]/designations/route.ts:65-155`. La revisión se lee y compara antes del lote de escritura; el UPDATE del lote filtra por ID, no por una versión esperada. Dos peticiones pueden leer la misma revisión, superar ambas la validación y reemplazarse secuencialmente. El lote es atómico, pero la comprobación y el lote no forman una única operación condicional.

Propuesta: control de versión/compare-and-swap que condicione **todo** el reemplazo y devuelva 409 al perdedor. Prueba con barrera que fuerce dos lecturas previas al primer commit. Mantener la regla de equipo base y excepciones vacías, voces, distribución y registros históricos. No migrar datos sin aprobación.

### A03 — Media: Más acciones se cierra desde dentro

Evidencia: `app/repertorio/repertoire-calendar.tsx:51-57,134`. El listener global de `pointerdown` cierra incondicionalmente, incluidos los botones interiores cuyos handlers son `onClick`. Puede desmontar el menú antes del clic y dejar inutilizables edición de horario, duplicación o eliminación. No se comprobó con navegador en esta revisión.

Propuesta: patrón único de menú con comprobación del contenedor, cierre exterior, Escape y retorno de foco; probar ratón, táctil y teclado. No reutilizar literalmente este listener en otros módulos.

### A04 — Media: sobrescritura de asistencia y edición de himnos

Evidencia: `app/api/repertoire/[id]/attendance/route.ts:70-123` reemplaza toda la asistencia sin versión del cliente; `app/api/songs/[id]/route.ts:122` actualiza por ID y estado de papelera, sin revisión esperada. Una pestaña antigua puede sobrescribir una edición posterior. La atomicidad interna no evita este conflicto.

Propuesta: revisiones independientes por dominio, detección del conflicto y recuperación de cambios sin descartarlos. Probar dos coordinadores y pestañas abiertas antes/después de un guardado.

### A05 — Media: DDL de compatibilidad no limitado realmente a local

Evidencia: `db/ensure-schema.ts:14-16,67-140,606-617`. Si falta el marcador `0018_add_is_historical_record.sql`, o falla su consulta por cualquier causa, se inicia el bloque CREATE/ALTER. No hay aquí una condición que identifique una base local. `ALLOW_RUNTIME_DATA_MAINTENANCE` protege backfills posteriores, no todo ese DDL.

Propuesta: fallar de forma explícita en producción ante una migración ausente y separar el inicializador local del runtime. Mantener compatibilidad mediante un procedimiento autorizado, no borrando migraciones antiguas. Verificar el marcador real y el esquema completo: que exista el marcador tampoco demuestra paridad de todas las columnas/índices.

### A06 — Media: tres representaciones del esquema con deriva

Evidencia: `db/schema.ts`, `db/ensure-schema.ts`, `drizzle/`. El inicializador declara `idx_resources_song_id` y `idx_songs_published_created_at`; no aparecen con esos nombres en el esquema Drizzle ni en la búsqueda de migraciones. `assignment_mode` recibe CHECK en el inicializador, no en la definición Drizzle. No se afirma cuáles existen en producción.

Propuesta: comparar `sqlite_master`, índices y FKs entre una base creada desde cero, una actualizada y producción; formalizar diferencias en migraciones revisadas. No generar/reaplicar una migración automáticamente para «igualar» tablas.

### A07 — Media: estadísticas con historial completo

Evidencia: `app/estadisticas/page.tsx:130-158` carga las apariciones del catálogo activo en todos los eventos completados y `lib/ministry-statistics.ts` construye los timelines en memoria. No hay período ni paginación en esa lectura. Crece con todo el historial, aunque la interfaz solo muestre parte.

Propuesta: resumen agregado y detalle paginado por canción/período, manteniendo los totales históricos correctos. Medir filas leídas, bytes serializados y CPU antes de elegir caché o nuevos índices. No hay medición que pruebe un pico actual.

### A08 — Media: entrega de archivos sin descarga parcial

Evidencia: `app/api/resources/[id]/route.ts:25-33` llama `FILES.get(key)` sin Range/condicionales y responde con el cuerpo completo. No implementa 206, If-None-Match ni ETag explícito. Audio/PDF pueden volver a solicitar archivos completos al buscar una posición o revalidar.

Propuesta: soporte Range y respuestas condicionales después del control de acceso; verificar 206/416, tamaños y caché privada. La caché privada de 300 segundos permite reutilización local después de un cambio de permiso durante ese intervalo: evaluar ese compromiso, sin convertirla en pública.

### A09 — Media: limpieza R2 fallida sin seguimiento

Evidencia: `app/api/songs/[id]/route.ts:138,142`. Los resultados de algunas limpiezas con `Promise.allSettled` se descartan. Puede quedar almacenamiento huérfano tras reemplazar recursos o revertir una subida fallida.

Propuesta: registrar fallos y reconciliar mediante inventario de solo lectura; aprobar explícitamente cualquier borrado. No clasificar objetos como sobrantes solo porque no estén en `resources`: perfiles y materiales de estudios usan otras referencias.

### A10 — Media: dependencias de desarrollo con aviso conocido

`npm audit --omit=dev --json`: cero avisos de producción. `npm audit --json`: cuatro paquetes afectados de severidad moderada en una cadena (`drizzle-kit` → `@esbuild-kit/esm-loader` → `@esbuild-kit/core-utils` → `esbuild`), no cuatro vulnerabilidades independientes. Aviso GHSA-67mh-4wv8-2f99; el reporte no ofrece corrección automática. No demuestra exposición del Worker productivo.

Propuesta: revisar actualización compatible de herramientas y mantener servidores de desarrollo sin exposición innecesaria. No ejecutar `audit fix --force`. Fuente del aviso: https://github.com/advisories/GHSA-67mh-4wv8-2f99

### A11 — Baja: logout mutable por GET

Evidencia: `app/auth/logout/route.ts`. Un GET cierra sesión sin comprobación de origen. La consecuencia esperable es cierre forzado de sesión, no acceso a la cuenta. Contradice la afirmación documental de que todas las operaciones mutables validan Origin.

Propuesta: POST con validación de origen y actualización de sus consumidores. Verificar cookies y redirecciones en sesión aislada.

### A12 — Media: afirmaciones documentales más fuertes que el código

`lib/catalog.ts` entrega las fuentes bibliográficas también a visitantes; solo `notes` se filtra por `canEdit`. SECURITY decía que todos esos enlaces eran exclusivos de coordinación. Decidir la política editorial: no afirmar filtrado que no existe. No se ha determinado que esas fuentes contengan datos sensibles.

También deben distinguirse lote atómico y control de concurrencia, DDL condicionado por marcador y DDL exclusivamente local, y fecha fija frente a horario editable. Estas distinciones se incorporan a los MD.

## Modelo de datos y candidatos a deuda, no a borrado inmediato

- Catálogo: `songs`, `contributors`, `song_contributors`, `themes`, `song_themes`, `resources`, `song_research_sources`.
- Identidad/operación: `users`, `app_meta`, `audit_log`.
- Actividades: `ministry_events`, `event_sections`, `event_songs`, `event_assignments`, `event_song_assignments`, `event_song_settings`, `event_attendance`, `event_song_outcomes`.
- Presets: `event_section_presets`, `event_section_preset_items`.
- Ensayos/estudios: `rehearsal_targets`, `rehearsal_studies`, `study_materials`.

Aspectos que requieren cotejo con datos:

1. `songs.author/translator/theme` y relaciones normalizadas son representaciones paralelas activas: el catálogo usa relaciones y fallback; estadísticas usa campos planos. No son columnas inútiles. Comparar consistencia y definir fuente canónica antes de retirarlas.
2. `users.age` convive con `birth_date`; el perfil calcula edad desde nacimiento. Inventariar lecturas y datos históricos antes de migrar.
3. `assignment_mode` conserva `fixed/song` para compatibilidad. No borrar hasta comprobar todos los eventos y equivalencia del resultado instrumental.
4. `event_songs.section_id` conserva FK CASCADE. La conservación al eliminar secciones depende de desvincular antes en aplicación; una eliminación SQL directa de sección no equivale al flujo UI. La FK simple tampoco impide vincular una sección de otra actividad: comprobar esa congruencia lógica aparte de `foreign_key_check`.
5. `event_assignments` tiene PK actividad/usuario/rol, no unicidad actividad/rol/posición. La unicidad de puestos depende de validadores; comprobar duplicados según las familias y reglas musicales, sin imponer restricciones que rompan usos válidos.
6. Muchos enums de Drizzle son tipado, no CHECK de SQLite. Revisar valores reales de estados, roles, categorías, booleanos, horarios y posición antes de añadir restricciones.
7. Backfills y lotes editoriales siguen referenciados dinámicamente por el inicializador: no son código muerto demostrado. Separación del runtime es preferible a borrarlos sin plan.
8. Plantillas React y Canvas comparten datos pero duplican representación. Consolidar tokens/tipos y pruebas de paridad, no reescribir exportación funcional completa. Verde es predeterminado; Claro y Tradicional siguen disponibles.

## Seguridad: controles comprobados y límites

Se observaron RBAC en servidor, relación Supabase–D1, filtrado de notas del director/recursos privados, validación de publicación/archivo/papelera antes de servir R2, consultas parametrizadas, confirmación BORRAR y límites de tasa en escritura de canciones. El repositorio rastrea archivos de tipos env, no se encontró un `.env.local` en la lista de archivos versionados consultada. Esto no equivale a escaneo de secretos de todo el historial.

Pendiente: matriz completa anónimo/músico/coordinador/admin/suspendido en cada endpoint; IDOR con dos cuentas de prueba; política Supabase y revocación; CSP y cabeceras en respuestas reales; payloads maliciosos/archivos; límites efectivos de autenticación y uploads. No realizar pentest invasivo ni pruebas de carga en producción.

## Cloudflare y presupuesto de recursos

Documentación oficial consultada en esta revisión: [D1](https://developers.cloudflare.com/d1/platform/pricing/), [Workers](https://developers.cloudflare.com/workers/platform/limits/), [R2](https://developers.cloudflare.com/r2/pricing/).

Workers Free publica 100.000 peticiones diarias; D1 Free publica 5 millones de filas leídas diarias. Son métricas diferentes: devolver 20 canciones no implica leer solo 20 filas. R2 cuenta almacenamiento y operaciones, aunque no cobre egreso directo. No se verificó el plan real ni el consumo de esta cuenta.

Controles favorables: catálogo resumen, detalle bajo demanda, consultas relacionadas acotadas al detalle, fuentes históricas cargadas dinámicamente, Drive externo sin copiar binarios a R2. Aun así, el resumen consulta campos internos como director_notes antes de omitirlos del payload público; reducir la selección al dato requerido evitaría trabajo innecesario. Evitar caché compartida de respuestas que contienen viewer/permisos.

Medición pendiente, sin carga artificial: CPU p50/p95/errores del Worker, filas D1 leídas/escritas por ruta y día, tamaño BD, R2 bytes/operaciones, bytes del índice/detalle y waterfall en red móvil. Medir EXPLAIN QUERY PLAN y metadatos rows_read en copia o consultas acotadas. Definir alertas sobre presupuesto real y no prometer que «el plan gratis alcanza» sin estos datos.

## QA ejecutado

- `npm run check`: exit 0; lint, suite de pruebas, TypeScript y build completados.
- Auditoría npm de producción y completa: resultados arriba.
- Lectura de código, esquema, migraciones y documentos citados.
- D1 remoto: intento rechazado por falta de autenticación; ninguna consulta productiva confirmada.
- No se realizó QA interactivo, ensayo de restauración, prueba de concurrencia real ni prueba destructiva.

El pipeline no prueba por sí solo menús táctiles, paridad PDF/Canvas, carreras de guardado ni integridad productiva. Parte de la suite verifica funciones y texto fuente, no navegación de usuario.

## Plan para cerrar la auditoría integral

1. Habilitar acceso de solo lectura a D1/Cloudflare; no enviar tokens en el chat. Confirmar DB y versión desplegada.
2. Ejecutar quick_check, foreign_key_check y comparación de schema/índices/migraciones; consultas agregadas de huérfanos y congruencia lógica, sin divulgar datos personales.
3. Cotejar recursos D1–R2 y versiones Drive con inventario, sin borrar ni reemplazar.
4. Usar copia aislada para A01/A02/A04, todos los ciclos de catálogo, actividades especiales/ensayos, excepción instrumental vacía, duplicación y confirmación conjunta con fallo intermedio.
5. QA a 360/390/768/1024/1440 px, zoom 200%, teclado y lector de pantalla: calendario, formularios, menús, modal, tablas y exportaciones de las tres plantillas.
6. Medir tráfico y planes reales. Auditar recuperación a partir de backup en un entorno separado; la presencia de scripts y pruebas de backup no demuestra una restauración operativa.
7. Presentar remediaciones por lotes pequeños con aprobación, prueba de regresión, respaldo cuando corresponda y plan de reversión. No mezclar refactor visual con migración de datos.

**Criterio de cierre:** evidencias de producción y QA pendientes resueltas; riesgos aceptados o corregidos explícitamente. Este informe es una primera entrega verificable, no una certificación de ausencia de fallos.
