# Himnodia — Backup & Disaster Recovery Policy

## 1. Propósito y Alcance

Este documento establece la **política operativa, arquitectónica y normativa de Respaldo y Recuperación ante Desastres (Backup & Disaster Recovery - BDR)** de la plataforma Himnodia.

Su alcance abarca la totalidad de los datos relacionales, recursos editoriales, metadatos históricos, bitácoras de auditoría y configuraciones operativas del ministerio musical de la Iglesia Bautista Gracia Independiente (IBGI), así como los lineamientos fundacionales para su evolución futura hacia un modelo multitenant (SaaS) para múltiples congregaciones.

---

## 2. Definiciones Fundamentales

Para evitar ambigüedades operativas, se establecen distinciones estrictas entre cuatro conceptos frecuentemente confundidos:

| Mecanismo | Naturaleza | Propósito Primario | Limitaciones críticas |
|---|---|---|---|
| **Cloudflare D1 Time Travel** | Rollback transaccional point-in-time provisto por el motor D1 según la ventana disponible del plan activo. | Mitigación operativa rápida ante errores de despliegue o mutaciones de software en minutos u horas recientes. | **No es un backup independiente.** Su ventana temporal depende estrictamente del plan comercial vigente (actualmente Workers Free). Si la base de datos se elimina, la cuenta se bloquea o expira la ventana, los datos desaparecen. |
| **Backup de Plataforma (BDR)** | Snapshot lógico completo (`.sql` DDL + DML) inmutable, desacoplado, versionado con checksum SHA-256 y manifest verificable. | Recuperación catastrófica ante fallos del proveedor, corrupción silenciosa, desastres de infraestructura o pérdida total del servicio. | Operación discreta (no en tiempo real continuo). Requiere orquestación y pruebas de restauración periódicas. |
| **Bitácora de Auditoría (`audit_log`)** | Tabla relacional interna de registro de eventos administrativos, mutaciones editoriales y trazabilidad de usuarios. | Trazabilidad forense, rendición de cuentas y análisis histórico de qué usuario realizó qué acción y cuándo. | No permite una reconstrucción directa ni automatizada del estado de la base de datos. Solo registra metadatos de eventos. |
| **Exportación por Iglesia (Tenant Export)** | Archivo estructurado (JSON/CSV/ZIP) con el subconjunto de datos pertenecientes exclusivamente a una congregación. | Portabilidad de datos, interoperabilidad y cumplimiento de derechos del usuario/cliente. | No contiene el esquema global de plataforma, migraciones ni secretos de infraestructura. No reemplaza el BDR. |

---

## 3. Objetivos de Recuperación (RPO y RTO)

> [!NOTE]
> **CLASIFICACIÓN: TARGETS OPERACIONALES INTERNOS (NO SLA CONTRACTUAL)**  
> Los siguientes valores representan metas de diseño de ingeniería interna para orientar la arquitectura y los procedimientos. Himnodia no establece actualmente compromisos contractuales de servicio externos (SLA).

### A. Himnodia Actual (IBGI)

- **RPO (Recovery Point Objective) - Backup Independiente:**
  - **Target Interno:** **$\le 24\text{ horas}$** (garantizado mediante la ejecución periódica del snapshot lógico de plataforma).
- **Recuperación Operacional de Corto Plazo:**
  - Cloudflare D1 Time Travel proporciona capacidades de recuperación point-in-time dentro de la ventana de retención disponible en el plan vigente. La capacidad real debe verificarse contra la documentación y suscripción de Cloudflare activa en cada momento; una ventana de 30 días constituye un objetivo futuro sujeto a que el plan contratado lo admita.
- **RTO (Recovery Time Objective):**
  - **Target Interno de Restauración:** **$\le 4\text{ horas}$**.
  - *Desglose estimado:* Detección y contención (30 min) + provisión de entorno limpio (30 min) + importación y verificación de paridad (60 min) + conmutación DNS/Worker (30 min) + pruebas de humo (30 min).

### B. Himnodia SaaS Futuro (Multitenant)

- **RPO Target Interno:** $\le 12\text{ horas}$ para backups fríos de plataforma; Time Travel continuo activo para todos los tenants según el plan enterprise/paid correspondiente.
- **RTO Target Interno:** $\le 2\text{ horas}$ para recuperación a nivel de tenant individual; $\le 6\text{ horas}$ para reconstrucción integral de plataforma multitenant.

---

## 4. Clasificación de Backups

Cada snapshot generado en la plataforma pertenece estrictamente a una de las siguientes clases:

