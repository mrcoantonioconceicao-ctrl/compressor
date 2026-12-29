import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, test, vi } from 'vitest';

// Cabeçalho WASM mínimo válido (8 B) apenas para validar compilação + passagem de WebAssembly.Module
// ao glue ESM `target web` dentro de src/widget/worker.ts. Nunca simula compressão zstd.
const MINIMAL_WASM_HEADER = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);

const originalSelf = globalThis.self;
const originalFetch = globalThis.fetch;
const tempDirs = [];

function makeTempFile(name, content) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cld1-f201-'));
  tempDirs.push(dir);
  const filePath = path.join(dir, name);
  fs.writeFileSync(filePath, content, 'utf8');
  return filePath;
}

afterEach(() => {
  if (originalSelf === undefined) {
    delete globalThis.self;
  } else {
    globalThis.self = originalSelf;
  }
  globalThis.fetch = originalFetch;
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
  vi.resetModules();
  vi.restoreAllMocks();
});

async function loadWorkerHarness(hostOrigin = 'http://127.0.0.1:4173') {
  const messages = [];
  const fakeSelf = {
    location: { origin: hostOrigin, href: `${hostOrigin}/worker.js` },
    postMessage: (msg) => {
      messages.push(msg);
    },
    onmessage: null,
  };
  globalThis.self = fakeSelf;

  await import('./worker.ts');
  expect(typeof fakeSelf.onmessage).toBe('function');

  const send = async (data) => {
    messages.length = 0;
    await fakeSelf.onmessage({ data });
    return messages;
  };

  return { send, messages };
}

describe('F2-01: caminho React module Worker (src/widget/worker.ts) carrega glue ESM target web', () => {
  test('carrega glue ESM via import(), passa { module_or_path: WebAssembly.Module } e invoca comprimir(bytes, 3)', async () => {
    const esmGluePath = makeTempFile(
      'motor_poc_esm.mjs',
      `
let gotModule = false;
export default async function init(arg) {
  gotModule = Boolean(arg && arg.module_or_path instanceof WebAssembly.Module);
}
export function comprimir(bytes, nivel) {
  throw new Error('REACT_WORKER_ESM_OK:module=' + gotModule + ':nivel=' + nivel + ':bytes=' + bytes.byteLength);
}
export function descomprimir() {
  throw new Error('REACT_WORKER_ESM_DECOMPRESS_OK');
}
`
    );
    const glueUrl = pathToFileURL(esmGluePath).href;

    // Usa blob: para contornar apenas o esquema file:// no assertSameOriginUrl de teste local.
    const wasmDataUrl = `data:application/wasm;base64,${Buffer.from(MINIMAL_WASM_HEADER).toString('base64')}`;
    const glueDataUrl = `data:text/javascript;base64,${Buffer.from(
      fs.readFileSync(esmGluePath, 'utf8')
    ).toString('base64')}`;

    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      arrayBuffer: async () => MINIMAL_WASM_HEADER.slice().buffer,
    }));

    // Garante que o arquivo temporário ESM é válido em Node também.
    const modCheck = await import(/* @vite-ignore */ glueUrl);
    expect(typeof modCheck.default).toBe('function');

    const { send } = await loadWorkerHarness();
    const payload = new TextEncoder().encode('{"ok":true}').buffer;
    const responses = await send({
      id: 1,
      tipo: 'comprimir',
      buffer: payload,
      compararGzip: false,
      motor: 'v3-rapido',
      wasmConfig: {
        wasmUrl: wasmDataUrl,
        wasmGlueUrl: glueDataUrl,
        hostOrigin: 'http://127.0.0.1:4173',
      },
    });

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    const errMsg = responses.find((m) => m.tipo === 'erro');
    expect(errMsg).toBeDefined();
    expect(errMsg.mensagem).toContain('REACT_WORKER_ESM_OK:module=true:nivel=3:bytes=11');
  });

  test('rejeita glue legado no-modules (sem export default ESM) com mensagem orientada para target web', async () => {
    const wasmDataUrl = `data:application/wasm;base64,${Buffer.from(MINIMAL_WASM_HEADER).toString('base64')}`;
    const legacyGlueDataUrl = `data:text/javascript;base64,${Buffer.from(
      'let wasm_bindgen = function() {};'
    ).toString('base64')}`;

    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      status: 200,
      arrayBuffer: async () => MINIMAL_WASM_HEADER.slice().buffer,
    }));

    const { send } = await loadWorkerHarness();
    const payload = new TextEncoder().encode('{"ok":true}').buffer;
    const responses = await send({
      id: 2,
      tipo: 'comprimir',
      buffer: payload,
      compararGzip: false,
      motor: 'v3-rapido',
      wasmConfig: {
        wasmUrl: wasmDataUrl,
        wasmGlueUrl: legacyGlueDataUrl,
        hostOrigin: 'http://127.0.0.1:4173',
      },
    });

    const errMsg = responses.find((m) => m.tipo === 'erro');
    expect(errMsg).toBeDefined();
    expect(errMsg.codigo).toBe('WASM_UNAVAILABLE');
    expect(errMsg.mensagem).toContain('target web');
    expect(errMsg.mensagem).toContain('CLD1 v2');
  });

  test('bloqueia URL cross-origin (zero rede externa) antes de fetch ou import()', async () => {
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy;

    const { send } = await loadWorkerHarness('http://127.0.0.1:4173');
    const responses = await send({
      id: 3,
      tipo: 'comprimir',
      buffer: new TextEncoder().encode('{"ok":true}').buffer,
      compararGzip: false,
      motor: 'v3-rapido',
      wasmConfig: {
        wasmUrl: 'https://cdn.example.invalid/motor_poc_bg.wasm',
        wasmGlueUrl: 'https://cdn.example.invalid/motor_poc.js',
        hostOrigin: 'http://127.0.0.1:4173',
      },
    });

    expect(fetchSpy).not.toHaveBeenCalled();
    const errMsg = responses.find((m) => m.tipo === 'erro');
    expect(errMsg).toBeDefined();
    expect(errMsg.codigo).toBe('WASM_UNAVAILABLE');
    expect(errMsg.mensagem).toMatch(/mesma origem/i);
  });
});
