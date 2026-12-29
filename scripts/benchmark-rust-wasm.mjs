import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';
import zlib from 'node:zlib';
import { CORPUS_SEED, generateCorpora, sha256Hex } from './benchmark-corpus.mjs';

const require = createRequire(import.meta.url);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const REQUIRE_WASM = process.argv.includes('--require-wasm');
const RUNS = 5;
const WARMUPS = 1;
const ZSTD_LEVELS = [1, 3, 19];

// SHA-256 exatos publicados em docs/benchmark.md (seed 20261228).
// Se qualquer corpus divergir, o script para imediatamente sem medir.
const PUBLISHED_CORPUS_SHA256 = {
  'json-licitacoes': '225cc439cdc3f1c048ba6a8de3a4a5a6c3e9e2c7ae4cc381294b8cbf0c921854',
  'logs-ndjson': '40d1c05b33d3443b6089b09c86c7927ef77177aaef979fd82e66749a2d01ae86',
  'texto-markdown': '60be8aca36f0520fa930e0bce494c6273a3e183dc7c37f0f4936051352a082f0',
};

const distLibEntry = path.join(rootDir, 'dist-lib', 'index.js');
if (!existsSync(distLibEntry)) {
  console.error('Erro: dist-lib/index.js nao encontrado. Execute "npm run build:lib" antes.');
  process.exit(1);
}
const { encodeLossless, decodeLossless } = await import(pathToFileURL(distLibEntry).href);

const wasmPkgJs = path.join(rootDir, 'crates', 'motor-poc', 'pkg', 'motor_poc.js');
const wasmFile = path.join(rootDir, 'crates', 'motor-poc', 'pkg', 'motor_poc_bg.wasm');
const wasmOptFile = path.join(rootDir, 'crates', 'motor-poc', 'pkg', 'motor_poc_bg.opt.wasm');

