import { CODEC_LIMITS, CodecSecurityError } from './cld1';
import { bytesEqual, measureUtf8Bytes, sha256Hex } from './hash';
import { sha256BytesSync } from './sha256Sync';
import type { DadoEntrada } from './types';

/**
 * Especificação do contêiner CLD1 v3 (zstd via Rust/WASM + SHA-256 embutido):
 *
 * Cabeçalho fixo (20 bytes):
 *   0..3   (4 B): magic "CLD1" (0x43 0x4C 0x44 0x31)
 *   4      (1 B): version = 3 (0x03)
 *   5      (1 B): codec = 0x01 (zstd)
 *   6      (1 B): modo = 0x01 ('rapido', zstd nível 3) | 0x02 ('forte', zstd nível 19)
 *   7      (1 B): flags = 0x00 (reservado; bits != 0 são rejeitados)
 *   8..11  (4 B): originalSize (uint32 LE; teto CODEC_LIMITS.MAX_DECODED_BYTES = 64 MiB)
 *   12..15 (4 B): payloadSize (uint32 LE; comprimento exato do payload zstd, >= 1)
 *   16..19 (4 B): dictId (uint32 LE; 0 = sem dicionário; > 0 = ID do dicionário zstd registrado)
 *
 * Payload:
 *   20..(20 + payloadSize - 1): bytes zstd produzidos pelo motor Rust/WASM.
 *
 * Rodapé de integridade (32 bytes):
 *   últimos 32 B: SHA-256 dos bytes originais (verificado em tempo constante).
 *
 * Overhead total fixo: 20 + 32 = 52 bytes.
 */

const MAGIC = new Uint8Array([0x43, 0x4c, 0x44, 0x31]); // "CLD1"
export const CLD1_V3_VERSION = 3;
export const CLD1_V3_CODEC_ZSTD = 0x01;
export const CLD1_V3_MODO_RAPIDO = 0x01;
export const CLD1_V3_MODO_FORTE = 0x02;
export const CLD1_V3_FLAGS_NONE = 0x00;

export const CLD1_V3_HEADER_BYTES = 20;
export const CLD1_V3_FOOTER_BYTES = 32;
export const CLD1_V3_OVERHEAD_BYTES = CLD1_V3_HEADER_BYTES + CLD1_V3_FOOTER_BYTES; // 52 bytes

/**
 * Teto defensivo para o tamanho do payload comprimido (64 MiB + 1 MiB de folga
 * para entradas incompressíveis com overhead de framing zstd).
 */
export const CLD1_V3_MAX_PAYLOAD_BYTES = CODEC_LIMITS.MAX_DECODED_BYTES + 1024 * 1024;

export type ModoV3 = 'rapido' | 'forte';
export type CodecV3Nome = 'zstd';

export const CLD1_V3_NIVEIS: Readonly<Record<ModoV3, 3 | 19>> = Object.freeze({
  rapido: 3,
  forte: 19,
});

/**
 * Modo padrão: `'rapido'` (zstd nível 3) — escolhido para uso interativo
 * (compressão muito mais rápida que CLD1 v2), enquanto `'forte'` (nível 19)
 * é explícito para arquivo frio quando taxa máxima supera latência.
 */
export const CLD1_V3_MODO_PADRAO: ModoV3 = 'rapido';

export const CLD1_V3_DICT_ID_SEM_DICIONARIO = 0;
export const CLD1_V3_DICIONARIO_NICHO_ID = 1;
export const CLD1_V3_GANHO_MINIMO_PADRAO_PCT = 5;

/**
 * Corte de tamanho padrão para uso automático do dicionário de nicho (`dictId = 1`).
 *
 * Evidência auditada (Fase 3): em arquivos pequenos (1–10 KB), o dicionário gerou
 * +179,99% no zstd-3 (4,87x → 13,63x) e +276,34% no zstd-19 (5,25x → 19,75x);
 * nos corpora grandes (1–2,5 MB), o dicionário degradou a taxa (−5% a −13% no nível 19).
 * Com corte em 64 KiB (2× o tamanho do dicionário de 32 KiB), arquivos pequenos usam
 * o dicionário por padrão quando disponível/registrado, e arquivos maiores saem com
 * `dictId = 0`. Opção explícita (`dictId` ou `usarDicionario`) sempre vence o padrão.
 */
