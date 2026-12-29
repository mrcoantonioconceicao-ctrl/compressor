/**
 * Implementação síncrona pura de SHA-256 (FIPS 180-4) sem dependências externas.
 * Usada pelo codec CLD1 v2 para embutir e validar o checksum de 32 bytes de forma
 * síncrona em Node.js, navegadores e Web Workers.
 */
export declare function sha256BytesSync(data: Uint8Array): Uint8Array;
