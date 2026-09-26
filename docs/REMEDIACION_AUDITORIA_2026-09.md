# Seguimiento de remediación — septiembre de 2026

## Reglas

Alcance y estado consolidado: [CIERRE_LOCAL_AUDITORIA.md](CIERRE_LOCAL_AUDITORIA.md). Continuación actual exclusivamente local. A06 permanece abierto: diario/modelo no reconciliados. El diagnóstico de metadatos no certifica preparación para despliegue. El procedimiento futuro incluye revisión de compatibilidad de rollback y protección de escrituras posteriores al respaldo; todavía no ejecutado.

Ensayo A06 con datos — 2026-09-12: respaldo existente del 08/09 restaurado únicamente en memoria, 24 tablas y valores previos intactos tras 0019–0022. Nuevas aserciones verifican inicialización de los tres tokens, invalidación por trigger, conservación de token explícito y reversión transaccional; integridad/FK correctas. Script estadístico independiente pasa 3.008 comparaciones sobre el mismo respaldo. No se cambia archivo de respaldo ni se consulta producción. Sigue pendiente ensayo del mecanismo de migración canónico (journal/snapshots/Wrangler), no confundir este control SQL con despliegue aprobado.

Control A06 — 2026-09-12: añadida guardia automática schema-parity.test.mjs al circuito de remediación vía fresh-schema.test.mjs. Rechaza nuevas discrepancias en FK/columnas/defaults/CHECK/índices y cambios en las excepciones conocidas; estas excepciones son deuda de compatibilidad explícita, no hallazgos resueltos. 23 migraciones construyen SQLite vacío con FK activas; 36 FK y 29 índices comparados. Sigue pendiente resolver journal/snapshots y validar la actualización con datos y el inicializador completo antes de declarar homologación. Sin escrituras productivas.

Actualización A07 — 2026-09-12: separada disponibilidad editorial de participación histórica en Alabanzas. El alcance compartido conserva activas sin uso y retiradas con actividad completada no-ensayo. Detalle y resumen ya no desaparecen por archivo/papelera; pruebas verifican restauración y cursor intercalado. Cobertura activa sin cambios. No habilita borrado físico de canciones referenciadas ni historial de versiones de archivos. Pendiente QA visual autenticado y medición real tras un despliegue autorizado.

El detalle cronológico posterior conserva resultados históricos. Este resumen prevalece sobre estados anteriores:

| Hallazgo | Estado vigente local | Puerta pendiente |
| --- | --- | --- |
| A01 | Conservación temporal local: eliminación de ficha condicionada y manifiesto durable, sin capacidad de borrado R2 | QA autenticado de mensajes y retención; medir almacenamiento; diseñar eliminación física coordinada antes de habilitarla |
| A02 | Ruta conectada al guardado condicionado; concurrencia/rollback probados en emulador | Aplicación revisada de 0019 antes de desplegar; QA de rutas |
| A03 | Cierre exterior, Escape y foco implementados; diálogo de actividad probado en móvil/tablet y guardado autenticado local con conflicto y recuperación | Otros diálogos, teclado virtual/táctil real y fallos de red/onSaved pendientes |
| A04 | Asistencia e himnos con revisión cliente/servidor y lotes condicionados locales | Aplicar/verificar 0020–0021 antes de publicar; QA autenticado y resolución asistida de conflictos |
| A05 | Bloqueo de CREATE/ALTER/backfills fuera de desarrollo si falta marcador | Validación de arranque desplegado; separar inicializador en fase posterior |
| A06 | Índices productivos cotejados; candidato local para catálogo activo | Revisar/aplicar 0022 en ventana controlada y medir filas D1; paridad completa de creación limpia, migraciones y esquema Drizzle |
| A07 | Actividades acotada a seis; Equipo agregado; Alabanzas con resumen y detalle de 20 filas; QA adaptable básico y efectos de cancelación/error probados; escala D1 emulada hasta 100.000 apariciones | QA interactivo de reintento, timeout y concurrencia de lectura; consumo real D1 no medido |
| A08 | Range, ETag y respuestas 206/304/416 implementados y ensayados | QA audio/PDF real y medición operativa |
| A09 | Alta atómica; edición conserva manifiesto en commit; archivos retirados retenidos sin borrado físico automático | Inventario y presupuesto de retención, QA autenticado; eliminación física futura coordinada no implementada |
| A10 | Aviso de herramientas documentado; sin actualización forzada | Evaluar actualización compatible y repetir auditoría |
| A11 | Logout POST y validación de origen implementados | QA de sesión real |
| A12 | Documentación ajustada a filtrado real de notas/fuentes | Confirmación de política editorial si se pretende restringir fuentes |

No hay commit, push ni despliegue de este lote. La auditoría no está cerrada.

Alcance SaaS separado (12 septiembre): [aislamiento y retención](SAAS_AISLAMIENTO_Y_RETENCION.md). No confundir las correcciones A01–A12 con soporte multiiglesia ya implementado. Base propuesta de piloto: mismo código, despliegue/D1 aislados por iglesia; membresías, dominios y almacenamiento todavía requieren QA integral. Prueba local de dos bindings de revisión de pendientes aprobada; no valida autenticación cruzada ni infraestructura real.

12 septiembre — retención temporal autorizada e implementada localmente: retirada capacidad de borrado R2 de limpieza editorial/eliminación de fichas, consumidores y mensajes actualizados, sin migración ni interruptor latente. Control completo aprobado: 352 generales, 54 remediación, 2 D1/R2, lint, TypeScript y build. Solo emuladores/fixtures: pendiente QA autenticado de mensajes y medición de almacenamiento; eliminación física segura sigue como alcance futuro explícito. El diagnóstico histórico de carrera fue sustituido por cleanup-retention.test.mjs. Las notas anteriores sobre esa función insegura son históricas.

QA interactivo posterior (10 septiembre): EventDetailsDialog real en fixture sin API/DB confirma timeout de 20 s con recuperación de controles y conservación del texto; éxito HTTP simulado con fallo de onSaved muestra guardado confirmado y deshabilita nuevo envío. Contador: una solicitud por caso, sin repetición automática. Se cierra la comprobación de navegador del componente para esos dos estados; quedan fuera desconexión física, infraestructura real e integración visual del refresco fallido del calendario.

Corrección posterior de errores de actividad (10 septiembre): implementado límite de espera de 20 s en PATCH y lectura del calendario, mensaje de resultado incierto para transporte/5xx, bloqueo de doble envío y de repetición tras éxito confirmado. El calendario distingue fallo de refresco posterior al guardado. 26/26 pruebas focalizadas, TypeScript, lint y build aprobados. Sustituye los pendientes de implementación de timeout/mensajes indicados abajo; sigue pendiente la comprobación interactiva de red en navegador. No hay reintentos automáticos ni se interpreta abortar como rollback del servidor.

Errores del cliente de actividad, 10 septiembre: cuatro regresiones nuevas de save real con red/setters simulados, integradas en la suite general; 24/24 focalizadas aprobadas. Verifican recuperación de busy, conservación de entradas y ausencia de reintento automático ante fallo de refresco posterior al éxito. Pendientes concretos: timeout explícito del formulario, mensaje diferenciado de guardado confirmado/refresco fallido y ensayo de desconexión real en navegador. Un timeout o respuesta perdida no demuestra rollback; no reintentar automáticamente ni prometer que no se guardó.

