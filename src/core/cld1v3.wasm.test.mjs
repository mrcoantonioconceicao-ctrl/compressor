import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { generateCorpora } from '../../scripts/benchmark-corpus.mjs';
import {
  CLD1_V3_NIVEIS,
  CodecSecurityError,
  bytesEqual,
  comprimirV3,
  decodeV3Container,
  descomprimirV3,
  encodeV3Container,
  sha256Hex,
  verificarV3,
} from './index.ts';

const require = createRequire(import.meta.url);
const encoder = new TextEncoder();

// Carrega o motor Rust/WASM real compilado (se existir localmente / no CI).
const wasmPkgJsPath = path.resolve(process.cwd(), 'crates/motor-poc/pkg/motor_poc.js');
const HAS_REAL_WASM = existsSync(wasmPkgJsPath);
const realWasmEngine = HAS_REAL_WASM
  ? (() => {
      const mod = require(wasmPkgJsPath);
      return {
        compress: (bytes, nivel) => mod.comprimir(bytes, nivel),
        decompress: (bytes) => mod.descomprimir(bytes),
      };
    })()
  : null;

function createMulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// T-14 e T-15 reais exigem o binário WASM compilado em crates/motor-poc/pkg/motor_poc.js.
// Sem o .wasm, são explicitamente PULADOS (nunca simulados).
describe.skipIf(!HAS_REAL_WASM)('CLD1 v3 com motor Rust/WASM real (T-14 e T-15)', () => {
  // Timeout explícito de 30s (F1-02): zstd nível 19 sobre os 3 corpora leva ~6s localmente
  // e excede o timeout padrão de 5s do Vitest sob carga no CI.
  test(
    'T-14: round-trip v3 nos modos rapido (3) e forte (19) sobre os 3 corpora (seed 20261228)',
    async () => {
      const corpora = generateCorpora();
      expect(realWasmEngine).not.toBeNull();

      for (const corpus of corpora) {
        for (const modo of ['rapido', 'forte']) {
          const res = await comprimirV3(corpus.bytes, { modo, motor: realWasmEngine });
          expect(res.versao).toBe(3);
          expect(res.codec).toBe('zstd');
          expect(res.modo).toBe(modo);
          expect(res.nivelZstd).toBe(CLD1_V3_NIVEIS[modo]);
          expect(res.checksumVerificado).toBe(true);
          expect(res.roundTripOk).toBe(true);
          expect(res.sha256).toBe(corpus.sha256);

          const dec = await descomprimirV3(res.bytes, { motor: realWasmEngine });
          expect(dec.versao).toBe(3);
          expect(dec.modo).toBe(modo);
          expect(dec.checksumVerificado).toBe(true);
          expect(dec.sha256).toBe(corpus.sha256);
          expect(await sha256Hex(dec.bytes)).toBe(corpus.sha256);
          expect(bytesEqual(dec.bytes, corpus.bytes)).toBe(true);

          const ver = await verificarV3(res.bytes, { motor: realWasmEngine });
          expect(ver.valido).toBe(true);
          expect(ver.versao).toBe(3);
          expect(ver.codec).toBe('zstd');
          expect(ver.modo).toBe(modo);
          expect(ver.checksumVerificado).toBe(true);
        }
      }
    },
    30_000
  );

  // Timeout explícito de 30s (F1-02): 12.000 mutações + chamadas WASM podem ultrapassar 5s no CI.
  test(
    'T-15: mutation fuzz no v3 com motor Rust/WASM real (>=10.000 mutações de 1–4 bits, 0 alteradas aceitas)',
    () => {
    expect(realWasmEngine).not.toBeNull();
    const sample = encoder.encode(
      JSON.stringify(
        Array.from({ length: 18 }, (_, i) => ({
          id: i + 1,
          status: 'ativo',
          msg: 'ação 🚀',
          valor: '1.00',
        })),
        null,
        2
      )
    );
    const v3 = encodeV3Container(sample, { modo: 'rapido', motor: realWasmEngine }).bytes;
    const rng = createMulberry32(2026122915);
    const mutations = 12_000;
    let rejected = 0;
    let identical = 0;
    let alteredAccepted = 0;

    for (let m = 0; m < mutations; m++) {
      const mutated = v3.slice();
      const flips = randInt(rng, 1, 4);
      for (let f = 0; f < flips; f++) {
        const byteIdx = randInt(rng, 0, mutated.length - 1);
        const bitIdx = randInt(rng, 0, 7);
        mutated[byteIdx] ^= 1 << bitIdx;
      }

      try {
        const decoded = decodeV3Container(mutated, { motor: realWasmEngine });
        if (bytesEqual(decoded.bytes, sample)) {
          identical++;
        } else {
          alteredAccepted++;
        }
      } catch (err) {
        expect(err).toBeInstanceOf(CodecSecurityError);
        rejected++;
      }
    }

    console.info(
      `[T-15 v3 WASM real fuzz] mutações=${mutations} rejeitadas=${rejected} idênticas=${identical} alteradas_aceitas=${alteredAccepted}`
    );
      expect(rejected + identical + alteredAccepted).toBe(mutations);
      expect(alteredAccepted).toBe(0);
    },
    30_000
  );
});