| Clase | Propósito | Frecuencia | Retención | Validación Obligatoria | Restore-Test | Prioridad |
|---|---|---|---|---|---|---|
| **BASELINE** | Hito fundacional o de referencia arquitectónica verificada. | Por hito de versión mayor. | Manual / Protegida (sin borrado automático). | Checksum + Manifest. | **Obligatorio (100%)**. | Alta |
| **DAILY** | Resguardo operativo cotidiano ante incidencias del día a día. | Diario programado. | 7 días rotativos. | Checksum + Manifest. | Muestreo semanal. | Media |
| **WEEKLY** | Resguardo consolidado semanal posterior a cultos dominicales. | Semanal (domingos). | 4 semanas. | Checksum + Manifest. | Programado mensual. | Media-Alta |
| **MONTHLY** | Archivo histórico de mediano plazo para análisis y auditoría. | Mensual (día 1). | 12 meses. | Checksum + Manifest. | Trimestral. | Alta |
| **YEARLY** | Archivo histórico de largo plazo. | Anual (31 de diciembre). | Largo plazo (sin borrado automático). | Checksum + Manifest. | Anual. | Máxima |
| **PRE_CHANGE** | Salvaguarda preventiva obligatoria previa a operaciones de riesgo. | Previo a cambios DDL o scripts masivos. | Mínimo 90 días. | Checksum + Manifest (`VALID`). | **Condicional según riesgo**. | Inmediata |
| **MANUAL_EMERGENCY** | Resguardo extraordinario ante anomalías o sospecha de incidente. | Ad-hoc por decisión administrativa. | Mínimo 60 días. | Checksum + Manifest. | Según urgencia. | Alta |

*Nota sobre retenciones de largo plazo:* La duración definitiva de los respaldos `YEARLY` y `BASELINE` queda sujeta a la futura definición de políticas contractuales, legales y de privacidad del SaaS. Por defecto, el sistema **no aplica eliminación automática** sobre estas clases.

---

## 5. Política de Retención Sostenible (Sin Duplicación Física)

### A. Regla de Reclasificación Lógica vs Copia Física
Para evitar la proliferación descontrolada de almacenamiento y costos, **está estrictamente prohibido duplicar archivos físicos** para promover un snapshot diario a semanal o mensual.

Un único archivo físico `.sql` cumple simultáneamente múltiples funciones. Su archivo de metadatos `manifest.json` contiene la lista de clases asignadas:
```json
"retentionClasses": ["daily", "weekly", "monthly"]
```
- A los 7 días, expira su etiqueta `daily`, pero el archivo **no se elimina** porque conserva las etiquetas `weekly` y `monthly`.
- A las 4 semanas, expira su etiqueta `weekly`, pero se conserva por su etiqueta `monthly`.
- A los 12 meses, expira su etiqueta `monthly`. Si fue clasificado como `yearly`, se preserva en retención de largo plazo; de lo contrario, se marca como `EXPIRED` y entra al ciclo de poda segura.

### B. Inventario de Snapshots Activos por Congregación

Con esta política de rotación GFS (*Grandfather-Father-Son*), el volumen de snapshots simultáneos para una congregación se mantiene acotado y predecible:

- 7 diarios
- 4 semanales (desfasados de los diarios)
- 12 mensuales (desfasados de los semanales)
- 1 a 5 anuales de largo plazo
- 2 a 4 pre-change recientes
- 1 baseline de referencia
- **Total simultáneo:** **$\approx 25\text{ a }30\text{ archivos físicos}$ en todo momento.**

---

## 6. Modelado de Crecimiento y Escala SaaS

> [!NOTE]
> **CLASIFICACIÓN: ILUSTRATIVO EXCLUSIVAMENTE (ILLUSTRATIVE ONLY)**  
> Las siguientes cifras son un ejercicio matemático de dimensionamiento basado exclusivamente en el tamaño real actual del snapshot de Himnodia IBGI (**1,12 MB raw, ~280 KB comprimido en gzip**).  
> **NO representa:** un forecast financiero vinculante, un compromiso de tamaño por iglesia, una garantía de costos de infraestructura ni un dimensionamiento definitivo. Las tarifas comerciales de proveedores externos no forman parte normativa permanente de esta política.

### Proyección Ilustrativa para Himnodia IBGI (1 Congregación)

| Horizonte | Tamaño Promedio Estimado | Cantidad Snapshots Retenidos | Almacenamiento Raw | Almacenamiento Gzip |
|---|---|---|---|---|
| **1 año** | ~1,25 MB | 26 snapshots | ~32,5 MB | **~8,1 MB** |
| **3 años** | ~1,60 MB | 28 snapshots | ~44,8 MB | **~11,2 MB** |
| **5 años** | ~2,10 MB | 30 snapshots | ~63,0 MB | **~15,7 MB** |