export const CLD1_V3_DICT_CUTOFF_BYTES = 64 * 1024; // 65.536 B (64 KiB)
export const CLD1_V3_DICT_DEFAULT_POLICY = 'auto-cutoff' as const;

/**
 * Resolve o `dictId` efetivo aplicando a precedência:
 * 1. `opcoes.dictId` explícito (sempre vence — inclusive `0` em arquivo pequeno ou `> 0` em grande).
 * 2. `opcoes.usarDicionario === false` → `0`.
 * 3. `opcoes.usarDicionario === true` → `dictIdPadrao` (padrão `1`).
 * 4. Padrão automático por corte: se `tamanhoOriginalBytes > 0 && tamanhoOriginalBytes <= corteBytes`
 *    e `dicionarioDisponivel` for `true`, retorna `dictIdPadrao`; caso contrário, `0`.
 */
export function resolverDictIdV3(
  tamanhoOriginalBytes: number,
  opcoes: {
    dictId?: number;
    usarDicionario?: boolean;
    corteBytes?: number;
    dictIdPadrao?: number;
    dicionarioDisponivel?: boolean;
  } = {}
): number {
  if (opcoes.dictId !== undefined) {
    return opcoes.dictId;
  }
  if (opcoes.usarDicionario === false) {
    return CLD1_V3_DICT_ID_SEM_DICIONARIO;
  }
  const dictIdPadrao = opcoes.dictIdPadrao ?? CLD1_V3_DICIONARIO_NICHO_ID;
  if (opcoes.usarDicionario === true) {
    return dictIdPadrao;
  }
  const corteBytes = opcoes.corteBytes ?? CLD1_V3_DICT_CUTOFF_BYTES;
  const disponivel = opcoes.dicionarioDisponivel ?? true;
  if (disponivel && tamanhoOriginalBytes > 0 && tamanhoOriginalBytes <= corteBytes) {
    return dictIdPadrao;
  }
  return CLD1_V3_DICT_ID_SEM_DICIONARIO;
}

export interface ZstdEngine {
  compress(bytes: Uint8Array, nivel: number): Uint8Array;
  decompress(bytes: Uint8Array): Uint8Array;
  compressWithDict?(bytes: Uint8Array, nivel: number, dict: Uint8Array): Uint8Array;
  decompressWithDict?(bytes: Uint8Array, dict: Uint8Array): Uint8Array;
}

export interface DicionarioZstdV3 {
  id: number;
  bytes: Uint8Array;
  sha256?: string;
  nome?: string;
}

export interface OpcoesCompressaoV3 {
  modo?: ModoV3;
  motor?: ZstdEngine;
  /** ID numérico do dicionário explícito (`0` força sem dicionário; `> 0` força esse ID). */
  dictId?: number;
  /** Força dicionário de nicho (`true`) ou desliga (`false`), vencendo o corte automático. */
  usarDicionario?: boolean;
  /** Sobrescreve o corte de tamanho em bytes (padrão: `CLD1_V3_DICT_CUTOFF_BYTES` = 64 KiB). */
  corteDicionarioBytes?: number;
  /** Dicionário zstd explícito (usado junto com `dictId > 0`, `usarDicionario: true` ou corte automático). */
  dicionario?: Uint8Array;
}

export interface OpcoesDescompressaoV3 {
  motor?: ZstdEngine;
  /** Dicionário zstd explícito para decodificar arquivo com `dictId > 0`. */
  dicionario?: Uint8Array;
  /** Mapa opcional `dictId -> bytes` usado antes do registro global. */
  dicionarios?: Readonly<Record<number, Uint8Array>>;
}

export interface EncodeV3Result {
  bytes: Uint8Array;
  version: 3;
  codec: CodecV3Nome;
  modo: ModoV3;
  nivelZstd: 3 | 19;
  dictId: number;
  originalBytes: number;
  payloadBytes: number;
  headerBytes: number;
  footerBytes: number;
  overheadBytes: number;
  timeMs: number;
}

export interface DecodeV3Result {
  bytes: Uint8Array;
  version: 3;
  codec: CodecV3Nome;
  modo: ModoV3;
  nivelZstd: 3 | 19;
  dictId: number;
  originalBytes: number;
  payloadBytes: number;
  checksumVerified: true;
  timeMs: number;
}

