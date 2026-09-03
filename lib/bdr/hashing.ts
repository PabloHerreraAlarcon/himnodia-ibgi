import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';

const SHA256_HEX_REGEX = /^[0-9a-f]{64}$/i;

export function isValidSha256(hash: unknown): hash is string {
  if (typeof hash !== 'string') return false;
  return SHA256_HEX_REGEX.test(hash.trim());
}

export function sha256Buffer(data: Buffer | Uint8Array | string): string {
  return createHash('sha256').update(data).digest('hex');
}

export async function sha256File(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash('sha256');
    const stream = createReadStream(filePath);

    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', (err) => reject(err));
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}
