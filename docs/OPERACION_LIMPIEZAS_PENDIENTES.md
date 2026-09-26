# Revisión de limpiezas pendientes

Estado vigente local (2026-09-12): conservación temporal autorizada. Los flujos editoriales y de eliminación de fichas no reciben capacidad de borrado R2; los manifiestos no vacíos se conservan, y solo los vacíos pueden retirarse. No hay borrado automático ni reintento administrativo. Aplica a A01/A09. No publicado.

La ficha o sus enlaces pueden cambiar normalmente; el archivo retirado continúa ocupando almacenamiento. No se duplica el binario por conservarlo ni se convierte en público, y el registro no permite restaurar la ficha por sí solo. Los nombres actuales son queueFileRetention y finalizeEmptyCleanupJob; se retiraron los helpers de borrado y sus parámetros R2, sin banderas latentes ni migración. Se mantienen formatos de manifiesto existentes. Una solicitud repetida de eliminación con archivos devuelve pendiente y no duplica su auditoría.

La eliminación física futura es una función pendiente, no una tarea automática programada: requiere política de retención aprobada, inventario y presupuesto medidos, respaldo y coordinación de todos los escritores de referencias. No basta con esperar un número de días. Los apartados inferiores son evidencia histórica; cuando describen borrado R2 tras lectura, corresponden al diseño sustituido.

El reproductor histórico diagnose-cleanup-race.mjs se retiró al eliminar su función insegura. Lo sustituye cleanup-retention.test.mjs, integrado en la suite: nuevas referencias, manifiestos no vacíos/vacíos/inválidos y ausencia de capacidad R2. El flujo de avatar es independiente y no se cambió. No se eliminó ningún archivo de usuario.

Estado posterior del alta (2026-09-09): la ficha ya no se guarda como borrador intermedio; aparece completa al confirmar el lote D1. Si falla antes del commit no existe ficha recuperable; se conserva el formulario y los archivos pendientes. Si la respuesta es ambigua, revisar catálogo/borradores antes de repetir. Las notas siguientes sobre conservación de una ficha parcial son históricas. El ensayo actual usa D1 emulado/Drizzle, y reemplaza las pruebas simuladas del anterior diseño; no representa una validación HTTP autenticada.

Actualización local 2026-09-09: el POST de alta ya no elimina archivos ni ficha en error. Inicia como borrador y registra claves previstas antes de R2; el lote final publica según intención, registra auditoría y retira el manifiesto. Ante fallo, revisar la ficha indicada en Borradores/catálogo antes de recrearla. Un error de respuesta no prueba que el lote no se haya confirmado. Los archivos pendientes se conservan, con coste de almacenamiento, sin activar reintentos. No requiere migración. Falta cerrar concurrencia sobre el borrador intermedio y QA autenticado. El mapa siguiente describe el hallazgo previo a esta corrección.

## Qué significa un pendiente

El cambio editorial puede haber quedado guardado aunque falle la eliminación posterior de un archivo. No repetir el guardado del himno para intentar limpiar ese archivo. Los manifiestos conservan la intención de limpieza tras el commit de D1.

- `song_file_cleanup_v1:` corresponde a una eliminación de canción.
- `resource_cleanup_v1:` corresponde a recursos retirados o reemplazados.
- Un manifiesto inválido requiere diagnóstico; no se interpreta como una lista vacía.

## Revisión administrativa

1. Abrir `/admin/limpiezas` con una cuenta administradora. La página realiza lecturas y no llama a R2.
2. Recorrer las páginas, de hasta 20 registros, y registrar el identificador, cantidad de archivos y cantidad protegida. La ausencia de pendientes no certifica que no existan archivos huérfanos.
3. Confirmar que la operación editorial original quedó guardada. Si existe un conflicto de revisión, resolver ese conflicto por el flujo editorial; no borrar manifiestos para ocultarlo.
4. Si hay archivos protegidos, conservarlos. La comprobación incluye recursos, materiales de estudio y el prefijo de avatares `profiles/`.
5. Si el manifiesto es inválido, conservar su contenido y registrar el caso para reparación revisada. No ejecutar claves extraídas parcialmente.
6. Incluso con cero referencias detectadas, conservar el pendiente hasta disponer de un reintento que controle referencias concurrentes. Una restauración o importación puede introducir una referencia después de la lectura.

