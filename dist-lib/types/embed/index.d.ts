import { type IdiomaWidget, type ResultadoWidget, type TemaWidget } from '../widget/protocol.js';
export interface MountOptions {
    tema?: TemaWidget;
    idioma?: IdiomaWidget;
    limiteBytes?: number;
    mostrarGzip?: boolean;
    modoPadrao?: 'v3-rapido' | 'v3-forte' | 'cld1-v2';
    dicionarioPadrao?: 'auto' | 'ligado' | 'desligado';
    wasmUrl?: string;
    wasmGlueUrl?: string;
    dictUrl?: string;
    onResultado?: (resultado: ResultadoWidget) => void;
    className?: string;
}
export interface CompressorWidgetInstance {
    destroy: () => void;
    onResultado: (callback: (resultado: ResultadoWidget) => void) => void;
}
export interface CompressorWidgetGlobalAPI {
    mount: (alvo: string | HTMLElement, opcoes?: MountOptions) => CompressorWidgetInstance;
}
export declare function mount(alvo: string | HTMLElement, opcoes?: MountOptions): CompressorWidgetInstance;
export declare const CompressorWidgetAPI: CompressorWidgetGlobalAPI;
declare global {
    interface Window {
        CompressorWidget?: CompressorWidgetGlobalAPI;
    }
}
