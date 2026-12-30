// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const distLibDir = path.join(rootDir, 'dist-lib');
const distEmbedPath = path.join(rootDir, 'dist-embed', 'compressor-widget.js');

const requireFromHere = createRequire(import.meta.url);

function walkFiles(dir) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      result.push(...walkFiles(full));
    } else {
      result.push(full);
    }
  }
  return result;
}

describe('Empacotamento dist-lib (compressor-lossless)', () => {
  it('expoe o nucleo puro via ESM e executa round-trip lossless com SHA-256 em Node', async () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');

    const core = await import('../../dist-lib/index.js');
    expect(typeof core.comprimir).toBe('function');
    expect(typeof core.descomprimir).toBe('function');
    expect(typeof core.verificar).toBe('function');
    expect(typeof core.sha256Hex).toBe('function');
    expect(core.CODEC_LIMITS).toBeDefined();
    expect(typeof core.CodecSecurityError).toBe('function');

    const payload = JSON.stringify(
      Array.from({ length: 40 }, (_, i) => ({
        id: i + 1,
        status: 'ativo',
        servico: 'compressor-lossless',
        valor: '1.00',
      })),
      null,
      2
    );

    const comp = await core.comprimir(payload, { compararGzip: true });
    expect(comp.roundTripOk).toBe(true);
    expect(comp.bytes.byteLength).toBeGreaterThan(0);
    expect(comp.tamanhoComprimido).toBe(comp.bytes.byteLength);
    expect(comp.tamanhoComprimido).toBeLessThan(comp.tamanhoOriginal);
    expect(comp.sha256Restaurado).toBe(comp.sha256);

    const desc = await core.descomprimir(comp.bytes);
    expect(desc.modo).toBe('json');
    expect(new TextDecoder('utf-8', { fatal: true }).decode(desc.bytes)).toBe(payload);
    expect(desc.sha256).toBe(comp.sha256);

    const verif = await core.verificar(comp.bytes);
    expect(verif.valido).toBe(true);
    expect(verif.estruturaValida).toBe(true);
    expect(verif.formato).toBe('CLD1');
    expect(verif.sha256).toBe(comp.sha256);
  });

  it('expoe o nucleo puro via CJS e executa round-trip lossless', async () => {
    const core = requireFromHere(path.join(distLibDir, 'index.cjs'));
    expect(typeof core.comprimir).toBe('function');
    expect(typeof core.descomprimir).toBe('function');
    expect(typeof core.verificar).toBe('function');

    const sample = 'alpha beta gamma alpha beta gamma alpha beta gamma\r\n';
    const comp = await core.comprimir(sample, { compararGzip: false });
    expect(comp.roundTripOk).toBe(true);

    const desc = await core.descomprimir(comp.bytes);
    expect(new TextDecoder('utf-8', { fatal: true }).decode(desc.bytes)).toBe(sample);
    expect(desc.sha256).toBe(comp.sha256);
  });

  it('nao quebra ao importar subpaths react e embed em Node sem window/document', async () => {
    expect(typeof window).toBe('undefined');
    expect(typeof document).toBe('undefined');

    const reactEsm = await import('../../dist-lib/react.js');
    expect(typeof reactEsm.CompressorWidget).toBe('function');
    expect(reactEsm.DEFAULT_LIMITE_BYTES).toBe(8 * 1024 * 1024);

    const reactCjs = requireFromHere(path.join(distLibDir, 'react.cjs'));
    expect(typeof reactCjs.CompressorWidget).toBe('function');
    expect(reactCjs.DEFAULT_LIMITE_BYTES).toBe(8 * 1024 * 1024);

    const embedEsm = await import('../../dist-lib/embed.js');
    expect(typeof embedEsm.mount).toBe('function');
    expect(typeof embedEsm.CompressorWidgetAPI.mount).toBe('function');

    const embedCjs = requireFromHere(path.join(distLibDir, 'embed.cjs'));
    expect(typeof embedCjs.mount).toBe('function');
    expect(typeof embedCjs.CompressorWidgetAPI.mount).toBe('function');
  });

  it('garante tree-shaking do nucleo, React externo e CSS explicito sem imports magicos', () => {
    const coreCode = fs.readFileSync(path.join(distLibDir, 'index.js'), 'utf8');
    expect(coreCode).not.toMatch(/from\s*["']react/);
    expect(coreCode).not.toContain('.clw-root');
    expect(coreCode).not.toContain('createRoot');

    const reactCode = fs.readFileSync(path.join(distLibDir, 'react.js'), 'utf8');
    expect(reactCode).toMatch(/from\s*["']react["']/);
    expect(reactCode).toMatch(/from\s*["']react\/jsx-runtime["']/);
    expect(reactCode).not.toMatch(/widget\.css/);
    expect(reactCode).not.toContain('CompressorWidgetBundle');

    const embedCode = fs.readFileSync(path.join(distLibDir, 'embed.js'), 'utf8');
    expect(embedCode).toMatch(/from\s*["']react-dom\/client["']/);
    expect(embedCode).not.toMatch(/widget\.css/);
    expect(embedCode).not.toContain('CompressorWidgetBundle');

    const stylesCss = fs.readFileSync(path.join(distLibDir, 'styles.css'), 'utf8');
    expect(stylesCss.length).toBeGreaterThan(100);
    expect(stylesCss).toContain('.clw-root');
  });

  it('gera declaracoes .d.ts/.d.cts limpas e validas em moduleResolution nodenext', () => {
    for (const entry of ['index', 'react', 'embed']) {
      expect(fs.existsSync(path.join(distLibDir, `${entry}.d.ts`))).toBe(true);
      expect(fs.existsSync(path.join(distLibDir, `${entry}.d.cts`))).toBe(true);
    }

    const dtsFiles = walkFiles(path.join(distLibDir, 'types')).filter((f) => f.endsWith('.d.ts'));
    expect(dtsFiles.length).toBeGreaterThan(0);

    for (const file of dtsFiles) {
      const content = fs.readFileSync(file, 'utf8');
      expect(content, `import .css em ${file}`).not.toMatch(/import\s+['"][^'"]+\.css['"]/);
      expect(content, `any em ${file}`).not.toMatch(/\bany\b/);
    }

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cld1-types-check-'));
    try {
      const checkFile = path.join(tmpDir, 'check.ts');
      const tsconfigFile = path.join(tmpDir, 'tsconfig.json');
      const rel = (name) => path.join(distLibDir, name).replace(/\\/g, '/');

      fs.writeFileSync(
        checkFile,
        [
          `import { comprimir, descomprimir, verificar, comprimirV3, descomprimirV3, verificarV3, registrarMotorZstdV3, CLD1_V3_OVERHEAD_BYTES, type ResultadoCompressao, type ModoV3, type ResultadoCompressaoV3, type ZstdEngine } from '${rel('index.js')}';`,
          `import { CompressorWidget, DEFAULT_LIMITE_BYTES, DEFAULT_MOTOR_WIDGET, type CompressorWidgetProps, type MotorCodecWidget } from '${rel('react.js')}';`,
          `import { mount, CompressorWidgetAPI, type MountOptions } from '${rel('embed.js')}';`,
          `export type _Check = [ResultadoCompressao, ResultadoCompressaoV3, ModoV3, ZstdEngine, CompressorWidgetProps, MotorCodecWidget, MountOptions];`,
          `export { comprimir, descomprimir, verificar, comprimirV3, descomprimirV3, verificarV3, registrarMotorZstdV3, CLD1_V3_OVERHEAD_BYTES, CompressorWidget, DEFAULT_LIMITE_BYTES, DEFAULT_MOTOR_WIDGET, mount, CompressorWidgetAPI };`,
        ].join('\n'),
        'utf8'
      );

      fs.writeFileSync(
        tsconfigFile,
        JSON.stringify({
          compilerOptions: {
            target: 'ES2022',
            module: 'NodeNext',
            moduleResolution: 'NodeNext',
            strict: true,
            noEmit: true,
            skipLibCheck: true,
            typeRoots: [path.join(rootDir, 'node_modules/@types')],
          },
          files: [checkFile],
        }),
        'utf8'
      );

      const tscBin = path.join(rootDir, 'node_modules/typescript/bin/tsc');
      execFileSync(process.execPath, [tscBin, '-p', tsconfigFile], {
        cwd: rootDir,
        stdio: 'pipe',
      });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('mantem exports map consistente no package.json e embed sem global secundario', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

    expect(pkg.dependencies?.react).toBeUndefined();
    expect(pkg.dependencies?.['react-dom']).toBeUndefined();
    expect(pkg.peerDependencies?.react).toBeDefined();
    expect(pkg.peerDependencies?.['react-dom']).toBeDefined();

    for (const [subpath, target] of Object.entries(pkg.exports)) {
      if (typeof target === 'string') {
        expect(fs.existsSync(path.join(rootDir, target)), subpath).toBe(true);
      } else {
        expect(fs.existsSync(path.join(rootDir, target.import.types)), `${subpath} import.types`).toBe(true);
        expect(fs.existsSync(path.join(rootDir, target.import.default)), `${subpath} import.default`).toBe(true);
        expect(fs.existsSync(path.join(rootDir, target.require.types)), `${subpath} require.types`).toBe(true);
        expect(fs.existsSync(path.join(rootDir, target.require.default)), `${subpath} require.default`).toBe(true);
      }
    }

    const embedBundle = fs.readFileSync(distEmbedPath, 'utf8');
    expect(embedBundle.length).toBeGreaterThan(1000);
    expect(embedBundle).not.toContain('CompressorWidgetBundle');
  });

  it('T-10: tarball npm contem apenas arquivos da allowlist (dist-lib, dist-embed, wasm, README.md, LICENSE, package.json)', () => {
    const raw = execFileSync('npm', ['pack', '--dry-run', '--json'], {
      cwd: rootDir,
      encoding: 'utf8',
    });
    const parsed = JSON.parse(raw);
    expect(Array.isArray(parsed) && parsed.length > 0).toBe(true);

    const files = parsed[0].files.map((entry) => entry.path.replace(/\\/g, '/'));
    expect(files.length).toBeGreaterThan(0);

    const exactAllowed = new Set(['README.md', 'LICENSE', 'package.json']);
    const isAllowed = (filePath) =>
      exactAllowed.has(filePath) ||
      filePath.startsWith('dist-lib/') ||
      filePath.startsWith('dist-embed/') ||
      filePath.startsWith('wasm/');

    const unexpected = files.filter((filePath) => !isAllowed(filePath));
    expect(unexpected, `arquivos fora da allowlist: ${unexpected.join(', ')}`).toEqual([]);

    // Garante explicitamente que itens sensíveis/fontes/testes não entraram
    for (const filePath of files) {
      expect(filePath).not.toMatch(/^(src|scripts)\//);
      expect(filePath).not.toMatch(/(^|\/)\.env/);
      expect(filePath).not.toBe('metadata.json');
      expect(filePath).not.toBe('ci.yml');
      expect(filePath).not.toMatch(/\.test\./);
    }

    // Confirma presença de todas as raízes obrigatórias da allowlist
    expect(files).toContain('README.md');
    expect(files).toContain('LICENSE');
    expect(files).toContain('package.json');
    expect(files.some((f) => f.startsWith('dist-lib/'))).toBe(true);
    expect(files.some((f) => f.startsWith('dist-embed/'))).toBe(true);
    expect(files).toContain('wasm/manifest.json');
    // Quando os binários reais estiverem compilados/treinados em wasm/, devem constar no tarball.
    for (const bin of ['motor_poc_bg.wasm', 'motor_poc.js', 'niche-v1.dict']) {
      if (fs.existsSync(path.join(rootDir, 'wasm', bin))) {
        expect(files).toContain(`wasm/${bin}`);
      }
    }
  });

  it('F1-04: expoe API CLD1 v3 via ESM e CJS em dist-lib sem fallback silencioso', async () => {
    const coreEsm = await import('../../dist-lib/index.js');
    expect(typeof coreEsm.comprimirV3).toBe('function');
    expect(typeof coreEsm.descomprimirV3).toBe('function');
    expect(typeof coreEsm.verificarV3).toBe('function');
    expect(typeof coreEsm.registrarMotorZstdV3).toBe('function');
    expect(coreEsm.CLD1_V3_OVERHEAD_BYTES).toBe(52);
    expect(coreEsm.CLD1_V3_NIVEIS).toEqual({ rapido: 3, forte: 19 });
    expect(coreEsm.CLD1_V3_MODO_PADRAO).toBe('rapido');

    const coreCjs = requireFromHere(path.join(distLibDir, 'index.cjs'));
    expect(typeof coreCjs.comprimirV3).toBe('function');
    expect(typeof coreCjs.descomprimirV3).toBe('function');
    expect(typeof coreCjs.verificarV3).toBe('function');
    expect(coreCjs.CLD1_V3_OVERHEAD_BYTES).toBe(52);

    // Sem motor WASM registrado, deve lançar WASM_UNAVAILABLE (zero fallback silencioso).
    coreEsm.registrarMotorZstdV3(null);
    await expect(coreEsm.comprimirV3('teste')).rejects.toMatchObject({
      code: 'WASM_UNAVAILABLE',
    });

    // Stub reversível APENAS para validar contrato do export empacotado (NÃO é zstd real).
    const stubEngine = {
      compress: (bytes, _nivel) => {
        const out = new Uint8Array(bytes.byteLength + 1);
        out[0] = 0xa5;
        out.set(bytes, 1);
        return out;
      },
      decompress: (payload) => payload.subarray(1).slice(),
    };
    const enc = await coreEsm.comprimirV3('{"ok":true}', { modo: 'forte', motor: stubEngine });
    expect(enc.versao).toBe(3);
    expect(enc.modo).toBe('forte');
    expect(enc.nivelZstd).toBe(19);
    expect(enc.checksumVerificado).toBe(true);
    const dec = await coreCjs.descomprimirV3(enc.bytes, { motor: stubEngine });
    expect(dec.texto).toBe('{"ok":true}');
    expect(dec.sha256).toBe(enc.sha256);

    const reactEsm = await import('../../dist-lib/react.js');
    expect(reactEsm.DEFAULT_MOTOR_WIDGET).toBe('v3-rapido');
    expect(typeof coreEsm.registrarDicionarioZstdV3).toBe('function');
    expect(coreEsm.CLD1_V3_DICIONARIO_NICHO_ID).toBe(1);
  });

  it('T-21: check:wasm falha nomeando o arquivo quando um único byte é adulterado (prova negativa)', async () => {
    const { createHash } = await import('node:crypto');
    const sha = (buf) => createHash('sha256').update(buf).digest('hex');
    const checkScript = path.join(rootDir, 'scripts', 'check-wasm.mjs');
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cld1-t21-wasm-'));

    try {
      const wasmSample = Buffer.from([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);
      const glueSample = Buffer.from('export default async function() {}\n', 'utf8');
      const dictSample = Buffer.from([0x37, 0xa4, 0x30, 0xec, 0x01, 0x02, 0x03, 0x04]);

      fs.writeFileSync(path.join(tmpDir, 'motor_poc_bg.wasm'), wasmSample);
      fs.writeFileSync(path.join(tmpDir, 'motor_poc.js'), glueSample);
      fs.writeFileSync(path.join(tmpDir, 'niche-v1.dict'), dictSample);
      fs.writeFileSync(
        path.join(tmpDir, 'manifest.json'),
        JSON.stringify(
          {
            schemaVersion: 1,
            status: 'ready',
            target: 'web',
            dictId: 1,
            files: {
              'motor_poc_bg.wasm': { bytes: wasmSample.byteLength, sha256: sha(wasmSample) },
              'motor_poc.js': { bytes: glueSample.byteLength, sha256: sha(glueSample) },
              'niche-v1.dict': { bytes: dictSample.byteLength, sha256: sha(dictSample) },
            },
          },
          null,
          2
        ),
        'utf8'
      );

      // 1. Íntegro → exit 0
      const okOut = execFileSync(
        process.execPath,
        [checkScript, '--dir', tmpDir, '--skip-source-compare'],
        { cwd: rootDir, encoding: 'utf8' }
      );
      expect(okOut).toContain('OK:');

      // 2. Adultera 1 byte em motor_poc_bg.wasm → exit != 0 e stderr nomeia motor_poc_bg.wasm
      const badWasm = Buffer.from(wasmSample);
      badWasm[badWasm.byteLength - 1] ^= 0x01;
      fs.writeFileSync(path.join(tmpDir, 'motor_poc_bg.wasm'), badWasm);

      let wasmErr = '';
      let wasmExit = 0;
      try {
        execFileSync(process.execPath, [checkScript, '--dir', tmpDir, '--skip-source-compare'], {
          cwd: rootDir,
          encoding: 'utf8',
          stdio: 'pipe',
        });
      } catch (err) {
        wasmExit = err.status ?? 1;
        wasmErr = String(err.stderr ?? '');
      }
      expect(wasmExit).not.toBe(0);
      expect(wasmErr).toContain('motor_poc_bg.wasm');

      // Restaura wasm e adultera 1 byte em niche-v1.dict → exit != 0 e stderr nomeia niche-v1.dict
      fs.writeFileSync(path.join(tmpDir, 'motor_poc_bg.wasm'), wasmSample);
      const badDict = Buffer.from(dictSample);
      badDict[0] ^= 0x01;
      fs.writeFileSync(path.join(tmpDir, 'niche-v1.dict'), badDict);

      let dictErr = '';
      let dictExit = 0;
      try {
        execFileSync(process.execPath, [checkScript, '--dir', tmpDir, '--skip-source-compare'], {
          cwd: rootDir,
          encoding: 'utf8',
          stdio: 'pipe',
        });
      } catch (err) {
        dictExit = err.status ?? 1;
        dictErr = String(err.stderr ?? '');
      }
      expect(dictExit).not.toBe(0);
      expect(dictErr).toContain('niche-v1.dict');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
