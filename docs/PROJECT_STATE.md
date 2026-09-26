# Himnodia — Estado consolidado

Actualizado: 2026-09-24. Estado del checkout local, no certificación de producción.

## Dirección y alcance

Himnodia evoluciona a SaaS con código reutilizable e IBGI como primera iglesia, no una versión independiente. Separación de datos privados y conservación del historial son requisitos. El aislamiento multiiglesia completo no está implementado ni certificado por esta auditoría. No realizar una reescritura SaaS dentro de la remediación actual.

Trabajo exclusivamente local. No producción, Cloudflare, copia de base productiva, migraciones remotas ni publicación sin autorización específica. Usuario reportó desaparición de designaciones recientes en producción: causa no investigada ni demostrada; las correcciones locales no recuperan ni reparan producción.

## Checkout

- Canónico: `C:\Users\pablo\Documents\Codex\2026-08-21\referenced-chatgpt-conversation-this-is-an\Himnodia-IBGI`.
- Rama observada main; HEAD 3a8286d. Numerosos cambios sin commit. Verificar Git al retomar y preservarlos.
- Stack: TypeScript/React, Vinext/Vite, Drizzle, Cloudflare D1/R2. Consultar package.json/configuración real antes de ejecutar herramientas.

## Roadmap vigente

| Bloque | Evidencia local | Pendiente |
| --- | --- | --- |
| Integridad/guardados | Atomicidad, tokens, reversión, validación de designaciones, salvaguarda cliente ante cargas incompletas y conservación integral de programa | Pruebas de integración E2E autenticadas en navegador |
| QA funcional/accesibilidad | Alta/edición: foco, Tab, Escape y retorno; menú Más acciones con WAI-ARIA (flechas/Escape/retorno), auto-foco en alerta de error del planificador y botón Cerrar tras guardado | Sesiones en dispositivos móviles y tablets con errores de red emulados |
| Esquema/migraciones | 23 SQL reconstruidos; 36 FK y 30 índices comparados; protocolo de 3 fases documentado; guardia bloquea generación a ciegas | Homologación del modelo TypeScript post-despliegue verificado en producción |
| Seguridad/dependencias | Actualización a `next@16.3.6` y `eslint-config-next@16.3.6` completada (0 vulnerabilidades críticas restantes); matriz RBAC unificada (viewer integrado), CSRF en mutaciones, 15 pruebas de seguridad en `role-matrix-security.test.mjs` (sesiones multi-dispositivo, `safeReturnPath` y política editorial A12 de fuentes públicas vs notas privadas) | Verificación de flujos en entorno desplegado tras publicación autorizada |
| Archivos | Retención obligatoria de 30 días, inventario y presupuesto de almacenamiento implementados en solo lectura; cero borrado físico automático (9 pruebas automatizadas) | Coordinación segura de eliminación de objetos en R2 tras auditoría humana |
| Rendimiento | Estadísticas agregadas/paginadas, historial conservado; 3.008 comparaciones en respaldo local | Otros módulos, descargas; cuotas remotas solo con autorización futura |
| Cierre/publicación | Procedimiento futuro documentado | Revisión, evidencia, autorización, respaldo y recuperación; lote NO publicado |

## Estado comprobado

