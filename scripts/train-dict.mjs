import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DICT_TRAIN_SEED, generateDictTrainingSamples } from './benchmark-corpus.mjs';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const nodeWasmPkgDir = path.join(rootDir, 'crates', 'motor-poc', 'pkg');
const nodeWasmJsPath = path.join(nodeWasmPkgDir, 'motor_poc.js');
const nodeWasmPkgJsonPath = path.join(nodeWasmPkgDir, 'package.json');
const defaultOutPath = path.join(rootDir, 'wasm', 'niche-v1.dict');

export const NICHE_DICT_ID = 1;
export const DEFAULT_DICT_MAX_BYTES = 32 * 1024; // 32 KiB
export const DEFAULT_SAMPLES_PER_NICHE = 120;

function parseArgs(argv) {
  const opts = {
    optional: false,
    maxSize: DEFAULT_DICT_MAX_BYTES,
    samplesPerNiche: DEFAULT_SAMPLES_PER_NICHE,
    outPath: defaultOutPath,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--optional') {
      opts.optional = true;
    } else if (arg === '--max-size' && argv[i + 1]) {
      opts.maxSize = Number(argv[++i]);
    } else if (arg === '--samples-per-niche' && argv[i + 1]) {
      opts.samplesPerNiche = Number(argv[++i]);
    } else if (arg === '--out' && argv[i + 1]) {
      opts.outPath = path.resolve(rootDir, argv[++i]);
    }
  }
  return opts;
}

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function loadWasmNodeModule() {
  if (!fs.existsSync(nodeWasmJsPath)) {
    return null;
  }
  if (!fs.existsSync(nodeWasmPkgJsonPath)) {
    throw new Error(
      'crates/motor-poc/pkg/package.json ausente (F1-01). Recompile com `npm run build:wasm`.'
    );
  }
  const pkgJson = JSON.parse(fs.readFileSync(nodeWasmPkgJsonPath, 'utf8'));
  if (pkgJson.type !== 'commonjs') {
    throw new Error(
      `crates/motor-poc/pkg/package.json deve ter "type": "commonjs" (encontrado: ${String(pkgJson.type)}).`
    );
  }
  return require(nodeWasmJsPath);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!Number.isInteger(opts.maxSize) || opts.maxSize <= 0 || opts.maxSize > 1024 * 1024) {
    console.error(`[train-dict] --max-size inválido: ${opts.maxSize}`);
    process.exit(1);
  }

  const wasm = loadWasmNodeModule();
  if (!wasm || typeof wasm.treinar_dicionario !== 'function') {
    const reason = !wasm
      ? 'crates/motor-poc/pkg/motor_poc.js ausente'
      : 'export treinar_dicionario ausente (recompile com `npm run build:wasm`)';
    const msg =
      `[train-dict] Impossível treinar dicionário zstd real neste ambiente: ${reason}.\n` +
      'Execute `npm run build:wasm && npm run train:dict` em um ambiente com Rust + target wasm32-unknown-unknown + wasm-pack + clang/llvm.';
    if (opts.optional) {
      console.log(`${msg} (--optional: pulando sem falhar.)`);
      return;
    }
    console.error(msg);
    process.exit(1);
  }

  const samples = generateDictTrainingSamples(opts.samplesPerNiche);
  const totalBytes = samples.reduce((acc, s) => acc + s.byteLength, 0);
  const continuous = new Uint8Array(totalBytes);
  const sizes = new Uint32Array(samples.length);
  let offset = 0;
  for (let i = 0; i < samples.length; i++) {
    continuous.set(samples[i], offset);
    sizes[i] = samples[i].byteLength;
    offset += samples[i].byteLength;
  }

  const dictBytes = wasm.treinar_dicionario(continuous, sizes, opts.maxSize);
  const outBuf = Buffer.from(dictBytes);
  fs.mkdirSync(path.dirname(opts.outPath), { recursive: true });
  fs.writeFileSync(opts.outPath, outBuf);

  const hash = sha256Hex(outBuf);
  console.log('[train-dict] Dicionário zstd de nicho treinado com sucesso.');
  console.log(`  id: ${NICHE_DICT_ID}`);
  console.log(`  seed_treino: ${DICT_TRAIN_SEED} (CORPUS_SEED ^ 0xD1C7, disjunto da avaliação)`);
  console.log(`  amostras: ${samples.length} (${totalBytes.toLocaleString('pt-BR')} B totais)`);
  console.log(`  arquivo: ${path.relative(rootDir, opts.outPath)}`);
  console.log(`  tamanho: ${outBuf.byteLength} B (${(outBuf.byteLength / 1024).toFixed(2)} KB)`);
  console.log(`  sha256: ${hash}`);
  console.log(
    `  comando_retreino: node scripts/train-dict.mjs --max-size ${opts.maxSize} --samples-per-niche ${opts.samplesPerNiche}`
  );
}

main();
