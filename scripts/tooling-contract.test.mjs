import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import test from 'node:test';

const pkg=JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8'));
test('el mínimo de Node admite los hooks síncronos usados por pruebas de rutas',()=>{
  assert.equal(typeof registerHooks,'function');
  const minimum=/^>=(\d+)\.(\d+)\.(\d+)$/.exec(pkg.engines.node);
  assert.ok(minimum,'Mantener un mínimo explícito o adaptar esta validación');
  const [,major,minor]=minimum.map(Number);
  assert.ok(major>22||(major===22&&minor>=15));
});

test('el control común incluye regresiones y D1/R2; CI usa ese mismo control',()=>{
  const stages=pkg.scripts.check.split(' && ');
  assert.deepEqual(stages,['pnpm run lint','pnpm run test','pnpm run test:remediation',
    'pnpm run test:remediation-integration','pnpm run typecheck','pnpm run build']);
  const workflow=readFileSync(new URL('../.github/workflows/quality.yml',import.meta.url),'utf8');
  assert.match(workflow,/pnpm install --frozen-lockfile/);
  assert.match(workflow,/run: pnpm run check/);
  assert.match(workflow,/contents: read/);
});

test('contrato de herramientas y dependencias: gestor congelado y límites de runtime',()=>{
  assert.equal(pkg.packageManager, 'pnpm@11.19.0');
  assert.ok(pkg.dependencies.next, 'next declarado en dependencies para tipado/shims');
  assert.ok(pkg.devDependencies.vinext, 'vinext es el motor de empaquetado para Cloudflare Workers');
  const wrangler = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  assert.match(wrangler, /"compatibility_flags":\s*\[\s*"nodejs_compat"\s*\]/);
  assert.match(wrangler, /"binding":\s*"DB"/);
  assert.match(wrangler, /"binding":\s*"FILES"/);
});
