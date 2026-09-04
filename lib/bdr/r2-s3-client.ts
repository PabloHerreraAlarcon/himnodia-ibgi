import crypto from 'node:crypto';

export interface R2ClientConfig {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  region?: string;
}

export interface R2HeadResult {
  exists: boolean;
  size?: number;
  etag?: string;
  contentType?: string;
}

export interface R2PutResult {
  etag: string | null;
  size: number;
}

export interface R2PutOptions {
  ifNoneMatch?: string;
}

export interface R2GetResult {
  stream: ReadableStream<Uint8Array>;
  size?: number;
  etag?: string;
  contentType?: string;
}

export interface IR2StorageClient {
  headObject(key: string): Promise<R2HeadResult>;
  putObject(
    key: string,
    body: Buffer | Uint8Array | string,
    contentType: string,
    options?: R2PutOptions
  ): Promise<R2PutResult>;
  getObject(key: string): Promise<R2GetResult>;
}

/**
 * Calculates streaming SHA-256 and total byte count from a ReadableStream.
 * Avoids loading large files entirely into contiguous buffer if consumed progressively.
 */
export async function calculateStreamSha256(
  stream: ReadableStream<Uint8Array>
): Promise<{ sha256: string; totalBytes: number }> {
  const hash = crypto.createHash('sha256');
  const reader = stream.getReader();
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.length;
      hash.update(value);
    }
  }

  return {
    sha256: hash.digest('hex'),
    totalBytes,
  };
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function hmacSha256Hex(key: Buffer | string, data: string): string {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest('hex');
}