### Comparativa Arquitectónica SaaS (Ejercicio Conceptual)

| Criterio | Modelo A: D1 Multitenant Compartida | Modelo B: D1 Aislada por Congregación |
|---|---|---|
| **Estructura** | 1 sola base de datos D1 con discriminador `church_id`. | 1 base de datos D1 física independiente por iglesia. |
| **Volumen Ilustrativo (1.000 iglesias)** | 30 snapshots globales $\approx$ **~5,2 GB gzip**. | 30.000 snapshots individuales $\approx$ **~8 GB gzip**. |
| **Restauración ante desastre de plataforma** | **Óptima y directa:** 1 solo proceso restaura la totalidad del sistema. | **Compleja:** Requiere orquestar la restauración de 1.000 bases de datos. |
| **Restauración de 1 iglesia ante error humano** | **Compleja:** No se puede pisar la base compartida; requiere extracción selectiva de registros. | **Óptima y atómica:** Se restaura la base de la iglesia afectada sin tocar al resto. |

*Nota:* No se adopta una decisión arquitectónica en esta fase; la política es conceptualmente compatible con ambos modelos.

---

## 7. Nomenclatura Estándar Determinista

Para garantizar unicidad, ordenamiento lexicográfico y trazabilidad universal en logs, buckets y sistemas de archivos, los nombres deben seguir estrictamente el siguiente patrón:

### A. Archivos de Backup SQL
```text
himnodia-<environment>-<backup_type>-[detail-]<timestamp_utc>.sql
```
Ejemplos canónicos:
- **Baseline:** `himnodia-production-baseline-2026-09-03T18-31-45Z.sql`
- **Daily:** `himnodia-production-daily-2026-09-04T03-00-00Z.sql`
- **Weekly:** `himnodia-production-weekly-2026-09-06T23-00-00Z.sql`
- **Monthly:** `himnodia-production-monthly-2026-10-01T00-00-00Z.sql`
- **Pre-Change:** `himnodia-production-pre-change-migration-0019-2026-09-02T15-10-00Z.sql`
- **Manual Emergency:** `himnodia-production-manual-emergency-audit-check-2026-09-05T12-00-00Z.sql`

### B. Archivos de Manifest JSON
Cada archivo `.sql` tiene exactamente un archivo `.json` idéntico en nombre base dentro del directorio o prefijo `manifests/`:
- `himnodia-production-baseline-2026-09-03T18-31-45Z.json`
- `himnodia-production-daily-2026-09-04T03-00-00Z.json`

Quedan **estrictamente prohibidos** nombres ambiguos como `backup.sql`, `backup-final.sql`, `himnodia_new.sql` o `dump_ayer.sql`.

---

## 8. Identidad Inmutable y Esquema del Manifest

Cada backup posee un `backupId` único e inmutable en formato UUID v4. El manifest formal debe incluir obligatoriamente todos los siguientes campos (sin contener secretos ni credenciales):

```json
{
  "$schema": "https://himnodia.cl/schemas/backup-manifest-v1.json",
  "backupId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "database": "himnodia-ibgi-production",
  "environment": "production",
  "backupType": "daily",
  "retentionClasses": ["daily", "weekly"],
  "createdAt": "2026-09-04T03:00:00.123Z",
  "expiresAt": "2026-10-04T23:59:59.000Z",
  "filename": "himnodia-production-daily-2026-09-04T03-00-00Z.sql",
  "sizeBytes": 1120870,
  "sha256": "99c4409005126e5761b2175da5e0e0983f493ba8131889f2d9ca968463dbb517",
  "sourceCommit": "a7fbdc3a797f6b9d33429320a55450d2ede5db0c",
  "workerVersion": "29a97bb9-824a-4c29-adf9-5ecb8a92d1e7",
  "schemaVersion": "0018_add_is_historical_record",
  "creationMethod": "automated_cron",
  "createdBy": "system",
  "status": "HEALTHY",
  "validity": {
    "isValid": true,
    "hasRecognizableSql": true,
    "sizeGreaterThanZero": true
  },
  "verification": {
    "isVerified": true,
    "verifiedAt": "2026-09-04T03:04:12.000Z",
    "restoreTest": "passed",
    "tablesChecked": 24,
    "allTablesMatched": true,
    "integrityCheck": "ok",
    "foreignKeyViolations": 0,
    "orphansDetected": 0
  }
}
```

---

## 9. Ciclo de Vida y Máquina de Estados

El ciclo de vida de un backup se rige por una máquina de estados finita:

