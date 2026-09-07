# Himnodia IBGI — Estado actual del proyecto

Última revisión técnica: 2026-09-02

## Objetivo

Himnodia IBGI es la plataforma interna para centralizar el catálogo himnológico, letras, información histórica, tonalidades y recursos musicales utilizados por la Iglesia Bautista Gracia Independiente (IBGI).

---

## Estado general

La aplicación cuenta con sus funcionalidades principales implementadas y se encuentra en desarrollo activo sobre un stack TypeScript moderno adaptado para ejecutarse en el edge.

---

## Repositorio y control de versiones

- **Repositorio principal**: `PabloHerreraAlarcon/himnodia-ibgi`
- **Rama principal**: `main`
- **Remoto principal de GitHub**: `github`
- **Remoto secundario / histórico**: `origin`

---

## Stack tecnológico comprobado

- **Framework principal**: Next.js 16 (App Router) + React 19 + TypeScript 5.9
- **Empaquetador y entorno de ejecución**: `vinext` (v1.0.0-beta.8) con Vite 8 y `@cloudflare/vite-plugin` (Cloudflare Workers)
- **Base de datos relacional**: Cloudflare D1 (SQLite en el edge) mediante binding `env.DB`
- **ORM**: Drizzle ORM (`drizzle-orm/d1`) con dialecto SQLite
- **Almacenamiento de archivos**: Cloudflare R2 mediante binding `env.FILES`
- **Autenticación**: Supabase Auth (`@supabase/ssr` con cookies en servidor)
- **Estilos e iconos**: CSS personalizado + Lucide React

---

## Rutas y páginas de la aplicación

### Interfaz de usuario (App Router)
- `/`: Catálogo y biblioteca principal interactiva (búsqueda local sobre índice liviano, carga progresiva de fichas, caché acotada, filtros por categoría y tonalidad, paginación adaptativa, visor de letras, historias, fuentes documentales, notas y visor integrado de Drive y YouTube). Para coordinación y administración, el menú de Biblioteca muestra conteos exactos de notas, atención, borradores, archivo y papelera.
- `/login`: Inicio de sesión para miembros con correo y contraseña.
- `/activar-cuenta`: Solicitud de enlace OTP para la activación de cuentas invitadas.
- `/recuperar-contrasena`: Formulario para solicitar reestablecimiento de contraseña.
- `/actualizar-contrasena`: Formulario autenticado para fijar nueva contraseña.
- `/hymnos/nuevo`: Formulario de creación y publicación de canciones (requiere rol `coordinator` o `admin`).
- `/hymnos/[id]/editar`: Formulario de edición completa de canciones (requiere rol `coordinator` o `admin`).
- `/papelera`: Gestor de canciones en estado de borrado lógico (*soft delete*) con opción de restaurar o eliminar definitivamente.
- `/borradores`: Área privada para que administradores y coordinadores completen y publiquen futuros himnos sin mostrarlos en la biblioteca. Indica el estado y los datos esenciales aún pendientes.
- `/archivo`: Área privada y reversible para conservar himnos fuera del repertorio activo, con estado visible, motivo opcional, restauración y opción de deshacer.
- `/gestion`: Centro editorial responsivo para coordinación y administración, con accesos y conteos de himnos con notas, que requieren atención, borradores, archivo y papelera.
- `/repertorio`: Calendario anual privado para músicos, coordinadores y administradores. Permite crear cultos, conferencias, ensayos y actividades especiales con nombre libre; ordenar secciones e himnos; publicar, duplicar y eliminar actividades; consultar el historial de uso de himnos; y abrir un visor imprimible o descargable en formatos tradicional e Himnodia.
- `/repertorio/[fecha-id]`: Constructor protegido del programa de una actividad, con una URL canónica legible como `/repertorio/2026-08-30-1`, cuatro pasos de preparación (programa, designaciones, distribución y vista para compartir), ordenamiento por arrastre, edición de secciones e himnos y hasta cinco presets de secciones compartidos por todo el equipo. Para músicos funciona como visor de actividades publicadas. Los enlaces numéricos anteriores redirigen sin romper marcadores existentes.
- `/repertorio/[fecha-id]/confirmar`: Módulo independiente para que coordinación y administración registren la asistencia del equipo musical y confirmen las alabanzas efectivamente interpretadas sin mezclar este trabajo posterior con el constructor del culto. El repertorio puede finalizarse cuando todas las alabanzas tienen resultado, aunque la asistencia siga pendiente; esta última puede completarse o corregirse después de manera independiente.
- `/repertorio/[fecha-id]/ver`: Visor de lectura de un repertorio publicado, preparado para impresión, PDF y descarga como imagen.
- `/estadisticas`: Área privada para coordinación y administración con cuatro vistas: resumen, uso de alabanzas, participación del equipo y actividades finalizadas. La trazabilidad musical permite buscar y filtrar todo el catálogo activo, diferencia programas publicados de interpretaciones u omisiones confirmadas y enlaza cada registro con su actividad de origen. “Sin registro confirmado” se limita deliberadamente al historial contenido en Himnodia.
- El constructor incorpora designación musical por alabanza, voces (con `Voz 1 · Dirige`) y distribución visual de instrumentistas en puestos escalables por familia instrumental.
- En escritorio, los pasos principales del constructor comparten un contenedor centrado de hasta `1200px`; en pantallas menores aprovechan el ancho disponible con espaciado responsivo. La escala tipográfica funcional fue ajustada para mejorar la lectura sin perder la densidad visual de Himnodia.
- `/admin`: Panel administrativo con secciones:
  - `Resumen`: Métricas generales del sistema.
  - `Usuarios y roles`: Invitación de integrantes, asignación de roles y estados, y envío de correos de acceso.
  - `Actividad`: Registro administrativo paginado con filtros por periodo, área e integrante; identifica las alabanzas afectadas y los campos modificados, y traduce los eventos a descripciones legibles sin mostrar contenido sensible.
  - `Seguridad`: Visualización de los controles de acceso y políticas de visibilidad.

