# Himnodia IBGI

Plataforma web *edge-native* y *mobile-first* para la gestión del repertorio congregacional, himnología, planificación de cultos, designaciones musicales, asistencia del equipo y estadísticas del ministerio de música de la **Iglesia Bautista Gracia Independiente (IBGI)**.

Construida sobre una base de código reutilizable con proyección evolutiva hacia **Himnodia SaaS** (con IBGI como primera iglesia en producción en `https://ibgi.himnodia.cl`).

---

## Funcionalidades principales

- **Catálogo himnológico**: búsqueda instantánea en español (insensible a tildes y mayúsculas), orden alfabético por defecto, letras estructuradas, tonalidades, compases verificados, referencias bíblicas, reseñas históricas y fuentes documentales públicas.
- **Gestión editorial con ciclo de vida completo**: borradores, repertorio activo publicado, archivo histórico reversible y papelera (*soft delete*).
- **Recursos musicales duales**: partituras y audios privados alojados en **Cloudflare R2** (con soporte `Range`/`ETag`), además de integración con **Google Drive** (visor embebido) y referencias en **YouTube**.
- **Planificación de cultos y ensayos**: calendario ministerial, programa ordenable por secciones, hasta 5 presets globales de estructura, designaciones de equipo base y por alabanza (hasta 4 voces e instrumentos), distribución visual en escenario y exportación descargable.
- **Confirmación de asistencia y cierre de repertorio**: registro independiente de asistencia del equipo musical y confirmación de alabanzas interpretadas u omitidas, con protección anti-sobrescritura (*control de concurrencia optimista*).
- **Estadísticas y trazabilidad**: indicadores basados exclusivamente en actividades cerradas y resultados confirmados (cobertura de catálogo, rotación, actividades finalizadas y pendientes en dos columnas, y participación del equipo).
- **Administración y auditoría**: gestión de integrantes y roles, invitaciones, recuperación de contraseñas, registro inmutable de auditoría (`audit_log`) y panel de retención de archivos de 30 días en solo lectura (`/admin/limpiezas`).

---

## Arquitectura e infraestructura

```mermaid
flowchart LR
    U["Navegador / Movil"] -->|HTTPS| W["Cloudflare Worker (himnodia-ibgi)\nNext.js 16 + React 19 + Vinext/Vite 8"]
    W -->|"Cookies / JWT"| S["Supabase Auth"]
    W -->|"Binding env.DB"| D1["Cloudflare D1 (SQLite + Drizzle ORM)"]
    W -->|"Binding env.FILES"| R2["Cloudflare R2 (PDF, Audio, Avatares)"]
    W -->|"Binding env.MUTATION_RATE_LIMITER"| RL["Cloudflare Rate Limiting"]
    U -.->|"Visor / Enlaces"| EXT["Google Drive + YouTube"]
```

### Stack tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Interfaz y Framework** | Next.js 16 (App Router), React 19, TypeScript 5.9, CSS Modules, Tailwind CSS v4, Lucide React |
| **Compilador y Runtime Edge** | Vinext + Vite 8 + `@cloudflare/vite-plugin` sobre **Cloudflare Workers** (`nodejs_compat`) |
| **Base de datos y ORM** | **Cloudflare D1** (SQLite gestionado, 22 tablas, migraciones `0000`–`0022`) + **Drizzle ORM** |
| **Almacenamiento binario** | **Cloudflare R2** (`env.FILES`) para partituras, audios y avatares WebP |
| **Autenticación** | **Supabase Auth** (`@supabase/ssr`); Himnodia nunca almacena contraseñas |
| **Calidad y CI/CD** | `pnpm@11.19.0`, Node.js `>=22.15.0`, ESLint 9, Node Test Runner, GitHub Actions (`quality.yml` y workflows BDR) |

---

## Estructura del repositorio

