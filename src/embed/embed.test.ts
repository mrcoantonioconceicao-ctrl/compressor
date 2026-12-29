// @vitest-environment jsdom
import { act, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createEmbedWorker } from './embedWorker';
import { mount, type CompressorWidgetInstance } from './index';
import type { WorkerRequest, WorkerResponse } from '../widget/protocol';

const originalWorker = globalThis.Worker;
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

interface FakeWorkerHandle {
  url: string | URL;
  options?: WorkerOptions;
  onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent) => void) | null;
  postMessage: ReturnType<typeof vi.fn>;
  terminate: ReturnType<typeof vi.fn>;
  emit: (data: WorkerResponse) => void;
  lastReq: () => WorkerRequest | undefined;
}

let fakeWorkers: FakeWorkerHandle[] = [];

function installMockWorker(): void {
  fakeWorkers = [];
  class FakeWorker {
    public url: string | URL;
    public options?: WorkerOptions;
    public onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null = null;
    public onerror: ((event: ErrorEvent) => void) | null = null;
    public onmessageerror: ((event: MessageEvent) => void) | null = null;
    public terminate = vi.fn();
    public postMessage = vi.fn();

    constructor(url: string | URL, options?: WorkerOptions) {
      this.url = url;
      this.options = options;
      fakeWorkers.push(this as unknown as FakeWorkerHandle);
    }

    public emit(data: WorkerResponse): void {
      this.onmessage?.({ data } as MessageEvent<WorkerResponse>);
    }

    public lastReq(): WorkerRequest | undefined {
      return this.postMessage.mock.calls.at(-1)?.[0] as WorkerRequest | undefined;
    }
  }

  Object.defineProperty(globalThis, 'Worker', {
    value: FakeWorker,
    writable: true,
    configurable: true,
  });
}

function makeSuccessResponse(id: number, originalBytes = 100, compressedBytes = 40): WorkerResponse {
  return {
    id,
    tipo: 'resultado-comprimir',
    payload: {
      buffer: new Uint8Array([0x43, 0x4c, 0x44, 0x31, 0x01, 0x01, 0x0a]).buffer,
      tamanhoOriginal: originalBytes,
      tamanhoComprimido: compressedBytes,
      taxa: originalBytes / compressedBytes,
      economiaPercentual: ((originalBytes - compressedBytes) / originalBytes) * 100,
      modo: 'json',
      sha256: 'a'.repeat(64),
      sha256Restaurado: 'a'.repeat(64),
      roundTripOk: true,
      tempoCompressaoMs: 0.8,
      tempoDescompressaoMs: 0.4,
      stats: {
        mode: 'json',
        originalBytes,
        compressedBytes,
        headerBytes: 8,
        dictionaryBytes: 12,
        streamBytes: 20,
        totalTokens: 10,
        dictionaryCount: 1,
        dictRefCount: 4,
        seqRefCount: 0,
        seqTokensCovered: 0,
        literalCount: 6,
        topEntries: [],
        timeMs: 0.8,
      },
    },
  };
}

