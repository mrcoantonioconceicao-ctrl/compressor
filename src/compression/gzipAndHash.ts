export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const hashBuffer = await crypto.subtle.digest('SHA-256', copy.buffer);
  const hashArray = new Uint8Array(hashBuffer);
  let hex = '';
  for (let i = 0; i < hashArray.length; i++) {
    hex += hashArray[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

export function supportsGzipStream(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof CompressionStream !== 'undefined' &&
    typeof DecompressionStream !== 'undefined'
  );
}

async function readAllStreamBytes(stream: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.byteLength;
    }
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < chunks.length; i++) {
    merged.set(chunks[i], offset);
    offset += chunks[i].byteLength;
  }
  return merged;
}

export interface StreamTimingResult {
  bytes: Uint8Array;
  timeMs: number;
}

export async function compressGzip(inputBytes: Uint8Array): Promise<StreamTimingResult> {
  const start = performance.now();
  const copy = new Uint8Array(inputBytes.byteLength);
  copy.set(inputBytes);
  const cs = new CompressionStream('gzip');
  const writer = cs.writable.getWriter();
  writer.write(copy);
  writer.close();
  const output = await readAllStreamBytes(cs.readable);
  return { bytes: output, timeMs: performance.now() - start };
}

export async function decompressGzip(gzipBytes: Uint8Array): Promise<StreamTimingResult> {
  const start = performance.now();
  const copy = new Uint8Array(gzipBytes.byteLength);
  copy.set(gzipBytes);
  const ds = new DecompressionStream('gzip');
  const writer = ds.writable.getWriter();
  writer.write(copy);
  writer.close();
  const output = await readAllStreamBytes(ds.readable);
  return { bytes: output, timeMs: performance.now() - start };
}
