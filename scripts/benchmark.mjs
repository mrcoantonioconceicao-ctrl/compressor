import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { CORPUS_SEED, generateCorpora, sha256Hex } from './benchmark-corpus.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distLibEntry = path.join(rootDir, 'dist-lib', 'index.js');

if (!existsSync(distLibEntry)) {
  console.error(
    'Erro: dist-lib/index.js não encontrado. Execute "npm run build:lib" antes de rodar o benchmark.'
  );
  process.exit(1);
}

const { encodeLossless, decodeLossless } = await import(distLibEntry);

const RUNS = 5;
const WARMUPS = 1;
const HAS_ZSTD =
  typeof zlib.zstdCompressSync === 'function' && typeof zlib.zstdDecompressSync === 'function';

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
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

function measureCodec(corpus, codec) {
  // Aquecimento
  let lastCompressed;
  for (let w = 0; w < WARMUPS; w++) {
    lastCompressed = codec.compress(corpus.bytes);
    const warmedOut = codec.decompress(lastCompressed);
    if (warmedOut.byteLength !== corpus.byteLength) {
      throw new Error(
        `Falha de tamanho no aquecimento: corpus=${corpus.id}, codec=${codec.name}, esperado=${corpus.byteLength}, obtido=${warmedOut.byteLength}`
      );
    }
  }

  const compressTimes = [];
  const decompressTimes = [];

  for (let r = 0; r < RUNS; r++) {
    const t0 = performance.now();
    const compressed = codec.compress(corpus.bytes);
    const t1 = performance.now();
    const restored = codec.decompress(compressed);
    const t2 = performance.now();

    compressTimes.push(t1 - t0);
    decompressTimes.push(t2 - t1);

    const restoredHash = sha256Hex(restored);
    if (restored.byteLength !== corpus.byteLength || restoredHash !== corpus.sha256) {
      throw new Error(
        `Round-trip SHA-256 divergente! corpus=${corpus.id}, codec=${codec.name}, esperado=${corpus.sha256}, obtido=${restoredHash}`
      );
    }

    if (codec.verifyContainer) {
      codec.verifyContainer(compressed, corpus.id);
    }
    lastCompressed = compressed;
  }

  const compressedBytes = lastCompressed.byteLength;
  return {
    codec: codec.name,
    originalBytes: corpus.byteLength,
    compressedBytes,
    ratio: corpus.byteLength / compressedBytes,
    reductionPct: ((corpus.byteLength - compressedBytes) / corpus.byteLength) * 100,
    compressMsMedian: median(compressTimes),
    decompressMsMedian: median(decompressTimes),
    compressMsSamples: compressTimes.map((v) => Number(v.toFixed(3))),
    decompressMsSamples: decompressTimes.map((v) => Number(v.toFixed(3))),
    roundTripOk: true,
  };
}

const codecs = [
  {
    name: 'CLD1 v2',
    compress: (bytes) => encodeLossless(bytes).bytes,
    decompress: (compressed) => decodeLossless(compressed).bytes,
    verifyContainer: (compressed, corpusId) => {
      if (compressed[4] !== 2) {
        throw new Error(`CLD1 não emitiu versão 2 no corpus ${corpusId} (byte[4]=${compressed[4]})`);
      }
    },
  },
  {
    name: 'gzip-6 (node:zlib)',
    compress: (bytes) => zlib.gzipSync(bytes, { level: 6 }),
    decompress: (compressed) => zlib.gunzipSync(compressed),
  },
  {
    name: 'gzip-9 (node:zlib)',
    compress: (bytes) => zlib.gzipSync(bytes, { level: 9 }),
    decompress: (compressed) => zlib.gunzipSync(compressed),
  },
];

if (HAS_ZSTD) {
  codecs.push({
    name: 'zstd (node:zlib, padrão)',
    compress: (bytes) => zlib.zstdCompressSync(bytes),
    decompress: (compressed) => zlib.zstdDecompressSync(compressed),
  });
}

const cpus = os.cpus();
const environment = {
  node: process.version,
  platform: `${os.platform()} ${os.release()} ${os.arch()}`,
  cpu: cpus[0]?.model?.trim() || 'desconhecido',
  cores: cpus.length,
  codecSource: 'dist-lib/index.js (build do núcleo puro)',
  zstdStatus: HAS_ZSTD
    ? 'medido via node:zlib (zlib.zstdCompressSync / zstdDecompressSync, nível padrão)'
    : 'não medido (sem suporte nativo em node:zlib nesta versão do Node; nenhuma dependência instalada)',
  runsPerCodec: RUNS,
  warmupRuns: WARMUPS,
  seed: CORPUS_SEED,
  timestamp: new Date().toISOString(),
};

const corpora = generateCorpora();
const results = [];

console.log('# Benchmark Compressor Lossless (CLD1 v2)');
console.log('');
console.log(`- **Data:** ${environment.timestamp}`);
console.log(`- **Node:** ${environment.node}`);
console.log(`- **SO:** ${environment.platform}`);
console.log(`- **CPU:** ${environment.cpu} (${environment.cores} vCPUs)`);
console.log(`- **Fonte do codec:** ${environment.codecSource}`);
console.log(`- **Seed fixa:** \`${environment.seed}\` (${RUNS} execuções medidas + ${WARMUPS} aquecimento; tempos = mediana)`);
console.log(`- **zstd:** ${environment.zstdStatus}`);
console.log('');
console.log('## Corpora sintéticos determinísticos');
console.log('');

for (const corpus of corpora) {
  console.log(
    `- **\`${corpus.id}\`** (${corpus.nome}): \`${fmtInt(corpus.byteLength)} B\` (${corpus.registros} registros/seções) · SHA-256: \`${corpus.sha256}\``
  );
}

console.log('');
console.log('## Resultados');
console.log('');
console.log('| Corpus | Codec | Original (B) | Comprimido (B) | Razão | Redução | Compressão (ms) | Descompressão (ms) | Round-trip SHA-256 |');
console.log('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |');

for (const corpus of corpora) {
  const corpusResults = [];
  for (const codec of codecs) {
    const r = measureCodec(corpus, codec);
    corpusResults.push(r);
    console.log(
      `| \`${corpus.id}\` | ${r.codec} | ${fmtInt(r.originalBytes)} | ${fmtInt(r.compressedBytes)} | ${fmtRatio(r.originalBytes, r.compressedBytes)} | ${fmtReduction(r.originalBytes, r.compressedBytes)} | ${fmtMs(r.compressMsMedian)} | ${fmtMs(r.decompressMsMedian)} | OK |`
    );
  }
  results.push({
    id: corpus.id,
    nome: corpus.nome,
    registros: corpus.registros,
    originalBytes: corpus.byteLength,
    sha256: corpus.sha256,
    codecs: corpusResults,
  });
}

if (!HAS_ZSTD) {
  console.log('');
  console.log('> zstd: não medido (sem dependência e sem suporte nativo em `node:zlib` nesta versão do Node).');
}

const outDir = path.join(rootDir, 'benchmark');
const outFile = path.join(outDir, 'results.json');
mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, `${JSON.stringify({ environment, corpora: results }, null, 2)}\n`, 'utf8');

console.log('');
console.log(`JSON bruto gravado em: benchmark/results.json (ignorado pelo Git)`);
