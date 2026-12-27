import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(__dirname, '..');
export const embedOutDir = path.resolve(rootDir, 'dist-embed');
export const embedBundlePath = path.join(embedOutDir, 'compressor-widget.js');
const widgetCssPath = path.resolve(rootDir, 'src/widget/widget.css');

export async function buildWorkerCode() {
  const result = await build({
    root: rootDir,
    configFile: false,
    mode: 'production',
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

export function embedVirtualStubsPlugin() {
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

export async function buildEmbedBundle({ write = true, logLevel = 'info' } = {}) {
  process.env.NODE_ENV = 'production';
  const workerCode = await buildWorkerCode();
  const widgetCss = fs.readFileSync(widgetCssPath, 'utf8');

  const result = await build({
    root: rootDir,
    configFile: false,
    mode: 'production',
    logLevel,
    plugins: [embedVirtualStubsPlugin(), react()],
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
      __CLD1_WORKER_CODE__: JSON.stringify(workerCode),
      __CLD1_WIDGET_CSS__: JSON.stringify(widgetCss),
    },
    build: {
      write,
      outDir: embedOutDir,
      emptyOutDir: write,
      minify: true,
      sourcemap: false,
      lib: {
        entry: path.resolve(rootDir, 'src/embed/globalEntry.ts'),
        formats: ['iife'],
        name: 'CompressorWidget',
        fileName: () => 'compressor-widget.js',
      },
      rollupOptions: {
        treeshake: {
          moduleSideEffects: true,
        },
      },
    },
  });

  const outputs = Array.isArray(result) ? result : [result];
  let bundleCode = '';
  for (const output of outputs) {
    if ('output' in output) {
      const chunk = output.output.find((item) => item.type === 'chunk');
      if (chunk) {
        bundleCode = chunk.code;
        break;
      }
    }
  }

  if (!bundleCode) {
    throw new Error('Falha ao gerar o código do bundle embed.');
  }

  // Garante que nenhum segundo global (ex.: CompressorWidgetBundle) foi emitido.
  if (bundleCode.includes('CompressorWidgetBundle')) {
    throw new Error('Global secundário indesejado CompressorWidgetBundle detectado no bundle embed.');
  }

  if (write) {
    const files = fs.readdirSync(embedOutDir);
    if (files.length !== 1 || files[0] !== 'compressor-widget.js') {
      throw new Error(
        `Esperado bundle único compressor-widget.js em dist-embed/, encontrado: ${files.join(', ')}`
      );
    }
  }

  return { bundleCode, workerCode, widgetCss };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  buildEmbedBundle({ write: true, logLevel: 'info' })
    .then(({ bundleCode, workerCode }) => {
      const raw = Buffer.from(bundleCode, 'utf8');
      const gz = zlib.gzipSync(raw);
      console.log(
        `Embed bundle gerado: dist-embed/compressor-widget.js (${raw.byteLength} bytes / ${(raw.byteLength / 1024).toFixed(2)} KB | gzip: ${gz.byteLength} bytes / ${(gz.byteLength / 1024).toFixed(2)} KB)`
      );
      console.log(`Worker embutido via Blob URL: ${workerCode.length} chars`);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
