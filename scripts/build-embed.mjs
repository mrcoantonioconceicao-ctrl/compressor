import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.resolve(rootDir, 'dist-embed');
const widgetCssPath = path.resolve(rootDir, 'src/widget/widget.css');

async function buildWorkerCode() {
  const result = await build({
    root: rootDir,
    configFile: false,
    logLevel: 'warn',
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
    },
    build: {
      write: false,
      minify: true,
      emptyOutDir: false,
      lib: {
        entry: path.resolve(rootDir, 'src/widget/worker.ts'),
        name: 'CLD1EmbedWorker',
        formats: ['iife'],
        fileName: () => 'worker.js',
      },
    },
  });

  const outputs = Array.isArray(result) ? result : [result];
  for (const output of outputs) {
    if ('output' in output) {
      const chunk = output.output.find((item) => item.type === 'chunk');
      if (chunk) {
        return chunk.code;
      }
    }
  }
  throw new Error('Não foi possível extrair o código do Web Worker no build embed.');
}

function embedVirtualStubsPlugin() {
  return {
    name: 'embed-virtual-stubs',
    enforce: 'pre',
    resolveId(source) {
      if (source === './widget.css' || source.endsWith('/widget.css')) {
        return '\0virtual:clw-widget-css';
      }
      if (
        source === './defaultWorkerFactory' ||
        source.endsWith('/defaultWorkerFactory') ||
        source.endsWith('/defaultWorkerFactory.ts')
      ) {
        return '\0virtual:clw-default-worker-factory';
      }
      return null;
    },
    load(id) {
      if (id === '\0virtual:clw-widget-css') {
        return 'export default "";';
      }
      if (id === '\0virtual:clw-default-worker-factory') {
        return 'export function createDefaultWorker() { throw new Error("Embed build requer WorkerFactoryContext."); }';
      }
      return null;
    },
  };
}

async function main() {
  process.env.NODE_ENV = 'production';
  const workerCode = await buildWorkerCode();
  const widgetCss = fs.readFileSync(widgetCssPath, 'utf8');

  await build({
    root: rootDir,
    configFile: false,
    mode: 'production',
    logLevel: 'info',
    plugins: [embedVirtualStubsPlugin(), react()],
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
      __CLD1_WORKER_CODE__: JSON.stringify(workerCode),
      __CLD1_WIDGET_CSS__: JSON.stringify(widgetCss),
    },
    build: {
      outDir,
      emptyOutDir: true,
      minify: true,
      sourcemap: false,
      lib: {
        entry: path.resolve(rootDir, 'src/embed/index.tsx'),
        name: 'CompressorWidgetBundle',
        formats: ['iife'],
        fileName: () => 'compressor-widget.js',
      },
    },
  });

  const files = fs.readdirSync(outDir);
  if (files.length !== 1 || files[0] !== 'compressor-widget.js') {
    throw new Error(
      `Esperado bundle único compressor-widget.js em dist-embed/, encontrado: ${files.join(', ')}`
    );
  }

  const bundlePath = path.join(outDir, 'compressor-widget.js');
  const raw = fs.readFileSync(bundlePath);
  const gz = zlib.gzipSync(raw);
  console.log(
    `Embed bundle gerado: dist-embed/compressor-widget.js (${raw.byteLength} bytes / ${(raw.byteLength / 1024).toFixed(2)} KB | gzip: ${gz.byteLength} bytes / ${(gz.byteLength / 1024).toFixed(2)} KB)`
  );
  console.log(`Worker embutido via Blob URL: ${workerCode.length} chars`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