Conservación de relaciones de actividad, 10 septiembre: ensayo D1 efímero ampliado al esquema reconstruido desde migraciones, con ocho tablas reales pobladas por datos ficticios. Comparación completa sin cambios tras conflicto, guardado y rollback de auditoría; cero infracciones FK. Sustituye la limitación anterior de tabla relacionada sintética del ensayo de actualización. Sigue pendiente el recorrido de navegador con relaciones pobladas y fallos de red; no certifica producción.

QA local autenticado de actividad, 10 septiembre: dos editores de un borrador ficticio verificaron rechazo de versión obsoleta sin sobrescritura. Reapertura carga la versión vigente; nuevo guardado exitoso y persistencia tras recarga comprobados, con fecha intacta. Fixture `QA LOCAL — edición de actividad`, 9 septiembre, permanece exclusivamente en D1 local. Está vacío: no certifica conservación de canciones/designaciones/asistencia pobladas ni comportamiento productivo. Detalle en PROJECT_STATE.md. Este resultado sustituye únicamente los pendientes equivalentes del diálogo de actividad, no los de otros módulos.

Procedimiento A01/A09: [Operación de limpiezas pendientes](OPERACION_LIMPIEZAS_PENDIENTES.md). Documenta diagnóstico, manifiestos inválidos, archivos protegidos y condiciones para un reintento futuro. No autoriza borrado ni resuelve la ventana de referencias concurrentes.

Validación D1 del agregado integrado: Miniflare sin persistencia ejecuta la consulta real con parámetros, conserva catálogo sin uso, excluye borradores y comprueba redondeo de medio día, intervalo completo y filtro inclusivo. Los scripts reutilizan el SQL de aplicación. La comparación sintética a 1.000/10.000/100.000 apariciones con índices relevantes no mostró ganancia consistente al forzar materialización del historial; no se adoptó esa variante. Las mediciones locales no certifican ahorro de filas productivas. Los efectos reales de carga tienen pruebas de descarte de respuesta tardía cancelada, error y nueva ejecución exitosa; no equivalen a QA interactivo de red.

### Control unificado de regresiones

Compatibilidad de herramientas: mínimo Node corregido de 22.13 a 22.15 por `module.registerHooks`, utilizado para probar el GET real (versión documentada en los tipos instalados de Node). No se actualizó el runtime del equipo ni dependencias. `tooling-contract.test.mjs` verifica ese contrato y que CI conserve la instalación congelada y el mismo check con integración D1/R2. La ejecución remota de GitHub sigue pendiente.

Respaldo vuelto a comprobar en este bloque: SHA256 coincide con el registrado; 24 tablas, integridad correcta, cero infracciones FK y todas las columnas preexistentes idénticas después del ensayo 0019–0021 en memoria (35 revisiones de actividades y 194 de canciones). No constituye una comprobación nueva de producción ni de restauración de R2/Supabase.

Se detectó que `check` omitía la integración D1/R2 y que 21 pruebas focalizadas de auditoría, borrado, designaciones y preservación del editor no formaban parte de ese control. Se añadió `test:remediation` y se incorporaron ambas suites a `check`. El workflow llama ahora al mismo comando local, evitando dos listas divergentes. La ejecución aislada de las 21 pruebas y la integración D1/R2 pasó antes de conectar el pipeline. No se ha ejecutado el workflow remoto ni publicado estos cambios. Las pruebas de rutas con autenticación simulada no sustituyen QA con Supabase real.

### Índice candidato para catálogo activo

Índices simples: 27 definiciones compartidas coinciden en columnas ordenadas, unicidad, orden ascendente y collation BINARY. El comparador señala expresamente dos índices de expresión para revisión separada (nombres de presets y nomenclaturas de usuarios); no los cuenta como verificados. La regresión exige ausencia de diferencias en los índices simples. Sigue sin equivaler a cotejo productivo.

Cotejo ampliado de declaraciones: 36 FK coinciden entre migraciones reconstruidas y Drizzle, comparando tabla/columnas de origen y destino agrupadas y acciones ON DELETE/ON UPDATE. Tipos SQL y NOT NULL coinciden en columnas compartidas. Integrado como regresión en la suite de remediación. Siguen pendientes defaults, CHECKs, expresiones/unicidad de índices e inicializador; no equivale a leer producción ni cierra las diferencias documentadas de columnas/diario.

Comparación reproducible adicional (`node --experimental-strip-types scripts/compare-schema.mjs`): las 23 migraciones reconstruidas tienen tres columnas no declaradas en Drizzle (`designation_write_token`, `attendance_write_token`, `edit_token`), deliberadamente consultadas mediante SQL explícito para no romper las lecturas de bases anteriores. También aparece `idx_songs_archived_at_created_at` solo en SQL. El diario de Drizzle termina en 0016 y no contiene 0017–0022. No generar nuevas migraciones automáticamente hasta reconciliar snapshots/diario con el flujo de Wrangler; no inventar snapshots ni registrar migraciones aplicadas que no lo estén. El comparador solo verifica columnas e índices por nombre: no certifica tipos, defaults, CHECKs, equivalencia FK ni inicializador. No se modificó esquema ni metadatos de migraciones.

Instalación limpia: los 23 archivos SQL 0000–0022 se ejecutaron secuencialmente en SQLite en memoria con FK activadas, quick_check correcto y foreign_key_check vacío. `fresh-schema.test.mjs` incorpora esta comprobación a la suite de índices/remediación y exige las revisiones, trigger e índice nuevos. No prueba datos históricos, el inicializador de desarrollo, ni equivalencia completa con los snapshots de Drizzle; esas comparaciones siguen pendientes. No se reescribieron migraciones existentes ni se aplicaron a producción.

Ensayo ampliado sobre el respaldo existente, únicamente en memoria: 0022 conserva las 187 filas del catálogo activo y todos los datos preexistentes. Se verificaron columnas del índice, idempotencia, retirada con restauración exacta de sqlite_master y reaplicación. El plan pasa de idx_songs_published_created_at más TEMP B-TREE a idx_songs_active_title sin ordenamiento temporal. La medición sintética ahora ejecuta el archivo real 0022 (no una copia escrita del SQL) y queda cubierta por test:remediation. Continúa pendiente autorización/aplicación productiva y medición de filas leídas reales.

El panel mostró lecturas repetidas de la consulta del catálogo publicado: 24,77k filas leídas para 194 canciones activas (consulta observada 65 veces) y 22,1k para la variante de Indicadores (58 veces). Se preparó `0022_active_songs_title_index.sql` y su definición Drizzle, ordenados por estado editorial y título. Es aditivo, no cambia filas ni llaves y debe aplicarse solo con respaldo y ventana aprobada. La prueba local sobre 5.000 canciones conserva exactamente el resultado y muestra que el plan deja de depender de un escaneo/ordenamiento completo. La cifra de filas leídas real tras publicar todavía debe medirse en D1; no se declara ahorro productivo.

### Cloudflare — lectura del panel el 8 de septiembre de 2026

Plan Workers Free confirmado en Workers plans. Workers & Pages: 375/100.000 solicitudes hoy (0,375%), 7,55k solicitudes en el período 26 agosto–26 septiembre y US$0 de uso facturable. Inicio de cuenta, últimas 24 horas: 955 invocaciones, cero errores Workers, CPU P90 55 ms. No interpretar el cero de errores como cumplimiento de CPU: Free publica 10 ms por solicitud y debe investigarse por ruta.

D1 `himnodia-ibgi-production`, últimas 24 horas: cabecera aproximadamente 758k filas leídas, 3k escritas, 4k consultas; 1,22 MB y 24 tablas. Los gráficos regionales mostraban 716,16k y 2,52k respectivamente: se preserva esta diferencia, sin inventar precisión ni atribuir una causa. Esta ventana móvil no mide la cuota consumida desde 00:00 UTC. Límites Free: 5 millones de filas leídas/día, 100.000 escritas/día y 5 GB totales. El listado inicial mostraba cero tablas, pero el detalle confirma 24; no se considera pérdida de tablas.

