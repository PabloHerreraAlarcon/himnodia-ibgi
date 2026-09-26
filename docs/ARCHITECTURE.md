# Himnodia IBGI — Arquitectura

Última revisión documental: 2026-09-08. Ver [auditoría y límites de verificación](AUDITORIA_TECNICA_2026-09-08.md).

## Principio

### Retención de archivos retirados — local, 2026-09-12

Los servicios de edición/eliminación de canciones no reciben capacidad de borrado R2. queueFileRetention persiste intención; finalizeEmptyCleanupJob solo retira manifiestos vacíos. Los no vacíos quedan pendientes, incluidos archivos sin referencias detectadas. deleteSongRecoverably conserva la transacción relacional y devuelve pending si quedan archivos retenidos. No hay scheduler ni interruptor que reactive eliminación física. Formatos de app_meta y permisos de descarga no cambian; el borrado de avatares continúa en su flujo independiente. Esta política impide la carrera lectura→borrado de los servicios retirados, con coste de almacenamiento y eliminación coordinada futura explícitamente pendiente. No publicado.

Este documento describe la arquitectura técnica real de la aplicación, comprobada directamente en el código fuente del repositorio.

### Transporte de estadísticas de Alabanzas — remediación local

`lib/song-usage-transport.ts` normaliza exclusivamente el envío servidor→cliente: catálogo y apariciones referencian por ID una lista única de metadatos de actividades. `packSongUsage` rechaza metadatos contradictorios para un mismo evento; `unpackSongUsage` reconstruye sin descartar apariciones, estados ni orden. El explorador memoriza la reconstrucción por payload y conserva los filtros y cálculos existentes. No altera consultas D1, permisos, tablas ni datos. El historial completo continúa cargándose; no es paginación ni caché compartida. Cambio local sin publicar.

---

## Stack tecnológico del sistema

```
┌─────────────────────────────────────────────────────────────┐
│                       Frontend / UI                         │
│   Next.js 16 (App Router) + React 19 + TypeScript 5.9       │
│   Estilos CSS modulares + Lucide React                      │
└──────────────────────────────┬──────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                    Runtime & Bundler                        │
│   Vinext (v1.0.0-beta.8) + Vite 8                           │
│   Cloudflare Workers Environment                            │
└──────────────┬──────────────────────────────┬───────────────┘
               │                              │
┌──────────────▼──────────────┐┌──────────────▼──────────────┐
│      Datos y Almacenamiento ││        Autenticación        │
│   Cloudflare D1 (env.DB)    ││   Supabase Auth             │
│   Drizzle ORM (SQLite)      ││   (@supabase/ssr + cookies) │
│   Cloudflare R2 (env.FILES) ││   Sesiones en middleware    │
└─────────────────────────────┘└─────────────────────────────┘
```

---

## Estructura de carpetas

- `app/`: Aplicación frontend, Server Components, Client Components, endpoints de API (`app/api/`) y rutas de autenticación (`app/auth/`).
- `db/`: Conexión de Drizzle con Cloudflare D1 (`db/index.ts`), definición de esquemas (`db/schema.ts`) e inicialización/migración de esquemas en tiempo de ejecución (`db/ensure-schema.ts`).
- `drizzle/`: Migraciones SQL generadas por Drizzle Kit.
- `lib/`: Lógica de negocio reutilizable, validación de designaciones, revisión de concurrencia, exportación de imágenes, serialización del catálogo y mapeo de tonalidades musicales.
- `public/`: Recursos estáticos e identidad gráfica (`/brand/ibgi.svg`, `/brand/sgv.svg`).
- `wrangler.jsonc`: configuración única del Worker y de los bindings D1 (`DB`) y R2 (`FILES`).

---

## Acceso a datos y persistencia

- **Proveedor**: **Cloudflare D1**, base de datos SQL basada en SQLite gestionada por Cloudflare.
- **Capa ORM**: **Drizzle ORM** configurado con dialecto `sqlite` (`drizzle.config.ts`) e instanciado en tiempo de ejecución mediante `drizzle(env.DB, { schema })`.
- **Mantenimiento de esquema**:
  - `ensureCatalogSchema()` (`db/ensure-schema.ts`) usa el historial de migraciones como ruta rápida. Solo conserva inicialización compatible para bases locales antiguas o mantenimiento autorizado.
  - La base de datos cuenta con claves foráneas con eliminación en cascada (`ON DELETE CASCADE`) para tablas intermedias y recursos, así como soporte para borrado lógico (*soft delete*) en canciones.

### Carga progresiva del catálogo

