# Himnodia IBGI — Registro de cambios

## 2026-08-22

### Documentación técnica (Auditoría de código)

- Se completó la auditoría técnica exhaustiva del repositorio contrastando el código fuente real contra la documentación del proyecto.
- Se actualizó `docs/PROJECT_STATE.md` reflejando el stack real (Next.js 16 + React 19 + Vinext/Vite + Cloudflare Workers + D1 + R2 + Supabase Auth), inventario de rutas de interfaz y endpoints de backend.
- Se actualizó `docs/ARCHITECTURE.md` con el diagrama de capas, arquitectura dual de almacenamiento multimedia (R2 + Google Drive) y sincronización de sesiones en servidor.
- Se actualizó `docs/DATABASE.md` detallando formalmente las 9 tablas comprobadas (`users`, `songs`, `contributors`, `song_contributors`, `themes`, `song_themes`, `resources`, `audit_log`, `app_meta`), tipos SQLite, índices, claves foráneas y políticas de borrado lógico (*soft delete*).
- Se actualizó `docs/SECURITY.md` con la matriz RBAC real (`admin`, `coordinator`, `musician`, anónimo), filtrado de datos en el servidor, proxy seguro de R2 y flujo de autenticación con Supabase Auth.

Archivos:
- `docs/PROJECT_STATE.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE.md`
- `docs/SECURITY.md`
- `docs/CHANGELOG.md`

### Catálogo

- El catálogo fue configurado para ordenarse alfabéticamente por defecto.
- Se ajustó la consulta de canciones.
- Se ajustó el comportamiento del cliente del catálogo.
- Se añadió ordenamiento sensible al idioma español.

Archivos:
- `app/library-client.tsx`
- `lib/catalog.ts`

Commit:
`Ordena catalogo alfabeticamente por defecto`

### Git y entorno local

- Instalación y configuración de Git en Windows.
- El repositorio local fue reconocido correctamente por Git.
- Se autorizó el directorio local como repositorio seguro.
- Se comprobó la conexión con GitHub.
- La rama principal es `main`.
- El remoto principal de GitHub se llama `github`.