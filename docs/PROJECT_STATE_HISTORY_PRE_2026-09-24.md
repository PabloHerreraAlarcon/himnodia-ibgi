# Himnodia IBGI — Archivo histórico anterior a consolidación 2026-09-24

Archivo de evidencia, no estado vigente. Consultar PROJECT_STATE.md y HANDOFF.md. Las notas siguientes pueden contener pendientes posteriormente resueltos; se conserva su contenido histórico.

Última revisión documental: 2026-09-14 (base `3a8286d` más remediaciones locales sin publicar).

## Auditoría vigente

20/09 — alta accesible: useDialogFocus reutiliza la lógica de ConfirmationDialog en creación (sin dependencia nueva). Verificado en navegador local foco inicial, ciclo Tab/Shift+Tab, cierre Escape y retorno a Crear actividad. Control completo exit 0: 435 pruebas, lint, tipos y build; work/audit-focus-check.log. Sin datos modificados. Sigue pendiente restauración del foco al menú tras edición y QA funcional/roles/responsive integral.

Alta cliente protegida (2026-09-14): CreateEventDialog usa guardia síncrona contra envíos simultáneos, timeout 20 s y bloqueo de repetición en el formulario ante éxito o respuesta incierta. Rechazo 4xx permite corregir; transporte/5xx indica revisar fecha en calendario; fallo posterior a éxito no niega creación. Cierre por fondo/botón deshabilitado durante espera; refresco posterior usa loadEvents(true). No hay idempotencia entre formularios nuevos ni cancelación garantizada del trabajo servidor. Cuatro pruebas nuevas ejecutan callback real con transporte simulado; QA navegador sigue pendiente. Sin cambios de esquema/datos ni producción.

Revalidación integral del lote (2026-09-14): el primer control detectó una fixture antigua de event-details-client.test.mjs sin calendarRequest/AbortController tras la protección de lecturas concurrentes. Corregido exclusivamente el contexto simulado; control repetido con exit 0: 354 generales + 74 remediación + 2 integración = 430 pruebas, lint, TypeScript y build aprobados. Evidencia: work/audit-resumed-check.log. Incluye optimización histórica y carrera del calendario. No es QA interactivo. Revisión adicional identifica pendiente en CreateEventDialog: alta cliente sin guardia síncrona de doble envío, timeout ni distinción de respuesta perdida; no se modificó aún. Solo local, sin producción.

Carrera de lecturas del calendario corregida (2026-09-14): cada loadEvents cancela el controlador anterior; solo la solicitud vigente puede actualizar eventos, errores o loading. Cambio de rango/desmontaje cancela lectura; timeout de 20 s se conserva mediante AbortSignal.any. Tests de callback real extraído por AST y transporte simulado verifican respuesta antigua, error tardío, desmontaje y fallo vigente después de guardado; 6/6 junto con duplicación. No equivale a QA navegador real ni garantiza cancelación del cómputo ya iniciado en servidor. Sin datos ni infraestructura modificados.

Optimización de agregado histórico (2026-09-14): eliminado JOIN redundante a eligible dentro de history; una aparición completed no-ensayo ya satisface elegibilidad histórica, y catálogo elegible se filtra en resultado final. No se altera alcance ni payload. Comparación intercalada anterior/candidata en SQLite local: escenario mixto 100.000 apariciones pasa de 508,36 a 337,01 ms (~34%); activo de 344,94 a 330,58 ms. Resultados idénticos en seis escenarios, 20 pruebas de consultas/rutas/intervalos y 3.008 comparaciones del respaldo aprobadas. Cifras de ensayo, no CPU/cuotas Cloudflare. Sin migraciones, red ni datos productivos.

Revalidación 2026-09-14: control completo exit 0, lint, 354 generales + 71 remediación + 2 integración (427), TypeScript y build. Últimas correcciones de alta/duplicación incluidas. Roadmap consolidado con cinco bloques locales en CIERRE_LOCAL_AUDITORIA.md; no expresar porcentaje de cierre por cantidad de tests. Benchmark ampliado a catálogo histórico mixto: igualdad de agregados, 100.000 participaciones/1.000 canciones devuelven 200 filas, 38.703 bytes; tiempos sintéticos registrados en documento, no consumo Cloudflare. Solo archivos locales y fixtures; sin acceso remoto.

Recuperación de duplicación cliente (2026-09-12): calendario usa ref contra envíos simultáneos, señal de timeout 20 s, limpia aviso anterior y distingue rechazo 4xx, transporte/5xx incierto y error de vista tras éxito HTTP. Indica revisar fecha elegida antes de repetir; sin reintento automático ni idempotencia entre solicitudes posteriores. Pruebas ejecutan handler real con transporte/setters simulados: 3/3; verifican señal configurada, no espera física de 20 s. TypeScript aprobado. QA navegador y respuesta perdida real siguen pendientes.

Validación de término al crear/duplicar (2026-09-12): ambas rutas rechazan endsAt proporcionado pero inválido (incluye valores falsy de tipo incorrecto) con 422, en vez de tratarlo como término opcional ausente. null, omitido y cadena vacía conservan comportamiento permitido. Pruebas ejecutan handlers/helpers reales extraídos por AST con permisos/entorno simulados; cinco entradas inválidas por ruta no llegan a getDb, cuatro opciones válidas sí llegan a la frontera de guardado. Tres pruebas junto con D1 de altas/duplicación aprobadas; TypeScript aprobado. No certifica autenticación real ni respuesta perdida en navegador.

Duplicación atómica (2026-09-12): POST duplicate guarda borrador, secciones, canciones y auditoría en un db.batch. Captura ID inmediato en app_meta bajo UUID event_duplicate_v1 y elimina marcador dentro del mismo lote. Sin tablas/columnas nuevas. Conserva semántica anterior: canciones sin section_id/target_event_id y sin copiar designaciones/asistencia/resultados. Prueba de bloque real con Drizzle y D1 efímero: FK inválida o fallo de auditoría revierten borrador/hijos; dos duplicaciones concurrentes mantienen ID/programa/auditoría correctos; cero marcadores residuales, FK correctas. TypeScript aprobado. Lecturas del origen previas al lote siguen sin snapshot conjunto; QA HTTP autenticado y de respuesta perdida pendiente.

Alta de actividades atómica (2026-09-12): POST /api/repertoire inserta actividad y auditoría en un único db.batch. Auditoría enlaza last_insert_rowid inmediatamente tras alta; resultado utiliza RETURNING del primer statement. Prueba extrae bloque real por AST y usa Drizzle/D1 efímero con esquema completo reconstruido: fallo forzado de auditoría revierte actividad, dos altas concurrentes enlazan auditoría con ID/título correcto, FK sin infracciones. Sin DDL productivo. Duplicación aún conserva guardados separados y exige corrección/QA posterior; no se cambió su semántica de copia.

Compatibilidad de altas (2026-09-12): ensayo nuevo en schema-read-compatibility.test.mjs demuestra que declarar token con default altera INSERT aunque no figure en payload. No basta adaptar SELECT para mantener bases anteriores. Pruebas focalizadas 2/2 con SQLite efímero y SQL real de Drizzle. Modelo vigente sin tokens preservado; homologación completa pendiente de la secuencia aditiva y QA de altas/duplicaciones, no se da por resuelta.

Homologación de índice de archivo (2026-09-12): db/schema.ts declara idx_songs_archived_at_created_at con las dos columnas exactas de 0007. Comparador ahora verifica 30 índices; eliminada esa excepción SQL/Drizzle de la prueba. Suite focalizada 10/10, incluidas lecturas sobre 0018 y 0022. Sin DDL ni cambios en SQL históricos. Snapshot 0016 carece también de esa definición, por lo que el ensayo de serialización ahora registra cuatro diferencias; diario/snapshots y tokens siguen pendientes.

