import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const crateDir = path.join(rootDir, 'crates', 'motor-poc');
const pkgNodeDir = path.join(crateDir, 'pkg');
const pkgWebDir = path.join(crateDir, 'pkg-web');

const args = new Set(process.argv.slice(2));
const optional = args.has('--optional');
const nodeOnly = args.has('--node-only');

function hasCommand(cmd) {
  const res = spawnSync(cmd, ['--version'], { stdio: 'ignore' });
  return res.status === 0;
}

function ensureCommonJsPackageJson(dir) {
  const pkgPath = path.join(dir, 'package.json');
  let data = {
    name: 'motor-poc',
    version: '0.1.0',
    private: true,
    main: 'motor_poc.js',
    types: 'motor_poc.d.ts',
    sideEffects: ['./snippets/*'],
    files: ['motor_poc_bg.wasm', 'motor_poc.js', 'motor_poc.d.ts'],
  };

  if (fs.existsSync(pkgPath)) {
    try {
      data = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    } catch {
      // Reescreve JSON mínimo íntegro abaixo
    }
  }

  if (data.type !== 'commonjs') {
    data.type = 'commonjs';
    data.private = true;
    fs.writeFileSync(pkgPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    console.log(`[build-wasm] Garantido "type": "commonjs" em ${path.relative(rootDir, pkgPath)}.`);
  }
}

function main() {
  const required = ['rustc', 'cargo', 'wasm-pack', 'clang', 'llvm-ar'];
  const missing = required.filter((cmd) => !hasCommand(cmd));

  if (missing.length > 0) {
    const msg =
      `[build-wasm] Ferramentas ausentes neste ambiente: ${missing.join(', ')}.\n` +
      'Instale Rust + target wasm32-unknown-unknown + wasm-pack + clang/llvm para compilar crates/motor-poc.';
    if (optional) {
      console.log(`${msg} (--optional: pulando sem falhar.)`);
      return;
    }
    console.error(msg);
    process.exit(1);
  }

  const env = {
    ...process.env,
    CC_wasm32_unknown_unknown: process.env.CC_wasm32_unknown_unknown || 'clang',
    AR_wasm32_unknown_unknown: process.env.AR_wasm32_unknown_unknown || 'llvm-ar',
  };

  // 1. Build Node.js (usado por scripts/benchmark-rust-wasm.mjs e T-14/T-15)
  console.log('[build-wasm] Compilando target nodejs (release, wasm-opt=false)...');
  execFileSync(
    'wasm-pack',
    ['build', crateDir, '--target', 'nodejs', '--release', '--out-dir', 'pkg'],
    { cwd: rootDir, env, stdio: 'inherit' }
  );
  // F1-01: garante explicitamente pkg/package.json com "type": "commonjs"
  ensureCommonJsPackageJson(pkgNodeDir);

  const nodeWasmPath = path.join(pkgNodeDir, 'motor_poc_bg.wasm');
  if (!fs.existsSync(nodeWasmPath)) {
    throw new Error(`Artefato esperado ausente após build nodejs: ${nodeWasmPath}`);
  }
  const nodeWasmSize = fs.statSync(nodeWasmPath).size;
  console.log(`[build-wasm] pkg/motor_poc_bg.wasm: ${nodeWasmSize.toLocaleString('pt-BR')} B`);

  // 2. Build navegador/Worker (no-modules — compatível com Blob URL Worker via importScripts)
  if (!nodeOnly) {
    console.log('[build-wasm] Compilando target no-modules (release, wasm-opt=false)...');
    execFileSync(
      'wasm-pack',
      ['build', crateDir, '--target', 'no-modules', '--release', '--out-dir', 'pkg-web'],
      { cwd: rootDir, env, stdio: 'inherit' }
    );
    const webWasmPath = path.join(pkgWebDir, 'motor_poc_bg.wasm');
    const webJsPath = path.join(pkgWebDir, 'motor_poc.js');
    if (!fs.existsSync(webWasmPath) || !fs.existsSync(webJsPath)) {
      throw new Error('Artefatos esperados ausentes após build no-modules (pkg-web/).');
    }
    const webWasmSize = fs.statSync(webWasmPath).size;
    console.log(`[build-wasm] pkg-web/motor_poc_bg.wasm: ${webWasmSize.toLocaleString('pt-BR')} B`);
  }
}

main();
