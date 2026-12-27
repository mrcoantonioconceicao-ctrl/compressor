/**
 * Entry point do núcleo puro (`compressor-lossless`).
 * Sem dependência de React, DOM ou CSS — seguro para Node.js 20+, Web Workers e navegador.
 */
export {
  CODEC_LIMITS,
  CodecSecurityError,
  bytesEqual,
  compressGzip,
  comprimir,
  decodeLossless,
  decompressGzip,
  descomprimir,
  encodeLossless,
  isCljsonFormat,
  measureUtf8Bytes,
  readAllStreamBytes,
  sha256Hex,
  supportsGzipStream,
  verificar,
} from '../core';

export type {
  CodecMode,
  DadoEntrada,
  DecodeResult,
  DictionaryEntryInfo,
  EncodeResult,
  EncodeStats,
  OpcoesCompressao,
  ResultadoCompressao,
  ResultadoDescompressao,
  ResultadoGzip,
  ResultadoVerificacao,
  StreamTimingResult,
} from '../core';