function tryVersion(cmd) {
  try {
    return execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8').trim();
  } catch {
    return 'nao instalado';
  }
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function fmtInt(n) {
  return n.toLocaleString('pt-BR');
}

function fmtRatio(orig, comp) {
  return `${(orig / comp).toFixed(2).replace('.', ',')}x`;
}

function fmtMs(ms) {
  return `${ms.toFixed(1).replace('.', ',')} ms`;
}

function fmtMbs(bytes, ms) {
  if (ms <= 0) return '—';
  const mbPerSec = bytes / (1024 * 1024) / (ms / 1000);
  return `${mbPerSec.toFixed(1).replace('.', ',')} MB/s`;
}

function measureCodec(corpus, name, compressFn, decompressFn) {
  let lastCompressed;
  for (let w = 0; w < WARMUPS; w++) {
    lastCompressed = compressFn(corpus.bytes);
    const out = decompressFn(lastCompressed);
    if (out.byteLength !== corpus.byteLength) {
      throw new Error(
        `Tamanho divergente no aquecimento: corpus=${corpus.id}, motor=${name}, esperado=${corpus.byteLength}, obtido=${out.byteLength}`
      );
    }
  }

  const compressTimes = [];
  const decompressTimes = [];

  for (let r = 0; r < RUNS; r++) {
    const t0 = performance.now();
    const compressed = compressFn(corpus.bytes);
    const t1 = performance.now();
    const restored = decompressFn(compressed);
    const t2 = performance.now();

    compressTimes.push(t1 - t0);
    decompressTimes.push(t2 - t1);

    const restoredHash = sha256Hex(restored);
    if (restored.byteLength !== corpus.byteLength || restoredHash !== corpus.sha256) {
      throw new Error(
        `Round-trip SHA-256 divergente! corpus=${corpus.id}, motor=${name}, esperado=${corpus.sha256}, obtido=${restoredHash}`
      );
    }
    lastCompressed = compressed;
  }

  const compMs = median(compressTimes);
  const decompMs = median(decompressTimes);
  return {
    corpus: corpus.id,
    motor: name,
    originalBytes: corpus.byteLength,
    compressedBytes: lastCompressed.byteLength,
    ratio: corpus.byteLength / lastCompressed.byteLength,
    compMs,
    compMbs: corpus.byteLength / (1024 * 1024) / (compMs / 1000),
    decompMs,
    decompMbs: corpus.byteLength / (1024 * 1024) / (decompMs / 1000),
    roundTripOk: true,
  };
}

// 1. Gerar e validar SHA-256 dos 3 corpora contra o publicado
const corpora = generateCorpora();
for (const c of corpora) {
  const expected = PUBLISHED_CORPUS_SHA256[c.id];
  if (!expected || c.sha256 !== expected) {
    console.error(
      `ERRO: SHA-256 do corpus "${c.id}" nao confere com o publicado!\n  esperado: ${expected}\n  obtido:   ${c.sha256}`
    );
    process.exit(1);
  }
}

// 2. Ambiente
const cpus = os.cpus();
console.log('# Fase 0 — PoC Rust + WASM (medicao comparativa)');
console.log('');
console.log(`- **Data:** ${new Date().toISOString()}`);
console.log(`- **Execucao WASM:** Node.js ${process.version} (fora do navegador)`);
console.log(`- **SO:** ${os.platform()} ${os.release()} ${os.arch()}`);
console.log(`- **CPU:** ${cpus[0]?.model?.trim() || 'desconhecido'} (${cpus.length} vCPUs)`);
console.log(`- **Rust (` + 'rustc' + `):** ${tryVersion('rustc -V')}`);
console.log(`- **Cargo:** ${tryVersion('cargo -V')}`);
console.log(`- **wasm-pack:** ${tryVersion('wasm-pack -V')}`);
console.log(`- **clang:** ${tryVersion('clang --version').split('\n')[0]}`);
console.log(`- **Seed fixa:** \`${CORPUS_SEED}\` (${RUNS} execucoes medidas + ${WARMUPS} aquecimento; mediana)`);
console.log('');

console.log('## Corpora (SHA-256 conferidos com docs/benchmark.md)');
console.log('');
for (const c of corpora) {
  console.log(`- **\`${c.id}\`**: \`${fmtInt(c.byteLength)} B\` · SHA-256: \`${c.sha256}\` (CONFERE)`);
}
console.log('');

// 3. Tentar carregar o modulo WASM compilado
let wasmMod = null;
if (existsSync(wasmPkgJs) && existsSync(wasmFile)) {
  const rawBytes = statSync(wasmFile).size;
  console.log(`- **Tamanho do \`.wasm\` (antes de wasm-opt):** \`${fmtInt(rawBytes)} B\` (${(rawBytes / 1024).toFixed(2).replace('.', ',')} KB)`);
  if (existsSync(wasmOptFile)) {
    const optBytes = statSync(wasmOptFile).size;
    console.log(`- **Tamanho do \`.wasm\` (apos wasm-opt):** \`${fmtInt(optBytes)} B\` (${(optBytes / 1024).toFixed(2).replace('.', ',')} KB)`);
  }
  console.log('');
  const wasmPkgJson = path.join(path.dirname(wasmPkgJs), 'package.json');
  if (!existsSync(wasmPkgJson)) {
    console.error(
      'Erro (F1-01): crates/motor-poc/pkg/package.json ausente. Execute "npm run build:wasm" para gerar o pacote CommonJS completo.'
    );
    process.exit(1);
  }
  const pkgData = JSON.parse(readFileSync(wasmPkgJson, 'utf8'));
  if (pkgData.type !== 'commonjs') {
    console.error(
      'Erro (F1-01): crates/motor-poc/pkg/package.json precisa de "type": "commonjs". Execute "npm run build:wasm".'
    );
    process.exit(1);
  }
  // F0-01: wasm-pack --target nodejs emite motor_poc.js em CommonJS num repo "type": "module".
  // Usar createRequire garante carregamento CJS sem depender de import() ESM.
  wasmMod = require(wasmPkgJs);
} else {
  console.log(
    '- **WASM:** NAO ENCONTRADO (`crates/motor-poc/pkg/motor_poc.js` ausente) — **nenhum numero Rust/WASM foi simulado**.'
  );
  console.log('');
  if (REQUIRE_WASM) {
    console.error('Erro (--require-wasm): compile primeiro com "wasm-pack build crates/motor-poc --target nodejs --release".');
    process.exit(1);
  }
}

// 4. Medicoes (referencias + WASM quando disponivel)
const allRows = [];

console.log('## Resultados');
console.log('');
console.log('| Corpus | Motor / nivel | Original (B) | Comprimido (B) | Razao | Comp. (ms) | Comp. (MB/s) | Descomp. (ms) | Descomp. (MB/s) | Round-trip |');
console.log('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |');

for (const corpus of corpora) {
  const rowsForCorpus = [];

  if (wasmMod) {
    for (const nivel of ZSTD_LEVELS) {
      rowsForCorpus.push(
        measureCodec(
          corpus,
          `Rust/WASM zstd-${nivel}`,
          (b) => wasmMod.comprimir(b, nivel),
          (c) => wasmMod.descomprimir(c)
        )
      );
    }
  }

  rowsForCorpus.push(
    measureCodec(
      corpus,
      'CLD1 v2 (dist-lib)',
      (b) => encodeLossless(b).bytes,
      (c) => decodeLossless(c).bytes
    )
  );

  rowsForCorpus.push(
    measureCodec(
      corpus,
      'gzip-6 (node:zlib)',
      (b) => zlib.gzipSync(b, { level: 6 }),
      (c) => zlib.gunzipSync(c)
    )
  );

  for (const r of rowsForCorpus) {
    allRows.push(r);
    console.log(
      `| \`${r.corpus}\` | ${r.motor} | ${fmtInt(r.originalBytes)} | ${fmtInt(r.compressedBytes)} | ${fmtRatio(r.originalBytes, r.compressedBytes)} | ${fmtMs(r.compMs)} | ${fmtMbs(r.originalBytes, r.compMs)} | ${fmtMs(r.decompMs)} | ${fmtMbs(r.originalBytes, r.decompMs)} | OK |`
    );
  }

  if (!wasmMod) {
    for (const nivel of ZSTD_LEVELS) {
      console.log(`| \`${corpus.id}\` | Rust/WASM zstd-${nivel} | ${fmtInt(corpus.byteLength)} | nao medido | — | — | — | — | — | PENDENTE |`);
    }
  }
}

// 5. Veredito automatico contra os 2 criterios de avanco
console.log('');
console.log('## Veredito contra os criterios de avanco');
console.log('');

if (!wasmMod) {
  console.log('- **Criterio 1 (Taxa >= gzip-6 nos 3 corpora):** PENDENTE (WASM nao compilado neste ambiente).');
  console.log('- **Criterio 2 (Velocidade >= 10x CLD1 v2 nos 3 corpora):** PENDENTE (WASM nao compilado neste ambiente).');
  process.exit(0);
}

const levelVerdicts = ZSTD_LEVELS.map((nivel) => {
  const ratioChecks = corpora.map((c) => {
    const w = allRows.find((r) => r.corpus === c.id && r.motor === `Rust/WASM zstd-${nivel}`);
    const g = allRows.find((r) => r.corpus === c.id && r.motor === 'gzip-6 (node:zlib)');
    return { corpus: c.id, ok: w.ratio >= g.ratio, wRatio: w.ratio, gRatio: g.ratio };
  });
  const speedChecks = corpora.map((c) => {
    const w = allRows.find((r) => r.corpus === c.id && r.motor === `Rust/WASM zstd-${nivel}`);
    const cld = allRows.find((r) => r.corpus === c.id && r.motor === 'CLD1 v2 (dist-lib)');
    const speedup = cld.compMs / w.compMs;
    return { corpus: c.id, ok: speedup >= 10, speedup };
  });
  const ratioOk = ratioChecks.every((x) => x.ok);
  const speedOk = speedChecks.every((x) => x.ok);
  return {
    nivel,
    ratioOk,
    speedOk,
    bothOk: ratioOk && speedOk,
    ratioChecks,
    speedChecks,
  };
});

console.log('### Veredito por nível (F0-02)');
console.log('');
console.log('| Nível | Taxa >= gzip-6 (3/3) | Velocidade >= 10x CLD1 v2 (3/3) | Ambos no mesmo nível? |');
console.log('| --- | :---: | :---: | :---: |');
for (const v of levelVerdicts) {
  console.log(
    `| \`zstd-${v.nivel}\` | ${v.ratioOk ? 'BATIDO' : 'NÃO BATIDO'} | ${v.speedOk ? 'BATIDO' : 'NÃO BATIDO'} | ${v.bothOk ? 'SIM' : 'NÃO'} |`
  );
}

console.log('');
console.log('### Detalhe — Critério 1 (Taxa >= gzip-6 nos 3 corpora)');
for (const v of levelVerdicts) {
  const summary = v.ratioChecks
    .map((x) => `${x.corpus}: ${x.wRatio.toFixed(2)}x vs ${x.gRatio.toFixed(2)}x (${x.ok ? 'OK' : 'FALHA'})`)
    .join(' | ');
  console.log(`- zstd-${v.nivel}: ${v.ratioOk ? 'BATIDO' : 'NÃO BATIDO'} — ${summary}`);
}

console.log('');
console.log('### Detalhe — Critério 2 (Compressão >= 10x mais rápida que CLD1 v2 nos 3 corpora)');
for (const v of levelVerdicts) {
  const summary = v.speedChecks
    .map((x) => `${x.corpus}: ${x.speedup.toFixed(1)}x (${x.ok ? 'OK' : 'FALHA'})`)
    .join(' | ');
  console.log(`- zstd-${v.nivel}: ${v.speedOk ? 'BATIDO' : 'NÃO BATIDO'} — ${summary}`);
}

const anySingleLevelBeatsBoth = levelVerdicts.some((v) => v.bothOk);
const ratioLevels = levelVerdicts.filter((v) => v.ratioOk).map((v) => `zstd-${v.nivel}`);
const speedLevels = levelVerdicts.filter((v) => v.speedOk).map((v) => `zstd-${v.nivel}`);

console.log('');
if (anySingleLevelBeatsBoth) {
  const winners = levelVerdicts.filter((v) => v.bothOk).map((v) => `zstd-${v.nivel}`);
  console.log(`**Veredito final:** CRITÉRIOS BATIDOS no(s) mesmo(s) nível(is): ${winners.join(', ')}.`);
} else {
  console.log(
    `**Veredito final (F0-02):** **NENHUM nível único bate os dois critérios ao mesmo tempo** (taxa: ${ratioLevels.length > 0 ? ratioLevels.join(', ') : 'nenhum'} | velocidade: ${speedLevels.length > 0 ? speedLevels.join(', ') : 'nenhum'}) — coerente com a arquitetura de **dois modos** (\`rapido\` nível 3 / \`forte\` nível 19).`
  );
}
