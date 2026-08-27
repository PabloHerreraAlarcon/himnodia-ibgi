# Himnodia IBGI — Registro de cambios

## 2026-08-27

### Integridad editorial y rendimiento del catálogo

- Se completaron en producción únicamente los metadatos editoriales que estaban vacíos, usando como referencia el catálogo local y conservando sin reemplazo los tres valores remotos que diferían.
- La sincronización se respaldó antes y después, verificó la integridad de ambas bases y dejó sin cambios letras, usuarios, repertorios, secciones, designaciones, recursos y estados de publicación.
- Se incorporaron utilidades reutilizables para auditar la diferencia editorial y aplicar SQL remoto en lotes idempotentes y seguros para cadenas multilínea.
- La portada ahora entrega solo las primeras 20 alabanzas y la aplicación completa el índice mediante un resumen liviano; letras, reseñas, fuentes y recursos se cargan únicamente al seleccionar una ficha.
- La API de detalle valida el identificador, impide cachear respuestas privadas y evita las consultas masivas que elevaban el consumo de CPU del Worker.
- Se añadieron pruebas de regresión para conservar la paginación inicial, la carga bajo demanda y el límite de campos permitido en la sincronización editorial.

## 2026-08-26

### Estabilización operacional y seguridad

- Se respaldó y sincronizó de forma aditiva el estado operativo local con D1 de producción, preservando el administrador remoto y verificando cero claves foráneas huérfanas.
- La base productiva quedó verificada con 181 alabanzas, 27 integrantes y 4 actividades, incluidas sus secciones y designaciones.
- Los scripts que trabajan con D1 local ahora rechazan selecciones ambiguas y permiten indicar `--database` explícitamente.
- Se añadió una prueba automatizada para impedir que una utilidad opere accidentalmente sobre una base SQLite equivocada.
- Se incorporó limitación de tasa por integrante para creación y edición de alabanzas e importaciones administrativas.
- El arranque productivo evita reconstruir el schema cuando la migración vigente ya está registrada.
- El guardado de designaciones ahora detecta ediciones concurrentes y rechaza una pestaña desactualizada antes de que sobrescriba músicos, voces o distribución de instrumentistas.
- Se añadió una prueba de regresión para comprobar que la revisión es estable y cambia ante una modificación real.
- La generación de imágenes del repertorio se separó del editor principal en un módulo independiente, reduciendo el tamaño y las responsabilidades del componente sin cambiar el diseño visible.
- Se documentaron con precisión las operaciones que conservan designaciones y las dos acciones deliberadamente destructivas: retirar una alabanza o eliminar la actividad completa.

## 2026-08-23

### Investigación himnológica verificable

