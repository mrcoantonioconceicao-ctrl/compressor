import type { DadoEntrada, OpcoesCompressao, ResultadoCompressao, ResultadoDescompressao, ResultadoVerificacao } from './types.js';
/**
 * Comprime texto (UTF-8) ou bytes arbitrários no formato sem perda CLD1,
 * executa descompressão imediata (round-trip) e verifica integridade bit a bit via SHA-256.
 *
 * Não possui dependência de React ou DOM — pode ser usado em navegador,
 * Web Worker, Node.js ou Bun.
 */
export declare function comprimir(dado: DadoEntrada, opcoes?: OpcoesCompressao): Promise<ResultadoCompressao>;
/**
 * Descomprime um buffer no formato CLD1 e calcula o SHA-256 dos bytes restaurados.
 * Lança `CodecSecurityError` se o arquivo estiver truncado, corrompido ou exceder `CODEC_LIMITS`.
 */
export declare function descomprimir(bytes: Uint8Array): Promise<ResultadoDescompressao>;
/**
 * Verifica a validade estrutural e o checksum embutido (CLD1 v2) sem lançar exceções.
 *
 * - CLD1 v2: `valido: true` somente quando estrutura E SHA-256 embutido (32 bytes)
 *   conferem (`checksumVerificado: true`).
 * - CLD1 v1 (legado): continua aceito e decodificado estruturalmente, porém com
 *   `checksumVerificado: false` (não possui checksum embutido).
 */
export declare function verificar(bytes: Uint8Array): Promise<ResultadoVerificacao>;
export { CLD1_CHECKSUM_BYTES, CODEC_LIMITS, CodecSecurityError, decodeLossless, encodeLossless, isCljsonFormat, } from './cld1.js';
export type { CodecMode, DecodeResult, DictionaryEntryInfo, EncodeResult, EncodeStats, } from './cld1.js';
export { compressGzip, decompressGzip, readAllStreamBytes, supportsGzipStream, } from './gzip.js';
export type { StreamTimingResult } from './gzip.js';
export { bytesEqual, measureUtf8Bytes, sha256Hex } from './hash.js';
export { sha256BytesSync } from './sha256Sync.js';
export type { DadoEntrada, OpcoesCompressao, ResultadoCompressao, ResultadoDescompressao, ResultadoGzip, ResultadoVerificacao, } from './types.js';
