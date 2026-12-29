import type { CodecMode, EncodeStats } from '../core/cld1';
import type { ResultadoVerificacao } from '../core/types';

export type TemaWidget = 'claro' | 'escuro' | 'auto';
export type IdiomaWidget = 'pt-BR' | 'en';

export type WorkerProgressPhase =
  | 'iniciando'
  | 'comprimindo'
  | 'descomprimindo'
  | 'verificando'
  | 'gzip';

export type WorkerErrorCode =
  | 'WORKER_INDISPONIVEL'
  | 'OPERACAO_CANCELADA'
  | 'WORKER_ERRO'
  | 'LIMITE_EXCEDIDO'
  | string;

export type WorkerRequest =
  | {
      id: number;
      tipo: 'comprimir';
      buffer: ArrayBuffer;
      compararGzip: boolean;
    }
  | {
      id: number;
      tipo: 'descomprimir';
      buffer: ArrayBuffer;
    }
  | {
      id: number;
      tipo: 'verificar';
      buffer: ArrayBuffer;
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
  versao?: 1 | 2;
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
  versao?: 1 | 2;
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
  versao?: 1 | 2;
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
  versao?: 1 | 2;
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
