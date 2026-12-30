import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import {
  CORPUS_SEED,
  SMALL_EVAL_SEED,
  generateCorpora,
  generateSmallCorpora,
  sha256Hex,
} from './benchmark-corpus.mjs';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distLibEntry = path.join(rootDir, 'dist-lib', 'index.js');
const nodeWasmPkgDir = path.join(rootDir, 'crates', 'motor-poc', 'pkg');
const nodeWasmJsPath = path.join(nodeWasmPkgDir, 'motor_poc.js');
const nodeWasmPkgJsonPath = path.join(nodeWasmPkgDir, 'package.json');
const defaultDictPath = path.join(rootDir, 'wasm', 'niche-v1.dict');

const args = new Set(process.argv.slice(2));
const REQUIRE_WASM = args.has('--require-wasm');

if (!existsSync(distLibEntry)) {
  console.error(
    'Erro: dist-lib/index.js não encontrado. Execute "npm run build:lib" antes de rodar o benchmark.'
  );
  process.exit(1);
}

const {
  CLD1_V3_DICIONARIO_NICHO_ID,
  CLD1_V3_DICT_CUTOFF_BYTES,
  decodeLossless,
  decodeV3Container,
  encodeLossless,
  encodeV3Container,
  registrarDicionarioZstdV3,
  removerDicionarioZstdV3,
} = await import(distLibEntry);

const RUNS = 5;
const WARMUPS = 1;
const HAS_ZSTD =
  typeof zlib.zstdCompressSync === 'function' && typeof zlib.zstdDecompressSync === 'function';

const HAS_NODE_WASM = existsSync(nodeWasmJsPath);
const HAS_DICT = existsSync(defaultDictPath);

let wasmEngine = null;
let dictBytes = null;
let dictSha256 = null;
let wasmStatus = 'pendente (crates/motor-poc/pkg/motor_poc.js ausente neste ambiente)';
let wasmLocation = 'não executado (artefatos Rust/WASM ausentes neste ambiente)';

if (HAS_NODE_WASM) {
  const pkgJson = JSON.parse(readFileSync(nodeWasmPkgJsonPath, 'utf8'));
  if (pkgJson.type !== 'commonjs') {
    console.error(
      `Erro: crates/motor-poc/pkg/package.json deve ter "type": "commonjs" (encontrado: ${pkgJson.type}).`
    );
    process.exit(1);
  }
  const mod = require(nodeWasmJsPath);
  wasmEngine = {
    compress: (bytes, nivel) => mod.comprimir(bytes, nivel),
    decompress: (bytes) => mod.descomprimir(bytes),
    ...(typeof mod.comprimir_com_dicionario === 'function'
      ? { compressWithDict: (bytes, nivel, dict) => mod.comprimir_com_dicionario(bytes, nivel, dict) }
      : {}),
    ...(typeof mod.descomprimir_com_dicionario === 'function'
      ? { decompressWithDict: (bytes, dict) => mod.descomprimir_com_dicionario(bytes, dict) }
      : {}),
  };
  wasmStatus = 'medido via crates/motor-poc/pkg/motor_poc.js (Rust/WASM real)';
  wasmLocation = `Node.js ${process.version} (target nodejs, crates/motor-poc/pkg/motor_poc_bg.wasm)`;
}

if (HAS_DICT) {
  dictBytes = new Uint8Array(readFileSync(defaultDictPath));
  dictSha256 = sha256Hex(dictBytes);
  if (typeof registrarDicionarioZstdV3 === 'function') {
    registrarDicionarioZstdV3({
      id: CLD1_V3_DICIONARIO_NICHO_ID,
      bytes: dictBytes,
      sha256: dictSha256,
      nome: 'niche-v1',
    });
  }
}

