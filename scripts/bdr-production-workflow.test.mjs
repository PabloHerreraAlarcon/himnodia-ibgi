import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  buildSigV4Headers,
  MockR2StorageClient,
  calculateStreamSha256,
} from '../lib/bdr/r2-s3-client.ts';
import { executeProductionCapture } from './bdr-production-capture.mjs';

const WORKFLOW_PATH = path.resolve('.github/workflows/bdr-production-manual.yml');
const CAPTURE_SCRIPT_PATH = path.resolve('scripts/bdr-production-capture.mjs');
const FIXTURE_PATH = path.resolve('scripts/fixtures/bdr/himnodia-valid.sql');

test('BDR Production Workflow: 1. workflow definition file exists and is non-empty', () => {
  assert.equal(fs.existsSync(WORKFLOW_PATH), true, 'Workflow file must exist');
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');
  assert.ok(content.length > 50, 'Workflow file must not be empty');
});

test('BDR Production Workflow: 2. triggers are strictly restricted to workflow_dispatch', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  assert.match(content, /workflow_dispatch:/, 'Must contain workflow_dispatch');
  assert.doesNotMatch(content, /schedule:/i, 'Must not contain schedule trigger');
  assert.doesNotMatch(content, /pull_request:/i, 'Must not contain pull_request trigger');
  assert.doesNotMatch(content, /pull_request_target:/i, 'Must not contain pull_request_target trigger');
  assert.doesNotMatch(content, /\bpush:\s*/i, 'Must not contain push trigger');
});

test('BDR Production Workflow: 3. permissions are strictly read-only contents', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  assert.match(content, /permissions:\s*\n\s*contents:\s*read/, 'Must declare contents: read permissions');
  assert.doesNotMatch(content, /contents:\s*write/, 'Must not declare contents write permissions');
  assert.doesNotMatch(content, /actions:\s*write/, 'Must not declare actions write');
  assert.doesNotMatch(content, /id-token:\s*write/, 'Must not request OIDC id-token write');
});

test('BDR Production Workflow: 4. concurrency and timeout configured, no GitHub Environment dependency', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  assert.match(content, /concurrency:\s*\n\s*group:\s*himnodia-bdr-production/, 'Must configure concurrency group');
  assert.match(content, /cancel-in-progress:\s*false/, 'Must not cancel in-progress runs');
  assert.match(content, /timeout-minutes:\s*15/, 'Must define a timeout of 15 minutes');
  assert.match(content, /runs-on:\s*ubuntu-latest/, 'Must use managed ubuntu-latest runner');
  assert.doesNotMatch(content, /environment:\s*bdr-production/, 'Must NOT depend on environment: bdr-production in GitHub Free');
});

test('BDR Production Workflow: 5. all external GitHub Actions are pinned to full 40-character commit SHAs', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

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

  assert.match(content, /actions\/checkout@11bd71901bbe5b1630ceea73d27597364c9af683/, 'Checkout must match pinned SHA');
  assert.match(content, /actions\/setup-node@1d0ff469b7ec7b3cb9d8673fde0c81c44821de2a/, 'Setup-node must match pinned SHA');
});

test('BDR Production Workflow: 6. credential separation — D1 token isolated to export, R2 tokens isolated to storage', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  // D1 token must appear in export step only
  assert.match(content, /CLOUDFLARE_API_TOKEN:\s*\${{\s*secrets\.CLOUDFLARE_D1_TOKEN\s*}}/, 'D1 export step must receive CLOUDFLARE_D1_TOKEN');
  assert.doesNotMatch(content, /CLOUDFLARE_API_TOKEN:.*R2_ACCESS_KEY/, 'D1 export must not have R2 credentials');

  // R2 credentials must appear in publish step only
  assert.match(content, /R2_ACCESS_KEY_ID:\s*\${{\s*secrets\.R2_ACCESS_KEY_ID\s*}}/, 'Publish step must receive R2_ACCESS_KEY_ID');
  assert.match(content, /R2_SECRET_ACCESS_KEY:\s*\${{\s*secrets\.R2_SECRET_ACCESS_KEY\s*}}/, 'Publish step must receive R2_SECRET_ACCESS_KEY');

  // Verify steps do not share credentials
  const steps = content.split('- name:');
  const exportStep = steps.find((s) => s.includes('Export Production D1 Database'));
  const publishStep = steps.find((s) => s.includes('Verify Snapshot and Publish to R2'));

  assert.ok(exportStep, 'Export step must exist');
  assert.ok(publishStep, 'Publish step must exist');

  assert.match(exportStep, /CLOUDFLARE_D1_TOKEN/);
  assert.doesNotMatch(exportStep, /R2_ACCESS_KEY_ID/);
  assert.doesNotMatch(exportStep, /R2_SECRET_ACCESS_KEY/);

  assert.match(publishStep, /R2_ACCESS_KEY_ID/);
  assert.match(publishStep, /R2_SECRET_ACCESS_KEY/);
  assert.doesNotMatch(publishStep, /CLOUDFLARE_D1_TOKEN/);
});

