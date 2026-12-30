import {
  CODEC_LIMITS,
  CodecSecurityError,
  decodeLossless,
  encodeLossless,
  isCljsonFormat,
} from './cld1';
import { compressGzip, decompressGzip, supportsGzipStream } from './gzip';
import { bytesEqual, measureUtf8Bytes, sha256Hex } from './hash';
import type {
  DadoEntrada,
  OpcoesCompressao,
  ResultadoCompressao,
  ResultadoDescompressao,
  ResultadoGzip,
  ResultadoVerificacao,
} from './types';

const textEncoder = new TextEncoder();
const textDecoderStrict = new TextDecoder('utf-8', { fatal: true });

function calcTaxa(original: number, comprimido: number): number {
  if (original === 0 || comprimido === 0) return 0;
  return original / comprimido;
}

function calcEconomia(original: number, comprimido: number): number {
  if (original === 0) return 0;
  return ((original - comprimido) / original) * 100;
}

function normalizeInputBytes(dado: DadoEntrada): Uint8Array {
  if (typeof dado === 'string') {
    const measured = measureUtf8Bytes(dado, CODEC_LIMITS.MAX_DECODED_BYTES);
    if (measured.exceeded) {
      throw new CodecSecurityError(
        'INPUT_LIMIT_EXCEEDED',
        `A entrada excede o limite máximo permitido de ${CODEC_LIMITS.MAX_DECODED_BYTES} bytes em UTF-8.`
      );
    }
    return textEncoder.encode(dado);
  }
  if (dado.byteLength > CODEC_LIMITS.MAX_DECODED_BYTES) {
    throw new CodecSecurityError(
      'INPUT_LIMIT_EXCEEDED',
      `A entrada (${dado.byteLength} bytes) excede o limite máximo permitido de ${CODEC_LIMITS.MAX_DECODED_BYTES} bytes.`
    );
  }
  return dado;
}

/**
 * Comprime texto (UTF-8) ou bytes arbitrários no formato sem perda CLD1,
 * executa descompressão imediata (round-trip) e verifica integridade bit a bit via SHA-256.
 *
 * Não possui dependência de React ou DOM — pode ser usado em navegador,
 * Web Worker, Node.js ou Bun.
 */
export async function comprimir(
  dado: DadoEntrada,
  opcoes: OpcoesCompressao = {}
): Promise<ResultadoCompressao> {
  const inputBytes = normalizeInputBytes(dado);

  const encoded = encodeLossless(inputBytes);
  const decoded = decodeLossless(encoded.bytes);

  const [shaOriginal, shaRestaurado] = await Promise.all([
    sha256Hex(inputBytes),
    sha256Hex(decoded.bytes),
  ]);
  const roundTripOk = shaOriginal === shaRestaurado && bytesEqual(inputBytes, decoded.bytes);
  if (!roundTripOk) {
    throw new CodecSecurityError(
      'ROUND_TRIP_MISMATCH',
      'Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.'
    );
  }

  let gzip: ResultadoGzip | undefined;
  if (opcoes.compararGzip) {
    if (!supportsGzipStream()) {
      gzip = {
        suportado: false,
        erro: 'Este ambiente não disponibiliza CompressionStream/DecompressionStream.',
      };
    } else {
      try {
        const gzEnc = await compressGzip(inputBytes);
        const gzDec = await decompressGzip(gzEnc.bytes);
        const gzHash = await sha256Hex(gzDec.bytes);
        const gzRoundTripOk = gzHash === shaOriginal && bytesEqual(inputBytes, gzDec.bytes);
        if (!gzRoundTripOk) {
          gzip = {
            suportado: false,
            erro: 'Falha na verificação round-trip bit a bit do gzip.',
          };
        } else {
          gzip = {
            suportado: true,
            bytes: gzEnc.bytes,
            tamanhoComprimido: gzEnc.bytes.byteLength,
            taxa: calcTaxa(inputBytes.byteLength, gzEnc.bytes.byteLength),
            economiaPercentual: calcEconomia(inputBytes.byteLength, gzEnc.bytes.byteLength),
            tempoCompressaoMs: gzEnc.timeMs,
            tempoDescompressaoMs: gzDec.timeMs,
            sha256Restaurado: gzHash,
            roundTripOk: true,
          };
        }
      } catch (err) {
        gzip = {
          suportado: false,
          erro: err instanceof Error ? err.message : 'Falha ao executar gzip no ambiente.',
        };
      }
    }
  }

  return {
    bytes: encoded.bytes,
    tamanhoOriginal: inputBytes.byteLength,
    tamanhoComprimido: encoded.bytes.byteLength,
    taxa: calcTaxa(inputBytes.byteLength, encoded.bytes.byteLength),
    economiaPercentual: calcEconomia(inputBytes.byteLength, encoded.bytes.byteLength),
    modo: encoded.stats.mode,
    versao: decoded.version,
    checksumVerificado: decoded.checksumVerified,
    sha256: shaOriginal,
    sha256Restaurado: shaRestaurado,
    roundTripOk,
    tempoCompressaoMs: encoded.stats.timeMs,
    tempoDescompressaoMs: decoded.timeMs,
    stats: encoded.stats,
    gzip,
  };
}

/**
 * Descomprime um buffer no formato CLD1 e calcula o SHA-256 dos bytes restaurados.
 * Lança `CodecSecurityError` se o arquivo estiver truncado, corrompido ou exceder `CODEC_LIMITS`.
 */