### Rutas de autenticación (`/auth/*`)
- `POST /auth/login`: Validación de credenciales e inicio de sesión.
- `GET /auth/logout`: Cierre de sesión y limpieza de cookies.
- `POST /auth/activate`: Emisión de enlace OTP para usuarios invitados registrados en la base de datos.
- `POST /auth/recover`: Solicitud de recuperación de contraseña con Supabase.
- `GET /auth/callback`: Intercambio de código de autorización por sesión (`exchangeCodeForSession`).
- `POST /auth/update-password`: Actualización de la contraseña del usuario autenticado.

### Endpoints de API (`/api/*`)
- `GET /api/songs`: Consulta del catálogo público/privado serializado (`loadCatalogPayload`).
- `POST /api/songs`: Creación de himno, subida de archivos a R2 y vinculación de autores/temas/recursos.
- `PATCH /api/songs/[id]`: Modificación de metadatos, letras y recursos de un himno.
- `DELETE /api/songs/[id]`: Eliminación permanente de base de datos y archivos en R2 (solo admin, canción en papelera).
- `POST /api/songs/[id]/trash`: Envío de himno a la papelera (*soft delete*).
- `POST /api/songs/[id]/status`: Publicación de borradores, archivo y restauración al repertorio con registro de auditoría.
- `GET /api/workflow`: Consulta protegida de borradores o himnos archivados.
- `DELETE /api/songs/[id]/trash`: Restauración de himno desde la papelera.
- `GET /api/trash`: Listado de himnos en papelera.
- `GET /api/resources/[id]`: Streaming / descarga de recursos en R2 con validación de permisos privados.
- `POST /api/admin/users`: Creación/invitación de un nuevo integrante.
- `PATCH /api/admin/users`: Cambio de rol o estado (`active`, `invited`, `suspended`).
- `POST /api/admin/users/recovery`: Envío de correo administrativo de recuperación.
- `GET /api/repertoire`: Consulta protegida de actividades del calendario dentro de un período acotado.
- `POST /api/repertoire`: Creación protegida de cultos, conferencias, ensayos y actividades especiales por administradores o coordinadores.
- `GET`, `PATCH` y `DELETE /api/repertoire/[id]`: Consulta, publicación o retorno a borrador y eliminación de una actividad según rol y estado.
- `POST /api/repertoire/[id]/duplicate`: Duplicación protegida de una actividad y su programa en una nueva fecha.
- `POST`, `PATCH` y `DELETE /api/repertoire/[id]/sections`: Creación, edición y retiro de secciones visuales del programa.
- `GET` y `POST /api/repertoire/presets`: Consulta compartida y creación protegida de presets globales de secciones.
- `GET` y `PUT /api/repertoire/[id]/attendance`: Consulta y reemplazo atómico de la asistencia del equipo musical de una actividad.
- `GET`, `PUT` y `PATCH /api/repertoire/[id]/completion`: Consulta y guardado de resultados de las alabanzas, finalización de la actividad y reapertura protegida para correcciones.
- `DELETE /api/repertoire/presets/[presetId]`: Retiro protegido de un preset global.
- `POST /api/repertoire/[id]/presets/[presetId]`: Aplicación atómica de un preset únicamente cuando el programa está vacío.
- `POST` y `DELETE /api/repertoire/[id]/songs`: Incorporación o retiro de himnos publicados en una actividad.
- `PUT /api/repertoire/[id]/order`: Persistencia del orden combinado de secciones e himnos.
- `GET /api/repertoire/songs`: Búsqueda protegida de himnos publicados para el constructor y consulta de su último uso en cultos o conferencias.

