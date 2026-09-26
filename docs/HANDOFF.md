# Continuación operativa — 2026-09-24

Para cualquier agente, sin depender del chat. Leer AGENTS.md completo y PROJECT_STATE.md. No es autorización remota.

## Punto de parada

Roadmap: Reconciliación de esquema Drizzle (0017–0022), auditoría de dependencias, seguridad de arquitectura y sesiones.
- Últimas evaluaciones e implementaciones verificadas:
  1. **Análisis de compatibilidad de tokens en Drizzle ORM**:
     - Columnas `ministry_events.designation_write_token` (0019), `ministry_events.attendance_write_token` (0020) y `songs.edit_token` (0021).
     - Se demostró empíricamente (`scripts/schema-read-compatibility.test.mjs`) que añadir estas columnas con default a `db/schema.ts` provocaría que Drizzle las inyecte forzosamente en las sentencias `INSERT` (`insert(songs)`, `insert(ministryEvents)`), rompiendo inmediatamente cualquier base que no tenga las migraciones 0019–0021 aplicadas.
     - El trigger `songs_invalidate_edit_token` no es soportado por el DSL de SQLite de Drizzle ORM, por lo que debe permanecer como DDL SQL puro.
     - Se formalizó en `docs/DATABASE.md` el protocolo de 3 fases para la futura homologación (Fase 1: protección actual y SQL explícito; Fase 2: verificación de despliegue en entornos con `migration-readiness.mjs`; Fase 3: incorporación al modelo y avance limpio de snapshots).
     - La guardia `scripts/check-migration-generation.mjs` y `scripts/migration-generation.test.mjs` permanecen activas impidiendo generaciones a ciegas que duplicarían 0017, 0018 y 0022 u omitirían los tokens.
  2. **Auditoría y remediación de dependencias**:
     - Actualización a `next@16.3.6` y `eslint-config-next@16.3.6` completada con éxito; lockfile `pnpm-lock.yaml` actualizado.
     - Eliminadas las 2 vulnerabilidades críticas identificadas por `pnpm audit` (GHSA-p293-qw3h-jr36 y GHSA-2xp9-vwfh-vxw4). En producción (`--prod`) se redujo a 1 aviso moderado/alto residual (`sharp` en subárbol). Cero vulnerabilidades críticas en el proyecto.
     - `scripts/tooling-contract.test.mjs` verifica los invariantes arquitectónicos: packageManager congelado en `pnpm@11.19.0`, dependencias Next/Vinext y runtime de Cloudflare Workers en `wrangler.jsonc`.
  3. **Seguridad RBAC, sesiones multi-dispositivo y política editorial A12**:
     - Integración de rol `viewer` en backend (`app/api/admin/users/route.ts`) e interfaz (`app/admin/user-admin.tsx` y `app/admin/page.tsx`).
     - Verificación de sesiones multi-dispositivo en `scripts/role-matrix-security.test.mjs` (15/15 pruebas aprobadas): la evaluación dinámica contra D1 (`users`) garantiza que cualquier degradación de rol o suspensión corte o ajuste permisos inmediatamente en todas las sesiones y dispositivos activos en su siguiente solicitud sin esperar caducidad de JWT.
     - Validación exhaustiva de `safeReturnPath`: neutraliza esquemas externos (`javascript:`, `data:`), referencias relativas al protocolo (`//evil.com`), y bucles de autenticación (`/login`, `/auth/logout`), preservando rutas relativas válidas con parámetros y fragmentos.
     - **Política editorial A12 blindada y ratificada por el propietario**: las fuentes documentales bibliográficas (`researchSources`) son de carácter **público** para respaldar la historia e himnología de cada canción (`title`, `publisher`, `url`, `supports`, `accessedAt`). En cambio, las notas internas asociadas a cada fuente (`notes`) y las notas pastorales/de dirección de la canción (`directorNotes` / "Notas del liderazgo") son **estrictamente privadas para administradores y coordinadores** (`access.canEdit` / `access.canViewDirectorNotes`). El backend omite completamente estos campos del payload JSON para visitantes públicos, lectores y músicos (`JSON.stringify` omite la propiedad al ser `undefined`), garantizando confidencialidad incluso ante inspección directa de tráfico de red.
  4. **Comprobación completa de calidad (`pnpm.cmd run check`)**:
     - `pnpm.cmd test`: 390 pruebas aprobadas.
     - `pnpm.cmd run test:remediation`: 101 pruebas aprobadas.
     - `pnpm.cmd run test:remediation-integration`: 2 pruebas aprobadas.
     - Total: **493 pruebas automatizadas aprobadas (0 fallos)**.
     - `pnpm.cmd run typecheck`: 0 errores de TypeScript (`tsc --noEmit --incremental false`).
     - `pnpm.cmd run lint`: 0 errores de ESLint (`eslint app lib db`).
     - `pnpm.cmd run build`: compilación de producción exitosa con `vinext build` (53 rutas).
  5. **Servidor de desarrollo activo e inspección visual automatizada**:
     - Servidor en ejecución local en `http://localhost:3000` (proceso daemon `task-1497`).
     - Automatización interactiva completada mediante Google Chrome local: capturas de alta resolución (Retina 2x) generadas para catálogo en escritorio, ficha de letra, fuentes documentales públicas en pestaña "Sobre el himno" (sin notas privadas expuestas) y vista adaptativa en pantalla móvil (390×844). Reporte disponible en `reporte_inspeccion_visual.md`.

## Siguiente bloque a ejecutar

1. **Revisión del Reporte Visual por el usuario**:
   - Evaluación de las capturas de pantalla y estética en `reporte_inspeccion_visual.md`.
2. **Revisión del Protocolo de Despliegue**:
   - `docs/PROCEDIMIENTO_DESPLIEGUE.md` formalizado con el checklist de 5 fases (respaldo D1, migraciones 0017-0022, deploy Worker, smoke tests de producción y rollback).

## Archivos relevantes

- `docs/PROCEDIMIENTO_DESPLIEGUE.md`: guía canónica paso a paso para el respaldo D1, aplicación de migraciones 0017–0022, despliegue del Worker y contingencia.
- `docs/DATABASE.md`: protocolo de reconciliación de esquemas en 3 fases y análisis de tokens.
- `docs/REMEDIACION_AUDITORIA_2026-09.md`: análisis detallado de vulnerabilidades (`pnpm audit`) y aislamiento de arquitectura.
- `docs/SECURITY.md`: matriz RBAC, sesiones multi-dispositivo y validaciones de seguridad.
- `scripts/tooling-contract.test.mjs`: verificación automatizada del contrato de dependencias, Node y límites de runtime.
- `scripts/role-matrix-security.test.mjs`: suite de 15 pruebas de RBAC, permisos, política editorial A12, sesiones multi-dispositivo y `safeReturnPath`.
- `scripts/check-migration-generation.mjs`: guardia preventiva de generación Drizzle.
- `lib/cleanup-review.ts` y `app/admin/limpiezas/page.tsx`: retención de 30 días y presupuesto de almacenamiento.

## Límites y pendientes

- Alcance exclusivamente local: no consultar Cloudflare / D1 remoto, no renovar credenciales ni desplegar a producción.
- No hacer `git commit`, `git push` ni alterar ramas remotas sin orden explícita del usuario.
- Cero borrado físico automático: cumplir 30 días en papelera o retención solo habilita revisión humana; nunca ejecuta borrado en R2 por sí misma.
- Preservar la base de datos local y todos los cambios de trabajo sin commit.
