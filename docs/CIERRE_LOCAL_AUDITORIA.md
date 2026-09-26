# Cierre local de auditoría — actualizado el 14 septiembre 2026

Nota de consolidación 2026-09-24: este archivo conserva evidencia cronológica y procedimiento futuro. Estado vigente en PROJECT_STATE.md; siguiente tarea en HANDOFF.md. Las notas antiguas pueden describir pendientes ya resueltos.

## Próximos bloques para optimización

No se asigna porcentaje de cierre: el número de pruebas no mide recorridos reales ni riesgo restante. Hay cinco bloques locales, con dependencias diferentes:

1. Compatibilidad: reconciliar modelo/snapshots/journal en copia aislada, verificar altas y lecturas en la versión soportada, revisar inicializador. Criterio: esquema esperado y generación sin SQL inesperado; hoy pendiente.
2. QA funcional/sesiones: recorridos autenticados de creación, duplicación, guardados, conflictos, archivo e historial; móvil/tablet; PDF/audio. Criterio: matriz de roles y resultados documentada, incluidos errores de red.
3. Archivos: inventario y presupuesto de retención; diseño de eliminación coordinada. Criterio: política implementable y verificada; retención actual no implica eliminación a 30 días.
4. Herramientas: resolver aviso de dependencias de desarrollo con actualización compatible e instalación reproducible. No actualizar ni usar red en este bloque por defecto.
5. Rendimiento: medir catálogo, calendario, estadísticas y payloads con escenarios representativos. Puede avanzar ahora en local; medición real de cuotas se reserva para etapa remota autorizada.

Publicación es una etapa posterior separada. Los bloques 2 y 5 pueden avanzar mientras el 1 continúa pendiente. La preparación multiiglesia es un alcance posterior y no un requisito para optimizar IBGI.

Medición 14/09: benchmark ampliado a 200 canciones activas y a 1.000 filas de catálogo con 200 canciones históricas retiradas más 800 borradores sin uso. Con 100.000 participaciones ambos devuelven 200 filas y 38.703 bytes JSON; igualdad exacta de agregados antes/después del cambio editorial. Medianas en esta ejecución 334,53 ms activa y 485,73 ms mixta; SQLite local, índice song_id incluido en fixture, control completo ejecutándose simultáneamente. No extrapolar latencia ni ahorro facturado en D1. Queda demostrada estabilidad del payload, no igualdad del coste de cómputo.

## Alcance acordado

Esta etapa es exclusivamente local. No consultar Cloudflare, renovar autenticación remota, aplicar migraciones productivas ni desplegar. Una instrucción de continuar este roadmap no amplía ese alcance. Preservar el entorno de desarrollo activo y usar bases efímeras para ensayos de actualización/restauración.

## Estado comprobable

| Bloque | Evidencia local | Pendiente |
| --- | --- | --- |
| Integridad y actualización | 23 migraciones reconstruidas; 36 FK y 30 índices comparados; respaldo del 08/09 probado en memoria conservando valores anteriores | Inicializador completo, mecanismo de aplicación y reconciliación del modelo/metadatos |
| Estadísticas | Agregados y detalle paginado; historial conservado por archivo/papelera; 3.008 comparaciones sobre respaldo | QA interactivo actualizado y consumo real en una etapa futura |
| Guardados | Pruebas de concurrencia, rollback y recuperación para actividades, asistencia, designaciones e himnos | Matriz autenticada completa de roles y recorridos |
| Archivos | Retención de objetos y manifiestos; sin borrado físico automático desde edición | Inventario, presupuesto y eliminación coordinada; 30 días no implementados |
| Migraciones | Generación bloqueada ante diario incompleto; diagnóstico local de metadatos | Reconciliación real: no está resuelta por añadir pruebas o mensajes |
| Seguridad y recursos | Barreras de origen/roles y respuestas multimedia probadas en fixtures | Sesiones completas, audio/PDF real, dependencias de desarrollo |

