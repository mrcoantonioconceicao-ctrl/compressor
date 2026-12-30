import type { CodecMode, EncodeStats } from '../core/cld1';
import type { CodecV3Nome, ModoV3 } from '../core/cld1v3';
import type { ResultadoVerificacao } from '../core/types';

export type TemaWidget = 'claro' | 'escuro' | 'auto';
export type IdiomaWidget = 'pt-BR' | 'en';

/**
 * Motores selecionáveis na UI do widget:
 * - `'v3-rapido'`: padrão interativo (CLD1 v3 + zstd nível 3 via Rust/WASM).
 * - `'v3-forte'`: arquivo frio (CLD1 v3 + zstd nível 19 via Rust/WASM).
 * - `'cld1-v2'`: modo puro TypeScript inspecionável (dicionário visível, sem WASM).
 */
export type MotorCodecWidget = 'v3-rapido' | 'v3-forte' | 'cld1-v2';

export const DEFAULT_MOTOR_WIDGET: MotorCodecWidget = 'v3-rapido';

/**
 * Política de dicionário de nicho (`dictId = 1`) no widget:
 * - `'auto'`: padrão — usa dicionário apenas para entradas ≤ 64 KiB (`CLD1_V3_DICT_CUTOFF_BYTES`) quando disponível.
 * - `'ligado'`: força uso do dicionário (falha explicitamente com `MISSING_DICTIONARY` se ausente).
 * - `'desligado'`: força `dictId = 0` mesmo em arquivos pequenos.
 */
export type ModoDicionarioWidget = 'auto' | 'ligado' | 'desligado';

export const DEFAULT_DICT_MODE_WIDGET: ModoDicionarioWidget = 'auto';

export type WorkerProgressPhase =
  | 'iniciando'
  | 'carregando-wasm'
  | 'comprimindo'
  | 'descomprimindo'
  | 'verificando'
  | 'gzip';

export type WorkerErrorCode =
  | 'WORKER_INDISPONIVEL'
  | 'OPERACAO_CANCELADA'
  | 'WORKER_ERRO'
  | 'LIMITE_EXCEDIDO'
  | 'WASM_UNAVAILABLE'
  | 'WASM_CSP_BLOCKED'
  | string;

export interface WasmWorkerConfig {
  /** URL mesma-origem do artefato irmão `motor_poc_bg.wasm`. */
  wasmUrl?: string;
  /** URL mesma-origem do glue JS ESM `motor_poc.js` (target `web`). */
  wasmGlueUrl?: string;
  /** URL mesma-origem opcional do dicionário de nicho `niche-v1.dict` (`dictId = 1`). */
  dictUrl?: string;
  /** Origem da página hospedeira (para validar mesma-origem dentro de Blob URL Workers). */
  hostOrigin?: string;
}

export type WorkerRequest =
  | {
      id: number;
      tipo: 'comprimir';
      buffer: ArrayBuffer;
      compararGzip: boolean;
      motor?: MotorCodecWidget;
      dictMode?: ModoDicionarioWidget;
      wasmConfig?: WasmWorkerConfig;
    }
  | {
      id: number;
      tipo: 'descomprimir';
      buffer: ArrayBuffer;
      wasmConfig?: WasmWorkerConfig;
    }
  | {
      id: number;
      tipo: 'verificar';
      buffer: ArrayBuffer;
      wasmConfig?: WasmWorkerConfig;
    };

export interface ResultadoGzipWidget {
  suportado: boolean;
  bytes?: Uint8Array;
  tamanhoComprimido?: number;
  taxa?: number;
  economiaPercentual?: number;
  tempoCompressaoMs?: number;
  tempoDescompressaoMs?: number;
  sha256Restaurado?: string;
  roundTripOk?: boolean;
  erro?: string;
}

export interface ResultadoGzipTransfer {
  suportado: boolean;
  buffer?: ArrayBuffer;
  tamanhoComprimido?: number;
  taxa?: number;
  economiaPercentual?: number;
  tempoCompressaoMs?: number;
  tempoDescompressaoMs?: number;
  sha256Restaurado?: string;
  roundTripOk?: boolean;
  erro?: string;
}

export interface ResultadoCompressaoTransfer {
  buffer: ArrayBuffer;
  tamanhoOriginal: number;
  tamanhoComprimido: number;
  taxa: number;
  economiaPercentual: number;
  modo: CodecMode;
  versao?: 1 | 2 | 3;
  codec?: 'cld1' | CodecV3Nome;
  modoV3?: ModoV3;
  nivelZstd?: 3 | 19;
  dictId?: number;
  checksumVerificado?: boolean;
  sha256: string;
  sha256Restaurado: string;
  roundTripOk: boolean;
  tempoCompressaoMs: number;
  tempoDescompressaoMs: number;
  stats: EncodeStats;
  gzip?: ResultadoGzipTransfer;
}

