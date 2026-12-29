/**
 * Entry point do componente React (`compressor-lossless/react`).
 * Requer `react` e `react-dom` como peerDependencies.
 * Para estilização no navegador, importe explicitamente `compressor-lossless/styles.css`.
 */
export {
  CompressorWidget,
  DEFAULT_LIMITE_BYTES,
  DEFAULT_MOTOR_WIDGET,
  MAX_LIMITE_BYTES,
  normalizarLimiteBytes,
} from '../widget';

export type {
  CompressorWidgetProps,
  IdiomaWidget,
  MotorCodecWidget,
  ResultadoDescompressaoWidget,
  ResultadoGzipWidget,
  ResultadoWidget,
  TemaWidget,
  WasmWorkerConfig,
  WorkerErrorCode,
} from '../widget';