```text
       [ INICIO ]
           │
           ▼
     ┌───────────┐        Error en export
     │ CREATING  │ ──────────────────────────────► [ FAILED_EXPORT ]
     └─────┬─────┘
           │ Export exitoso
           ▼
     ┌───────────┐
     │  CREATED  │
     └─────┬─────┘
           │ Cálculo y validación de hash
           ▼
┌──────────────────────┐   Hash no coincide
│  CHECKSUM_VERIFIED   │ ────────────────────────► [ FAILED_CHECKSUM ]
└──────────┬───────────┘
           │
           ├─► Si pasa validación básica ───────► [ VALID ]
           │
           │ Si se programa prueba de restauración
           ├────────────────────────┬────────────► [ FAILED_RESTORE ]
           │                        │
           │ Pasa restore           │ Corrupción detectada
           ▼                        └────────────► [ CORRUPTED ]
┌──────────────────────┐
│   RESTORE_VERIFIED   │ ──► [ VERIFIED ]
└──────────┬───────────┘
           │
           ▼
     ┌───────────┐
     │  HEALTHY  │
     └─────┬─────┘
           │ Cumplida retención en todas sus clases
           ▼
     ┌───────────┐
     │  EXPIRED  │
     └─────┬─────┘
           │ Confirmación de salvaguardas y borrado
           ▼
     ┌───────────┐
     │  DELETED  │ ──► [ FIN / Auditoría ]
     └───────────┘
```

---

## 10. Criterios de Validez y Certificación

Para evitar la falsa sensación de seguridad de contar con "un archivo en disco", se diferencian estrictamente tres niveles:

1. **`CREATED`:** El proceso de exportación concluyó y existe un archivo generado.
2. **`VALID` (Backup Válido):**
   - El archivo existe físicamente y su tamaño en bytes es $> 0$.
   - El checksum SHA-256 coincide exactamente con el registrado en su manifest.
   - La cabecera y cuerpo contienen sentencias SQL DDL/DML reconocibles (`PRAGMA`, `CREATE TABLE`, `INSERT INTO`).
   - Se encuentran presentes las tablas críticas del sistema (`users`, `songs`, `resources`, `ministry_events`, `d1_migrations`).
3. **`VERIFIED` (Backup Verificado y Certificado):**
   - Cumple todos los requisitos de `VALID`.
   - Superó exitosamente una prueba de restauración en una base SQLite o D1 temporal aislada.
   - `PRAGMA integrity_check` retornó `ok`.
   - `PRAGMA foreign_key_check` retornó `0` violaciones.
   - Se verificó la paridad total de conteos de filas en el 100% de las tablas respecto a la línea base.
   - Invariantes de catálogo confirmados (ej. canciones totales y activas consistentes, 0 huérfanos).

---

## 11. Política de Pruebas de Restauración (Restore Testing)

Ejecutar una prueba de restauración completa consume recursos y tiempo. Para balancear seguridad y eficiencia operacional:

- **En cada backup (100% de las veces):** Validación obligatoria de integridad de archivo y hash SHA-256 (`VALID`). **No se exige que cada snapshot diario sea `RESTORE_VERIFIED`**.
- **Restore-test semanal:** **Obligatorio** sobre el backup weekly del domingo.
- **Restore-test mensual:** **Obligatorio** sobre el primer backup de cada mes.
- **Restore-test BASELINE:** **Obligatorio al 100%** de los hitos fundacionales.
- **Restore-test PRE_CHANGE:** Se rige por los criterios de riesgo detallados en la Sección 14.

> [!CAUTION]
> **REGLA ABSOLUTA DE RESTAURACIÓN:**  
> Las pruebas de restauración se ejecutan **SIEMPRE Y SIN EXCEPCIÓN** en una base SQLite temporal o D1 efímera de pruebas aislada. **JAMÁS** se prueba una restauración contra la base de datos de producción ni sobre el entorno de desarrollo activo (`.wrangler/state`).

---

## 12. Modelo de Salud Operacional (Backup Health)

El estado de salud del subsistema BDR se evalúa según las siguientes reglas deterministas:

| Estado | Condiciones de Disparo | Acción Requerida |
|---|---|---|
| **`HEALTHY`** | Último backup `VALID` con antigüedad $< 26\text{ horas}$ **Y** existe un backup `VERIFIED` exitoso dentro de los últimos 7 días. | Operación normal. Ninguna acción requerida. |
| **`WARNING`** | Transcurrieron entre 26 y 48 horas sin un backup `VALID` **O** el último restore-test tiene más de 8 días de antigüedad. | Inspección de logs de tareas programadas por el equipo de ingeniería. |
| **`CRITICAL`** | Más de 48 horas sin un backup `VALID`, **O** el último restore-test falló, **O** se detectó un checksum corrupto, **O** el almacenamiento de respaldo no está accesible. | Alerta inmediata de alta prioridad. Bloqueo preventivo de despliegues y migraciones. |

