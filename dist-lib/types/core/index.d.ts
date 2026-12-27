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
 * Verifica a validade estrutural de um buffer CLD1 sem lançar exceções e devolve
 * o SHA-256 dos bytes restaurados para comparação externa.
 *
 * Limitação conhecida (CLD1 v1): o contêiner binário não embute checksum/assinatura
 * própria dentro do arquivo. Portanto, alterações de bit que continuem produzindo
 * um fluxo estruturalmente válido (ex.: dentro de um literal ou entrada do dicionário)
 * só são detectadas comparando o campo `sha256` retornado com o hash original salvo.
 */
export declare function verificar(bytes: Uint8Array): Promise<ResultadoVerificacao>;
export { CODEC_LIMITS, CodecSecurityError, decodeLossless, encodeLossless, isCljsonFormat, } from './cld1.js';
export type { CodecMode, DecodeResult, DictionaryEntryInfo, EncodeResult, EncodeStats, } from './cld1.js';
export { compressGzip, decompressGzip, readAllStreamBytes, supportsGzipStream, } from './gzip.js';
export type { StreamTimingResult } from './gzip.js';
export { bytesEqual, measureUtf8Bytes, sha256Hex } from './hash.js';
export type { DadoEntrada, OpcoesCompressao, ResultadoCompressao, ResultadoDescompressao, ResultadoGzip, ResultadoVerificacao, } from './types.js';
