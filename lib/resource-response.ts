export function parseByteRange(value: string, size: number): { offset: number; length: number } | 'invalid' | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim());
  // Unsupported units/multipart ranges are ignored, as permitted by HTTP.
  if (!match || (!match[1] && !match[2])) return null;
  if (!size) return 'invalid';
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isSafeInteger(suffix) || suffix <= 0) return 'invalid';
    const length = Math.min(suffix,size);
    return { offset: size-length, length };
  }
  const start = Number(match[1]);
  const end = match[2] ? Number(match[2]) : size-1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start >= size || end < start) return 'invalid';
  return { offset: start, length: Math.min(end,size-1)-start+1 };
}

function matchesEtag(value: string, etag: string) {
  return value.split(',').some(part => part.trim()==='*' || part.trim().replace(/^W\//,'')===etag);
}

function hasBody(object: R2Object): object is R2ObjectBody {
  return 'body' in object;
}

// Call only AFTER resource visibility and membership have been validated.
export async function resourceResponse(request: Request, bucket: Pick<R2Bucket,'head'|'get'>, key: string, label: string, privateResource: boolean) {
  const headers = new Headers({
    'Cache-Control': privateResource ? 'private, max-age=300' : 'public, max-age=300',
    'X-Content-Type-Options':'nosniff', 'Accept-Ranges':'bytes',
  });
  const rangeHeader = request.headers.get('range');
  const condition = request.headers.get('if-none-match');
  let range: { offset: number; length: number } | null = null;
  let metadata: R2Object | null = null;
  if (rangeHeader || condition) {
    metadata = await bucket.head(key);
    if (!metadata) return new Response('Archivo no encontrado',{status:404});
    headers.set('ETag',metadata.httpEtag);
    if (condition && matchesEtag(condition,metadata.httpEtag)) return new Response(null,{status:304,headers});
    const ifRange = request.headers.get('if-range');
    if (rangeHeader && (!ifRange || ifRange===metadata.httpEtag)) {
      const parsed = parseByteRange(rangeHeader,metadata.size);
      if (parsed==='invalid') {
        headers.set('Content-Range',`bytes */${metadata.size}`);
        return new Response(null,{status:416,headers});
      }
      range=parsed;
    }
  }
  const object = metadata
    ? await bucket.get(key,{onlyIf:{etagMatches:metadata.etag},...(range?{range}:{})})
    : await bucket.get(key);
  if (!object) return new Response('Archivo no encontrado',{status:404});
  if (!hasBody(object)) return new Response('El archivo cambió durante la descarga. Reintenta.',{status:412,headers:{'Cache-Control':'no-store'}});
  // Copy representation metadata only. Cache policy and filename belong to this
  // authenticated response, not to potentially older upload metadata.
  const http = object.httpMetadata;
  if (http?.contentType) headers.set('Content-Type', http.contentType);
  if (http?.contentLanguage) headers.set('Content-Language', http.contentLanguage);
  if (http?.contentEncoding) headers.set('Content-Encoding', http.contentEncoding);
  headers.set('ETag',object.httpEtag);
  headers.set('Content-Disposition',`inline; filename*=UTF-8''${encodeURIComponent(object.customMetadata?.originalName ?? label)}`);
  headers.set('Content-Length',String(range?.length ?? object.size));
  if (range) headers.set('Content-Range',`bytes ${range.offset}-${range.offset+range.length-1}/${object.size}`);
  return new Response(object.body,{status:range?206:200,headers});
}