El journal de Drizzle describe historial de generación. d1_migrations describe aplicación por base. Completar el primero no aplica SQL ni demuestra estado del segundo. La reconciliación puede ensayarse localmente; no requiere consultar producción. Los tokens ausentes del modelo conservan compatibilidad de lecturas anteriores, pero son deuda explícita pendiente.

La compatibilidad incluye también escrituras: el ensayo del 12/09 confirma que INSERT de Drizzle incluye una columna declarada con default aunque el payload la omita. El plan de sustituir solo SELECT completos es insuficiente. Para homologar el modelo se requiere primero esquema aditivo compatible en los entornos de ejecución o adaptar todos los consumidores de lectura y escritura. Mantener pendiente este bloque y continuar QA funcional no implica certificar el diario.

## Validación común

20/09 — preservación ante payload incompleto: validateSongDesignations exige voices/instruments como objetos y overrideInstruments boolean explícito; rechaza puestos desconocidos y valores no string. validateBaseAssignments rechaza userId ausente/no string. Objetos vacíos y string vacío explícitos siguen permitidos para desasignar. Ruta existente devuelve 422 antes de saveDesignations; no se altera transacción, esquema ni datos. Cliente actual envía estos campos. Suite focalizada 24/24 aprobada. No demuestra causa de pérdida reportada en producción, no recupera datos ni impide un vaciado explícito válido. Control integral: work/audit-designation-input-check.log.

20/09 — retorno de foco al cancelar edición: antes de retirar el menú, la acción de editar enfoca su botón Más acciones persistente; useDialogFocus lo captura como origen. Verificación real en localhost: abrir edición enfoca Nombre; Escape cierra, conserva tarjeta sin estado de carga y devuelve foco a Más acciones. TypeScript y 8 pruebas focalizadas aprobados. No se guardaron datos. Este ensayo cubre cancelación sin envío, no retorno tras recarga por resultado incierto ni guardado confirmado; esos casos siguen pendientes. Cambio posterior al control completo de 435 pruebas.

20/09 — accesibilidad del alta: extraída sin duplicar la lógica existente como useDialogFocus en confirmation-dialog.tsx y reutilizada en CreateEventDialog. QA real localhost: foco inicial en tipo, Shift+Tab envuelve al último botón, Tab desde último vuelve a Cerrar, Escape cierra y devuelve foco a Crear actividad. Sin envíos ni registros nuevos. Control completo work/audit-focus-check.log exit 0: 355 generales + 78 remediación + 2 integración = 435, lint, TypeScript y build aprobados. Retorno al disparador de Más acciones después de editar y matriz responsive/roles siguen pendientes; este resultado no cierra auditoría completa.

20/09 — cierre de edición: EventDetailsDialog comunica si debe refrescar al cerrar. Sin envío o tras rechazo confirmado no recarga; éxito o respuesta incierta conserva necesidad de consulta, incluso si después ocurre un rechazo. Calendario respeta esa señal. Siete pruebas focalizadas aprobadas; control integral iniciado en work/audit-close-check.log, resultado pendiente de registrar. Retorno del foco a Más acciones y accesibilidad de CreateEventDialog siguen abiertos. Sin modificaciones de datos ni producción.

QA navegador local 14/09: localhost:3000 estaba detenido; iniciado servidor de desarrollo, sin bindings remote habilitados en configuración. Calendario cargó con perfil visible Pablo Herrera; no se probó inicio de sesión nuevo. Modal de alta abre, nombre vacío bloquea envío con validación nativa y Cancelar cierra sin crear registros. Hallazgos abiertos: foco permanece en disparador al abrir, Escape no cierra y cierre no devuelve foco al disparador (observado en árbol accesible). No se ejecutó guardado válido, pérdida de red real, matriz de roles ni responsive. Servidor local queda activo para continuar QA; producción no consultada.

Resultado del control posterior a alta cliente: exit 0; 354 generales + 78 remediación + 2 integración = 434 pruebas aprobadas, lint, TypeScript y build correctos. No sustituye QA autenticado y responsive.

