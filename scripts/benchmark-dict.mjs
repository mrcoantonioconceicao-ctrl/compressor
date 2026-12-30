import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import {
  CORPUS_SEED,
  SMALL_EVAL_SEED,
  generateCorpora,
  generateSmallCorpora,
} from './benchmark-corpus.mjs';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const nodeWasmPkgDir = path.join(rootDir, 'crates', 'motor-poc', 'pkg');
const nodeWasmJsPath = path.join(nodeWasmPkgDir, 'motor_poc.js');
const nodeWasmPkgJsonPath = path.join(nodeWasmPkgDir, 'package.json');
const defaultDictPath = path.join(rootDir, 'wasm', 'niche-v1.dict');

const GAIN_CRITERION_PCT = 5;
const RUNS = 5;

function sha256Hex(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

function bytesEqual(a, b) {
  if (a.byteLength !== b.byteLength) return false;
  for (let i = 0; i < a.byteLength; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function measureSet(label, items, wasm, dictBytes, level) {
  const totalOrig = items.reduce((acc, it) => acc + it.byteLength, 0);
  // Aquecimento
  for (const it of items.slice(0, 3)) {
    const c = dictBytes
      ? wasm.comprimir_com_dicionario(it.bytes, level, dictBytes)
      : wasm.comprimir(it.bytes, level);
    const d = dictBytes
      ? wasm.descomprimir_com_dicionario(c, dictBytes)
      : wasm.descomprimir(c);
    if (!bytesEqual(it.bytes, d)) {
      throw new Error(`Divergência SHA/bytes no aquecimento (${label}, ${it.id}).`);
    }
  }

  let totalComp = 0;
  const encTimes = [];
  const decTimes = [];

  for (let run = 0; run < RUNS; run++) {
    let runCompBytes = 0;
    const t0 = performance.now();
    const compressedList = [];
    for (const it of items) {
      const c = dictBytes
        ? wasm.comprimir_com_dicionario(it.bytes, level, dictBytes)
        : wasm.comprimir(it.bytes, level);
      runCompBytes += c.byteLength;
      compressedList.push(c);
    }
    encTimes.push(performance.now() - t0);

    const t1 = performance.now();
    for (let i = 0; i < items.length; i++) {
      const d = dictBytes
        ? wasm.descomprimir_com_dicionario(compressedList[i], dictBytes)
        : wasm.descomprimir(compressedList[i]);
      if (run === 0) {
        if (!bytesEqual(items[i].bytes, d) || sha256Hex(d) !== items[i].sha256) {
          throw new Error(`Falha de round-trip SHA-256 em ${label}/${items[i].id} (zstd-${level}).`);
        }
      }
    }
    decTimes.push(performance.now() - t1);
    totalComp = runCompBytes;
  }

  return {
    totalOrig,
    totalComp,
    ratio: totalOrig / totalComp,
    encMedianMs: median(encTimes),
    decMedianMs: median(decTimes),
  };
}

function main() {
  const args = new Set(process.argv.slice(2));
  const requireArtifacts = args.has('--require-artifacts');

  if (!fs.existsSync(nodeWasmJsPath) || !fs.existsSync(defaultDictPath)) {
    const missing = [];
    if (!fs.existsSync(nodeWasmJsPath)) missing.push('crates/motor-poc/pkg/motor_poc.js');
    if (!fs.existsSync(defaultDictPath)) missing.push('wasm/niche-v1.dict');
    const msg =
      `[benchmark-dict] Artefatos ausentes para medição real: ${missing.join(', ')}.\n` +
      'Nenhum número foi simulado. Execute: npm run build:wasm && npm run train:dict && npm run benchmark:dict -- --require-artifacts';
    if (requireArtifacts) {
      console.error(msg);
      process.exit(1);
    }
    console.log(msg);
    return;
  }

  const pkgJson = JSON.parse(fs.readFileSync(nodeWasmPkgJsonPath, 'utf8'));
  if (pkgJson.type !== 'commonjs') {
    throw new Error(`crates/motor-poc/pkg/package.json deve ter "type": "commonjs" (encontrado: ${pkgJson.type}).`);
  }
  const wasm = require(nodeWasmJsPath);
  const dictBytes = new Uint8Array(fs.readFileSync(defaultDictPath));
  const dictSha = sha256Hex(dictBytes);

  const smallAll = generateSmallCorpora();
  const smallJson = smallAll.filter((it) => it.nicho === 'json-licitacoes');
  const smallLogs = smallAll.filter((it) => it.nicho === 'logs-ndjson');
  const largeCorpora = generateCorpora();

  console.log(`Seed benchmark: ${CORPUS_SEED} | Seed avaliação pequena: ${SMALL_EVAL_SEED}`);
  console.log(`Dicionário: wasm/niche-v1.dict (${dictBytes.byteLength} B | sha256: ${dictSha})`);
  console.log(`Metodologia: aquecimento + mediana de ${RUNS} execuções, round-trip SHA-256 verificado.\n`);

  const groups = [
    { nome: 'pequeno/json-licitacoes (20 arqs 1–10 KB)', items: smallJson },
    { nome: 'pequeno/logs-ndjson (20 arqs 1–10 KB)', items: smallLogs },
    { nome: 'pequeno/total (40 arqs 1–10 KB)', items: smallAll },
    ...largeCorpora.map((c) => ({ nome: `grande/${c.id}`, items: [c] })),
  ];

  const smallGains = [];

  for (const level of [3, 19]) {
    console.log(`=== zstd nível ${level} ===`);
    for (const g of groups) {
      const sem = measureSet(`${g.nome} sem dict`, g.items, wasm, null, level);
      const com = measureSet(`${g.nome} com dict`, g.items, wasm, dictBytes, level);
      const gainPct = ((com.ratio - sem.ratio) / sem.ratio) * 100;
      if (g.nome.startsWith('pequeno/total')) {
        smallGains.push({ level, gainPct });
      }
      console.log(
        `  ${g.nome.padEnd(44)} sem=${sem.totalComp}B (${sem.ratio.toFixed(2)}x, enc ${sem.encMedianMs.toFixed(2)}ms) | ` +
          `com=${com.totalComp}B (${com.ratio.toFixed(2)}x, enc ${com.encMedianMs.toFixed(2)}ms) | ` +
          `ganho=${gainPct >= 0 ? '+' : ''}${gainPct.toFixed(2)}%`
      );
    }
    console.log('');
  }

  const meetsAll = smallGains.every((g) => g.gainPct >= GAIN_CRITERION_PCT);
  console.log(`=== Veredito contra critério >= +${GAIN_CRITERION_PCT}% no corpus pequeno ===`);
  for (const g of smallGains) {
    console.log(
      `  zstd-${g.level}: ${g.gainPct >= 0 ? '+' : ''}${g.gainPct.toFixed(2)}% -> ${g.gainPct >= GAIN_CRITERION_PCT ? 'ATENDE' : 'NAO ATENDE'}`
    );
  }
  console.log(
    `  Decisão padrão: ${meetsAll ? 'ELEGÍVEL para padrão (atualize manifest.json manualmente após auditoria)' : 'OPCIONAL / desligado por padrão (dictId=0)'}`
  );
}

main();
