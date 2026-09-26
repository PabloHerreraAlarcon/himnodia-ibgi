# SaaS: aislamiento y conservación de archivos

Estado: diseño de piloto, 2026-09-12. No habilita una segunda iglesia ni modifica producción.

## Base observada y dirección

El código es de una instalación: getDb utiliza env.DB; recursos usan env.FILES; getAccessContext resuelve rol en users sin contexto de iglesia. La página de pendientes exige administrador, pero lista todos los manifiestos de la base suministrada. Esto NO es aislamiento multiiglesia en una base compartida.

Dirección registrada para el piloto: un solo código/versionado; despliegue y D1 separados por iglesia. IBGI será la primera instalación, no un fork. Preferir bucket privado independiente por instalación en el piloto: un prefijo compartido exige controles adicionales en todos los accesos y no constituye por sí solo una frontera de seguridad. Este documento no crea infraestructura ni decide facturación.

## Límites de acceso

| Actor | Alcance propuesto |
| --- | --- |
| Músico | Recursos vigentes autorizados de su instalación; sin pantalla de retención |
| Coordinador | Edición y aviso de recurso retirado conservado; sin borrado físico |
| Administrador de iglesia | Pendientes de la D1 de su instalación; sin acceso global |
| Operador del servicio | Identidad/función separada del admin de iglesia; acceso de soporte justificado y auditado, no acceso privado global implícito |

La identidad autenticada no basta para pertenecer a otra iglesia: comprobar membresía activa en la base de destino. El rol de A no debe transferirse a B. Las invitaciones por correo, cookies, dominios de autenticación/callback y recuperación necesitan una revisión específica antes del piloto. Nunca elegir DB/bucket desde un parámetro de consulta, cabecera o cuerpo no confiable; bindings fijados por despliegue y dominios explícitos. Un hostname desconocido no debe caer en IBGI como alternativa.

## Pantalla de conservación

Ya existe una revisión administrativa paginada de solo lectura. Evolución propuesta: fecha de retiro, fecha mínima de revisión (+30 días), motivo, origen cuando esté documentado, tamaño cuando se conozca y estado. No inventar metadatos de registros antiguos: marcar antigüedad desconocida y comenzar el plazo con activación autorizada. No mostrar tamaño cero si no se conoce.

Sin métricas globales ni datos de otras iglesias en esta pantalla. Abrirla no genera un inventario R2 completo: metadatos persistidos y páginas acotadas. No incluir botón de restauración sin información suficiente para reconstruir el vínculo; no habilitar borrado mientras falte coordinación segura.

## Separar tres responsabilidades

1. Catálogo canónico común: producto/propiedad distinta, permisos y derechos por validar. Una iglesia no elimina un objeto común.
2. Datos privados de iglesia: adaptaciones, recursos, notas, repertorios, asistencia y registros de retención en su instalación.
3. Historia de uso: no depende del archivo físico. La vista actual de Alabanzas filtra catálogo activo; pendiente separar esa vista del historial completo antes de cambiar sus métricas.

No compartir recursos mediante claves R2 copiadas entre instalaciones. Una futura referencia al catálogo común necesita ID/origen explícitos y una política de propiedad; no inferir propiedad a partir del nombre de un archivo.

## Puertas de implementación

- P0: mantener retención sin borrado físico, permisos actuales y formatos; terminado localmente, QA de interfaz pendiente.
- P1: demo aislada con dos instalaciones ficticias, mismos IDs y usuarios con roles distintos; no copiar información productiva. Validar que A no lee/escribe B por ID, sesión, URL de recurso, cursor, invitación o dominio.
- P2: resolver identidad/cookies/invitaciones y configuración segura por instalación; presupuesto D1/R2/Workers y despliegue reproducible desde el mismo código. No desplegar aún.
- P3: formalizar historial estadístico frente a catálogo activo y probar archivo/restauración sin pérdida de interpretaciones.
- P4: agregar metadatos de 30 días con compatibilidad revisada y pantalla acotada; cambio de persistencia requiere revisión explícita antes de datos existentes.
- P5: diseñar coordinación de referencias para eliminación física y recuperación ante fallos. Treinta días no autoriza eliminación. Publicación separada con respaldo, pruebas y reversión.

## Evidencia y límites

cleanup-retention.test.mjs prueba listCleanupReview real sobre dos SQLite en memoria, IDs de trabajo iguales y contenidos/referencias distintos. Comprueba selección por binding y ausencia de mutaciones. No prueba sesiones, dominios, R2 desplegado, configuración de Cloudflare ni aislamiento de otras rutas. No constituye certificación SaaS.
