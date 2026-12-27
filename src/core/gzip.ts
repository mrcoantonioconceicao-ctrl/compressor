import { CODEC_LIMITS, CodecSecurityError } from './cld1';

/**
 * Verifica se o ambiente atual (navegador, Web Worker, Node.js ou Bun) oferece
 * suporte nativo a `CompressionStream` e `DecompressionStream`.
 */
export function supportsGzipStream(): boolean {
  return (
    typeof CompressionStream !== 'undefined' &&
    typeof DecompressionStream !== 'undefined'
  );
}

/**
 * Lê um `ReadableStream<Uint8Array>` até o fim, interrompendo e cancelando a leitura
 * caso o volume acumulado ultrapasse `maxBytes`.
 */
export async function readAllStreamBytes(
  stream: ReadableStream<Uint8Array>,
  maxBytes: number = CODEC_LIMITS.MAX_DECODED_BYTES
): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        if (total + value.byteLength > maxBytes) {
          try {
            await reader.cancel('Limite máximo de bytes excedido.');
          } catch {
            // Stream já encerrado ou abortado
          }
          throw new CodecSecurityError(
            'STREAM_LIMIT_EXCEEDED',
            `Saída do stream gzip excedeu o limite máximo permitido (${maxBytes} bytes).`
          );
        }
        chunks.push(value);
        total += value.byteLength;
      }
    }
  } finally {
    reader.releaseLock();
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

async function pipeThroughTransform(
  inputBytes: Uint8Array,
  transform: CompressionStream | DecompressionStream,
  maxBytes: number
): Promise<Uint8Array> {
  const copy = new Uint8Array(inputBytes.byteLength);
  copy.set(inputBytes);
  const writer = transform.writable.getWriter();

  // Captura imediatamente qualquer rejeição da escrita/fechamento para evitar
  // unhandled rejection quando o lado legível é cancelado (ex.: limite excedido).
  let writeError: unknown = null;
  let hasWriteError = false;
  const writePromise = writer
    .write(copy)
    .then(() => writer.close())
    .catch((err: unknown) => {
      writeError = err;
      hasWriteError = true;
    })
    .finally(() => {
      writer.releaseLock();
    });

  let output: Uint8Array;
  try {
    output = await readAllStreamBytes(transform.readable, maxBytes);
  } catch (readErr) {
    try {
      await writer.abort(readErr);
    } catch {
      // Lock já liberado ou stream já abortado/fechado
    }
    await writePromise;
    throw readErr;
  }

  await writePromise;
  if (hasWriteError) {
    throw writeError;
  }
  return output;
}

export async function compressGzip(
  inputBytes: Uint8Array,
  maxBytes: number = CODEC_LIMITS.MAX_DECODED_BYTES
): Promise<StreamTimingResult> {
  if (inputBytes.byteLength > maxBytes) {
    throw new CodecSecurityError(
      'STREAM_LIMIT_EXCEEDED',
      `Entrada gzip excedeu o limite máximo permitido (${maxBytes} bytes).`
    );
  }
  const start = performance.now();
  const output = await pipeThroughTransform(
    inputBytes,
    new CompressionStream('gzip'),
    maxBytes
  );
  return { bytes: output, timeMs: performance.now() - start };
}

export async function decompressGzip(
  gzipBytes: Uint8Array,
  maxBytes: number = CODEC_LIMITS.MAX_DECODED_BYTES
): Promise<StreamTimingResult> {
  if (gzipBytes.byteLength > maxBytes) {
    throw new CodecSecurityError(
      'STREAM_LIMIT_EXCEEDED',
      `Entrada gzip excedeu o limite máximo permitido (${maxBytes} bytes).`
    );
  }
  const start = performance.now();
  const output = await pipeThroughTransform(
    gzipBytes,
    new DecompressionStream('gzip'),
    maxBytes
  );
  return { bytes: output, timeMs: performance.now() - start };
}
