import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function parseArgs(argv) {
  const opts = {
    dir: path.join(rootDir, 'wasm'),
    sourceDir: path.join(rootDir, 'crates', 'motor-poc', 'pkg-web'),
    allowPending: false,
    skipSourceCompare: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--allow-pending') {
      opts.allowPending = true;
    } else if (arg === '--skip-source-compare') {
      opts.skipSourceCompare = true;
    } else if (arg === '--dir' && argv[i + 1]) {
      opts.dir = path.resolve(argv[++i]);
    } else if (arg === '--source-dir' && argv[i + 1]) {
      opts.sourceDir = path.resolve(argv[++i]);
    }
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const manifestPath = path.join(opts.dir, 'manifest.json');

  if (!fs.existsSync(manifestPath)) {
    console.error(`ERRO: manifesto não encontrado em ${manifestPath}.`);
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

  if (manifest.status === 'pending-build') {
    const msg =
      'wasm/manifest.json está em status "pending-build" (artefatos reais .wasm / .js / .dict ainda não compilados neste ambiente). ' +
      'Execute `npm run build:wasm && npm run train:dict && npm run sync:wasm`.';
    if (opts.allowPending) {
      console.log(`AVISO (--allow-pending): ${msg}`);
      return;
    }
    console.error(`ERRO: ${msg}`);
    process.exit(1);
  }

  const files = manifest.files ?? {};
  const names = Object.keys(files);
  if (names.length === 0) {
    console.error('ERRO: wasm/manifest.json não lista nenhum artefato em "files".');
    process.exit(1);
  }

  const errors = [];

  for (const name of names) {
    const meta = files[name];
    const filePath = path.join(opts.dir, name);
    if (!fs.existsSync(filePath)) {
      errors.push(`ausente: ${name}`);
      continue;
    }
    const buf = fs.readFileSync(filePath);
    const actualHash = sha256Hex(buf);
    if (typeof meta.bytes === 'number' && buf.byteLength !== meta.bytes) {
      errors.push(
        `tamanho divergente em ${name}: em disco=${buf.byteLength} B, manifesto=${meta.bytes} B`
      );
    }
    if (meta.sha256 && actualHash !== meta.sha256) {
      errors.push(
        `SHA-256 divergente em ${name}: em disco=${actualHash}, manifesto=${meta.sha256}`
      );
    }

    if (!opts.skipSourceCompare && (name === 'motor_poc_bg.wasm' || name === 'motor_poc.js')) {
      const sourcePath = path.join(opts.sourceDir, name);
      if (fs.existsSync(sourcePath)) {
        const srcHash = sha256Hex(fs.readFileSync(sourcePath));
        if (srcHash !== actualHash) {
          errors.push(
            `defasado da fonte em ${name}: wasm/${name}=${actualHash}, pkg-web/${name}=${srcHash}`
          );
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error('ERRO: artefatos binários em wasm/ dessincronizados ou adulterados:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    console.error('Execute `npm run build:wasm && npm run train:dict && npm run sync:wasm`.');
    process.exit(1);
  }

  console.log(`OK: wasm/ sincronizado (${names.length} artefatos verificados por SHA-256).`);
}

main();
