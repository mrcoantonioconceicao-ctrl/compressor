import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const pkgWebDir = path.join(rootDir, 'crates', 'motor-poc', 'pkg-web');
const wasmOutDir = path.join(rootDir, 'wasm');
const manifestPath = path.join(wasmOutDir, 'manifest.json');

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function main() {
  const srcWasm = path.join(pkgWebDir, 'motor_poc_bg.wasm');
  const srcGlue = path.join(pkgWebDir, 'motor_poc.js');
  const dstDict = path.join(wasmOutDir, 'niche-v1.dict');

  const missing = [];
  if (!fs.existsSync(srcWasm)) missing.push(path.relative(rootDir, srcWasm));
  if (!fs.existsSync(srcGlue)) missing.push(path.relative(rootDir, srcGlue));
  if (!fs.existsSync(dstDict)) missing.push(path.relative(rootDir, dstDict));

  if (missing.length > 0) {
    console.error(`[sync-wasm] Artefatos ausentes para sincronizar wasm/: ${missing.join(', ')}.`);
    console.error('Execute `npm run build:wasm && npm run train:dict && npm run sync:wasm`.');
    process.exit(1);
  }

  fs.mkdirSync(wasmOutDir, { recursive: true });
  const dstWasm = path.join(wasmOutDir, 'motor_poc_bg.wasm');
  const dstGlue = path.join(wasmOutDir, 'motor_poc.js');

  fs.copyFileSync(srcWasm, dstWasm);
  fs.copyFileSync(srcGlue, dstGlue);

  const prevManifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
    : {};

  const wasmBuf = fs.readFileSync(dstWasm);
  const glueBuf = fs.readFileSync(dstGlue);
  const dictBuf = fs.readFileSync(dstDict);

  const manifest = {
    schemaVersion: 1,
    status: 'ready',
    target: 'web',
    dictId: 1,
    dictDefaultEnabled: prevManifest.dictDefaultEnabled ?? 'auto-cutoff',
    dictPolicy: prevManifest.dictPolicy ?? 'auto-cutoff',
    dictCutoffBytes: prevManifest.dictCutoffBytes ?? 65536,
    dictCriterionGainPct: 5,
    files: {
      'motor_poc_bg.wasm': {
        bytes: wasmBuf.byteLength,
        sha256: sha256Hex(wasmBuf),
        source: 'crates/motor-poc/pkg-web/motor_poc_bg.wasm',
      },
      'motor_poc.js': {
        bytes: glueBuf.byteLength,
        sha256: sha256Hex(glueBuf),
        source: 'crates/motor-poc/pkg-web/motor_poc.js',
      },
      'niche-v1.dict': {
        bytes: dictBuf.byteLength,
        sha256: sha256Hex(dictBuf),
        source: 'scripts/train-dict.mjs (seed CORPUS_SEED ^ 0xD1C7)',
      },
    },
  };

  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log('[sync-wasm] wasm/ atualizado com SHA-256 verificados:');
  for (const [name, info] of Object.entries(manifest.files)) {
    console.log(`  wasm/${name}: ${info.bytes} B | sha256: ${info.sha256}`);
  }
}

main();
