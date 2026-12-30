/// <reference lib="webworker" />

import {
  CLD1_V3_DICIONARIO_NICHO_ID,
  CLD1_V3_FOOTER_BYTES,
  CLD1_V3_HEADER_BYTES,
  CodecSecurityError,
  bytesEqual,
  compressGzip,
  comprimir,
  comprimirV3,
  decompressGzip,
  descomprimir,
  descomprimirV3,
  isCljsonV3Format,
  obterDicionarioZstdV3,
  registrarDicionarioZstdV3,
  registrarMotorZstdV3,
  sha256Hex,
  supportsGzipStream,
  verificar,
  verificarV3,
  type CodecMode,
  type EncodeStats,
  type ModoV3,
  type ResultadoGzip,
  type ZstdEngine,
} from '../core';
import type {
  ModoDicionarioWidget,
  MotorCodecWidget,
  WasmWorkerConfig,
  WorkerRequest,
  WorkerResponse,
} from './protocol';

interface WasmBindgenModule {
  comprimir: (bytes: Uint8Array, nivel: number) => Uint8Array;
  descomprimir: (bytes: Uint8Array) => Uint8Array;
  comprimirComDicionario?: (bytes: Uint8Array, nivel: number, dict: Uint8Array) => Uint8Array;
  descomprimirComDicionario?: (bytes: Uint8Array, dict: Uint8Array) => Uint8Array;
}

interface WasmBindgenEsmExports {
  default?: (input?: { module_or_path: WebAssembly.Module } | WebAssembly.Module) => Promise<unknown>;
  comprimir?: (bytes: Uint8Array, nivel: number) => Uint8Array;
  descomprimir?: (bytes: Uint8Array) => Uint8Array;
  comprimir_com_dicionario?: (bytes: Uint8Array, nivel: number, dict: Uint8Array) => Uint8Array;
  descomprimir_com_dicionario?: (bytes: Uint8Array, dict: Uint8Array) => Uint8Array;
}

const textDecoderStrict = new TextDecoder('utf-8', { fatal: true });

let cachedWasmKey: string | null = null;
let cachedWasmEngine: ZstdEngine | null = null;
let cachedDictKey: string | null = null;
let cachedDictMissingKey: string | null = null;

function toTransferableBuffer(bytes: Uint8Array): ArrayBuffer {
  if (
    bytes.byteOffset === 0 &&
    bytes.byteLength === bytes.buffer.byteLength &&
    bytes.buffer instanceof ArrayBuffer
  ) {
    return bytes.buffer;
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function post(message: WorkerResponse, transfer: Transferable[] = []): void {
  self.postMessage(message, transfer);
}

function inferContentMode(bytes: Uint8Array): { mode: CodecMode; texto: string | null } {
  let texto: string | null = null;
  try {
    texto = textDecoderStrict.decode(bytes);
  } catch {
    return { mode: 'raw', texto: null };
  }
  const trimmed = texto.trimStart();
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      JSON.parse(texto);
      return { mode: 'json', texto };
    } catch {
      // mantém como texto
    }
  }
  return { mode: 'text', texto };
}

function isWasmCspError(err: unknown): boolean {
  const name = err instanceof Error ? err.name : '';
  const message = err instanceof Error ? err.message : String(err ?? '');
  return (
    name === 'CompileError' ||
    /wasm code generation disallowed|disallowed by embedder|wasm-unsafe-eval|content security policy/i.test(
      message
    )
  );
}

function assertSameOriginUrl(rawUrl: string, hostOrigin?: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.length === 0) {
    throw new CodecSecurityError(
      'WASM_UNAVAILABLE',
      'URL do artefato WASM vazia. Configure um arquivo irmão mesma-origem `motor_poc_bg.wasm`.'
    );
  }
  const baseOrigin =
    hostOrigin && hostOrigin !== 'null'
      ? hostOrigin
      : self.location && self.location.origin && self.location.origin !== 'null'
        ? self.location.origin
        : undefined;

  let resolved: URL;
  try {
    resolved = baseOrigin ? new URL(trimmed, baseOrigin) : new URL(trimmed);
  } catch {
    throw new CodecSecurityError(
      'WASM_UNAVAILABLE',
      `URL inválida para artefato WASM: "${trimmed}".`
    );
  }

  if (resolved.protocol === 'blob:' || resolved.protocol === 'data:') {
    return resolved.href;
  }

  if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
    throw new CodecSecurityError(
      'WASM_UNAVAILABLE',
      `Protocolo não permitido para artefato WASM: "${resolved.protocol}".`
    );
  }

  if (baseOrigin && resolved.origin !== baseOrigin) {
    throw new CodecSecurityError(
      'WASM_UNAVAILABLE',
      `Carregamento externo bloqueado (zero rede): o artefato WASM deve estar na mesma origem (${baseOrigin}).`
    );
  }

  return resolved.href;
}