- La portada entrega inicialmente los 20 resúmenes visibles en escritorio y la ficha completa del himno seleccionado.
- El índice liviano restante se completa en segundo plano para que la búsqueda y los filtros funcionen localmente sin consultar el servidor por cada tecla.
- Las letras, reseñas, fuentes y recursos de los demás himnos se solicitan solamente cuando el usuario abre su ficha.
- El cliente cancela solicitudes de detalle obsoletas y conserva una caché acotada de 24 fichas visitadas; volver a una ficha reciente no genera otra consulta.
- La paginación visual se mantiene independiente de la carga: 15 resultados por página en móvil y 20 en escritorio.

## Planificación y exportación

- El editor de actividades permanece en `app/repertorio/[id]/event-planner.tsx`.
- Los cuatro pasos del constructor comparten en escritorio un ancho máximo centrado de `1200px`; el programa, las designaciones, la distribución y la vista para compartir mantienen así la misma alineación. En pantallas menores el contenedor usa el ancho disponible con relleno responsivo.
- La confirmación posterior al culto está separada del editor en `app/repertorio/[id]/confirmar`. Reutiliza los componentes de asistencia y cierre, pero mantiene su propia ruta, autorización de coordinación y administración, y acceso directo desde el calendario. El cierre del repertorio depende exclusivamente del resultado de todas sus alabanzas; la asistencia no lo bloquea y permanece editable incluso después del cierre.
- Las actividades usan una ruta canónica legible con fecha e identificador (`/repertorio/AAAA-MM-DD-ID`). Los enlaces numéricos anteriores continúan funcionando y redirigen a la ruta canónica; el identificador final evita colisiones cuando hay más de una actividad el mismo día.
- En Designaciones, la edición de voces y la excepción de músicos por alabanza se presentan en paneles independientes, aunque conservan una única fuente de estado y persistencia.
- La renderización descargable de repertorios está aislada en `lib/repertoire-canvas.ts`; la vista React y el lienzo descargable comparten datos, pero no mezclan sus responsabilidades.
- `lib/designation-revision.ts` genera una revisión estable y el guardado compara la revisión recibida antes de escribir. Existe una ventana entre esa lectura y el lote: no garantiza rechazar dos peticiones simultáneas que leyeron la misma versión (A02 de la auditoría).
- El reemplazo de designaciones se ejecuta en un lote atómico de D1, por lo que una operación fallida no deja una asignación parcialmente guardada.
- Los presets del programa son globales, con un máximo de cinco para Himnodia. Guardan exclusivamente el orden, tipo y nombre de las secciones; no copian alabanzas ni asignaciones.
- La API centraliza la lectura, creación, aplicación y eliminación de presets. Aplicarlos exige permisos de edición y un programa vacío para no sobrescribir trabajo existente.

### Indicadores y trazabilidad

- `/estadisticas` se consulta exclusivamente en servidor después de validar el rol de coordinación o administración.
- El resumen y la participación utilizan únicamente actividades finalizadas y resultados confirmados; una actividad publicada no incrementa interpretaciones ni asistencia.
- La vista de alabanzas cruza el catálogo activo con `event_songs`, `ministry_events` y `event_song_outcomes`. Conserva tres conceptos separados: aparición programada, interpretación confirmada y omisión confirmada.
- `event_attendance` registra un estado por actividad e integrante musical; `event_song_outcomes` registra un resultado por alabanza programada. Ambos flujos se guardan de manera independiente para que la asistencia pendiente no impida cerrar el repertorio.
- Las alabanzas sin resultados también permanecen visibles. La interfaz las presenta como “sin registro confirmado en Himnodia” para no convertir la ausencia de datos digitales en una afirmación histórica sobre la iglesia.

---

## Gestión de recursos multimedia

Alta local remediada: los archivos nuevos de creación usan `hymns/uploads/{uuid}` antes de existir un ID de canción; los archivos históricos y PATCH conservan sus claves. La entrega sigue resolviendo `resources.object_key`, no el prefijo. La ficha y todas sus relaciones se insertan en un lote D1 después de las subidas, eliminando el borrador intermedio accesible a otro editor. Las subidas fallidas se conservan para revisión, sin limpieza automática.

Himnodia IBGI utiliza una arquitectura dual de recursos:

1. **Archivos subidos (Cloudflare R2)**:
   - Archivos PDF y grabaciones de audio cargados desde la aplicación.
   - Se almacenan bajo una clave única (`hymns/{songId}/{uuid}`) en el bucket `env.FILES`.
   - La entrega de archivos privados se realiza a través del endpoint `GET /api/resources/[id]`, el cual aplica las comprobaciones de sesión y permisos implementadas antes de entregar el recurso desde R2.
2. **Archivos externos (Google Drive y YouTube)**:
   - Documentos o audios alojados en Google Drive se referencian mediante su identificador o URL externa sin ocupar almacenamiento en R2.
   - En el frontend, se renderizan directamente mediante el visor modal interactivo (`driveViewer` con `iframe`) o descarga directa, evitando duplicar contenido pesado en el servidor.
   - Los videos o audios de referencia externa en YouTube se validan y normalizan según los dominios admitidos por la implementación actual.