Validación integral local del 12/09: check exit 0; lint, 354 generales, 64 remediación, 2 integración, TypeScript y build aprobados. Mensaje limitado del preflight validado además con 2 pruebas y lint. Sin operaciones remotas. Este control cierra la validación automatizada del lote actual, no A06 ni QA interactivo pendiente.

Referencia consolidada: [cierre local y procedimiento futuro](CIERRE_LOCAL_AUDITORIA.md). El alcance vigente excluye acceso remoto a Cloudflare. Los controles de generación y preflight detectan discrepancias, pero no reconciliaron Drizzle; el mensaje de preflight aprobado ahora indica solo metadatos verificados, sin afirmar preparación integral. La reconciliación puede ensayarse localmente y no depende de consultar producción.

Preflight local (2026-09-12): migration-readiness.mjs inspecciona exclusivamente metadatos de una copia SQLite abierta readOnly/query_only. Comprueba tipos/defaults/nulabilidad de tokens, definición esperada de trigger, columnas/orden/unicidad/parcialidad/collation de índice y nombres 0019–0022 registrados en d1_migrations. No migra, repara ni certifica despliegue; estructuras inconsistentes bloquean el resultado. Ensayo en memoria diferencia base 0018, SQL sin registro y estructura registrada; verifica cero escrituras y detecta trigger retirado. Suite de esquema 8/8 antes del refuerzo adicional de metadatos de índice. Producción no consultada.

Compatibilidad de lecturas (2026-09-12): schema-read-compatibility.test.mjs genera SELECT completos reales de Drizzle para songs/ministry_events y los ejecuta sobre SQLite temporal 0000–0018 y luego 0019–0022. Lecturas actuales compatibles; consultas explícitas a tokens fallan antes y funcionan después, como se espera. Suite de esquema 7/7. Fixture vacío: acredita resolución de columnas, no recorridos autenticados ni datos poblados (ensayo de respaldo separado). No añadir tokens al modelo compartido antes de migrar todos los entornos o convertir y probar las proyecciones completas de lectura. No se cambió el modelo ni producción.

Ensayo de snapshot (2026-09-12): inspect-drizzle-baseline.mjs usa generateSQLiteDrizzleJson de la versión instalada, solo en memoria, sin generador de migraciones ni archivos temporales persistidos. Frente a 0016 aparecen únicamente is_historical_record, musical_status e idx_songs_active_title. No representa tokens ausentes del modelo ni trigger de 0021. Nueva prueba fija estas diferencias y detecta desviaciones. No se reconcilia el diario todavía: debe resolverse primero representación/compatibilidad del esquema SQL completo. Sin escrituras de metadatos ni producción.

Generación protegida (2026-09-12): db:generate ahora exige inventario SQL/journal concordante y snapshot final presente mediante check-migration-generation.mjs. Se bloquea correctamente por seis archivos 0017–0022 no registrados; no se modifica journal/snapshot ni se invoca Wrangler. Pruebas de instalación/paridad/generación 5/5 aprobadas. No certifica contenido del snapshot ni resuelve la reconciliación pendiente. Flujo generación/aplicación documentado en DATABASE.md.

Actualización poblada (2026-09-12): verify-remediation-backup.mjs ampliado y ejecutado sobre respaldo local audit-pre-remediation-20260908.sql, exclusivamente en memoria. 24 tablas, todas las columnas anteriores conservadas, quick_check correcto y cero infracciones FK. Tokens iniciales vacíos verificados para 35 actividades y 194 canciones; trigger rota token en actualización heredada y conserva token explícito; ROLLBACK restaura datos/token. Índice conserva 187 canciones activas y permite retirada/reaplicación exacta en memoria. El respaldo no se escribe. Agregados históricos: 3.008 comparaciones contra cálculo independiente aprobadas. No acredita actualidad de producción ni ejecución mediante Wrangler del orden completo; el ensayo del índice se realiza antes de los tokens para aislar su reversión.

Control de paridad (2026-09-12): comparación reproducible de 23 migraciones en SQLite efímero frente a Drizzle: 36 FK y 29 índices comparados, sin diferencias detectadas en esas definiciones, tipos/nulabilidad/defaults literales/CHECK declarados. schema-parity.test.mjs integrado mediante fresh-schema.test.mjs exige que no aparezcan desviaciones adicionales. No declara paridad completa: mantiene excepciones exactas para tres tokens internos, índice SQL de archivo, CHECK assignment_mode del inicializador y seis archivos ausentes del journal. No modifica snapshots/journal ni prueba todos los caminos ALTER del inicializador. Instalación limpia y guardia de paridad: 2/2 aprobadas.

Historial estadístico (2026-09-12, local): Alabanzas incluye catálogo activo y canciones con participación en actividades completadas no-ensayo, aunque estén en borrador, archivadas o en papelera. Metadatos y agregado comparten song-usage-scope; detalle mantiene permisos, filtros y paginación. Archivo/restauración no altera resultados históricos. Cobertura del catálogo activo conserva su alcance anterior. No son snapshots de títulos ni versiones de PDF: se muestra metadata actual. Sin migraciones ni escrituras productivas. Regresión SQLite de cuatro estados editoriales y prueba D1 aislada incorporadas/actualizadas.

Validación posterior del lote: check completo aprobado (354 generales, 55 remediación, 2 integración; lint, TypeScript y build). Adicional: agregado candidato 2/2 en ejecución aislada. No certifica QA visual autenticado, dispositivos físicos ni estado publicado.

Escala sintética de esta revisión: 1.000/10.000/100.000 apariciones, 200 canciones, 200 filas de resumen; medianas 2,14/17,06/215,39 ms y JSON 37.103/37.903/38.703 bytes. No representa CPU/cuota D1 real; fixture de canciones activas, no prueba de volumen de archivo masivo.

Preparación SaaS (2026-09-12): ver SAAS_AISLAMIENTO_Y_RETENCION.md. Código observado de una instalación (env.DB/env.FILES y roles globales dentro de users), no separación multiiglesia por filas. Se conserva dirección registrada de un código y despliegue/D1 por iglesia; bucket separado recomendado para piloto, infraestructura no creada. Prueba de revisión de pendientes real sobre dos SQLite aislados con mismo job ID y referencias distintas: aprobada; suite focalizada 3/3. No certifica sesiones/cookies/invitaciones ni configuración de dominios/R2. No se añade tenant_id parcial, rol operador global ni migración. Pendiente demo autenticada de dos instalaciones ficticias y revisión de identidad antes de SaaS.

Validación de retención (2026-09-12): control completo exit 0 — lint, 352 pruebas generales, 54 remediación, 2 integración D1/R2, TypeScript y build. Integración confirma persistencia de objetos R2 emulados y manifiestos, incluso al repetir eliminación; paginación de pendientes adaptada al registro adicional conservado. Primer ensayo detectó expectativa antigua de un manifiesto, corregida a dos con conservación y paginación verificadas. No prueba navegación autenticada de estos nuevos mensajes ni almacenamiento productivo. Lectura del GET de recursos confirma dependencia de fila publicada/no archivada/no eliminada antes de R2; caché vigente de 300 s no se alteró y no se promete revocación inmediata de copias ya descargadas. Sin escrituras productivas, migraciones, commit o deploy.