async function ensureWasmEngine(config?: WasmWorkerConfig): Promise<ZstdEngine> {
  const hostOrigin = config?.hostOrigin;
  const rawWasmUrl = config?.wasmUrl ?? '/wasm/motor_poc_bg.wasm';
  const rawGlueUrl = config?.wasmGlueUrl ?? '/wasm/motor_poc.js';

  const wasmUrl = assertSameOriginUrl(rawWasmUrl, hostOrigin);
  const glueUrl = assertSameOriginUrl(rawGlueUrl, hostOrigin);
  const cacheKey = `${wasmUrl}|${glueUrl}`;

  if (cachedWasmEngine && cachedWasmKey === cacheKey) {
    return cachedWasmEngine;
  }

  let wasmBytes: ArrayBuffer;
  try {
    const response = await fetch(wasmUrl, { credentials: 'omit' });
    if (!response.ok) {
      throw new CodecSecurityError(
        'WASM_UNAVAILABLE',
        `Artefato WASM não encontrado em ${wasmUrl} (HTTP ${response.status}). Gere com "npm run build:wasm" e sirva pkg-web/ na mesma origem, ou alterne para o modo CLD1 v2.`
      );
    }
    wasmBytes = await response.arrayBuffer();
  } catch (err) {
    if (err instanceof CodecSecurityError) throw err;
    throw new CodecSecurityError(
      'WASM_UNAVAILABLE',
      `Falha ao carregar o artefato WASM (${wasmUrl}): ${err instanceof Error ? err.message : 'erro de leitura'}. Sirva o arquivo irmão na mesma origem ou alterne para o modo CLD1 v2.`
    );
  }

  // Compila antes de carregar o glue JS para detectar imediatamente bloqueio de CSP
  // (ex.: ausência de `'wasm-unsafe-eval'` em `script-src`).
  let compiledModule: WebAssembly.Module;
  try {
    compiledModule = await WebAssembly.compile(wasmBytes);
  } catch (err) {
    if (isWasmCspError(err)) {
      const detail = err instanceof Error && err.message ? ` Detalhe: ${err.message}` : '';
      throw new CodecSecurityError(
        'WASM_CSP_BLOCKED',
        `A política CSP do hospedeiro bloqueou WebAssembly. Libere \`script-src 'self' 'wasm-unsafe-eval';\` (além de \`worker-src 'self' blob:;\`) ou alterne para o modo CLD1 v2.${detail}`
      );
    }
    throw new CodecSecurityError(
      'WASM_UNAVAILABLE',
      `Falha ao compilar módulo WebAssembly: ${err instanceof Error ? err.message : 'binário inválido'}.`
    );
  }

  let bindings: WasmBindgenModule | null = null;

  try {
    // F2-01: o glue gerado por `wasm-pack --target web` é um módulo ESM puro,
    // carregado via import() dinâmico nos dois caminhos (embed e React module Worker).
    const mod = (await import(/* @vite-ignore */ glueUrl)) as WasmBindgenEsmExports;
    if (typeof mod.default !== 'function') {
      throw new Error(
        'glue motor_poc.js não expõe init ESM default (gere pkg-web/ com `npm run build:wasm`, target web).'
      );
    }
    await mod.default({ module_or_path: compiledModule });
    if (typeof mod.comprimir !== 'function' || typeof mod.descomprimir !== 'function') {
      throw new Error(
        'exports ESM comprimir/descomprimir ausentes no módulo motor_poc.js (target web).'
      );
    }
    bindings = {
      comprimir: (b, n) => mod.comprimir!(b, n),
      descomprimir: (b) => mod.descomprimir!(b),
      ...(typeof mod.comprimir_com_dicionario === 'function'
        ? {
            comprimirComDicionario: (b: Uint8Array, n: number, d: Uint8Array) =>
              mod.comprimir_com_dicionario!(b, n, d),
          }
        : {}),
      ...(typeof mod.descomprimir_com_dicionario === 'function'
        ? {
            descomprimirComDicionario: (b: Uint8Array, d: Uint8Array) =>
              mod.descomprimir_com_dicionario!(b, d),
          }
        : {}),
    };
  } catch (err) {
    if (isWasmCspError(err)) {
      throw new CodecSecurityError(
        'WASM_CSP_BLOCKED',
        "A política CSP do hospedeiro bloqueou a inicialização do WebAssembly. Libere `script-src 'self' 'wasm-unsafe-eval';` (além de `worker-src 'self' blob:;`) ou alterne para o modo CLD1 v2."
      );
    }
    throw new CodecSecurityError(
      'WASM_UNAVAILABLE',
      `Não foi possível inicializar o glue Rust/WASM (${glueUrl}): ${err instanceof Error ? err.message : 'erro desconhecido'}. Gere com "npm run build:wasm" ou alterne para o modo CLD1 v2.`
    );
  }

  const engine: ZstdEngine = {
    compress: (bytes, nivel) => bindings!.comprimir(bytes, nivel),
    decompress: (bytes) => bindings!.descomprimir(bytes),
    ...(bindings!.comprimirComDicionario
      ? {
          compressWithDict: (bytes: Uint8Array, nivel: number, dict: Uint8Array) =>
            bindings!.comprimirComDicionario!(bytes, nivel, dict),
        }
      : {}),
    ...(bindings!.descomprimirComDicionario
      ? {
          decompressWithDict: (bytes: Uint8Array, dict: Uint8Array) =>
            bindings!.descomprimirComDicionario!(bytes, dict),
        }
      : {}),
  };
  cachedWasmKey = cacheKey;
  cachedWasmEngine = engine;
  registrarMotorZstdV3(engine);
  return engine;
}