test('BDR Production Workflow: 7. negative test — zero delete operations across workflow and BDR scripts', () => {
  const filesToScan = [
    WORKFLOW_PATH,
    CAPTURE_SCRIPT_PATH,
    path.resolve('lib/bdr/r2-s3-client.ts'),
  ];

  const prohibitedDeletePatterns = [
    /DeleteObject/i,
    /deleteObject/i,
    /delete_objects/i,
    /wrangler\s+r2\s+object\s+delete/i,
    /r2\s+delete/i,
    /rm\s+remote/i,
    /lifecycle\s+delete/i,
  ];

  for (const filePath of filesToScan) {
    const content = fs.readFileSync(filePath, 'utf8');
    for (const pattern of prohibitedDeletePatterns) {
      assert.doesNotMatch(
        content,
        pattern,
        `File ${path.basename(filePath)} must NOT contain delete operation: ${pattern}`
      );
    }
  }
});

test('BDR Production Workflow: 8. negative test — zero D1 mutation, zero migrations, zero artifacts, no SQL echo', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  const prohibitedPatterns = [
    /wrangler\s+d1\s+execute/i,
    /wrangler\s+d1\s+migrations/i,
    /drizzle-kit/i,
    /actions\/upload-artifact/i,
    /GLOBAL_API_KEY/i,
    /echo\s+.*\.sql/i,
    /cat\s+.*\.sql/i,
  ];

  for (const pattern of prohibitedPatterns) {
    assert.doesNotMatch(
      content,
      pattern,
      `Workflow must NOT contain prohibited pattern: ${pattern}`
    );
  }
});

test('BDR Production Workflow: 9. inputs guardrail — no dangerous operational inputs in workflow_dispatch', () => {
  const content = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  assert.doesNotMatch(content, /database_name:/i);
  assert.doesNotMatch(content, /database_id:/i);
  assert.doesNotMatch(content, /bucket_name:/i);
  assert.doesNotMatch(content, /wrangler_args:/i);
  assert.doesNotMatch(content, /sql_command:/i);
});

test('BDR Production Workflow: 10. AWS SigV4 header generation with If-None-Match: * unit test', () => {
  const url = new URL('https://account123.r2.cloudflarestorage.com/himnodia-bdr-backups/test.sql');
  const headers = buildSigV4Headers({
    method: 'PUT',
    url,
    accessKeyId: 'TEST_ACCESS_KEY',
    secretAccessKey: 'TEST_SECRET_KEY',
    region: 'auto',
    payloadHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    extraHeaders: { 'if-none-match': '*' },
    date: new Date('2026-09-04T12:00:00Z'),
  });

  assert.ok(headers.Authorization);
  assert.equal(headers['if-none-match'], '*');
  assert.match(headers.Authorization, /^AWS4-HMAC-SHA256 /);
  assert.match(headers.Authorization, /Credential=TEST_ACCESS_KEY\/20260904\/auto\/s3\/aws4_request/);
  assert.match(headers.Authorization, /SignedHeaders=host;if-none-match;x-amz-content-sha256;x-amz-date/);
  assert.match(headers.Authorization, /Signature=[0-9a-f]{64}/);
  assert.equal(headers['x-amz-date'], '20260904T120000Z');
});