CreateEventDialog corregido después del control de 430: doble envío bloqueado por ref, timeout 20 s, rechazo editable y resultado incierto/confirmado bloquean nuevos POST en el mismo formulario. Cuatro tests de callback real con dobles de transporte cubren concurrencia, respuesta perdida, 422/503, éxito/fallo de refresco y error previo a red. No acredita pérdida real de respuesta en navegador ni deduplicación entre formularios. La verificación automatizada nueva se registra en work/audit-create-client-check.log.

Último control completo 14/09: exit 0 en work/audit-resumed-check.log; 430 pruebas (354 generales, 74 remediación, 2 integración), lint, TypeScript y build. Se corrigió la fixture de refresco antiguo que no proporcionaba calendarRequest/AbortController al callback actualizado. Incluye los dos cambios posteriores al control de 427: consulta histórica y carrera de lecturas del calendario. Pendiente inmediato confirmado por lectura: recuperación de alta en CreateEventDialog (envío simultáneo, espera acotada y resultado incierto). No hubo QA navegador ni acceso remoto.

Optimización posterior 14/09: agregado histórico simplificado retirando JOIN redundante; 20 pruebas focalizadas y 3.008 comparaciones de respaldo aprobadas. Ensayo intercalado con 100.000 apariciones: mixto 508,36 → 337,01 ms y activo 344,94 → 330,58 ms. El benchmark conserva consulta anterior reconstruida para contrastar resultados; no usar estos tiempos como estimación de facturación. Este cambio fue posterior al check completo de 427 pruebas.

Resultado vigente 14/09: check completo exit 0; 354 generales, 71 remediación y 2 integración (427 total), lint, TypeScript y build aprobados. Evidencia local work/audit-20260914-check.log. Incluye cambios de atomicidad y recuperación de altas/duplicación. No cierra QA interactivo ni las cinco áreas pendientes.

Resultado del 12/09: check completo terminó con código 0. Lint, 354 pruebas generales, 64 remediación, 2 integración, TypeScript y build aprobados. La corrección del mensaje del preflight pasó además sus 2 pruebas focalizadas y lint de ambos scripts. git diff --check sin errores (avisos de conversión LF/CRLF del entorno). Evidencia local en work/audit-local-closure.log, archivo operativo no destinado al repositorio. No se ejecutó QA interactivo en este bloque ni se consultó Cloudflare.

Ejecutar pnpm.cmd check desde el repositorio. Incluye lint, pruebas generales, remediación, D1/R2 efímeros, TypeScript y build. Mantener el código de salida real y registrar los totales. Las pruebas focalizadas no sustituyen este resultado; un build correcto tampoco acredita QA interactivo.

## Procedimiento de publicación futura — preparado, no ejecutado

1. Cerrar revisión del diff y fijar una revisión candidata. Identificar también la versión recuperable anterior y sus requisitos de esquema.
2. Completar QA local con actividades y usuarios ficticios: lectura, edición, conflictos, conservación de asistencia/designaciones, archivo/restauración e historial.
3. Ensayar reconciliación en una copia aislada: preservar SQL históricos; representar diferencias completas, incluidos tokens e índice SQL; revisar trigger por separado. Exigir generación sin cambios inesperados y comparación del esquema resultante.
4. Presentar candidato, SQL exactos, resultados y riesgos al propietario. Obtener autorización específica antes de acceder o actuar en producción.
5. En la etapa autorizada: comprobar destino y migraciones aplicadas, disponer de respaldo reciente con restauración ensayada y controlar escrituras durante la ventana. Revisar migraciones pendientes individualmente; no ejecutar un lote remoto desconocido.
6. Aplicar únicamente migraciones revisadas, verificar estructura/integridad y después publicar código compatible. Conservar secretos/configuración y verificar inicio de sesión y los flujos críticos.
7. Si falla la validación: detener nuevas operaciones y evaluar recuperación. Revertir código no revierte esquema. Las adiciones compatibles pueden permanecer; retirar columnas/trigger o restaurar datos exige un procedimiento propio. Restaurar un respaldo antiguo puede perder escrituras posteriores: identificarlas antes y preservar evidencia.

No existe un rollback productivo certificado por los ensayos actuales. El ensayo del respaldo validó SQL en memoria y reversión transaccional, no recuperación operativa remota.
