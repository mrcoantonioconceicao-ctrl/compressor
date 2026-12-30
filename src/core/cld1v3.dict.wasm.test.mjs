import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { describe, expect, test } from 'vitest';
import { generateSmallCorpora } from '../../scripts/benchmark-corpus.mjs';
import {
  CLD1_V3_DICIONARIO_NICHO_ID,
  CLD1_V3_NIVEIS,
  bytesEqual,
  comprimirV3,
  descomprimirV3,
  registrarDicionarioZstdV3,
  removerDicionarioZstdV3,
  sha256Hex,
  verificarV3,
} from './index.ts';

const require = createRequire(import.meta.url);
const wasmPkgJsPath = path.resolve(process.cwd(), 'crates/motor-poc/pkg/motor_poc.js');
const dictPath = path.resolve(process.cwd(), 'wasm/niche-v1.dict');

const HAS_REAL_DICT_ARTIFACTS = existsSync(wasmPkgJsPath) && existsSync(dictPath);

function readU32LE(bytes, offset) {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

// T-19 exige o binário WASM real e o dicionário treinado em wasm/niche-v1.dict.
// Sem os artefatos reais, é explicitamente PULADO (nunca simulado).
describe.skipIf(!HAS_REAL_DICT_ARTIFACTS)(
  'CLD1 v3 com dicionário real treinado (T-19)',
  () => {
    test(
      'T-19: round-trip v3 com dicionário nos dois modos (corpus pequeno), dictId no cabeçalho e SHA-256 verificado',
      async () => {
        const mod = require(wasmPkgJsPath);
        expect(typeof mod.comprimir_com_dicionario).toBe('function');
        expect(typeof mod.descomprimir_com_dicionario).toBe('function');

        const engine = {
          compress: (b, n) => mod.comprimir(b, n),
          decompress: (b) => mod.descomprimir(b),
          compressWithDict: (b, n, d) => mod.comprimir_com_dicionario(b, n, d),
          decompressWithDict: (b, d) => mod.descomprimir_com_dicionario(b, d),
        };

        const dictBytes = new Uint8Array(readFileSync(dictPath));
        const dictSha256 = await sha256Hex(dictBytes);
        removerDicionarioZstdV3();
        registrarDicionarioZstdV3({
          id: CLD1_V3_DICIONARIO_NICHO_ID,
          bytes: dictBytes,
          sha256: dictSha256,
          nome: 'niche-v1',
        });

        try {
          const smallItems = generateSmallCorpora().slice(0, 6);
          for (const item of smallItems) {
            for (const modo of ['rapido', 'forte']) {
              const enc = await comprimirV3(item.bytes, {
                modo,
                motor: engine,
                dictId: CLD1_V3_DICIONARIO_NICHO_ID,
              });
              expect(enc.versao).toBe(3);
              expect(enc.modo).toBe(modo);
              expect(enc.nivelZstd).toBe(CLD1_V3_NIVEIS[modo]);
              expect(enc.dictId).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
              expect(readU32LE(enc.bytes, 16)).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
              expect(enc.checksumVerificado).toBe(true);
              expect(enc.roundTripOk).toBe(true);
              expect(enc.sha256).toBe(item.sha256);

              const dec = await descomprimirV3(enc.bytes, { motor: engine });
              expect(dec.dictId).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
              expect(dec.checksumVerificado).toBe(true);
              expect(dec.sha256).toBe(item.sha256);
              expect(bytesEqual(dec.bytes, item.bytes)).toBe(true);

              const ver = await verificarV3(enc.bytes, { motor: engine });
              expect(ver.valido).toBe(true);
              expect(ver.dictId).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
              expect(ver.checksumVerificado).toBe(true);
              expect(ver.sha256).toBe(item.sha256);
            }
          }
        } finally {
          removerDicionarioZstdV3();
        }
      },
      30_000
    );
  }
);
