import { createContext } from 'react';
import type {
  MotorCodecWidget,
  ResultadoCompressaoTransfer,
  ResultadoDescompressaoTransfer,
  WasmWorkerConfig,
  WorkerErrorCode,
  WorkerProgressPhase,
  WorkerRequest,
  WorkerResponse,
} from './protocol';
import type { ResultadoVerificacao } from '../core/types';
import { createDefaultWorker } from './defaultWorkerFactory';

export type WorkerFactory = () => Worker;

export const WorkerFactoryContext = createContext<WorkerFactory | undefined>(
  undefined
);

export class WidgetWorkerError extends Error {
  public readonly code: WorkerErrorCode;

  constructor(code: WorkerErrorCode, message: string) {
    super(message);
    this.name = 'WidgetWorkerError';
    this.code = code;
    Object.setPrototypeOf(this, WidgetWorkerError.prototype);
  }
}

interface PendingRequest {
  resolve: (response: WorkerResponse) => void;
  reject: (error: WidgetWorkerError) => void;
  onProgress?: (fase: WorkerProgressPhase) => void;
}

/**
 * Copia bytes para um ArrayBuffer próprio para transferência zero-copy ao Worker,
 * preservando intacto o buffer original mantido na interface para downloads.
 */
function copyToTransferBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

/**
 * Verifica apenas os 4 bytes mágicos "CLD1" (sem importar o codec na thread principal).
 */
export function hasCld1Magic(bytes: Uint8Array): boolean {
  return (
    bytes.byteLength >= 4 &&
    bytes[0] === 0x43 &&
    bytes[1] === 0x4c &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x31
  );
}

/**
 * Cliente gerenciador de Web Worker dedicado para o `<CompressorWidget />`.
 * Nunca executa o codec na thread principal: se `Worker` não estiver disponível,
 * recusa explicitamente com `WidgetWorkerError('WORKER_INDISPONIVEL')`.
 */