Conservación temporal autorizada (2026-09-12, local): sustituidos queueAndCleanFiles/runFileCleanup por queueFileRetention/finalizeEmptyCleanupJob; retirada cleanUnreferencedFiles y capacidad R2 de los servicios. El DELETE de ficha mantiene lote/FK/auditoría, conserva manifiesto no vacío y devuelve pendiente; sin archivos completa normalmente. Edición mantiene cleanupPending. Mensajes del editor, papelera, confirmación y administración explican conservación física temporal y almacenamiento. No hay migraciones, bandera oculta para reactivar borrado ni copia de objetos. El reproductor inseguro se sustituyó por regresiones de retención; pruebas en curso. Sigue pendiente política/mecanismo de eliminación física e inventario medido, no se declara auditoría cerrada ni publicación.

QA navegador del timeout y éxito confirmado (2026-09-10): fixture ignorado work/qa-dialog carga EventDetailsDialog/CSS reales y reemplaza fetch sin acceso a API/DB. Solicitud simulada pendiente responde al AbortSignal real de 20 s: tras esperar 21 s se observó mensaje de resultado incierto, nombre editado conservado y botones/campos rehabilitados; contador permanece en un envío. Segundo caso devuelve 200 y onSaved lanza error: mensaje distingue guardado confirmado, botón Datos guardados deshabilitado y contador aumenta solo a dos envíos totales. No es desconexión física ni fallo de infraestructura real; no certifica la integración visual del mensaje de loadEvents en el calendario. Sin cambios de aplicación en este bloque; servidor temporal detenido al terminar.

Corrección local de espera y resultado del guardado (2026-09-10): EventDetailsDialog y lectura del calendario usan AbortSignal.timeout de 20 segundos (tiempo activo del navegador). Un rechazo de transporte/5xx informa resultado incierto, conserva entradas y no reintenta automáticamente; un 4xx conserva el mensaje del servidor. El éxito HTTP bloquea otro PATCH del mismo formulario mediante ref/estado; ref adicional impide doble envío antes del render. Fallo posterior de onSaved se diferencia de fallo de guardado, y loadEvents(true) muestra en el calendario que el guardado sí se confirmó aunque la lectura falle. Pruebas de funciones reales extraídas por AST con transporte/setters simulados: timeout, doble envío, bloqueo tras éxito y fallo del refresco añadidos, 26/26 focalizadas aprobadas; TypeScript, lint y build aprobados. Pendiente comprobación interactiva de estos nuevos caminos en navegador; sin publicación ni cambios de esquema/datos productivos.

QA cliente de edición ante errores (2026-09-10): event-details-client.test.mjs ejecuta la función save real extraída por AST, con transporte y setters simulados. Cuatro casos aprobados: rechazo de red y reintento explícito con payload intacto; respuesta perdida seguida de 409 sin notificación de éxito; 503 con HTML y mensaje seguro; fallo de onSaved después de 200 sin segundo PATCH automático. Busy se libera e inputs se conservan. Incorporado a event-details.test.mjs: 24/24 aprobadas. No es interrupción real de red en navegador. Brechas detectadas por inspección: fetch carece de timeout explícito y error de refresco posterior al commit se presenta por el mismo catch genérico; debe distinguirse guardado confirmado de resultado incierto antes de implementar reintentos. No hubo cambios de aplicación ni producción.

QA de relaciones pobladas (2026-09-10): event-details-d1.test.mjs sustituye la tabla ficticia qa_related y el esquema mínimo por definiciones reconstruidas desde todas las migraciones SQL en SQLite en memoria y cargadas en D1 efímero. Ocho tablas pobladas (songs, event_sections, event_songs, event_assignments, event_song_assignments, event_song_settings, event_attendance, event_song_outcomes) se comparan campo a campo antes/después de conflicto concurrente, edición válida de hora/lugar y rollback por fallo de auditoría. Sin diferencias y foreign_key_check vacío en los tres controles; ensayo focalizado aprobado. No ejecuta migraciones sobre una base persistente; no equivale a prueba de todas las combinaciones de datos ni al recorrido HTTP/navegador con relaciones pobladas. Solo pruebas y documentación modificadas.

QA autenticado de edición y conflicto (2026-09-10): aplicación real en localhost:3012 con bindings Cloudflare forzados a local. En el borrador exclusivo `QA LOCAL — edición de actividad` (9 septiembre), dos formularios con la misma versión: A guardó 11:30 y `Sala QA guardada A`; B recibió aviso de conflicto y conservó su entrada sin sobrescribir A. Tras cerrar y volver a abrir, se verificaron valores vigentes; un nuevo guardado de `Sala QA recuperación verificada` terminó correctamente y persistió al recargar. Fecha 09/09/2026 no editable, horario 11:30–13:00 y estado Borrador conservados. La sesión del navegador estaba autenticada; no se manejaron credenciales. El borrador local queda identificado y sin canciones ni secciones: este ensayo no certifica conservación de relaciones pobladas, fallo de red/onSaved ni producción. Sin cambios de código, migraciones, commit, push o despliegue en este bloque.

QA frontera PATCH actividades (2026-09-09): event-details-request.test.mjs ejecuta PATCH completo extraído por AST, sameOrigin real y validadores reales con Request/Response nativos. Quince rechazos aprobados: origen ausente/ajeno/inválido, sesión ausente, rol sin edición, miembro ausente, ID inválido, JSON roto/null/array, acción desconocida, actividad ausente, título vacío, fecha distinta y previous obsoleto. Cero intentos de mutación de actividad en todos. Session lookup, ensureCatalogSchema y DB simulados: no certifica autenticación real ni que el inicializador no ejecute DDL. Integrado en event-details.test.mjs (suite general). Sin cambios de aplicación ni datos.

QA actualización de actividad D1 (2026-09-09): event-details-d1.test.mjs extrae por AST la rama update_details real y ejecuta validadores/Drizzle/lote D1 reales en Miniflare efímero. Rechaza nombre vacío, cambio de fecha, previous obsoleto, edición pasada sin confirmar y término inválido; dos llamadas con misma versión producen 200/409 y una auditoría; cambio de hora/lugar válido conserva estado completed y registro relacionado ficticio; trigger de fallo de auditoría revierte edición. Se usa esquema mínimo y tabla relacionada de control: no prueba todas las tablas de repertorio, autenticación, sameOrigin ni despacho HTTP. Seis pruebas focalizadas aprobadas; ensayo incorporado a remediación D1/R2. Sin base persistente ni producción.

QA A03 navegador con respuesta simulada (2026-09-09): fixture ignorado work/qa-dialog importa EventDetailsDialog y CSS reales mediante Vite aislado en 127.0.0.1:3011, sin plugin Cloudflare ni API/DB; fetch sustituido en el fixture por Response tras 12 s. Comprobado: nombre vacío deshabilita Guardar; busy bloquea campos/botones y Escape; Tab queda dentro en fecha de solo lectura; respuesta 409 muestra error y conserva nombre editado, vuelve a habilitar controles; Cancelar devuelve foco al disparador. Caso separado 200 cierra diálogo, invoca onSaved simulado y devuelve foco al disparador. No equivale a PATCH autenticado ni persistencia; reintento tras 409 sin cerrar y fallo de onSaved siguen sin prueba de navegador. Sin cambios de aplicación ni datos en este bloque.

QA A03 procesamiento aislado (2026-09-09): scripts/confirmation-dialog.test.mjs ejecuta el componente real transpilado con hooks y DOM simulados. Verifica transición busy sin reiniciar foco, Escape/clic exterior bloqueados durante procesamiento, Tab con controles deshabilitados o ninguno disponible, recuperación tras busy, select inicial visible y restauración del foco/overflow al cerrar. Una prueba aprobada e integrada en test:remediation. No simula un guardado HTTP ni React/DOM de navegador; la prueba interactiva de procesamiento sigue pendiente. Sin cambios de aplicación o datos en este bloque.