R2, período 26 agosto–26 septiembre: 19 operaciones A, 769 B, almacenamiento actual 1,14 MB y US$0 facturable. Dos buckets: backups (3 objetos, 1,13 MB) y archivos (1 objeto, 14,93 kB). No se abrió ni modificó ningún objeto. Standard incluye 1 millón A/mes, 10 millones B/mes y 10 GB-mes; almacenamiento instantáneo no equivale al promedio facturable GB-mes.

Fuentes públicas verificadas: https://developers.cloudflare.com/d1/platform/pricing/ , https://developers.cloudflare.com/r2/pricing/ , https://developers.cloudflare.com/workers/platform/limits/ . Sin cambios de plan, configuración, facturación ni datos productivos.

Lectura posterior del servicio `himnodia-ibgi`: 777 invocaciones, CPU mostrada 10 ms y cero errores en las últimas 24 horas. Esta lectura sustituye la alerta puntual anterior de 55 ms para la decisión inmediata: no se cambia el límite ni se aplica una optimización agresiva con una sola muestra. Observability/Workers Logs y Traces aparecen deshabilitados, por lo que todavía no existe desglose fiable por ruta. Activarlo sería una decisión de configuración separada y debe valorarse por volumen de eventos y cuota antes de hacerlo.

### Dependencias de desarrollo

`npm audit --omit=dev` continúa en cero vulnerabilidades de producción. El informe completo muestra cuatro moderadas, todas en la cadena de herramientas de desarrollo `drizzle-kit`/`@esbuild-kit`/`esbuild`; el arreglo automático propone `drizzle-kit@0.18.1`, un downgrade mayor incompatible con la versión declarada. `npm ls` además evidencia rangos inválidos de paquetes transitivos del entorno local. No se actualizó ni degradó nada: el Worker desplegado no incluye estas dependencias de desarrollo. A10 queda pendiente de una actualización compatible y de repetir `npm install` reproducible en CI.

La CI usa correctamente `pnpm-lock.yaml` con `pnpm install --frozen-lockfile`. El repositorio también conserva `package-lock.json`; `npm ci --dry-run` es capaz de resolverlo, pero muestra otra composición de dependencias, incluyendo un `esbuild` antiguo dentro de la cadena de `drizzle-kit`. Esto es deuda de reproducibilidad para desarrollo, no un riesgo del Worker publicado. No se eliminó el lockfile ni se regeneró automáticamente: requiere decidir un gestor canónico y luego revisar el diff completo.

Decisión aplicada: pnpm 11.19.0 queda declarado en `package.json` y CI; se eliminó el lockfile npm duplicado. `pnpm install --frozen-lockfile` recreó el entorno desde el lockfile sin resolver cambios, y el `check` completo pasó: 275 pruebas, TypeScript y build. Esta normalización evita que código local en desuso determine otra instalación; no cambia dependencias de producción ni el Worker.

### Auditoría de dependencias y seguridad de paquetes (actualizado 2026-09-24)

Reevaluación y remediación automatizada mediante `pnpm audit`:
- **Inventario original de avisos**: 8 vulnerabilidades identificadas (2 críticas en `next@16.3.2`, 6 altas transitivas).
  1. `next@16.3.2` (Crítica): GHSA-p293-qw3h-jr36 (RCE no autenticado en servidores Windows) y GHSA-2xp9-vwfh-vxw4 (RCE no autenticado en API de optimización de imágenes AVIF). Corregidas en `>=16.3.3`.
  2. `sharp@0.35.0` (Alta): GHSA-rgj7-g3m4-5g8c (vulnerabilidades en `libheif`), arrastrada transitivamente por Next.js y Wrangler/Miniflare.
  3. `js-yaml@4.3.1` (Alta): GHSA-2883-xcg3-v3hh (consumo de CPU en fuentes de mezcla vacías), arrastrada transitivamente por ESLint / `eslint-config-next`.
  4. `fast-uri@3.0.0` (Alta): GHSA-jqff-g426-hqxp (normalización de esquemas codificados con %), arrastrada transitivamente en la cadena dev `@vitejs/plugin-rsc` → `react-server-dom-webpack` → `webpack` → `ajv`.
- **Remediación aplicada**:
  - Actualización directa de `next` y `eslint-config-next` a `16.3.6` en `package.json` y resolución de `pnpm-lock.yaml` con `pnpm install`.
  - Las 2 vulnerabilidades críticas quedaron **completamente eliminadas** (`pnpm audit` reporta 0 críticas).
  - En producción (`pnpm audit --prod`), solo resta 1 aviso de severidad alta en la biblioteca transitiva `sharp` encapsulada en la cadena de optimización de imágenes de Node (no invocada en Cloudflare Workers).
- **Análisis de riesgo y aislamiento en producción**:
  - En Cloudflare Workers (`himnodia-ibgi`), el runtime es V8 isolates sobre `nodejs_compat`, empaquetado por Vinext / Vite. No se ejecuta el servidor HTTP Node.js tradicional de Next.js ni la API de imágenes AVIF en Node, por lo que el Worker publicado no está expuesto a los vectores de RCE de Next.js en Windows.
  - La suite de control completa (`pnpm.cmd check`) superó el 100% de validaciones con `next@16.3.6`: 492 pruebas aprobadas, 0 errores de TypeScript, 0 errores de linter y compilación exitosa.
  - La prueba `scripts/tooling-contract.test.mjs` verifica que el gestor congelado sea `pnpm@11.19.0` y que la arquitectura mantenga la separación con Cloudflare Workers.

### Resumen — separar canciones y asistencia en la consulta de últimas actividades

El panel D1 identificó la consulta antigua con 80 ejecuciones, 75,46k filas leídas y ratio leído/devuelto 189 en el intervalo mostrado. El join canciones × asistencias exige deduplicar conteos y procesa actividades antes de limitar a cinco. La implementación local `RECENT_EVENT_STATISTICS_SQL` selecciona primero las cinco actividades y cuenta ambas relaciones por separado. Conserva `DISTINCT`, exclusión de ensayos/pendientes, estados, fechas y cinco resultados; sigue siendo una consulta. No añade índices ni migraciones.

Pruebas SQLite: igualdad exacta en respaldo local y 120 actividades ficticias, incluidas actividades sin canciones o sin asistencias, borradores, ensayos y todos los estados. No se midieron filas escaneadas ni tiempo productivo de la nueva consulta: las cifras del panel pertenecen a la anterior, no son un ahorro demostrado. Pendiente medición D1 tras eventual publicación autorizada y QA autenticado.

### Puerta de esquema y solo lectura

La auditoría SQL local pasó en modo `query_only`, sin cambios en `total_changes`. El respaldo de 1.262.390 bytes se restauró en SQLite aislado con 24 tablas, `quick_check` correcto y cero violaciones de claves foráneas. Las migraciones 0019–0021 continúan siendo un ensayo en memoria; 0022 es un índice candidato aún no aplicado. No se encontró una discrepancia que autorice modificar producción.

### Revisión transversal de borrado y verificación del lote

Se detectó una diferencia de protección: el reemplazo de recursos comprobaba referencias, pero la eliminación definitiva de canciones no lo hacía. Ambos usan ahora `cleanUnreferencedFiles`, con comprobación de `resources`, `study_materials` y exclusión de `profiles/`. Una referencia protegida conserva el manifiesto y devuelve pendiente, sin borrar el archivo. Cada reintento consulta las referencias nuevamente. No se añaden tablas, dependencias ni barridos R2. La ventana D1/R2 de nueva referencia concurrente sigue abierta: A01/A09 no se declaran cerrados.