export class CodecWorkerClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingRequest>();
  private readonly workerFactory?: WorkerFactory;

  constructor(workerFactory?: WorkerFactory) {
    this.workerFactory = workerFactory;
  }

  private ensureWorker(): Worker {
    if (this.worker) {
      return this.worker;
    }

    if (typeof Worker === 'undefined') {
      throw new WidgetWorkerError(
        'WORKER_INDISPONIVEL',
        'Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.'
      );
    }

    const worker = this.workerFactory
      ? this.workerFactory()
      : createDefaultWorker();

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      if (!msg || typeof msg.id !== 'number') return;

      const entry = this.pending.get(msg.id);
      if (!entry) return;

      if (msg.tipo === 'progresso') {
        entry.onProgress?.(msg.fase);
        return;
      }

      this.pending.delete(msg.id);

      if (msg.tipo === 'erro') {
        entry.reject(new WidgetWorkerError(msg.codigo, msg.mensagem));
        return;
      }

      entry.resolve(msg);
    };

    worker.onerror = (event: ErrorEvent) => {
      const baseMessage =
        event.message && event.message.trim().length > 0
          ? event.message.trim()
          : 'Falha inesperada na execução do Web Worker.';
      const cspHint =
        "Verifique se a política CSP do hospedeiro permite `worker-src 'self' blob:` (caso contrário, o navegador pode bloquear o Web Worker).";
      const message = /worker-src\s+'self'\s+blob:/i.test(baseMessage)
        ? baseMessage
        : `${baseMessage} ${cspHint}`;
      this.resetWorker(new WidgetWorkerError('WORKER_ERRO', message));
    };

    worker.onmessageerror = () => {
      this.resetWorker(
        new WidgetWorkerError(
          'WORKER_ERRO',
          'Não foi possível desserializar a resposta do Web Worker.'
        )
      );
    };

    this.worker = worker;
    return worker;
  }

  private resetWorker(error: WidgetWorkerError): void {
    const active = this.worker;
    this.worker = null;
    if (active) {
      active.terminate();
    }
    const entries = Array.from(this.pending.values());
    this.pending.clear();
    for (const entry of entries) {
      entry.reject(error);
    }
  }

  private send(
    request: WorkerRequest,
    transfer: Transferable[],
    onProgress?: (fase: WorkerProgressPhase) => void
  ): Promise<WorkerResponse> {
    const worker = this.ensureWorker();
    return new Promise<WorkerResponse>((resolve, reject) => {
      this.pending.set(request.id, { resolve, reject, onProgress });
      try {
        worker.postMessage(request, transfer);
      } catch (err) {
        this.pending.delete(request.id);
        reject(
          new WidgetWorkerError(
            'WORKER_ERRO',
            err instanceof Error
              ? err.message
              : 'Falha ao enviar dados para o Web Worker.'
          )
        );
      }
    });
  }

  public async comprimir(
    bytes: Uint8Array,
    compararGzip: boolean,
    onProgress?: (fase: WorkerProgressPhase) => void,
    options?: {
      motor?: MotorCodecWidget;
      dictMode?: 'auto' | 'ligado' | 'desligado';
      wasmConfig?: WasmWorkerConfig;
    }
  ): Promise<ResultadoCompressaoTransfer> {
    const id = this.nextId++;
    const buffer = copyToTransferBuffer(bytes);
    const request: WorkerRequest =
      options?.motor || options?.dictMode || options?.wasmConfig
        ? {
            id,
            tipo: 'comprimir',
            buffer,
            compararGzip,
            ...(options.motor ? { motor: options.motor } : {}),
            ...(options.dictMode ? { dictMode: options.dictMode } : {}),
            ...(options.wasmConfig ? { wasmConfig: options.wasmConfig } : {}),
          }
        : { id, tipo: 'comprimir', buffer, compararGzip };
    const response = await this.send(request, [buffer], onProgress);
    if (response.tipo !== 'resultado-comprimir') {
      throw new WidgetWorkerError(
        'WORKER_ERRO',
        'Resposta inesperada do Web Worker para compressão.'
      );
    }
    return response.payload;
  }

  public async descomprimir(
    bytes: Uint8Array,
    onProgress?: (fase: WorkerProgressPhase) => void,
    wasmConfig?: WasmWorkerConfig
  ): Promise<ResultadoDescompressaoTransfer> {
    const id = this.nextId++;
    const buffer = copyToTransferBuffer(bytes);
    const request: WorkerRequest = wasmConfig
      ? { id, tipo: 'descomprimir', buffer, wasmConfig }
      : { id, tipo: 'descomprimir', buffer };
    const response = await this.send(request, [buffer], onProgress);
    if (response.tipo !== 'resultado-descomprimir') {
      throw new WidgetWorkerError(
        'WORKER_ERRO',
        'Resposta inesperada do Web Worker para descompressão.'
      );
    }
    return response.payload;
  }

  public async verificar(
    bytes: Uint8Array,
    onProgress?: (fase: WorkerProgressPhase) => void,
    wasmConfig?: WasmWorkerConfig
  ): Promise<ResultadoVerificacao> {
    const id = this.nextId++;
    const buffer = copyToTransferBuffer(bytes);
    const request: WorkerRequest = wasmConfig
      ? { id, tipo: 'verificar', buffer, wasmConfig }
      : { id, tipo: 'verificar', buffer };
    const response = await this.send(request, [buffer], onProgress);
    if (response.tipo !== 'resultado-verificar') {
      throw new WidgetWorkerError(
        'WORKER_ERRO',
        'Resposta inesperada do Web Worker para verificação.'
      );
    }
    return response.payload;
  }

  /**
   * Cancela imediatamente qualquer operação em andamento encerrando o Worker.
   * A próxima operação criará automaticamente um novo Worker limpo.
   */
  public cancelar(): void {
    if (!this.worker && this.pending.size === 0) return;
    this.resetWorker(
      new WidgetWorkerError('OPERACAO_CANCELADA', 'Operação cancelada pelo usuário.')
    );
  }

  public destruir(): void {
    this.cancelar();
  }
}