QA responsive A03 (2026-09-09): inspección visual local del diálogo de actividad a 390x844 y 768x1024. Móvil: documento 375 px, diálogo clientWidth/scrollWidth 318/318, desplazamiento vertical interno disponible. Botones medían 40 px; globals.css eleva el mínimo compartido a 44 px, confirmado por DOM en tablet tras actualización. Override de viewport restaurado. No se enviaron formularios. Pendiente ensayo interactivo del estado busy y revisión de otros diálogos; estas medidas no certifican todo el sistema ni teclado virtual real.

QA A03, formulario de actividad (2026-09-09): navegador local confirma foco inicial en Nombre, fecha no editable y ciclo Mayús+Tab hacia Guardar datos / Tab hacia Nombre. Se cerró con Escape sin guardar. Revisión del componente detecta efecto de foco reiniciado al cambiar busy y selector de tabulación incompleto. Corregidos: efecto ligado a apertura, lectura actual de busy, controles visibles/habilitados incluyendo select, foco en contenedor si no hay controles y restauración del overflow previo. Pendientes: prueba interactiva de procesamiento y revisión visual responsive; no se declara QA integral. Sin escrituras de datos ni despliegue.

A03 foco seguro corregido localmente (2026-09-09): ConfirmationDialog enfoca primer campo habilitado visible por tipo (no hidden), incluyendo select, o Cancelar si no hay campo; ya no enfoca acción primaria por defecto. Cancela requestAnimationFrame al desmontar. Navegador local confirma foco en Cancelar al abrir aviso de descarte, Escape cierra y devuelve foco al botón origen. TypeScript y lint aprobados. Sin datos guardados ni producción. Pendiente QA de diálogos con campos, estados busy y responsive; no se declara cierre completo de A03.

QA navegador local sin guardado (2026-09-09): título original temporal conservado al navegar a Recursos; estado Borrador sin guardar visible; Cancelar abre aviso y cancelar ese aviso conserva datos. Añadir fuente y enlace despliega controles; enlace inicia Privado. Se retiraron exclusivamente entradas temporales sin enviar formulario. Hallazgo A03 corregido: el aviso ahora inicia en Cancelar, el orden Tab/Mayús+Tab permanece dentro del diálogo y Escape devuelve el foco al botón origen. No se crearon registros ni subieron archivos; no equivale a QA de guardado completo. Estado dirty permanece tras devolver campos a vacío, observado sin tratarlo como pérdida de datos.

Control unificado posterior al alta y validadores (2026-09-09): pnpm run check completado con código 0: lint, 328 pruebas generales, 50 de remediación, ensayo integrado D1/R2, TypeScript y build. Revisión de A09 en tabla de roadmap actualizada para reflejar alta atómica sin declarar cerrada limpieza concurrente ni QA de navegador. No hubo cambios de aplicación en este bloque; documentación actualizada. Sin commit, push, despliegue ni acceso productivo.

POST completo, rechazo multipart (2026-09-09): ocho casos nuevos ejecutan POST real sin imports de servicios, con Request/FormData/File nativos y fileMatchesDeclaredType real: fuente null, etiqueta numérica, falso PDF, nueve archivos, 25 enlaces, JSON roto, sin usuario y sin rol. Respuestas 422/401/403 esperadas, sin escrituras editoriales. Suite de validación 12/12. Sesión, ensureCatalogSchema, rate limiter y lectura de títulos simulados; no valida infraestructura HTTP, autenticación real, origen real ni navegador. Solo pruebas/documentación, sin producción.

Validación de entradas (2026-09-09): POST y PATCH rechazan elementos null/primitivos/arrays en fuentes documentales antes de leer propiedades; POST comprueba etiqueta de subida de tipo string antes de clean. Evita excepciones por JSON mal formado estructuralmente. Cuatro pruebas de los validadores reales aprobadas, con FormData nativo: entradas inválidas sin excepción y conservación de fuente válida. Integradas en remediación. TypeScript y lint correctos. No son pruebas HTTP autenticadas; sin cambios de esquema o producción.

Alta, extremos de relaciones (2026-09-09): ampliado ensayo D1 aislado a 8 archivos simulados, 24 enlaces y 12 fuentes; confirma 32 recursos y 12 fuentes asociados al borrador, published=0 y auditoría song.draft_created. Fallo FK al final del lote revierte la ficha y sus relaciones, sin fuentes/recursos parciales. Ensayo aprobado. No prueba límites binarios, carga HTTP/multipart, validadores previos, resolución real de autores/temas ni sesión de navegador. Solo pruebas/documentación modificadas; producción intacta.

Validación del alta atómica (2026-09-09): TypeScript, lint y build correctos; remediación 38/38. El conteo baja desde 47 porque diez casos del diseño anterior se sustituyeron por un ensayo integrado D1 del nuevo recorrido, no porque se hayan ejecutado los mismos casos. Falta HTTP autenticado, extremos de archivos/fuentes y prueba de formulario en navegador; no se declara QA integral ni despliegue autorizado.

Alta atómica local (2026-09-09): se elimina el borrador intermedio. Archivos preparados bajo hymns/uploads/UUID, manifiesto antes de R2; ficha, relaciones, recursos, fuentes, auditoría y retiro de manifiesto en un único db.batch. app_meta song_create_v1:UUID captura last_insert_rowid inmediatamente después del INSERT y se retira dentro del mismo lote; no queda reserva persistente tras éxito/rollback. D1 emulado sin persistencia verifica rollback por FK, ausencia de ficha durante subida, tres altas concurrentes con IDs/asociaciones correctas, alta sin archivos y respuesta perdida tras commit. Prueba del cuerpo real con Drizzle real; no HTTP completo ni navegador. Catálogos de autores/temas se resuelven antes: pueden quedar entradas sin uso tras fallo, pero no ficha parcial. No hay migración ni despliegue. La carrera de limpieza compartida continúa abierta; no habilitar reintentos.

Alta, ampliación de recuperación y mapa de concurrencia (2026-09-09): 47/47 pruebas de remediación, incluyendo respuesta perdida después del commit y altas sin archivos (publicación/borrador). Son pruebas aisladas del cuerpo del alta con dependencias simuladas, no POST autenticado ni transacción D1 real. Inspección de status/trash/PATCH confirma que published=false no impide acciones de otro editor sobre la ficha intermedia. No se agregó un bloqueo solo de lectura por su ventana de concurrencia. Siguiente diseño a validar: preparación de recursos y commit único de ficha/relaciones, o reserva durable respetada en todas las mutaciones con recuperación de interrupciones. Concurrencia sigue abierta, sin cambios de aplicación ni producción en este bloque.

Verificación del cambio de alta (2026-09-09): TypeScript, ESLint y build completados; test:remediation 44/44. No se ejecutó QA de navegador ni integración de POST completo en este bloque. Cambio exclusivamente local, sin publicación ni migración. El diagnóstico retirado era un archivo local reproducible, sustituido por siete regresiones; no se eliminaron recursos de usuario.

A01/A09, corrección local del alta (2026-09-09): POST inicia published=false, registra todas las claves previstas antes de subir y conserva ficha/archivos en error. Publicación, auditoría y retiro del manifiesto comparten db.batch al final. No borra R2 ni canciones en catch; el mensaje indica revisar ficha por id antes de recrear y no presume rollback ante resultado ambiguo. Siete pruebas aisladas del cuerpo real por AST aprobadas, integradas en remediación. Se retiró el reproductor anterior de este catch, sustituido por regresiones. No cambia esquema ni producción. Pendientes: concurrencia con otro editor sobre el borrador intermedio, interrupción abrupta, QA autenticado y brecha de limpieza compartida. Las notas anteriores describen el defecto previo.