Regresiones añadidas: archivo compartido por otra canción; material de estudio y avatar; referencia creada entre fallo y reintento. También se verifica conservación de los objetos en el emulador D1/R2. El ensayo del respaldo sobre las migraciones 0019–0021 se repitió en SQLite en memoria: 24 tablas, cero violaciones de llaves foráneas y valores preexistentes intactos. No acredita cambios ni integridad actual en producción.

Verificación posterior: `npm run check` terminó con código 0 (lint, pruebas, TypeScript y build); los nueve casos de borrado pasaron también de forma independiente. `npm audit --omit=dev --json` reportó cero vulnerabilidades conocidas en dependencias de producción. Este informe no evalúa vulnerabilidades propias de la aplicación ni cierra los avisos de herramientas de desarrollo. Mediciones de Equipo repetidas con igualdad exacta de resultados: respaldo 54→27 filas y 4.367→2.726 bytes JSON; conjunto ficticio 3.360→27 filas y 289.099→2.330 bytes JSON. No hubo consultas productivas en estas mediciones.

### Alabanzas — cálculo de resumen en el navegador

Actualización posterior: además del cálculo memoizado, el transporte comparte los metadatos del evento entre canciones. `scripts/measure-song-usage-transport.mjs [respaldo.sql]` reconstruye el payload original, normaliza, serializa y verifica igualdad profunda después de deserializar. Con respaldo utiliza SQLite en memoria y `query_only`; no imprime datos personales ni consulta producción.

| Conjunto | Apariciones / eventos únicos | JSON antes → después | gzip de JSON antes → después |
| --- | --- | --- | --- |
| Respaldo local: 187 canciones activas | 210 / 27 | 97.214 → 74.051 bytes (−23,8%) | 8.961 → 8.597 bytes (−4,1%) |
| Ficticio: 180 canciones, 120 actividades | 1.200 / 120 | 288.438 → 121.683 bytes (−57,8%) | 11.690 → 8.436 bytes (−27,8%) |

Los resultados reconstruidos son idénticos. Se ensayan catálogo vacío, canción sin historial, múltiples apariciones en un mismo evento, todos los estados, metadatos distintos y rechazo de inconsistencias. La compresión gzip es una simulación sobre JSON, no una captura de tráfico RSC/HTTP ni medida de CPU o facturación. No se reducen filas consultadas en D1 y se añade una reconstrucción lineal memoizada en el cliente; para conjuntos pequeños sin eventos compartidos puede existir sobrecarga. No modifica interfaz ni disponibilidad del historial. Continúa pendiente la agregación/paginación de servidor y QA autenticado; A07 permanece abierto.

El resumen de interpretaciones/canciones/intervalos se calculaba en cada render, incluso al escribir una búsqueda o cambiar selección. Ahora `summarizeSongUsage` se memoriza por `computed` (datos, período y tipo de actividad); no depende de búsqueda/selección. Suma contadores en un recorrido y calcula intervalos sin construir el arreglo global de intervalos. Ordena copias de marcas de tiempo en vez de mutar `performedDates` del resultado memoizado.

Pruebas verifican cifras, intervalos, vacío y conservación de fechas mediante arreglo congelado. La reducción comprobable en código es evitar repetir el resumen en renders que reutilizan `computed`; no se midieron milisegundos ni renders reales. No cambia consultas, volumen transferido ni historial disponible. La carga paginada/agregada del historial de Alabanzas en servidor continúa pendiente y A07 no está cerrado.

### Equipo — medición reproducible y agregación histórica

Equipo ahora suma asistencias en SQL y devuelve una fila por integrante, sin cargar todos los eventos/IDs ni todas sus asistencias en el Worker. No limita fechas: conserva el historial completo de actividades finalizadas no-ensayo. Pendientes se excluyen, justificados no cuentan como ausencias y el porcentaje mantiene la fórmula anterior mediante una función compartida. No filtra integrantes históricos por su estado actual.

`node --experimental-strip-types scripts/measure-team-statistics.mjs [respaldo.sql]` compara ambos resultados en SQLite en memoria, activa query_only y solo imprime medidas agregadas, nunca nombres. Sin argumento crea un conjunto ficticio. Medición local:

| Conjunto | Filas devueltas antes/después | Bytes JSON de resultados antes/después | Consultas de datos antes/después |
| --- | --- | --- | --- |
| Respaldo local del 8 de septiembre: 27 eventos, 27 asistencias | 54 / 27 | 4.367 / 2.726 | 2 / 1 |
| Ficticio: 120 eventos, 27 integrantes, 3.240 asistencias | 3.360 / 27 | 289.099 / 2.330 | 2 / 1 |

Resultados por integrante idénticos en ambos conjuntos. Las medidas excluyen navegación/autenticación; bytes JSON representan resultados de consultas, no tráfico HTTP real ni compresión. Filas devueltas no equivalen a filas escaneadas/facturadas por D1: la agregación aún procesa el historial en la base. No se midió latencia, CPU o ahorro monetario productivo. Sin migraciones ni despliegue para este cambio.

### Estadísticas — consulta acotada de Actividades

La vista Actividades cargaba todos los eventos completados y sus filas de asistencia/resultados para terminar mostrando seis tarjetas. Ahora aplica `RECENT_EVENTS_LIMIT` (6, compartido con el constructor de estadísticas) en D1 antes de consultar las filas relacionadas. Equipo conserva su consulta histórica sin límite; Alabanzas y Resumen no se modificaron. No se añade caché ni se cambia el modelo de datos.

Prueba de paridad con 120 actividades ficticias: las seis tarjetas resultantes son idénticas usando el historial completo o solo las filas necesarias, incluyendo presentes, atrasados, ausentes, justificados, pendientes e interpretaciones. Se comprueba también el estado vacío y que la condición no limita Equipo. Es una validación funcional y de reducción del conjunto solicitado, no una medición del consumo real de Cloudflare. A07 sigue abierto por el historial de Alabanzas/Equipo y las métricas operativas pendientes.

### Vista administrativa de pendientes — local y solo lectura

`/admin/limpiezas` valida sesión y rol administrador antes de consultar trabajos. Hay enlaces desde navegación administrativa de escritorio y móvil. Muestra 20 registros por página con cursor, cantidad de claves y cantidad protegida por referencias actuales en recursos/estudios o prefijo de avatares. Lee ambos formatos de manifiesto; los inválidos quedan señalados. No muestra nombres de objetos ni hace llamadas R2. El helper usa como máximo dos consultas D1 por página; la ausencia de trabajos no certifica ausencia de huérfanos.

Miniflare comprueba ambos formatos, referencias protegidas, inválidos y paginación sin repetición. La prueba estática verifica autorización antes de consultar y ausencia de operaciones de borrado. Pendiente QA visual/autenticado. El reintento administrativo está deliberadamente deshabilitado mientras no exista un procedimiento que controle nuevas referencias concurrentes; no se añadió un botón que prometa seguridad no demostrada.

### Limpieza de recursos de edición — seguimiento local

`resource_cleanup_v1:{uuid}` en `app_meta` contiene una lista JSON de claves R2. PATCH inserta el manifiesto de recursos retirados dentro del mismo lote condicionado que guarda la ficha: un conflicto o rollback no crea ese trabajo. Después del commit, `runFileCleanup` comprueba referencias en `resources` y `study_materials`, excluye `profiles/` (avatares con propiedad implícita) y borra únicamente los objetos listados sin referencia en ese momento. El manifiesto se conserva ante fallo o referencia y se elimina solo cuando termina la limpieza. No hay barrido general, cron ni endpoint público de reintento.