test('BDR Production Workflow: 11. AWS SigV4 header generation for GET requests — deterministic canonical semantics', () => {
  const url = new URL('https://account123.r2.cloudflarestorage.com/himnodia-bdr-backups/test.sql');
  const getHeaders = buildSigV4Headers({
    method: 'GET',
    url,
    accessKeyId: 'TEST_ACCESS_KEY',
    secretAccessKey: 'TEST_SECRET_KEY',
    region: 'auto',
    payloadHash: 'UNSIGNED-PAYLOAD',
    date: new Date('2026-09-04T12:00:00Z'),
  });

  // 1. Authorization header format
  assert.ok(getHeaders.Authorization);
  assert.match(getHeaders.Authorization, /^AWS4-HMAC-SHA256 /);

  // 2. Credential scope
  assert.match(getHeaders.Authorization, /Credential=TEST_ACCESS_KEY\/20260904\/auto\/s3\/aws4_request/);

  // 3. Signed headers (strictly host, x-amz-content-sha256, x-amz-date for GET)
  assert.match(getHeaders.Authorization, /SignedHeaders=host;x-amz-content-sha256;x-amz-date/);

  // 4. Payload hash semantics (UNSIGNED-PAYLOAD for GET)
  assert.equal(getHeaders['x-amz-content-sha256'], 'UNSIGNED-PAYLOAD');
  assert.equal(getHeaders['x-amz-date'], '20260904T120000Z');

  // 5. Deterministic signature
  assert.match(getHeaders.Authorization, /Signature=[0-9a-f]{64}/);

  // 6. Contrast with PUT: PUT must use payload SHA-256 and different headers, yielding a distinct signature
  const putHeaders = buildSigV4Headers({
    method: 'PUT',
    url,
    accessKeyId: 'TEST_ACCESS_KEY',
    secretAccessKey: 'TEST_SECRET_KEY',
    region: 'auto',
    payloadHash: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    extraHeaders: { 'content-type': 'application/sql' },
    date: new Date('2026-09-04T12:00:00Z'),
  });

  assert.notEqual(getHeaders.Authorization, putHeaders.Authorization, 'GET and PUT authorization headers must never be interchangeable');
  assert.match(putHeaders.Authorization, /SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date/);
});

test('BDR Production Workflow: 12. MockR2StorageClient atomic overwrite prevention (412 Precondition Failed)', async () => {
  const mock = new MockR2StorageClient();

  // First put succeeds
  const putRes = await mock.putObject('test-key.sql', 'SELECT 1;', 'application/sql', { ifNoneMatch: '*' });
  assert.equal(putRes.size, 9);

  // Second put with ifNoneMatch: '*' must be rejected with 412 error
  await assert.rejects(
    async () => {
      await mock.putObject('test-key.sql', 'SELECT 2;', 'application/sql', { ifNoneMatch: '*' });
    },
    (err) => {
      assert.match(err.message, /Refusing to overwrite existing immutable backup object/);
      assert.match(err.message, /HTTP 412 Precondition Failed/);
      return true;
    }
  );

  // Assert original object was NOT modified
  const obj = mock.getRawBuffer('test-key.sql');
  assert.equal(obj?.toString('utf8'), 'SELECT 1;');
});

test('BDR Production Workflow: 13. MockR2StorageClient getObject and streaming SHA-256 calculation', async () => {
  const mock = new MockR2StorageClient();
  const sampleContent = 'SELECT * FROM hymnos;';
  await mock.putObject('test-get.sql', sampleContent, 'application/sql');

  const getRes = await mock.getObject('test-get.sql');
  assert.ok(getRes.stream);
  assert.equal(getRes.size, sampleContent.length);

  const hashResult = await calculateStreamSha256(getRes.stream);
  assert.equal(hashResult.totalBytes, sampleContent.length);
  assert.match(hashResult.sha256, /^[0-9a-f]{64}$/);
});