A01/A09, alta de himnos (2026-09-09): diagnóstico aislado del catch real del POST reproduce borrado R2 seguido de fallo D1 y referencia rota. Nuevo scripts/diagnose-song-create-cleanup.mjs, fuera de la suite positiva. OPERACION_LIMPIEZAS_PENDIENTES.md inventaría POST, PATCH, eliminación, avatar y generadores/sincronizador inspeccionados. POST sigue pendiente de recuperación durable y revisión de publicación anticipada; no se ha corregido ni desplegado. Cero consultas productivas y cero objetos reales eliminados.

A01/A09, carrera reproducida (2026-09-08): diagnose-cleanup-race.mjs ejecuta cleanUnreferencedFiles con DB/R2 simulados y añade una referencia después de la lectura vacía. Se reproduce referencia a objeto eliminado y retorno true. Es diagnóstico de brecha, no cobertura de seguridad aprobada, y no se integra como regresión positiva. Procedimiento operativo actualizado con alternativas de reserva coordinada o aplazamiento de borrado físico. Sin cambios de aplicación, política de retención, esquema ni objetos reales; riesgo permanece abierto.

A06, reverificación y puertas de homologación (2026-09-08): compare-schema reproduce 23 migraciones, 36 FK y 29 índices compartidos sin diferencias detectadas en elementos comparados. Persisten tres tokens ausentes de Drizzle, índice archived/created solo SQL, CHECK assignment_mode solo inicializador y diario sin 0017–0022. Ensayos de instalación limpia/índice aprobados (la invocación incluye dos veces el ensayo de instalación por importación; no contar como cobertura adicional). DATABASE.md ahora clasifica el tratamiento seguro de cada diferencia y orden de activación. No se modificaron esquema, diario, snapshots ni bases existentes.

A04, manejador de himnos (2026-09-08): hymn-editor-save.test.mjs extrae submit real por AST y simula FormData/red. Siete casos: 409, desconexión, respuesta sin id, limpieza pendiente, activo, borrador y archivado. Conserva objetos de campos/recursos, revisión e intención preserve, mantiene dirty en errores y distingue confirmación con limpieza pendiente de fallo. Integrado en song-edit-preservation.test.mjs; test:remediation 37/37. No valida serialización DOM nativa, archivos binarios/subidas ni sesión real. Los tres manejadores tienen cobertura aislada, pero no se declara cierre de A02/A04 ni autorización de migraciones.

A04, manejador de asistencia (2026-09-08): attendance-editor-save.test.mjs extrae saveAll real por AST y ensaya 409, desconexión, éxito sin revisión válida, fallo posterior de repertorio, éxito completo y bloqueo de segundo envío. Seis casos nuevos; attendance.test.mjs 11/11. Conserva marcas, no invoca guardado de repertorio si asistencia falla, libera bloqueo y distingue asistencia guardada/repertorio fallido sin mensaje de éxito total. El flujo es secuencial, no una transacción común. Prueba aislada del manejador, no DOM ni QA autenticado. Sin cambios de aplicación o DB.

A02, manejador de guardado verificado (2026-09-08): nueva prueba designation-editor-save.test.mjs extrae saveAllAndExit del AST del editor real y lo ejecuta aislando red/router/estado. Tres casos aprobados: 409, desconexión y éxito. Verifica preservación de objetos de selección, revisión enviada, override instrumental vacío, liberación de busy en error y navegación solo tras éxito. Integrada mediante save-designations.test.mjs; test:remediation 30/30. No ejecuta React/DOM ni dos sesiones autenticadas; ese QA permanece pendiente. Sin cambios de aplicación, DB ni despliegue en este bloque.

A02, orientación de conflicto (2026-09-08): los dos mensajes 409 de designaciones indican conservar/anotar selecciones o compararlas en otra pestaña antes de recargar, y explicitan que recargar descarta cambios sin guardar. Inspección de event-planner confirma que respuesta no OK lanza al catch (solo setError/setBusy), sin load, navegación ni reinicio de selecciones; navegación al calendario únicamente tras éxito. Cambio limitado a texto del endpoint, sin modificar tokens ni SQL. No equivale a una prueba interactiva de dos sesiones ni ofrece combinación automática de versiones.

A02/A04, revisión conjunta de conflictos (2026-09-08): test:remediation-integration pasó nuevamente en D1/R2 sin persistencia. Incluye dos guardados simultáneos de la misma revisión en himnos, asistencia y designaciones, un único ganador y rollback de lotes fallidos; himnos comprueba correspondencia entre ficha y recurso, y asistencia rechaza actividad cancelada. Inspección de mensajes 409: asistencia/himnos recomiendan comparar cambios antes de recargar, mientras designaciones pide recargar directamente. Pendiente homologar ayuda de resolución después de verificar preservación del estado en su editor. No se afirma QA autenticado de los tres formularios ni equivalencia entre pruebas del helper de himnos y PATCH completo. No se aplicaron migraciones a bases existentes ni se desplegó.

A07, actualización explícita (2026-09-08): SongUsageExplorer incorpora Actualizar indicadores, deshabilitado durante carga, mantiene filtros y selección, renueva límite temporal y reinicia historial mediante clave de generación. Aviso aclara que no hay snapshot común y que incorporar canciones nuevas requiere recargar catálogo/página. CSS acotado con botón de 44 px y apilado móvil. Navegador local: buscar Bendito Jesús y actualizar conserva búsqueda/selección; devuelve 216 interpretaciones globales y tres entradas del historial. pnpm run check completo aprobado (código 0). Pendiente verificación visual móvil del nuevo control y error interactivo; sin cambios de DB, migraciones ni despliegue.

A07, escrituras intercaladas (2026-09-08): prueba nueva del GET real sobre SQLite en memoria intercala una inserción reciente entre páginas. Conserva las seis filas anteriores sin duplicar, excluye conferencia bajo filtro service y muestra la nueva fila al reiniciar la lectura. Resumen inicial 6 frente a resumen nuevo 7 demuestra que no existe snapshot común. Archivar la canción ficticia vacía correctamente una lectura posterior incluso con cursor anterior. Suite focalizada 22/22. No prueba todos los cambios de orden/fecha ni concurrencia productiva. Riesgo abierto: resumen y páginas pueden reflejar momentos diferentes; una inserción por encima del cursor exige recargar para verla. Sin modificación de código productivo ni bases existentes.

A07, teclado y timeout (2026-09-08): navegador local autenticado cambia tipo a especiales (0 interpretaciones) y vuelve a todas (216); foco permanece en el selector tras ambas respuestas. No demuestra carreras de red. Las capacidades disponibles no exponen desconexión de red; no se interrumpió el servidor. Dos nuevas pruebas de efectos reales con reloj simulado verifican ausencia de cancelación a 14.999 ms y aborto/error a 15.000 ms, tanto resumen como historial; suite focalizada: 21/21 aprobadas. Pendiente clic interactivo de Reintentar tras fallo real y cambios de datos concurrentes. Sin cambios de aplicación, datos o despliegue.

Control general posterior a pruebas de efectos (2026-09-08): pnpm run check finalizó con código 0: ESLint, suite general, 27 pruebas de remediación, integración D1/R2 aislada, TypeScript sin incremental y build vinext completo. No hubo cambios de aplicación en este bloque. Se corrigió el resumen vigente de REMEDIACION_AUDITORIA_2026-09.md para reflejar integración y ensayos de A07 sin presentar como cerrados los pendientes interactivos/productivos. Este resultado no autoriza despliegue ni certifica migraciones en producción, cuotas reales o QA de sesión.