if (REQUIRE_WASM && (!wasmEngine || !dictBytes || !wasmEngine.compressWithDict || !wasmEngine.decompressWithDict)) {
  const missing = [];
  if (!wasmEngine) missing.push('crates/motor-poc/pkg/motor_poc.js');
  if (!dictBytes) missing.push('wasm/niche-v1.dict');
  if (wasmEngine && (!wasmEngine.compressWithDict || !wasmEngine.decompressWithDict)) {
    missing.push('exports comprimir_com_dicionario/descomprimir_com_dicionario');
  }
  console.error(
    `Erro (--require-wasm): artefatos reais ausentes para benchmark v2 completo: ${missing.join(', ')}.\n` +
      'Execute: npm run build:wasm && npm run train:dict && npm run sync:wasm && node scripts/benchmark.mjs --require-wasm'
  );
  process.exit(1);
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function mbPerSec(bytes, ms) {
  if (ms <= 0) return 0;
  return bytes / (ms * 1000); // decimal MB/s = (bytes / 1e6) / (ms / 1e3)
}

function fmtInt(n) {
  return n.toLocaleString('pt-BR');
}

function fmtRatio(orig, comp) {
  if (orig === 0 || comp === 0) return '—';
  return `${(orig / comp).toFixed(2).replace('.', ',')}x`;
}

function fmtReduction(orig, comp) {
  if (orig === 0) return '—';
  const pct = ((orig - comp) / orig) * 100;
  return `${pct.toFixed(1).replace('.', ',')}%`;
}

function fmtMs(ms) {
  return `${ms.toFixed(1).replace('.', ',')} ms`;
}

function fmtMbps(mbps) {
  return `${mbps.toFixed(1).replace('.', ',')} MB/s`;
}

function measureCodecOnGroup(group, codec) {
  const items = group.items;
  const totalOriginalBytes = items.reduce((acc, it) => acc + it.byteLength, 0);

  // Aquecimento
  for (let w = 0; w < WARMUPS; w++) {
    for (const it of items) {
      const compressed = codec.compress(it.bytes);
      const restored = codec.decompress(compressed);
      if (restored.byteLength !== it.byteLength) {
        throw new Error(
          `Falha de tamanho no aquecimento: corpus=${group.id}, item=${it.id ?? group.id}, codec=${codec.name}, esperado=${it.byteLength}, obtido=${restored.byteLength}`
        );
      }
    }
  }

  const compressTimes = [];
  const decompressTimes = [];
  let lastTotalCompressedBytes = 0;

  for (let r = 0; r < RUNS; r++) {
    const compressedList = [];
    const t0 = performance.now();
    let runCompressedBytes = 0;
    for (const it of items) {
      const compressed = codec.compress(it.bytes);
      runCompressedBytes += compressed.byteLength;
      compressedList.push(compressed);
    }
    const t1 = performance.now();

    const restoredList = [];
    for (let i = 0; i < items.length; i++) {
      restoredList.push(codec.decompress(compressedList[i]));
    }
    const t2 = performance.now();

    compressTimes.push(t1 - t0);
    decompressTimes.push(t2 - t1);

    for (let i = 0; i < items.length; i++) {
      const restored = restoredList[i];
      const restoredHash = sha256Hex(restored);
      if (restored.byteLength !== items[i].byteLength || restoredHash !== items[i].sha256) {
        throw new Error(
          `Round-trip SHA-256 divergente! corpus=${group.id}, item=${items[i].id ?? group.id}, codec=${codec.name}, esperado=${items[i].sha256}, obtido=${restoredHash}`
        );
      }
      if (codec.verifyContainer) {
        codec.verifyContainer(compressedList[i], `${group.id}/${items[i].id ?? group.id}`);
      }
    }
    lastTotalCompressedBytes = runCompressedBytes;
  }

  const compressMsMedian = median(compressTimes);
  const decompressMsMedian = median(decompressTimes);

  return {
    codec: codec.name,
    status: 'measured',
    originalBytes: totalOriginalBytes,
    compressedBytes: lastTotalCompressedBytes,
    ratio: totalOriginalBytes / lastTotalCompressedBytes,
    reductionPct: ((totalOriginalBytes - lastTotalCompressedBytes) / totalOriginalBytes) * 100,
    compressMsMedian,
    decompressMsMedian,
    compressMBps: mbPerSec(totalOriginalBytes, compressMsMedian),
    decompressMBps: mbPerSec(totalOriginalBytes, decompressMsMedian),
    compressMsSamples: compressTimes.map((v) => Number(v.toFixed(3))),
    decompressMsSamples: decompressTimes.map((v) => Number(v.toFixed(3))),
    roundTripOk: true,
  };
}

const codecs = [
  {
    name: 'CLD1 v2',
    available: true,
    compress: (bytes) => encodeLossless(bytes).bytes,
    decompress: (compressed) => decodeLossless(compressed).bytes,
    verifyContainer: (compressed, label) => {
      if (compressed[4] !== 2) {
        throw new Error(`CLD1 não emitiu versão 2 em ${label} (byte[4]=${compressed[4]})`);
      }
    },
  },
  {
    name: 'v3 rápido (zstd-3, WASM)',
    available: Boolean(wasmEngine),
    pendingReason: 'crates/motor-poc/pkg/motor_poc.js ausente',
    compress: (bytes) =>
      encodeV3Container(bytes, { modo: 'rapido', motor: wasmEngine, dictId: 0 }).bytes,
    decompress: (compressed) => decodeV3Container(compressed, { motor: wasmEngine }).bytes,
    verifyContainer: (compressed, label) => {
      if (compressed[4] !== 3 || compressed[6] !== 1) {
        throw new Error(`v3 rápido não emitiu v3/modo=1 em ${label}`);
      }
    },
  },
  {
    name: 'v3 forte (zstd-19, WASM)',
    available: Boolean(wasmEngine),
    pendingReason: 'crates/motor-poc/pkg/motor_poc.js ausente',
    compress: (bytes) =>
      encodeV3Container(bytes, { modo: 'forte', motor: wasmEngine, dictId: 0 }).bytes,
    decompress: (compressed) => decodeV3Container(compressed, { motor: wasmEngine }).bytes,
    verifyContainer: (compressed, label) => {
      if (compressed[4] !== 3 || compressed[6] !== 2) {
        throw new Error(`v3 forte não emitiu v3/modo=2 em ${label}`);
      }
    },
  },
  {
    name: 'v3 rápido+dict (zstd-3, WASM)',
    available: Boolean(wasmEngine && dictBytes && wasmEngine.compressWithDict && wasmEngine.decompressWithDict),
    pendingReason: 'motor WASM com dicionário e/ou wasm/niche-v1.dict ausentes',
    compress: (bytes) =>
      encodeV3Container(bytes, {
        modo: 'rapido',
        motor: wasmEngine,
        dictId: CLD1_V3_DICIONARIO_NICHO_ID,
        dicionario: dictBytes,
      }).bytes,
    decompress: (compressed) =>
      decodeV3Container(compressed, { motor: wasmEngine, dicionario: dictBytes }).bytes,
    verifyContainer: (compressed, label) => {
      if (compressed[4] !== 3 || compressed[6] !== 1 || compressed[16] !== 1) {
        throw new Error(`v3 rápido+dict não emitiu v3/modo=1/dictId=1 em ${label}`);
      }
    },
  },
  {
    name: 'v3 forte+dict (zstd-19, WASM)',
    available: Boolean(wasmEngine && dictBytes && wasmEngine.compressWithDict && wasmEngine.decompressWithDict),
    pendingReason: 'motor WASM com dicionário e/ou wasm/niche-v1.dict ausentes',
    compress: (bytes) =>
      encodeV3Container(bytes, {
        modo: 'forte',
        motor: wasmEngine,
        dictId: CLD1_V3_DICIONARIO_NICHO_ID,
        dicionario: dictBytes,
      }).bytes,
    decompress: (compressed) =>
      decodeV3Container(compressed, { motor: wasmEngine, dicionario: dictBytes }).bytes,
    verifyContainer: (compressed, label) => {
      if (compressed[4] !== 3 || compressed[6] !== 2 || compressed[16] !== 1) {
        throw new Error(`v3 forte+dict não emitiu v3/modo=2/dictId=1 em ${label}`);
      }
    },
  },
  {
    name: 'gzip-6 (node:zlib)',
    available: true,
    compress: (bytes) => zlib.gzipSync(bytes, { level: 6 }),
    decompress: (compressed) => zlib.gunzipSync(compressed),
  },
  {
    name: 'gzip-9 (node:zlib)',
    available: true,
    compress: (bytes) => zlib.gzipSync(bytes, { level: 9 }),
    decompress: (compressed) => zlib.gunzipSync(compressed),
  },
  {
    name: 'zstd (node:zlib, padrão)',
    available: HAS_ZSTD,
    pendingReason: 'node:zlib sem suporte nativo a zstd nesta versão do Node',
    compress: (bytes) => zlib.zstdCompressSync(bytes),
    decompress: (compressed) => zlib.zstdDecompressSync(compressed),
  },
];

const largeCorpora = generateCorpora();
const smallItems = generateSmallCorpora();
const smallTotalBytes = smallItems.reduce((acc, it) => acc + it.byteLength, 0);
const smallManifestHash = sha256Hex(
  Buffer.from(smallItems.map((it) => `${it.id}:${it.byteLength}:${it.sha256}`).join('\n'), 'utf8')
);

const groups = [
  ...largeCorpora.map((c) => ({
    id: c.id,
    nome: c.nome,
    registros: c.registros,
    originalBytes: c.byteLength,
    sha256: c.sha256,
    items: [c],
    tipo: 'grande',
  })),
  {
    id: 'pequeno-40-arqs',
    nome: 'Corpus pequeno (20 JSON PNCP + 20 NDJSON, 1–10 KB)',
    registros: smallItems.length,
    originalBytes: smallTotalBytes,
    sha256: smallManifestHash,
    items: smallItems,
    tipo: 'pequeno',
  },
];

const cpus = os.cpus();
const environment = {
  benchmarkVersion: 2,
  node: process.version,
  platform: `${os.platform()} ${os.release()} ${os.arch()}`,
  cpu: cpus[0]?.model?.trim() || 'desconhecido',
  cores: cpus.length,
  codecSource: 'dist-lib/index.js (build do núcleo puro)',
  wasmStatus,
  wasmLocation,
  dictStatus: dictBytes
    ? `wasm/niche-v1.dict (${dictBytes.byteLength} B | sha256: ${dictSha256})`
    : 'pendente (wasm/niche-v1.dict ausente neste ambiente)',
  dictCutoffBytes: CLD1_V3_DICT_CUTOFF_BYTES ?? 65536,
  zstdNativeStatus: HAS_ZSTD
    ? 'medido via node:zlib (zlib.zstdCompressSync / zstdDecompressSync, nível padrão)'
    : 'não medido (sem suporte nativo em node:zlib nesta versão do Node; nenhuma dependência instalada)',
  throughputFormula: 'MB/s decimal = (bytes / 1e6) / (mediana_ms / 1e3)',
  runsPerCodec: RUNS,
  warmupRuns: WARMUPS,
  seed: CORPUS_SEED,
  smallEvalSeed: SMALL_EVAL_SEED,
  timestamp: new Date().toISOString(),
};

const results = [];

try {
  console.log('# Benchmark público v2 — Compressor Lossless');
  console.log('');
  console.log(`- **Data:** ${environment.timestamp}`);
  console.log(`- **Node:** ${environment.node}`);
  console.log(`- **SO:** ${environment.platform}`);
  console.log(`- **CPU:** ${environment.cpu} (${environment.cores} vCPUs)`);
  console.log(`- **Fonte do codec:** ${environment.codecSource}`);
  console.log(`- **Onde o WASM rodou:** ${environment.wasmLocation}`);
  console.log(`- **Dicionário de nicho:** ${environment.dictStatus}`);
  console.log(`- **Corte padrão do dicionário:** ≤ ${fmtInt(environment.dictCutoffBytes)} B (64 KiB)`);
  console.log(`- **Seed fixa (grandes):** \`${environment.seed}\` · **Seed pequena (disjunta):** \`${environment.smallEvalSeed}\``);
  console.log(`- **Metodologia:** ${WARMUPS} aquecimento + ${RUNS} execuções medidas (mediana), MB/s decimal = (bytes / 10^6) / s, round-trip SHA-256 verificado`);
  console.log(`- **zstd nativo:** ${environment.zstdNativeStatus}`);
  console.log('');
  console.log('## Corpora sintéticos determinísticos');
  console.log('');

  for (const g of groups) {
    const hashLabel = g.tipo === 'pequeno' ? 'SHA-256 manifesto' : 'SHA-256';
    console.log(
      `- **\`${g.id}\`** (${g.nome}): \`${fmtInt(g.originalBytes)} B\` (${g.registros} ${g.tipo === 'pequeno' ? 'arquivos' : 'registros/seções'}) · ${hashLabel}: \`${g.sha256}\``
    );
  }

  console.log('');
  console.log('## Resultados (tabela integral)');
  console.log('');
  console.log('| Corpus | Motor | Original (B) | Comprimido (B) | Razão | Redução | Enc (ms) | Enc (MB/s) | Dec (ms) | Dec (MB/s) | Round-trip |');
  console.log('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |');

  for (const g of groups) {
    const groupResults = [];
    for (const codec of codecs) {
      if (!codec.available) {
        groupResults.push({
          codec: codec.name,
          status: 'pending',
          reason: codec.pendingReason,
          originalBytes: g.originalBytes,
        });
        console.log(
          `| \`${g.id}\` | ${codec.name} | ${fmtInt(g.originalBytes)} | PENDENTE | — | — | — | — | — | — | — |`
        );
        continue;
      }
      const r = measureCodecOnGroup(g, codec);
      groupResults.push(r);
      console.log(
        `| \`${g.id}\` | ${r.codec} | ${fmtInt(r.originalBytes)} | ${fmtInt(r.compressedBytes)} | ${fmtRatio(r.originalBytes, r.compressedBytes)} | ${fmtReduction(r.originalBytes, r.compressedBytes)} | ${fmtMs(r.compressMsMedian)} | ${fmtMbps(r.compressMBps)} | ${fmtMs(r.decompressMsMedian)} | ${fmtMbps(r.decompressMBps)} | OK |`
      );
    }
    results.push({
      id: g.id,
      nome: g.nome,
      tipo: g.tipo,
      registros: g.registros,
      originalBytes: g.originalBytes,
      sha256: g.sha256,
      codecs: groupResults,
    });
  }

  if (!wasmEngine || !dictBytes) {
    console.log('');
    console.log('> **Pendência declarada (sem simulação):** linhas `v3 … (WASM)` e `+dict` estão marcadas como `PENDENTE` porque os binários reais não existem neste ambiente.');
    console.log('> Para medir a tabela completa com WASM real e dicionário: `npm run build:wasm && npm run train:dict && npm run sync:wasm && node scripts/benchmark.mjs --require-wasm`');
  }

  const outDir = path.join(rootDir, 'benchmark');
  const outFile = path.join(outDir, 'results.json');
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outFile, `${JSON.stringify({ environment, corpora: results }, null, 2)}\n`, 'utf8');

  console.log('');
  console.log('JSON bruto gravado em: benchmark/results.json (ignorado pelo Git)');
} finally {
  if (typeof removerDicionarioZstdV3 === 'function') {
    removerDicionarioZstdV3();
  }
}
