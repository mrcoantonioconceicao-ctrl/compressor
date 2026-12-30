// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  CompressorWidget,
  DEFAULT_LIMITE_BYTES,
  MAX_LIMITE_BYTES,
  normalizarLimiteBytes,
  type ResultadoWidget,
} from './index';
import { CODEC_LIMITS } from '../core/cld1';
import type { WorkerRequest, WorkerResponse } from './protocol';

interface MockWorkerInstance {
  onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  onmessageerror: ((event: MessageEvent) => void) | null;
  postMessage: ReturnType<typeof vi.fn>;
  terminate: ReturnType<typeof vi.fn>;
  emitMessage: (data: WorkerResponse) => void;
  emitError: (message: string) => void;
  lastRequest: () => WorkerRequest | undefined;
  lastTransfer: () => Transferable[] | undefined;
}

const originalWorker = globalThis.Worker;
let createdWorkers: MockWorkerInstance[] = [];

function installMockWorker(
  onPost?: (instance: MockWorkerInstance, req: WorkerRequest, transfer?: Transferable[]) => void
): void {
  createdWorkers = [];
  class FakeWorker {
    public onmessage: ((event: MessageEvent<WorkerResponse>) => void) | null = null;
    public onerror: ((event: ErrorEvent) => void) | null = null;
    public onmessageerror: ((event: MessageEvent) => void) | null = null;
    public terminate = vi.fn();
    public postMessage = vi.fn((req: WorkerRequest, transfer?: Transferable[]) => {
      onPost?.(this as unknown as MockWorkerInstance, req, transfer);
    });

    constructor() {
      createdWorkers.push(this as unknown as MockWorkerInstance);
    }

    public emitMessage(data: WorkerResponse): void {
      this.onmessage?.({ data } as MessageEvent<WorkerResponse>);
    }

    public emitError(message: string): void {
      this.onerror?.({ message } as ErrorEvent);
    }

    public lastRequest(): WorkerRequest | undefined {
      const last = this.postMessage.mock.calls.at(-1);
      return last?.[0] as WorkerRequest | undefined;
    }

    public lastTransfer(): Transferable[] | undefined {
      const last = this.postMessage.mock.calls.at(-1);
      return last?.[1] as Transferable[] | undefined;
    }
  }

  Object.defineProperty(globalThis, 'Worker', {
    value: FakeWorker,
    writable: true,
    configurable: true,
  });
}

function makeCompressResponse(
  id: number,
  overrides: Partial<Extract<WorkerResponse, { tipo: 'resultado-comprimir' }>['payload']> = {}
): WorkerResponse {
  const compressed = new Uint8Array([0x43, 0x4c, 0x44, 0x31, 0x01, 0x01, 0x0a]).buffer;
  const gzipBuf = new Uint8Array([0x1f, 0x8b, 0x08, 0x00]).buffer;
  return {
    id,
    tipo: 'resultado-comprimir',
    payload: {
      buffer: compressed,
      tamanhoOriginal: 1000,
      tamanhoComprimido: 250,
      taxa: 4,
      economiaPercentual: 75,
      modo: 'json',
      sha256: 'a'.repeat(64),
      sha256Restaurado: 'a'.repeat(64),
      roundTripOk: true,
      tempoCompressaoMs: 1.5,
      tempoDescompressaoMs: 0.7,
      stats: {
        mode: 'json',
        originalBytes: 1000,
        compressedBytes: 250,
        headerBytes: 10,
        dictionaryBytes: 90,
        streamBytes: 150,
        totalTokens: 120,
        dictionaryCount: 5,
        dictRefCount: 80,
        seqRefCount: 10,
        seqTokensCovered: 25,
        literalCount: 15,
        topEntries: [
          {
            id: 0,
            token: '"status":',
            byteLength: 9,
            count: 20,
            savedBytes: 151,
            refBytes: 1,
          },
        ],
        timeMs: 1.5,
      },
      gzip: {
        suportado: true,
        buffer: gzipBuf,
        tamanhoComprimido: 200,
        taxa: 5,
        economiaPercentual: 80,
        tempoCompressaoMs: 2.1,
        tempoDescompressaoMs: 0.8,
        sha256Restaurado: 'a'.repeat(64),
        roundTripOk: true,
      },
      ...overrides,
    },
  };
}

