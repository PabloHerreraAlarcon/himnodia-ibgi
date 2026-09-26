# Himnodia IBGI — Instrucciones para agentes

## Continuidad entre agentes — vigente 2026-09-24

- Leer este archivo completo, docs/PROJECT_STATE.md y docs/HANDOFF.md. No asumir que Codex, Antigravity u otra herramienta carga reglas automáticamente.
- Dirección: Himnodia SaaS con una base de código reutilizable e IBGI como primera iglesia, no un fork. Separar catálogo canónico, datos privados de iglesias y productos públicos. No afirmar aislamiento multiiglesia implementado ni convertir esta auditoría en una reescritura SaaS.
- Alcance vigente exclusivamente local: no consultar Cloudflare/producción, renovar accesos remotos, copiar bases productivas, migrar remotamente ni publicar sin autorización nueva específica. «Sigue» no amplía alcance.
- Preservar árbol de trabajo, archivos nuevos y eliminaciones preexistentes. No limpieza, reset, commit ni push automático. GitHub puede carecer de cambios sin commit.
- Priorizar conservación de datos. Ensayar fallos en bases efímeras, comparar valores y relaciones; campo omitido no es intención de borrar. No garantizar ausencia absoluta de errores.
- Al finalizar actualizar HANDOFF con evidencia, límites y siguiente tarea; informar bloque del roadmap y pendientes. No reiniciar auditoría ni leer toda la cronología cada sesión.
- Decisiones nuevas explícitas del propietario prevalecen. Verificar discrepancias entre documentación y código; no inventar un estado terminado.

## 1. Qué es este proyecto

Himnodia IBGI es una plataforma interna para la gestión del repertorio,
himnología y recursos musicales de la Iglesia Bautista Gracia Independiente.

El sistema está pensado principalmente para músicos, directores,
instrumentistas, cantantes y administradores del ministerio de música.

Su objetivo es centralizar en un solo lugar:

- catálogo de himnos y canciones
- letras
- información histórica
- autores
- compositores
- traductores
- referencias bíblicas
- temas teológicos
- tonalidades
- recursos musicales
- partituras
- documentos
- demos
- pistas
- audios
- videos
- repertorios
- información útil para ensayos y cultos

---

## 2. Regla principal

El repositorio Git de Himnodia IBGI es la fuente canónica del código.

No asumir que una versión publicada, una conversación de IA o una copia
externa está más actualizada que el repositorio.

Antes de realizar cualquier modificación:

1. Leer este archivo completo.
2. Leer `docs/PROJECT_STATE.md`.
3. Leer `docs/ARCHITECTURE.md` si el cambio afecta arquitectura.
4. Leer `docs/DATABASE.md` si el cambio afecta datos.
5. Leer `docs/DESIGN_SYSTEM.md` si el cambio afecta interfaz.
6. Leer `docs/SECURITY.md` si el cambio afecta autenticación, usuarios,
   permisos, datos privados o administración.
7. Inspeccionar el código existente antes de implementar.
8. Mantener las funcionalidades que ya existen.

---

## 3. Regla de conservación

No reemplazar funcionalidades existentes simplemente porque sería más fácil
reescribirlas.

No hacer rediseños globales sin autorización explícita.

No eliminar componentes, rutas, tablas, campos o comportamiento existente
sin comprobar primero su uso.

No modificar archivos que no estén relacionados con la tarea.

Si existe una solución pequeña y una solución que requiere reescribir gran
parte del sistema, preferir la solución pequeña siempre que sea correcta y
mantenible.

---

## 4. Flujo de trabajo esperado

Antes de empezar una tarea:

- revisar estado de Git
- comprender la funcionalidad existente
- identificar los archivos involucrados
- explicar brevemente el plan

Durante la tarea:

- hacer cambios mínimos y controlados
- respetar los patrones existentes del proyecto
- evitar duplicación innecesaria
- no introducir dependencias nuevas sin necesidad
- mantener TypeScript correctamente tipado

Después de la tarea:

- comprobar errores de TypeScript
- comprobar errores de build
- comprobar responsive
- comprobar que no se rompieron funcionalidades existentes
- informar exactamente qué archivos fueron modificados
- explicar qué se cambió en cada archivo

Nunca ejecutar automáticamente un push, force push, reset destructivo,
borrado de base de datos o migración destructiva sin autorización explícita.

---

## 5. Stack actual

El proyecto debe tratarse como una aplicación TypeScript moderna.

En el repositorio existen actualmente tecnologías y estructuras como:

- TypeScript
- React
- Next.js
- Drizzle
- estructura `app/`
- estructura `db/`
- estructura `drizzle/`
- estructura `lib/`
- recursos públicos en `public/`
- variables de entorno

Antes de asumir una implementación específica del backend o proveedor de
base de datos, inspeccionar:

