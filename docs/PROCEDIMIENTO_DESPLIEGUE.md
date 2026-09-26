# Himnodia IBGI — Protocolo de Despliegue y Respaldo Futuro

Este documento define el procedimiento canónico, seguro y ordenado para desplegar las remediaciones, migraciones (0017–0022) y actualizaciones de Himnodia IBGI a los entornos de producción en Cloudflare.

> [!IMPORTANT]
> **Alcance y advertencia de ejecución**:
> Este procedimiento está **preparado y verificado localmente**, pero **NO se debe ejecutar de forma automática**. Solo debe ejecutarse cuando el propietario del proyecto lo autorice expresamente y se cuente con las credenciales de Cloudflare necesarias. Ningún comando de este documento debe aplicarse sin un respaldo reciente verificado.

---

## 1. Inventario de Componentes a Desplegar

| Componente | Identificador Cloudflare | Cambios incluidos |
| :--- | :--- | :--- |
| **Worker (Frontend & API)** | `himnodia-ibgi` | Next.js 16.3.6 (sin vulnerabilidades críticas), validación de tokens de concurrencia, rol `viewer`, `sameOrigin` CSRF, `safeReturnPath`, retención de 30 días, optimización de estadísticas |
| **D1 (Base de Datos Relacional)** | `himnodia-ibgi-production` (`89c13625-8de3-4c58-8d0b-cb59e4fceb1d`) | Migraciones aditivas 0017 a 0022 (`musical_status`, `is_historical_record`, `designation_write_token`, `attendance_write_token`, `edit_token`, trigger de invalidación, `idx_songs_active_title`) |
| **R2 (Almacenamiento de Archivos)** | `himnodia-ibgi-files` | Manejo de Range/ETag condicionales (206, 304, 416), política de retención de 30 días con presupuesto y cero borrado físico automático |

---

## 2. Checklist Previo al Despliegue (En Local)

Antes de iniciar cualquier acción en Cloudflare, ejecutar la verificación integral del repositorio en la máquina local:

```powershell
pnpm.cmd run check
```

**Criterios de aceptación obligatorios**:
- [x] **Lint**: 0 errores en `eslint app lib db`.
- [x] **Pruebas unitarias y de integración**: 493 pruebas automatizadas aprobadas (0 fallos).
- [x] **TypeScript**: 0 errores de compilación (`tsc --noEmit --incremental false`).
- [x] **Build de producción**: `vinext build` completado exitosamente para las 53 rutas.
- [x] **Git**: Sin conflictos ni archivos temporales corruptos.

---

## 3. Fase 1: Respaldo Integral Previo de Producción (Obligatorio)

Antes de aplicar cualquier cambio a D1 o desplegar el nuevo Worker, se debe obtener un snapshot completo de la base de datos de producción.

### Comando 1.1: Exportar la base de datos D1 a un archivo local
Ejecutar desde el directorio raíz del proyecto:

```powershell
npx.cmd wrangler d1 export himnodia-ibgi-production --remote --output="backups/d1-production-pre-deploy-$(Get-Date -Format 'yyyyMMdd-HHmmss').sql"
```

> [!NOTE]
> Este comando es de **solo lectura**. Crea una copia consistente de todas las tablas, índices y datos en un archivo SQL local. Asegurarse de que el directorio `backups/` exista antes de ejecutarlo (`mkdir -Force backups`).

### Comando 1.2: Validar la integridad del respaldo
Verificar que el archivo generado no esté vacío y contenga las sentencias SQL completas:

```powershell
Get-Item backups/d1-production-pre-deploy-*.sql | Select-Object Name, Length, LastWriteTime
```

---

## 4. Fase 2: Aplicación de Migraciones Aditivas en Cloudflare D1

Las migraciones 0017 a 0022 son **estrictamente aditivas**: agregan columnas con valores predeterminados, crean un trigger de protección de concurrencia y un índice de aceleración para el catálogo. No eliminan tablas, columnas ni datos existentes.

