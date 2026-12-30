import React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { CompressorWidget } from '../widget/CompressorWidget';
import {
  DEFAULT_LIMITE_BYTES,
  type IdiomaWidget,
  type ResultadoWidget,
  type TemaWidget,
} from '../widget/protocol';
import { WorkerFactoryContext } from '../widget/workerClient';
import { createEmbedWorker } from './embedWorker';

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

const SHADOW_RESET_CSS = ':host { all: initial; display: block; }\n';

// Captura a URL do próprio script embed no carregamento (mesma origem) para localizar
// o artefato irmão opcional `wasm/motor_poc_bg.wasm` sem depender de rede externa.
const EMBED_SCRIPT_BASE_URL: string | null = (() => {
  if (typeof document === 'undefined') return null;
  const current = document.currentScript;
  if (current instanceof HTMLScriptElement && current.src) {
    try {
      return new URL('./', current.src).href;
    } catch {
      return null;
    }
  }
  return null;
})();

function resolveDefaultWasmUrls(): { wasmUrl?: string; wasmGlueUrl?: string; dictUrl?: string } {
  if (!EMBED_SCRIPT_BASE_URL) return {};
  try {
    return {
      wasmUrl: new URL('wasm/motor_poc_bg.wasm', EMBED_SCRIPT_BASE_URL).href,
      wasmGlueUrl: new URL('wasm/motor_poc.js', EMBED_SCRIPT_BASE_URL).href,
      dictUrl: new URL('wasm/niche-v1.dict', EMBED_SCRIPT_BASE_URL).href,
    };
  } catch {
    return {};
  }
}

function getEmbeddedCss(): string {
  const css = typeof __CLD1_WIDGET_CSS__ === 'string' ? __CLD1_WIDGET_CSS__ : '';
  return SHADOW_RESET_CSS + css;
}

function resolveTarget(alvo: string | HTMLElement): HTMLElement {
  if (typeof alvo === 'string') {
    const el = document.querySelector(alvo);
    if (!el || !(el instanceof HTMLElement)) {
      throw new Error(`Elemento alvo não encontrado para CompressorWidget.mount("${alvo}").`);
    }
    return el;
  }
  if (alvo instanceof HTMLElement) {
    return alvo;
  }
  throw new Error('Alvo inválido para CompressorWidget.mount: informe um seletor CSS ou HTMLElement.');
}

interface ActiveMount {
  destroy: () => void;
}

const activeMounts = new WeakMap<HTMLElement, ActiveMount>();
let instanceCounter = 0;

export function mount(
  alvo: string | HTMLElement,
  opcoes: MountOptions = {}
): CompressorWidgetInstance {
  const host = resolveTarget(alvo);

  // Se já houver uma instância montada nesse elemento, desmonta antes de criar outra.
  const existing = activeMounts.get(host);
  if (existing) {
    existing.destroy();
  }

  const shadowRoot = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
  const styleEl = document.createElement('style');
  styleEl.setAttribute('data-clw-style', 'true');
  styleEl.textContent = getEmbeddedCss();

  const mountNode = document.createElement('div');
  mountNode.setAttribute('data-clw-mount', 'true');
  shadowRoot.appendChild(styleEl);
  shadowRoot.appendChild(mountNode);

  const instanceId = ++instanceCounter;
  const listeners = new Set<(resultado: ResultadoWidget) => void>();
  if (typeof opcoes.onResultado === 'function') {
    listeners.add(opcoes.onResultado);
  }

  const notifyResultado = (resultado: ResultadoWidget) => {
    for (const listener of Array.from(listeners)) {
      listener(resultado);
    }
  };

  const workerFactory = () => createEmbedWorker();
  const defaultWasmUrls = resolveDefaultWasmUrls();

  const root: Root = createRoot(mountNode, {
    identifierPrefix: `clw-embed-${instanceId}-`,
  });

  root.render(
    React.createElement(
      WorkerFactoryContext.Provider,
      { value: workerFactory },
      React.createElement(CompressorWidget, {
        tema: opcoes.tema ?? 'auto',
        idioma: opcoes.idioma ?? 'pt-BR',
        limiteBytes: opcoes.limiteBytes ?? DEFAULT_LIMITE_BYTES,
        mostrarGzip: opcoes.mostrarGzip ?? true,
        modoPadrao: opcoes.modoPadrao,
        dicionarioPadrao: opcoes.dicionarioPadrao,
        wasmUrl: opcoes.wasmUrl ?? defaultWasmUrls.wasmUrl,
        wasmGlueUrl: opcoes.wasmGlueUrl ?? defaultWasmUrls.wasmGlueUrl,
        dictUrl: opcoes.dictUrl ?? defaultWasmUrls.dictUrl,
        className: opcoes.className,
        onResultado: notifyResultado,
      })
    )
  );

  let destroyed = false;
  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    listeners.clear();
    root.unmount();
    if (mountNode.parentNode === shadowRoot) {
      shadowRoot.removeChild(mountNode);
    }
    if (styleEl.parentNode === shadowRoot) {
      shadowRoot.removeChild(styleEl);
    }
    if (activeMounts.get(host)?.destroy === destroy) {
      activeMounts.delete(host);
    }
  };

  activeMounts.set(host, { destroy });

  return {
    destroy,
    onResultado: (callback: (resultado: ResultadoWidget) => void) => {
      if (destroyed || typeof callback !== 'function') return;
      listeners.add(callback);
    },
  };
}

export const CompressorWidgetAPI: CompressorWidgetGlobalAPI = {
  mount,
};

declare global {
  interface Window {
    CompressorWidget?: CompressorWidgetGlobalAPI;
  }
}

if (typeof window !== 'undefined') {
  window.CompressorWidget = CompressorWidgetAPI;
}
