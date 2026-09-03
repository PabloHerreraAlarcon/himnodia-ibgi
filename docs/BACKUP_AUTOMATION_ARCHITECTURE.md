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

La siguiente fase se define formalmente como:

### HAL-BDR-01D: IMPLEMENTATION PLAN FOR BACKUP AUTOMATION

> [!IMPORTANT]
> **HAL-BDR-01D ES EXCLUSIVAMENTE UN PLAN DE IMPLEMENTACIÓN TÉCNICO (NO IMPLEMENTACIÓN REAL).**  
> La implementación efectiva en código e infraestructura se llevará a cabo en una fase posterior una vez aprobado el plan.

Su alcance técnico consistirá en detallar:
1. **Especificación del Workflow:** Estructura declarativa completa de `.github/workflows/backup-d1.yml` (triggers, steps, runner setup).
2. **Diseño de Scripts Ejecutores:** Especificación del script de Node.js que orquestará la exportación, validación física, hashing SHA-256, generación de manifest, subida a R2 y *Quick Restore Test*.
3. **Identidades e Idempotencia:** Implementación de `backupId` determinista y `jobAttemptId` en los manifests.
4. **Layout de Storage en R2:** Estructura de prefijos en bucket (`backups/daily/`, `backups/weekly/`, `manifests/`).
5. **Matriz de Secretos y Permisos IAM:** Configuración mínima requerida en GitHub Secrets (`CF_ACCOUNT_ID`, `CF_DATABASE_ID`, `CF_D1_BACKUP_TOKEN`, credenciales R2).
6. **Diseño de Restore Tests:** Implementación del *Quick Restore Test* y criterios de activación del *Full D1 Restore Test*.
7. **Estrategia de Rollback y Plan de Pruebas Pre-Producción:** Protocolo para probar el pipeline en un entorno de staging antes de habilitar el cron sobre la base de producción.