Las subidas nuevas de un intento fallido/conflictivo se encolan antes de intentar limpiarlas. Si D1 falla también al crear ese manifiesto, se registra el error, pero sigue siendo posible dejar objetos sin manifiesto; también existe una ventana si el proceso termina después de subir y antes de encolar. Estas situaciones requieren inventario, no borrado especulativo. D1 y R2 no tienen transacción compartida; una nueva referencia externa concurrente entre comprobación y borrado sigue siendo un riesgo que impide declarar A09 cerrado.

La respuesta de edición incluye `cleanupPending`; el formulario actual redirige tras guardar y todavía no presenta ese aviso operativo. Pendiente visibilidad administrativa y procedimiento seguro para invocar reintentos. La prueba Miniflare verificó fallo de almacenamiento con manifiesto conservado, reintento exitoso y preservación de material de estudio/avatares. No se usó producción ni se añadieron tablas/migraciones para este paso.

Actualización del formulario: si recibe `cleanupPending: true` tras guardado exitoso, muestra «Cambios guardados» y explica la limpieza pendiente antes de continuar. Retira el formulario de edición para impedir un reenvío con revisión antigua. No agrega reintentos ni enlaces administrativos a coordinadores. Añadida regresión estática; pendiente QA visual y autenticado de esta confirmación. No cierra el riesgo de concurrencia D1/R2.

### Edición concurrente de himnos — implementada localmente

La página lee `songs.edit_token` antes de cargar la ficha y lo entrega al formulario. PATCH exige ese valor (428 si falta, 409 si quedó antiguo) antes de subir archivos. El UPDATE principal compara también la revisión dentro del lote; las doce clases de mutaciones relacionadas usan `songWriteGuard` con parámetros para ejecutarse exclusivamente cuando ese lote obtuvo la revisión nueva. Incluye relaciones, fuentes, recursos y auditoría. Si pierde la carrera, solo intenta limpiar las nuevas subidas propias y responde 409; no limpia recursos anteriores. El formulario no reinicia campos ni navega ante error.

`0021_song_edit_token.sql` agrega una columna con valor vacío y un trigger que invalida editores cuando otras rutas actualizan `songs` sin renovar explícitamente el token. Evita que cambios de estado o papelera pasen inadvertidos. La condición del trigger impide recursión sobre su propia actualización. No cubre escrituras externas que cambien solo tablas hijas: los procesos de importación/mantenimiento deberán invalidar también la ficha antes de declarar cobertura integral.

Migración preparada, NO aplicada. Antes de publicar se requieren 0019, 0020 y 0021 verificadas. Si falta 0021, el editor muestra indisponibilidad explícita y PATCH devuelve 503; la biblioteca general no exige la columna. La restauración en memoria del respaldo probó las tres migraciones: 194 himnos y todos los valores preexistentes intactos, 24 tablas y cero infracciones FK.

La integración Miniflare verificó un ganador entre dos guardados simultáneos, conservación del recurso ganador, rollback de ficha/revisión/recursos ante fallo SQL y rechazo tras un UPDATE externo de la ficha. Pruebas estáticas comprueban que ninguna mutación relacionada del lote queda sin condición. Pendiente probar formulario/ruta autenticados y todos los campos reales. A09 sigue abierto: pueden quedar subidas huérfanas si falla su limpieza; resolver autores/temas antes del lote puede dejar entradas de catálogo sin relación cuando hay conflicto. No se afirma atomicidad entre D1 y R2.

### Edición de himnos — conservación de recursos no editables

Al revisar A04 se detectó un defecto independiente: la página de edición omite recursos de tipo `video`, pero PATCH incluía todos los recursos de la canción en el conjunto reemplazable. Guardar el formulario sin esos IDs podía eliminarlos de D1 y añadir sus objetos R2 a limpieza. No se ha comprobado que haya ocurrido en producción.

Corrección local: PATCH excluye `video` del conjunto de recursos editables, igual que el formulario; tampoco acepta esos IDs como recursos editables. Sus registros, enlaces y objetos quedan fuera del borrado y de la auditoría de recursos removidos. No modifica el campo independiente `youtube_url` ni introduce migraciones. Pruebas de regresión estáticas y SQLite aislado comprueban conservación de vídeos subidos/externos, recursos retenidos y recursos de otras canciones, permitiendo retirar un acorde editable. No equivalen a probar la ruta autenticada completa.

En esta primera iteración todavía no estaba implementada la concurrencia; ver la implementación local posterior arriba. La conservación de vídeos por sí sola no cierra A04 ni A09.

### Protección de asistencia — segunda continuación

`lib/save-attendance.ts` y la ruta de asistencia usan una revisión independiente de designaciones. El GET lee la revisión antes de las filas; el PUT exige revisión del cliente (428 si falta), conserva validadores de integrantes activos/históricos y condiciona reemplazo y auditoría al token esperado dentro del lote. Conflictos/cancelación responden 409 sin guardar; la interfaz conserva selecciones y estado pendiente, sin recargar automáticamente ni avanzar al guardado de canciones. No se implementó una pantalla de comparación/mezcla automática.

`0020_attendance_write_token.sql` añade únicamente la columna de revisión; está preparada, NO aplicada. GET/PUT devuelven 503 explícito si falta la columna. El despliegue requiere 0019 y 0020 antes del código dependiente; no desplegar todavía. La prueba sobre el respaldo existente se amplió a ambas migraciones exclusivamente en memoria: 24 tablas, datos anteriores idénticos, 35 revisiones vacías de cada tipo y ninguna infracción FK.

Miniflare comprobó dos guardados concurrentes con un ganador, rechazo de una revisión antigua, cancelación y rollback íntegro de asistencia/token ante fallo SQL. Las aserciones comparan datos y no duración variable de consultas. Pendiente QA autenticado y recuperación asistida de conflictos. El guardado conjunto sigue siendo secuencial (asistencia y luego canciones), no una transacción única entre ambos módulos.

Última validación local de este lote: `npm run check` exit 0 (lint, suite, TypeScript y build); `npm run test:remediation-integration` exit 0; `git diff --check` sin errores de contenido. Estos resultados no sustituyen QA visual ni las puertas pendientes de la tabla.

### Entrega de archivos y protección de arranque

`lib/resource-response.ts` sirve fragmentos y revalida ETag después de los controles de acceso existentes. Conserva el streaming y la política de caché privada de 300 segundos; los metadatos almacenados no pueden convertir esa respuesta en pública. Una descarga ordinaria mantiene un GET R2; solicitudes con Range/If-None-Match hacen además un HEAD. Esto reduce bytes transferidos en esos casos, no garantiza menos operaciones R2. Si el objeto cambia entre HEAD y GET condicionado, se devuelve 412 sin mezclar versiones.

La integración D1/R2 aislada comprueba cuerpo completo, fragmento intermedio, sufijo, 304 sin cuerpo, 416, If-Range antiguo y política privada. El primer intento detectó una incompatibilidad de Headers entre el emulador y Node y un error de tipado; ambos se corrigieron antes del ensayo satisfactorio. No se ha medido ahorro real en producción.

`db/ensure-schema.ts` conserva la salida rápida de una base migrada. Si falta el marcador, solo permite el inicializador histórico bajo NODE_ENV=development; fuera de desarrollo falla explícitamente antes de cargar semillas o ejecutar DDL. No se alteraron marcadores productivos ni se ejecutaron backfills.