---

## Variables de entorno y bindings

### Variables de entorno (`.env*`)
Las variables con prefijo `NEXT_PUBLIC_*` son expuestas al cliente (navegador) y no deben utilizarse para almacenar secretos o claves privadas:

- `NEXT_PUBLIC_SITE_URL`: URL pública base de la aplicación.
- `NEXT_PUBLIC_SUPABASE_URL`: Endpoint del proyecto Supabase.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: Clave pública de Supabase.

### Bindings de Cloudflare (definidos en `wrangler.jsonc`)
- `DB`: Instancia de base de datos Cloudflare D1.
- `FILES`: Bucket de almacenamiento Cloudflare R2.
- `MUTATION_RATE_LIMITER`: protección por integrante autenticado para creaciones y ediciones costosas.

---

## Estado de seguridad

- **Autenticación y RBAC**: Implementados mediante Supabase Auth y sincronizados con la tabla `users` en D1 (`admin`, `coordinator`, `musician`, acceso público).
- **Control de acceso y filtrado**: Implementados en servidor (filtrado de campos como `director_notes` e `instrumentation`, y verificación de visibilidad de recursos en `/api/resources/[id]`).
- **Protecciones adicionales**: validación de origen, firmas binarias para archivos, límite de tasa en las operaciones costosas de catálogo y cabeceras globales contra clickjacking, interpretación MIME y filtración innecesaria de procedencia.
- **Schema en producción**: si la migración vigente está registrada, el arranque evita el bloque de DDL compatible; las bases locales antiguas conservan una vía de inicialización segura.

---

## Estado de despliegue

- **Entorno productivo único**: Cloudflare Workers publicado oficialmente en `https://ibgi.himnodia.cl/` y disponible también en la URL técnica `https://himnodia-ibgi.phdigital.workers.dev/`, con D1 y R2 enlazados. La integración histórica de Sites fue retirada del repositorio.
- **Instantánea histórica verificada al 2026-08-26**: 181 alabanzas, 27 integrantes y 4 actividades; en esa revisión no se detectaron registros huérfanos. Estas cifras no son un conteo en vivo y deben actualizarse mediante una consulta de solo lectura antes de utilizarlas en una operación de importación o conciliación.
- **Pipeline de calidad**: lint, pruebas, TypeScript y build agrupados en `npm run check` y ejecutados también por GitHub Actions.

---

## Funcionalidades pendientes / Próximos pasos

### Actividades especiales — publicada 2026-09-07

- Nueva opción «Actividad especial» con nombre libre obligatorio. Conserva calendario, programa, designaciones, asistencia, cierre, duplicación y exportación del flujo ordinario.
- Categoría propia `special`, distinguida en filtros e historial de indicadores. Los ensayos siguen excluidos de las interpretaciones.
- No se crean tablas, columnas ni migraciones SQL. Publicada en GitHub (`622f024`) y Cloudflare Workers (versión `72571a81-27d4-4914-bc5c-a91901a1cc44`); no se alteraron actividades productivas.

### Revisión UX — publicada 2026-09-07

- El calendario incorpora «Editar fecha, horario y lugar», también para actividades realizadas, con confirmación para fechas pasadas. Conserva programa, designaciones, asistencia, resultados y estado; rechaza cambios concurrentes en los datos editables. Los enlaces anteriores siguen resolviéndose por ID y redirigen a la fecha canónica.
- La confirmación mantiene montadas ambas pestañas y ofrece «Guardar asistencia y repertorio». Guarda solo los cambios pendientes, informa fallos sin descartar las selecciones y avisa antes de abandonar la página con cambios. Las dos escrituras siguen siendo independientes en servidor: si falla la segunda, se conserva la primera y se comunica el error; no se presenta como una transacción conjunta.
- «Guardar y finalizar repertorio» guarda primero ambas pestañas y solo después cierra las alabanzas. No exige completar la asistencia pendiente y permite corregirla después.

1. **Perfil de integrantes**: implementado en `/perfil`, con fecha de nacimiento opcional, edad calculada, edición de datos personales, fotografía privada optimizada a WebP y acceso al flujo seguro de contraseña.
2. **Modularización del constructor**: dividir progresivamente el componente principal de repertorio en piezas probadas y reversibles.
3. **Documentación de repertorio**: continuar en lotes pequeños siguiendo `docs/EDITORIAL_RESEARCH.md`, conservando los datos existentes y asociando cada aporte a sus fuentes.
4. **Dirección futura instalable**: evolucionar Himnodia hacia una PWA instalable cuando la experiencia móvil y tablet esté consolidada. La meta incluye repertorios seleccionados disponibles sin conexión, control explícito de descarga de recursos externos y una política de caché que nunca exponga datos privados ni oculte la vigencia del contenido.