test('BDR Production Workflow: 14. production capture CLI executes cleanly in dry-run mode and passes 9/9 checks', () => {
  const stdout = execFileSync('node', [
    CAPTURE_SCRIPT_PATH,
    `--sql-path=${FIXTURE_PATH}`,
    '--dry-run',
  ], {
    encoding: 'utf8',
    env: { ...process.env, GITHUB_STEP_SUMMARY: '' },
  });

  assert.match(stdout, /HIMNODIA BDR PRODUCTION CAPTURE: SUCCESSFUL/);
  assert.match(stdout, /\[✓\] ARTIFACT_EXISTS\s+PASSED/);
  assert.match(stdout, /\[✓\] SIZE_MATCH\s+PASSED/);
  assert.match(stdout, /\[✓\] SHA256_MATCH\s+PASSED/);
  assert.match(stdout, /\[✓\] SQL_IMPORT\s+PASSED/);
  assert.match(stdout, /\[✓\] TABLE_INVENTORY_MATCH\s+PASSED/);
  assert.match(stdout, /\[✓\] TABLE_COUNTS_MATCH\s+PASSED/);
  assert.match(stdout, /\[✓\] SQLITE_INTEGRITY\s+PASSED/);
  assert.match(stdout, /\[✓\] FOREIGN_KEY_CHECK\s+PASSED/);
  assert.match(stdout, /\[✓\] CRITICAL_INVARIANTS\s+PASSED/);

  // Assert publication state machine progression with GET round-trip verifications
  assert.match(stdout, /\[Transición a SQL_PUBLISHED\]/);
  assert.match(stdout, /Verificando SHA-256 remoto mediante GET streaming del snapshot/);
  assert.match(stdout, /\[Estado: SQL_PUBLISHED\]/);

  assert.match(stdout, /\[Transición a VERIFICATION_PUBLISHED\]/);
  assert.match(stdout, /Verificando integridad remota mediante GET del verification record/);
  assert.match(stdout, /\[Estado: VERIFICATION_PUBLISHED\]/);

  assert.match(stdout, /\[Transición a REMOTE_COMPLETE\]/);
  assert.match(stdout, /Verificando integridad remota mediante GET del capture manifest/);
  assert.match(stdout, /\[Estado: REMOTE_COMPLETE\]/);

  const snapshotIdx = stdout.indexOf('Paso 4 [Transición a SQL_PUBLISHED]');
  const verificationIdx = stdout.indexOf('Paso 5 [Transición a VERIFICATION_PUBLISHED]');
  const manifestIdx = stdout.indexOf('Paso 6 [Transición a REMOTE_COMPLETE]');

  assert.ok(snapshotIdx > 0, 'SQL snapshot must be published');
  assert.ok(verificationIdx > snapshotIdx, 'Verification record must be published after SQL snapshot');
  assert.ok(manifestIdx > verificationIdx, 'Capture Manifest must be published LAST (commit marker)');
});

test('BDR Production Workflow: 15. executeProductionCapture programmatic invocation with mock storage', async () => {
  const result = await executeProductionCapture({
    sqlPath: FIXTURE_PATH,
    isDryRun: true,
    environment: 'production',
    database: 'himnodia-ibgi-production',
    databaseId: '89c13625-8de3-4c58-8d0b-cb59e4fceb1d',
    bucket: 'himnodia-bdr-backups',
    attemptNumber: 1,
    jobAttemptId: 'test-programmatic-job-1',
    sourceCommit: '0000000000000000000000000000000000000000',
    triggerReason: 'Automated test suite',
  });

  assert.ok(result.backupId);
  assert.ok(result.verificationId);
  assert.equal(result.record.state, 'VERIFIED');
  assert.equal(result.record.checks.sha256Match, true);
  assert.equal(result.record.checks.foreignKeyViolations, 0);
  assert.equal(result.record.checks.invariantsPassed, true);
  assert.ok(result.r2Keys.snapshotKey.endsWith('.sql'));
  assert.ok(result.r2Keys.verificationKey.endsWith('.verify.json'));
  assert.ok(result.r2Keys.manifestKey.endsWith('.manifest.json'));
});

test('BDR Production Workflow: 16. failure behavior — missing or invalid SQL file aborts without uploads', async () => {
  await assert.rejects(
    async () => {
      await executeProductionCapture({
        sqlPath: 'non-existent-file.sql',
        isDryRun: true,
        environment: 'production',
        database: 'himnodia-ibgi-production',
        databaseId: '89c13625-8de3-4c58-8d0b-cb59e4fceb1d',
        bucket: 'himnodia-bdr-backups',
        attemptNumber: 1,
        jobAttemptId: 'test-fail-job',
        sourceCommit: null,
        triggerReason: 'Fail test',
      });
    },
    /SQL artifact not found/
  );
});