## Verificación productiva recuperada — 2026-09-08

OAuth renovado; cuenta y DB verificadas. Consultas por `--command`: quick_check=ok, foreign_key_check sin filas, 194 canciones, 35 actividades, 694 recursos. Cero secciones cruzadas entre eventos, horarios invertidos, ajustes vocales inválidos, recursos sin ubicación o grupos duplicados por canción/tipo/ubicación. Las 35 actividades usan fixed. Migraciones registradas 0000–0018. Todas las respuestas consultadas indicaron rows_written=0 y changed_db=false.

Se confirmó que producción sí tiene idx_resources_song_id e idx_songs_published_created_at; la deuda es de homologación de declaraciones, no ausencia comprobada de esos índices.

La ejecución inicial del archivo mediante `--file` falló con «too many terms in compound SELECT»; se continuó con grupos pequeños por `--command`. No usar el importador de archivos como sustituto de consultas de diagnóstico.

Respaldo local ignorado por Git: `backups/audit-pre-remediation-20260908.sql`, 1.262.390 bytes, SHA256 `bd658120db0a1e04a30778b854bbea721df026c396228a08feb3ebc588f1439f`. Exportación D1 completada; Wrangler advierte que puede interrumpir consultas durante la exportación. No repetir sin considerar esa ventana.

`scripts/verify-remediation-backup.mjs` restauró 24 tablas en memoria y comprobó integridad/FKs. Aplicó 0019 solo en memoria y comparó todas las columnas preexistentes de todas las tablas: valores idénticos, 35 tokens vacíos, cero infracciones FK. La restauración inicialmente requiere desactivar FK por el orden de tablas del export y luego habilitarlas/comprobarlas; esto se hizo exclusivamente en memoria, nunca en producción. No se aplicó 0019 a D1 ni se desplegó código.

Pendiente: métricas operativas, QA autenticado y activación coordinada de código/migración. La prueba D1/R2 aislada ya pasó. Una restauración SQLite correcta no equivale a restauración completa de Supabase y R2.

Cambios locales por lotes; sin despliegue ni escrituras productivas en esta fase. Preservar cambios existentes. No eliminar columnas históricas ni ejecutar migraciones para igualar esquemas sin cotejo previo. La auditoría integral sigue abierta.

## Lote 1 — iniciado 2026-09-08

- Base de código: `3a8286d`; documentación de auditoría y `scratch/` existentes conservados.
- Consulta remota quick_check/foreign_key_check: rechazada por falta de autenticación de Cloudflare; no hay resultado de integridad productiva.
- A01, mitigación local: el DELETE definitivo comprueba referencias en `event_songs` antes de consultar/borrar archivos y responde 409 si el himno se utiliza en cualquier repertorio. No filtra por estado de actividad: también protege borradores e historial.
- Se conservan permisos de administrador, confirmación BORRAR y requisito de papelera.
- Prueba de regresión de orden/control en `scripts/security-baseline.test.mjs`. Es una prueba de código fuente, no una prueba de integración D1/R2.

### Segunda iteración local

La comprobación previa fue reemplazada por `lib/song-deletion.ts`: creación de manifiesto, auditoría y DELETE se ejecutan en un único lote D1; las condiciones de papelera y ausencia de repertorios se comprueban dentro de ese lote. R2 se limpia únicamente después del commit. Las FK de recursos aplican sus cascadas habituales.

El manifiesto usa la tabla existente `app_meta`, con clave `song_file_cleanup_v1:{id}` y JSON de título/objetos. No requiere migración. Si R2 falla, se conserva para reintento y se devuelve 202 con mensaje explícito; repetir el DELETE autenticado con la confirmación BORRAR reanuda la limpieza sin duplicar auditoría. No hay ejecución programada ni borrado automático de otros objetos. La operación se detiene si el ID vuelve a existir.

Seis pruebas con SQLite en memoria y R2 simulado verifican éxito, referencia previa, fallo SQL y rollback, fallo parcial R2/reintento, restauración antes del lote y referencia añadida antes del lote. No usan producción. A01 sigue pendiente de validación en D1/R2 aislados y de procedimiento operativo de reintentos antes de publicación. No se afirma atomicidad entre D1 y R2.

A03: el menú del calendario conserva pulsaciones interiores, cierra fuera/con cambio de foco y admite Escape con retorno al botón. Pendiente QA real táctil/teclado.

A11: logout ahora acepta POST y valida origen. Ambos consumidores (perfil lateral y cabecera admin) usan formularios POST; GET deja de cerrar sesión. Pendiente comprobar sesión real y apariencia en dispositivos.

Pruebas locales de esta iteración: 249/249 satisfactorias, lint, TypeScript y build correctos (`npm run check`, exit 0). Los controles de menú/logout incluyen pruebas estáticas, no sustituyen pruebas de navegador.

## Siguientes puertas de control

### Integración D1/R2 local — verificada

`npm run test:remediation-integration` ejecuta Miniflare instalado con Wrangler, sin persistencia y con datos ficticios; no usa credenciales ni bindings remotos. Verificó conservación de archivos referenciados, manifiesto pendiente tras fallo de almacenamiento, reintento y limpieza, dos guardados realmente concurrentes (`Promise.all`) con un solo ganador/auditoría, rollback completo del token y ajustes ante fallo SQL, y foreign_key_check vacío.

El emulador instalado usa una API nueva; el ensayo utiliza su adaptador oficial `convertV4MiniflareOptions`, sin instalar dependencias adicionales. Se agregó a Quality checks de GitHub, aún sin push ni ejecución remota del workflow. Resultado local: satisfactorio. Sigue pendiente QA autenticado de rutas e interfaz, integración del helper A02 y publicación coordinada; esta prueba no equivale a validar producción.

### Paginación del historial — integración pendiente

Revisión correctiva: las pruebas anteriores inspeccionaban cadenas SQL y arreglos,
pero no ejecutaban la consulta. Se encontró un alias inexistente (`e` frente a
`me`) en ORDER BY y el cursor, corregido localmente. Ahora se ejecuta el SQL real
en SQLite en memoria con query_only, 240 actividades sintéticas y páginas de
1, 17 y 50 filas, comparando todas las columnas contra una consulta completa.
Se prueban empates de fecha, otras canciones, ensayos, borradores y resultados
ausentes. La prueba estática de permisos no equivale a respuestas HTTP verificadas.

El modelo que vacía timeline conserva totales históricos, pero NO conserva por sí
solo los filtros por período/tipo ni intervalo promedio. No debe conectarse al
explorador actual. Sigue pendiente el resumen filtrable y la integración visual.
Las mediciones de arreglos anteriores miden bytes serializados, no filas leídas
por D1 ni memoria/CPU: la función de referencia procesa el arreglo completo.

Se añadió `lib/song-usage-pagination.ts` como referencia segura para reducir la
carga futura del historial: usa paginación keyset, orden estable por
`starts_at DESC, event_songs.id DESC`, cursor codificado y límite máximo de 50
filas. El helper conserva el orden, evita duplicados entre páginas y rechaza
cursores inválidos. La consulta queda explícitamente condicionada por la clave
compuesta; no se usa `OFFSET`, que se degrada al recorrer historiales grandes.

