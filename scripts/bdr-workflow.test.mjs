import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const WORKFLOW_PATH = path.resolve('.github/workflows/bdr-dry-run.yml');
const DRY_RUN_SCRIPT_PATH = path.resolve('scripts/bdr-synthetic-dry-run.mjs');
const FIXTURE_PATH = path.resolve('scripts/fixtures/bdr/himnodia-valid.sql');

test('BDR Workflow: 1. workflow definition file exists and is non-empty', () => {
  assert.equal(fs.existsSync(WORKFLOW_PATH), true, 'Workflow file must exist');
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');
  assert.ok(content.length > 50, 'Workflow file must not be empty');
});

test('BDR Workflow: 2. triggers are strictly restricted to workflow_dispatch', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  // Must have workflow_dispatch
  assert.match(content, /workflow_dispatch:/, 'Must contain workflow_dispatch');

  // Must NOT have scheduled or automated triggers
  assert.doesNotMatch(content, /schedule:/i, 'Must not contain schedule trigger');
  assert.doesNotMatch(content, /pull_request:/i, 'Must not contain pull_request trigger');
  assert.doesNotMatch(content, /pull_request_target:/i, 'Must not contain pull_request_target trigger');
  assert.doesNotMatch(content, /\bpush:\s*/i, 'Must not contain push trigger');
});

test('BDR Workflow: 3. permissions are strictly read-only contents', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  assert.match(content, /permissions:\s*\n\s*contents:\s*read/, 'Must declare contents: read permissions');
  assert.doesNotMatch(content, /contents:\s*write/, 'Must not declare write permissions');
  assert.doesNotMatch(content, /actions:\s*write/, 'Must not declare actions write');
  assert.doesNotMatch(content, /id-token:\s*write/, 'Must not request OIDC id-token write in dry run');
});

test('BDR Workflow: 4. concurrency and timeout are configured properly', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  assert.match(content, /concurrency:\s*\n\s*group:\s*himnodia-bdr-synthetic-dry-run/, 'Must configure concurrency group');
  assert.match(content, /cancel-in-progress:\s*false/, 'Must not cancel in-progress runs');
  assert.match(content, /timeout-minutes:\s*10/, 'Must define a timeout of 10 minutes');
  assert.match(content, /runs-on:\s*ubuntu-latest/, 'Must use managed ubuntu-latest runner');
});

test('BDR Workflow: 5. all external GitHub Actions are pinned to full 40-character commit SHAs', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  // Find all uses: directives
  const usesLines = content
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.startsWith('uses:'));

  assert.ok(usesLines.length >= 2, 'Should use at least checkout and setup-node');

  for (const line of usesLines) {
    const actionRef = line.replace(/^uses:\s*/, '').split('#')[0].trim();
    const [actionName, ref] = actionRef.split('@');

    assert.ok(ref, `Action ${actionName} must have a reference: ${line}`);
    assert.match(
      ref,
      /^[0-9a-f]{40}$/i,
      `Action ${actionName} must be pinned to a 40-char commit SHA, got: ${ref}`
    );
    assert.doesNotMatch(ref, /^v\d+/i, `Action ${actionName} must not use mutable tag: ${ref}`);
  }

  // Explicitly check checkout and setup-node
  assert.match(content, /actions\/checkout@11bd71901bbe5b1630ceea73d27597364c9af683/, 'Checkout must match pinned SHA');
  assert.match(content, /actions\/setup-node@39370e3970a6d050c480ffad4ff0ed5d70ddaa03/, 'Setup-node must match pinned SHA');
});

test('BDR Workflow: 6. negative test — zero cloud access, zero credentials, zero uploads', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  // Prohibited cloud CLI commands and tokens
  const prohibitedPatterns = [
    /wrangler\s+d1/i,
    /wrangler\s+r2/i,
    /CLOUDFLARE_API_TOKEN/i,
    /CLOUDFLARE_ACCOUNT_ID/i,
    /AWS_ACCESS_KEY/i,
    /AWS_SECRET/i,
    /R2_ACCESS_KEY/i,
    /curl\s+/i,
    /secrets\./i,
    /actions\/upload-artifact/i,
  ];

  for (const pattern of prohibitedPatterns) {
    assert.doesNotMatch(
      content,
      pattern,
      `Workflow must NOT contain prohibited cloud/credential pattern: ${pattern}`
    );
  }
});

test('BDR Workflow: 7. synthetic dry run script exists, uses synthetic fixture and no production', () => {
  assert.equal(fs.existsSync(DRY_RUN_SCRIPT_PATH), true);
  assert.equal(fs.existsSync(FIXTURE_PATH), true);

  const scriptContent = fs.readFileSync(DRY_RUN_SCRIPT_PATH, 'utf8');
  assert.match(scriptContent, /himnodia-valid\.sql/, 'Must reference synthetic fixture');
  assert.match(scriptContent, /environment:\s*['"]synthetic['"]/, 'Environment must be synthetic');
  assert.doesNotMatch(scriptContent, /environment:\s*['"]production['"]/, 'Must never set production environment');
});

test('BDR Workflow: 8. synthetic dry run script executes successfully and passes all 9 checks', () => {
  const stdout = execFileSync('node', [DRY_RUN_SCRIPT_PATH], {
    encoding: 'utf8',
    env: { ...process.env, GITHUB_STEP_SUMMARY: '' },
  });

  assert.match(stdout, /SYNTHETIC DRY RUN EXITOSO: VERIFIED \(9\/9 PASSED\)/);
  assert.match(stdout, /\[✓\] ARTIFACT_EXISTS\s+PASSED/);
  assert.match(stdout, /\[✓\] SIZE_MATCH\s+PASSED/);
  assert.match(stdout, /\[✓\] SHA256_MATCH\s+PASSED/);
  assert.match(stdout, /\[✓\] SQL_IMPORT\s+PASSED/);
  assert.match(stdout, /\[✓\] TABLE_INVENTORY_MATCH\s+PASSED/);
  assert.match(stdout, /\[✓\] TABLE_COUNTS_MATCH\s+PASSED/);
  assert.match(stdout, /\[✓\] SQLITE_INTEGRITY\s+PASSED/);
  assert.match(stdout, /\[✓\] FOREIGN_KEY_CHECK\s+PASSED/);
  assert.match(stdout, /\[✓\] CRITICAL_INVARIANTS\s+PASSED/);
});