```text
├── app/                # Páginas (App Router), componentes UI, rutas Auth y endpoints API
├── db/                 # Conexión D1 (index.ts), esquema Drizzle (schema.ts) e inicialización local
├── drizzle/            # Migraciones SQL secuenciales (0000 a 0022) y metadatos
├── lib/                # Lógica de dominio, concurrencia, validaciones, estadísticas y exportación
├── public/             # Identidad gráfica y activos estáticos (/brand/)
├── scripts/            # Suite de pruebas automatizadas, guardias de esquema y utilidades BDR
├── docs/               # Documentación técnica, seguridad, base de datos y despliegue
├── proxy.ts            # Middleware Edge (refresco de sesión Supabase y cabeceras de seguridad)
├── vite.config.ts      # Configuración de Vite + Vinext + Cloudflare plugin
└── wrangler.jsonc      # Configuración del Worker y bindings D1, R2 y Rate Limiter
```

---

## Variables de entorno y bindings

Copiar `.env.example` a `.env.local` para desarrollo local (nunca versionar archivos `.env*`):

| Variable | Descripción |
| :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Origen canónico de la aplicación (`http://localhost:3000` en local o `https://ibgi.himnodia.cl` en producción). |
| `NEXT_PUBLIC_SUPABASE_URL` | URL HTTPS del proyecto de Supabase Auth. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave pública cliente/SSR de Supabase (nunca usar `service_role`). |
| `ALLOW_RUNTIME_DATA_MAINTENANCE` | Opcional (`false` por defecto). Solo para ventanas controladas de mantenimiento con respaldo previo. |

Los recursos de Cloudflare (`DB`, `FILES` y `MUTATION_RATE_LIMITER`) se configuran exclusivamente en [`wrangler.jsonc`](wrangler.jsonc).

---

## Desarrollo local

Requisitos: **Node.js `>=22.15.0`** y **pnpm `11.19.0`**.

```bash
# 1. Instalar dependencias de forma reproducible
pnpm install --frozen-lockfile

# 2. Aplicar migraciones a la base de datos SQLite local (Miniflare / D1)
npx wrangler d1 migrations apply himnodia-ibgi-production --local

# 3. Iniciar servidor de desarrollo
pnpm dev
```

### Verificación de calidad

```bash
# Ejecuta lint + pruebas unitarias + remediación + integración D1/R2 + typecheck + build
pnpm run check
```

Otros comandos útiles:
- `pnpm run lint` — Análisis estático con ESLint (`app`, `lib`, `db`).
- `pnpm run typecheck` — Validación estricta de TypeScript (`tsc --noEmit`).
- `pnpm test` — Suite principal de pruebas automatizadas.
- `pnpm run build` — Compilación de producción con `vinext build`.

---

## Seguridad y control de acceso (RBAC)

- **Validación siempre en servidor**: `getAccessContext()` (`app/permissions.ts`) cruza la sesión de Supabase Auth con la tabla `users` en D1 en cada petición, permitiendo revocación inmediata de permisos o suspensión en todos los dispositivos activos.
- **Roles implementados**: público/anónimo, `viewer` (lector), `musician` (equipo de alabanza), `coordinator` (coordinación editorial y planificación) y `admin` (administración y auditoría).
- **Política editorial**: las fuentes bibliográficas de los himnos son públicas; las notas internas de fuentes y las notas de dirección (`directorNotes`) se omiten completamente del payload JSON para usuarios sin permisos de edición.
- **Defensas activas**: cabeceras de seguridad en `proxy.ts` (CSP `frame-ancestors 'none'`, HSTS, `nosniff`, `Permissions-Policy`), validación CSRF (`sameOrigin`) en mutaciones, protección contra *open-redirect* (`safeReturnPath`), validación de firmas binarias (*magic bytes*) en subidas a R2 y *rate limiting* por usuario autenticado (`20 req / 60s`).
- **Conservación y respaldos (BDR)**: retención mínima de 30 días sin borrado físico automático en R2 y flujo de respaldo verificable en GitHub Actions con *Quick Restore* en SQLite aislado y verificación SHA-256.

---

## Documentación técnica

- [Arquitectura del sistema](docs/ARCHITECTURE.md)
- [Modelo de datos y migraciones](docs/DATABASE.md)
- [Seguridad y control de acceso](docs/SECURITY.md)
- [Sistema de diseño](docs/DESIGN_SYSTEM.md)
- [Procedimiento de despliegue y respaldo](docs/PROCEDIMIENTO_DESPLIEGUE.md)
- [Estado del proyecto](docs/PROJECT_STATE.md)