- Se añadió el flujo editorial `R · Revisar` / `Verificado manualmente` para distinguir propuestas asistidas de información confirmada.
- Las fuentes documentales se guardan por himno con institución, enlace, campos respaldados y notas de discrepancia.
- Las referencias bíblicas admiten múltiples pasajes y se muestran por separado.
- “Cristo, nuestro jefe” se incorporó como piloto pendiente de revisión con tres fuentes de Hymnary.org. Sus datos preexistentes se conservaron y la discrepancia 1900/1903 quedó únicamente documentada para revisión.
- Se estableció la regla de conservación: la investigación asistida solo completa campos vacíos y nunca reemplaza información existente.
- En la ficha, Año pasó al resumen musical superior y las referencias bíblicas al bloque bibliográfico para admitir varios pasajes sin romper la composición.
- Se creó `docs/EDITORIAL_RESEARCH.md` con criterios de evidencia, reglas por campo y trabajo en lotes pequeños.
- Se completó el primer lote de cinco himnos: “A cualquiera parte”, “Al Dios de Abraham, loor”, “Allí en la Cruz”, “Dulce Comunión” y “Santo, Santo, Santo”.
- Solo los tres primeros recibieron referencias bíblicas y contexto porque esos campos estaban vacíos; los otros dos conservaron íntegramente su información previa.
- Se incorporaron 14 fuentes para revisión humana, incluidas autoridades de Hymnary.org, un estudio conservado por la Biblioteca Nacional de Chile y un himnario español usado solo como evidencia comparativa.
- Se completó el segundo lote de cinco himnos: “Cariñoso Salvador”, “Cristo me ayuda por Él a vivir”, “Cuán firme cimiento”, “Cuán glorioso es el cambio” y “Maravillosa gracia”.
- En este lote se completaron únicamente referencias bíblicas e información y contexto, ya que ambos campos estaban vacíos en los cinco registros.
- Se añadieron 15 fuentes de Hymnary.org y se preservaron sin cambios todos los datos bibliográficos anteriores; las diferencias históricas se dejaron como notas pendientes de revisión.
- Se completó el tercer lote: “Noche de paz”, “Oh, qué Amigo nos es Cristo”, “Oh, tu fidelidad”, “Oíd un son en alta esfera” y “Suenen dulces himnos”.
- Como sus campos bibliográficos estaban vacíos, se incorporaron autoría, título original, traducción, año, referencias bíblicas e información y contexto con 11 fuentes de Hymnary.org.
- Se reforzó la carga conservadora para que los lotes de investigación puedan completar créditos normalizados solo cuando el campo local estaba vacío, sin borrar ni reemplazar relaciones existentes.
- Se documentaron por separado las fechas del texto, melodía y traducción, y se marcó la adaptación navideña de “Suenen dulces himnos” para revisión humana específica.
- Se completó el cuarto lote: “Cuando combatido”, “En Jesucristo, mártir de paz”, “En la vergonzosa Cruz”, “Oh, amor de Dios” y “Oh, yo quiero andar con Cristo”, con 10 fuentes documentales.
- Se adoptó lenguaje público general para los nuevos contextos, sin referencias internas a la congregación, al repertorio local o al sistema.
- El visor de “Información y contexto” ahora conserva los saltos de párrafo escritos en la ficha.
- Se completó el quinto lote: “Un día Cristo volverá”, “Sembraré la simiente preciosa”, “Jesús es mi Rey Soberano”, “Lejos de mi Padre Dios” y “Dad loor a Dios”.
- El estado `Verificado manualmente` pasó a ser silencioso en la ficha: desaparecen su insignia y cualquier aviso de revisión, mientras `R · Revisar` continúa visible durante el trabajo pendiente.
- Se añadió una nota documental pública y visualmente secundaria que informa sobre posibles variaciones históricas entre fuentes, ediciones y traducciones.
- Se completó el sexto lote: “Mirad al Salvador”, “Por mí sufrió el Salvador”, “Quieres ser salvo”, “Tan triste y tan lejos” y “Vagaba yo en la oscuridad”, con 10 fuentes documentales.
- Las atribuciones incompletas o divergentes permanecen expresamente abiertas a revisión; no se desarrollaron iniciales ni se asignaron traductores sin evidencia suficiente.
- La nota documental recibió un icono informativo sobrio, mayor tamaño de letra y mejor espaciado para mantenerla legible y visualmente secundaria.
- Se completó el séptimo lote: “El oro y la plata”, “Hay un canto nuevo”, “Hubo Uno”, “En el fondo de mi alma” y “Me hirió el pecado”, con 10 fuentes documentales.
- Se diferenciaron explícitamente autores, responsables de coros y traductores cuando la historia editorial de una versión reúne aportes de distintas personas.
- Las variantes de primera línea y las atribuciones ambiguas quedaron documentadas para revisión sin alterar la letra existente.
- Se completó el octavo lote: “Es Jesucristo mi todo”, “Cuán gloriosa será la mañana”, “El Señor resucitó”, “La diestra del Excelso” y “Alma mía, no delires”, con 9 fuentes documentales.
- Se conservaron vacíos los traductores, fechas o títulos que no podían demostrarse con seguridad, y se preservaron todos los datos preexistentes.
- Las relaciones complejas entre texto original, adaptación española, estribillo y melodía compartida quedaron explicadas para revisión manual sin presentar inferencias como hechos confirmados.
- Se completó el noveno lote: “A nuestro Padre Dios”, “Ando con gozo”, “El Calvario”, “En tinieblas de maldad” y “Oh, Cristo amado”, con 11 fuentes documentales.
- En los himnos conservados principalmente por repertorios metodistas pentecostales se completaron referencias y contexto, pero se dejaron vacíos los créditos y fechas que las fuentes no permiten demostrar.
- La posible relación de “Oh, Cristo amado” con “My Jesus, I Love Thee” se documentó como indicio textual pendiente de revisión, sin convertirla en título original, autoría o traducción confirmada.
- Se completó el décimo lote: “Día de victoria”, “El Cordero Inmolado”, “En horas tristes”, “Salvado, tan gran privilegio” y “Son verdades reveladas”, con 11 fuentes documentales.
- Se incorporó el crédito literal de traducción `W. C. H.` para “Salvado, tan gran privilegio”; su posible desarrollo como Willis Collins Hoover quedó expresamente señalado como hipótesis pendiente y no como identidad confirmada.
- Las fechas de circulación histórica se diferenciaron de las fechas de composición, evitando llenar el campo Año con testimonios que solo demuestran uso del himno.
- Se completó el undécimo lote: “A Ti, oh Dios”, “Con cruel dolor”, “Muchas cosas preciosas”, “Pronto vendrá Jesucristo” y “Un Salvador”, con 11 fuentes documentales.
- Las fechas de grabación o publicación localizadas se conservaron como historia de circulación y no se trasladaron al campo Año; las discrepancias de crédito quedaron abiertas a revisión manual.
- Solo “Pronto vendrá Jesucristo” recibió autoría `Desconocido`, respaldada expresamente por el índice de un segundo himnario; los demás campos no demostrados permanecieron vacíos.
- Se completó el duodécimo lote: “El que habita al abrigo de Dios”, “Su gracia es mayor”, “Un día mi Señor Jesus”, “Conmigo va” y “Jesús es mi salvación”, con 14 fuentes documentales.
- “Su gracia es mayor” recibió autoría, título original y la primera fecha de copyright localizada; la diferencia editorial 2015/2016 quedó señalada para revisión y no se asignó traductor sin una fuente concordante.
- Se preservaron los años existentes de “El que habita al abrigo de Dios” y “Conmigo va”; las discrepancias con himnarios y ediciones fonográficas posteriores se explicaron sin reemplazar los datos.
- Se completó el decimotercer lote: “Grande es tu amor”, “La razón de mi vida”, “Mora en mi vida”, “No me alcanzará la vida” y “Te mereces toda gloria”, con 15 fuentes documentales.
- Los intérpretes y agrupaciones asociados a grabaciones se distinguieron de los autores; ningún crédito colectivo, incompleto o secundario se trasladó a la ficha sin confirmación editorial.
- Las fechas fonográficas de 2009, 2011 y 2018 se conservaron únicamente como antecedentes de circulación y no como fechas de composición.
- Se completó el decimocuarto lote: “Él vive en mí”, “Sin Ti, Señor”, “Sólo Dios lo pudo hacer”, “Sólo en Dios” y “Honra y gloria”, con 14 fuentes documentales.
- Se completó el decimoquinto lote: “Mix Himnos Grata Certeza” y “Vagando en soledad”, con 8 fuentes documentales.
- El mix se trató como una ficha compuesta por dos obras diferentes; los créditos de “Grata certeza” y “Fuente de la vida eterna” quedaron separados en la reseña y las fuentes para no producir una atribución global engañosa.
- Las fechas de grabación o publicación de 1987, 2001 y 2010 se distinguieron de las fechas de composición y no se trasladaron al campo Año sin respaldo editorial.
- Los 73 registros de la categoría Himnos cuentan ahora con referencias bíblicas e información y contexto. Los campos bibliográficos restantes se mantienen vacíos cuando la evidencia disponible no permite completarlos con seguridad.
- Se preservaron las ediciones manuales posteriores realizadas en “Ando con gozo” y “En tinieblas de maldad”; no se restauraron automáticamente sus fuentes ni su estado de revisión.

