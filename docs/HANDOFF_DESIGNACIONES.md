# Himnodia IBGI — Continuidad del módulo de Designaciones

Estado del documento: referencia histórica y operativa de las decisiones del
módulo. El estado vigente completo se mantiene en `docs/PROJECT_STATE.md`,
`docs/ARCHITECTURE.md`, `docs/DATABASE.md` y el código fuente.

Última reconciliación con el código: 2026-09-02

## Propósito

Este documento permite que otro agente de Codex continúe el módulo de
Designaciones musicales sin depender del historial de una conversación.

El repositorio Git es la fuente canónica. Antes de modificar código, leer en
este orden:

1. `AGENTS.md`
2. `docs/PROJECT_STATE.md`
3. `docs/ARCHITECTURE.md`
4. `docs/DATABASE.md`
5. `docs/DESIGN_SYSTEM.md`
6. `docs/SECURITY.md`
7. Este documento

El mockup aprobado está en:

- `docs/mockups/designaciones-himnodia-preview.html` para abrirlo directamente
  en el navegador.
- `docs/mockups/designaciones-himnodia.html` como fuente editable del mockup.

El mockup representa comportamiento y diseño; no es código de producción y no
debe copiarse literalmente sin adaptarlo a los patrones existentes.

## Estado actual implementado

- Designaciones funciona como el paso 2 del constructor, Distribución como el
  paso 3 y Vista para compartir como el paso 4.
- La asistencia del equipo y la confirmación de alabanzas se realizan en el
  módulo independiente `/repertorio/[fecha-id]/confirmar`; no forman un quinto
  paso del constructor.
- El cierre del repertorio depende de confirmar el resultado de todas sus
  alabanzas, no de completar la asistencia. La asistencia permanece editable
  de manera independiente.
- Las designaciones persisten en `event_assignments`,
  `event_song_assignments` y `event_song_settings`. La asistencia y los
  resultados posteriores utilizan `event_attendance` y
  `event_song_outcomes`, respectivamente.

## Estado previo que debe conservarse

Himnodia IBGI ya contiene un módulo funcional de Repertorio anual con:

- calendario de actividades;
- cultos, conferencias y ensayos;
- constructor ordenable de secciones y alabanzas;
- publicación y regreso a borrador;
- duplicación y eliminación controlada;
- visor de repertorio;
- impresión/PDF e imagen para compartir;
- formato tradicional y formato Himnodia;
- historial de la última vez que se cantó una alabanza en cultos o conferencias;
- navegación y tarjeta de usuario compartidas.

No reescribir ni duplicar estas funciones. Designaciones debe partir de la
actividad y del programa ya existentes.

## Objetivo original conservado

Crear las Designaciones musicales de una actividad utilizando automáticamente
el repertorio ya preparado en el calendario. No debe existir una segunda carga
manual de secciones o alabanzas.

La designación debe conservar:

- actividad, fecha y horario;
- orden exacto del programa;
- secciones visibles;
- alabanzas seleccionadas;
- tonalidad registrada en la ficha de cada alabanza.

La tonalidad se muestra, pero no se modifica desde Designaciones.

## Terminología

Dentro de este módulo usar siempre `alabanza` y `alabanzas`, no `himno`, porque
el repertorio contiene himnos, adoración y exaltación.

`Himnodia IBGI` permanece como nombre propio de la aplicación.

## Usuarios y músicos

Los músicos serán usuarios reales del sistema. Los nombres ficticios del
mockup son únicamente ejemplos.

La futura estructura debe permitir que cada integrante tenga:

- nombre completo;
- nomenclatura musical única, por ejemplo `DN`, `CaC` o `JAI`;
- uno o varios instrumentos o capacidades;
- capacidad para participar como voz;
- estado activo o inactivo.

No sobrecargar el rol de acceso del usuario para representar capacidades
musicales. Administrador, coordinador y músico son permisos; piano, bajo o voz
son capacidades distintas.

## Instrumentos

Las designaciones deben diferenciar completamente:

- Piano
- Batería
- Bajo
- Guitarra eléctrica
- Guitarra acústica
- Voces

Al comenzar debe preguntarse cómo se asignarán los instrumentistas:

1. **Mismos músicos en todo el servicio**: opción habitual. Se crea un equipo
   instrumental base que se aplica a todas las alabanzas.
2. **Designar músicos alabanza por alabanza**: para actividades especiales en
   las que cambian uno o más instrumentistas.

Aunque se use un equipo base, cada alabanza debe permitir una excepción:
`Cambiar instrumentistas solo en esta alabanza`. Los cambios no deben afectar
las demás alabanzas.

## Voces

Las voces se asignan individualmente para cada alabanza:

- mínimo 1 y máximo 4 voces;
- Voz 1 siempre dirige la alabanza;
- mostrar de forma sutil pero inequívoca `Voz 1 · Dirige`;
- Voz 2, Voz 3 y Voz 4 son puestos adicionales;
- no asumir automáticamente cuatro voces;
- cada puesto selecciona un usuario activo habilitado para cantar.

## Interacción aprobada

Cada alabanza tiene una acción visible `Designar voces`.

Al presionarla:

1. se selecciona la alabanza;
2. la interfaz hace desplazamiento automático y suave al asignador;
3. el asignador muestra título y tonalidad;
4. permite elegir entre 1 y 4 voces;
5. identifica que Voz 1 dirige;
6. permite activar una excepción de instrumentistas;
7. guarda la designación de esa alabanza sin perder el contexto.

En pantallas pequeñas el flujo debe seguir siendo cómodo y táctil. No depender
de hover ni crear tablas imposibles de usar en móvil.

## Salida para compartir

Conservar una vista compacta inspirada en la planilla tradicional de la iglesia
con las columnas:

- Programa
- Piano
- Batería
- Bajo
- Guitarra eléctrica
- Guitarra acústica
- Voces

La misma designación debe poder visualizarse de dos maneras:

- nomenclaturas;
- nombres completos.

Debe poder imprimirse como PDF y descargarse como imagen para WhatsApp,
manteniendo una presentación solemne, compacta y legible.

## Permisos esperados

- Administradores y coordinadores crean y editan designaciones.
- Los músicos consultan las designaciones publicadas.
- Los permisos sensibles se validan en servidor; no basta ocultar controles.

## Datos y migraciones

Antes de crear o modificar schema:

1. inspeccionar las tablas de usuarios, actividades, programa y asignaciones;
2. reutilizar relaciones existentes cuando sean correctas;
3. diseñar por separado capacidades musicales y permisos de acceso;
4. evitar duplicar datos de una alabanza cuando basta guardar una referencia;
5. documentar la migración y su compatibilidad;
6. no ejecutar migraciones remotas ni modificar datos de producción sin
   autorización expresa.

Una opción razonable a evaluar es mantener asignaciones instrumentales de la
actividad y excepciones relacionadas con cada alabanza del programa. No adoptar
esta estructura sin revisar primero el schema actual.

## Método de trabajo para el siguiente agente

Antes de implementar:

1. ejecutar `git status` y `git log -n 3`;
2. comprobar que el árbol de trabajo esté en el estado esperado;
3. inspeccionar el módulo de Repertorio anual y sus APIs;
4. presentar un plan pequeño y por etapas;
5. señalar expresamente cualquier cambio de datos o migración.

Durante la implementación:

- hacer cambios mínimos y tipados;
- seguir el diseño existente de Himnodia;
- no agregar dependencias sin necesidad;
- preservar el constructor, visor y exportaciones actuales;
- implementar estados de carga, vacío, error y confirmación en pantalla;
- no usar advertencias de consola como experiencia para el usuario.

Antes de entregar:

- validar escritorio, tablet y móvil;
- revisar teclado y accesibilidad básica;
- ejecutar `npm run lint`;
- ejecutar `npm run typecheck`;
- ejecutar `npm run build`;
- informar archivos modificados, pruebas y riesgos;
- no hacer commit, push o deploy sin autorización del propietario.

## Criterio visual

La interfaz debe sentirse sobria, premium, clara, musical y reverente. Evitar
apariencia de plantilla SaaS genérica, exceso de iconos o controles ambiguos.

El mockup aprobado es una guía de decisiones y flujo. Si el código real exige
una adaptación, conservar primero el comportamiento y la claridad acordados.

## Distribución de instrumentistas implementada

El flujo incorpora un tercer paso de distribución antes de la vista para
compartir. El plano físico y los documentos organizan los grupos como Bronces,
Guitarras y Mandolinas, de arriba hacia abajo. Cada integrante puede quedar
ubicado en un puesto o en descanso.
La interacción admite arrastre, flechas y selectores nativos para
teclado y pantallas táctiles.

Cada grupo ofrece controles para añadir o retirar puestos vacíos y las
asignaciones pueden reordenarse entre posiciones exactas. El máximo de puestos
se calcula con la cantidad de integrantes activos compatibles con Bronces,
Guitarras o Mandolinas; aumenta automáticamente cuando se incorpora una nueva
persona habilitada. La interfaz impide añadir puestos por encima de ese máximo
o retirar una posición ocupada. La convocatoria se presenta como cuadrícula
compacta para evitar una columna vertical extensa.
Los integrantes disponibles se presentan agrupados por Mandolinas, Guitarras
y Bronces, con orden alfabético dentro de cada grupo. Una persona con varias
capacidades aparece una sola vez y conserva todas sus opciones de asignación.

La detección se centraliza en `SEATING_GROUPS`: cada grupo declara nombre,
orden en el plano, orden en la convocatoria, capacidades musicales
relacionadas, puestos iniciales y rol persistido.
Cuando se incorpore una capacidad futura como violín, deberá registrarse allí
y en el catálogo de capacidades del perfil; el constructor, los límites, la
convocatoria, el visor y la imagen la consumirán desde la misma configuración.

La distribución reutiliza `event_assignments`: `brass` identifica Bronces,
`mandolin` identifica Mandolinas y el rol genérico existente `other` queda
reservado para el conjunto de Guitarras. No se añadió tabla ni migración. La API valida en el
servidor actividad, capacidad musical, integrantes duplicados y puestos
ocupados antes de guardar todo en el mismo lote que las designaciones.

La vista para compartir ofrece el documento Distribución, alterna entre
nomenclaturas y nombres completos, permite impresión/PDF y genera una imagen
PNG independiente del DOM. También mantiene los dos lenguajes visuales del
resto del módulo: Himnodia IBGI y Tradicional.