export interface ResultadoCompressaoV3 {
  bytes: Uint8Array;
  tamanhoOriginal: number;
  tamanhoComprimido: number;
  taxa: number;
  economiaPercentual: number;
  versao: 3;
  codec: CodecV3Nome;
  modo: ModoV3;
  nivelZstd: 3 | 19;
  dictId: number;
  overheadBytes: number;
  checksumVerificado: true;
  sha256: string;
  sha256Restaurado: string;
  roundTripOk: true;
  tempoCompressaoMs: number;
  tempoDescompressaoMs: number;
}

export interface ResultadoDescompressaoV3 {
  bytes: Uint8Array;
  texto: string | null;
  tamanhoComprimido: number;
  tamanhoOriginal: number;
  versao: 3;
  codec: CodecV3Nome;
  modo: ModoV3;
  nivelZstd: 3 | 19;
  dictId: number;
  checksumVerificado: true;
  sha256: string;
  tempoDescompressaoMs: number;
}

export interface ResultadoVerificacaoV3 {
  valido: boolean;
  estruturaValida: boolean;
  checksumVerificado: boolean;
  formato: 'CLD1' | 'desconhecido';
  versao?: number;
  codec?: CodecV3Nome;
  modo?: ModoV3;
  nivelZstd?: 3 | 19;
  dictId?: number;
  tamanhoComprimido: number;
  tamanhoOriginal?: number;
  payloadBytes?: number;
  sha256?: string;
  tempoVerificacaoMs: number;
  codigoErro?: string;
  erro?: string;
}

const textEncoder = new TextEncoder();
const textDecoderStrict = new TextDecoder('utf-8', { fatal: true });

let registeredEngine: ZstdEngine | null = null;
const registeredDicts = new Map<number, DicionarioZstdV3>();