function sha256Hex(data: Buffer | string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function encodeRfc3986(str: string): string {
  return encodeURIComponent(str).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

function encodeUriPath(path: string): string {
  return path
    .split('/')
    .map((segment) => encodeRfc3986(segment))
    .join('/');
}

/**
 * Generates AWS SigV4 headers for Cloudflare R2 S3-compatible API.
 * Uses pure Node.js node:crypto.
 */
export function buildSigV4Headers(params: {
  method: string;
  url: URL;
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  payloadHash: string;
  extraHeaders?: Record<string, string>;
  date?: Date;
}): Record<string, string> {
  const { method, url, accessKeyId, secretAccessKey, region, payloadHash, extraHeaders = {}, date = new Date() } = params;

  const amzDate = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const service = 's3';

  const headersToSign: Record<string, string> = {
    host: url.host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };

  for (const [k, v] of Object.entries(extraHeaders)) {
    headersToSign[k.toLowerCase()] = v;
  }

  const sortedHeaderKeys = Object.keys(headersToSign).sort();
  const canonicalHeaders = sortedHeaderKeys.map((k) => `${k}:${headersToSign[k]}\n`).join('');
  const signedHeaders = sortedHeaderKeys.join(';');

  const canonicalUri = encodeUriPath(url.pathname);
  const canonicalQueryString = ''; // no query string used in BDR operations

  const canonicalRequest = [
    method.toUpperCase(),
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = hmacSha256Hex(kSigning, stringToSign);

  const authorizationHeader = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    ...extraHeaders,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
    Authorization: authorizationHeader,
  };
}

/**
 * S3-compatible Cloudflare R2 client using native fetch and AWS SigV4.
 *
 * NOTE: Intentionally omits any delete operations.
 * BDR backups are strictly append-only in this phase.
 */
export class R2S3Client implements IR2StorageClient {
  private readonly endpoint: string;
  private readonly bucket: string;
  private readonly accessKeyId: string;
  private readonly secretAccessKey: string;
  private readonly region: string;

  constructor(config: R2ClientConfig) {
    if (!config.accountId || !config.accessKeyId || !config.secretAccessKey || !config.bucket) {
      throw new Error('R2S3Client requires accountId, accessKeyId, secretAccessKey, and bucket');
    }
    this.endpoint = `https://${config.accountId}.r2.cloudflarestorage.com`;
    this.bucket = config.bucket;
    this.accessKeyId = config.accessKeyId;
    this.secretAccessKey = config.secretAccessKey;
    this.region = config.region || 'auto';
  }

  private buildObjectUrl(key: string): URL {
    const cleanKey = key.replace(/^\/+/, '');
    return new URL(`/${encodeURIComponent(this.bucket)}/${cleanKey}`, this.endpoint);
  }

  async headObject(key: string): Promise<R2HeadResult> {
    const url = this.buildObjectUrl(key);
    const payloadHash = 'UNSIGNED-PAYLOAD';

    const headers = buildSigV4Headers({
      method: 'HEAD',
      url,
      accessKeyId: this.accessKeyId,
      secretAccessKey: this.secretAccessKey,
      region: this.region,
      payloadHash,
    });

    const res = await fetch(url.toString(), {
      method: 'HEAD',
      headers,
    });

    if (res.status === 404) {
      return { exists: false };
    }

    if (!res.ok) {
      throw new Error(`R2 HEAD request for "${key}" failed with HTTP ${res.status}: ${res.statusText}`);
    }

    const contentLength = res.headers.get('content-length');
    const etag = res.headers.get('etag') ?? undefined;
    const contentType = res.headers.get('content-type') ?? undefined;

    return {
      exists: true,
      size: contentLength ? parseInt(contentLength, 10) : undefined,
      etag,
      contentType,
    };
  }

  async putObject(
    key: string,
    body: Buffer | Uint8Array | string,
    contentType: string,
    options: R2PutOptions = { ifNoneMatch: '*' }
  ): Promise<R2PutResult> {
    const url = this.buildObjectUrl(key);
    const bodyBuffer = Buffer.isBuffer(body)
      ? body
      : typeof body === 'string'
      ? Buffer.from(body, 'utf8')
      : Buffer.from(body);

    const payloadHash = sha256Hex(bodyBuffer);
    const extraHeaders: Record<string, string> = {
      'content-length': bodyBuffer.length.toString(),
      'content-type': contentType,
    };

    if (options.ifNoneMatch) {
      extraHeaders['if-none-match'] = options.ifNoneMatch;
    }

    const headers = buildSigV4Headers({
      method: 'PUT',
      url,
      accessKeyId: this.accessKeyId,
      secretAccessKey: this.secretAccessKey,
      region: this.region,
      payloadHash,
      extraHeaders,
    });

    const res = await fetch(url.toString(), {
      method: 'PUT',
      headers,
      body: bodyBuffer,
    });

    if (res.status === 412 || res.status === 409) {
      throw new Error(`Refusing to overwrite existing immutable backup object: "${key}" (HTTP ${res.status} Precondition Failed)`);
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`R2 PUT request for "${key}" failed with HTTP ${res.status}: ${res.statusText} ${errText}`.trim());
    }

    return {
      etag: res.headers.get('etag'),
      size: bodyBuffer.length,
    };
  }

  async getObject(key: string): Promise<R2GetResult> {
    const url = this.buildObjectUrl(key);
    const payloadHash = 'UNSIGNED-PAYLOAD';

    const headers = buildSigV4Headers({
      method: 'GET',
      url,
      accessKeyId: this.accessKeyId,
      secretAccessKey: this.secretAccessKey,
      region: this.region,
      payloadHash,
    });

    const res = await fetch(url.toString(), {
      method: 'GET',
      headers,
    });

    if (res.status === 404) {
      throw new Error(`R2 GET request failed: object "${key}" not found (404)`);
    }

    if (!res.ok || !res.body) {
      const errText = await res.text().catch(() => '');
      throw new Error(`R2 GET request for "${key}" failed with HTTP ${res.status}: ${res.statusText} ${errText}`.trim());
    }

    const contentLength = res.headers.get('content-length');
    const etag = res.headers.get('etag') ?? undefined;
    const contentType = res.headers.get('content-type') ?? undefined;

    return {
      stream: res.body,
      size: contentLength ? parseInt(contentLength, 10) : undefined,
      etag,
      contentType,
    };
  }
}

/**
 * Mock R2 storage client for local testing and dry runs.
 * Validates the exact same storage semantics in memory without cloud calls.
 */
export class MockR2StorageClient implements IR2StorageClient {
  private readonly objects = new Map<string, { body: Buffer; contentType: string; size: number; etag: string }>();

  async headObject(key: string): Promise<R2HeadResult> {
    const cleanKey = key.replace(/^\/+/, '');
    const obj = this.objects.get(cleanKey);
    if (!obj) {
      return { exists: false };
    }
    return {
      exists: true,
      size: obj.size,
      contentType: obj.contentType,
      etag: obj.etag,
    };
  }

  async putObject(
    key: string,
    body: Buffer | Uint8Array | string,
    contentType: string,
    options: R2PutOptions = { ifNoneMatch: '*' }
  ): Promise<R2PutResult> {
    const cleanKey = key.replace(/^\/+/, '');

    if (options.ifNoneMatch === '*' && this.objects.has(cleanKey)) {
      throw new Error(`Refusing to overwrite existing immutable backup object: "${cleanKey}" (HTTP 412 Precondition Failed)`);
    }

    const bodyBuffer = Buffer.isBuffer(body)
      ? body
      : typeof body === 'string'
      ? Buffer.from(body, 'utf8')
      : Buffer.from(body);

    const etag = `"${sha256Hex(bodyBuffer).slice(0, 32)}"`;
    this.objects.set(cleanKey, {
      body: bodyBuffer,
      contentType,
      size: bodyBuffer.length,
      etag,
    });

    return {
      etag,
      size: bodyBuffer.length,
    };
  }

  async getObject(key: string): Promise<R2GetResult> {
    const cleanKey = key.replace(/^\/+/, '');
    const obj = this.objects.get(cleanKey);
    if (!obj) {
      throw new Error(`R2 GET request failed: object "${cleanKey}" not found (404)`);
    }

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(obj.body));
        controller.close();
      },
    });

    return {
      stream,
      size: obj.size,
      etag: obj.etag,
      contentType: obj.contentType,
    };
  }

  /**
   * Test helper to simulate corrupted bytes returned on remote read for negative testing.
   */
  corruptObject(key: string, corruptPayload: Buffer | string): void {
    const cleanKey = key.replace(/^\/+/, '');
    const existing = this.objects.get(cleanKey);
    if (existing) {
      const buf = Buffer.isBuffer(corruptPayload) ? corruptPayload : Buffer.from(corruptPayload, 'utf8');
      this.objects.set(cleanKey, {
        body: buf,
        contentType: existing.contentType,
        size: buf.length,
        etag: `"${sha256Hex(buf).slice(0, 32)}"`,
      });
    }
  }

  getUploadedKeys(): string[] {
    return Array.from(this.objects.keys());
  }

  getRawBuffer(key: string): Buffer | undefined {
    return this.objects.get(key.replace(/^\/+/, ''))?.body;
  }
}