async function ensureNicheDictionary(
  config: WasmWorkerConfig | undefined,
  required: boolean
): Promise<boolean> {
  const rawDictUrl = config?.dictUrl ?? '/wasm/niche-v1.dict';
  const dictUrl = assertSameOriginUrl(rawDictUrl, config?.hostOrigin);

  if (cachedDictKey === dictUrl && obterDicionarioZstdV3(CLD1_V3_DICIONARIO_NICHO_ID)) {
    return true;
  }
  if (!required && cachedDictMissingKey === dictUrl) {
    return false;
  }

  try {
    const response = await fetch(dictUrl, { credentials: 'omit' });
    if (!response.ok) {
      if (required) {
        throw new CodecSecurityError(
          'MISSING_DICTIONARY',
          `Dicionário de nicho não encontrado em ${dictUrl} (HTTP ${response.status}). Gere com "npm run train:dict && npm run sync:wasm" ou selecione o modo sem dicionário.`
        );
      }
      cachedDictMissingKey = dictUrl;
      return false;
    }
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength === 0) {
      if (required) {
        throw new CodecSecurityError(
          'MISSING_DICTIONARY',
          `Dicionário de nicho vazio em ${dictUrl}.`
        );
      }
      cachedDictMissingKey = dictUrl;
      return false;
    }
    registrarDicionarioZstdV3({
      id: CLD1_V3_DICIONARIO_NICHO_ID,
      bytes,
      nome: 'niche-v1',
    });
    cachedDictKey = dictUrl;
    cachedDictMissingKey = null;
    return true;
  } catch (err) {
    if (err instanceof CodecSecurityError) throw err;
    if (required) {
      throw new CodecSecurityError(
        'MISSING_DICTIONARY',
        `Falha ao carregar o dicionário de nicho (${dictUrl}): ${err instanceof Error ? err.message : 'erro de leitura'}.`
      );
    }
    cachedDictMissingKey = dictUrl;
    return false;
  }
}

