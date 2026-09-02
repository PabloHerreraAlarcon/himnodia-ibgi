# Himnodia IBGI — Sistema de diseño

Última revisión técnica: 2026-09-02

## Visión

Himnodia debe transmitir:

- reverencia
- claridad
- orden
- belleza
- sobriedad
- confianza
- musicalidad
- facilidad de uso

La interfaz debe sentirse moderna sin convertirse en una aplicación SaaS
corporativa genérica.

---

## Principio principal

El contenido musical e himnológico es el protagonista.

La interfaz debe ayudar a encontrar información rápidamente y desaparecer
visualmente cuando no sea necesaria.

---

## Mobile first

Diseñar primero para teléfonos.

Posteriormente adaptar a:

- tablet
- laptop
- escritorio

Los músicos probablemente utilizarán el sistema durante:

- ensayos
- preparación
- cultos
- reuniones

Por eso la información importante debe poder consultarse rápidamente.

---

## Navegación

La navegación debe:

- ser evidente
- requerir pocos pasos
- funcionar con pantalla táctil
- evitar menús excesivamente profundos

---

## Tarjetas

Las tarjetas de canciones deben priorizar:

1. título
2. información musical relevante
3. autoría cuando corresponda
4. temática
5. acciones importantes

Evitar exceso de badges, iconos o decoraciones.

---

## Tipografía

Priorizar:

- excelente legibilidad
- jerarquía clara
- tamaños cómodos en móvil
- contraste suficiente

Evitar:

- textos excesivamente pequeños
- pesos tipográficos innecesarios
- encabezados gigantes sin función

### Escala vigente

- Reservar los `10px` para microetiquetas compactas, principalmente en mayúsculas.
- Mantener navegación, ayudas y controles funcionales normalmente entre `11px` y `13px`.
- Mostrar las letras principales de las alabanzas a `15px`, con interlineado cercano a `1.6`.
- No reducir texto para forzarlo dentro de una sola línea; preferir espacio, ajuste de línea o una composición responsiva.

---

## Espaciado

Usar espaciado consistente.

La interfaz debe tener aire, pero no desperdiciar espacio en teléfonos.

### Ancho y alineación

- En escritorio, los pasos del constructor de actividades usan un contenedor centrado de hasta `1200px`.
- Programa, designaciones, distribución y vista para compartir deben conservar los mismos bordes laterales.
- En tablet y móvil, el contenido utiliza el ancho disponible con relleno responsivo y sin desplazamiento horizontal accidental.
- Las vistas de impresión pueden retirar este límite cuando el formato del documento lo requiera.

---

## Botones

Los botones principales deben ser fáciles de tocar.

Evitar múltiples botones primarios compitiendo en una misma pantalla.

Las acciones destructivas deben diferenciarse claramente.

---

## Formularios

Cada campo debe tener:

- etiqueta clara
- validación comprensible
- error específico
- estado de carga cuando corresponda

No utilizar placeholders como único identificador del campo.

---

## Estados

Diseñar explícitamente:

- loading
- empty
- error
- success
- disabled

No dejar pantallas en blanco mientras cargan datos.

---

## Accesibilidad

Mantener:

- contraste adecuado
- navegación comprensible
- botones con etiquetas
- zonas táctiles suficientes
- foco visible cuando corresponda

No depender únicamente del color para comunicar significado.

---

## Diseño religioso

La identidad de una iglesia reformada debe expresarse mediante:

- sobriedad
- orden
- contenido
- reverencia
- claridad

No mediante:

- ornamentos religiosos excesivos
- clichés visuales
- iconografía innecesaria
- efectos dramáticos