---

## 13. Modelo de Alertas Futuras

Cuando se implemente la automatización, los siguientes eventos emitirán notificaciones clasificadas por severidad:

- **`INFO`:** Backup creado y validado exitosamente (`VALID`); restore-test semanal superado (`VERIFIED`); rotación rutinaria de backups expirados ejecutada.
- **`WARNING`:** Duración de export superior a lo habitual ($> 15\text{ s}$); backup diario demorado ($> 26\text{ h}$); espacio de almacenamiento por encima del 80% de cuota.
- **`CRITICAL`:** Fallo en comando de exportación; mismatch de checksum SHA-256; fallo en restore-test (`integrity_check` fallido o tablas desalineadas); estado `CRITICAL` del subsistema BDR.

---

## 14. Política Preventiva Pre-Change (Regla NO-GO)

Es **estrictamente obligatorio** generar un backup `PRE_CHANGE` antes de iniciar cualquiera de las siguientes operaciones sobre producción:

1. Aplicación de migraciones de base de datos (`wrangler d1 migrations apply`).
2. Sentencias manuales `ALTER TABLE`, `DROP TABLE` o `DROP INDEX`.
3. Scripts de reconciliación masiva de datos (backfills, correcciones editoriales por lotes).
4. Eliminación o depuración masiva de registros.
5. Reestructuración de esquemas relacionales o autenticación.

### Niveles de Exigencia para PRE_CHANGE
1. **Requisito Base (100% de los PRE_CHANGE):** Debe ser obligatoriamente un backup `VALID` (archivo existente, tamaño $> 0$, manifest válido, SHA-256 verificado y estructura SQL reconocible).
2. **Restore-Test Inmediato Obligatorio:** Se exige una prueba de restauración completa e inmediata previa a la operación si se cumple **cualquiera** de las siguientes condiciones:
   - La operación es calificada como **HIGH RISK** (modificación estructural destructiva, `DROP` de columnas/tablas).
   - Se transforman o eliminan datos masivamente.
   - El mecanismo de backup no cuenta con un restore-test exitoso reciente (definido inicialmente como antigüedad $\le 7\text{ días}$).
   - Existe cualquier duda o anomalía sobre la restaurabilidad del snapshot.

### La Regla NO-GO
> [!IMPORTANT]
> **REGLA NO-GO:**  
> Si el backup `PRE_CHANGE` requerido:
> - No ha sido generado,
> - Falla en su validación de checksum (`VALID`),
> - O no supera el restore-test obligatorio cuando aplique,
> 
> **LA OPERACIÓN O DESPLIEGUE SE DETIENE DE INMEDIATO.** No se autoriza ninguna alteración sobre la base de datos de producción bajo ninguna circunstancia.

---

## 15. Seguridad y Confidencialidad

Los backups de Himnodia contienen la totalidad del catálogo musical, pero además **datos personales y ministeriales sensibles** (nombres de integrantes, correos electrónicos, roles, registros de asistencia, observaciones de liderazgo e historial de auditoría).

Se aplican los siguientes requisitos tecnológicos neutrales:

1. **Exclusión Absoluta de Git:** El directorio `/backups/` y todos los archivos `*.sql` están permanentemente incorporados en `.gitignore`. Ningún dump o manifest puede residir en el repositorio de código.
2. **Cero Secretos en Artefactos:** Los dumps SQL solo contienen datos de aplicación. Ningún secreto, token de Cloudflare, contraseña de usuario en texto plano ni clave API debe estar presente en backups ni manifests.
3. **Cifrado Fuerte:**
   - **En tránsito:** Cifrado seguro estándar en toda transferencia entre Cloudflare D1, Workers y almacenamiento secundario.
   - **En reposo:** Cifrado fuerte en reposo provisto por el backend de almacenamiento y cifrado de disco local en estaciones de administración.
4. **Almacenamiento Privado y Mínimo Privilegio:** Acceso estrictamente privado, credenciales separadas e independientes del Worker de aplicación, sin URLs públicas permanentes.
5. **Auditoría de Accesos:** Trazabilidad futura sobre quién descarga o accede a los respaldos.
6. **Gestión de Backups Temporales Locales:** Todo dump descargado localmente por un administrador para auditoría o pruebas forenses debe residir en un directorio excluido de Git y ser eliminado de forma segura una vez concluida la verificación.

---

## 16. Requisitos de Almacenamiento y Failure Domains