function bytesToHexLower(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

/**
 * Registra (ou limpa com `null`) o motor zstd WASM global usado por padrão nas APIs v3.
 * Não há fallback silencioso para CLD1 v2 ou gzip se nenhum motor estiver registrado.
 */
export function registrarMotorZstdV3(motor: ZstdEngine | null): void {
  registeredEngine = motor;
}

export function obterMotorZstdV3(): ZstdEngine | null {
  return registeredEngine;
}

/**
 * Registra um dicionário zstd identificado por `id` (> 0).
 * Se `sha256` for fornecido, valida imediatamente de forma síncrona (FIPS 180-4)
 * e rejeita qualquer divergência com `CodecSecurityError('DICTIONARY_HASH_MISMATCH')`.
 */
export function registrarDicionarioZstdV3(dict: DicionarioZstdV3): void {
  if (!Number.isInteger(dict.id) || dict.id <= 0 || dict.id > 0xffffffff) {
    throw new CodecSecurityError(
      'INVALID_DICT_ID',
      `ID de dicionário v3 inválido: ${String(dict.id)}. Use inteiro entre 1 e 4294967295.`
    );
  }
  if (!(dict.bytes instanceof Uint8Array) || dict.bytes.byteLength === 0) {
    throw new CodecSecurityError(
      'MISSING_DICTIONARY',
      `Bytes do dicionário v3 (dictId=${dict.id}) ausentes ou vazios.`
    );
  }
  const actualSha256 = bytesToHexLower(sha256BytesSync(dict.bytes));
  if (dict.sha256 && dict.sha256.toLowerCase() !== actualSha256) {
    throw new CodecSecurityError(
      'DICTIONARY_HASH_MISMATCH',
      `SHA-256 do dicionário dictId=${dict.id} diverge do esperado (obtido ${actualSha256}).`
    );
  }
  registeredDicts.set(dict.id, {
    id: dict.id,
    bytes: dict.bytes.slice(),
    sha256: actualSha256,
    nome: dict.nome,
  });
}

export function removerDicionarioZstdV3(id?: number): void {
  if (typeof id === 'number') {
    registeredDicts.delete(id);
    return;
  }
  registeredDicts.clear();
}

export function obterDicionarioZstdV3(id: number): DicionarioZstdV3 | null {
  return registeredDicts.get(id) ?? null;
}

export function listarDicionariosZstdV3(): number[] {
  return Array.from(registeredDicts.keys()).sort((a, b) => a - b);
}

function resolveDictionary(
  dictId: number,
  explicitDict?: Uint8Array,
  explicitMap?: Readonly<Record<number, Uint8Array>>
): Uint8Array | null {
  if (dictId === CLD1_V3_DICT_ID_SEM_DICIONARIO) {
    return null;
  }
  if (explicitDict) {
    if (explicitDict.byteLength === 0) {
      throw new CodecSecurityError(
        'MISSING_DICTIONARY',
        `Dicionário explícito vazio para dictId=${dictId}.`
      );
    }
    return explicitDict;
  }
  if (explicitMap && explicitMap[dictId]) {
    const candidate = explicitMap[dictId];
    if (candidate.byteLength === 0) {
      throw new CodecSecurityError(
        'MISSING_DICTIONARY',
        `Dicionário vazio fornecido em opcoes.dicionarios[${dictId}].`
      );
    }
    return candidate;
  }
  const registered = registeredDicts.get(dictId);
  if (registered) {
    return registered.bytes;
  }
  throw new CodecSecurityError(
    'MISSING_DICTIONARY',
    `Dicionário zstd ausente ou desconhecido para dictId=${dictId}. Carregue e registre o dicionário correspondente antes de descomprimir ou comprimir.`
  );
}

function resolveEngine(explicit?: ZstdEngine): ZstdEngine {
  const engine = explicit ?? registeredEngine;
  if (!engine) {
    throw new CodecSecurityError(
      'WASM_UNAVAILABLE',
      'Motor Rust/WASM (zstd) indisponível para CLD1 v3. Carregue e registre o módulo WASM antes de comprimir ou descomprimir v3 (sem fallback silencioso).'
    );
  }
  return engine;
}

function hasMagic(bytes: Uint8Array): boolean {
  if (bytes.byteLength < MAGIC.byteLength) return false;
  for (let i = 0; i < MAGIC.byteLength; i++) {
    if (bytes[i] !== MAGIC[i]) return false;
  }
  return true;
}

function isTruncatedMagic(bytes: Uint8Array): boolean {
  if (bytes.byteLength === 0) return true;
  if (bytes.byteLength >= MAGIC.byteLength) return false;
  for (let i = 0; i < bytes.byteLength; i++) {
    if (bytes[i] !== MAGIC[i]) return false;
  }
  return true;
}

export function isCljsonV3Format(bytes: Uint8Array): boolean {
  return hasMagic(bytes) && bytes.byteLength >= 5 && bytes[4] === CLD1_V3_VERSION;
}

function constantTimeEqual32(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== CLD1_V3_FOOTER_BYTES || b.byteLength !== CLD1_V3_FOOTER_BYTES) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < CLD1_V3_FOOTER_BYTES; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function readU32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

function writeU32LE(bytes: Uint8Array, offset: number, value: number): void {
  const v = value >>> 0;
  bytes[offset] = v & 0xff;
  bytes[offset + 1] = (v >>> 8) & 0xff;
  bytes[offset + 2] = (v >>> 16) & 0xff;
  bytes[offset + 3] = (v >>> 24) & 0xff;
}

function resolveMode(modo: ModoV3): { modoByte: number; nivelZstd: 3 | 19 } {
  if (modo === 'rapido') {
    return { modoByte: CLD1_V3_MODO_RAPIDO, nivelZstd: CLD1_V3_NIVEIS.rapido };
  }
  if (modo === 'forte') {
    return { modoByte: CLD1_V3_MODO_FORTE, nivelZstd: CLD1_V3_NIVEIS.forte };
  }
  throw new CodecSecurityError(
    'INVALID_MODE',
    `Modo v3 inválido: "${String(modo)}". Use "rapido" (nível 3) ou "forte" (nível 19).`
  );
}

function parseModeByte(modoByte: number): { modo: ModoV3; nivelZstd: 3 | 19 } {
  if (modoByte === CLD1_V3_MODO_RAPIDO) {
    return { modo: 'rapido', nivelZstd: CLD1_V3_NIVEIS.rapido };
  }
  if (modoByte === CLD1_V3_MODO_FORTE) {
    return { modo: 'forte', nivelZstd: CLD1_V3_NIVEIS.forte };
  }
  throw new CodecSecurityError(
    'INVALID_MODE',
    `Byte de modo v3 inválido: 0x${modoByte.toString(16).padStart(2, '0')}.`
  );
}

interface ParsedV3Header {
  version: 3;
  codec: CodecV3Nome;
  modo: ModoV3;
  nivelZstd: 3 | 19;
  originalSize: number;
  payloadSize: number;
  dictId: number;
  payload: Uint8Array;
  expectedChecksum: Uint8Array;
}

function parseV3Header(bytes: Uint8Array): ParsedV3Header {
  if (isTruncatedMagic(bytes)) {
    throw new CodecSecurityError(
      'TRUNCATED_INPUT',
      `Contêiner CLD1 v3 truncado (${bytes.byteLength} B < mínimo de ${CLD1_V3_OVERHEAD_BYTES} B).`
    );
  }
  if (!hasMagic(bytes)) {
    throw new CodecSecurityError(
      'INVALID_MAGIC',
      'Formato inválido: assinatura mágica CLD1 não encontrada.'
    );
  }
  if (bytes.byteLength < 5) {
    throw new CodecSecurityError('TRUNCATED_INPUT', 'Contêiner CLD1 v3 truncado no cabeçalho.');
  }
  const version = bytes[4];
  if (version !== CLD1_V3_VERSION) {
    throw new CodecSecurityError(
      'UNSUPPORTED_VERSION',
      `Versão CLD1 não suportada pelo decoder v3: ${version}.`
    );
  }
  if (bytes.byteLength < CLD1_V3_OVERHEAD_BYTES) {
    throw new CodecSecurityError(
      'TRUNCATED_INPUT',
      `Contêiner CLD1 v3 truncado (${bytes.byteLength} B < mínimo de ${CLD1_V3_OVERHEAD_BYTES} B).`
    );
  }

  const codecByte = bytes[5];
  if (codecByte !== CLD1_V3_CODEC_ZSTD) {
    throw new CodecSecurityError(
      'INVALID_CODEC',
      `Codec CLD1 v3 inválido ou não suportado: 0x${codecByte.toString(16).padStart(2, '0')}.`
    );
  }

  const { modo, nivelZstd } = parseModeByte(bytes[6]);

  const flags = bytes[7];
  if (flags !== CLD1_V3_FLAGS_NONE) {
    throw new CodecSecurityError(
      'INVALID_FLAGS',
      `Flags reservadas inválidas no cabeçalho CLD1 v3: 0x${flags.toString(16).padStart(2, '0')}.`
    );
  }

  const originalSize = readU32LE(bytes, 8);
  if (originalSize > CODEC_LIMITS.MAX_DECODED_BYTES) {
    throw new CodecSecurityError(
      'OUTPUT_LIMIT_EXCEEDED',
      `originalSize (${originalSize} B) excede o limite de ${CODEC_LIMITS.MAX_DECODED_BYTES} B.`
    );
  }

  const payloadSize = readU32LE(bytes, 12);
  if (payloadSize === 0) {
    throw new CodecSecurityError(
      'TRUNCATED_INPUT',
      'Contêiner CLD1 v3 inválido: payloadSize igual a zero.'
    );
  }
  if (payloadSize > CLD1_V3_MAX_PAYLOAD_BYTES) {
    throw new CodecSecurityError(
      'OUTPUT_LIMIT_EXCEEDED',
      `payloadSize (${payloadSize} B) excede o teto permitido de ${CLD1_V3_MAX_PAYLOAD_BYTES} B.`
    );
  }

  const dictId = readU32LE(bytes, 16);

  const expectedTotal = CLD1_V3_HEADER_BYTES + payloadSize + CLD1_V3_FOOTER_BYTES;
  if (bytes.byteLength < expectedTotal) {
    throw new CodecSecurityError(
      'TRUNCATED_INPUT',
      `Contêiner CLD1 v3 truncado (${bytes.byteLength} B < esperado ${expectedTotal} B).`
    );
  }
  if (bytes.byteLength > expectedTotal) {
    throw new CodecSecurityError(
      'TRAILING_BYTES',
      `Bytes excedentes detectados no contêiner CLD1 v3 (${bytes.byteLength} B > esperado ${expectedTotal} B).`
    );
  }

  const payload = bytes.subarray(CLD1_V3_HEADER_BYTES, CLD1_V3_HEADER_BYTES + payloadSize);
  const expectedChecksum = bytes.subarray(
    CLD1_V3_HEADER_BYTES + payloadSize,
    expectedTotal
  );

  return {
    version: 3,
    codec: 'zstd',
    modo,
    nivelZstd,
    originalSize,
    payloadSize,
    dictId,
    payload,
    expectedChecksum,
  };
}

/**
 * Codifica bytes originais no contêiner CLD1 v3 (síncrono), usando o motor zstd WASM fornecido/registrado.
 */
export function encodeV3Container(
  originalBytes: Uint8Array,
  opcoes: OpcoesCompressaoV3 = {}
): EncodeV3Result {
  if (originalBytes.byteLength > CODEC_LIMITS.MAX_DECODED_BYTES) {
    throw new CodecSecurityError(
      'INPUT_LIMIT_EXCEEDED',
      `Entrada (${originalBytes.byteLength} B) excede o limite de ${CODEC_LIMITS.MAX_DECODED_BYTES} B.`
    );
  }

  const modo: ModoV3 = opcoes.modo ?? CLD1_V3_MODO_PADRAO;
  const { modoByte, nivelZstd } = resolveMode(modo);
  const defaultDictAvailable =
    Boolean(opcoes.dicionario) || registeredDicts.has(CLD1_V3_DICIONARIO_NICHO_ID);
  const dictId = resolverDictIdV3(originalBytes.byteLength, {
    dictId: opcoes.dictId,
    usarDicionario: opcoes.usarDicionario,
    corteBytes: opcoes.corteDicionarioBytes,
    dictIdPadrao: CLD1_V3_DICIONARIO_NICHO_ID,
    dicionarioDisponivel: defaultDictAvailable,
  });
  if (!Number.isInteger(dictId) || dictId < 0 || dictId > 0xffffffff) {
    throw new CodecSecurityError(
      'INVALID_DICT_ID',
      `dictId inválido: ${String(dictId)}. Use 0 (sem dicionário) ou inteiro entre 1 e 4294967295.`
    );
  }
  const dictBytes = resolveDictionary(dictId, opcoes.dicionario);
  const engine = resolveEngine(opcoes.motor);

  const start = performance.now();
  let payload: Uint8Array;
  try {
    if (dictId !== CLD1_V3_DICT_ID_SEM_DICIONARIO && dictBytes) {
      if (typeof engine.compressWithDict !== 'function') {
        throw new CodecSecurityError(
          'UNSUPPORTED_DICT_ID',
          `O motor zstd carregado não suporta compressão com dicionário (dictId=${dictId}).`
        );
      }
      payload = engine.compressWithDict(originalBytes, nivelZstd, dictBytes);
    } else {
      payload = engine.compress(originalBytes, nivelZstd);
    }
  } catch (err) {
    if (err instanceof CodecSecurityError) throw err;
    throw new CodecSecurityError(
      'ZSTD_ENCODE_ERROR',
      err instanceof Error ? err.message : 'Falha ao comprimir com motor zstd WASM.'
    );
  }

  if (payload.byteLength === 0) {
    throw new CodecSecurityError('ZSTD_ENCODE_ERROR', 'Motor zstd devolveu payload vazio.');
  }
  if (payload.byteLength > CLD1_V3_MAX_PAYLOAD_BYTES) {
    throw new CodecSecurityError(
      'OUTPUT_LIMIT_EXCEEDED',
      `Payload comprimido (${payload.byteLength} B) excede o teto de ${CLD1_V3_MAX_PAYLOAD_BYTES} B.`
    );
  }

  const checksum = sha256BytesSync(originalBytes);
  const totalSize = CLD1_V3_HEADER_BYTES + payload.byteLength + CLD1_V3_FOOTER_BYTES;
  const out = new Uint8Array(totalSize);

  out.set(MAGIC, 0);
  out[4] = CLD1_V3_VERSION;
  out[5] = CLD1_V3_CODEC_ZSTD;
  out[6] = modoByte;
  out[7] = CLD1_V3_FLAGS_NONE;
  writeU32LE(out, 8, originalBytes.byteLength);
  writeU32LE(out, 12, payload.byteLength);
  writeU32LE(out, 16, dictId);
  out.set(payload, CLD1_V3_HEADER_BYTES);
  out.set(checksum, CLD1_V3_HEADER_BYTES + payload.byteLength);

  return {
    bytes: out,
    version: 3,
    codec: 'zstd',
    modo,
    nivelZstd,
    dictId,
    originalBytes: originalBytes.byteLength,
    payloadBytes: payload.byteLength,
    headerBytes: CLD1_V3_HEADER_BYTES,
    footerBytes: CLD1_V3_FOOTER_BYTES,
    overheadBytes: CLD1_V3_OVERHEAD_BYTES,
    timeMs: performance.now() - start,
  };
}

/**
 * Decodifica e valida integralmente um contêiner CLD1 v3 (síncrono).
 * Sempre verifica cabeçalho, dicionário exigido (se `dictId > 0`), limites anti-bomba,
 * tamanho exato e SHA-256 do rodapé.
 */
export function decodeV3Container(
  bytes: Uint8Array,
  opcoes: OpcoesDescompressaoV3 = {}
): DecodeV3Result {
  const start = performance.now();
  const parsed = parseV3Header(bytes);
  const dictBytes = resolveDictionary(parsed.dictId, opcoes.dicionario, opcoes.dicionarios);
  const engine = resolveEngine(opcoes.motor);

  let decoded: Uint8Array;
  try {
    if (parsed.dictId !== CLD1_V3_DICT_ID_SEM_DICIONARIO && dictBytes) {
      if (typeof engine.decompressWithDict !== 'function') {
        throw new CodecSecurityError(
          'UNSUPPORTED_DICT_ID',
          `O motor zstd carregado não suporta descompressão com dicionário (dictId=${parsed.dictId}).`
        );
      }
      decoded = engine.decompressWithDict(parsed.payload, dictBytes);
    } else {
      decoded = engine.decompress(parsed.payload);
    }
  } catch (err) {
    if (err instanceof CodecSecurityError) throw err;
    throw new CodecSecurityError(
      'ZSTD_DECODE_ERROR',
      err instanceof Error ? err.message : 'Falha ao descomprimir payload zstd WASM.'
    );
  }

  if (decoded.byteLength > CODEC_LIMITS.MAX_DECODED_BYTES) {
    throw new CodecSecurityError(
      'OUTPUT_LIMIT_EXCEEDED',
      `Saída descomprimida (${decoded.byteLength} B) excede o limite de ${CODEC_LIMITS.MAX_DECODED_BYTES} B.`
    );
  }
  if (decoded.byteLength !== parsed.originalSize) {
    throw new CodecSecurityError(
      'LENGTH_MISMATCH',
      `Tamanho restaurado (${decoded.byteLength} B) diverge do originalSize declarado (${parsed.originalSize} B).`
    );
  }

  const actualChecksum = sha256BytesSync(decoded);
  if (!constantTimeEqual32(actualChecksum, parsed.expectedChecksum)) {
    throw new CodecSecurityError(
      'CHECKSUM_MISMATCH',
      'Checksum SHA-256 embutido no rodapé CLD1 v3 não confere com os bytes restaurados.'
    );
  }

  return {
    bytes: decoded,
    version: 3,
    codec: parsed.codec,
    modo: parsed.modo,
    nivelZstd: parsed.nivelZstd,
    dictId: parsed.dictId,
    originalBytes: parsed.originalSize,
    payloadBytes: parsed.payloadSize,
    checksumVerified: true,
    timeMs: performance.now() - start,
  };
}

function normalizeInputV3(dado: DadoEntrada): Uint8Array {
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
      `A entrada (${dado.byteLength} B) excede o limite de ${CODEC_LIMITS.MAX_DECODED_BYTES} B.`
    );
  }
  return dado;
}

