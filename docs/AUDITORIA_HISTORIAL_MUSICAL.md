# Himnodia IBGI — Registro y Auditoría del Historial Musical

**Fecha de ejecución:** 02 de septiembre de 2026
**Entorno de base de datos:** Cloudflare D1 (`himnodia-ibgi-production`)
**Fuente canónica de imágenes:** archivo histórico local de imágenes de repertorios del ministerio de música (almacenamiento privado fuera del repositorio).

---

## 1. Resumen de la Operación

- **Total de imágenes procesadas:** 114 archivos JPEG.
- **Rango temporal:** 05 de octubre de 2025 al 30 de agosto de 2026.
- **Cultos identificados:** 41 fechas.
- **Cultos cargados a producción en Fase 2:** 26 cultos generales (IDs 21 al 46).
- **Actividades preexistentes conservadas intactas:** IDs 1, 2, 3, 5, 7, 8, 9, 10 y 12.
- **Cultos pendientes de resolución editorial:** 11 fechas.

---

## 2. Respaldo Previo y Reversibilidad

Antes de realizar cualquier inserción en Cloudflare D1, se extrajo un respaldo JSON completo de todas las tablas operativas de producción:

- **Archivo de respaldo:** `backups/backup-produccion-operativo-2026-09-02T12-59-24-436Z.json`
- **Comando de reversión atómica (si fuese requerido):**
  ```sql
  DELETE FROM ministry_events WHERE id BETWEEN 21 AND 46;
  ```
  *(Por `ON DELETE CASCADE`, esto retira todas las secciones, canciones y asignaciones de esos 26 cultos sin tocar el catálogo ni los usuarios).*

---

## 3. Estado de Producción Post-Carga

| Tabla | Registros Previos | Nuevos Registros | Total Actual |
| :--- | :---: | :---: | :---: |
| `ministry_events` | 9 | +26 | **35** |
| `event_sections` | 30 | +106 | **136** |
| `event_songs` | 32 | +200 | **232** |
| `event_assignments` | 45 | +278 | **323** |
| `event_song_assignments` | 100 | 0 (en lote 1) | **100** |
| `event_song_settings` | 32 | 0 (en lote 1) | **32** |

---

## 4. Detalle de los 26 Cultos Incorporados (IDs 21–46)

1. **ID 21 (2025-10-05):** 4 secciones, 7 alabanzas, 15 puestos en distribución.
2. **ID 22 (2025-10-26):** 4 secciones, 7 alabanzas, 14 puestos en distribución.
3. **ID 23 (2025-11-02):** 4 secciones, 7 alabanzas, 13 puestos en distribución.
4. **ID 24 (2025-11-09):** 5 secciones, 6 alabanzas, 13 puestos en distribución.
5. **ID 25 (2025-11-15):** 4 secciones, 7 alabanzas, 11 puestos en distribución.
6. **ID 26 (2025-11-23):** 4 secciones, 7 alabanzas, 15 puestos en distribución.
7. **ID 27 (2025-11-30):** 5 secciones, 8 alabanzas, 15 puestos en distribución.
8. **ID 28 (2025-12-13):** 4 secciones, 7 alabanzas, 12 puestos en distribución.
9. **ID 29 (2025-12-28):** 4 secciones, 7 alabanzas, 15 puestos en distribución.
10. **ID 30 (2026-03-15):** 3 secciones, 7 alabanzas, 7 puestos en distribución.
11. **ID 31 (2026-03-29):** 4 secciones, 7 alabanzas, 8 puestos en distribución.
12. **ID 32 (2026-04-05):** 5 secciones, 9 alabanzas, 9 puestos en distribución.
13. **ID 33 (2026-04-12):** 4 secciones, 7 alabanzas, 10 puestos en distribución.
14. **ID 34 (2026-04-19):** 4 secciones, 7 alabanzas, 9 puestos en distribución.
15. **ID 35 (2026-04-26):** 4 secciones, 9 alabanzas, 12 puestos en distribución.
16. **ID 36 (2026-05-10):** 4 secciones, 7 alabanzas, 11 puestos en distribución.
17. **ID 37 (2026-05-17):** 4 secciones, 8 alabanzas, 10 puestos en distribución.
18. **ID 38 (2026-05-24):** 4 secciones, 8 alabanzas, 8 puestos en distribución.
19. **ID 39 (2026-06-07):** 5 secciones, 10 alabanzas, 11 puestos en distribución.
20. **ID 40 (2026-06-14):** 4 secciones, 8 alabanzas, distribución pendiente (por fecha en imagen).
21. **ID 41 (2026-06-21):** 4 secciones, 8 alabanzas, 11 puestos en distribución.
22. **ID 42 (2026-06-28):** 4 secciones, 8 alabanzas, 10 puestos en distribución.
23. **ID 43 (2026-07-05):** 3 secciones, 8 alabanzas, 8 puestos en distribución.
24. **ID 44 (2026-07-12):** 4 secciones, 8 alabanzas, 11 puestos en distribución.
25. **ID 45 (2026-07-26):** 4 secciones, 8 alabanzas, 10 puestos en distribución.
26. **ID 46 (2026-08-02):** 4 secciones, 10 alabanzas, 10 puestos en distribución.

---

## 5. Casos Pendientes de Decisión Editorial

1. **`2025-10-12`**: Solo existe imagen de distribución y designación (falta la imagen del programa).
2. **`2025-12-07`**: Falta la imagen del programa de repertorio.
3. **`2025-12-21`**: Contiene el *Mix Nos ha nacido un niño* (no catalogado).
4. **`2026-03-08`**: Solo existe imagen de designación musical.
5. **`2026-03-22`**: Título de alabanza en doble línea (`- FA#m)`).
6. **`2026-05-03`**: Medley *Grata certeza - Fuente de la vida eterna*.
7. **`2026-05-31`** y **`2026-07-19`**: Contienen *Somos iglesia* (no catalogada).
8. **`2026-06-06`**: Imagen de distribución con texto `DOM 06 JUN` (enviada para el 14 de junio).
9. **`2026-07-18`**: Imagen de distribución con texto `DOM 18 JUL` (enviada para el 19 de julio).
10. **`2026-08-15`**: Conferencia de 3 bloques con códigos de 3 letras (`JAI`, `ELY`, `PAB`, `DAV`, `CON`, `PB`).
11. **`2026-08-09`, `2026-08-16`, `2026-08-23`, `2026-08-30`**: Preexistentes en producción (IDs 12, 5, 2 y 1).