La prueba usa 123 filas sintéticas con marcas de tiempo repetidas y comprueba
paridad exacta, cobertura completa y límites. Esta mejora todavía no cambia la
pantalla ni las consultas de producción. También se preparó
`lib/song-usage-page-query.ts`: genera SQL parametrizado, sin interpolar
entrada del usuario, y aplica el mismo límite y cursor. Falta definir el
endpoint autenticado, la carga inicial y la experiencia de navegación antes de
activarla. Como paso intermedio, `/api/statistics/song-usage` ya existe en local
con autenticación y permisos de lectura; el build la reconoce correctamente,
La pantalla ahora la consume mediante un lector transitorio; ver actualización de QA abajo.
La ruta tiene además una prueba estática de seguridad que exige autenticación,
permiso editorial, validación del cursor, `private, no-store` y ausencia de
sentencias de escritura.

La medición sintética de 10.000 registros conserva paridad exacta en la primera
página de 50 elementos y reduce el payload inicial aproximadamente 99% frente
al catálogo completo. Es una medición de transporte local, no una promesa de
filas D1 ahorradas: la consulta paginada solo podrá confirmarlo con datos
aislados representativos.

### Actualización A07: revisión del lector paginado (2026-09-08)

**Integración vigente posterior:** la página envía únicamente metadatos del catálogo; el explorador solicita /api/statistics/song-usage-summary por período/tipo y /api/statistics/song-usage para la canción seleccionada. Búsqueda, categoría, tema y orden se mantienen en cliente. No hay respaldo con el historial completo. Ambas solicitudes se cancelan al desmontar/cambiar parámetros y ofrecen reintento tras error. SQL candidato promovido a lib/song-usage-aggregate.ts; pruebas usan la misma definición. Control completo (lint, pruebas, D1/R2, tipos, build) correcto.

QA en navegador local autenticado: carga real de resumen y detalle, 216 interpretaciones/141 distintas/110 días/38 sin registro; búsqueda Bendito Jesús y filtro conferencia vacío comprobados. No demuestra QA móvil ni fallos de red simulados. Medición del respaldo, catálogo+resumen sin detalle ni cabeceras: JSON 67.121 → 68.057 bytes, gzip 8.370 → 7.372 bytes. No afirmar reducción total de bytes sin contar el detalle solicitado automáticamente y las cabeceras; las solicitudes aumentan respecto a la carga monolítica y D1 sigue leyendo historia para agregar. Beneficio estructural: el tamaño del resumen depende de canciones, no de todas las apariciones; pendiente medir coste total por sesión y filas D1 antes de publicar.

Preparación de agregados: scripts/song-usage-aggregate-candidate.mjs contiene SQL de solo lectura no conectado a la aplicación. Devuelve una fila por canción activa con conteos históricos/de ventana, primera/última interpretación y suma/cantidad de intervalos. LAG se aplica únicamente a interpretaciones dentro de la ventana; cada diferencia se redondea antes de sumarse, conservando el cálculo existente. Prueba incluida en la suite habitual mediante song-usage-view-model.test.mjs: 240 apariciones sintéticas y 16 combinaciones de límites/tipo, más catálogo sin uso y comparación contra el resumen actual. Pendientes: cotejo del respaldo, binding D1 aislado, planes de ejecución, integración autenticada y retirada del transporte histórico. Esto es preparación, no ahorro activado.

Cotejo del respaldo completado en memoria: 2.992 comparaciones canción/ventana/tipo, con igualdad exacta de conteos, primeras/últimas fechas e intervalos. El archivo scripts/verify-song-usage-aggregate-backup.mjs es reproducible y no conecta con D1 remoto ni escribe el respaldo. Aún faltan medir el plan de ejecución en D1 aislado y conectar la consulta detrás de una bandera local antes de considerar cualquier reemplazo.

Transporte compacto posterior: se reemplazaron claves repetidas de cada aparición por una tupla interna tipada [eventSongId, eventId, status], sin persistencia ni modificación del modelo reconstruido. Comparador actualizado mide también el empaquetado anterior, para no atribuir a esta iteración ahorros de cambios previos. Respaldo en memoria: 187 canciones, 210 apariciones, igualdad exacta; 74.051 → 67.121 bytes JSON, 8.597 → 8.370 gzip. Sintético 1.200 apariciones: 121.683 → 82.083 JSON, 8.436 → 7.834 gzip. Son tamaños del payload serializado, no mediciones de red RSC ni cuota Cloudflare. Prueba diferencial de transporte/indicadores en 16 combinaciones; no se cambia SQL. La sustitución por agregados sigue abierta porque el intervalo usa diferencias redondeadas entre fechas consecutivas, no simplemente conteos.

**Estado posterior vigente:** retiradas las solicitudes remotas del detalle. Mientras la carga inicial siga incluyendo todo el historial, el componente pagina esa misma instantánea en grupos de 20, conservando filtros, enlaces y orden descendente con desempate por ID. Cambiar canción/período/tipo reinicia la página mediante la clave del componente. El endpoint y sus pruebas quedan como preparación no activada de la sustitución por agregados; no hay ahorro demostrado de la consulta inicial. Las descripciones del lector remoto siguientes son históricas, no el comportamiento actual. Pendiente QA interactivo autenticado.

Cálculo de ventanas: `computeSongUsageWindow` extrae la lógica realmente consumida por el explorador y recorre cada historial una vez, evitando filtros/arreglos intermedios y el segundo parseo de fechas interpretadas. Prueba diferencial de 16 combinaciones de período/tipo compara registros, conteos e intervalo promedio con el algoritmo anterior y verifica conservación del input. Esta mejora es de trabajo del cliente, no de transferencia ni D1. La extracción establece una referencia comprobable para sustituir después la carga completa; no la sustituye todavía.

Prueba adicional D1: el GET real pasó también con Miniflare y un binding D1 efímero, sin persistencia ni conexión remota. Recorrió 60 apariciones en páginas de 50 y 10, con dos consultas del historial, IDs exactos y resultados ausentes traducidos a pendiente; el conteo final permaneció en 60. Suite focalizada: 13/13. Es evidencia de compatibilidad del binding, no de ahorro de filas escaneadas ni de autenticación Supabase real. No modifica el estado de publicación de A07.

Continuación QA: añadido `scripts/song-usage-http.test.mjs`, incluido en la suite de paginación. Importa el GET real mediante hooks de Node y sustituye únicamente autenticación, adaptador de respuesta y binding por SQLite en memoria. Comprueba 401/403 sin consultas, filtros inválidos, recorrido 20+20+3 sin duplicados, fechas/enlaces y exclusión de canciones no publicadas, archivadas y eliminadas. No es una sesión Supabase real ni una prueba de red autenticada. Se rechazaron períodos invertidos, se reutilizó el límite centralizado y se desactivó caché también en errores. Pipeline completo posterior correcto (lint, pruebas, TypeScript y build); persisten el bloqueo de navegador y la carga inicial completa descritos abajo.

- Corregidos alias SQL, valores no finitos y límites de cursor. La consulta filtra catálogo activo, período y tipo de actividad con parámetros enlazados.
- El detalle local solicita 20 filas por página (máximo servidor 50), cancela solicitudes al cambiar selección y limita la espera a 15 segundos.
- Cada página se coteja contra la instantánea existente: IDs, título, tipo, fecha, resultado, enlace y continuidad. Ante error/discrepancia se conserva el historial original, sin escribir datos.
- Se retiraron los helpers sin consumidores que vaciaban/copiaran el historial: no podían garantizar filtros e indicadores por período. Su módulo ahora contiene el verificador realmente utilizado.
- Nueve pruebas focalizadas pasan, incluyendo SQL ejecutado sobre SQLite aislado y recorrido de tres páginas de 43 filas. El pipeline completo pasó antes de extraer el verificador; después se repitieron TypeScript y las nueve pruebas.
- Navegador local: conserva 216 interpretaciones, 141 alabanzas diferentes, promedio 110 días y 38 sin registro; el detalle observado entra al respaldo. El navegador de verificación rechazó navegación directa al endpoint con ERR_BLOCKED_BY_CLIENT. No demuestra éxito HTTP autenticado; queda pendiente.
- HTTP local sin sesión devuelve 401. Falta matriz HTTP autenticada por rol y QA de carga sucesiva/cambio de filtros.
- Esta transición conserva la carga inicial completa y añade solicitudes: NO es ahorro D1 ni está lista para publicar como optimización. Antes de publicar, sustituir la carga completa por agregados equivalentes, retirar el respaldo transitorio y medir solicitudes/filas/bytes.
- No se ejecutaron migraciones, escrituras de producción ni despliegues.