/**
 * API pública assíncrona CLD1 v3: comprime com zstd (WASM) em modo `'rapido'` (padrão, nível 3)
 * ou `'forte'` (nível 19), executa round-trip imediato e verifica SHA-256.
 */
export async function comprimirV3(
  dado: DadoEntrada,
  opcoes: OpcoesCompressaoV3 = {}
): Promise<ResultadoCompressaoV3> {
  const inputBytes = normalizeInputV3(dado);
  const encoded = encodeV3Container(inputBytes, opcoes);
  const decoded = decodeV3Container(encoded.bytes, {
    motor: opcoes.motor,
    dicionario: opcoes.dicionario,
  });

  const [shaOriginal, shaRestaurado] = await Promise.all([
    sha256Hex(inputBytes),
    sha256Hex(decoded.bytes),
  ]);
  if (shaOriginal !== shaRestaurado || !bytesEqual(inputBytes, decoded.bytes)) {
    throw new CodecSecurityError(
      'ROUND_TRIP_MISMATCH',
      'Falha na verificação round-trip bit a bit do contêiner CLD1 v3.'
    );
  }

  const taxa = inputBytes.byteLength === 0 ? 0 : inputBytes.byteLength / encoded.bytes.byteLength;
  const economiaPercentual =
    inputBytes.byteLength === 0
      ? 0
      : ((inputBytes.byteLength - encoded.bytes.byteLength) / inputBytes.byteLength) * 100;

  return {
    bytes: encoded.bytes,
    tamanhoOriginal: inputBytes.byteLength,
    tamanhoComprimido: encoded.bytes.byteLength,
    taxa,
    economiaPercentual,
    versao: 3,
    codec: 'zstd',
    modo: encoded.modo,
    nivelZstd: encoded.nivelZstd,
    dictId: encoded.dictId,
    overheadBytes: CLD1_V3_OVERHEAD_BYTES,
    checksumVerificado: true,
    sha256: shaOriginal,
    sha256Restaurado: shaRestaurado,
    roundTripOk: true,
    tempoCompressaoMs: encoded.timeMs,
    tempoDescompressaoMs: decoded.timeMs,
  };
}

