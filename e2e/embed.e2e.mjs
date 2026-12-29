import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { expect, test } from '@playwright/test';
import {
  descomprimir,
  descomprimirV3,
  sha256Hex,
  verificar,
  verificarV3,
} from '../dist-lib/index.js';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const embedBundlePath = path.join(rootDir, 'dist-embed', 'compressor-widget.js');
const webWasmDir = path.join(rootDir, 'crates', 'motor-poc', 'pkg-web');
const webWasmBinPath = path.join(webWasmDir, 'motor_poc_bg.wasm');
const webWasmJsPath = path.join(webWasmDir, 'motor_poc.js');
const nodeWasmJsPath = path.join(rootDir, 'crates', 'motor-poc', 'pkg', 'motor_poc.js');

const HAS_REAL_WEB_WASM = fs.existsSync(webWasmBinPath) && fs.existsSync(webWasmJsPath);
const HAS_REAL_NODE_WASM = fs.existsSync(nodeWasmJsPath);

// Cabeçalho WASM mínimo válido (8 bytes: magic "\0asm" + version 1), usado APENAS no T-18
// e no smoke F2-01 quando o binário real não existe neste ambiente, exclusivamente para
// acionar CompileError real de CSP ou provar o import() ESM no Worker. Nunca simula compressão.
const MINIMAL_WASM_CSP_PROBE = Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);

// Glue ESM mínimo (contrato `wasm-pack --target web`) usado apenas no smoke F2-01.
// Não comprime: lança um sentinela comprovando que o Worker carregou o módulo ESM,
// passou `{ module_or_path: WebAssembly.Module }` e invocou `comprimir(bytes, nivel)`.
const F201_ESM_GLUE_PROBE = `
let receivedModule = false;
export default async function init(arg) {
  receivedModule = Boolean(arg && arg.module_or_path instanceof WebAssembly.Module);
}
export function comprimir(bytes, nivel) {
  throw new Error('F2-01_ESM_GLUE_CALLED:module=' + receivedModule + ':nivel=' + nivel + ':bytes=' + bytes.byteLength);
}
export function descomprimir() {
  throw new Error('F2-01_ESM_GLUE_DECOMPRESS_CALLED');
}
`;

// Glue estilo `no-modules` legado usado apenas no smoke F2-01 para confirmar rejeição orientada.
const F201_LEGACY_NO_MODULES_PROBE = `let wasm_bindgen = function() {};`;

