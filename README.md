# Himnodia IBGI

Sistema mobile-first para gestionar repertorio de adoración congregacional, letras, partituras, pistas de ensayo, enlaces de YouTube y permisos de equipo.

## Arquitectura

- React 19 + TypeScript y renderizado compatible con Cloudflare Workers.
- D1/SQLite para usuarios, roles, repertorio y auditoría.
- R2 para partituras y demos de audio.
- Inicio de sesión administrado; Himnodia IBGI no almacena contraseñas.
- Arquitectura headless: la interfaz puede consumir en el futuro WordPress REST API o GraphQL sin rehacer la experiencia visual.

## Integración futura con WordPress

La opción recomendada es mantener Himnodia IBGI como aplicación independiente y usar WordPress como CMS headless mediante un plugin propio. El plugin expondrá tipos `song` y `resource`, validará capacidades de WordPress y emitirá URLs firmadas para archivos privados. Insertar toda la aplicación dentro del tema de WordPress no es recomendable porque acopla seguridad, despliegue y UX al ciclo del tema.

## Seguridad

Autorización siempre en servidor, roles de mínimo privilegio, consultas preparadas, objetos privados, límites de tipo/tamaño en cargas, registro de auditoría, cabeceras de seguridad y caducidad de sesiones. Los restablecimientos de contraseña pertenecen al proveedor de identidad, no a esta aplicación.
