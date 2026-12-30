import type { DadoEntrada } from './types.js';
export declare const CLD1_V3_VERSION = 3;
export declare const CLD1_V3_CODEC_ZSTD = 1;
export declare const CLD1_V3_MODO_RAPIDO = 1;
export declare const CLD1_V3_MODO_FORTE = 2;
export declare const CLD1_V3_FLAGS_NONE = 0;
export declare const CLD1_V3_HEADER_BYTES = 20;
export declare const CLD1_V3_FOOTER_BYTES = 32;
export declare const CLD1_V3_OVERHEAD_BYTES: number;
/**
 * Teto defensivo para o tamanho do payload comprimido (64 MiB + 1 MiB de folga
 * para entradas incompressíveis com overhead de framing zstd).
 */
export declare const CLD1_V3_MAX_PAYLOAD_BYTES: number;
export type ModoV3 = 'rapido' | 'forte';
export type CodecV3Nome = 'zstd';
export declare const CLD1_V3_NIVEIS: Readonly<Record<ModoV3, 3 | 19>>;
/**
 * Modo padrão: `'rapido'` (zstd nível 3) — escolhido para uso interativo
 * (compressão muito mais rápida que CLD1 v2), enquanto `'forte'` (nível 19)
 * é explícito para arquivo frio quando taxa máxima supera latência.
 */
export declare const CLD1_V3_MODO_PADRAO: ModoV3;
export declare const CLD1_V3_DICT_ID_SEM_DICIONARIO = 0;
export declare const CLD1_V3_DICIONARIO_NICHO_ID = 1;
export declare const CLD1_V3_GANHO_MINIMO_PADRAO_PCT = 5;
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
export declare const CLD1_V3_DICT_CUTOFF_BYTES: number;
export declare const CLD1_V3_DICT_DEFAULT_POLICY: 'auto-cutoff';
/**
 * Resolve o `dictId` efetivo aplicando a precedência:
 * 1. `opcoes.dictId` explícito (sempre vence — inclusive `0` em arquivo pequeno ou `> 0` em grande).
 * 2. `opcoes.usarDicionario === false` → `0`.
 * 3. `opcoes.usarDicionario === true` → `dictIdPadrao` (padrão `1`).
 * 4. Padrão automático por corte: se `tamanhoOriginalBytes > 0 && tamanhoOriginalBytes <= corteBytes`
 *    e `dicionarioDisponivel` for `true`, retorna `dictIdPadrao`; caso contrário, `0`.
 */
export declare function resolverDictIdV3(tamanhoOriginalBytes: number, opcoes?: {
    dictId?: number;
    usarDicionario?: boolean;
    corteBytes?: number;
    dictIdPadrao?: number;
    dicionarioDisponivel?: boolean;
}): number;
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
/**
 * Registra (ou limpa com `null`) o motor zstd WASM global usado por padrão nas APIs v3.
 * Não há fallback silencioso para CLD1 v2 ou gzip se nenhum motor estiver registrado.
 */
export declare function registrarMotorZstdV3(motor: ZstdEngine | null): void;
export declare function obterMotorZstdV3(): ZstdEngine | null;
/**
 * Registra um dicionário zstd identificado por `id` (> 0).
 * Se `sha256` for fornecido, valida imediatamente de forma síncrona (FIPS 180-4)
 * e rejeita qualquer divergência com `CodecSecurityError('DICTIONARY_HASH_MISMATCH')`.
 */
export declare function registrarDicionarioZstdV3(dict: DicionarioZstdV3): void;
export declare function removerDicionarioZstdV3(id?: number): void;
export declare function obterDicionarioZstdV3(id: number): DicionarioZstdV3 | null;
export declare function listarDicionariosZstdV3(): number[];
export declare function isCljsonV3Format(bytes: Uint8Array): boolean;
/**
 * Codifica bytes originais no contêiner CLD1 v3 (síncrono), usando o motor zstd WASM fornecido/registrado.
 */
export declare function encodeV3Container(originalBytes: Uint8Array, opcoes?: OpcoesCompressaoV3): EncodeV3Result;
/**
 * Decodifica e valida integralmente um contêiner CLD1 v3 (síncrono).
 * Sempre verifica cabeçalho, dicionário exigido (se `dictId > 0`), limites anti-bomba,
 * tamanho exato e SHA-256 do rodapé.
 */
export declare function decodeV3Container(bytes: Uint8Array, opcoes?: OpcoesDescompressaoV3): DecodeV3Result;
/**
 * API pública assíncrona CLD1 v3: comprime com zstd (WASM) em modo `'rapido'` (padrão, nível 3)
 * ou `'forte'` (nível 19), executa round-trip imediato e verifica SHA-256.
 */
export declare function comprimirV3(dado: DadoEntrada, opcoes?: OpcoesCompressaoV3): Promise<ResultadoCompressaoV3>;
/**
 * API pública assíncrona CLD1 v3: descomprime e valida integridade SHA-256 embutida.
 */
export declare function descomprimirV3(bytes: Uint8Array, opcoes?: OpcoesDescompressaoV3): Promise<ResultadoDescompressaoV3>;
/**
 * Verifica um contêiner CLD1 v3 sem lançar exceções, expondo versão, codec, modo e `checksumVerificado`.
 */
export declare function verificarV3(bytes: Uint8Array, opcoes?: OpcoesDescompressaoV3): Promise<ResultadoVerificacaoV3>;