const PURE_HTML_PAGE = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <title>Compressor Lossless — E2E Embed</title>
    <style>
      /* CSS agressivo do hospedeiro para comprovar isolamento do Shadow DOM */
      body { font-family: Georgia, serif; background: #f1f5f9; }
      button { background: rgb(126, 34, 206); color: #fff; }
      textarea { background: rgb(254, 240, 138); }
    </style>
  </head>
  <body>
    <main class="host-page">
      <h1>Teste E2E em HTML puro (sem React)</h1>
      <div id="compressor-root"></div>
      <div id="host-status">aguardando</div>
    </main>
    <script src="/dist-embed/compressor-widget.js"></script>
  </body>
</html>`;

const RESTRICTIVE_CSP_HEADER =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; worker-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none';";

// Permite Worker via Blob URL, mas bloqueia WebAssembly por omitir 'wasm-unsafe-eval'.
const WASM_BLOCKED_CSP_HEADER =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none';";

let server;
let baseUrl;

test.beforeAll(async () => {
  if (!fs.existsSync(embedBundlePath)) {
    throw new Error(
      'dist-embed/compressor-widget.js não encontrado. Execute `npm run build:embed` antes de `npm run test:e2e`.'
    );
  }

  const embedBundle = fs.readFileSync(embedBundlePath);
  const webWasmBytes = HAS_REAL_WEB_WASM ? fs.readFileSync(webWasmBinPath) : null;
  const webWasmJs = HAS_REAL_WEB_WASM ? fs.readFileSync(webWasmJsPath) : null;

  server = http.createServer((req, res) => {
    const reqUrl = (req.url || '/').split('?')[0];

    if (reqUrl === '/' || reqUrl === '/exemplo-embed.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(PURE_HTML_PAGE);
      return;
    }

    if (reqUrl === '/csp-blocked') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': RESTRICTIVE_CSP_HEADER,
      });
      res.end(PURE_HTML_PAGE);
      return;
    }

    if (reqUrl === '/csp-wasm-blocked') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': WASM_BLOCKED_CSP_HEADER,
      });
      res.end(PURE_HTML_PAGE);
      return;
    }

    if (reqUrl === '/dist-embed/compressor-widget.js') {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(embedBundle);
      return;
    }

    if (
      reqUrl === '/wasm/motor_poc_bg.wasm' ||
      reqUrl === '/dist-embed/wasm/motor_poc_bg.wasm'
    ) {
      if (webWasmBytes) {
        res.writeHead(200, { 'Content-Type': 'application/wasm' });
        res.end(webWasmBytes);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('WASM not built');
      return;
    }

    if (reqUrl === '/wasm/motor_poc.js' || reqUrl === '/dist-embed/wasm/motor_poc.js') {
      if (webWasmJs) {
        res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
        res.end(webWasmJs);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('WASM glue not built');
      return;
    }

    // Sonda mínima de 8 B exclusivamente para T-18 e smoke F2-01 no Chromium.
    if (reqUrl === '/csp-probe/motor_poc_bg.wasm') {
      res.writeHead(200, { 'Content-Type': 'application/wasm' });
      res.end(webWasmBytes ?? MINIMAL_WASM_CSP_PROBE);
      return;
    }

    if (reqUrl === '/f201-probe/motor_poc_bg.wasm') {
      res.writeHead(200, { 'Content-Type': 'application/wasm' });
      res.end(MINIMAL_WASM_CSP_PROBE);
      return;
    }

    if (reqUrl === '/f201-probe/motor_poc.js') {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(F201_ESM_GLUE_PROBE);
      return;
    }

    if (reqUrl === '/f201-probe/legacy-no-modules.js') {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(F201_LEGACY_NO_MODULES_PROBE);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

test.afterAll(async () => {
  if (!server) return;
  await new Promise((resolve) => server.close(resolve));
});

test('T-07: round-trip real via embed em Chromium com Worker via Blob URL e Shadow DOM isolado', async ({
  page,
}) => {
  const externalRequests = [];
  const pageErrors = [];

  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith('blob:') && !url.startsWith('data:') && !url.startsWith(baseUrl)) {
      externalRequests.push(url);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  // Observa (sem mockar) a criação real do Worker e troca de mensagens
  await page.addInitScript(() => {
    const OriginalWorker = window.Worker;
    window.__observedWorkerUrls = [];
    window.__observedWorkerMessages = 0;

    window.Worker = function ObservedWorker(scriptURL, options) {
      window.__observedWorkerUrls.push(String(scriptURL));
      const instance = new OriginalWorker(scriptURL, options);
      instance.addEventListener('message', () => {
        window.__observedWorkerMessages += 1;
      });
      return instance;
    };
    window.Worker.prototype = OriginalWorker.prototype;
  });

  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });

  // Garante que apenas o global documentado foi exposto
  const globalsCheck = await page.evaluate(() => ({
    hasCompressorWidget: typeof window.CompressorWidget?.mount === 'function',
    hasLegacyGlobal: typeof window.CompressorWidgetBundle !== 'undefined',
    headHasWidgetCss: (document.head.textContent || '').includes('.clw-root'),
  }));
  expect(globalsCheck.hasCompressorWidget).toBe(true);
  expect(globalsCheck.hasLegacyGlobal).toBe(false);
  expect(globalsCheck.headHasWidgetCss).toBe(false);

  // Monta instância real via API pública — passa modoPadrao: 'cld1-v2' explicitamente
  // porque o padrão do widget passou a ser 'v3-rapido' (Rust/WASM) na Fase 2.
  await page.evaluate(() => {
    window.__lastResultado = null;
    window.__widgetInstance = window.CompressorWidget.mount('#compressor-root', {
      tema: 'claro',
      idioma: 'pt-BR',
      mostrarGzip: true,
      modoPadrao: 'cld1-v2',
      onResultado: (r) => {
        window.__lastResultado = {
          bytes: Array.from(r.bytes),
          tamanhoOriginal: r.tamanhoOriginal,
          tamanhoComprimido: r.tamanhoComprimido,
          taxa: r.taxa,
          economiaPercentual: r.economiaPercentual,
          modo: r.modo,
          sha256: r.sha256,
          sha256Restaurado: r.sha256Restaurado,
          roundTripOk: r.roundTripOk,
        };
        document.getElementById('host-status').textContent = 'ok';
      },
    });
  });

  // Confirma isolamento do CSS dentro do Shadow DOM e ausência de vazamento em document.head
  const isolation = await page.evaluate(() => {
    const host = document.getElementById('compressor-root');
    const sr = host.shadowRoot;
    const styleEl = sr.querySelector('style[data-clw-style="true"]');
    const btn = sr.querySelector('button');
    const ta = sr.querySelector('textarea');
    return {
      hasShadowRoot: Boolean(sr),
      shadowStyleHasClw: Boolean(styleEl && styleEl.textContent.includes('.clw-root')),
      headHasWidgetCss: (document.head.textContent || '').includes('.clw-root'),
      btnBg: getComputedStyle(btn).backgroundColor,
      taBg: getComputedStyle(ta).backgroundColor,
    };
  });
  expect(isolation.hasShadowRoot).toBe(true);
  expect(isolation.shadowStyleHasClw).toBe(true);
  expect(isolation.headHasWidgetCss).toBe(false);
  expect(isolation.btnBg).not.toBe('rgb(126, 34, 206)');
  expect(isolation.taBg).not.toBe('rgb(254, 240, 138)');

  const originalJson = JSON.stringify(
    Array.from({ length: 40 }, (_, i) => ({
      id: i % 4,
      servico: 'compressor-lossless',
      status: 'ativo',
      msg: 'ação 🚀',
      valor: '1.00',
    })),
    null,
    2
  );

  // Preenche o textarea e aciona a compressão dentro do Shadow DOM
  const rootLocator = page.locator('#compressor-root');
  await rootLocator.locator('textarea').fill(originalJson);
  await rootLocator.getByRole('button', { name: 'Comprimir e verificar' }).click();

  await expect(page.locator('#host-status')).toHaveText('ok', { timeout: 10_000 });
  await expect(rootLocator.getByText('Integridade SHA-256: idêntico')).toBeVisible();

  const resultado = await page.evaluate(() => window.__lastResultado);
  expect(resultado).not.toBeNull();
  expect(resultado.roundTripOk).toBe(true);
  expect(resultado.modo).toBe('json');
  expect(resultado.tamanhoComprimido).toBeLessThan(resultado.tamanhoOriginal);
  expect(resultado.sha256).toMatch(/^[a-f0-9]{64}$/);
  expect(resultado.sha256Restaurado).toBe(resultado.sha256);

  // Prova que o Worker real via Blob URL foi criado e respondeu mensagens
  const workerProof = await page.evaluate(() => ({
    urls: window.__observedWorkerUrls,
    messages: window.__observedWorkerMessages,
  }));
  expect(workerProof.urls.some((u) => u.startsWith('blob:'))).toBe(true);
  expect(workerProof.messages).toBeGreaterThan(0);

  // Descomprime o artefato gerado pelo próprio widget no núcleo puro e confere byte a byte
  const compressedBytes = new Uint8Array(resultado.bytes);
  const originalHash = await sha256Hex(new TextEncoder().encode(originalJson));
  const check = await verificar(compressedBytes);
  expect(check.valido).toBe(true);
  expect(check.formato).toBe('CLD1');
  expect(check.sha256).toBe(originalHash);

  const restored = await descomprimir(compressedBytes);
  expect(restored.texto).toBe(originalJson);
  expect(restored.sha256).toBe(resultado.sha256);

  // Descomprime também pela própria UI do widget dentro do Shadow DOM ("Abrir .cljson")
  const cljsonInput = rootLocator.getByLabel('Abrir .cljson');
  await cljsonInput.setInputFiles({
    name: 'widget-output.cljson',
    mimeType: 'application/octet-stream',
    buffer: Buffer.from(compressedBytes),
  });
  await expect(rootLocator.getByText('Arquivo descomprimido: widget-output.cljson')).toBeVisible({
    timeout: 10_000,
  });

  // Destroy limpa completamente o Shadow DOM
  const afterDestroyCount = await page.evaluate(() => {
    window.__widgetInstance.destroy();
    return document.getElementById('compressor-root').shadowRoot.childNodes.length;
  });
  expect(afterDestroyCount).toBe(0);

  expect(externalRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('T-08: CSP sem worker-src blob: bloqueia Worker real, orienta sem travar e permite destroy()', async ({
  page,
}) => {
  const externalRequests = [];
  const pageErrors = [];

  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith('blob:') && !url.startsWith('data:') && !url.startsWith(baseUrl)) {
      externalRequests.push(url);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  const response = await page.goto(`${baseUrl}/csp-blocked`, { waitUntil: 'domcontentloaded' });
  expect(response.headers()['content-security-policy']).toContain("worker-src 'self'");
  expect(response.headers()['content-security-policy']).not.toContain('blob:');

  await page.evaluate(() => {
    window.__widgetInstance = window.CompressorWidget.mount('#compressor-root', {
      tema: 'claro',
      idioma: 'pt-BR',
    });
  });

  const rootLocator = page.locator('#compressor-root');
  await rootLocator.locator('textarea').fill('{"status":"ok","status2":"ok"}');
  await rootLocator.getByRole('button', { name: 'Comprimir e verificar' }).click();

  const alert = rootLocator.getByRole('alert');
  await expect(alert).toBeVisible({ timeout: 10_000 });
  const alertText = (await alert.textContent()) || '';
  expect(alertText).toMatch(/worker-src(?:\s+'self')?\s+blob:/i);

  // Confirma que a página continua responsiva: pode editar, tentar novamente e destruir sem recarregar
  await rootLocator.locator('textarea').fill('{"tentativa":2,"ok":true}');
  await rootLocator.getByRole('button', { name: 'Comprimir e verificar' }).click();
  await expect(alert).toBeVisible({ timeout: 10_000 });

  const afterDestroyCount = await page.evaluate(() => {
    window.__widgetInstance.destroy();
    return document.getElementById('compressor-root').shadowRoot.childNodes.length;
  });
  expect(afterDestroyCount).toBe(0);

  expect(externalRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

// T-17 exige os artefatos reais compilados em crates/motor-poc/pkg-web/.
// Sem o .wasm real, apenas T-17 é explicitamente pulado (nunca simulado).
test.describe('T-17 (WASM real no Worker)', () => {
  test.skip(
    !HAS_REAL_WEB_WASM,
    'T-17 requer crates/motor-poc/pkg-web/ (execute `npm run build:wasm`).'
  );
  test('T-17: embed em HTML puro comprime via motor Rust/WASM real no Worker (v3 rápido) com SHA-256 e zero rede externa', async ({
    page,
  }) => {
  const externalRequests = [];
  const pageErrors = [];

  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith('blob:') && !url.startsWith('data:') && !url.startsWith(baseUrl)) {
      externalRequests.push(url);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  // Observa (sem mockar) a criação real do Worker module via Blob URL
  await page.addInitScript(() => {
    const OriginalWorker = window.Worker;
    window.__observedWorkersV3 = [];
    window.Worker = function ObservedWorker(scriptURL, options) {
      window.__observedWorkersV3.push({ url: String(scriptURL), type: options?.type ?? 'classic' });
      return new OriginalWorker(scriptURL, options);
    };
    window.Worker.prototype = OriginalWorker.prototype;
  });

  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });

  await page.evaluate(() => {
    window.__lastV3 = null;
    window.__widgetInstance = window.CompressorWidget.mount('#compressor-root', {
      tema: 'claro',
      idioma: 'pt-BR',
      mostrarGzip: true,
      wasmUrl: '/wasm/motor_poc_bg.wasm',
      wasmGlueUrl: '/wasm/motor_poc.js',
      onResultado: (r) => {
        window.__lastV3 = {
          bytes: Array.from(r.bytes),
          tamanhoOriginal: r.tamanhoOriginal,
          tamanhoComprimido: r.tamanhoComprimido,
          versao: r.versao,
          codec: r.codec,
          modoV3: r.modoV3,
          nivelZstd: r.nivelZstd,
          checksumVerificado: r.checksumVerificado,
          sha256: r.sha256,
          sha256Restaurado: r.sha256Restaurado,
          roundTripOk: r.roundTripOk,
        };
        document.getElementById('host-status').textContent = 'v3-ok';
      },
    });
  });

  const rootLocator = page.locator('#compressor-root');
  const originalJson = JSON.stringify(
    Array.from({ length: 80 }, (_, i) => ({
      id: i % 5,
      servico: 'compressor-lossless-wasm',
      status: 'ativo',
      msg: 'ação 🚀',
      valor: '1.00',
    })),
    null,
    2
  );

  // Confirma que o padrão selecionado é v3 rápido (zstd-3)
  await expect(rootLocator.getByRole('radio', { name: 'v3 rápido (zstd-3)' })).toHaveAttribute(
    'aria-checked',
    'true'
  );
  await rootLocator.locator('textarea').fill(originalJson);
  await rootLocator.getByRole('button', { name: 'Comprimir e verificar' }).click();

  await expect(page.locator('#host-status')).toHaveText('v3-ok', { timeout: 15_000 });
  await expect(rootLocator.getByText('Integridade SHA-256: idêntico')).toBeVisible();

  const resultado = await page.evaluate(() => window.__lastV3);
  expect(resultado).not.toBeNull();
  expect(resultado.versao).toBe(3);
  expect(resultado.codec).toBe('zstd');
  expect(resultado.modoV3).toBe('rapido');
  expect(resultado.nivelZstd).toBe(3);
  expect(resultado.checksumVerificado).toBe(true);
  expect(resultado.roundTripOk).toBe(true);
  expect(resultado.tamanhoComprimido).toBeLessThan(resultado.tamanhoOriginal);
  expect(resultado.sha256Restaurado).toBe(resultado.sha256);

  // Se o build Node também estiver presente, confere decodificação v3 fora do navegador
  if (HAS_REAL_NODE_WASM) {
    const mod = require(nodeWasmJsPath);
    const engine = {
      compress: (b, n) => mod.comprimir(b, n),
      decompress: (b) => mod.descomprimir(b),
    };
    const compressedBytes = new Uint8Array(resultado.bytes);
    const check = await verificarV3(compressedBytes, { motor: engine });
    expect(check.valido).toBe(true);
    expect(check.versao).toBe(3);
    expect(check.modo).toBe('rapido');
    const dec = await descomprimirV3(compressedBytes, { motor: engine });
    expect(dec.texto).toBe(originalJson);
  }

  // Isolamento Shadow DOM + cleanup
  const isolation = await page.evaluate(() => {
    const host = document.getElementById('compressor-root');
    const styleEl = host.shadowRoot.querySelector('style[data-clw-style="true"]');
    const ok = Boolean(styleEl && !document.head.textContent.includes('.clw-root'));
    window.__widgetInstance.destroy();
    return { ok, left: host.shadowRoot.childNodes.length };
  });
  expect(isolation.ok).toBe(true);
  expect(isolation.left).toBe(0);

  const observedWorkers = await page.evaluate(() => window.__observedWorkersV3);
  expect(observedWorkers.some((w) => w.url.startsWith('blob:') && w.type === 'module')).toBe(true);

  expect(externalRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
  });
});

test('F2-01 (smoke ESM no Worker real, sem simular zstd): embed carrega glue target web via import() em module Worker e rejeita no-modules legado', async ({
  page,
}) => {
  const externalRequests = [];
  const pageErrors = [];

  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith('blob:') && !url.startsWith('data:') && !url.startsWith(baseUrl)) {
      externalRequests.push(url);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.addInitScript(() => {
    const OriginalWorker = window.Worker;
    window.__f201Workers = [];
    window.Worker = function ObservedWorker(scriptURL, options) {
      window.__f201Workers.push({ url: String(scriptURL), type: options?.type ?? 'classic' });
      return new OriginalWorker(scriptURL, options);
    };
    window.Worker.prototype = OriginalWorker.prototype;
  });

  await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });

  // 1. Glue ESM (target web): deve ser importado via import(), receber WebAssembly.Module e chamar comprimir(bytes, 3)
  await page.evaluate(() => {
    window.__f201Inst = window.CompressorWidget.mount('#compressor-root', {
      tema: 'claro',
      idioma: 'pt-BR',
      wasmUrl: '/f201-probe/motor_poc_bg.wasm',
      wasmGlueUrl: '/f201-probe/motor_poc.js',
    });
  });

  const rootLocator = page.locator('#compressor-root');
  await rootLocator.locator('textarea').fill('{"probe":"f2-01"}');
  await rootLocator.getByRole('button', { name: 'Comprimir e verificar' }).click();

  const alert = rootLocator.getByRole('alert');
  await expect(alert).toBeVisible({ timeout: 10_000 });
  const alertText = (await alert.textContent()) || '';
  expect(alertText).toContain('F2-01_ESM_GLUE_CALLED:module=true:nivel=3:bytes=17');

  const workers = await page.evaluate(() => window.__f201Workers);
  expect(workers.some((w) => w.url.startsWith('blob:') && w.type === 'module')).toBe(true);

  await page.evaluate(() => window.__f201Inst.destroy());

  // 2. Glue legado `no-modules`: deve falhar de forma orientada (sem travar e sem fallback silencioso)
  await page.evaluate(() => {
    window.__f201Inst = window.CompressorWidget.mount('#compressor-root', {
      tema: 'claro',
      idioma: 'pt-BR',
      wasmUrl: '/f201-probe/motor_poc_bg.wasm',
      wasmGlueUrl: '/f201-probe/legacy-no-modules.js',
    });
  });

  await rootLocator.locator('textarea').fill('{"probe":"legacy"}');
  await rootLocator.getByRole('button', { name: 'Comprimir e verificar' }).click();

  await expect(alert).toBeVisible({ timeout: 10_000 });
  const legacyText = (await alert.textContent()) || '';
  expect(legacyText).toContain('target web');
  expect(legacyText).toContain('CLD1 v2');

  await page.evaluate(() => window.__f201Inst.destroy());

  expect(externalRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test('T-18: CSP bloqueando WebAssembly (sem wasm-unsafe-eval) orienta claramente e permite usar CLD1 v2 sem travar', async ({
  page,
}) => {
  const externalRequests = [];
  const pageErrors = [];

  page.on('request', (req) => {
    const url = req.url();
    if (!url.startsWith('blob:') && !url.startsWith('data:') && !url.startsWith(baseUrl)) {
      externalRequests.push(url);
    }
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));

  const response = await page.goto(`${baseUrl}/csp-wasm-blocked`, {
    waitUntil: 'domcontentloaded',
  });
  const cspHeader = response.headers()['content-security-policy'] || '';
  expect(cspHeader).toContain("worker-src 'self' blob:");
  expect(cspHeader).not.toContain('wasm-unsafe-eval');

  await page.evaluate(() => {
    window.__lastFallback = null;
    window.__widgetInstance = window.CompressorWidget.mount('#compressor-root', {
      tema: 'claro',
      idioma: 'pt-BR',
      wasmUrl: '/csp-probe/motor_poc_bg.wasm',
      wasmGlueUrl: '/wasm/motor_poc.js',
      onResultado: (r) => {
        window.__lastFallback = {
          versao: r.versao,
          codec: r.codec,
          roundTripOk: r.roundTripOk,
          sha256: r.sha256,
          sha256Restaurado: r.sha256Restaurado,
          tamanhoComprimido: r.tamanhoComprimido,
          tamanhoOriginal: r.tamanhoOriginal,
        };
        document.getElementById('host-status').textContent = 'cld1-ok';
      },
    });
  });

  const rootLocator = page.locator('#compressor-root');
  const sampleJson = JSON.stringify(
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      status: 'ativo',
      modo: 'fallback-cld1',
    })),
    null,
    2
  );
  await rootLocator.locator('textarea').fill(sampleJson);
  await rootLocator.getByRole('button', { name: 'Comprimir e verificar' }).click();

  // Deve exibir erro claro orientando liberar 'wasm-unsafe-eval' e oferecer troca para CLD1 v2
  const alert = rootLocator.getByRole('alert');
  await expect(alert).toBeVisible({ timeout: 10_000 });
  const alertText = (await alert.textContent()) || '';
  expect(alertText).toContain('wasm-unsafe-eval');

  // Clica no botão de recuperação e comprime imediatamente em CLD1 v2 sem recarregar a página
  await rootLocator.getByRole('button', { name: 'Usar modo CLD1 v2' }).click();
  await expect(rootLocator.getByRole('radio', { name: 'CLD1 v2' })).toHaveAttribute(
    'aria-checked',
    'true'
  );
  await rootLocator.getByRole('button', { name: 'Comprimir e verificar' }).click();

  await expect(page.locator('#host-status')).toHaveText('cld1-ok', { timeout: 10_000 });
  await expect(rootLocator.getByText('Integridade SHA-256: idêntico')).toBeVisible();

  const fallback = await page.evaluate(() => window.__lastFallback);
  expect(fallback).not.toBeNull();
  expect(fallback.versao).toBe(2);
  expect(fallback.codec).toBe('cld1');
  expect(fallback.roundTripOk).toBe(true);
  expect(fallback.sha256Restaurado).toBe(fallback.sha256);

  const afterDestroyCount = await page.evaluate(() => {
    window.__widgetInstance.destroy();
    return document.getElementById('compressor-root').shadowRoot.childNodes.length;
  });
  expect(afterDestroyCount).toBe(0);

  expect(externalRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});