/**
 * API pública assíncrona CLD1 v3: descomprime e valida integridade SHA-256 embutida.
 */
export async function descomprimirV3(
  bytes: Uint8Array,
  opcoes: OpcoesDescompressaoV3 = {}
): Promise<ResultadoDescompressaoV3> {
  const decoded = decodeV3Container(bytes, opcoes);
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
    tamanhoOriginal: decoded.originalBytes,
    versao: 3,
    codec: decoded.codec,
    modo: decoded.modo,
    nivelZstd: decoded.nivelZstd,
    dictId: decoded.dictId,
    checksumVerificado: true,
    sha256,
    tempoDescompressaoMs: decoded.timeMs,
  };
}

/**
 * Verifica um contêiner CLD1 v3 sem lançar exceções, expondo versão, codec, modo e `checksumVerificado`.
 */
export async function verificarV3(
  bytes: Uint8Array,
  opcoes: OpcoesDescompressaoV3 = {}
): Promise<ResultadoVerificacaoV3> {
  const start = performance.now();
  if (isTruncatedMagic(bytes)) {
    return {
      valido: false,
      estruturaValida: false,
      checksumVerificado: false,
      formato: bytes.byteLength === 0 ? 'desconhecido' : 'CLD1',
      tamanhoComprimido: bytes.byteLength,
      tempoVerificacaoMs: performance.now() - start,
      codigoErro: 'TRUNCATED_INPUT',
      erro: `Contêiner CLD1 v3 truncado (${bytes.byteLength} B < mínimo de ${CLD1_V3_OVERHEAD_BYTES} B).`,
    };
  }
  if (!hasMagic(bytes)) {
    return {
      valido: false,
      estruturaValida: false,
      checksumVerificado: false,
      formato: 'desconhecido',
      tamanhoComprimido: bytes.byteLength,
      tempoVerificacaoMs: performance.now() - start,
      codigoErro: 'INVALID_MAGIC',
      erro: 'Formato inválido: assinatura CLD1 não encontrada.',
    };
  }

  const versionByte = bytes.byteLength >= 5 ? bytes[4] : undefined;
  let parsedInfo: Partial<ParsedV3Header> = {};

  try {
    const parsed = parseV3Header(bytes);
    parsedInfo = parsed;
    const decoded = decodeV3Container(bytes, opcoes);
    const sha256 = await sha256Hex(decoded.bytes);
    return {
      valido: true,
      estruturaValida: true,
      checksumVerificado: true,
      formato: 'CLD1',
      versao: 3,
      codec: decoded.codec,
      modo: decoded.modo,
      nivelZstd: decoded.nivelZstd,
      dictId: decoded.dictId,
      tamanhoComprimido: bytes.byteLength,
      tamanhoOriginal: decoded.originalBytes,
      payloadBytes: decoded.payloadBytes,
      sha256,
      tempoVerificacaoMs: performance.now() - start,
    };
  } catch (err) {
    return {
      valido: false,
      estruturaValida: false,
      checksumVerificado: false,
      formato: 'CLD1',
      versao: versionByte,
      codec: parsedInfo.codec,
      modo: parsedInfo.modo,
      nivelZstd: parsedInfo.nivelZstd,
      dictId: parsedInfo.dictId,
      tamanhoComprimido: bytes.byteLength,
      tamanhoOriginal: parsedInfo.originalSize,
      payloadBytes: parsedInfo.payloadSize,
      tempoVerificacaoMs: performance.now() - start,
      codigoErro: err instanceof CodecSecurityError ? err.code : 'DECODE_ERROR',
      erro: err instanceof Error ? err.message : 'Falha desconhecida ao verificar CLD1 v3.',
    };
  }
}