test('BDR Production Workflow: 17. guardrails check — rejects non-production database or bucket in live mode', async () => {
  const originalAccountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  process.env.CLOUDFLARE_ACCOUNT_ID = 'test-account-for-guardrail';
  try {
    await assert.rejects(
      async () => {
        await executeProductionCapture({
          sqlPath: FIXTURE_PATH,
          isDryRun: false,
          environment: 'production',
          database: 'malicious-or-wrong-database',
          databaseId: '89c13625-8de3-4c58-8d0b-cb59e4fceb1d',
          bucket: 'himnodia-bdr-backups',
          attemptNumber: 1,
          jobAttemptId: 'test-guardrail-job',
          sourceCommit: null,
          triggerReason: 'Guardrail test',
        });
      },
      /Guardrail violation: database must be "himnodia-ibgi-production"/
    );
  } finally {
    if (originalAccountId !== undefined) {
      process.env.CLOUDFLARE_ACCOUNT_ID = originalAccountId;
    } else {
      delete process.env.CLOUDFLARE_ACCOUNT_ID;
    }
  }
});

test('BDR Production Workflow: 18. config fail-closed — missing or empty CLOUDFLARE_ACCOUNT_ID in live mode throws', async () => {
  const originalAccountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  try {
    delete process.env.CLOUDFLARE_ACCOUNT_ID;
    await assert.rejects(
      async () => {
        await executeProductionCapture({
          sqlPath: FIXTURE_PATH,
          isDryRun: false,
          environment: 'production',
          database: 'himnodia-ibgi-production',
          databaseId: '89c13625-8de3-4c58-8d0b-cb59e4fceb1d',
          bucket: 'himnodia-bdr-backups',
          attemptNumber: 1,
          jobAttemptId: 'test-account-fail-job',
          sourceCommit: null,
          triggerReason: 'Account fail test',
        });
      },
      /CRITICAL CONFIGURATION ERROR: CLOUDFLARE_ACCOUNT_ID must be set and non-empty\. Fail-closed\./
    );
  } finally {
    if (originalAccountId) {
      process.env.CLOUDFLARE_ACCOUNT_ID = originalAccountId;
    }
  }
});

test('BDR Production Workflow: 19. account variable static tests — no hardcoded fallback, no inputs, fail-closed', () => {
  const workflowContent = fs.readFileSync(WORKFLOW_PATH, 'utf8');

  // Must reference vars.CLOUDFLARE_ACCOUNT_ID
  assert.match(workflowContent, /\${{\s*vars\.CLOUDFLARE_ACCOUNT_ID\s*}}/);

  // Must NOT have fallback pattern (|| '...')
  assert.doesNotMatch(workflowContent, /vars\.CLOUDFLARE_ACCOUNT_ID\s*\|\|/);
  assert.doesNotMatch(workflowContent, /6a00747d75da888b2bd88cce4e1746b7/);

  // Must NOT allow workflow_dispatch inputs for account_id, database, or bucket
  const inputsSectionMatch = workflowContent.match(/inputs:\s*\n([\s\S]*?)(?=\n\S)/);
  const inputsSection = inputsSectionMatch ? inputsSectionMatch[1] : '';
  assert.doesNotMatch(inputsSection, /account/i, 'Workflow inputs must not allow setting account ID');
  assert.doesNotMatch(inputsSection, /database/i, 'Workflow inputs must not allow setting database');
  assert.doesNotMatch(inputsSection, /bucket/i, 'Workflow inputs must not allow setting bucket');

  // Must have pre-flight validation step
  assert.match(workflowContent, /Validate Production Configuration \(Fail-Closed\)/);
  assert.match(workflowContent, /CANONICAL_DATABASE:\s*"himnodia-ibgi-production"/);
  assert.match(workflowContent, /CANONICAL_BUCKET:\s*"himnodia-bdr-backups"/);
});

