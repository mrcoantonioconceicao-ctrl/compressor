/**
 * Entry point do componente React (`compressor-lossless/react`).
 * Requer `react` e `react-dom` como peerDependencies.
 * Para estilização no navegador, importe explicitamente `compressor-lossless/styles.css`.
 */
export { CompressorWidget, DEFAULT_LIMITE_BYTES } from '../widget/index.js';
export type { CompressorWidgetProps, IdiomaWidget, ResultadoDescompressaoWidget, ResultadoGzipWidget, ResultadoWidget, TemaWidget, WorkerErrorCode, } from '../widget/index.js';