A07, efectos de carga (2026-09-08): scripts/song-usage-effects.test.mjs ejecuta los efectos reales de ambos componentes mediante hooks registrados mínimos y fetch simulado, sin red ni DB. Verifica descarte de JSON tardío tras cleanup, fallo de red seguido de ejecución exitosa y conservación de filas/cursor del historial en error. Dos pruebas aprobadas e integradas en la suite de paginación. No sustituye QA DOM: no reproduce clic en Reintentar, interacción rápida real, timeout de 15 s ni actualización concurrente del servidor. Código de aplicación sin cambios en este bloque.

A07, comparación D1 emulado (2026-09-08): scripts/measure-song-usage-d1-scale.mjs crea una base efímera sin persistencia ni credenciales, con seis índices relevantes existentes, 200 canciones, diez canciones por evento y 1.000/10.000/100.000 apariciones; combina service/conference y performed/skipped. Compara SQL actual frente a history AS MATERIALIZED, seis escenarios, cuatro ejecuciones por variante (primera descartada). Paridad exacta de filas/campos en todos; totales y conservación del tamaño verificados. Actual, historial completo: 75,77/91,71/293,39 ms; alternativa 76,96/92,72/285,56 ms. Conferencias a 100.000: actual 170,42 ms, alternativa 179,24 ms. Cuatro ordenamientos temporales en ambas. No hay ganancia consistente: se conserva SQL de aplicación. Son tiempos de ida/vuelta locales, NO CPU/cuotas facturadas ni una reproducción completa de producción. Pendiente: QA de error/reintento y respuestas concurrentes; coste real Cloudflare no medido. Cero consultas de producción y ninguna migración aplicada a bases existentes.

A07, escala sintética (2026-09-08): nuevo scripts/measure-song-usage-scale.mjs ejecuta la consulta real sobre SQLite en memoria, 200 canciones y 1.000/10.000/100.000 apariciones ficticias. Tras calentamiento, mediana de tres ejecuciones: 2,16/17,24/212,45 ms; JSON del resumen 37.103/37.903/38.703 bytes; gzip 1.960/1.986/1.965 bytes. Se verifican 200 filas, totales e intervalos y conservación del número de apariciones. Lecturas de producción: cero. Conclusión: respuesta acotada por catálogo, pero cálculo crece con historial. No son métricas D1 facturadas ni benchmark de la infraestructura real; fixture reducido sin reproducir todos los índices/distribuciones de producción. Pendiente medir D1 aislado representativo y evaluar alternativas con paridad antes de cambiar SQL, índices o caché.

A07, QA adaptable (2026-09-08): navegador local autenticado probado a 390×844, 768×1024 y 1280×900. Ancho de documento respectivamente 375, 753 y 1265 px (sin desbordamiento horizontal global); controles medidos sin desbordamiento interno en tablet y escritorio. Captura móvil revisada para cabecera, selector de período e indicadores. En escritorio, catálogo y filas: 704 px de ancho y 704 px de contenido. Tamaño del navegador restaurado al finalizar. Esta comprobación no cubre todos los textos/extremos, interacción táctil física ni fallos de red. Pendientes: fallo/reintento interactivo, concurrencia de lecturas y coste D1 en volumen. Sin cambios de datos o despliegue.

A07, continuidad de filtros (2026-09-08): los controles de Alabanzas permanecen montados durante carga y error; resumen y detalle se muestran solo cuando la respuesta corresponde al filtro vigente y es correcta. Reintentar no borra las preferencias. Verificación: TypeScript y lint correctos, 17 pruebas de indicadores/paginación aprobadas; limpiar filtros en navegador local devuelve 216 interpretaciones, 141 distintas, 110 días y 38 sin registro. No se han simulado aún fallos de red en navegador ni validado móvil/tablet en este bloque. Sin cambios de datos, migraciones o despliegue.

Estado posterior A07: Alabanzas ya carga catálogo liviano, resumen agregado autenticado y detalle remoto paginado de 20 filas para la canción seleccionada. Se retiró la consulta y serialización del historial completo de la página. SQL central en lib/song-usage-aggregate.ts; el candidato de scripts reexporta esa misma consulta para no duplicarla. Pruebas de rutas verifican permisos y filtros, más D1 aislado y paridad del respaldo. QA local con sesión: 216 interpretaciones, 141 distintas, 110 días, 38 sin registro; búsqueda y filtro conferencia vacío comprobados. Pendientes: responsive, fallo/reintento interactivo, concurrencia durante lectura y medición D1 en volumen. Las descripciones de transporte completo posteriores son históricas.

Transporte local de Alabanzas: las apariciones usan tuplas tipadas internas, reconstruidas al mismo modelo de interfaz. Respaldo aislado (187 canciones/210 apariciones): JSON 74.051 → 67.121 bytes y gzip 8.597 → 8.370 frente al empaquetado previo. Paridad exacta comprobada. No cambia consultas ni reduce filas D1; permanece pendiente sustituir el historial inicial por agregados equivalentes y detalle paginado.

Actualización local de Alabanzas: el detalle pagina la instantánea ya recibida, sin volver a consultar el endpoint por cada selección o ampliación. Se retiró el lector remoto transitorio que duplicaba tráfico. La carga inicial completa permanece; el endpoint paginado queda preparado, sin consumidor de interfaz, para la futura sustitución por agregados. No se afirma ahorro de filas D1 ni publicación.

Lectura Cloudflare del 8 de septiembre: Workers Free confirmado; las métricas posteriores del servicio muestran 777 invocaciones, CPU 10 ms y cero errores en 24 horas. El desglose por ruta sigue pendiente porque Logs/Traces están deshabilitados. Detalles, períodos y límites en el seguimiento. La consulta de últimas cinco actividades de Resumen ahora selecciona las actividades antes de contar canciones/asistencia por separado (local); paridad verificada en respaldo y datos ficticios. Sin publicar ni modificar producción.

Equipo usa agregación histórica en D1 (local, sin publicar). Devuelve totales por integrante, sin transportar todas las asistencias al Worker. Alabanzas envía los metadatos de cada actividad una sola vez y reconstruye el historial en el navegador, con paridad exacta verificada. Todavía consulta el historial completo en D1; agregación/paginación de esa consulta sigue pendiente. Consultar seguimiento para medidas y límites.

Optimización local de Indicadores/Actividades: carga solo los seis eventos que representa y sus datos relacionados. Paridad comprobada con historial ficticio. Equipo agrega el historial en SQL; Alabanzas y Resumen todavía conservan sus cargas históricas. Sin publicar y sin cambios en datos.

La eliminación definitiva y el reemplazo de recursos comparten comprobación de referencias antes de limpiar R2: conservan archivos usados por otras canciones, materiales de estudio y avatares. Los manifiestos protegidos permanecen pendientes. Esto no elimina la ventana de concurrencia entre la comprobación D1 y el borrado R2; no se habilita limpieza masiva ni automática.

Vista local `/admin/limpiezas`: revisión administrativa paginada de manifiestos pendientes, solo lectura y sin llamadas R2. Reintentos no habilitados; falta controlar referencias concurrentes y realizar QA autenticado/responsive. Sin publicar.

La revisión local de edición de himnos preserva recursos históricos de tipo vídeo y agrega control de concurrencia cliente/servidor hasta el commit. Este último exige 0021 (columna y trigger), preparada y probada solo en memoria. No está publicada; faltan QA autenticado y activación coordinada. Ver el seguimiento para límites de limpieza de subidas e importaciones externas.

Actualización 2026-09-08: acceso Cloudflare recuperado. D1 productivo pasó quick_check y foreign_key_check; conteos actuales: 194 canciones, 35 actividades, 694 recursos. Respaldo exportado y restaurado en SQLite aislado; 0019 probada únicamente en memoria sin alterar valores preexistentes. Ver el seguimiento para evidencia y pruebas aún pendientes; las notas de bloqueo inicial posteriores son históricas.

