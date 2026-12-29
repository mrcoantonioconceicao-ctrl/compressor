import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { build } from 'vite';
import { buildWorkerCode } from './build-embed.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(__dirname, '..');
export const libOutDir = path.resolve(rootDir, 'dist-lib');
const widgetCssPath = path.resolve(rootDir, 'src/widget/widget.css');

const REACT_EXTERNALS = [
  'react',
  'react-dom',
  'react-dom/client',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
];

function libVirtualStubsPlugin() {
  return {
    name: 'lib-virtual-stubs',
    enforce: 'pre',
    resolveId(source) {
      if (source === './widget.css' || source.endsWith('/widget.css')) {
        return '\0virtual:clw-lib-css';
      }
      if (
        source === './defaultWorkerFactory' ||
        source.endsWith('/defaultWorkerFactory') ||
        source.endsWith('/defaultWorkerFactory.ts')
      ) {
        return '\0virtual:clw-lib-default-worker-factory';
      }
      return null;
    },
    load(id) {
      if (id === '\0virtual:clw-lib-css') {
        return 'export default "";';
      }
      if (id === '\0virtual:clw-lib-default-worker-factory') {
        const embedWorkerPath = path.resolve(rootDir, 'src/embed/embedWorker.ts');
        return `
import { createEmbedWorker } from ${JSON.stringify(embedWorkerPath)};
export function createDefaultWorker() {
  return createEmbedWorker();
}
`;
      }
      return null;
    },
  };
}

async function buildEntry({
  name,
  entry,
  targetDir,
  logLevel = 'warn',
  plugins = [],
  external = [],
  define = {},
}) {
  await build({
    root: rootDir,
    configFile: false,
    mode: 'production',
    logLevel,
    plugins,
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
      ...define,
    },
    build: {
      outDir: targetDir,
      emptyOutDir: false,
      minify: true,
      sourcemap: false,
      lib: {
        entry: path.resolve(rootDir, entry),
        formats: ['es', 'cjs'],
        fileName: (format) => (format === 'es' ? `${name}.js` : `${name}.cjs`),
      },
      rollupOptions: {
        external,
      },
    },
  });
}

function walkDeclarationFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkDeclarationFiles(fullPath));
    } else if (entry.name.endsWith('.d.ts')) {
      files.push(fullPath);
    }
  }
  return files;
}

function normalizeRelativeSpecifier(filePath, specifier) {
  if (!specifier.startsWith('.')) return specifier;
  if (/\.(js|mjs|cjs|ts|tsx|mts|cts|json)$/.test(specifier)) return specifier;

  const base = path.resolve(path.dirname(filePath), specifier);
  if (fs.existsSync(`${base}.d.ts`)) {
    return `${specifier}.js`;
  }
  if (fs.existsSync(path.join(base, 'index.d.ts'))) {
    return `${specifier}/index.js`;
  }
  return specifier;
}

function postProcessDeclarations(typesDir) {
  for (const filePath of walkDeclarationFiles(typesDir)) {
    const original = fs.readFileSync(filePath, 'utf8');
    const withoutCss = original.replace(/^import\s+['"][^'"]+\.css['"];\s*\r?\n/gm, '');
    const normalized = withoutCss.replace(
      /(from\s+['"])(\.[^'"]+)(['"])/g,
      (_, prefix, spec, suffix) => `${prefix}${normalizeRelativeSpecifier(filePath, spec)}${suffix}`
    );
    if (normalized !== original) {
      fs.writeFileSync(filePath, normalized, 'utf8');
    }
  }
}

function generateDeclarations(targetDir) {
  const typesDir = path.join(targetDir, 'types');
  const tscBin = path.resolve(rootDir, 'node_modules/typescript/bin/tsc');
  execFileSync(
    process.execPath,
    [tscBin, '-p', path.resolve(rootDir, 'tsconfig.lib.json'), '--outDir', typesDir],
    {
      cwd: rootDir,
      stdio: 'inherit',
    }
  );

  postProcessDeclarations(typesDir);

  const entries = [
    { name: 'index', target: './types/lib/index.js' },
    { name: 'react', target: './types/lib/react.js' },
    { name: 'embed', target: './types/lib/embed.js' },
  ];

  for (const { name, target } of entries) {
    const content = `export * from '${target}';\n`;
    fs.writeFileSync(path.join(targetDir, `${name}.d.ts`), content, 'utf8');
    fs.writeFileSync(path.join(targetDir, `${name}.d.cts`), content, 'utf8');
  }
}

function reportSize(targetDir, relPath) {
  const fullPath = path.join(targetDir, relPath);
  const raw = fs.readFileSync(fullPath);
  const gz = zlib.gzipSync(raw);
  console.log(
    `  ${relPath.padEnd(18)} ${String(raw.byteLength).padStart(7)} B (${(raw.byteLength / 1024).toFixed(2).padStart(6)} KB) | gzip: ${String(gz.byteLength).padStart(6)} B (${(gz.byteLength / 1024).toFixed(2).padStart(5)} KB)`
  );
}

export async function buildLib({
  targetDir = libOutDir,
  logLevel = 'warn',
  quiet = false,
} = {}) {
  process.env.NODE_ENV = 'production';
  fs.rmSync(targetDir, { recursive: true, force: true });
  fs.mkdirSync(targetDir, { recursive: true });

  const workerCode = await buildWorkerCode();
  const widgetCss = fs.readFileSync(widgetCssPath, 'utf8');

  // 1. Núcleo puro — zero React, zero DOM, zero CSS
  await buildEntry({
    name: 'index',
    entry: 'src/lib/index.ts',
    targetDir,
    logLevel,
  });

  // 2. Componente React — React external (peerDependency), sem import mágico de CSS
  await buildEntry({
    name: 'react',
    entry: 'src/lib/react.ts',
    targetDir,
    logLevel,
    plugins: [libVirtualStubsPlugin(), react()],
    external: REACT_EXTERNALS,
    define: {
      __CLD1_WORKER_CODE__: JSON.stringify(workerCode),
    },
  });

  // 3. Embed Shadow DOM — React external, CSS e Worker embutidos
  await buildEntry({
    name: 'embed',
    entry: 'src/lib/embed.ts',
    targetDir,
    logLevel,
    plugins: [libVirtualStubsPlugin(), react()],
    external: REACT_EXTERNALS,
    define: {
      __CLD1_WORKER_CODE__: JSON.stringify(workerCode),
      __CLD1_WIDGET_CSS__: JSON.stringify(widgetCss),
    },
  });

  // 4. CSS explícito para consumidores de compressor-lossless/react
  fs.copyFileSync(widgetCssPath, path.join(targetDir, 'styles.css'));

  // 5. Declarações TypeScript (.d.ts / .d.cts)
  generateDeclarations(targetDir);

  // Confirma que o núcleo puro não vazou React nem CSS
  const coreJs = fs.readFileSync(path.join(targetDir, 'index.js'), 'utf8');
  if (/\bfrom\s*["']react|createRoot|\.clw-root/.test(coreJs)) {
    throw new Error('Falha de isolamento: index.js contém referência a React ou CSS.');
  }

  if (!quiet) {
    console.log(`Biblioteca gerada em ${path.relative(rootDir, targetDir) || targetDir}/:`);
    for (const file of [
      'index.js',
      'index.cjs',
      'react.js',
      'react.cjs',
      'embed.js',
      'embed.cjs',
      'styles.css',
    ]) {
      reportSize(targetDir, file);
    }
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  buildLib().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