### A02 — mecanismo conectado localmente, no publicado

**Actualización posterior: conectado a la ruta local, no publicado.** La descripción de preparación que sigue es histórica. La ruta conserva validación de origen, rol, revisión, músicos, voces, integrantes históricos y distribución. Lee el token antes del resto del estado y usa el lote condicionado; una base sin columna devuelve 503 explícito sin ejecutar el reemplazo. No hay fallback al guardado inseguro. Las lecturas generales siguen usando el modelo anterior para no exigir la columna en todo el sitio.

**Bloqueo de publicación:** esta versión requiere aplicar/verificar 0019 antes de activar el nuevo guardado. Sin migración, el guardado local devolverá ese aviso. No se ha aplicado la migración a bases existentes ni producción. La integración mantiene el payload del navegador y no exige que el cliente conozca el token interno.

`lib/save-designations.ts` implementa un lote condicionado por token: si otra petición cambió la versión, ninguna sentencia de reemplazo ni auditoría se ejecuta. Usa inserciones JSON por conjunto para mantener acotado el número de sentencias. SQLite aislado comprueba dos guardados con la misma versión, rollback del token ante fallo y conservación de distribución si se omite del payload.

`drizzle/0019_designation_write_token.sql` está preparada, NO aplicada. El helper está conectado a la ruta local. La columna se consulta explícitamente para no exigirla en todas las lecturas generales del modelo. La activación requiere aplicar y cotejar exclusivamente 0019 antes del código dependiente. No ejecutar todas las migraciones pendientes a ciegas. La prueba D1 aislada pasó; A02 sigue abierto hasta QA autenticado y activación coordinada.

Pipeline de la preparación: lint, pruebas, TypeScript y build correctos. No se migraron las bases locales existentes ni producción.

Tercera iteración A02: el lote exige también coincidencia del conjunto completo de IDs de canciones del programa leído. Añadir o sustituir canciones mientras se edita provoca conflicto sin cambiar el token, asignaciones o auditoría. El helper rechaza payloads con canciones ajenas o ajustes incompletos. En la integración, `expectedSongIds` debe proceder del programa leído en servidor, nunca confiarse al cliente sin validación.

Se preparó `scripts/audit-production-readonly.sql`: integridad, esquema, migraciones, conteos y anomalías lógicas agregadas sin nombres personales. No se ejecutó sobre producción. Las coincidencias de recursos se consideran candidatas a revisión, no duplicados autorizados para borrar.

Validación adicional: `scripts/audit-readonly.test.mjs` ejecuta todas las consultas en SQLite en memoria con `PRAGMA query_only=ON`, verifica detección de anomalías simuladas y ausencia de escrituras. Las 14 pruebas focalizadas de auditoría, borrado y designaciones pasan. Esto no sustituye comprobar el esquema real de D1.

Acceso productivo: `wrangler whoami` confirmó token caducado que no pudo renovarse; se inició el flujo interactivo de login. No se ejecutarán migraciones ni consultas hasta confirmar la cuenta. La autorización del navegador debe realizarla el propietario.

1. Autenticación Cloudflare de lectura, cotejo productivo y respaldo restaurable en entorno aislado.
2. Reproducción D1/R2 aislada: referencia existente, referencia concurrente, fallo SQL, fallo parcial de archivos y reintento.
3. Diseño recuperable de eliminación y limpieza; revisión de cualquier persistencia adicional antes de migrar.
4. Guardados condicionales de designaciones/asistencia/himnos y pruebas simultáneas.
5. Menús, logout, matriz de permisos y política de fuentes.
6. Esquema/índices y rendimiento medido; QA responsive/exportación y cierre de documentación.

No confundir pruebas locales satisfactorias con publicación ni integridad de producción comprobada.

### Bloque de homologación estructural — 2026-09-08

Se amplió el cotejo reproducible de las 23 migraciones reconstruidas exclusivamente en memoria contra Drizzle: 36 relaciones agrupadas (columnas y acciones), tipos, obligatoriedad, valores literales por defecto, texto normalizado de CHECK y 29 índices, incluidos índices con expresiones. No aparecen diferencias en esos elementos compartidos. La normalización conserva mayúsculas y espacios dentro de literales SQL. Esto no demuestra equivalencia semántica universal de expresiones ni integridad de la base productiva.

La inspección estática de los CREATE TABLE de 23 tablas del inicializador detecta una divergencia: ministry_events incluye CHECK assignment_mode IN ('fixed','song') en el inicializador, pero no en el esquema migrado. Su ruta ALTER tampoco incorpora esa restricción. No se ejecutó el inicializador; quedan por cotejar integralmente sus rutas ALTER, datos semilla y demás propiedades. La prueba registra esta divergencia conocida para impedir que desaparezca silenciosamente del informe; no la corrige ni la declara deseable.

Siguen explícitas las omisiones de compatibilidad: tres tokens internos fuera del modelo Drizzle y el índice idx_songs_archived_at_created_at solo en SQL. Los archivos 0017–0022 no figuran en el journal de Drizzle. No regenerar el journal ni aplicar migraciones automáticamente: primero resolver el mecanismo de migración canónico y revisar compatibilidad con bases existentes.

Siguiente bloque funcional prioritario: cerrar la carga duplicada de estadísticas con agregados equivalentes y QA autenticado, antes de anunciar ahorro D1. La optimización del índice activo sí conserva resultados en pruebas aisladas y elimina el ordenamiento temporal; no se ha publicado ni medido ahorro de cuota productiva.

### Sesiones multi-dispositivo y revocación en tiempo real (septiembre de 2026)

Se formalizó la verificación automatizada del ciclo de vida de sesiones distribuidas en `scripts/role-matrix-security.test.mjs` (14 pruebas aprobadas):
- **Corte reactivo en tiempo real**: `getAccessContext()` evalúa el estado del integrante directamente contra la tabla `users` de D1 en cada petición entrante. Si un usuario mantiene sesiones abiertas en múltiples dispositivos (ej. móvil, laptop y tablet) y un administrador degrada su rol (ej. de `coordinator` a `viewer`) o suspende su cuenta (`status: 'suspended'`), la degradación o revocación de acceso (`canEdit`, `canViewDirectorNotes`, `canViewPrivate`) surte efecto inmediatamente en la siguiente solicitud de cualquiera de los dispositivos, sin requerir reemisión de tokens ni esperar la expiración de la sesión de Supabase Auth.
- **Protección contra redirecciones abiertas (Open Redirect)**: la función `safeReturnPath()` previene ataques de redirección abierta tras login/logout rechazando URLs relativas al protocolo (`//evil.com`), esquemas externos arbitrarios (`javascript:`, `data:`, `https://`) y bucles de autenticación (`/login`, `/auth/logout`), preservando exclusivamente rutas relativas locales seguras con parámetros y fragmentos.

