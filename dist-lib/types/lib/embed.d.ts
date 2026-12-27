/**
 * Entry point do montador Shadow DOM (`compressor-lossless/embed`).
 * Seguro para importação em ambientes sem `window`/`document` (SSR/Node):
 * o acesso ao DOM ocorre somente ao chamar `mount()`.
 */
export { CompressorWidgetAPI, mount } from '../embed/index.js';
export type { CompressorWidgetGlobalAPI, CompressorWidgetInstance, MountOptions, } from '../embed/index.js';
