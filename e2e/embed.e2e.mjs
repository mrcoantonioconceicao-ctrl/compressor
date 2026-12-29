import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { descomprimir, sha256Hex, verificar } from '../dist-lib/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const embedBundlePath = path.join(rootDir, 'dist-embed', 'compressor-widget.js');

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

let server;
let baseUrl;

test.beforeAll(async () => {
  if (!fs.existsSync(embedBundlePath)) {
    throw new Error(
      'dist-embed/compressor-widget.js não encontrado. Execute `npm run build:embed` antes de `npm run test:e2e`.'
    );
  }

  const embedBundle = fs.readFileSync(embedBundlePath);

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

    if (reqUrl === '/dist-embed/compressor-widget.js') {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(embedBundle);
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

  // Monta instância real via API pública
  await page.evaluate(() => {
    window.__lastResultado = null;
    window.__widgetInstance = window.CompressorWidget.mount('#compressor-root', {
      tema: 'claro',
      idioma: 'pt-BR',
      mostrarGzip: true,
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