## Condiciones para habilitar un reintento futuro

Diagnóstico reproducido el 2026-09-08 mediante `scripts/diagnose-cleanup-race.mjs`: el helper real recibe cero referencias, un escritor simulado añade una antes del borrado y el objeto ficticio desaparece aunque siga referenciado. El helper devuelve éxito. No hubo DB, red ni objetos reales. Es un reproductor de una brecha conocida, no una prueba de seguridad aprobada ni evidencia de un incidente productivo; deliberadamente queda fuera de la suite de regresión positiva.

No resolver añadiendo únicamente otra consulta: seguiría existiendo un intervalo antes de R2. Opciones a revisar: aplazar el borrado físico conservando manifiestos, o un protocolo de reserva de claves respetado por todos los escritores/restauraciones/importaciones. La segunda opción requiere inventariar todos los caminos de escritura y posiblemente migración. La primera cambia la política de retención y debe explicitar almacenamiento pendiente. No se ha activado ninguna opción ni el reintento administrativo.

- Operación autorizada y acotada a identificadores concretos, con respaldo y resultado verificable.
- Protección contra una nueva referencia entre la comprobación y la eliminación de R2; la implementación actual no resuelve esa ventana.
- Reintento idempotente que conserve lo que falló y solo retire el manifiesto cuando todas sus claves estén resueltas.
- Evidencia de commit, error parcial y estado final sin registrar secretos ni contenido privado.
- Pruebas con restauración/importación concurrente, archivos compartidos, fallo de R2, manifiesto inválido y reintento repetido.

## Fuera del alcance de esta revisión

### Mapa de recorridos revisados (2026-09-09)

| Recorrido | Comportamiento observado | Límite / tratamiento pendiente |
| --- | --- | --- |
| POST de canciones | Sube claves UUID, inserta recursos secuencialmente; en error borra R2 antes de eliminar la canción | No usa manifiesto. Si falla la eliminación D1 queda una referencia rota. Prioridad alta: recuperación durable y publicación solo al completar el alta. |
| PATCH de canciones | Sube claves UUID y guarda recursos mediante lote condicionado; usa limpieza compartida | Persiste la ventana entre lectura de referencias y borrado físico. |
| Eliminación definitiva | Guarda manifiesto y elimina registro antes de limpiar objetos | Comparte la misma ventana de concurrencia; no habilitar reintento administrativo. |
| Avatar | Escribe/elimina su clave `profiles/` desde la ruta de perfil | Flujo independiente; no incluir en limpieza de recursos musicales. |
| Generadores de seed local/productivo | Generan recursos con `object_key = NULL` y enlace externo | No crean referencias R2 en los recorridos inspeccionados; no se ejecutaron. |
| `sync-private-data.mjs` | Reemplaza todos los recursos locales desde un respaldo histórico y usa claves NULL | Script específico de 179 canciones, no sincronizador general; no ejecutarlo como mantenimiento. |

El reproductor anterior `scripts/diagnose-song-create-cleanup.mjs` confirmó el orden R2 → D1 y referencia rota; se retiró al corregir ese catch. Lo sustituye `scripts/song-create-recovery.test.mjs`: siete pruebas aisladas del cuerpo real, con red/DB simuladas, para publicación diferida, cuatro fallos y dos éxitos. No demuestra un incidente en producción ni sustituye pruebas de integración de la ruta completa. El inventario no certifica scripts externos, restauraciones manuales ni herramientas fuera del repositorio.

Las subidas abandonadas antes de crear el manifiesto necesitan un inventario separado. No deducir que un objeto R2 es prescindible solo porque no aparece en esta pantalla. El respaldo de D1 tampoco constituye un respaldo de objetos R2 o sesiones Supabase.