async function computeGzipComparison(
  inputBytes: Uint8Array,
  shaOriginal: string
): Promise<ResultadoGzip> {
  if (!supportsGzipStream()) {
    return {
      suportado: false,
      erro: 'Este ambiente não disponibiliza CompressionStream/DecompressionStream.',
    };
  }
  try {
    const gzEnc = await compressGzip(inputBytes);
    const gzDec = await decompressGzip(gzEnc.bytes);
    const gzHash = await sha256Hex(gzDec.bytes);
    if (gzHash !== shaOriginal || !bytesEqual(inputBytes, gzDec.bytes)) {
      return {
        suportado: false,
        erro: 'Falha na verificação round-trip bit a bit do gzip.',
      };
    }
    return {
      suportado: true,
      bytes: gzEnc.bytes,
      tamanhoComprimido: gzEnc.bytes.byteLength,
      taxa: inputBytes.byteLength === 0 ? 0 : inputBytes.byteLength / gzEnc.bytes.byteLength,
      economiaPercentual:
        inputBytes.byteLength === 0
          ? 0
          : ((inputBytes.byteLength - gzEnc.bytes.byteLength) / inputBytes.byteLength) * 100,
      tempoCompressaoMs: gzEnc.timeMs,
      tempoDescompressaoMs: gzDec.timeMs,
      sha256Restaurado: gzHash,
      roundTripOk: true,
    };
  } catch (err) {
    return {
      suportado: false,
      erro: err instanceof Error ? err.message : 'Falha ao executar gzip no ambiente.',
    };
  }
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  if (!req || typeof req.id !== 'number') {
    return;
  }

  try {
    if (req.tipo === 'comprimir') {
      const input = new Uint8Array(req.buffer);
      const motor: MotorCodecWidget = req.motor ?? 'v3-rapido';

      if (motor === 'v3-rapido' || motor === 'v3-forte') {
        post({ id: req.id, tipo: 'progresso', fase: 'carregando-wasm' });
        const wasmEngine = await ensureWasmEngine(req.wasmConfig);

        const modoV3: ModoV3 = motor === 'v3-forte' ? 'forte' : 'rapido';
        const dictMode: ModoDicionarioWidget = req.dictMode ?? 'auto';
        const hasDictSupport = typeof wasmEngine.compressWithDict === 'function';
        let usarDicionario: boolean | undefined = undefined;

        if (dictMode === 'desligado') {
          usarDicionario = false;
        } else if (dictMode === 'ligado') {
          if (!hasDictSupport) {
            throw new CodecSecurityError(
              'UNSUPPORTED_DICT_ID',
              'O motor WASM carregado não expõe compressão com dicionário (comprimir_com_dicionario).'
            );
          }
          await ensureNicheDictionary(req.wasmConfig, true);
          usarDicionario = true;
        } else if (hasDictSupport) {
          // auto: carrega o dicionário mesma-origem se disponível e aplica corte de 64 KiB
          await ensureNicheDictionary(req.wasmConfig, false);
        }

        post({ id: req.id, tipo: 'progresso', fase: 'comprimindo' });
        const res = await comprimirV3(input, {
          modo: modoV3,
          motor: wasmEngine,
          ...(usarDicionario !== undefined ? { usarDicionario } : {}),
        });

        const transfer: Transferable[] = [];
        const compressedBuffer = toTransferableBuffer(res.bytes);
        transfer.push(compressedBuffer);

        let gzipTransfer;
        if (req.compararGzip) {
          post({ id: req.id, tipo: 'progresso', fase: 'gzip' });
          const gz = await computeGzipComparison(input, res.sha256);
          if (gz.suportado && gz.bytes) {
            const gzipBuffer = toTransferableBuffer(gz.bytes);
            transfer.push(gzipBuffer);
            gzipTransfer = {
              suportado: true,
              buffer: gzipBuffer,
              tamanhoComprimido: gz.tamanhoComprimido,
              taxa: gz.taxa,
              economiaPercentual: gz.economiaPercentual,
              tempoCompressaoMs: gz.tempoCompressaoMs,
              tempoDescompressaoMs: gz.tempoDescompressaoMs,
              sha256Restaurado: gz.sha256Restaurado,
              roundTripOk: gz.roundTripOk,
            };
          } else {
            gzipTransfer = { suportado: false, erro: gz.erro };
          }
        }

        const contentInfo = inferContentMode(input);
        const payloadBytes = Math.max(
          0,
          res.tamanhoComprimido - CLD1_V3_HEADER_BYTES - CLD1_V3_FOOTER_BYTES
        );
        const stats: EncodeStats = {
          mode: contentInfo.mode,
          originalBytes: res.tamanhoOriginal,
          compressedBytes: res.tamanhoComprimido,
          headerBytes: CLD1_V3_HEADER_BYTES,
          dictionaryBytes: 0,
          streamBytes: payloadBytes,
          totalTokens: 0,
          dictionaryCount: 0,
          dictRefCount: 0,
          seqRefCount: 0,
          seqTokensCovered: 0,
          literalCount: 0,
          topEntries: [],
          timeMs: res.tempoCompressaoMs,
        };

        post({ id: req.id, tipo: 'progresso', fase: 'verificando' });
        post(
          {
            id: req.id,
            tipo: 'resultado-comprimir',
            payload: {
              buffer: compressedBuffer,
              tamanhoOriginal: res.tamanhoOriginal,
              tamanhoComprimido: res.tamanhoComprimido,
              taxa: res.taxa,
              economiaPercentual: res.economiaPercentual,
              modo: contentInfo.mode,
              versao: 3,
              codec: 'zstd',
              modoV3: res.modo,
              nivelZstd: res.nivelZstd,
              dictId: res.dictId,
              checksumVerificado: true,
              sha256: res.sha256,
              sha256Restaurado: res.sha256Restaurado,
              roundTripOk: res.roundTripOk,
              tempoCompressaoMs: res.tempoCompressaoMs,
              tempoDescompressaoMs: res.tempoDescompressaoMs,
              stats,
              gzip: gzipTransfer,
            },
          },
          transfer
        );
        return;
      }

      // Modo CLD1 v2 (puro TypeScript inspecionável, sem WASM)
      post({ id: req.id, tipo: 'progresso', fase: 'comprimindo' });
      const res = await comprimir(input, { compararGzip: req.compararGzip });

      const transfer: Transferable[] = [];
      const compressedBuffer = toTransferableBuffer(res.bytes);
      transfer.push(compressedBuffer);

      let gzipTransfer;
      if (res.gzip) {
        if (res.gzip.suportado && res.gzip.bytes) {
          post({ id: req.id, tipo: 'progresso', fase: 'gzip' });
          const gzipBuffer = toTransferableBuffer(res.gzip.bytes);
          transfer.push(gzipBuffer);
          gzipTransfer = {
            suportado: true,
            buffer: gzipBuffer,
            tamanhoComprimido: res.gzip.tamanhoComprimido,
            taxa: res.gzip.taxa,
            economiaPercentual: res.gzip.economiaPercentual,
            tempoCompressaoMs: res.gzip.tempoCompressaoMs,
            tempoDescompressaoMs: res.gzip.tempoDescompressaoMs,
            sha256Restaurado: res.gzip.sha256Restaurado,
            roundTripOk: res.gzip.roundTripOk,
          };
        } else {
          gzipTransfer = {
            suportado: false,
            erro: res.gzip.erro,
          };
        }
      }

      post({ id: req.id, tipo: 'progresso', fase: 'verificando' });
      post(
        {
          id: req.id,
          tipo: 'resultado-comprimir',
          payload: {
            buffer: compressedBuffer,
            tamanhoOriginal: res.tamanhoOriginal,
            tamanhoComprimido: res.tamanhoComprimido,
            taxa: res.taxa,
            economiaPercentual: res.economiaPercentual,
            modo: res.modo,
            versao: res.versao,
            codec: 'cld1',
            checksumVerificado: res.checksumVerificado,
            sha256: res.sha256,
            sha256Restaurado: res.sha256Restaurado,
            roundTripOk: res.roundTripOk,
            tempoCompressaoMs: res.tempoCompressaoMs,
            tempoDescompressaoMs: res.tempoDescompressaoMs,
            stats: res.stats,
            gzip: gzipTransfer,
          },
        },
        transfer
      );
      return;
    }

    if (req.tipo === 'descomprimir') {
      const input = new Uint8Array(req.buffer);
      if (isCljsonV3Format(input)) {
        post({ id: req.id, tipo: 'progresso', fase: 'carregando-wasm' });
        const wasmEngine = await ensureWasmEngine(req.wasmConfig);
        if (input.byteLength >= 20) {
          const fileDictId =
            (input[16] | (input[17] << 8) | (input[18] << 16) | (input[19] << 24)) >>> 0;
          if (fileDictId === CLD1_V3_DICIONARIO_NICHO_ID && typeof wasmEngine.decompressWithDict === 'function') {
            await ensureNicheDictionary(req.wasmConfig, false);
          }
        }
        post({ id: req.id, tipo: 'progresso', fase: 'descomprimindo' });
        const res = await descomprimirV3(input, { motor: wasmEngine });
        const contentInfo = inferContentMode(res.bytes);
        const restoredBuffer = toTransferableBuffer(res.bytes);

        post(
          {
            id: req.id,
            tipo: 'resultado-descomprimir',
            payload: {
              buffer: restoredBuffer,
              texto: res.texto,
              tamanhoComprimido: res.tamanhoComprimido,
              tamanhoOriginal: res.tamanhoOriginal,
              modo: contentInfo.mode,
              versao: 3,
              codec: 'zstd',
              modoV3: res.modo,
              nivelZstd: res.nivelZstd,
              dictId: res.dictId,
              checksumVerificado: true,
              sha256: res.sha256,
              tempoDescompressaoMs: res.tempoDescompressaoMs,
              dicionarioEntradas: 0,
              refDicionario: 0,
              refSequencia: 0,
              literais: 0,
            },
          },
          [restoredBuffer]
        );
        return;
      }

      post({ id: req.id, tipo: 'progresso', fase: 'descomprimindo' });
      const res = await descomprimir(input);
      const restoredBuffer = toTransferableBuffer(res.bytes);

      post(
        {
          id: req.id,
          tipo: 'resultado-descomprimir',
          payload: {
            buffer: restoredBuffer,
            texto: res.texto,
            tamanhoComprimido: res.tamanhoComprimido,
            tamanhoOriginal: res.tamanhoOriginal,
            modo: res.modo,
            versao: res.versao,
            codec: 'cld1',
            checksumVerificado: res.checksumVerificado,
            sha256: res.sha256,
            tempoDescompressaoMs: res.tempoDescompressaoMs,
            dicionarioEntradas: res.dicionarioEntradas,
            refDicionario: res.refDicionario,
            refSequencia: res.refSequencia,
            literais: res.literais,
          },
        },
        [restoredBuffer]
      );
      return;
    }

    if (req.tipo === 'verificar') {
      const input = new Uint8Array(req.buffer);
      if (isCljsonV3Format(input)) {
        post({ id: req.id, tipo: 'progresso', fase: 'carregando-wasm' });
        const wasmEngine = await ensureWasmEngine(req.wasmConfig);
        if (input.byteLength >= 20) {
          const fileDictId =
            (input[16] | (input[17] << 8) | (input[18] << 16) | (input[19] << 24)) >>> 0;
          if (fileDictId === CLD1_V3_DICIONARIO_NICHO_ID && typeof wasmEngine.decompressWithDict === 'function') {
            await ensureNicheDictionary(req.wasmConfig, false);
          }
        }
        post({ id: req.id, tipo: 'progresso', fase: 'verificando' });
        const res = await verificarV3(input, { motor: wasmEngine });
        post({
          id: req.id,
          tipo: 'resultado-verificar',
          payload: {
            valido: res.valido,
            estruturaValida: res.estruturaValida,
            checksumVerificado: res.checksumVerificado,
            formato: res.formato,
            versao: res.versao === 1 || res.versao === 2 ? res.versao : undefined,
            tamanhoComprimido: res.tamanhoComprimido,
            tamanhoOriginal: res.tamanhoOriginal,
            sha256: res.sha256,
            tempoVerificacaoMs: res.tempoVerificacaoMs,
            codigoErro: res.codigoErro,
            erro: res.erro,
          },
        });
        return;
      }

      post({ id: req.id, tipo: 'progresso', fase: 'verificando' });
      const res = await verificar(input);
      post({ id: req.id, tipo: 'resultado-verificar', payload: res });
    }
  } catch (err) {
    post({
      id: req.id,
      tipo: 'erro',
      codigo: err instanceof CodecSecurityError ? err.code : 'WORKER_ERRO',
      mensagem:
        err instanceof Error
          ? err.message
          : 'Erro inesperado durante o processamento no Web Worker.',
    });
  }
};
