/**
 * Verifica se o ambiente atual (navegador, Web Worker, Node.js ou Bun) oferece
 * suporte nativo a `CompressionStream` e `DecompressionStream`.
 */
export declare function supportsGzipStream(): boolean;
/**
 * Lê um `ReadableStream<Uint8Array>` até o fim, interrompendo e cancelando a leitura
 * caso o volume acumulado ultrapasse `maxBytes`.
 */
export declare function readAllStreamBytes(stream: ReadableStream<Uint8Array>, maxBytes?: number): Promise<Uint8Array>;
export interface StreamTimingResult {
    bytes: Uint8Array;
    timeMs: number;
}
export declare function compressGzip(inputBytes: Uint8Array, maxBytes?: number): Promise<StreamTimingResult>;
export declare function decompressGzip(gzipBytes: Uint8Array, maxBytes?: number): Promise<StreamTimingResult>;
