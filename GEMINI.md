# Himnodia IBGI — Contexto para Gemini

Antes de realizar cualquier tarea en este proyecto, leer:

@./AGENTS.md
@./docs/PROJECT_STATE.md
@./docs/ARCHITECTURE.md
@./docs/DATABASE.md
@./docs/DESIGN_SYSTEM.md
@./docs/SECURITY.md

## Regla de inicio

No modificar código inmediatamente después de recibir una tarea compleja.

Primero:

1. inspeccionar la implementación existente
2. identificar archivos involucrados
3. comprobar las reglas de AGENTS.md
4. explicar brevemente el plan
5. realizar cambios mínimos

## Regla de preservación

No reescribir componentes funcionales si puede implementarse la tarea
modificando el sistema existente.

No realizar cambios globales de diseño salvo petición explícita.

No eliminar funcionalidad existente.

## Regla de seguridad

Nunca mostrar, copiar, registrar ni modificar secretos reales de archivos
de entorno.

Nunca subir secretos a Git.

## Regla al finalizar

Después de modificar código, informar:

- archivos modificados
- cambios realizados
- pruebas ejecutadas
- errores encontrados
- tareas que queden pendientes