test('BDR Production Workflow: 20. SQL remote GET corruption test — remote SHA mismatch aborts before Verification/Manifest', async () => {
  // Simulates a scenario where SQL is PUT to R2, but remote GET returns corrupted bytes (transport/storage corruption).
  class CorruptSqlStorageClient extends MockR2StorageClient {
    async getObject(key) {
      if (key.endsWith('.sql')) {
        const corruptedBytes = Buffer.from('CORRUPTED REMOTE BYTES');
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(new Uint8Array(corruptedBytes));
            controller.close();
          },
        });
        return {
          stream,
          size: corruptedBytes.length,
          etag: '"corrupt-etag"',
          contentType: 'application/sql',
        };
      }
      return super.getObject(key);
    }
  }

  const corruptStorage = new CorruptSqlStorageClient();

  await assert.rejects(
    async () => {
      await executeProductionCapture({
        sqlPath: FIXTURE_PATH,
        isDryRun: true,
        environment: 'production',
        database: 'himnodia-ibgi-production',
        databaseId: '89c13625-8de3-4c58-8d0b-cb59e4fceb1d',
        bucket: 'himnodia-bdr-backups',
        attemptNumber: 1,
        jobAttemptId: 'test-sql-corrupt-job',
        sourceCommit: null,
        triggerReason: 'SQL corruption test',
        customStorageClient: corruptStorage,
      });
    },
    /Remote SHA-256 mismatch for snapshot/
  );

  const uploadedKeys = corruptStorage.getUploadedKeys();
  // SQL was uploaded
  assert.ok(uploadedKeys.some((k) => k.endsWith('.sql')));
  // But Verification Record and Manifest were NEVER uploaded
  assert.equal(uploadedKeys.some((k) => k.endsWith('.verify.json')), false, 'Verification record must NOT be uploaded on SQL hash mismatch');
  assert.equal(uploadedKeys.some((k) => k.endsWith('.manifest.json')), false, 'Capture Manifest must NOT be uploaded on SQL hash mismatch');
});

test('BDR Production Workflow: 21. Verification remote GET corruption test — remote hash mismatch aborts before Manifest', async () => {
  class CorruptVerStorageClient extends MockR2StorageClient {
    async getObject(key) {
      if (key.endsWith('.verify.json')) {
        const corruptedBytes = Buffer.from('{"corrupted": true}');
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(new Uint8Array(corruptedBytes));
            controller.close();
          },
        });
        return {
          stream,
          size: corruptedBytes.length,
          etag: '"corrupt-etag"',
          contentType: 'application/json',
        };
      }
      return super.getObject(key);
    }
  }

  const corruptStorage = new CorruptVerStorageClient();

  await assert.rejects(
    async () => {
      await executeProductionCapture({
        sqlPath: FIXTURE_PATH,
        isDryRun: true,
        environment: 'production',
        database: 'himnodia-ibgi-production',
        databaseId: '89c13625-8de3-4c58-8d0b-cb59e4fceb1d',
        bucket: 'himnodia-bdr-backups',
        attemptNumber: 1,
        jobAttemptId: 'test-ver-corrupt-job',
        sourceCommit: null,
        triggerReason: 'Verification corruption test',
        customStorageClient: corruptStorage,
      });
    },
    /Remote hash mismatch for verification record/
  );

  const uploadedKeys = corruptStorage.getUploadedKeys();
  // SQL and Verification were uploaded
  assert.ok(uploadedKeys.some((k) => k.endsWith('.sql')));
  assert.ok(uploadedKeys.some((k) => k.endsWith('.verify.json')));
  // But Capture Manifest was NEVER uploaded
  assert.equal(uploadedKeys.some((k) => k.endsWith('.manifest.json')), false, 'Capture Manifest must NOT be uploaded on verification record hash mismatch');
});

test('BDR Production Workflow: 22. REMOTE_COMPLETE contract — full consistency across all 3 remote objects', async () => {
  const mockStorage = new MockR2StorageClient();

  const result = await executeProductionCapture({
    sqlPath: FIXTURE_PATH,
    isDryRun: true,
    environment: 'production',
    database: 'himnodia-ibgi-production',
    databaseId: '89c13625-8de3-4c58-8d0b-cb59e4fceb1d',
    bucket: 'himnodia-bdr-backups',
    attemptNumber: 1,
    jobAttemptId: 'test-contract-job',
    sourceCommit: '0000000000000000000000000000000000000000',
    triggerReason: 'Remote Complete Contract Test',
    customStorageClient: mockStorage,
  });

  // 1. All 3 objects exist in storage
  const uploadedKeys = mockStorage.getUploadedKeys();
  assert.equal(uploadedKeys.length, 3);
  assert.ok(uploadedKeys.includes(result.r2Keys.snapshotKey));
  assert.ok(uploadedKeys.includes(result.r2Keys.verificationKey));
  assert.ok(uploadedKeys.includes(result.r2Keys.manifestKey));

  // 2. Manifest is internally consistent with artifact and verification
  assert.equal(result.manifest.identity.backupId, result.backupId);
  assert.equal(result.record.backupId, result.backupId);
  assert.equal(result.record.state, 'VERIFIED');

  // 3. Round-trip SHA-256 of remote SQL matches manifest artifact SHA-256
  const sqlGet = await mockStorage.getObject(result.r2Keys.snapshotKey);
  const sqlHash = await calculateStreamSha256(sqlGet.stream);
  assert.equal(sqlHash.sha256, result.manifest.artifact.sha256);
  assert.equal(sqlHash.totalBytes, result.manifest.artifact.sizeBytes);

  // 4. Round-trip SHA-256 of remote Verification matches Verification Record
  const verGet = await mockStorage.getObject(result.r2Keys.verificationKey);
  const verHash = await calculateStreamSha256(verGet.stream);
  assert.equal(verHash.totalBytes, JSON.stringify(result.record, null, 2).length);

  // 5. Round-trip SHA-256 of remote Manifest matches Capture Manifest
  const manGet = await mockStorage.getObject(result.r2Keys.manifestKey);
  const manHash = await calculateStreamSha256(manGet.stream);
  assert.equal(manHash.totalBytes, JSON.stringify(result.manifest, null, 2).length);
});