### Requisitos del Destino de Respaldo
El sistema de almacenamiento secundario debe soportar:
- Acceso privado y autenticación por credenciales independientes de mínimo privilegio.
- Políticas de ciclo de vida nativas (*Lifecycle rules*) para expiración automática.
- Inmutabilidad y soporte de metadatos para almacenar el checksum y manifest.
- Costos y durabilidad predecibles.

### Análisis de Dominio de Falla (*Failure Domain*)

> [!WARNING]
> Si la base de datos primaria está en Cloudflare D1 y los backups residen únicamente en Cloudflare R2, ambos servicios comparten el mismo proveedor tecnológico, la misma cuenta administrativa y la misma infraestructura troncal. Ante una suspensión de cuenta o falla catastrófica de Cloudflare a nivel global, ambos servicios podrían quedar inaccesibles simultáneamente.

### Estrategia en Dos Fases
- **Fase Actual (IBGI):** Almacenamiento de snapshots con retención local fuera de la nube en la máquina del mantenedor además de la custodia primaria en la nube.
- **Fase SaaS Maduro:** Primary backup en almacenamiento de objetos en la nube con replicación periódica hacia un proveedor secundario off-site totalmente independiente (multi-cloud redundancy).

---

## 17. Salvaguardas de Retención y Poda Segura

Para garantizar que un error en el script de rotación o un cron descontrolado no borre accidentalmente todos los puntos de recuperación, la automatización debe cumplir con las siguientes salvaguardas inviolables:

1. **Inmunidad del último backup verificado:** El sistema **nunca** podrá eliminar el último backup que ostente el estado `RESTORE_VERIFIED`, independientemente de su fecha de creación.
2. **Inmunidad del único mensual:** Jamás se eliminará el único backup representativo de un mes calendario dentro de su ventana activa de 12 meses.
3. **Inmunidad Pre-Change:** No se poda un backup `PRE_CHANGE` mientras su versión de software/migración asociada siga activa en producción.
4. **Poda por lista blanca:** El job de expiración solo borra archivos etiquetados explícitamente como `EXPIRED` en su manifest; nunca usa comodines destructivos.
5. **Auditoría obligatoria:** Toda eliminación física se registra con `backupId`, `sha256` y fecha en la bitácora del sistema.

---

## 18. Consideraciones para el Futuro SaaS Multitenant

En una arquitectura multitenant, el resguardo de datos opera en dos planos conceptualmente independientes:

```text
┌──────────────────────────────────────────────────────────────────┐
│                   HIMNODIA PLATFORM ECOSYSTEM                    │
├─────────────────────────────────┬────────────────────────────────┤
│      BACKUP DE PLATAFORMA       │   EXPORTACIÓN DE CONGREGACIÓN  │
│      (Disaster Recovery)        │        (Tenant Portability)    │
├─────────────────────────────────┼────────────────────────────────┤
│ • Alcance: Todos los tenants.   │ • Alcance: 1 sola iglesia.     │
│ • Responsable: Plataforma.      │ • Solicitante: Pastor/Líder.   │
│ • Formato: SQL nativo + DDL.    │ • Formato: JSON / CSV / ZIP.   │
│ • Destino: Bucket privado BDR.  │ • Destino: Descarga cliente.   │
│ • Objetivo: Reconstruir el      │ • Objetivo: Portabilidad,      │
│   sistema completo tras caída.  │   salida de plataforma o       │
│                                 │   auditoría propia.            │
└─────────────────────────────────┴────────────────────────────────┘
```

---

## 19. Derecho a la Portabilidad (Tenant Data Export)

Como principio fundacional del futuro SaaS, cada iglesia mantendrá el derecho inalienable de exportar la totalidad de su información ministerial en un estándar abierto y desacoplado de Himnodia.

El paquete generado consistirá en un archivo comprimido conteniendo:
```text
tenant-export-iglesia-[id]-[timestamp].zip
├── manifest.json                  # Metadatos del tenant, fecha, versiones
├── catalog/
│   ├── songs.json                 # Catálogo, tonalidades, compases, letras
│   ├── authors.json               # Autores, traductores, compositores
│   └── themes.json                # Categorización temática y bíblica
├── events/
│   ├── services.json              # Registro de cultos y reuniones históricas
│   ├── rehearsals.json            # Ensayos y programas musicales
│   └── service_programs.json      # Orden de canciones por culto
├── team/
│   ├── members.json               # Listado de músicos, roles y voces
│   ├── designations.json          # Historial de designaciones musicales
│   └── attendance.json            # Trazabilidad de asistencia
└── settings/
    └── church_profile.json        # Preferencias y configuración ministerial
```

---

## 20. Eliminación de Tenants y Expiración de Backups (Tenant Deletion & Backup Expiration)

Cuando una congregación solicita la baja definitiva de la plataforma y la supresión de sus datos (derecho de supresión / olvido según regulaciones de privacidad vigentes):