- Alta/duplicación: atomicidad y validación de término. Protección contra envíos simultáneos y mensajes de resultado incierto; no equivale a idempotencia entre solicitudes posteriores. Lecturas del origen de duplicación aún sin snapshot conjunto.
- Calendario y diálogos: solo lectura vigente actualiza estado. Cancelar edición sin envío no recarga; tras resultado incierto conserva refresco necesario; tras guardado confirmado en diálogo de actividad el botón secundario transiciona a "Cerrar". Menú Más acciones con captura de foco, navegación vertical y retorno al disparador; aviso de error con auto-foco accesible.
- Designaciones y programa: exige voices/instruments objetos y overrideInstruments boolean explícito. Interfaz bloquea envíos en estado loading, sin data, sin inicializar o con canciones del programa faltantes; no emite arrays vacíos de distribución si no cargó. Reordenar, añadir y retirar canciones con relaciones conserva íntegramente las canciones no retiradas, voces, instrumentos, distribución, asistencia y tokens; reversión completa ante fallos y conflictos. No demuestra causa del incidente productivo.
- Seguridad y RBAC: inclusión del rol `'viewer'` en la matriz de permisos de catálogo y repertorio. Todas las rutas de mutación (`/api/songs/[id]/trash`, `/api/admin/users`, `/api/admin/users/recovery`) ahora transmiten el contexto de request a `getAccessContext({ request })` y validan el origen con `sameOrigin`. Sesiones multi-dispositivo validadas: degradación de rol o suspensión en D1 revoca permisos inmediatamente en todas las sesiones activas en la siguiente solicitud sin esperar caducidad de tokens. `safeReturnPath` validado contra open-redirects (`//evil.com`, javascript, etc.) y bucles de autenticación.
- Política editorial A12 ratificada por el propietario: fuentes documentales bibliográficas (`researchSources`) públicas en la pestaña "Sobre el himno" (`title`, `publisher`, `url`, `supports`, `accessedAt`). Notas internas de fuentes (`notes`) y notas pastorales/de dirección (`directorNotes`) estrictamente reservadas para administradores y coordinadores (`canEdit` / `canViewDirectorNotes`); el backend omite completamente estos campos del payload JSON para perfiles no autorizados.
- Archivos y retención: política de retención mínima de 30 días calculada en `lib/cleanup-review.ts` con clasificación (`in_retention`, `review_eligible`, `unknown_age`), presupuesto de inventario (`computeRetentionBudget`) y pantalla de solo lectura accesible en `app/admin/limpiezas/page.tsx`. Ninguna ruta o servicio posee capacidades de borrado físico en R2.
- Esquema y dependencias: análisis de compatibilidad de los tres tokens internos (`designation_write_token`, `attendance_write_token`, `edit_token`) confirma que deben mantenerse fuera de `db/schema.ts` para no romper `INSERT` en bases previas. Protocolo de 3 fases documentado en `DATABASE.md`. Actualización no disruptiva a `next@16.3.6` y `eslint-config-next@16.3.6` completada; 2 vulnerabilidades críticas eliminadas en `pnpm audit` (0 críticas restantes). En producción, Cloudflare Workers corre en V8 isolates sobre `nodejs_compat` y no expone el servidor Node.js ni la API de AVIF.
- Control completo verificado: 493 pruebas aprobadas (390 generales + 101 remediación + 2 integración), 0 errores de lint, 0 errores de TypeScript y build exitoso (`pnpm.cmd check`).
- Benchmark histórico local: mixto 100.000 participaciones 508,36 → 337,01 ms con resultados equivalentes. No extrapolar ahorro facturado Cloudflare.

## Riesgos abiertos

Journal Drizzle hasta 0016; SQL posteriores protegidos por protocolo de 3 fases y bloqueo de generación. Tokens designation_write_token, attendance_write_token y edit_token ausentes del modelo compartido por compatibilidad con bases anteriores (añadir columnas con default afecta INSERT además de SELECT). No regenerar SQL históricos ni completar journal a ciegas. No existe rollback productivo certificado. Pruebas en memoria no acreditan sesiones reales ni producción. Vulnerabilidades de Next.js en dev mitigadas en producción por arquitectura Worker, pendientes de actualización controlada.

## Lectura eficiente

Siguiente tarea: HANDOFF.md. Reglas: ../AGENTS.md. Leer DATABASE.md, SECURITY.md, ARCHITECTURE.md o DESIGN_SYSTEM.md según tarea.

REMEDIACION_AUDITORIA_2026-09.md y CIERRE_LOCAL_AUDITORIA.md conservan evidencias y procedimiento futuro; sus notas cronológicas no son lista vigente de pendientes. PROJECT_STATE_HISTORY_PRE_2026-09-24.md conserva la antigua cronología. No leerla completa salvo investigación específica.
