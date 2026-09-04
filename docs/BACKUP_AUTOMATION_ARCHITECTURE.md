# Himnodia — Arquitectura de Automatización de Backups y Selección de Almacenamiento (HAL-BDR-01C.1)

## 1. Resumen Ejecutivo y Estado del Documento

Este documento constituye el **Registro de Decisión Arquitectónica (ADR)** consolidado para la automatización del subsistema de Respaldo y Recuperación ante Desastres (BDR) de Himnodia.

- **Fase:** HAL-BDR-01C.1 (Architecture Hardening)
- **Naturaleza:** Análisis comparativo, diseño arquitectónico normativo y recomendación técnica. **No implementa código, infraestructura ni automatizaciones activas.**
- **Documento Normativo Padre:** [`docs/BACKUP_AND_DISASTER_RECOVERY.md`](file:///c:/Users/pablo/Documents/Codex/2026-08-21/referenced-chatgpt-conversation-this-is-an/Himnodia-IBGI/docs/BACKUP_AND_DISASTER_RECOVERY.md)
- **Hito Previo:** HAL-BDR-01A (Exportación manual real de producción verificada: `himnodia-production-2026-09-03T18-31-45Z.sql`, 1.12 MB, SHA-256 verificado, 24/24 tablas coincidentes).

---

## 2. Restricciones y Requisitos Derivados de la Política

Cualquier arquitectura de automatización seleccionada debe cumplir estrictamente con los mandatos de la política BDR:

1. **RPO Independiente:** $\le 24\text{ horas}$ para respaldos lógicos fríos de plataforma.
2. **RTO Interno:** $\le 4\text{ horas}$ como target interno de recuperación en entorno limpio.
3. **Validación Dual:** Diferenciación operativa estricta entre `VALID` (integridad física de archivo, tamaño $>0$, hash SHA-256 coincidente) y `VERIFIED` (prueba de restauración real sin violaciones referenciales).
4. **Restore-Test Multinivel:** Separación formal entre *Quick Restore Test* (frecuente en runner aislado) y *Full D1 Restore Test* (periódico en motor D1 real).
5. **Salvaguarda Pre-Change:** Regla NO-GO que impida despliegues o migraciones DDL si no existe un snapshot `VALID` previo.
6. **Retención GFS sin Duplicación Física:** Gestión de etiquetas lógicas (`daily`, `weekly`, `monthly`, `yearly`) sobre un único objeto físico inmutable.
7. **Seguridad y Mínimo Privilegio:** Aislamiento de credenciales, almacenamiento privado, cifrado fuerte en tránsito y reposo, y exclusión estricta de Git.
8. **Mitigación de Dominios de Falla:** Reconocimiento explícito de los límites de protección entre servicios del mismo proveedor vs off-site independiente.

---

## 3. Comparativa de Mecanismos de Planificación (Schedulers)

Se evaluaron en profundidad tres alternativas arquitectónicas para orquestar la exportación, validación, prueba de restauración y custodia de los respaldos:

### Alternativa A: Automatización Nativa en Cloudflare (Cloudflare Workers Cron / Workflows)
- **Mecanismo:** Un Worker programado mediante *Scheduled Cron Triggers* o *Cloudflare Workflows*.
- **Evaluación Técnica:**
  - *Ventaja:* Reside dentro del ecosistema de Cloudflare con latencia de red mínima hacia D1 y R2.
  - *Dificultades en la etapa actual:* El runtime V8 de un Worker no incluye un entorno de shell completo ni Node.js estándar, por lo que no ejecuta de forma directa el comando `wrangler d1 export`. Para exportar requeriría invocar APIs REST HTTP de Cloudflare con tokens administrativos amplios y gestionar límites de CPU efímeros.
  - *Limitación para Restore-Test:* Ejecutar pruebas de restauración con motores SQLite en Wasm dentro de Workers se ve restringido por límites de memoria y tiempo de cómputo.
  - *Dominio de Falla:* Comparte el mismo dominio tecnológico y administrativo que la base de datos de producción.
  - **Decisión:** **No se selecciona para la etapa actual.** Sin embargo, se reconoce que la evolución futura de Cloudflare Workflows y nuevas APIs nativas de exportación pueden hacer viable y aconsejable reevaluar esta opción más adelante.

### Alternativa B: GitHub Actions (Scheduled Workflow en Runner Aislado) — [SELECCIONADA ETAPA A]
- **Mecanismo:** Un workflow `.github/workflows/backup-d1.yml` programado vía cron que se ejecuta en un runner virtualizado limpio (Ubuntu Linux).
- **Evaluación Técnica:**
  - *Entorno de Ejecución Completo:* Dispone de Node.js oficial y CLI nativa. Ejecuta exactamente el procedimiento CLI verificado en HAL-BDR-01A: `npx wrangler d1 export himnodia-ibgi-production --remote --output=...`.
  - *Quick Restore Test Nativo:* Permite ejecutar directamente el script de validación con el motor nativo `node:sqlite` en ~2 segundos, comprobando integridad y claves foráneas en memoria/disco aislado sin consumir cómputo en Cloudflare.
  - *Aislamiento de Dominio de Falla:* Si Cloudflare experimenta un incidente en su Worker o capa de aplicación, GitHub Actions opera de forma desacoplada, detecta el fallo, registra la bitácora y emite alertas.
  - *Gestión Segura de Secretos:* Utiliza *GitHub Repository Secrets* con cifrado en reposo y enmascaramiento automático en consola.
  - *Observabilidad Nativa:* Historial visual de runs, trazabilidad y alertas por correo ante fallos sin costo de desarrollo.
  - *Costo Operacional:* Se espera que se mantenga dentro de los límites de uso gratuito para repositorios privados (~45 min/mes de los 2.000 disponibles).
  - *Desventaja:* Jitter menor en la cola de cron de GitHub Actions (entre 5 y 25 minutos en horas de alta congestión), lo cual es completamente admisible para un RPO de 24 horas.

### Alternativa C: Scheduler Externo / VPS / VM Administrada
- **Mecanismo:** Un cron daemon en un servidor Linux independiente (ej. Hetzner, AWS EC2, GCP Compute).
- **Evaluación Técnica:**
  - *Ventaja:* Control absoluto sobre la infraestructura sin depender de GitHub ni Cloudflare.
  - *Desventajas Críticas:* Costo financiero directo mensual por aprovisionamiento de cómputo y sobrecarga operativa permanente de mantenimiento de sistemas operativos (parches de seguridad, renovación de credenciales, monitoreo del propio VPS).
  - **Decisión:** Descartada por complejidad y costo desproporcionados para la etapa actual.

---

## 4. Matriz Comparativa de Schedulers

*Escala de Evaluación: 1 (Deficiente) a 5 (Excelente)*

| Criterio | Cloudflare-Native (A) | GitHub Actions (B) | External VPS/Cloud (C) | Justificación de la Calificación |
|---|:---:|:---:|:---:|---|
| **Simplicidad de Implementación** | 2 | **5** | 3 | GitHub Actions requiere solo un workflow YAML declarativo; Cloudflare exige emular la API REST en Worker; VPS requiere aprovisionar SO. |
| **Costo Operacional Actual** | 4 | **5** | 2 | GitHub Actions opera dentro de cuotas gratuitas pequeñas; VPS incurre en costo de cómputo fijo mensual. |
| **Aislamiento de Dominio de Falla** | 2 | **5** | **5** | Si Cloudflare colapsa, un Worker interno no puede alertar; GitHub o un VPS operan en infraestructura independiente. |
| **Capacidad de Quick Restore-Test** | 2 | **5** | **5** | Runner de GitHub Actions ejecuta `node:sqlite` en 2 segundos; Worker interno sufre limitaciones de CPU/RAM. |
| **Gestión de Secretos** | 4 | **5** | 3 | GitHub Secrets nativo con enmascaramiento automático de logs vs variables de entorno en servidores propios. |
| **Observabilidad y Alertas Nativas** | 3 | **5** | 2 | GitHub incluye dashboard visual de runs, logs descargables y correos automáticos ante fallos sin desarrollo extra. |
| **Mantenimiento Operativo** | 4 | **5** | 1 | Runner efímero gestionado por GitHub; cero mantenimiento de parches de seguridad de sistema operativo. |
| **Escalabilidad Multitenant** | 4 | **4** | 4 | Adecuado para decenas de iglesias; escalable mediante jobs matriciales o Workers dedicados en etapas superiores. |
| **Portabilidad del Procedimiento** | 2 | **4** | **5** | El script ejecutado en GitHub Actions es un script de Node.js portable estándar ejecutable en cualquier terminal. |
| **TOTAL PUNTUACIÓN (sobre 45)** | **27** | **43** | **30** | **Elección para Etapa Actual: GitHub Actions.** |

---

## 5. Comparativa de Almacenamiento (Storage)

### A. Cloudflare R2 (Primary Storage)
- **Egress:** Cero costos de transferencia de datos de salida (**Zero Egress Fees**).
- **Durabilidad:** Diseñado para 11 nueves de durabilidad (99.999999999%).
- **API:** Compatible con S3 estándar; permite integración directa mediante SDKs habituales.
- **Ciclo de Vida:** Soporte de reglas nativas de lifecycle para transicionar y expirar objetos por prefijos.
- **Límite de Dominio de Falla:** Comparte la misma cuenta y proveedor que D1. Protege ante fallos de base de datos o aplicación, pero **no ante una suspensión de cuenta o incidente global del proveedor**.

### B. Almacenamiento Off-site Independiente (AWS S3 / Backblaze B2 / GCS)
- **Backblaze B2:** Almacenamiento de bajo costo con API S3 compatible.
- **AWS S3 Standard / Glacier:** Soporte de *Object Lock* (inmutabilidad legal WORM estricta contra ransomware) y separación total de proveedor.
- **Ventaja Decisiva:** Provee verdadera resiliencia ante pérdida, suspensión o compromiso de la cuenta primaria de Cloudflare.

### C. Estrategia de Almacenamiento por Fases
- **Fase Actual (IBGI):**
  - **Primary Storage:** Cloudflare R2 privado.
  - **Off-site Complementario:** Snapshots locales protegidos fuera de la nube en la máquina del mantenedor en hitos mayores.
- **Fase Early SaaS (Primeros Clientes Comerciales):**
  - **Primary Storage:** Cloudflare R2 privado.
  - **Off-site Automatizado:** Replicación periódica programada (snapshots semanales/mensuales) hacia un proveedor cloud independiente (Backblaze B2 o AWS S3) en una cuenta disjunta.
- **Fase SaaS Maduro (Escala Masiva):**
  - **Primary Storage:** Cloudflare R2 multirregional.
  - **Off-site Automatizado:** Replicación continua con políticas WORM (*Object Lock*) y procedimientos de recuperación tenant-aware.

---

## 6. Análisis Riguroso de Dominios de Falla (Failure Domains)

> [!WARNING]
> **DELIMITACIÓN DE DOMINIO DE FALLA:**  
> Cloudflare R2 protege eficazmente contra fallos transaccionales, bugs de software o corrupción dentro de Cloudflare D1. **R2 NO protege contra:**
> - Pérdida, bloqueo o suspensión administrativa de la cuenta de Cloudflare.
> - Incidentes mayores de control plane que afecten a toda la infraestructura de Cloudflare.
> - Compromiso administrativo de credenciales maestras de la organización en Cloudflare.  
> La protección frente a estas amenazas de nivel catastrófico **proviene exclusivamente de la custodia off-site independiente**.

### Matriz de Supervivencia ante 10 Escenarios de Incidente

| Escenario de Incidente | Alcance del Fallo | Capa de Recuperación Activa | Copia Disponible | Riesgo Residual |
|---|---|---|---|---|
| **1. Corrupción en D1** | Local a la base D1. | R2 Primary Storage. | Snapshot $< 24\text{ h}$ en R2. | Datos generados entre último backup y fallo. |
| **2. Worker Caído** | Capa de aplicación. | R2 Primary Storage. | Backups en R2 intactos. | Cero impacto en el subsistema BDR. |
| **3. Migración DDL Destructiva** | Esquema de producción. | Snapshot PRE_CHANGE. | Snapshot previo verificado en R2. | Cero pérdida (rollback exacto a timestamp pre-cambio). |
| **4. Suspensión de Cuenta Cloudflare** | Todo Cloudflare (D1 + R2). | **Off-site Independiente**. | Copia en proveedor secundario / local. | Datos transcurridos desde el último snapshot off-site. |
| **5. Incidente Regional Cloudflare** | Región primaria. | R2 multirregional. | Snapshots preservados en storage. | Demora en exportar hasta recuperar conectividad. |
| **6. Caída de GitHub** | CI/CD y scheduler. | Infraestructura de producción y R2. | Backups previos disponibles en R2. | Retraso en snapshot diario hasta恢复 de GitHub. |
| **7. Indisponibilidad de R2** | Storage primario. | Off-site + alertas CI. | Copias off-site y locales. | Reintento programado por el workflow. |
| **8. Fuga de Token de Backup** | Credencial de CI. | Mínimo privilegio (`D1:Read`). | Base D1 no puede ser borrada ni alterada. | Revocación inmediata del token en Cloudflare. |
| **9. Bug en Script de Backup** | Proceso de exportación. | Máquina de estados BDR. | Backups previos `HEALTHY` protegidos. | Alerta `CRITICAL`; no se certifica manifest erróneo. |
| **10. Script de Poda Descontrolado** | Job de retención. | Salvaguardas de retención inviolables. | Último `VERIFIED`, `MONTHLY` y `PRE_CHANGE` inmunes. | Período de gracia de 72h para rescate manual. |

---

## 7. Modelo de Idempotencia y Separación de Identidades

Para garantizar que los reintentos automáticos no generen snapshots duplicados ni corrompan la trazabilidad histórica, se establece una separación formal de identidades:

### A. Identificador Lógico de Backup (`backupId`)
Identifica el **backup lógico planificado** de forma determinista e inmutable. Todos los reintentos correspondientes a la misma ventana convergen al mismo `backupId`:
```text
backupId = "<environment>:<database_id>:<backup_type>:<canonical_date>"
```
*Ejemplo:* `production:himnodia-ibgi:daily:2026-09-04`

### B. Identificador de Intento de Ejecución (`jobAttemptId`)
Identifica cada **intento físico de ejecución** individual (generado mediante UUID v4 o número de intento de CI):
```text
jobAttemptId = "run-10482-attempt-1" (UUID v4)
```

### C. Máquina de Estados Finita de la Ejecución

```text
[REQUESTED] ──► [EXPORTING] ──► [EXPORTED] ──► [VALIDATED] ──► [UPLOADING] ──► [STORED]
                                                                                   │
                                                                                   ▼
[DELETED] ◄── [EXPIRED] ◄── [HEALTHY] ◄── [VERIFIED] ◄── [VERIFYING] ◄──────── [VALID]
                                │               ▲
                                │               │ (Falla)
                                └───────────────┴────────► [FAILED]
```

- Si un intento falla en `EXPORTING` o `UPLOADING`, el job puede reintentar con un nuevo `jobAttemptId`.
- El resultado final solo pasa a `STORED` y `VALID` cuando el archivo completo y su manifest se encuentran debidamente custodiados bajo el `backupId` canónico.

---

## 8. Autoridad Criptográfica de Integridad

> [!IMPORTANT]
> **AUTORIDAD CRIPTOGRÁFICA EXCLUSIVA: SHA-256**  
> El valor `ETag` provisto por APIs de almacenamiento S3/R2 varía según el método de subida (multipart upload vs single part) y **no constituye una autoridad criptográfica de integridad**.

La integridad del respaldo se rige estrictamente por la siguiente cadena de custodia:
1. **Cálculo previo al upload:** El runner calcula el hash SHA-256 sobre el archivo `.sql` inmediatamente después de la exportación.
2. **Registro inmutable:** El hash SHA-256 se incrusta en el archivo `manifest.json`.
3. **Verificación post-upload:** Se comprueba el tamaño del objeto subido contra el tamaño local como sanity check de transporte.
4. **Verificación de descarga:** Durante las pruebas de restauración (*restore-tests*) o recuperaciones reales, el archivo descargado se somete a recálculo de SHA-256; **si no coincide exactamente con el manifest, el proceso se aborta de inmediato**.

---

## 9. Pruebas de Restauración Multinivel (Quick vs Full Restore)

Se elimina cualquier noción de que SQLite local garantice "fidelidad total" con Cloudflare D1. D1 incorpora extensiones serverless, sincronizaciones distribuidas y semánticas de dialecto particulares. Se establecen formalmente dos niveles de prueba:

```text
┌─────────────────────────────────────────────────────────────────────────────────┐
│                 NIVELES FORMALES DE PRUEBA DE RESTAURACIÓN                      │
├─────────────────────────┬──────────────────────────┬────────────────────────────┤
│ Dimensión Operativa     │ QUICK RESTORE TEST       │ FULL D1 RESTORE TEST       │
├─────────────────────────┼──────────────────────────┼────────────────────────────┤
│ **Frecuencia**          │ Semanal (cada domingo) y │ Periódica menor (trimestral│
│                         │ pre-change de riesgo.    │ o previa a migraciones P0).│
│ **Entorno**             │ Runner aislado de CI con │ Base Cloudflare D1 efímera │
│                         │ motor `node:sqlite`.     │ temporal (aislada de prod).│
│ **Comprobaciones**      │ • `PRAGMA integrity_check`│ • Importación en D1 engine │
│                         │ • `PRAGMA foreign_keys`  │ • Compatibilidad sintáctica│
│                         │ • Paridad de 24 tablas   │ • Comportamiento de binding│
│                         │ • Detección de huérfanos │ • Consultas del catálogo   │
│ **Duración**            │ ~2 a 5 segundos.         │ ~30 a 60 segundos.         │
│ **Costo de Cómputo**    │ $0.00 (Runner efímero).  │ Consultas D1 temporales.   │
│ **Objetivo**            │ Validar consistencia y   │ Validar fidelidad real en  │
│                         │ restaurabilidad lógica.  │ el motor del proveedor.    │
└─────────────────────────┴──────────────────────────┴────────────────────────────┘
```

---

## 10. Registro Central de Backups (Durable Registry)

- **Fuente Primaria de Descubrimiento:** Los archivos `manifests/<filename>.json` almacenados en el bucket de objetos constituyen el registro canónico y durable.
- **Independencia Absoluta de D1:** El descubrimiento de backups **nunca dependerá de una tabla dentro de D1**. Si la base de datos de producción es eliminada o corrompida, el bucket de almacenamiento contiene toda la metadata para reconstruir la plataforma.
- **Índice / Caché Derivado Opcional:** En etapas SaaS posteriores puede implementarse una base de datos o KV secundaria para acelerar consultas de dashboards administrativos; sin embargo, dicho índice será estrictamente efímero y deberá poder reconstruirse en cualquier momento mediante un listado de los manifests en almacenamiento de objetos (`s3:ListObjectsV2`).

---

## 11. Diseño Seguro de Retención y Poda (Delete Safety)

Para evitar la pérdida accidental de datos por scripts de rotación:

1. **Período de Gracia (Grace Period = 72 Horas):**  
   Todo snapshot que cumpla su tiempo de retención GFS pasa al estado lógico `EXPIRED`. El archivo permanece físicamente en almacenamiento durante un período provisional de 72 horas antes de su eliminación física, permitiendo intervención humana ante errores de configuración.
2. **Protocolo Previo al Borrado Físico:**  
   Antes de ejecutar un borrado físico, el pipeline debe:
   - Recalcular las reglas de retención para confirmar que ninguna clase sigue activa.
   - Verificar la existencia de al menos otro backup `VERIFIED` válido en el sistema.
   - Comprobar que no es el único snapshot mensual de un mes activo ni un `PRE_CHANGE` asociado a una versión en producción.
   - Registrar la decisión en la bitácora de auditoría con `backupId`, `sha256` y motivo.
   - Operar de forma estrictamente **idempotente y sin comodines destructivos (`*`)**.

---

## 12. Modelo de Costos de Referencia

> [!NOTE]
> **CLASIFICACIÓN: REFERENCIA PUNTUAL NO NORMATIVA (REQUIRES REVALIDATION)**  
> Las siguientes cifras reflejan condiciones comerciales observadas a la fecha de este análisis y **NO son normativas ni representan compromisos comerciales definitivos**:
> - **[MEDIDO]:** Tamaño actual snapshot IBGI: **1,12 MB raw** (~280 KB gzip).
> - **[DOCUMENTADO EN FECHA DE REVISIÓN]:** Cuotas de GitHub Actions (2.000 min/mes gratuitos para repos privados) y Cloudflare R2 (10 GB/mes gratuitos de storage y $0.00 de egress fees).
> - **[ILUSTRATIVO]:** Se espera que en la escala actual de 1 congregación la operación de BDR se mantenga dentro de las asignaciones gratuitas habituales (*small-scale allowances*). A escala de 100 a 1.000 iglesias, los costos de almacenamiento y cómputo se estiman en órdenes de magnitud reducidos (< $10 USD/mes para el modelo multi-tenant compartido).

---

## 13. Recomendación Arquitectónica por Etapas

### Etapa 1: Himnodia Actual (IBGI) — [RECOMENDACIÓN INMEDIATA]
- **Scheduler:** **GitHub Actions** (Workflow cron diario a las 03:00 UTC).
- **Herramienta de Exportación:** `npx wrangler d1 export himnodia-ibgi-production --remote`.
- **Primary Storage:** **Cloudflare R2** (Bucket privado `himnodia-backups`).
- **Verificación:** SHA-256 inmutable + manifest JSON (`VALID`) + *Quick Restore Test* semanal con `node:sqlite` (`VERIFIED`).
- **Custodia Secundaria:** Snapshots locales protegidos en la máquina del mantenedor para hitos mayores.
- **Costo:** Mantenido dentro de cuotas gratuitas de pequeña escala.

### Etapa 2: Early SaaS (Primeros Clientes Comerciales)
- **Scheduler:** GitHub Actions con jobs matriciales de verificación.
- **Storage:** Cloudflare R2 primario + **copia periódica off-site automatizada** (snapshots semanales y mensuales) hacia proveedor/cuenta independiente (ej. Backblaze B2 o AWS S3) para mitigar el dominio de falla de Cloudflare.
- **Alertas:** Webhook a canal privado de incidentes (Discord/Slack/Email).
- **Salvaguardas:** Registro de lápidas de tenants y período de gracia de 72 horas activo.

### Etapa 3: SaaS Maduro (Escala Masiva, 100+ Iglesias)
- **Storage:** R2 multirregional primario + replicación off-site continua con políticas WORM (*Object Lock*).
- **Restore Testing:** Pruebas semanales combinadas (*Quick Restore* en CI y *Full D1 Restore Test* programado en base D1 efímera).
- **Portabilidad:** Subsistema de *Tenant Data Export* bajo demanda desde la interfaz de usuario de cada iglesia.

---

## 14. Definición de la Siguiente Fase: HAL-BDR-01D

La fase HAL-BDR-01D se define formalmente como:

### HAL-BDR-01D: IMPLEMENTATION PLAN FOR BACKUP AUTOMATION

> [!IMPORTANT]
> **HAL-BDR-01D ES EXCLUSIVAMENTE UN PLAN DE IMPLEMENTACIÓN TÉCNICO (NO IMPLEMENTACIÓN REAL).**
> Este documento establece todos los contratos, esquemas, layouts y protocolos de prueba necesarios para que la fase posterior de implementación se ejecute sin requerir nuevas definiciones arquitectónicas en caliente.

## 15. HAL-BDR-01D.1 — Plan de Implementación Técnica Consolidado

### 15.1. Contrato de Arquitectura General
El flujo de automatización se implementará desacoplando estrictamente el cómputo de producción de la orquestación de respaldo:
```text
[GITHUB ACTIONS SCHEDULER (03:00 UTC)]
                 │
                 ▼
     [1] EXPORTACIÓN D1 VIA CLI
                 │
                 ▼
     [2] VALIDACIÓN FÍSICA Y HASHING SHA-256
                 │
                 ▼
     [3] GENERACIÓN DE CAPTURE MANIFEST INMUTABLE
                 │
                 ▼
     [4] CARGA ATÓMICA A CLOUDFLARE R2 (SQL ──► VERIFICACIÓN ──► MANIFEST)
                 │
                 ▼
     [5] REGISTRO DE CICLO DE VIDA (LIFECYCLE RECORD) Y CLASIFICACIÓN GFS
                 │
                 ▼
     [6] QUICK RESTORE TEST (SEMANAL EN RUNNER AISLADO) ──► VERIFICATION RECORD
                 │
                 ▼
     [7] EVALUACIÓN DE ESTADO DE SALUD (HEALTH REGISTRY)
```

### 15.2. Layout Lógico de Almacenamiento en Cloudflare R2
Para garantizar orden determinista, búsquedas eficientes y compatibilidad nativa con la evolución hacia multitenancy sin requerir migraciones de prefijos en el futuro, el bucket `himnodia-backups` adoptará la siguiente estructura jerárquica:

```text
r2://himnodia-backups/
└── v1/environments/production/databases/himnodia-ibgi/
    ├── snapshots/
    │   ├── 2026/09/himnodia-production-daily-2026-09-04T03-00-00Z.sql
    │   └── pre-change/himnodia-production-pre-change-migration-0019-2026-09-10T14-00-00Z.sql
    ├── manifests/                               <-- [CAPTURE MANIFESTS — INMUTABLES]
    │   ├── 2026/09/himnodia-production-daily-2026-09-04T03-00-00Z.manifest.json
    │   └── pre-change/himnodia-production-pre-change-migration-0019-2026-09-10T14-00-00Z.manifest.json
    ├── lifecycle/                               <-- [LIFECYCLE RECORDS — RECALCULABLES]
    │   ├── himnodia-production-daily-2026-09-04.lifecycle.json
    │   └── himnodia-production-pre-change-migration-0019.lifecycle.json
    ├── verifications/                           <-- [VERIFICATION RECORDS — POR AUDITORÍA]
    │   └── himnodia-production-daily-2026-09-04/
    │       ├── 2026-09-06T23-05-00Z-quick.verify.json
    │       └── 2026-10-01T02-00-00Z-full-d1.verify.json
    ├── orphans/                                 <-- [CUARENTENA DE SNAPSHOTS SIN MANIFEST]
    ├── tombstones/                              <-- [REGISTRO DE TENANTS DADOS DE BAJA]
    └── health/
        └── latest-status.json                   <-- [ESTADO OPERACIONAL CONSOLIDADO]
```

### 15.3. Contrato de Identidades: `backupType` vs `retentionClasses`

> [!IMPORTANT]
> **REGLA DE CONSERVACIÓN: UN SNAPSHOT FÍSICO ÚNICO**
> `DAILY`, `WEEKLY`, `MONTHLY` y `YEARLY` **NO representan snapshots físicos independientes**.
> Se produce un único snapshot físico diario (`backupType = "DAILY"`). Dicho snapshot es clasificado y promovido lógicamente a las clases de retención correspondientes (`retentionClasses = ["DAILY", "WEEKLY", "MONTHLY"]`) por el Evaluador de Retención.

#### A. Tipos de Backup Físico (`backupType`)
Identifica el evento operacional que originó el snapshot físico:
1. `DAILY`: Snapshot rutinario diario de la plataforma.
2. `PRE_CHANGE`: Snapshot preventivo obligatorio previo a migraciones o cambios estructurales.
3. `MANUAL_EMERGENCY`: Snapshot ad-hoc solicitado por un operador autorizado ante contingencias.

#### B. Clases de Retención Lógica (`retentionClasses`)
Determinan las reglas temporales de conservación aplicadas al snapshot:
1. `DAILY`: Retención estándar de 7 días.
2. `WEEKLY`: Retención consolidada dominical de 28 días (4 semanas).
3. `MONTHLY`: Retención de día 1 de mes de 365 días (12 meses).
4. `YEARLY`: Retención histórica de largo plazo (31 de diciembre).
5. `PRE_CHANGE`: Retención vinculada al ciclo de la versión/migración ($\ge 90\text{ días}$).
6. `MANUAL_PROTECTED`: Retención extendida protegida contra poda rutinaria ($\ge 60\text{ días}$).

#### C. Identificador Lógico Determinista (`backupId`)
Identifica de forma única el punto de recuperación lógico. Múltiples reintentos de una tarea programada convergen exactamente al mismo `backupId`:
- **Formato:** `himnodia:<environment>:<database>:<backupType>:<windowIdentifier>`
- **Ejemplos:**
  - *DAILY:* `himnodia:production:ibgi:daily:2026-09-04`
  - *PRE_CHANGE:* `himnodia:production:ibgi:pre-change:migration-0019:2026-09-10T14-00-00Z`
  - *MANUAL_EMERGENCY:* `himnodia:production:ibgi:manual-emergency:audit-investigation:2026-09-05T12-30-00Z`

#### D. Identificador de Intento Físico (`jobAttemptId`)
Identifica la ejecución física del runner en CI (UUID v4 o run attempt number):
- *Ejemplo:* `jobAttemptId = "att-550e8400-e29b-41d4-a716-446655440000"`

### 15.4. Contrato de Nomenclatura de Archivos
- **Snapshot SQL:** `<prefix>/snapshots/<YYYY>/<MM>/himnodia-<environment>-<backupType>-<timestamp_utc>.sql`
- **Capture Manifest:** `<prefix>/manifests/<YYYY>/<MM>/himnodia-<environment>-<backupType>-<timestamp_utc>.manifest.json`
- **Lifecycle Record:** `<prefix>/lifecycle/<backupId_slug>.lifecycle.json`
- **Verification Record:** `<prefix>/verifications/<backupId_slug>/<timestamp_utc>-<type>.verify.json`

### 15.5. Arquitectura de Metadatos: Separación de Documentos

Para preservar de forma inmutable la evidencia del snapshot capturado y permitir a la vez la evolución del ciclo de vida y auditoría, se dividen formalmente tres documentos:

#### A. Capture Manifest (Inmutable) — `*.manifest.json`
Se genera y publica una única vez. Tras su publicación, queda permanentemente congelado:

> [!NOTE]
> The following payload is illustrative and MUST NOT be interpreted as a production snapshot or canonical production counts.
> The example uses an illustrative subset of real canonical schema table names and does not represent the complete production inventory. En runtime real, `databaseSnapshot.tableInventory` SIEMPRE será el inventario COMPLETO descubierto dinámicamente durante la captura, y `databaseSnapshot.tableCounts` contendrá exactamente las mismas claves.

```json
{
  "manifestType": "himnodia-bdr-capture-manifest",
  "schemaVersion": "1.0.0",
  "identity": {
    "backupId": "himnodia:production:ibgi:daily:2026-09-04",
    "jobAttemptId": "att-00000000-0000-0000-0000-000000000000",
    "attemptNumber": 1
  },
  "context": {
    "environment": "production",
    "databaseName": "himnodia-ibgi-production",
    "databaseId": "00000000-0000-0000-0000-000000000000",
    "tenantId": "ibgi",
    "sourceCommit": "0123456789abcdef0123456789abcdef01234567",
    "workerVersion": null,
    "databaseSchema": {
      "latestMigration": "0018_add_is_historical_record",
      "migrationCount": 18
    }
  },
  "databaseSnapshot": {
    "tableInventory": [
      "audit_log",
      "contributors",
      "event_attendance",
      "event_songs",
      "ministry_events",
      "resources",
      "song_contributors",
      "song_themes",
      "songs",
      "themes",
      "users"
    ],
    "tableCounts": {
      "audit_log": 42,
      "contributors": 15,
      "event_attendance": 28,
      "event_songs": 35,
      "ministry_events": 10,
      "resources": 20,
      "song_contributors": 30,
      "song_themes": 25,
      "songs": 50,
      "themes": 12,
      "users": 8
    }
  },
  "artifact": {
    "filename": "himnodia-production-daily-2026-09-04T03-00-00Z.sql",
    "r2Key": "v1/environments/production/databases/himnodia-ibgi/snapshots/2026/09/himnodia-production-daily-2026-09-04T03-00-00Z.sql",
    "sizeBytes": 123456,
    "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
    "mimeType": "application/sql"
  },
  "capture": {
    "backupType": "DAILY",
    "scheduledAt": "2026-09-04T03:00:00.000Z",
    "startedAt": "2026-09-04T03:00:15.000Z",
    "completedAt": "2026-09-04T03:00:30.000Z"
  },
  "audit": {
    "createdBy": "github-actions:backup-d1",
    "triggerType": "scheduled_cron"
  }
}
```

#### B. Lifecycle Record (Gobernanza de Retención) — `*.lifecycle.json`
Registra la gobernanza operativa de retención.

> [!IMPORTANT]
> **SEMÁNTICA DE RECONSTRUCCIÓN: ESTADO ACTUAL DERIVADO vs HISTORIAL OPERATIVO**
> - **Estado Actual Derivado (Derived Current State):** Si el Lifecycle Record se perdiera o corrompiera, el sistema puede recalcular un estado de retención seguro y conservador a partir del Capture Manifest inmutable, los Verification Records, la política GFS normativa vigente y los timestamps.
> - **Historial Operativo (Historical Operating Record):** El registro original puede contener metadatos que **NO son completamente reconstruibles** (ej. timestamp exacto de `markedExpiredAt`, motivos manuales de protección, identidades de operadores, overrides autorizados o bitácoras de auditoría de decisiones).
> - **Principio de Retención Conservadora (Fail-Safe):** Ante cualquier pérdida o discrepancia en el Lifecycle Record, el reconciliador opera en modo **FAIL-SAFE / CONSERVATIVE RETENTION**: asume la retención más protectora y **jamás ejecuta una eliminación física basada en información reconstruida ambigua**.

```json
{
  "recordType": "himnodia-bdr-lifecycle-record",
  "schemaVersion": "1.0.0",
  "backupId": "himnodia:production:ibgi:daily:2026-09-04",
  "lifecycleState": "ACTIVE",
  "retentionClasses": ["DAILY", "WEEKLY", "MONTHLY"],
  "createdAt": "2026-09-04T03:00:32.450Z",
  "expiresAt": "2027-09-04T23:59:59.000Z",
  "markedExpiredAt": null,
  "deletedAt": null,
  "protection": {
    "deletionProtected": true,
    "protectionReason": "Class MONTHLY active until 2027-09-04"
  },
  "lastEvaluatedAt": "2026-09-06T23:30:00.000Z"
}
```

#### C. Verification Record (Registro de Auditoría) — `*.verify.json`
Registra de forma histórica cada auditoría de restauración ejecutada sobre el snapshot:
```json
{
  "recordType": "himnodia-bdr-verification-record",
  "schemaVersion": "1.0.0",
  "verificationId": "ver-00000000-0000-0000-0000-000000000001",
  "backupId": "himnodia:production:ibgi:daily:2026-09-04",
  "verifiedAt": "2026-09-06T23:05:00.000Z",
  "verificationType": "QUICK_RESTORE_SQLITE",
  "environment": "github-actions-runner",
  "checks": {
    "sha256Match": true,
    "integrityCheck": "ok",
    "foreignKeyViolations": 0,
    "tablesDiscovered": 11,
    "dynamicTablesMatched": true,
    "invariantsPassed": true,
    "orphanRecordsDetected": 0
  },
  "outcome": "PASSED",
  "durationMs": 2450
}
```

#### D. Especificación de Metadatos, Campos Obligatorios e Invariantes

##### 1. Identificación del Contrato y Desambiguación de Versiones
- **`manifestType` (Raíz):** Identificador explícito del tipo de documento (`"himnodia-bdr-capture-manifest"`). Es **obligatorio** y previene colisiones con otros artefactos o registros de ciclo de vida.
- **`schemaVersion` (Raíz):** Versión del contrato de la aplicación (`"1.0.0"`). Es **obligatorio**.
- **Tratamiento de JSON Schema (`$schema` / `$id`):** En el estándar JSON Schema, `$schema` identifica el dialecto o metaschema oficial (ej. `https://json-schema.org/draft/2020-12/schema`), mientras que `$id` identifica la URI del esquema formal. Por tanto, las instancias de manifiesto **no incluyen `$schema` inventando URLs públicas inexistentes**. Cuando en HAL-BDR-01E se implemente un archivo de validación JSON Schema formal (o validador Zod), dicho archivo de definición podrá contener su `$schema` canónico estándar y su `$id`, pero las instancias en runtime se identifican exclusivamente mediante `manifestType` y `schemaVersion`.
- **`context.databaseSchema` (Metadatos de D1):** Estructura subordinada que registra el estado del motor de migraciones (`latestMigration`, `migrationCount`). Es metadato informativo complementario y **nunca** la autoridad del inventario físico para Quick Restore.

##### 2. Clasificación: Campos Obligatorios vs Metadatos Opcionales
- **Requeridos para Validez del Backup (`VALID`):**
  - `manifestType` (`"himnodia-bdr-capture-manifest"`)
  - `schemaVersion` (`"1.0.0"`)
  - `identity.backupId`, `identity.jobAttemptId`, `identity.attemptNumber`
  - `context.environment`, `context.databaseName`, `context.databaseId`, `context.tenantId`
  - `databaseSnapshot.tableInventory`, `databaseSnapshot.tableCounts`
  - `artifact.filename`, `artifact.r2Key`, `artifact.sizeBytes` ($> 0$), `artifact.sha256` ($64\text{ caracteres hex}$), `artifact.mimeType`
  - `capture.backupType`, `capture.scheduledAt`, `capture.startedAt`, `capture.completedAt`
  - `audit.createdBy`, `audit.triggerType`
- **Metadatos de Contexto Opcionales:**
  - `context.sourceCommit` (`string | null`): Commit Git originario cuando esté disponible en el runner.
  - `context.workerVersion` (`string | null`): Versión del Worker de Cloudflare. **Regla de Resiliencia:** El respaldo de D1 **nunca** fallará ni quedará en estado `INVALID` por la imposibilidad de resolver la versión del Worker.
  - `context.databaseSchema.latestMigration` (`string | null`)
  - `context.databaseSchema.migrationCount` (`number | null`)

##### 3. Invariantes Contractuales de `databaseSnapshot`
1. **`tableInventory`:** Array no vacío de cadenas de texto únicas (`Set(tableInventory).size === tableInventory.length`), ordenadas determinísticamente de forma lexicográfica, obtenidas dinámicamente durante la exportación.
2. **`tableCounts`:** Mapa `Record<string, number>` donde cada valor es un entero no negativo ($\ge 0$).
3. **Paridad Estricta de Claves:**
   $$\operatorname{sort}(\operatorname{keys}(\text{tableCounts})) \equiv \operatorname{sort}(\text{tableInventory})$$
   No se permite ninguna tabla en `tableInventory` sin su conteo correspondiente en `tableCounts`, ni conteos para tablas no inventariadas.

---

### 15.6. Modelo de Estados Desacoplado (Separated Dimensions)

Para prevenir transiciones inconsistentes (ej. mezclar el estado físico de un archivo con el estado de salud de la plataforma o su retención), se establecen cuatro dimensiones de estado totalmente ortogonales:

```text
┌─────────────────────────┬─────────────────────────┬─────────────────────────┬─────────────────────────┐
│     ARTIFACT STATE      │   VERIFICATION STATE    │     LIFECYCLE STATE     │      HEALTH STATE       │
├─────────────────────────┼─────────────────────────┼─────────────────────────┼─────────────────────────┤
│ • REQUESTED             │ • UNVERIFIED            │ • ACTIVE                │ • HEALTHY               │
│ • EXPORTING             │ • VERIFYING             │ • EXPIRED (Grace 72h)   │ • WARNING / DEGRADED    │
│ • EXPORTED              │ • VERIFIED              │ • DELETED               │ • CRITICAL              │
│ • VALIDATED             │ • VERIFICATION_FAILED   │                         │                         │
│ • UPLOADING             │                         │                         │                         │
│ • STORED                │                         │                         │                         │
│ • VALID                 │                         │                         │                         │
│ • FAILED                │                         │                         │                         │
└─────────────────────────┴─────────────────────────┴─────────────────────────┴─────────────────────────┘
```
- **Independencia Operativa:** Un snapshot puede tener `Artifact State = VALID`, `Verification State = VERIFIED`, encontrarse en `Lifecycle State = ACTIVE` y el subsistema operar en `Health State = HEALTHY`.
- Al vencer su período de retención, su Lifecycle State transiciona a `EXPIRED` sin alterar el hecho histórico de que el artefacto físico continúa siendo `VALID` y fue `VERIFIED`.

---

### 15.7. Protocolo de Idempotencia y Revalidación Estricta

Cuando un runner de GitHub Actions inicia la ejecución de un `backupId` planificado:

1. **Consulta de Existencia Previa:** Comprueba si ya existe el Capture Manifest correspondiente a ese `backupId`.
2. **Validación Exhaustiva (Anti-Falsos Positivos):**
   > [!CAUTION]
   > **PROHIBICIÓN:** Jamás se aceptará la validez de un snapshot existente basándose únicamente en el `Content-Length` o coincidencia de tamaño.

   Para aceptar un snapshot previo como válido y saltar la regeneración, se deben satisfacer **todos** los siguientes criterios:
   - El `backupId` dentro del manifest coincide exactamente.
   - El esquema del manifest es formalmente válido y parseable.
   - El objeto binario `.sql` existe en R2 en la ruta exacta registrada.
   - El tamaño `sizeBytes` del objeto en R2 coincide con el manifest.
   - El hash SHA-256 está registrado y no es nulo ni vacío.
   - El estado del artefacto registrado es `VALID`.
3. **Verificación Fuerte (Strong Revalidation):** Si el job fue lanzado por un reintento manual o existen indicios de fallo previo, el runner descarga el binario, recalcula su hash SHA-256 en memoria y valida la coincidencia criptográfica.
4. **Recuperación ante Subida Incompleta:** Si el intento previo falló en `UPLOADING`, el nuevo runner genera un nuevo `jobAttemptId`, sobrescribe limpiamente el binario temporal y publica el Capture Manifest solo tras certificar el hash.

---

### 15.8. Estrategia de Exportación (`export-runner.mjs`)
- Invocación estándar de la CLI: `npx wrangler d1 export himnodia-ibgi-production --remote --output=<tempPath>`.
- Captura de `exitCode`, `stdout`, `stderr`. Timeout de proceso de 5 minutos.
- Limpieza incondicional de temporales en bloque `finally`.

---

### 15.9. Pipeline de Validación de Artefacto (`validate-snapshot.mjs`)
Para declarar un artefacto como `VALID`:
1. `exitCode === 0` en el comando de exportación.
2. Archivo físico generado con `sizeBytes > 0`.
3. Contiene sentencias SQL estándar (`CREATE TABLE`, `INSERT INTO`) y cabeceras reconocibles de SQLite.
4. Cálculo en streaming del hash SHA-256 completado.
5. Carga binaria exitosa a R2 y confirmación de tamaño.
6. Publicación atómica del Capture Manifest.

---

### 15.10. Quick Restore Test con Descubrimiento Dinámico de Tablas

Se descarta la validación rígida de un número fijo de tablas. El procedimiento descubre dinámicamente el esquema a partir del propio Capture Manifest inmutable:

```text
[DESCARGA SQL Y MANIFEST] ──► [RE-VERIFICACIÓN SHA-256] ──► [INSTANCIA TEMP node:sqlite]
                                                                      │
                                                                      ▼
                                                      [IMPORT CON FK OFF/ON]
                                                                      │
                                                                      ▼
                                                  [PRAGMA integrity_check == 'ok']
                                                                      │
                                                                      ▼
                                                  [PRAGMA foreign_key_check == 0]
                                                                      │
                                                                      ▼
                                                  [DESCUBRIMIENTO DINÁMICO DE TABLAS]
                                                  expected: databaseSnapshot.tableInventory
                                                  restored: sqlite_master
                                                                      │
                                                                      ▼
                                                  [COMPARACIÓN DE CONTEOS POR TABLA]
                                                  restored counts vs databaseSnapshot.tableCounts
                                                                      │
                                                                      ▼
                                                  [INVARIANTES CRÍTICAS DEL ESQUEMA CANÓNICO]
                                                  • resources referencian a songs válidas
                                                  • song_contributors sin referencias huérfanas
                                                  • song_themes sin referencias huérfanas
                                                  • event_songs referencian events y songs válidos
                                                  • event_song_assignments con usuarios válidos
                                                  • Tabla users no vacía
                                                                      │
                                                                      ▼
                                                  [REGISTRO VERIFICATION RECORD]
```

- **Comparación Contra Sí Mismo:** `expectedTableInventory` se toma directamente de `databaseSnapshot.tableInventory` en el Capture Manifest. La base restaurada se compara contra el estado capturado durante esa misma exportación, garantizando compatibilidad absoluta cuando se agreguen las tablas 25, 26 o sucesivas.
- **Detección de Tablas Faltantes o Inesperadas:** El script detecta cualquier discrepancia entre las tablas registradas y las creadas en SQLite. El censo en `d1_migrations` se audita como una invariante complementaria, pero **no** como la autoridad única del inventario físico.

---

### 15.11. Full D1 Restore Test: Política de Seguridad por Lista Blanca Positiva

> [!WARNING]
> **SEGURIDAD POR LISTA BLANCA POSITIVA (POSITIVE ALLOWLIST):**
> Se descarta la seguridad basada en heurísticas negativas (ej. "el nombre no contiene la palabra production"). La protección contra escrituras o borrados accidentales en producción se implementa mediante una **Positive Allowlist estricta** que opera en modo cerrado (*Fail-Closed*).

1. **Entorno Explícito Requerido:** El runner debe tener configurada obligatoriamente la variable de entorno `TARGET_ENVIRONMENT = "disaster-recovery-test"`.
2. **Creación Efímera y Captura de ID:** El job invoca la API de D1 para crear una base temporal con nombre prefijado `himnodia-dr-test-<jobAttemptId>`. La API retorna un `temporaryDatabaseId` único asignado por Cloudflare.
3. **Bloqueo Operacional:** Toda operación posterior de importación, consulta de validación y borrado final **únicamente puede ejecutarse apuntando al `temporaryDatabaseId` capturado en memoria**.
4. **Fallo Cerrado (*Fail-Closed*):** Si el script no puede certificar criptográfica y programáticamente que el target es exactamente el `temporaryDatabaseId` efímero generado para esta ejecución, el pipeline aborta de inmediato con excepción fatal.

---

### 15.12. Protocolo de Carga Atómica a R2 (Commit de Backup)
1. Subida del binario `.sql` a `snapshots/`.
2. Verificación de transporte (`HeadObject`).
3. Subida del Capture Manifest a `manifests/`.
4. Creación/actualización del Lifecycle Record inicial (`lifecycleState = "ACTIVE"`).

---

### 15.13. Registro Canónico y Descubrimiento (Registry)
- **Autoridad Primaria:** Listado de objetos bajo `manifests/` en R2 (`s3:ListObjectsV2`).
- **Resiliencia ante Desastre Total:** Si D1 es destruida por completo, el bucket de R2 contiene la totalidad de los datos y metadatos necesarios para reconstruir el catálogo y restaurar la base sin consultar D1.

---

### 15.14. Evaluador de Retención y Regla sobre Cloudflare R2
- **Ejecución:** Semanal (domingos a las 23:30 UTC).
- **Lógica GFS en UTC:** Evalúa expiración de clases (`DAILY`: 7d, `WEEKLY`: 28d, `MONTHLY`: 365d).
- **Reclasificación Lógica:** Actualiza las `retentionClasses` en el Lifecycle Record sin duplicar archivos binarios.
- **Regla Inviolable:** **Las Lifecycle Rules de Cloudflare R2 NUNCA decidirán el borrado de backups.** La autoridad de retención reside exclusivamente en el Evaluador de Retención.
- **Transición:** Al expirar todas las clases, el Lifecycle Record transiciona a `lifecycleState = "EXPIRED"` y estampa `markedExpiredAt = now()`.

---

### 15.15. Salvaguardas de Poda y Manejo de Huérfanos

#### A. Salvaguardas Pre-Borrado Físico
Antes de ejecutar la eliminación física de un objeto:
1. Verifica que existe al menos otro backup con `Verification State = VERIFIED`.
2. Inmunidad absoluta del último `VERIFIED`, del único `MONTHLY` de un mes activo y de los `PRE_CHANGE` vigentes.
3. Requiere que el candidato haya permanecido $\ge 72\text{ horas}$ en estado `EXPIRED` (Período de Gracia).
4. Revalidación en caliente de políticas inmediatamente antes de invocar `DeleteObject`.

#### B. Protocolo de Cuarentena Lógica de Huérfanos (`UNINDEXED_ORPHAN`)
Si el Evaluador de Retención detecta un archivo `.sql` en storage que carece de Capture Manifest asociado:
- **No se mueve físicamente el archivo SQL:** Mover objetos en storage introduce mutaciones innecesarias antes del diagnóstico. El snapshot SQL **permanece intacto en su `objectKey` original**.
- **Registro de Cuarentena Lógica:** Se crea un documento independiente:
  `orphans/<orphanId>.json`
  con los campos:
  ```json
  {
    "orphanId": "orph-990e8400-e29b-41d4-a716-446655440099",
    "objectKey": "v1/environments/production/databases/himnodia-ibgi/snapshots/2026/09/himnodia-production-daily-2026-09-04T03-00-00Z.sql",
    "firstSeenAt": "2026-09-04T03:45:00.000Z",
    "lastSeenAt": "2026-09-04T03:45:00.000Z",
    "sizeBytes": 1120870,
    "sha256": null,
    "candidateBackupId": "himnodia:production:ibgi:daily:2026-09-04",
    "reason": "SNAPSHOT_WITHOUT_MANIFEST",
    "status": "DETECTED"
  }
  ```
- **Máquina de Estados del Huérfano:** `DETECTED` $\rightarrow$ `INVESTIGATING` $\rightarrow$ `RECONCILED` (o `AUTHORIZED_FOR_EXPIRATION`).
- **Ventana de Reconciliación:** Durante la ventana de 7 días se comprueba si corresponde a un job en curso o fallido a mitad de subida, se busca el manifest pendiente y se intenta reconciliar.
- **Poda Segura:** Solo si un operador autorizado emite una decisión formal y el huérfano pasa a `AUTHORIZED_FOR_EXPIRATION`, podrá transicionar a `EXPIRED`, cumplir las 72h de gracia y ser eliminado. **Jamás se ejecutan borrados por comodín (*).**

---

### 15.16. Modelo de Salud Operacional (Health Status)
Registrado en `health/latest-status.json`:
- `HEALTHY`: Último backup válido $< 26\text{ h}$ Y última verificación exitosa $\le 7\text{ días}$.
- `WARNING / DEGRADED`: Antigüedad entre 26 y 48 h, o verificación entre 7 y 10 días.
- `CRITICAL`: Antigüedad $> 48\text{ h}$, fallo en restore o fallos consecutivos $> 1$.

---

### 15.17. Observabilidad y Logs Estructurados
Logs estructurados a `stdout` en formato JSON sin incluir tokens, credenciales, URLs firmadas ni datos personales.

---

### 15.18. Estrategia de Alertas
- `INFO`: Resumen semanal de retención y estado operacional.
- `WARNING`: Tarea diaria demorada ($> 26\text{ h}$), primer reintento recuperado.
- `CRITICAL`: Fallo persistente de exportación, mismatch SHA-256, fallo en Quick Restore o detección de estado `CRITICAL`. Notificación inmediata por correo.

---

### 15.19. Matriz de Secretos y Permisos IAM
- `CF_ACCOUNT_ID`: ID de cuenta de Cloudflare.
- `CF_DATABASE_ID`: ID de producción (`89c13625-8de3-4c58-8d0b-cb59e4fceb1d`).
- `CF_D1_BACKUP_TOKEN`: Permiso estricto de mínimo privilegio `D1:Read` sobre la base de producción.
- `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`: Claves S3 limitadas al bucket `himnodia-backups` y prefijo `v1/environments/production/`.

---

### 15.20. Workflow de GitHub Actions (`backup-d1.yml`)
- Trigger programado: cron `0 3 * * *`.
- Trigger manual: `workflow_dispatch` (`backup_type`, `reason`, `run_restore_test`).
- Concurrencia: `group: bdr-production-backup, cancel-in-progress: false`.
- Timeout: 15 minutos en runner `ubuntu-latest`.

---

### 15.21. Protocolo Pre-Change
Invocado vía `workflow_dispatch: backup_type = PRE_CHANGE`. Genera `backupId` determinista con timestamp en segundos, exige validación estricta (`VALID`) y *Quick Restore Test* obligatorio si la operación es calificada como `HIGH RISK` antes de autorizar el cambio (**Regla NO-GO**).

---

### 15.22. Protocolo Manual Emergency
Invocado vía `workflow_dispatch: backup_type = MANUAL_EMERGENCY`. Genera un snapshot ad-hoc con retención mínima protegida de 60 días.

---

### 15.23. Plan de Pruebas con Inyección de Fallos (10 Escenarios)
Pruebas controladas en staging: fallo de token D1, SQL vacío, alteración de hash SHA-256, corte de red en upload, subida sin manifest, fallo forzado de clave foránea en restore, cancelación abrupta de runner, veto de borrado sobre backup verificado, omisión de secrets y reintento idempotente con manifest preexistente.

---

### 15.24. Ventana de Observación en Sombra y Activación de Borrado Físico

> [!IMPORTANT]
> **VENTANA DE OBSERVACIÓN EN PRODUCCIÓN (SHADOW OBSERVATION WINDOW):**
> Se establece una ventana inicial recomendada de **14 a 30 días** en modo sombra (`DRY_RUN_RETENTION = true`).
> **La activación del borrado físico NO ocurrirá automáticamente al cumplirse el plazo.**

Para autorizar la activación del borrado físico definitivo, se requerirá certificar formalmente:
1. Salud estable ininterrumpida (`HEALTHY`) durante la ventana de observación.
2. Verificación de Quick Restore periódica y vigente.
3. Suite de inyección de fallos superada al 100%.
4. Reportes de auditoría de retención revisados con **cero candidatos a borrado no explicados**.
5. Autorización explícita del propietario designado del sistema o del operador autorizado (*explicit authorization by the designated system owner or authorized operator*).
6. Una fase de activación formal independiente.

---

### 15.25. Plan de Rollback del Sistema BDR
Desactivación instantánea del workflow comentando `schedule` en GitHub Actions. Preservación absoluta e inmutable de todos los snapshots previos en R2 y retorno al procedimiento manual verificado en HAL-BDR-01A.

---

### 15.26. Compatibilidad Futura Multitenant (SaaS Ready)
Prefijo de almacenamiento particionado por base de datos (`databases/<database-identifier>/`) y campo `tenantId` en los manifests. Compatible de forma nativa tanto con el Modelo A (D1 compartida) como con el Modelo B (base D1 por iglesia).

---

### 15.27. Secuencia de Implementación por Pull Requests (PRs)
- **PR-1:** Pure Core & Contracts (`backupId`, SHA-256, parsers, esquemas de manifest/lifecycle/verification, tests unitarios).
- **PR-2:** Local Validation & Quick Restore Engine (`node:sqlite` con descubrimiento dinámico de tablas).
- **PR-3:** Storage Adapter (Cliente R2 desacoplado para carga y comprobación de integridad).
- **PR-4:** Workflow Declarativo & Runner Orchestrator (Modo dry-run / staging).
- **PR-5:** Retention Evaluator Engine (GFS, Lifecycle Records y 72h de gracia).
- **PR-6:** Failure Injection Suite & Staging Verification.
- **PR-7:** Production Shadow Activation (Schedule diario activo con `DRY_RUN_RETENTION = true`).

---

### 15.28. Checklist Obligatorio de Aprobación (GO / NO-GO)
- [ ] Tests unitarios aprobados al 100%.
- [ ] Bucket R2 privado y credenciales IAM de mínimo privilegio configuradas en GitHub Secrets.
- [ ] Token de Cloudflare verificado exclusivamente con permisos `D1:Read`.
- [ ] Prueba manual en staging exitosa de extremo a extremo.
- [ ] Quick Restore completado con `integrity_check = ok`, 0 violaciones FK y descubrimiento dinámico validado.
- [ ] Suite de inyección de fallos superada (10/10 escenarios).
- [ ] Alertas por correo probadas ante fallos simulados.
- [ ] Poda física configurada estrictamente en modo sombra (`DRY_RUN_RETENTION = true`).
- [ ] Procedimiento de fallback manual documentado y accesible.
- [ ] Autorización explícita del propietario designado del sistema o del operador autorizado (*explicit authorization by the designated system owner or authorized operator*).

---

## 16. Definición de la Siguiente Fase: HAL-BDR-01E

La siguiente fase se define formalmente como:

### HAL-BDR-01E: PURE CORE IMPLEMENTATION & LOCAL CONTRACT TESTS

> [!NOTE]
> **ALCANCE TÉCNICO ESTRICTO DE HAL-BDR-01E:**
> Esta fase constituirá una **implementación de código local exclusivamente en Node.js/TypeScript**, pero con **CERO interacción externa**:
> - **NO** se interactuará con Cloudflare D1 en producción.
> - **NO** se creará el bucket de Cloudflare R2 en producción.
> - **NO** se activará ningún workflow programado en GitHub Actions.
> - **NO** se registrarán secretos reales de producción.
> - **NO** se realizará deploy ni migraciones.

Su objetivo exclusivo será implementar los contratos y funciones puras del **PR-1**:
1. Generación determinista de `backupId`, `jobAttemptId` y nombres de archivo canónicos.
2. Contratos y tipados Zod/TypeScript para `tableInventory` y `tableCounts` en Capture Manifest.
3. Validadores de esquema para Capture Manifest, Lifecycle Record, Verification Record y Orphan Quarantine Record.
4. Definición de la suite de invariantes críticas del esquema canónico (`song_contributors`, `song_themes`, `resources`, `event_songs`, `event_song_assignments`).
5. Funciones utilitarias para cálculo en streaming de hash SHA-256 sobre archivos SQL.
6. Lógica pura del Evaluador de Retención GFS (clasificación, promociones y cálculo de `expiresAt` en UTC) con soporte para reconstrucción segura y conservadora de estado de ciclo de vida (*safe conservative lifecycle reconstruction*).
7. Suite exhaustiva de tests unitarios locales automatizados para certificar al 100% el comportamiento de estos contratos antes de conectar cualquier servicio externo, incluyendo específicamente:
   - Validación de `manifestType` exacto (`"himnodia-bdr-capture-manifest"`).
   - Validación de `schemaVersion` soportado (`"1.0.0"`).
   - Rechazo estricto ante `manifestType` desconocido, ausente o no coincidente.
   - Rechazo estricto ante `schemaVersion` no soportado.
   - Separación semántica estricta entre el contrato del manifest y los metadatos de `context.databaseSchema`.
   - Ausencia total de dependencia de una URL `$schema` ficticia en las instancias del Capture Manifest.
   - Validación de `tableInventory` como inventario completo descubierto dinámicamente en runtime (no hardcodeado).
   - Validación de unicidad y ordenamiento lexicográfico determinista de `tableInventory`.
   - Validación de que todos los valores en `tableCounts` son enteros $\ge 0$.
   - Verificación de paridad estricta de claves: $\operatorname{sort}(\operatorname{keys}(\text{tableCounts})) \equiv \operatorname{sort}(\text{tableInventory})$.
   - Comportamiento resiliente ante campos opcionales nulos o presentes (`workerVersion`, `sourceCommit`).
   - Rechazo estricto de manifests malformados (mismatch de claves de inventario, conteos negativos, tablas duplicadas o campos requeridos omitidos).

---

## 17. Estado de Implementación: De Sintético a Producción Manual (HAL-BDR-01I)

### 17.1. Validación Sintética en GitHub Actions (Hito Completado)
- **Workflow Sintético:** `.github/workflows/bdr-dry-run.yml`
- **Evidencia en Runner Ubuntu Alojado por GitHub:**
  - Run #1: FAILED previo a pipeline (pin de `actions/setup-node` inválido).
  - Run #2: FAILED previo a pipeline (`package-lock.json` omitido en repo pnpm histórico).
  - Run #3: **SUCCESS** (commit `44fa1723e06344a83b195ecfe9ef859ff87cbb12`).
- **Resultados Run #3:**
  - Source: `SYNTHETIC FIXTURE` (`scripts/fixtures/bdr/himnodia-valid.sql`)
  - Environment: `synthetic`
  - Cloud access: `NONE`
  - Capture: `PASSED`
  - Quick Restore: `VERIFIED`
  - Checks: `9/9 PASSED` (100% de verificaciones estructurales y de dominio exitosas).

### 17.2. Diseño de Captura Manual de Producción (HAL-BDR-01I.3A.1)
- **Workflow:** `.github/workflows/bdr-production-manual.yml`
- **Orquestador:** `scripts/bdr-production-capture.mjs`
- **Triggers:** Exclusivamente `workflow_dispatch` (ejecución manual controlada). **Cero programación automática (sin schedule).**
- **Permisos de GitHub:** Estrictamente `contents: read`.
- **Aislamiento de Concurrencia:** Grupo `himnodia-bdr-production` con `cancel-in-progress: false` para impedir colisiones o ejecuciones paralelas.
- **Límite de Tiempo:** `timeout-minutes: 15`.
- **Estrategia de Secretos:** Utiliza **GitHub Repository Secrets** (`CLOUDFLARE_D1_TOKEN`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`) y Repository Variables (`CLOUDFLARE_ACCOUNT_ID`). La documentación oficial de GitHub estipula que en repositorios privados, *Environment Secrets* requieren planes de pago (GitHub Pro, Team o Enterprise); por tanto, no se asume compatibilidad de entornos en GitHub Free y se elimina el requisito `environment: bdr-production` del workflow base.
- **Future Hardening:** Si la organización cuenta con GitHub Pro/Team/Enterprise, los secretos podrán aislarse en un GitHub Environment con reglas de protección adicionales (revisores obligatorios).

### 17.3. Riesgo Operativo de Disponibilidad en D1 Remote Export
- **Riesgo:** La documentación oficial de Cloudflare D1 advierte que durante un comando `wrangler d1 export --remote`, la base de datos de producción puede pausar o serializar transacciones concurrentes para garantizar un snapshot consistente, provocando demoras o timeouts en consultas de usuarios.
- **Mitigación Normativa:**
  - El primer respaldo en producción se ejecutará exclusivamente de forma manual y en una **ventana de baja actividad**.
  - Se registrará la duración exacta de la exportación.
  - Si el impacto empírico en producción resulta disruptivo, se detendrá la automatización programada y se reevaluará la estrategia de exportación.
  - Distinción crítica: `D1 READ/EXPORT != D1 WRITE`. Aunque la operación de exportación no muta datos, impone contención transaccional temporal sobre el motor D1.

### 17.4. Modelo de Doble Credencial y Prevención Atómica de Sobrescritura
El pipeline no comparte secretos entre pasos:
1. **Credencial de Captura (`CLOUDFLARE_D1_TOKEN`):**
   - Ámbito: Exclusivamente el paso `Export Production D1 Database`.
   - Permiso mínimo: `D1 Read` a nivel de cuenta (Cloudflare no soporta permisos a nivel de base individual en API tokens).
   - Prohibido: `D1 Edit`, `Workers Edit`, `R2 Edit`, `Account Admin`, `Global API Key`.
2. **Credenciales de Almacenamiento R2 (`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`):**
   - Ámbito: Exclusivamente el paso `Verify Snapshot and Publish to R2`.
   - Protocolo: API S3-compatible autenticada mediante AWS SigV4 pura en Node.js (`lib/bdr/r2-s3-client.ts`).
   - Permiso: `Object Read & Write` restringido **únicamente al bucket `himnodia-bdr-backups`**.
   - Prohibido: Permisos administrativos, acceso a todos los buckets o al bucket de archivos de la aplicación (`himnodia-ibgi-files`).
   - Invariante: Ningún step de CI recibe simultáneamente el token de D1 y las credenciales de R2.
3. **Prevención Atómica de Sobrescritura (`If-None-Match: *`):**
   - Cada operación `PutObject` hacia R2 envía obligatoriamente la cabecera `If-None-Match: *`, firmada canónicamente mediante AWS SigV4.
   - Si la clave ya existe en el bucket, Cloudflare R2 rechaza atómicamente la solicitud en el servidor devolviendo `HTTP 412 Precondition Failed` (o 409 Conflict).
   - El cliente S3 captura dicho estado y aborta con un mensaje seguro: `Refusing to overwrite existing immutable backup object`. Se mantiene adicionalmente un `headObject` preventivo como diagnóstico previo, eliminando ventanas de condición de carrera (TOCTOU).

### 17.5. Política Estricta Append-Only (Cero Borrado)
- El cliente R2 y los scripts BDR tienen **cero métodos de borrado**.
- No existe en el código ninguna llamada a `DeleteObject`, `deleteObject`, `delete_objects`, `wrangler r2 object delete` ni `r2 delete`.
- En esta fase, todos los respaldos se acumulan de forma inmutable; la retención y poda física quedan explícitamente diferidas.
- La suite de tests incluye pruebas negativas que auditan y garantizan la ausencia de operaciones de borrado.

### 17.6. Máquina de Estados de Publicación y Modelado de Fallos Parciales

#### 17.6.1. Secuencia Final de Publicación
La publicación hacia Cloudflare R2 sigue un orden determinista y transiciona mediante una máquina de estados estricta:

```text
LOCAL QUICK RESTORE VERIFIED (9/9 checks PASSED)
          ↓
PUT SQL (If-None-Match: *)
          ↓
HEAD SQL (size verification)
          ↓
GET SQL + SHA-256 MATCH (streaming validation)
          ↓
PUT Verification Record (If-None-Match: *)
          ↓
HEAD Verification Record (size verification)
          ↓
GET Verification Record + HASH/BYTE MATCH
          ↓
PUT Capture Manifest (If-None-Match: *)
          ↓
HEAD Capture Manifest (size verification)
          ↓
GET Capture Manifest + HASH/BYTE MATCH
          ↓
REMOTE_COMPLETE
```

#### 17.6.2. Definición Formal de `REMOTE_COMPLETE`
Un respaldo alcanza formalmente el estado **`REMOTE_COMPLETE`** si y sólo si:

1. **SQL Snapshot (`*.sql`):**
   - Existe en R2 en la clave canónica esperada.
   - `remote size` coincide exactamente con `manifest.artifact.sizeBytes`.
   - `remote SHA-256` (obtenido mediante GET streaming remoto) coincide exactamente con `manifest.artifact.sha256`.

2. **Verification Record (`*.verify.json`):**
   - Existe en R2 en la clave canónica esperada.
   - `remote size` y contenido / SHA-256 coinciden exactamente con el registro serializado.
   - Estado registrado es `VERIFIED` con los 9/9 checks aprobados.

3. **Capture Manifest (`*.manifest.json`):**
   - Existe en R2 en la clave canónica esperada.
   - `remote size` y contenido / SHA-256 coinciden exactamente con el manifest serializado.

4. **Consistencia Relacional de Contratos:**
   - El Manifest referencia el `backupId` correcto e idéntico al de Verification Record.
   - El Manifest referencia el hash SHA-256 exacto del artefacto binario (`manifest.artifact.sha256`).
   - El Manifest referencia el tamaño exacto del artefacto binario (`manifest.artifact.sizeBytes`).
   - La relación de verificación queda unívocamente vinculada (`verification.backupId === manifest.identity.backupId`).

Solo cuando se han certificado todas las condiciones anteriores de extremo a extremo, el orquestador declara:
$$\text{REMOTE\_COMPLETE} = \text{true}$$

#### 17.6.3. Semántica de Commit Marker y Fallos Parciales
El `Capture Manifest` continúa siendo el **commit marker lógico**.
- **Modelado de Fallos Parciales (Orphan Candidates):**
  - Si el fallo ocurre antes de iniciar la subida (en export D1 o Quick Restore local): **artefactos remotos = 0**.
  - Si el SQL se sube (`SQL_PUBLISHED`), pero falla la subida o verificación de la Verification Record: el snapshot SQL queda en R2 como un **candidato huérfano** (*orphan candidate*).
  - Si el SQL y la verificación se suben (`VERIFICATION_PUBLISHED`), pero falla la subida del manifest: ambos objetos quedan como **candidatos huérfanos**.
  - **Invariante:** Los objetos sin manifest **NO** constituyen un respaldo válido y no pueden ser usados para recuperación automatizada.
  - **Tratamiento de Huérfanos:** No se ejecuta borrado automático de candidatos huérfanos. Se preservan para auditoría y reconciliación administrativa futura.

- **Comportamiento si PUT Manifest tiene éxito pero su GET/hash posterior falla:**
  - **NO declarar `REMOTE_COMPLETE`.**
  - El estado del respaldo se clasifica como **`UNKNOWN / WARNING / NEEDS_RECONCILIATION`**.
  - **Justificación:** Puede existir un Manifest remoto en R2 cuya integridad de transporte o persistencia no fue demostrada fehacientemente tras la carga.
  - **Cero Borrado Automático:** No se borra ningún objeto en R2. Se emite alarma operativa y se requiere inspección administrativa.

### 17.7. Clasificación del Tipo de Respaldo (`backupType: 'DAILY'`)
- El primer workflow manual genera un respaldo de tipo **`DAILY`** (según el contrato en `lib/bdr/constants.ts`).
- **Justificación:** Se trata de un respaldo operativo rutinario que representa el estado del día. No es una contingencia ante corrupción de datos activa (`MANUAL_EMERGENCY`) ni una barrera previa a una migración DDL destructiva (`PRE_CHANGE`).
- El carácter manual y su trazabilidad quedan registrados de forma canónica e inmutable en los metadatos de auditoría:
  - `audit.createdBy: 'github-actions:bdr-production-manual'`
  - `audit.triggerType: 'workflow_dispatch'`

### 17.8. Estado del RTO
- El objetivo de **RTO $\le 4\text{ horas}$** continúa siendo un **target operacional de diseño**.
- Aún no ha sido demostrado empíricamente mediante un *Full D1 Restore Test* completo en motor D1 real. Dicha validación permanece programada para fases posteriores.