1. **Desafío Arquitectónico:** Eliminar un tenant de la base de datos activa **NO implica** poder purgar de inmediato sus datos de los snapshots históricos ya generados (hacerlo rompería la inmutabilidad y los hashes criptográficos del BDR).
2. **Requisitos del SaaS Futuro:**
   - **Flujo de baja formal (Deletion Workflow):** Eliminación transaccional inmediata en caliente con registro de lápida lógica (*tombstone*).
   - **Registro de solicitudes:** Bitácora inmutable de tenants eliminados y fechas efectivas de baja.
   - **Ventana de expiración de backups:** Los datos residuales contenidos en respaldos fríos se destruyen irrevocablemente a medida que dichos backups cumplen su ciclo de vida natural de rotación y expiración.
   - **Control de restauración:** En caso de requerirse una restauración histórica de desastre, el procedimiento de recuperación debe consultar el registro de lápidas para **impedir la reintroducción silenciosa o accidental de tenants previamente dados de baja**.
   - **Marco regulatorio:** Adaptación jurídica de los términos de servicio según las jurisdicciones territoriales donde opere la plataforma.

---

## 21. Observabilidad y Métricas del Subsistema BDR

El sistema registrará y expondrá internamente las siguientes métricas para monitoreo continuo:

- `bdr_last_backup_timestamp_seconds`: Momento del último snapshot creado.
- `bdr_last_valid_timestamp_seconds`: Momento del último snapshot que cumplió criterios `VALID`.
- `bdr_last_verified_timestamp_seconds`: Momento del último snapshot que superó el restore-test (`VERIFIED`).
- `bdr_backup_age_hours`: Antigüedad en horas del último backup válido.
- `bdr_backup_size_bytes`: Tamaño del archivo exportado.
- `bdr_backup_duration_seconds`: Tiempo transcurrido durante la exportación.
- `bdr_restore_test_duration_seconds`: Tiempo requerido para importar y verificar en entorno temporal aislado.
- `bdr_consecutive_failures_count`: Contador de fallos consecutivos en exportación o verificación.

---

## 22. Runbook de Recuperación ante Incidentes (Disaster Recovery Runbook)

En caso de contingencia mayor, corrupción de datos o desastre operativo, se ejecutará el siguiente procedimiento estrictamente ordenado:

```text
               INCIDENTE DETECTADO
                        │
                        ▼
       [1] CONTENCIÓN INMEDIATA
           └─► Colocar aplicación en modo mantenimiento o detener Worker.
               Prevenir que escrituras corruptas continúen propagándose.
                        │
                        ▼
       [2] DIAGNÓSTICO Y ALCANCE
           ├─► Determinar timestamp exacto del incidente.
           ├─► Identificar si fue corrupción de software o fallo de infraestructura.
           └─► Evaluar si Cloudflare D1 Time Travel es aplicable dentro de su ventana activa.
                        │
                        ▼
       [3] SELECCIÓN DEL PUNTO DE RECUPERACIÓN (BDR)
           ├─► Si Time Travel no aplica: Seleccionar último backup HEALTHY / VERIFIED.
           └─► Verificar checksum SHA-256 del archivo contra su manifest.
                        │
                        ▼
       [4] RESTAURACIÓN EN ENTORNO AISLADO DE PRUEBA
           ├─► Importar el backup en base SQLite temporal / D1 staging.
           ├─► Ejecutar PRAGMA integrity_check y foreign_key_check.
           └─► Validar presencia de catálogos y cuentas críticas.
                        │
                        ▼
       [5] AUTORIZACIÓN HUMANA DE RECUPERACIÓN
           └─► Presentar informe al administrador / liderazgo ministerial.
               ¡NUNCA RESTAURAR PRODUCCIÓN DE FORMA AUTOMATIZADA!
                        │
                        ▼
       [6] EJECUCIÓN DE RESTAURACIÓN CONTROLADA
           ├─► Tomar snapshot forense del estado actual antes de pisar.
           ├─► Aplicar el dump SQL sobre la base de datos de producción limpia.
           ├─► Comprobar registro de lápidas de tenants eliminados.
           └─► Verificar conteos finales en caliente.
                        │
                        ▼
       [7] REANUDACIÓN DE OPERACIONES
           ├─► Ejecutar smoke tests de frontend y APIs.
           ├─► Reabrir tráfico público y sesiones de usuario.
           └─► Emitir informe post-mortem de incidente.
```

---

## 23. Decisión Arquitectónica de Automatización (HAL-BDR-01C.1)

