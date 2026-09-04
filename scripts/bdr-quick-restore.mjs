#!/usr/bin/env node

/**
 * Himnodia IBGI - Local Quick Restore CLI
 * Strictly local, offline, isolated SQLite restore tool.
 *
 * Usage:
 *   node scripts/bdr-quick-restore.mjs --sql <path-to-sql> [--manifest <path-to-manifest>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { quickRestoreLocal } from '../lib/bdr/local/quick-restore.ts';
import { captureLocalSqlArtifact } from '../lib/bdr/local/capture-local.ts';

function printUsageAndExit(code = 1) {
  console.log(`
Uso:
  node scripts/bdr-quick-restore.mjs --sql <ruta-al-sql> [--manifest <ruta-al-manifest>]

Reglas:
  - Exclusivamente archivos locales.
  - Rechaza URLs remotas (http://, https://, r2://, etc.).
  - No accede a servicios externos ni a Cloudflare.
`);
  process.exit(code);
}

function validateLocalPath(rawPath, paramName) {
  if (!rawPath || typeof rawPath !== 'string') {
    console.error(`Error: Parámetro ${paramName} requerido.`);
    printUsageAndExit(1);
  }

  const trimmed = rawPath.trim();
  if (/^https?:\/\//i.test(trimmed) || /^r2:\/\//i.test(trimmed) || /^\/\//.test(trimmed)) {
    console.error(`Error de seguridad: ${paramName} rechaza rutas remotas o URLs: "${trimmed}"`);
    process.exit(1);
  }

  const resolved = path.resolve(trimmed);
  if (!fs.existsSync(resolved)) {
    console.error(`Error: Archivo no encontrado en ${paramName}: "${resolved}"`);
    process.exit(1);
  }

  const stat = fs.statSync(resolved);
  if (!stat.isFile()) {
    console.error(`Error: ${paramName} no es un archivo regular: "${resolved}"`);
    process.exit(1);
  }

  return resolved;
}

async function main() {
  const args = process.argv.slice(2);
  let sqlPath = null;
  let manifestPath = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--sql' && i + 1 < args.length) {
      sqlPath = args[++i];
    } else if (args[i] === '--manifest' && i + 1 < args.length) {
      manifestPath = args[++i];
    } else if (args[i] === '--help' || args[i] === '-h') {
      printUsageAndExit(0);
    }
  }

  if (!sqlPath) {
    console.error('Error: Debe especificar --sql <ruta>');
    printUsageAndExit(1);
  }

  const validatedSqlPath = validateLocalPath(sqlPath, '--sql');

  let manifest;
  if (manifestPath) {
    const validatedManifestPath = validateLocalPath(manifestPath, '--manifest');
    manifest = JSON.parse(fs.readFileSync(validatedManifestPath, 'utf8'));
  } else {
    console.log('Generando Capture Manifest local sobre demanda...');
    const now = new Date().toISOString();
    manifest = await captureLocalSqlArtifact({
      sqlPath: validatedSqlPath,
      environment: 'local',
      database: 'himnodia-local',
      backupType: 'DAILY',
      scheduledAt: now,
      startedAt: now,
      completedAt: now,
      jobAttemptId: 'att-00000000-0000-4000-8000-000000000001',
      attemptNumber: 1,
      sourceCommit: null,
      workerVersion: null,
    });
  }

  console.log(`Iniciando Quick Restore aislado sobre: ${validatedSqlPath}`);
  const result = await quickRestoreLocal({
    sqlPath: validatedSqlPath,
    captureManifest: manifest,
  });

  console.log('\n================ RESULTADOS QUICK RESTORE ================');
  console.log(`Estado:           ${result.record.state}`);
  console.log(`Verification ID:  ${result.record.verificationId}`);
  console.log(`Duración:         ${result.record.durationMs} ms`);
  console.log('\nChecks detallados:');
  for (const check of result.detailedChecks) {
    const icon = check.passed ? '✓ PASSED' : '✗ FAILED';
    console.log(`  [${icon}] ${check.id}${check.details ? ` - ${check.details}` : ''}`);
  }

  if (result.record.state !== 'VERIFIED') {
    console.error(`\nFALLÓ Quick Restore: ${result.record.failureReason}`);
    process.exit(1);
  } else {
    console.log('\nQuick Restore exitoso y verificado.');
  }
}

main().catch((err) => {
  console.error('Error inesperado en Quick Restore CLI:', err);
  process.exit(1);
});