describe('<CompressorWidget />', () => {
  beforeEach(() => {
    installMockWorker();
  });

  afterEach(() => {
    cleanup();
    Object.defineProperty(globalThis, 'Worker', {
      value: originalWorker,
      writable: true,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  test('renderiza estado vazio com CSS isolado .clw-*, tema e idioma pt-BR/en', () => {
    const { container, rerender } = render(
      <CompressorWidget tema="escuro" idioma="pt-BR" className="meu-host" />
    );

    const root = container.firstElementChild as HTMLElement;
    expect(root.classList.contains('clw-root')).toBe(true);
    expect(root.classList.contains('meu-host')).toBe(true);
    expect(root.getAttribute('data-clw-theme')).toBe('escuro');
    expect(root.getAttribute('lang')).toBe('pt-BR');
    expect(screen.getByText('Nenhuma medição executada ainda')).toBeTruthy();
    expect(screen.getByLabelText('Texto ou JSON para comprimir')).toBeTruthy();

    rerender(<CompressorWidget tema="auto" idioma="en" />);
    expect(root.getAttribute('data-clw-theme')).toBe('auto');
    expect(root.getAttribute('lang')).toBe('en');
    expect(screen.getByText('No measurement yet')).toBeTruthy();
    expect(screen.getByLabelText('Text or JSON to compress')).toBeTruthy();
  });

  test('fluxo comprimir usa Web Worker com ArrayBuffer transferível, mostra progresso e chama onResultado', async () => {
    const onResultado = vi.fn<(r: ResultadoWidget) => void>();

    render(
      <CompressorWidget
        tema="claro"
        idioma="pt-BR"
        mostrarGzip={true}
        onResultado={onResultado}
      />
    );

    const textarea = screen.getByLabelText('Texto ou JSON para comprimir');
    fireEvent.change(textarea, {
      target: { value: '{"status":"ativo","tipo":"padrao"}' },
    });

    const btn = screen.getByRole('button', { name: 'Comprimir e verificar' });
    fireEvent.click(btn);

    expect(createdWorkers.length).toBe(1);
    const worker = createdWorkers[0];
    const req = worker.lastRequest();
    expect(req?.tipo).toBe('comprimir');
    if (req?.tipo === 'comprimir') {
      expect(req.compararGzip).toBe(true);
      expect(req.buffer).toBeInstanceOf(ArrayBuffer);
      // Buffer deve estar na lista de transferíveis (zero-copy)
      expect(worker.lastTransfer()).toEqual([req.buffer]);
    }

    // Simula progresso vindo do worker
    act(() => {
      worker.emitMessage({ id: req!.id, tipo: 'progresso', fase: 'comprimindo' });
    });
    expect(screen.getByText('Comprimindo em segundo plano…')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeTruthy();

    // Simula resposta de sucesso do worker
    act(() => {
      worker.emitMessage(makeCompressResponse(req!.id));
    });

    await waitFor(() => {
      expect(screen.getByText('Integridade SHA-256: idêntico')).toBeTruthy();
    });

    expect(screen.getByText('4,00x')).toBeTruthy();
    expect(screen.getByText('75,0% menor')).toBeTruthy();
    expect(screen.getAllByText('200 B').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Inspetor de dicionário (resumo)')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Baixar .cljson' })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Baixar restaurado \(\.json\)/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Baixar .gz' })).toBeTruthy();

    // Confirma callback onResultado com métricas exatas
    expect(onResultado).toHaveBeenCalledTimes(1);
    const reported = onResultado.mock.calls[0][0];
    expect(reported.operacao).toBe('comprimir');
    expect(reported.tamanhoOriginal).toBe(1000);
    expect(reported.tamanhoComprimido).toBe(250);
    expect(reported.taxa).toBe(4);
    expect(reported.economiaPercentual).toBe(75);
    expect(reported.modo).toBe('json');
    expect(reported.roundTripOk).toBe(true);
    expect(reported.sha256).toBe('a'.repeat(64));
    expect(reported.gzip?.suportado).toBe(true);
    expect(reported.gzip?.tamanhoComprimido).toBe(200);
  });

  test('exibe aviso honesto quando a entrada cresce (taxa < 1x) e oculta gzip se mostrarGzip=false', async () => {
    render(<CompressorWidget idioma="pt-BR" mostrarGzip={false} />);

    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: 'ok' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    const worker = createdWorkers[0];
    const req = worker.lastRequest();
    expect(req?.tipo === 'comprimir' && req.compararGzip).toBe(false);

    act(() => {
      worker.emitMessage(
        makeCompressResponse(req!.id, {
          tamanhoOriginal: 10,
          tamanhoComprimido: 20,
          taxa: 0.5,
          economiaPercentual: -100,
          modo: 'text',
          gzip: undefined,
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText('0,50x')).toBeTruthy();
    });
    expect(screen.getByText('100,0% maior')).toBeTruthy();
    expect(screen.getByText(/Esta entrada ficou maior após compressão/)).toBeTruthy();
    expect(screen.queryByText('Gzip (nativo)')).toBeNull();
  });

  test('exibe selo vermelho divergente quando SHA-256 não confere', async () => {
    render(<CompressorWidget idioma="pt-BR" />);

    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: 'teste' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    const req = createdWorkers[0].lastRequest();
    act(() => {
      createdWorkers[0].emitMessage(
        makeCompressResponse(req!.id, {
          sha256: 'a'.repeat(64),
          sha256Restaurado: 'b'.repeat(64),
          roundTripOk: false,
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Integridade SHA-256: divergente')).toBeTruthy();
    });
  });

  test('respeita limiteBytes em texto UTF-8 multi-byte e em arquivo sem enviar ao Worker', async () => {
    render(<CompressorWidget idioma="pt-BR" limiteBytes={30} />);

    // 10 emojis: string.length = 20 <= 30, porém UTF-8 real = 40 bytes > 30
    const textarea = screen.getByLabelText('Texto ou JSON para comprimir');
    fireEvent.change(textarea, { target: { value: '🚀'.repeat(10) } });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('excede o limite configurado');
    });
    expect(createdWorkers.length).toBe(0);

    // Arquivo acima de limiteBytes (31 bytes > 30)
    const fileInput = screen.getByLabelText('Enviar arquivo');
    const bigFile = new File(['x'.repeat(31)], 'grande.txt', { type: 'text/plain' });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('excede o limite configurado');
    });
    expect(createdWorkers.length).toBe(0);
  });

  test('trata erro estruturado do Worker e falha onerror sem quebrar a UI', async () => {
    render(<CompressorWidget idioma="en" />);

    fireEvent.change(screen.getByLabelText('Text or JSON to compress'), {
      target: { value: 'payload' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Compress & verify' }));

    const w1 = createdWorkers[0];
    act(() => {
      w1.emitMessage({
        id: w1.lastRequest()!.id,
        tipo: 'erro',
        codigo: 'INVALID_MODE',
        mensagem: 'Corrupted CLD1 mode',
      });
    });

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Corrupted CLD1 mode');
    });

    // Segunda tentativa: erro fatal onerror no worker
    fireEvent.click(screen.getByRole('button', { name: 'Compress & verify' }));
    act(() => {
      w1.emitError('Worker crashed unexpectedly');
    });

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Worker crashed unexpectedly');
    });
    expect(w1.terminate).toHaveBeenCalledTimes(1);
  });

  test('cancela operação em andamento encerrando o Worker', async () => {
    render(<CompressorWidget idioma="pt-BR" />);

    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: 'dados' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    const w = createdWorkers[0];
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(w.terminate).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Operação cancelada pelo usuário.');
    });
  });

  test('recusa claramente quando Web Worker não está disponível', async () => {
    Object.defineProperty(globalThis, 'Worker', {
      value: undefined,
      writable: true,
      configurable: true,
    });

    render(<CompressorWidget idioma="pt-BR" />);
    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: 'teste' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain(
        'Web Workers não estão disponíveis neste ambiente'
      );
    });
  });

  test('descompressão avulsa de .cljson em modo raw exibe aviso binário .bin', async () => {
    render(<CompressorWidget idioma="pt-BR" />);

    const cljsonBytes = new Uint8Array([0x43, 0x4c, 0x44, 0x31, 0x01, 0x00, 0x02, 0xff, 0xfe]);
    const file = new File([cljsonBytes], 'dados.cljson', { type: 'application/octet-stream' });
    const fileInput = screen.getByLabelText('Abrir .cljson');
    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(createdWorkers.length).toBe(1);
    });
    const w = createdWorkers[0];
    const req = w.lastRequest();
    expect(req?.tipo).toBe('descomprimir');

    act(() => {
      w.emitMessage({
        id: req!.id,
        tipo: 'resultado-descomprimir',
        payload: {
          buffer: new Uint8Array([0xff, 0xfe]).buffer,
          texto: null,
          tamanhoComprimido: cljsonBytes.byteLength,
          tamanhoOriginal: 2,
          modo: 'raw',
          sha256: 'c'.repeat(64),
          tempoDescompressaoMs: 0.3,
          dicionarioEntradas: 0,
          refDicionario: 0,
          refSequencia: 0,
          literais: 0,
        },
      });
    });

    await waitFor(() => {
      expect(screen.getByText('Arquivo descomprimido: dados.cljson')).toBeTruthy();
    });
    expect(screen.getByText(/Será baixado com extensão \.bin/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Baixar restaurado' })).toBeTruthy();
  });

  test('T-05a: normalizarLimiteBytes aplica clamp em 64 MiB e fallback seguro de 8 MiB', () => {
    expect(MAX_LIMITE_BYTES).toBe(CODEC_LIMITS.MAX_DECODED_BYTES);
    expect(normalizarLimiteBytes(Infinity)).toBe(MAX_LIMITE_BYTES);
    expect(normalizarLimiteBytes(Number.MAX_SAFE_INTEGER)).toBe(MAX_LIMITE_BYTES);
    expect(normalizarLimiteBytes(MAX_LIMITE_BYTES + 1)).toBe(MAX_LIMITE_BYTES);

    expect(normalizarLimiteBytes(-Infinity)).toBe(DEFAULT_LIMITE_BYTES);
    expect(normalizarLimiteBytes(0)).toBe(DEFAULT_LIMITE_BYTES);
    expect(normalizarLimiteBytes(-1024)).toBe(DEFAULT_LIMITE_BYTES);
    expect(normalizarLimiteBytes(Number.NaN)).toBe(DEFAULT_LIMITE_BYTES);
    expect(normalizarLimiteBytes(undefined)).toBe(DEFAULT_LIMITE_BYTES);

    expect(normalizarLimiteBytes(12345)).toBe(12345);
  });

  test('T-05b: componente aplica clamp efetivo e rejeita arquivo acima do teto sem ler arrayBuffer', async () => {
    const createSizedFileMock = (size: number, name: string) => {
      const file = new File(['x'], name, { type: 'text/plain' });
      const arrayBufferSpy = vi.fn(async () => new ArrayBuffer(0));
      Object.defineProperty(file, 'size', { value: size });
      Object.defineProperty(file, 'arrayBuffer', { value: arrayBufferSpy });
      return { file, arrayBufferSpy };
    };

    // Caso 1: limiteBytes = Infinity e valor gigante finito → teto efetivo 64 MiB
    for (const hugeLimit of [Infinity, Number.MAX_SAFE_INTEGER]) {
      const viewHuge = render(<CompressorWidget idioma="pt-BR" limiteBytes={hugeLimit} />);
      expect(viewHuge.container.textContent).toContain('limite: 64,00 MB');
      const over64 = createSizedFileMock(MAX_LIMITE_BYTES + 1, 'gigante.bin');
      fireEvent.change(screen.getByLabelText('Enviar arquivo'), {
        target: { files: [over64.file] },
      });
      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain('64,00 MB');
      });
      expect(over64.arrayBufferSpy).not.toHaveBeenCalled();
      expect(createdWorkers.length).toBe(0);
      cleanup();
    }

    // Caso 2: limiteBytes = 0 / negativo / NaN → fallback para 8 MiB
    for (const invalidLimit of [0, -500, Number.NaN]) {
      const view = render(<CompressorWidget idioma="pt-BR" limiteBytes={invalidLimit} />);
      expect(view.container.textContent).toContain('limite: 8,00 MB');
      const over8 = createSizedFileMock(DEFAULT_LIMITE_BYTES + 1, 'grande.bin');
      fireEvent.change(screen.getByLabelText('Enviar arquivo'), {
        target: { files: [over8.file] },
      });
      await waitFor(() => {
        expect(screen.getByRole('alert').textContent).toContain('8,00 MB');
      });
      expect(over8.arrayBufferSpy).not.toHaveBeenCalled();
      expect(createdWorkers.length).toBe(0);
      cleanup();
    }
  });

  test('E-02: worker.onerror preserva mensagem original e orienta sobre worker-src self blob:', async () => {
    render(<CompressorWidget idioma="pt-BR" />);

    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: 'dados' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    const w1 = createdWorkers[0];
    act(() => {
      w1.emitError('Script load failed');
    });
    await waitFor(() => {
      const msg = screen.getByRole('alert').textContent ?? '';
      expect(msg).toContain('Script load failed');
      expect(msg).toContain("worker-src 'self' blob:");
    });

    // Segunda falha sem mensagem no ErrorEvent ainda deve orientar sobre CSP
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));
    const w2 = createdWorkers[1];
    act(() => {
      w2.emitError('');
    });
    await waitFor(() => {
      const msg = screen.getByRole('alert').textContent ?? '';
      expect(msg).toContain("worker-src 'self' blob:");
    });
  });

  test('exibe nota honesta de checksum CLD1 v2 na compressão e v1 legado na descompressão (pt-BR/en)', async () => {
    const { rerender } = render(<CompressorWidget idioma="pt-BR" />);

    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: '{"a":1}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    const w = createdWorkers[0];
    const req = w.lastRequest();
    act(() => {
      w.emitMessage(
        makeCompressResponse(req!.id, {
          versao: 2,
          checksumVerificado: true,
        })
      );
    });

    await waitFor(() => {
      expect(
        screen.getByText(/CLD1 v2: checksum SHA-256 de 32 bytes embutido e verificado/)
      ).toBeTruthy();
    });

    rerender(<CompressorWidget idioma="en" />);
    expect(
      screen.getByText(/CLD1 v2: embedded 32-byte SHA-256 checksum verified/)
    ).toBeTruthy();

    // Abrir arquivo CLD1 v1 legado deve indicar ausência de checksum embutido
    const v1File = new File(
      [new Uint8Array([0x43, 0x4c, 0x44, 0x31, 0x01, 0x02, 0x00, 0x00, 0x00])],
      'legado.cljson',
      { type: 'application/octet-stream' }
    );
    fireEvent.change(screen.getByLabelText('Open .cljson'), {
      target: { files: [v1File] },
    });

    await waitFor(() => {
      expect(w.lastRequest()?.tipo).toBe('descomprimir');
    });
    act(() => {
      w.emitMessage({
        id: w.lastRequest()!.id,
        tipo: 'resultado-descomprimir',
        payload: {
          buffer: new Uint8Array(0).buffer,
          texto: '',
          tamanhoComprimido: 9,
          tamanhoOriginal: 0,
          modo: 'text',
          versao: 1,
          checksumVerificado: false,
          sha256: 'e'.repeat(64),
          tempoDescompressaoMs: 0.2,
          dicionarioEntradas: 0,
          refDicionario: 0,
          refSequencia: 0,
          literais: 0,
        },
      });
    });

    await waitFor(() => {
      expect(
        screen.getByText(/CLD1 v1 \(legacy\): no embedded checksum/)
      ).toBeTruthy();
    });
  });

  test('oferece v3 rápido como padrão, permite alternar para v3 forte e CLD1 v2, e exibe estrutura v3', async () => {
    render(<CompressorWidget idioma="pt-BR" />);

    const radioRapido = screen.getByRole('radio', { name: 'v3 rápido (zstd-3)' });
    const radioForte = screen.getByRole('radio', { name: 'v3 forte (zstd-19)' });
    const radioCld1 = screen.getByRole('radio', { name: 'CLD1 v2' });

    expect(radioRapido.getAttribute('aria-checked')).toBe('true');
    expect(radioForte.getAttribute('aria-checked')).toBe('false');
    expect(radioCld1.getAttribute('aria-checked')).toBe('false');

    fireEvent.click(radioForte);
    expect(radioForte.getAttribute('aria-checked')).toBe('true');

    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: '{"status":"ativo","tipo":"arquivo-frio"}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    const w = createdWorkers[0];
    const req = w.lastRequest();
    expect(req?.tipo).toBe('comprimir');
    if (req?.tipo === 'comprimir') {
      expect(req.motor).toBe('v3-forte');
    }

    act(() => {
      w.emitMessage(
        makeCompressResponse(req!.id, {
          versao: 3,
          codec: 'zstd',
          modoV3: 'forte',
          nivelZstd: 19,
          checksumVerificado: true,
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Estrutura do contêiner CLD1 v3')).toBeTruthy();
    });
    expect(screen.getAllByText('v3 forte (zstd-19)').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/CLD1 v3 \(forte, zstd-19\): cabeçalho 20 B \+ rodapé SHA-256 de 32 B/)
    ).toBeTruthy();
  });

  test('em WASM_CSP_BLOCKED exibe orientação e permite alternar em um clique para CLD1 v2', async () => {
    render(<CompressorWidget idioma="pt-BR" />);

    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: '{"status":"ok"}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    const w = createdWorkers[0];
    act(() => {
      w.emitMessage({
        id: w.lastRequest()!.id,
        tipo: 'erro',
        codigo: 'WASM_CSP_BLOCKED',
        mensagem:
          "A política CSP bloqueou WebAssembly. Libere `script-src 'self' 'wasm-unsafe-eval';`.",
      });
    });

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('wasm-unsafe-eval');
    });

    const switchBtn = screen.getByRole('button', { name: 'Usar modo CLD1 v2' });
    fireEvent.click(switchBtn);

    expect(screen.getByRole('radio', { name: 'CLD1 v2' }).getAttribute('aria-checked')).toBe('true');

    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));
    const req2 = w.lastRequest();
    expect(req2?.tipo === 'comprimir' && req2.motor).toBe('cld1-v2');
  });

  test('F3-03: seletor de dicionário v3 usa Automático (≤ 64 KiB) por padrão, envia dictMode ao Worker e exibe dictId', async () => {
    render(<CompressorWidget idioma="pt-BR" />);

    const select = screen.getByLabelText('Dicionário de nicho (dictId = 1)') as HTMLSelectElement;
    expect(select.value).toBe('auto');

    fireEvent.change(select, { target: { value: 'ligado' } });
    expect(select.value).toBe('ligado');

    fireEvent.change(screen.getByLabelText('Texto ou JSON para comprimir'), {
      target: { value: '{"orgao":"MINISTERIO DA FAZENDA"}' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));

    const w = createdWorkers[0];
    const req = w.lastRequest();
    expect(req?.tipo).toBe('comprimir');
    if (req?.tipo === 'comprimir') {
      expect(req.dictMode).toBe('ligado');
    }

    act(() => {
      w.emitMessage(
        makeCompressResponse(req!.id, {
          versao: 3,
          codec: 'zstd',
          modoV3: 'rapido',
          nivelZstd: 3,
          dictId: 1,
          checksumVerificado: true,
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText(/dictId=1/)).toBeTruthy();
    });

    fireEvent.change(select, { target: { value: 'desligado' } });
    fireEvent.click(screen.getByRole('button', { name: 'Comprimir e verificar' }));
    const req2 = w.lastRequest();
    expect(req2?.tipo === 'comprimir' && req2.dictMode).toBe('desligado');

    act(() => {
      w.emitMessage(
        makeCompressResponse(req2!.id, {
          versao: 3,
          codec: 'zstd',
          modoV3: 'rapido',
          nivelZstd: 3,
          dictId: 0,
          checksumVerificado: true,
        })
      );
    });

    await waitFor(() => {
      expect(screen.getByText(/sem dicionário/)).toBeTruthy();
    });

    // No modo CLD1 v2 o seletor de dicionário v3 é ocultado
    fireEvent.click(screen.getByRole('radio', { name: 'CLD1 v2' }));
    expect(screen.queryByLabelText('Dicionário de nicho (dictId = 1)')).toBeNull();
  });
});