Implementación local: borrado recuperable, guardado condicional de designaciones y asistencia, cierre de menús, logout por POST, protección contra DDL automático fuera de desarrollo y entrega parcial/condicional de recursos. Estado y límites en el [seguimiento por lotes](REMEDIACION_AUDITORIA_2026-09.md). Nada de este lote se ha desplegado. Designaciones exige 0019 y asistencia exige 0020, ambas aditivas, preparadas pero no aplicadas a bases existentes.

Consultar [Auditoría técnica 2026-09-08](AUDITORIA_TECNICA_2026-09-08.md) para los hallazgos originales. Las comprobaciones de integridad productiva indicadas arriba no certifican todo el sistema: siguen pendientes QA autenticado/responsive, métricas operativas y remediaciones detalladas en el seguimiento.

La vista para compartir ofrece Verde (predeterminado), Claro y Tradicional. El calendario agrupa edición de horario/lugar, duplicación y eliminación en «Más acciones»; el cierre del menú tiene una incidencia abierta en la auditoría.

## Objetivo

Himnodia IBGI es la plataforma interna para centralizar el catálogo himnológico, letras, información histórica, tonalidades y recursos musicales utilizados por la Iglesia Bautista Gracia Independiente (IBGI).

---

## Estado general

La aplicación cuenta con sus funcionalidades principales implementadas y se encuentra en desarrollo activo sobre un stack TypeScript moderno adaptado para ejecutarse en el edge.

---

## Repositorio y control de versiones

- **Repositorio principal**: `PabloHerreraAlarcon/himnodia-ibgi`
- **Rama principal**: `main`
- **Remoto principal de GitHub**: `github`
- **Remoto secundario / histórico**: `origin`

---

## Stack tecnológico comprobado

- **Framework principal**: Next.js 16 (App Router) + React 19 + TypeScript 5.9
- **Empaquetador y entorno de ejecución**: `vinext` (v1.0.0-beta.8) con Vite 8 y `@cloudflare/vite-plugin` (Cloudflare Workers)
- **Base de datos relacional**: Cloudflare D1 (SQLite en el edge) mediante binding `env.DB`
- **ORM**: Drizzle ORM (`drizzle-orm/d1`) con dialecto SQLite
- **Almacenamiento de archivos**: Cloudflare R2 mediante binding `env.FILES`
- **Autenticación**: Supabase Auth (`@supabase/ssr` con cookies en servidor)
- **Estilos e iconos**: CSS personalizado + Lucide React

---

## Rutas y páginas de la aplicación

### Interfaz de usuario (App Router)
- `/`: Catálogo y biblioteca principal interactiva (búsqueda local sobre índice liviano, carga progresiva de fichas, caché acotada, filtros por categoría y tonalidad, paginación adaptativa, visor de letras, historias, fuentes documentales, notas y visor integrado de Drive y YouTube). Para coordinación y administración, el menú de Biblioteca muestra conteos exactos de notas, atención, borradores, archivo y papelera.
- `/login`: Inicio de sesión para miembros con correo y contraseña.
- `/activar-cuenta`: Solicitud de enlace OTP para la activación de cuentas invitadas.
- `/recuperar-contrasena`: Formulario para solicitar reestablecimiento de contraseña.
- `/actualizar-contrasena`: Formulario autenticado para fijar nueva contraseña.
- `/hymnos/nuevo`: Formulario de creación y publicación de canciones (requiere rol `coordinator` o `admin`).
- `/hymnos/[id]/editar`: Formulario de edición completa de canciones (requiere rol `coordinator` o `admin`).
- `/papelera`: Gestor de canciones en estado de borrado lógico (*soft delete*) con opción de restaurar o eliminar definitivamente.
- `/borradores`: Área privada para que administradores y coordinadores completen y publiquen futuros himnos sin mostrarlos en la biblioteca. Indica el estado y los datos esenciales aún pendientes.
- `/archivo`: Área privada y reversible para conservar himnos fuera del repertorio activo, con estado visible, motivo opcional, restauración y opción de deshacer.
- `/gestion`: Centro editorial responsivo para coordinación y administración, con accesos y conteos de himnos con notas, que requieren atención, borradores, archivo y papelera.
- `/repertorio`: Calendario anual privado para músicos, coordinadores y administradores. Permite crear cultos, conferencias, ensayos y actividades especiales con nombre libre; ordenar secciones e himnos; publicar, duplicar y eliminar actividades; consultar el historial de uso de himnos; y abrir un visor imprimible o descargable en formatos tradicional e Himnodia.
- `/repertorio/[fecha-id]`: Constructor protegido del programa de una actividad, con una URL canónica legible como `/repertorio/2026-08-30-1`, cuatro pasos de preparación (programa, designaciones, distribución y vista para compartir), ordenamiento por arrastre, edición de secciones e himnos y hasta cinco presets de secciones compartidos por todo el equipo. Para músicos funciona como visor de actividades publicadas. Los enlaces numéricos anteriores redirigen sin romper marcadores existentes.
- `/repertorio/[fecha-id]/confirmar`: Módulo independiente para que coordinación y administración registren la asistencia del equipo musical y confirmen las alabanzas efectivamente interpretadas sin mezclar este trabajo posterior con el constructor del culto. El repertorio puede finalizarse cuando todas las alabanzas tienen resultado, aunque la asistencia siga pendiente; esta última puede completarse o corregirse después de manera independiente.
- `/repertorio/[fecha-id]/ver`: Visor de lectura de un repertorio publicado, preparado para impresión, PDF y descarga como imagen.
- `/estadisticas`: Área privada para coordinación y administración con cuatro vistas: resumen, uso de alabanzas, participación del equipo y actividades finalizadas. La trazabilidad musical permite buscar y filtrar todo el catálogo activo, diferencia programas publicados de interpretaciones u omisiones confirmadas y enlaza cada registro con su actividad de origen. “Sin registro confirmado” se limita deliberadamente al historial contenido en Himnodia.
- El constructor incorpora designación musical por alabanza, voces (con `Voz 1 · Dirige`) y distribución visual de instrumentistas en puestos escalables por familia instrumental.
- En escritorio, los pasos principales del constructor comparten un contenedor centrado de hasta `1200px`; en pantallas menores aprovechan el ancho disponible con espaciado responsivo. La escala tipográfica funcional fue ajustada para mejorar la lectura sin perder la densidad visual de Himnodia.
- `/admin`: Panel administrativo con secciones:
  - `Resumen`: Métricas generales del sistema.
  - `Usuarios y roles`: Invitación de integrantes, asignación de roles y estados, y envío de correos de acceso.
  - `Actividad`: Registro administrativo paginado con filtros por periodo, área e integrante; identifica las alabanzas afectadas y los campos modificados, y traduce los eventos a descripciones legibles sin mostrar contenido sensible.
  - `Seguridad`: Visualización de los controles de acceso y políticas de visibilidad.

### Rutas de autenticación (`/auth/*`)
- `POST /auth/login`: Validación de credenciales e inicio de sesión.
- `POST /auth/logout`: Cierre de sesión y limpieza de cookies, con validación de origen (corrección local pendiente de publicación).
- `POST /auth/activate`: Emisión de enlace OTP para usuarios invitados registrados en la base de datos.
- `POST /auth/recover`: Solicitud de recuperación de contraseña con Supabase.
- `GET /auth/callback`: Intercambio de código de autorización por sesión (`exchangeCodeForSession`).
- `POST /auth/update-password`: Actualización de la contraseña del usuario autenticado.