| Migración | Objeto modificado | Propósito |
| :--- | :--- | :--- |
| `0017_add_musical_status.sql` | `users.musical_status` | Estado musical del integrante (`active`). |
| `0018_add_is_historical_record.sql` | `ministry_events.is_historical_record` | Indicador de evento histórico (`0`). |
| `0019_designation_write_token.sql` | `ministry_events.designation_write_token` | Token anti-sobrescritura para designaciones de músicos. |
| `0020_attendance_write_token.sql` | `ministry_events.attendance_write_token` | Token anti-sobrescritura para registro de asistencia. |
| `0021_song_edit_token.sql` | `songs.edit_token` + Trigger | Token anti-sobrescritura y rotación automática en ediciones de canciones. |
| `0022_active_songs_title_index.sql` | `idx_songs_active_title` | Índice compuesto para acelerar búsquedas y orden alfabético en catálogo. |

### Comando 2.1: Listar migraciones pendientes
Comprobar el estado antes de aplicar:

```powershell
npx.cmd wrangler d1 migrations list himnodia-ibgi-production --remote
```

### Comando 2.2: Aplicar las migraciones
Aplicar el lote en producción:

```powershell
npx.cmd wrangler d1 migrations apply himnodia-ibgi-production --remote
```

---

## 5. Fase 3: Despliegue del Worker (Código de Aplicación)

Una vez confirmadas las migraciones en D1, compilar y desplegar el nuevo código de la aplicación.

### Comando 3.1: Compilar para producción
```powershell
pnpm.cmd run build
```

### Comando 3.2: Desplegar el Worker en Cloudflare
```powershell
npx.cmd wrangler deploy
```

---

## 6. Fase 4: Verificación Post-Despliegue (Smoke Testing en Producción)

Una vez completado el despliegue, realizar la verificación funcional en `https://ibgi.himnodia.cl/`:

1. **Catálogo público**:
   - Abrir la página principal sin iniciar sesión: debe cargar los 179 himnos de inmediato.
   - Abrir un himno con fuentes documentales (ej. *Maravillosa gracia*): la pestaña *Sobre el himno* debe mostrar las fuentes públicas (título, editor, enlace externo HTTPS) y **NO debe mostrar notas privadas**.
   - Confirmar que la pestaña *Notas* del liderazgo no aparezca.
2. **Inicio de sesión y roles**:
   - Iniciar sesión como administrador o coordinador.
   - Confirmar que ahora sí aparezcan las notas pastorales y notas de fuentes en los himnos.
   - Ingresar a `/admin`: verificar que la tabla de integrantes incluya el rol *Lector* (`viewer`).
3. **Panel de retención y archivos**:
   - Navegar a `/admin/limpiezas`: confirmar que el panel de retención de 30 días cargue en modo de solo lectura mostrando los presupuestos y manifiestos de almacenamiento.
4. **Planificador de repertorio**:
   - Navegar a `/repertorio`: verificar la carga del calendario y la persistencia de designaciones.

---

## 7. Fase 5: Protocolo de Contingencia y Rollback

Si se detectara alguna anomalía tras el despliegue:

1. **Fallo a nivel de código / interfaz (Worker)**:
   - Dado que las migraciones son 100% aditivas (no rompen versiones anteriores), la reversión del Worker es instantánea.
   - En el Dashboard de Cloudflare: ir a **Workers & Pages** $\rightarrow$ `himnodia-ibgi` $\rightarrow$ **Deployments** $\rightarrow$ seleccionar la versión inmediatamente anterior y hacer clic en **Rollback**.
2. **Fallo a nivel de base de datos (D1)**:
   - En caso extremo de requerir restauración de D1, se cuenta con el archivo SQL generado en la Fase 1 (`backups/d1-production-pre-deploy-*.sql`).
   - Se aplicaría mediante `npx.cmd wrangler d1 execute himnodia-ibgi-production --remote --file=backups/<nombre-archivo>.sql`.