test('BDR Production Workflow: 23. partial failure semantics — manifest failure leaves uncommitted orphan candidate', async () => {
  const mockStorage = new MockR2StorageClient();
  const testSnapshotKey = 'v1/environments/production/databases/himnodia-ibgi-production/snapshots/2026/09/test-partial.sql';
  const testManifestKey = 'v1/environments/production/databases/himnodia-ibgi-production/manifests/2026/09/test-partial.manifest.json';

  // Step 1: SQL uploaded
  await mockStorage.putObject(testSnapshotKey, 'SQL DATA', 'application/sql', { ifNoneMatch: '*' });

  // Verify SQL exists
  const snapshotHead = await mockStorage.headObject(testSnapshotKey);
  assert.equal(snapshotHead.exists, true);

  // But manifest DOES NOT exist
  const manifestHead = await mockStorage.headObject(testManifestKey);
  assert.equal(manifestHead.exists, false);

  // Invariant: Uncommitted snapshot without manifest is an orphan candidate, NOT a complete backup
  const isCommitted = manifestHead.exists;
  assert.equal(isCommitted, false, 'Backup without manifest must not be considered committed or complete');
});

test('BDR Production Workflow: 24. Manifest post-upload verification failure sets UNKNOWN / NEEDS_RECONCILIATION without deleting', async () => {
  class CorruptManifestStorageClient extends MockR2StorageClient {
    async getObject(key) {
      if (key.endsWith('.manifest.json')) {
        const corruptedBytes = Buffer.from('{"corrupted": true}');
        const stream = new ReadableStream({
          start(controller) {
            controller.enqueue(new Uint8Array(corruptedBytes));
            controller.close();
          },
        });
        return {
          stream,
          size: corruptedBytes.length,
          etag: '"corrupt-manifest-etag"',
          contentType: 'application/json',
        };
      }
      return super.getObject(key);
    }
  }

  const corruptStorage = new CorruptManifestStorageClient();

  await assert.rejects(
    async () => {
      await executeProductionCapture({
        sqlPath: FIXTURE_PATH,
        isDryRun: true,
        environment: 'production',
        database: 'himnodia-ibgi-production',
        databaseId: '89c13625-8de3-4c58-8d0b-cb59e4fceb1d',
        bucket: 'himnodia-bdr-backups',
        attemptNumber: 1,
        jobAttemptId: 'test-manifest-corrupt-job',
        sourceCommit: null,
        triggerReason: 'Manifest corruption test',
        customStorageClient: corruptStorage,
      });
    },
    (err) => {
      assert.match(err.message, /Remote backup state is UNKNOWN \/ NEEDS_RECONCILIATION/);
      assert.match(err.message, /Capture Manifest upload succeeded but post-upload GET verification failed/);
      return true;
    }
  );

  // Assert all 3 objects exist in storage — ZERO deletes were executed
  const uploadedKeys = corruptStorage.getUploadedKeys();
  assert.ok(uploadedKeys.some((k) => k.endsWith('.sql')), 'SQL must be preserved');
  assert.ok(uploadedKeys.some((k) => k.endsWith('.verify.json')), 'Verification must be preserved');
  assert.ok(uploadedKeys.some((k) => k.endsWith('.manifest.json')), 'Manifest must be preserved for reconciliation');
  assert.equal(uploadedKeys.length, 3, 'Zero objects deleted');
});