### Endpoints de API (`/api/*`)
- `GET /api/songs`: Consulta del catálogo público/privado serializado (`loadCatalogPayload`).
- `POST /api/songs`: Creación de himno, subida de archivos a R2 y vinculación de autores/temas/recursos.
- `PATCH /api/songs/[id]`: Modificación de metadatos, letras y recursos de un himno.
- `DELETE /api/songs/[id]`: Eliminación permanente de base de datos y archivos en R2 (solo admin, canción en papelera).
- `POST /api/songs/[id]/trash`: Envío de himno a la papelera (*soft delete*).
- `POST /api/songs/[id]/status`: Publicación de borradores, archivo y restauración al repertorio con registro de auditoría.
- `GET /api/workflow`: Consulta protegida de borradores o himnos archivados.
- `DELETE /api/songs/[id]/trash`: Restauración de himno desde la papelera.
- `GET /api/trash`: Listado de himnos en papelera.
- `GET /api/resources/[id]`: Streaming / descarga de recursos en R2 con validación de permisos privados.
- `POST /api/admin/users`: Creación/invitación de un nuevo integrante.
- `PATCH /api/admin/users`: Cambio de rol o estado (`active`, `invited`, `suspended`).
- `POST /api/admin/users/recovery`: Envío de correo administrativo de recuperación.
- `GET /api/repertoire`: Consulta protegida de actividades del calendario dentro de un período acotado.
- `POST /api/repertoire`: Creación protegida de cultos, conferencias, ensayos y actividades especiales por administradores o coordinadores.
- `GET`, `PATCH` y `DELETE /api/repertoire/[id]`: Consulta, publicación o retorno a borrador y eliminación de una actividad según rol y estado.
- `POST /api/repertoire/[id]/duplicate`: Duplicación protegida de una actividad y su programa en una nueva fecha.
- `POST`, `PATCH` y `DELETE /api/repertoire/[id]/sections`: Creación, edición y retiro de secciones visuales del programa.
- `GET` y `POST /api/repertoire/presets`: Consulta compartida y creación protegida de presets globales de secciones.
- `GET` y `PUT /api/repertoire/[id]/attendance`: Consulta y reemplazo atómico de la asistencia del equipo musical de una actividad.
- `GET`, `PUT` y `PATCH /api/repertoire/[id]/completion`: Consulta y guardado de resultados de las alabanzas, finalización de la actividad y reapertura protegida para correcciones.
- `DELETE /api/repertoire/presets/[presetId]`: Retiro protegido de un preset global.
- `POST /api/repertoire/[id]/presets/[presetId]`: Aplicación atómica de un preset únicamente cuando el programa está vacío.
- `POST` y `DELETE /api/repertoire/[id]/songs`: Incorporación o retiro de himnos publicados en una actividad.
- `PUT /api/repertoire/[id]/order`: Persistencia del orden combinado de secciones e himnos.
- `GET /api/repertoire/songs`: Búsqueda protegida de himnos publicados para el constructor y consulta de su último uso en cultos o conferencias.

---

## Variables de entorno y bindings

### Variables de entorno (`.env*`)
Las variables con prefijo `NEXT_PUBLIC_*` son expuestas al cliente (navegador) y no deben utilizarse para almacenar secretos o claves privadas:

- `NEXT_PUBLIC_SITE_URL`: URL pública base de la aplicación.
- `NEXT_PUBLIC_SUPABASE_URL`: Endpoint del proyecto Supabase.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Clave pública de Supabase.

### Bindings de Cloudflare (definidos en `wrangler.jsonc`)
- `DB`: Instancia de base de datos Cloudflare D1.
- `FILES`: Bucket de almacenamiento Cloudflare R2.
- `MUTATION_RATE_LIMITER`: protección por integrante autenticado para creaciones y ediciones costosas.

---

## Estado de seguridad

- **Autenticación y RBAC**: Implementados mediante Supabase Auth y sincronizados con la tabla `users` en D1 (`admin`, `coordinator`, `musician`, acceso público).
- **Control de acceso y filtrado**: Implementados en servidor (filtrado de campos como `director_notes` e `instrumentation`, y verificación de visibilidad de recursos en `/api/resources/[id]`).
- **Protecciones adicionales**: validación de origen, firmas binarias para archivos, límite de tasa en las operaciones costosas de catálogo y cabeceras globales contra clickjacking, interpretación MIME y filtración innecesaria de procedencia.
- **Schema en producción**: si la migración vigente está registrada, el arranque evita el bloque de DDL compatible; las bases locales antiguas conservan una vía de inicialización segura.

---

## Estado de despliegue

- **Entorno productivo único**: Cloudflare Workers publicado oficialmente en `https://ibgi.himnodia.cl/` y disponible también en la URL técnica `https://himnodia-ibgi.phdigital.workers.dev/`, con D1 y R2 enlazados. La integración histórica de Sites fue retirada del repositorio.
- **Instantánea histórica verificada al 2026-08-26**: 181 alabanzas, 27 integrantes y 4 actividades; en esa revisión no se detectaron registros huérfanos. Estas cifras no son un conteo en vivo y deben actualizarse mediante una consulta de solo lectura antes de utilizarlas en una operación de importación o conciliación.
- **Pipeline de calidad**: lint, pruebas, TypeScript y build agrupados en `npm run check` y ejecutados también por GitHub Actions.

---

## Funcionalidades pendientes / Próximos pasos

### Actividades especiales — publicada 2026-09-07

- Nueva opción «Actividad especial» con nombre libre obligatorio. Conserva calendario, programa, designaciones, asistencia, cierre, duplicación y exportación del flujo ordinario.
- Categoría propia `special`, distinguida en filtros e historial de indicadores. Los ensayos siguen excluidos de las interpretaciones.
- No se crean tablas, columnas ni migraciones SQL. Publicada en GitHub (`622f024`) y Cloudflare Workers (versión `72571a81-27d4-4914-bc5c-a91901a1cc44`); no se alteraron actividades productivas.

### Revisión UX — publicada 2026-09-07

- El calendario incorpora «Editar horario y lugar», con la fecha de la actividad fija, también para actividades realizadas y con confirmación para fechas pasadas. Esta edición no debe alterar programa, designaciones, asistencia, resultados ni estado. Los enlaces anteriores siguen resolviéndose por ID. La comprobación integral del flujo y de concurrencia permanece en el plan de QA de la auditoría vigente.
- La confirmación mantiene montadas ambas pestañas y ofrece «Guardar asistencia y repertorio». Guarda solo los cambios pendientes, informa fallos sin descartar las selecciones y avisa antes de abandonar la página con cambios. Las dos escrituras siguen siendo independientes en servidor: si falla la segunda, se conserva la primera y se comunica el error; no se presenta como una transacción conjunta.
- «Guardar y finalizar repertorio» guarda primero ambas pestañas y solo después cierra las alabanzas. No exige completar la asistencia pendiente y permite corregirla después.

1. **Perfil de integrantes**: implementado en `/perfil`, con fecha de nacimiento opcional, edad calculada, edición de datos personales, fotografía privada optimizada a WebP y acceso al flujo seguro de contraseña.
2. **Modularización del constructor**: dividir progresivamente el componente principal de repertorio en piezas probadas y reversibles.
3. **Documentación de repertorio**: continuar en lotes pequeños siguiendo `docs/EDITORIAL_RESEARCH.md`, conservando los datos existentes y asociando cada aporte a sus fuentes.
4. **Dirección futura instalable**: evolucionar Himnodia hacia una PWA instalable cuando la experiencia móvil y tablet esté consolidada. La meta incluye repertorios seleccionados disponibles sin conexión, control explícito de descarga de recursos externos y una política de caché que nunca exponga datos privados ni oculte la vigencia del contenido.