- `db/`
- `drizzle/`
- `drizzle.config.ts`
- archivos de configuración correspondientes

No inventar una arquitectura distinta si el proyecto ya tiene una
implementación funcional.

---

## 6. Catálogo de Himnodia

El catálogo es una funcionalidad central.

Debe conservar:

- navegación clara
- búsqueda rápida
- filtros comprensibles
- ordenamiento coherente
- acceso sencillo a cada canción

El orden predeterminado actual del catálogo es alfabético.

No cambiarlo nuevamente a "más recientes" salvo petición explícita.

Cuando se ordenen títulos en español, respetar correctamente caracteres,
mayúsculas, minúsculas y acentos.

---

## 7. Datos himnológicos

Los datos históricos y himnológicos deben tratarse con especial cuidado.

Nunca inventar:

- autores
- compositores
- fechas
- traductores
- historias de origen
- denominaciones
- referencias históricas
- versículos relacionados

Cuando un dato no esté comprobado:

- indicarlo claramente
- no presentarlo como hecho
- pedir o buscar fuentes cuando corresponda

Diferenciar cuando sea necesario:

- autor de letra
- compositor
- adaptador
- traductor
- arreglista

No modificar letras históricas o traducciones sin autorización.

---

## 8. UX y diseño

Himnodia debe sentirse:

- sobria
- limpia
- minimalista
- elegante
- rápida
- confiable
- musical
- reverente sin ser anticuada

No debe parecer:

- plantilla genérica de SaaS
- plantilla de Canva
- aplicación infantil
- aplicación excesivamente corporativa
- interfaz cargada de elementos decorativos

La jerarquía visual debe ser clara.

Priorizar contenido sobre decoración.

---

## 9. Mobile first

Una parte importante de los usuarios accederá desde teléfonos y tablets.

Por lo tanto:

1. diseñar primero pensando en móvil
2. comprobar tablet
3. comprobar escritorio

Evitar:

- botones demasiado pequeños
- texto diminuto
- tablas imposibles de usar en móvil
- modales que excedan la pantalla
- navegación dependiente únicamente de hover
- zonas táctiles pequeñas

Las acciones frecuentes de músicos deben poder realizarse cómodamente con
una mano desde un teléfono.

---

## 10. Usuarios y administración

Himnodia debe contemplar una arquitectura preparada para:

- usuarios autenticados
- perfiles
- roles
- permisos
- administradores
- recuperación de contraseña
- gestión de acceso
- sesiones seguras

Los permisos nunca deben depender solamente de ocultar botones en frontend.

Las operaciones sensibles deben validarse también en backend/base de datos.

---

## 11. Seguridad

Nunca:

- exponer secretos en frontend
- escribir claves privadas directamente en código
- subir `.env.local` al repositorio
- exponer tokens
- exponer claves administrativas
- confiar únicamente en validaciones del navegador
- registrar contraseñas en logs
- mostrar información sensible innecesariamente

Usar variables de entorno para secretos.

Antes de implementar seguridad o autenticación, consultar:

`docs/SECURITY.md`

---

## 12. Multimedia

Los recursos de una canción pueden incluir:

- PDF
- partituras
- documentos
- audios
- pistas
- demos
- videos
- enlaces externos

No asumir que todos los archivos deben almacenarse dentro del repositorio.

Los recursos deben modelarse mediante metadatos y enlaces cuando sea
conveniente.

No subir archivos multimedia pesados al repositorio Git sin una razón
explícita.

---

## 13. Git

La rama principal es:

`main`

El remoto principal de GitHub utilizado actualmente es:

`github`

Repositorio:

`PabloHerreraAlarcon/himnodia-ibgi`

Antes de finalizar trabajo importante:

`git status`

Nunca utilizar:

`git reset --hard`

`git push --force`

o comandos destructivos sin autorización explícita.

---

## 14. Comunicación con el propietario del proyecto

El propietario está aprendiendo desarrollo.

Cuando sea necesario pedirle que ejecute comandos:

- dar un comando a la vez
- explicar qué hace
- advertir si modifica datos
- distinguir comandos seguros de comandos destructivos
- evitar asumir conocimiento avanzado
- no pedir varias acciones críticas simultáneamente

Si ocurre un error:

1. interpretar el error
2. explicar su causa
3. proponer el cambio mínimo
4. evitar soluciones destructivas

---

## 15. Definición de terminado

Una tarea no está terminada solamente porque el código fue escrito.

Antes de declararla terminada comprobar, cuando corresponda:

- funcionalidad
- TypeScript
- build
- responsive
- accesibilidad básica
- estados vacíos
- estados de carga
- errores
- permisos
- seguridad
- regresiones

Al finalizar informar:

1. archivos modificados
2. propósito de cada cambio
3. pruebas realizadas
4. riesgos o tareas pendientes
