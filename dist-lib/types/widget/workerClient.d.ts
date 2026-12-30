import type { MotorCodecWidget, ResultadoCompressaoTransfer, ResultadoDescompressaoTransfer, WasmWorkerConfig, WorkerErrorCode, WorkerProgressPhase } from './protocol.js';
import type { ResultadoVerificacao } from '../core/types.js';
export type WorkerFactory = () => Worker;
export declare const WorkerFactoryContext: import("react").Context<WorkerFactory>;
export declare class WidgetWorkerError extends Error {
    readonly code: WorkerErrorCode;
    constructor(code: WorkerErrorCode, message: string);
}
/**
 * Verifica apenas os 4 bytes mágicos "CLD1" (sem importar o codec na thread principal).
 */
export declare function hasCld1Magic(bytes: Uint8Array): boolean;
/**
 * Cliente gerenciador de Web Worker dedicado para o `<CompressorWidget />`.
 * Nunca executa o codec na thread principal: se `Worker` não estiver disponível,
 * recusa explicitamente com `WidgetWorkerError('WORKER_INDISPONIVEL')`.
 */
export declare class CodecWorkerClient {
    private worker;
    private nextId;
    private pending;
    private readonly workerFactory?;
    constructor(workerFactory?: WorkerFactory);
    private ensureWorker;
    private resetWorker;
    private send;
    comprimir(bytes: Uint8Array, compararGzip: boolean, onProgress?: (fase: WorkerProgressPhase) => void, options?: {
        motor?: MotorCodecWidget;
        dictMode?: 'auto' | 'ligado' | 'desligado';
        wasmConfig?: WasmWorkerConfig;
    }): Promise<ResultadoCompressaoTransfer>;
    descomprimir(bytes: Uint8Array, onProgress?: (fase: WorkerProgressPhase) => void, wasmConfig?: WasmWorkerConfig): Promise<ResultadoDescompressaoTransfer>;
    verificar(bytes: Uint8Array, onProgress?: (fase: WorkerProgressPhase) => void, wasmConfig?: WasmWorkerConfig): Promise<ResultadoVerificacao>;
    /**
     * Cancela imediatamente qualquer operação em andamento encerrando o Worker.
     * A próxima operação criará automaticamente um novo Worker limpo.
     */
    cancelar(): void;
    destruir(): void;
}