### Investigación de canciones de Adoración

- Se levantó un inventario inicial de 60 canciones y se mantuvo la política de completar únicamente campos vacíos.
- Se completó el primer lote: “Hermoso nombre”, “Santo por siempre”, “Quien dices que soy”, “No soy yo, sino Cristo en mí” y “Rey de reyes”, con 14 fuentes documentales.
- Las traducciones oficiales publicadas por Hillsong se acreditaron nominalmente; los traductores de “Santo por siempre” y “No soy yo, sino Cristo en mí” permanecen vacíos porque las fuentes consultadas no permiten identificarlos de forma inequívoca.
- Los intérpretes y fechas fonográficas se distinguieron de los autores y copyrights de las composiciones originales.

### Ciclo de vida del repertorio y compases

- Se añadieron las áreas privadas Borradores y Archivo para administradores y coordinadores, separadas de la Papelera.
- Se incorporaron estados visibles, contadores, confirmaciones, información pendiente y acciones reversibles con “Deshacer”.
- Se añadió el campo musical Compás, separado del tempo en BPM.
- Se revisaron 184 PDF de acordes en Google Drive. Se aplicaron 112 compases con etiqueta explícita y coincidencia exacta de título; los casos sin evidencia o sin himno correspondiente quedaron sin modificar.
- El backfill solo completa campos vacíos, verifica ID y título y registra un evento de auditoría.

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
### Segundo lote de investigación de Adoración

- Se documentaron cinco canciones adicionales de la categoría Adoración: “Contempla a Dios”, “Es nuestro Dios”, “Mi esperanza está en Jesús (BT)”, “Grande es tu fidelidad” y “Eres mi respirar”.
- Se añadieron únicamente campos que estaban vacíos, sin reemplazar información existente ni modificar letras.
- Se incorporaron 12 fuentes, referencias bíblicas y reseñas públicas con párrafos separados.
- Los cinco registros quedaron marcados como `R · Revisar` para su validación manual.
- Se conservaron vacíos los datos que no pudieron establecerse de forma inequívoca y se distinguieron autores, intérpretes, fechas de composición y fechas de adaptación.