export async function descomprimir(bytes: Uint8Array): Promise<ResultadoDescompressao> {
  const decoded = decodeLossless(bytes);
  const sha256 = await sha256Hex(decoded.bytes);

  let texto: string | null = null;
  try {
    texto = textDecoderStrict.decode(decoded.bytes);
  } catch {
    texto = null;
  }

  return {
    bytes: decoded.bytes,
    texto,
    tamanhoComprimido: bytes.byteLength,
    tamanhoOriginal: decoded.bytes.byteLength,
    modo: decoded.mode,
    versao: decoded.version,
    checksumVerificado: decoded.checksumVerified,
    sha256,
    tempoDescompressaoMs: decoded.timeMs,
    dicionarioEntradas: decoded.dictionaryCount,
    refDicionario: decoded.dictRefCount,
    refSequencia: decoded.seqRefCount,
    literais: decoded.literalCount,
  };
}

/**
 * Verifica a validade estrutural e o checksum embutido (CLD1 v2) sem lançar exceções.
 *
 * - CLD1 v2: `valido: true` somente quando estrutura E SHA-256 embutido (32 bytes)
 *   conferem (`checksumVerificado: true`).
 * - CLD1 v1 (legado): continua aceito e decodificado estruturalmente, porém com
 *   `checksumVerificado: false` (não possui checksum embutido).
 */
export async function verificar(bytes: Uint8Array): Promise<ResultadoVerificacao> {
  const start = performance.now();
  const ehCld1 = isCljsonFormat(bytes);

  if (!ehCld1) {
    return {
      valido: false,
      estruturaValida: false,
      checksumVerificado: false,
      formato: 'desconhecido',
      tamanhoComprimido: bytes.byteLength,
      tempoVerificacaoMs: performance.now() - start,
      codigoErro: 'INVALID_MAGIC',
      erro: 'Formato inválido: cabeçalho CLD1 não encontrado.',
    };
  }

  const versionByte = bytes.byteLength >= 5 ? bytes[4] : undefined;
  const versao = versionByte === 1 || versionByte === 2 ? versionByte : undefined;

  try {
    const decoded = decodeLossless(bytes);
    const sha256 = await sha256Hex(decoded.bytes);
    const checksumOk = decoded.version === 2 ? decoded.checksumVerified : true;
    return {
      valido: checksumOk,
      estruturaValida: true,
      checksumVerificado: decoded.checksumVerified,
      formato: 'CLD1',
      versao: decoded.version,
      modo: decoded.mode,
      tamanhoComprimido: bytes.byteLength,
      tamanhoOriginal: decoded.bytes.byteLength,
      sha256,
      tempoVerificacaoMs: performance.now() - start,
    };
  } catch (err) {
    return {
      valido: false,
      estruturaValida: false,
      checksumVerificado: false,
      formato: 'CLD1',
      versao,
      tamanhoComprimido: bytes.byteLength,
      tempoVerificacaoMs: performance.now() - start,
      codigoErro: err instanceof CodecSecurityError ? err.code : 'DECODE_ERROR',
      erro: err instanceof Error ? err.message : 'Falha desconhecida ao verificar arquivo CLD1.',
    };
  }
}

export {
  CLD1_CHECKSUM_BYTES,
  CODEC_LIMITS,
  CodecSecurityError,
  decodeLossless,
  encodeLossless,
  isCljsonFormat,
} from './cld1';
export type {
  CodecMode,
  DecodeResult,
  DictionaryEntryInfo,
  EncodeResult,
  EncodeStats,
} from './cld1';

export {
  compressGzip,
  decompressGzip,
  readAllStreamBytes,
  supportsGzipStream,
} from './gzip';
export type { StreamTimingResult } from './gzip';

export { bytesEqual, measureUtf8Bytes, sha256Hex } from './hash';
export { sha256BytesSync } from './sha256Sync';

export type {
  DadoEntrada,
  OpcoesCompressao,
  ResultadoCompressao,
  ResultadoDescompressao,
  ResultadoGzip,
  ResultadoVerificacao,
} from './types';

export {
  CLD1_V3_CODEC_ZSTD,
  CLD1_V3_DICIONARIO_NICHO_ID,
  CLD1_V3_DICT_CUTOFF_BYTES,
  CLD1_V3_DICT_DEFAULT_POLICY,
  CLD1_V3_DICT_ID_SEM_DICIONARIO,
  CLD1_V3_FLAGS_NONE,
  CLD1_V3_FOOTER_BYTES,
  CLD1_V3_GANHO_MINIMO_PADRAO_PCT,
  CLD1_V3_HEADER_BYTES,
  CLD1_V3_MAX_PAYLOAD_BYTES,
  CLD1_V3_MODO_FORTE,
  CLD1_V3_MODO_PADRAO,
  CLD1_V3_MODO_RAPIDO,
  CLD1_V3_NIVEIS,
  CLD1_V3_OVERHEAD_BYTES,
  CLD1_V3_VERSION,
  comprimirV3,
  decodeV3Container,
  descomprimirV3,
  encodeV3Container,
  isCljsonV3Format,
  listarDicionariosZstdV3,
  obterDicionarioZstdV3,
  obterMotorZstdV3,
  registrarDicionarioZstdV3,
  registrarMotorZstdV3,
  removerDicionarioZstdV3,
  resolverDictIdV3,
  verificarV3,
} from './cld1v3';
export type {
  CodecV3Nome,
  DecodeV3Result,
  DicionarioZstdV3,
  EncodeV3Result,
  ModoV3,
  OpcoesCompressaoV3,
  OpcoesDescompressaoV3,
  ResultadoCompressaoV3,
  ResultadoDescompressaoV3,
  ResultadoVerificacaoV3,
  ZstdEngine,
} from './cld1v3';
