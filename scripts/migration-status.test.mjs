import test from 'node:test';
import assert from 'node:assert/strict';
import { migrationStatusMessage } from './migration-readiness.mjs';

test('estado de migración comunica bloqueo sin reparación automática', () => {
  const message=migrationStatusMessage({checksPassed:false,issues:['Aplicación no registrada: 0022_active_songs_title_index.sql']});
  assert.match(message,/Base no lista/);
  assert.match(message,/No aplicar ni generar migraciones automáticamente/);
});

test('estado listo comunica solo preflight', () => {
  assert.equal(migrationStatusMessage({checksPassed:true,issues:[]}), 'Metadatos de 0019–0022 verificados; faltan las demás validaciones de compatibilidad y despliegue.');
});