describe('src/embed: API global CompressorWidget.mount + Shadow DOM', () => {
  const mounted: CompressorWidgetInstance[] = [];

  beforeEach(() => {
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    installMockWorker();
    Object.defineProperty(globalThis, '__CLD1_WORKER_CODE__', {
      value: 'self.onmessage = () => {};',
      writable: true,
      configurable: true,
    });
    Object.defineProperty(globalThis, '__CLD1_WIDGET_CSS__', {
      value: '.clw-root { color: #101828; }',
      writable: true,
      configurable: true,
    });
    URL.createObjectURL = vi.fn(() => 'blob:mock-worker-url');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    while (mounted.length > 0) {
      mounted.pop()?.destroy();
    }
    Object.defineProperty(globalThis, 'Worker', {
      value: originalWorker,
      writable: true,
      configurable: true,
    });
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  test('expõe API global window.CompressorWidget.mount e isola CSS dentro do Shadow DOM', async () => {
    const target = document.createElement('div');
    target.id = 'widget-host';
    document.body.appendChild(target);

    expect(window.CompressorWidget?.mount).toBeTypeOf('function');

    const inst = window.CompressorWidget!.mount('#widget-host', {
      tema: 'escuro',
      idioma: 'en',
      limiteBytes: 1024,
      mostrarGzip: false,
      className: 'custom-embed',
    });
    mounted.push(inst);

    expect(target.shadowRoot).not.toBeNull();
    // Nada deve vazar para document.head
    expect(document.head.querySelectorAll('style').length).toBe(0);

    const styleEl = target.shadowRoot!.querySelector('style[data-clw-style="true"]');
    expect(styleEl?.textContent).toContain(':host { all: initial; display: block; }');
    expect(styleEl?.textContent).toContain('.clw-root');

    await waitFor(() => {
      const root = target.shadowRoot!.querySelector('.clw-root');
      expect(root).not.toBeNull();
      expect(root?.getAttribute('data-clw-theme')).toBe('escuro');
      expect(root?.getAttribute('lang')).toBe('en');
      expect(root?.classList.contains('custom-embed')).toBe(true);
    });

    // Destroy remove estilo e mountNode e é idempotente
    inst.destroy();
    inst.destroy();
    expect(target.shadowRoot!.querySelector('[data-clw-mount="true"]')).toBeNull();
    expect(target.shadowRoot!.querySelector('style[data-clw-style="true"]')).toBeNull();
  });

  test('lança erro claro quando o seletor alvo não existe', () => {
    expect(() => mount('#nao-existe')).toThrow(/não encontrado/i);
  });

  test('duas instâncias na mesma página mantêm estado, CSS, IDs e workers isolados', async () => {
    const el1 = document.createElement('div');
    const el2 = document.createElement('div');
    el1.id = 'c1';
    el2.id = 'c2';
    document.body.append(el1, el2);

    const cb1 = vi.fn();
    const cb2 = vi.fn();

    const inst1 = mount('#c1', { tema: 'claro', idioma: 'pt-BR', onResultado: cb1 });
    const inst2 = mount('#c2', { tema: 'escuro', idioma: 'en', limiteBytes: 4096 });
    inst2.onResultado(cb2);
    mounted.push(inst1, inst2);

    await waitFor(() => {
      expect(el1.shadowRoot?.querySelector('textarea')).not.toBeNull();
      expect(el2.shadowRoot?.querySelector('textarea')).not.toBeNull();
    });

    const ta1 = el1.shadowRoot!.querySelector('textarea')!;
    const ta2 = el2.shadowRoot!.querySelector('textarea')!;
    expect(ta1.id).not.toBe(ta2.id);
    expect(el1.shadowRoot!.querySelector('.clw-root')?.getAttribute('data-clw-theme')).toBe('claro');
    expect(el2.shadowRoot!.querySelector('.clw-root')?.getAttribute('data-clw-theme')).toBe('escuro');

    // Comprime apenas na instância 1
    fireEvent.change(ta1, { target: { value: '{"a":1,"a":2}' } });
    const btn1 = Array.from(el1.shadowRoot!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Comprimir')
    )!;
    fireEvent.click(btn1);

    expect(fakeWorkers.length).toBe(1);
    const req1 = fakeWorkers[0].lastReq()!;
    act(() => {
      fakeWorkers[0].emit(makeSuccessResponse(req1.id, 100, 40));
    });

    await waitFor(() => {
      expect(cb1).toHaveBeenCalledTimes(1);
    });
    expect(cb2).toHaveBeenCalledTimes(0);
    expect(el1.shadowRoot!.textContent).toContain('Integridade SHA-256: idêntico');
    // Instância 2 permanece vazia
    expect(el2.shadowRoot!.textContent).toContain('No measurement yet');
    // Blob URL foi usada para criar o Worker embutido
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  });

  test('recusa claramente quando Worker está indisponível', async () => {
    Object.defineProperty(globalThis, 'Worker', {
      value: undefined,
      writable: true,
      configurable: true,
    });

    const el = document.createElement('div');
    document.body.appendChild(el);
    const inst = mount(el, { tema: 'claro', idioma: 'pt-BR' });
    mounted.push(inst);

    await waitFor(() => {
      expect(el.shadowRoot?.querySelector('textarea')).not.toBeNull();
    });

    fireEvent.change(el.shadowRoot!.querySelector('textarea')!, {
      target: { value: 'hello' },
    });
    const btn = Array.from(el.shadowRoot!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Comprimir')
    )!;
    fireEvent.click(btn);

    await waitFor(() => {
      expect(el.shadowRoot!.querySelector('[role="alert"]')?.textContent).toContain(
        'Web Workers não estão disponíveis'
      );
    });
  });

  test('createEmbedWorker cria module Worker via Blob URL, revoga ao encerrar e informa CSP se Blob for bloqueado', () => {
    const worker = createEmbedWorker('self.onmessage = () => {};');
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(fakeWorkers[0].options?.type).toBe('module');
    worker.terminate();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-worker-url');

    // Simula bloqueio por CSP (SecurityError) ao tentar Blob URL
    Object.defineProperty(globalThis, 'Worker', {
      value: function ThrowingWorker() {
        throw new Error('Blocked by CSP worker-src');
      },
      writable: true,
      configurable: true,
    });

    expect(() => createEmbedWorker('self.onmessage = () => {};')).toThrow(
      /worker-src blob:/i
    );

    // Mesmo sem código embutido, orienta sobre worker-src blob:
    expect(() => createEmbedWorker('')).toThrow(/worker-src blob:/i);
  });
});
