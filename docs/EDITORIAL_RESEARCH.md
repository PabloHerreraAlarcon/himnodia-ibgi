# Himnodia IBGI — Protocolo de investigación himnológica

Última revisión: 2026-08-23

## Alcance inicial

Este protocolo se aplica primero a las canciones clasificadas como `hymn`. El catálogo local contiene 73 himnos activos. La investigación no autoriza a modificar letras ni a declarar como ciertos datos que no estén respaldados.

## Principio editorial

La investigación asistida produce **propuestas documentadas**. Solo puede completar campos vacíos. Nunca reemplaza un nombre, autor, título original, traductor, año, referencia, reseña u otro dato que ya exista, aunque una fuente parezca contradecirlo. La discrepancia se registra en las notas de la fuente para que el propietario decida posteriormente.

Las fuentes se conservan independientemente de los datos bibliográficos. Añadir fuentes a una ficha ya completa no autoriza a cambiar sus campos.

## Jerarquía de fuentes

1. Edición primaria escaneada del himnario o publicación original.
2. Autoridad himnológica institucional, como Hymnary.org o un diccionario especializado.
3. Himnarios denominacionales con ficha editorial identificable.
4. Biografías institucionales, archivos, bibliotecas y editoriales.
5. Fuentes secundarias, solo para contexto y nunca como único respaldo de una fecha o atribución controvertida.

Cada enlace debe indicar qué campos respalda y registrar cualquier discrepancia. Un resultado de búsqueda, un video sin ficha editorial o una página que reproduce datos sin citar su origen no basta por sí solo.

## Reglas por campo

### Autoría

- Diferenciar autor del texto, compositor, traductor, adaptador y arreglista.
- No incluir al compositor dentro de la autoría textual.
- Conservar el nombre canónico documentado y registrar variantes en las notas de la fuente.
- Si la autoría ya está escrita en Himnodia, no corregirla automáticamente; documentar la posible diferencia en la fuente.

### Título original

- Distinguir título del texto, primera línea y nombre de la melodía.
- Si una obra se conoce por su primera línea, conservar el título de autoridad y explicarlo en el contexto.

### Traducción

- Usar `Anónimo` únicamente cuando una fuente lo atribuya expresamente de ese modo.
- Usar `Desconocido` cuando no se haya encontrado una atribución suficiente.
- No deducir el traductor a partir del himnario que publica la versión.

### Año

- Preferir la primera publicación comprobable del texto.
- No confundir año de composición, melodía, traducción o edición de un himnario.
- Si existen fechas incompatibles, explicar la discrepancia y mantener el estado pendiente.

### Referencias bíblicas

- La interfaz permite varias referencias por himno y las conserva separadas por punto y coma.
- Registrar preferentemente pasajes asociados por una autoridad editorial.
- Si una referencia es una relación interpretativa propuesta por el equipo, indicarlo en el contexto y no presentarla como dato de la fuente.

### Sobre el himno

- Separar hechos documentados de interpretación temática.
- Indicar incertidumbres con lenguaje explícito.
- No narrar una historia de origen si no existe evidencia documental.
- Cuando no haya historia puntual, describir de manera sobria el contexto del texto, su publicación, su traducción y sus temas, citando las fuentes.
- Si “Sobre el himno” ya contiene información, conservarla íntegramente y limitar el trabajo a añadir fuentes para su verificación.

## Flujo de trabajo

1. Seleccionar un lote pequeño, recomendado de 3 a 5 himnos.
2. Confirmar que la versión de la letra corresponde a la obra investigada.
3. Buscar por título español, primera línea, título original y autor conocido.
4. Contrastar al menos dos evidencias cuando haya fechas, nombres o traducciones dudosas.
5. Completar únicamente los campos vacíos y registrar los enlaces utilizados.
6. Revisar visualmente la ficha y comprobar que no se alteraron letras ni recursos.
7. El propietario abre las fuentes y decide si verifica, corrige o mantiene pendiente el registro.
8. Solo después se inicia el siguiente lote.

## Caso piloto: Cristo, nuestro jefe

El piloto documenta una discrepancia real: la autoridad del texto inglés titula la obra `Forward` y la fecha en 1900, mientras la ficha existente de Himnodia conserva `Christ, Our Mighty Captain`, 1903 y traductor desconocido. De acuerdo con la regla de conservación, esos datos y la reseña preexistente permanecen intactos. Solo se añadieron las referencias bíblicas que estaban vacías y tres fuentes.

## Auditoría

Las altas y ediciones siguen registrándose en `audit_log`. La carga inicial del piloto usa la acción `hymn.research_draft_added`. Las fuentes se almacenan en `song_research_sources` y se eliminan en cascada únicamente si el himno se elimina definitivamente.

### Lotes documentales de adoración

Los nueve lotes se exportan desde `lib/worship-research-batches.ts`. Los lotes 5–9 se conservan deliberadamente como fuentes editoriales y no forman parte del bundle normal del Worker. Para aplicar un lote en una ventana controlada se utiliza `scripts/apply-research-batch.mjs --worship-batch <1-9> --local` y, solamente después de respaldo y validación, la variante `--remote`. La operación completa únicamente campos vacíos, evita duplicar fuentes y registra el resultado en `app_meta` y `audit_log`.
