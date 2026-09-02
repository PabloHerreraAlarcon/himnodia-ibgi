import assert from 'node:assert/strict';
import test from 'node:test';
import { readJsonRecord } from '../lib/http-json.ts';

test('tolera respuestas vacías sin mostrar errores técnicos al usuario', async () => {
  assert.deepEqual(await readJsonRecord(new Response('', { status: 500 })), {});
});

test('conserva respuestas JSON válidas', async () => {
  assert.deepEqual(await readJsonRecord(new Response(JSON.stringify({ message: 'Guardado' }))), { message: 'Guardado' });
});