### Fotografías de perfil

- La ruta `/perfil` permite que cada integrante activo edite exclusivamente sus datos personales autorizados.
- Las fotografías se recortan en el navegador a formato cuadrado, se reducen a un máximo de 512 px y se convierten a WebP antes de enviarse.
- R2 utiliza la clave estable `profiles/{userId}/avatar.webp`; reemplazar una fotografía no crea archivos huérfanos ni requiere una columna adicional en D1.
- La entrega y modificación se centralizan en `/api/profile/avatar`, siempre para el integrante autenticado.

---

## Autenticación y contexto de permisos

- **Proveedor de identidad**: Supabase Auth.
- **Flujo de sesión**:
  - El middleware / proxy (`proxy.ts`) y los helpers de servidor (`app/auth/server.ts`) sincronizan las cookies de sesión mediante `@supabase/ssr`.
  - La función `getAccessContext()` (`app/permissions.ts`) cruza el identificador de usuario (`auth.users.id` de Supabase) con la tabla `users` de D1 (`auth_subject`).
  - Al recibir una invitación, el sistema reclama automáticamente la cuenta cuando el usuario inicia sesión con el correo correspondiente, activando el estado del miembro y asignando su rol.

### Auditoría administrativa

- `audit_log` conserva cambios funcionales y accesos relevantes; no se utiliza para registrar búsquedas, pulsaciones ni cada ficha consultada.
- `/admin?section=activity` consulta el registro exclusivamente en servidor y exige rol `admin` antes de obtener datos.
- La vista pagina 50 eventos, filtra por periodo, categoría e integrante y utiliza índices por fecha, actor y acción para mantener consultas acotadas.
- `lib/audit.ts` centraliza la taxonomía y las descripciones seguras; solo una lista explícita de detalles puede aparecer en la interfaz.
- Las ediciones de alabanzas calculan diferencias antes de guardar. Los metadatos seguros conservan valor anterior y nuevo; letra, reseña, notas privadas, fuentes y enlaces solo registran que el contenido fue añadido, actualizado o retirado, nunca su texto.
- Los lotes documentales históricos exponen en la vista los títulos ya incluidos en `details.outcomes`, sin reescribir los registros existentes.
- Los inicios y cierres de sesión se registran como eventos funcionales, pero una falla de auditoría no impide entrar o cerrar sesión.

---

## Límites arquitectónicos conocidos

- **Mantenimiento compatible**: en la remediación local, la ausencia del marcador de migración vigente solo permite inicialización automática con `NODE_ENV=development`. Fuera de desarrollo se lanza un error antes de ejecutar DDL o importar semillas. El cambio aún no está desplegado; continúa pendiente extraer el inicializador histórico del runtime.
- **Pipeline de calidad**: GitHub Actions ejecuta instalación reproducible, las pruebas automatizadas, lint, TypeScript y build en cada pull request y push a `main`. El despliegue automatizado continúa siendo una decisión separada.
- **Despliegue único**: Cloudflare Workers es el único destino configurado en el repositorio; se retiró la integración histórica de Sites para evitar publicaciones paralelas.
- **Separación de servicios**: La identidad (Supabase), los datos estructurados (Cloudflare D1) y los archivos binarios (Cloudflare R2 / Google Drive) utilizan servicios independientes que requieren coordinación a nivel de aplicación.
- **Aplicación instalable futura**: el proyecto todavía no registra un manifiesto web ni un service worker. La evolución prevista es una PWA progresiva, empezando por el shell instalable y continuando con almacenamiento offline explícito de repertorios. Los recursos de Google Drive requerirán una descarga iniciada por el usuario y reglas de vigencia, disponibilidad y permisos; no se asumirá que un enlace externo puede cachearse silenciosamente.

---

## Dependencias externas críticas

- **Cloudflare Workers**: Entorno de ejecución en el edge.
- **Cloudflare D1**: Base de datos SQL relacional.
- **Cloudflare R2**: Almacenamiento de objetos y archivos subidos.
- **Supabase Auth**: Servicio de autenticación y gestión de usuarios.
- **Google Drive**: Almacenamiento y previsualización de recursos documentales externos.
- **YouTube**: Enlaces y referencias audiovisuales externas.

---

## Fuente de verdad

- **Código**: Repositorio Git `PabloHerreraAlarcon/himnodia-ibgi` en rama `main`.
- **Datos de canciones, usuarios y recursos**: Base de datos Cloudflare D1 asociada.
- **Archivos multimedia propios**: Bucket Cloudflare R2.
- **Identidades y contraseñas**: Supabase Auth (Himnodia IBGI nunca almacena contraseñas).