export interface ResultadoDescompressaoTransfer {
  buffer: ArrayBuffer;
  texto: string | null;
  tamanhoComprimido: number;
  tamanhoOriginal: number;
  modo: CodecMode;
  versao?: 1 | 2 | 3;
  codec?: 'cld1' | CodecV3Nome;
  modoV3?: ModoV3;
  nivelZstd?: 3 | 19;
  dictId?: number;
  checksumVerificado?: boolean;
  sha256: string;
  tempoDescompressaoMs: number;
  dicionarioEntradas: number;
  refDicionario: number;
  refSequencia: number;
  literais: number;
}

export type WorkerResponse =
  | {
      id: number;
      tipo: 'progresso';
      fase: WorkerProgressPhase;
    }
  | {
      id: number;
      tipo: 'resultado-comprimir';
      payload: ResultadoCompressaoTransfer;
    }
  | {
      id: number;
      tipo: 'resultado-descomprimir';
      payload: ResultadoDescompressaoTransfer;
    }
  | {
      id: number;
      tipo: 'resultado-verificar';
      payload: ResultadoVerificacao;
    }
  | {
      id: number;
      tipo: 'erro';
      codigo: WorkerErrorCode;
      mensagem: string;
    };

/**
 * Métricas e artefatos entregues ao hospedeiro pelo callback `onResultado`.
 */
export interface ResultadoWidget {
  operacao: 'comprimir';
  nomeArquivo: string;
  bytes: Uint8Array;
  tamanhoOriginal: number;
  tamanhoComprimido: number;
  taxa: number;
  economiaPercentual: number;
  modo: CodecMode;
  versao?: 1 | 2 | 3;
  codec?: 'cld1' | CodecV3Nome;
  modoV3?: ModoV3;
  nivelZstd?: 3 | 19;
  dictId?: number;
  checksumVerificado?: boolean;
  sha256: string;
  sha256Restaurado: string;
  roundTripOk: boolean;
  tempoCompressaoMs: number;
  tempoDescompressaoMs: number;
  stats: EncodeStats;
  gzip?: ResultadoGzipWidget;
}

export interface ResultadoDescompressaoWidget {
  nomeArquivo: string;
  bytes: Uint8Array;
  texto: string | null;
  tamanhoComprimido: number;
  tamanhoOriginal: number;
  modo: CodecMode;
  versao?: 1 | 2 | 3;
  codec?: 'cld1' | CodecV3Nome;
  modoV3?: ModoV3;
  nivelZstd?: 3 | 19;
  dictId?: number;
  checksumVerificado?: boolean;
  sha256: string;
  tempoDescompressaoMs: number;
  dicionarioEntradas: number;
  refDicionario: number;
  refSequencia: number;
  literais: number;
}

export interface CompressorWidgetProps {
  tema?: TemaWidget;
  idioma?: IdiomaWidget;
  /** Teto de entrada em bytes UTF-8 / binário (padrão: 8 MiB). */
  limiteBytes?: number;
  mostrarGzip?: boolean;
  /** Modo/motor inicial (padrão: `'v3-rapido'` — zstd nível 3 via Rust/WASM). */
  modoPadrao?: MotorCodecWidget;
  /** Política inicial de dicionário de nicho para v3 (padrão: `'auto'` — corte ≤ 64 KiB). */
  dicionarioPadrao?: ModoDicionarioWidget;
  /** URL mesma-origem opcional para `motor_poc_bg.wasm` (arquivo irmão). */
  wasmUrl?: string;
  /** URL mesma-origem opcional para `motor_poc.js` (target `web` / ESM). */
  wasmGlueUrl?: string;
  /** URL mesma-origem opcional para `niche-v1.dict` (`dictId = 1`). */
  dictUrl?: string;
  onResultado?: (resultado: ResultadoWidget) => void;
  className?: string;
}

export const DEFAULT_LIMITE_BYTES = 8 * 1024 * 1024; // 8 MiB
export const MAX_LIMITE_BYTES = 64 * 1024 * 1024; // 64 MiB (igual a CODEC_LIMITS.MAX_DECODED_BYTES)

/**
 * Normaliza a prop `limiteBytes`:
 * - `Infinity` (e qualquer valor positivo > 64 MiB) é limitado ao teto duro `MAX_LIMITE_BYTES` (64 MiB).
 * - `-Infinity`, `NaN`, `undefined`, zero ou negativos caem para `DEFAULT_LIMITE_BYTES` (8 MiB).
 */
export function normalizarLimiteBytes(limiteBytes?: number): number {
  if (typeof limiteBytes !== 'number' || Number.isNaN(limiteBytes) || limiteBytes <= 0) {
    return DEFAULT_LIMITE_BYTES;
  }
  if (limiteBytes === Infinity) {
    return MAX_LIMITE_BYTES;
  }
  if (!Number.isFinite(limiteBytes)) {
    return DEFAULT_LIMITE_BYTES;
  }
  return Math.min(limiteBytes, MAX_LIMITE_BYTES);
}