La evaluación técnica comparativa formal fue consolidada en el documento arquitectónico complementario:
**[`docs/BACKUP_AUTOMATION_ARCHITECTURE.md`](file:///c:/Users/pablo/Documents/Codex/2026-08-21/referenced-chatgpt-conversation-this-is-an/Himnodia-IBGI/docs/BACKUP_AUTOMATION_ARCHITECTURE.md)**

### Resumen de la Decisión por Etapas:
1. **Himnodia Actual (IBGI - Etapa A):**
   - **Scheduler:** **GitHub Actions** (Workflow cron diario programado a las 03:00 UTC).
   - **Herramienta:** `npx wrangler d1 export himnodia-ibgi-production --remote` ejecutado en runner virtualizado limpio.
   - **Almacenamiento Primario:** **Cloudflare R2** (Bucket privado `himnodia-backups`).
   - **Restore Testing Multinivel:** *Quick Restore Test* semanal automatizado en el runner de GitHub Actions con motor nativo `node:sqlite`.
   - **Costo Operacional:** Mantenido dentro de las cuotas gratuitas de pequeña escala vigentes para repositorios privados y almacenamiento R2.
   - **Aislamiento de Dominio de Falla:** Desacoplado de la infraestructura de cómputo del Worker de producción.
2. **Early SaaS / Primeros Clientes Comerciales (Etapa B):**
   - Mismo pipeline central con reglas nativas de ciclo de vida en R2 y notificaciones webhook a canales privados de incidentes.
   - **Introducción de Copia Off-site:** Replicación periódica automatizada de snapshots consolidados hacia un proveedor/cuenta cloud independiente (ej. Backblaze B2 o AWS S3) para neutralizar contingencias de cuenta única.
3. **SaaS Maduro (100 a 1.000+ Iglesias - Etapa C):**
   - Primary Storage en Cloudflare R2 multirregional + replicación off-site continua con políticas WORM (*Object Lock*) + pruebas combinadas (*Quick Restore* semanal y *Full D1 Restore Test* programado en base D1 efímera) + subsistema de *Tenant Data Export* bajo demanda.

### Siguiente Fase Definida: HAL-BDR-01D
- **Objetivo:** **`HAL-BDR-01D: IMPLEMENTATION PLAN FOR BACKUP AUTOMATION`**
  Diseño detallado del plan técnico paso a paso previo a la implementación (especificación del workflow `.github/workflows/backup-d1.yml`, scripts de Node.js, `backupId` determinista vs `jobAttemptId`, estados, layout de prefijos en R2, configuración de secretos IAM de mínimo privilegio, criterios de restore multinivel, pruebas de staging y plan de rollback del sistema BDR). *Nota: HAL-BDR-01D constituye exclusivamente un documento de diseño y planificación técnica; la implementación efectiva se ejecutará tras su aprobación formal.*

---

## 24. Estado Actual de Implementación

| Componente | Estado Actual | Referencia Técnica |
|---|---|---|
| **Exportación D1 Producción** | **IMPLEMENTED** | `wrangler d1 export himnodia-ibgi-production --remote` |
| **Generación de Checksums SHA-256** | **IMPLEMENTED** | Algoritmo SHA-256 en manifest JSON |
| **Prueba de Restauración Aislada** | **IMPLEMENTED** | Script de validación en base SQLite temporal |
| **Paridad de Tablas y Conteos** | **IMPLEMENTED** | 24 de 24 tablas verificadas al 100% |
| **Comprobación de Invariantes y Huérfanos**| **IMPLEMENTED** | 0 huérfanos, `integrity_check` ok |
| **Exclusión Estricta en Git** | **IMPLEMENTED** | `/backups/` en `.gitignore` |
| **Política Normativa y Gobernanza** | **POLICY DEFINED** | `docs/BACKUP_AND_DISASTER_RECOVERY.md` (HAL-BDR-01B.1) |
| **Arquitectura de Automatización** | **DECISION APPROVED** | `docs/BACKUP_AUTOMATION_ARCHITECTURE.md` (HAL-BDR-01C) |
| **Plan de Implementación** | **PLAN DEFINED** | Sección 15 de `docs/BACKUP_AUTOMATION_ARCHITECTURE.md` (HAL-BDR-01D) |
| **Cron / Automatización de Tareas** | **NOT AUTOMATED** | Posterior a aprobación de HAL-BDR-01D |
| **Almacenamiento Cloudflare R2** | **NOT AUTOMATED** | Posterior a HAL-BDR-01D |
| **Alertas y Notificaciones de Fallo** | **NOT AUTOMATED** | Posterior a HAL-BDR-01D |
| **Tenant Export para Múltiples Iglesias** | **NOT AUTOMATED** | Previsto para fase SaaS Multitenant |
