import { afterEach, describe, expect, test } from 'vitest';
import {
  CLD1_V3_CODEC_ZSTD,
  CLD1_V3_DICIONARIO_NICHO_ID,
  CLD1_V3_DICT_CUTOFF_BYTES,
  CLD1_V3_DICT_DEFAULT_POLICY,
  CLD1_V3_DICT_ID_SEM_DICIONARIO,
  CLD1_V3_FOOTER_BYTES,
  CLD1_V3_HEADER_BYTES,
  CLD1_V3_MODO_FORTE,
  CLD1_V3_MODO_PADRAO,
  CLD1_V3_MODO_RAPIDO,
  CLD1_V3_NIVEIS,
  CLD1_V3_OVERHEAD_BYTES,
  CLD1_V3_VERSION,
  CODEC_LIMITS,
  CodecSecurityError,
  bytesEqual,
  comprimir,
  comprimirV3,
  decodeLossless,
  decodeV3Container,
  descomprimir,
  descomprimirV3,
  encodeLossless,
  encodeV3Container,
  isCljsonV3Format,
  listarDicionariosZstdV3,
  registrarDicionarioZstdV3,
  registrarMotorZstdV3,
  removerDicionarioZstdV3,
  resolverDictIdV3,
  sha256Hex,
  verificar,
  verificarV3,
  type ZstdEngine,
} from './index';

const encoder = new TextEncoder();

// Fixture CLD1 v1 autêntica (134 bytes, capturada antes da migração v2).
const AUTHENTIC_V1_FIXTURE_HEX =
  '434c44310101840209062c0a202020200a22737461747573223a20092276616c6f72223a2008226e6f6d65223a200722616c706861220722617469766f2206226964223a200622312e3030220e0a20207d2c0a20207b0a2020202025c95b0a20207b0a2020202006c0310003040001050002070806c032e10c0bc033e10c09c50a20207d0a5d';

const AUTHENTIC_V1_ORIGINAL_JSON = JSON.stringify(
  [
    { id: 1, nome: 'alpha', status: 'ativo', valor: '1.00' },
    { id: 2, nome: 'alpha', status: 'ativo', valor: '1.00' },
    { id: 3, nome: 'alpha', status: 'ativo', valor: '1.00' },
  ],
  null,
  2
);

// Stub reversível APENAS para testar o envelopamento binário do contêiner v3 sem simular zstd.
function createContainerStubEngine(): ZstdEngine {
  return {
    compress(bytes, _nivel) {
      const out = new Uint8Array(bytes.byteLength + 1);
      out[0] = 0xa5; // marcador trivial de envelope de teste
      out.set(bytes, 1);
      return out;
    },
    decompress(payload) {
      if (payload.byteLength === 0 || payload[0] !== 0xa5) {
        throw new Error('marcador de envelope de teste inválido');
      }
      return payload.subarray(1).slice();
    },
  };
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function expectSecurityError(fn: () => unknown, expectedCode?: string): void {
  let caught: unknown;
  try {
    fn();
  } catch (err) {
    caught = err;
  }
  expect(caught).toBeInstanceOf(CodecSecurityError);
  if (expectedCode) {
    expect((caught as CodecSecurityError).code).toBe(expectedCode);
  }
}

async function expectAsyncSecurityError(
  fn: () => Promise<unknown>,
  expectedCode?: string
): Promise<void> {
  let caught: unknown;
  try {
    await fn();
  } catch (err) {
    caught = err;
  }
  expect(caught).toBeInstanceOf(CodecSecurityError);
  if (expectedCode) {
    expect((caught as CodecSecurityError).code).toBe(expectedCode);
  }
}

describe('Contêiner CLD1 v3 (layout, limites e API de dois modos)', () => {
  afterEach(() => {
    registrarMotorZstdV3(null);
    removerDicionarioZstdV3();
  });

  test('overhead fixo é 52 B (20 B cabeçalho + 32 B rodapé SHA-256) e layout byte a byte confere', async () => {
    expect(CLD1_V3_HEADER_BYTES).toBe(20);
    expect(CLD1_V3_FOOTER_BYTES).toBe(32);
    expect(CLD1_V3_OVERHEAD_BYTES).toBe(52);
    expect(CLD1_V3_MODO_PADRAO).toBe('rapido');
    expect(CLD1_V3_NIVEIS).toEqual({ rapido: 3, forte: 19 });

    const seenLevels: number[] = [];
    const stub = createContainerStubEngine();
    const trackingEngine: ZstdEngine = {
      compress: (b, nivel) => {
        seenLevels.push(nivel);
        return stub.compress(b, nivel);
      },
      decompress: (p) => stub.decompress(p),
    };

    const sample = encoder.encode('{"chave":"valor"}');
    const encRapido = await comprimirV3(sample, { motor: trackingEngine });
    expect(encRapido.versao).toBe(3);
    expect(encRapido.codec).toBe('zstd');
    expect(encRapido.modo).toBe('rapido');
    expect(encRapido.nivelZstd).toBe(3);
    expect(encRapido.dictId).toBe(0);
    expect(encRapido.overheadBytes).toBe(52);
    expect(encRapido.checksumVerificado).toBe(true);
    expect(encRapido.roundTripOk).toBe(true);
    expect(isCljsonV3Format(encRapido.bytes)).toBe(true);
    expect(encRapido.bytes[4]).toBe(CLD1_V3_VERSION);
    expect(encRapido.bytes[5]).toBe(CLD1_V3_CODEC_ZSTD);
    expect(encRapido.bytes[6]).toBe(CLD1_V3_MODO_RAPIDO);
    expect(encRapido.bytes[7]).toBe(0x00);
    // Tamanho total = 20 header + (len + 1 stub byte) + 32 footer
    expect(encRapido.bytes.byteLength).toBe(CLD1_V3_OVERHEAD_BYTES + sample.byteLength + 1);

    const encForte = await comprimirV3(sample, { modo: 'forte', motor: trackingEngine });
    expect(encForte.modo).toBe('forte');
    expect(encForte.nivelZstd).toBe(19);
    expect(encForte.bytes[6]).toBe(CLD1_V3_MODO_FORTE);
    expect(seenLevels).toEqual([3, 19]);

    const ver = await verificarV3(encForte.bytes, { motor: trackingEngine });
    expect(ver.valido).toBe(true);
    expect(ver.estruturaValida).toBe(true);
    expect(ver.checksumVerificado).toBe(true);
    expect(ver.versao).toBe(3);
    expect(ver.codec).toBe('zstd');
    expect(ver.modo).toBe('forte');
    expect(ver.nivelZstd).toBe(19);
    expect(ver.dictId).toBe(0);
    expect(ver.sha256).toBe(encForte.sha256);
  });

  test('lança WASM_UNAVAILABLE tipado quando motor não está disponível (sem fallback silencioso)', async () => {
    registrarMotorZstdV3(null);
    await expectAsyncSecurityError(() => comprimirV3('teste'), 'WASM_UNAVAILABLE');

    const stub = createContainerStubEngine();
    const v3Bytes = encodeV3Container(encoder.encode('teste'), { motor: stub }).bytes;
    await expectAsyncSecurityError(() => descomprimirV3(v3Bytes), 'WASM_UNAVAILABLE');

    const ver = await verificarV3(v3Bytes);
    expect(ver.valido).toBe(false);
    expect(ver.checksumVerificado).toBe(false);
    expect(ver.codigoErro).toBe('WASM_UNAVAILABLE');
  });

  test('valida campos reservados, limites anti-bomba, tamanho e checksum no cabeçalho/rodapé v3', async () => {
    const stub = createContainerStubEngine();
    const payload = encoder.encode('dados de auditoria 12345');
    const v3 = encodeV3Container(payload, { modo: 'rapido', motor: stub }).bytes;

    // Codec inválido
    const badCodec = v3.slice();
    badCodec[5] = 0x99;
    expectSecurityError(() => decodeV3Container(badCodec, { motor: stub }), 'INVALID_CODEC');

    // Modo inválido
    const badMode = v3.slice();
    badMode[6] = 0x05;
    expectSecurityError(() => decodeV3Container(badMode, { motor: stub }), 'INVALID_MODE');

    // Flags reservadas != 0
    const badFlags = v3.slice();
    badFlags[7] = 0x01;
    expectSecurityError(() => decodeV3Container(badFlags, { motor: stub }), 'INVALID_FLAGS');

    // originalSize > 64 MiB (antes de chamar o decoder WASM!)
    const hugeOrig = v3.slice();
    const huge = CODEC_LIMITS.MAX_DECODED_BYTES + 1;
    hugeOrig[8] = huge & 0xff;
    hugeOrig[9] = (huge >>> 8) & 0xff;
    hugeOrig[10] = (huge >>> 16) & 0xff;
    hugeOrig[11] = (huge >>> 24) & 0xff;
    expectSecurityError(() => decodeV3Container(hugeOrig, { motor: stub }), 'OUTPUT_LIMIT_EXCEEDED');

    // dictId != 0 sem dicionário registrado → MISSING_DICTIONARY tipado
    const badDict = v3.slice();
    badDict[16] = 0x01;
    expectSecurityError(() => decodeV3Container(badDict, { motor: stub }), 'MISSING_DICTIONARY');

    // Flip no rodapé SHA-256
    const badFooter = v3.slice();
    badFooter[badFooter.byteLength - 1] ^= 0x01;
    expectSecurityError(() => decodeV3Container(badFooter, { motor: stub }), 'CHECKSUM_MISMATCH');

    // Flip dentro do payload (envelope continua válido no stub, mas SHA-256 rejeita!)
    const badPayload = v3.slice();
    badPayload[CLD1_V3_HEADER_BYTES + 2] ^= 0x01;
    expectSecurityError(() => decodeV3Container(badPayload, { motor: stub }), 'CHECKSUM_MISMATCH');

    // LENGTH_MISMATCH quando motor devolve tamanho diferente do declarado
    const wrongLenEngine: ZstdEngine = {
      compress: stub.compress,
      decompress: () => encoder.encode('curto'),
    };
    expectSecurityError(() => decodeV3Container(v3, { motor: wrongLenEngine }), 'LENGTH_MISMATCH');
  });

  test('T-15 (envelopamento TS — stub reversível, NAO é zstd real): 12.000 mutações de 1–4 bits, 0 saídas alteradas aceitas', () => {
    const stub = createContainerStubEngine();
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
    const v3 = encodeV3Container(sample, { modo: 'forte', motor: stub }).bytes;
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
        const decoded = decodeV3Container(mutated, { motor: stub });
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
      `[T-15 envelopamento TS stub] mutações=${mutations} rejeitadas=${rejected} idênticas=${identical} alteradas_aceitas=${alteredAccepted}`
    );
    expect(rejected + identical + alteredAccepted).toBe(mutations);
    expect(alteredAccepted).toBe(0);
  });

  test('T-16: compatibilidade v1 e v2 reais intactas; v3 rejeita versão adulterada, truncamento e trailing bytes', async () => {
    // 1. Fixture v1 real continua decodificando/verificando com checksumVerificado: false
    const v1Bytes = hexToBytes(AUTHENTIC_V1_FIXTURE_HEX);
    const v1Dec = await descomprimir(v1Bytes);
    expect(v1Dec.versao).toBe(1);
    expect(v1Dec.checksumVerificado).toBe(false);
    expect(v1Dec.texto).toBe(AUTHENTIC_V1_ORIGINAL_JSON);

    const v1Ver = await verificar(v1Bytes);
    expect(v1Ver.valido).toBe(true);
    expect(v1Ver.versao).toBe(1);
    expect(v1Ver.checksumVerificado).toBe(false);

    // 2. Fixture v2 real continua decodificando/verificando com checksumVerificado: true
    const v2Enc = await comprimir(AUTHENTIC_V1_ORIGINAL_JSON);
    expect(v2Enc.versao).toBe(2);
    expect(v2Enc.checksumVerificado).toBe(true);
    expect(decodeLossless(v2Enc.bytes).version).toBe(2);
    const v2Ver = await verificar(v2Enc.bytes);
    expect(v2Ver.valido).toBe(true);
    expect(v2Ver.versao).toBe(2);
    expect(v2Ver.checksumVerificado).toBe(true);
    expect(v2Ver.sha256).toBe(v1Ver.sha256);

    // 3. v3 com versão adulterada, truncamento e trailing bytes rejeitados com erro tipado
    const stub = createContainerStubEngine();
    const v3 = encodeV3Container(encoder.encode(AUTHENTIC_V1_ORIGINAL_JSON), {
      modo: 'rapido',
      motor: stub,
    }).bytes;

    const badVersion = v3.slice();
    badVersion[4] = 99;
    expectSecurityError(() => decodeV3Container(badVersion, { motor: stub }), 'UNSUPPORTED_VERSION');
    const verBad = await verificarV3(badVersion, { motor: stub });
    expect(verBad.valido).toBe(false);
    expect(verBad.codigoErro).toBe('UNSUPPORTED_VERSION');

    for (const cut of [1, 16, 32, 40, v3.byteLength]) {
      const truncated = v3.slice(0, v3.byteLength - cut);
      expectSecurityError(() => decodeV3Container(truncated, { motor: stub }), 'TRUNCATED_INPUT');
      const verTrunc = await verificarV3(truncated, { motor: stub });
      expect(verTrunc.valido).toBe(false);
      expect(verTrunc.codigoErro).toBe('TRUNCATED_INPUT');
    }

    const withTrailing = new Uint8Array(v3.byteLength + 3);
    withTrailing.set(v3, 0);
    withTrailing.set([0xde, 0xad, 0xbe], v3.byteLength);
    expectSecurityError(() => decodeV3Container(withTrailing, { motor: stub }), 'TRAILING_BYTES');
    const verTrail = await verificarV3(withTrailing, { motor: stub });
    expect(verTrail.valido).toBe(false);
    expect(verTrail.codigoErro).toBe('TRAILING_BYTES');

    // v2 decoder legado continua rejeitando explicitamente o byte de versão 3 com UNSUPPORTED_VERSION
    expectSecurityError(() => decodeLossless(v3), 'UNSUPPORTED_VERSION');
    // E encodeLossless continua emitindo v2 inalterado
    expect(encodeLossless(encoder.encode('ok')).bytes[4]).toBe(2);
  });

  test('T-20: dictId desconhecido/ausente é rejeitado com erro tipado e arquivo sem dicionário decodifica como antes', async () => {
    // Stub reversível APENAS para validar contrato de cabeçalho/registro (NÃO é zstd real).
    const baseStub = createContainerStubEngine();
    const dictStub: ZstdEngine = {
      compress: (b, n) => baseStub.compress(b, n),
      decompress: (p) => baseStub.decompress(p),
      compressWithDict: (b, _n, dict) => {
        const out = new Uint8Array(b.byteLength + 2);
        out[0] = 0xd1;
        out[1] = dict[0] ^ 0x5a;
        out.set(b, 2);
        return out;
      },
      decompressWithDict: (p, dict) => {
        if (p.byteLength < 2 || p[0] !== 0xd1 || p[1] !== (dict[0] ^ 0x5a)) {
          throw new Error('dicionário incorreto para payload');
        }
        return p.subarray(2).slice();
      },
    };

    const sample = encoder.encode('{"orgao":"MINISTERIO DA FAZENDA","status":"ativo"}');
    const fakeDictBytes = new Uint8Array([0x21, 0x42, 0x63, 0x84]);
    const fakeDictSha = await sha256Hex(fakeDictBytes);

    // 1. Codificar com dictId > 0 sem dicionário registrado falha com MISSING_DICTIONARY
    await expectAsyncSecurityError(
      () =>
        comprimirV3(sample, {
          modo: 'rapido',
          motor: dictStub,
          dictId: CLD1_V3_DICIONARIO_NICHO_ID,
        }),
      'MISSING_DICTIONARY'
    );

    // 2. Registrar dicionário com SHA-256 adulterado falha com DICTIONARY_HASH_MISMATCH
    expectSecurityError(
      () =>
        registrarDicionarioZstdV3({
          id: CLD1_V3_DICIONARIO_NICHO_ID,
          bytes: fakeDictBytes,
          sha256: '0'.repeat(64),
        }),
      'DICTIONARY_HASH_MISMATCH'
    );
    expect(listarDicionariosZstdV3()).toEqual([]);

    // 3. Registrar dicionário válido e codificar com dictId=1 grava dictId no cabeçalho (bytes 16..19)
    registrarDicionarioZstdV3({
      id: CLD1_V3_DICIONARIO_NICHO_ID,
      bytes: fakeDictBytes,
      sha256: fakeDictSha,
      nome: 'stub-teste',
    });
    expect(listarDicionariosZstdV3()).toEqual([CLD1_V3_DICIONARIO_NICHO_ID]);

    const encWithDict = await comprimirV3(sample, {
      modo: 'rapido',
      motor: dictStub,
      dictId: CLD1_V3_DICIONARIO_NICHO_ID,
    });
    expect(encWithDict.dictId).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
    expect(encWithDict.bytes[16]).toBe(1);
    expect(encWithDict.bytes[17]).toBe(0);
    expect(encWithDict.bytes[18]).toBe(0);
    expect(encWithDict.bytes[19]).toBe(0);

    // 4. Remover dicionário → descomprimirV3 e verificarV3 rejeitam com MISSING_DICTIONARY citando o dictId
    removerDicionarioZstdV3(CLD1_V3_DICIONARIO_NICHO_ID);
    await expectAsyncSecurityError(
      () => descomprimirV3(encWithDict.bytes, { motor: dictStub }),
      'MISSING_DICTIONARY'
    );
    const verMissing = await verificarV3(encWithDict.bytes, { motor: dictStub });
    expect(verMissing.valido).toBe(false);
    expect(verMissing.codigoErro).toBe('MISSING_DICTIONARY');
    expect(verMissing.dictId).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
    expect(verMissing.erro).toContain('dictId=1');

    // 5. dictId desconhecido (99) também falha com MISSING_DICTIONARY
    const unknownDict = encWithDict.bytes.slice();
    unknownDict[16] = 99;
    expectSecurityError(() => decodeV3Container(unknownDict, { motor: dictStub }), 'MISSING_DICTIONARY');

    // 6. Motor sem suporte a dicionário falha explicitamente com UNSUPPORTED_DICT_ID
    registrarDicionarioZstdV3({
      id: CLD1_V3_DICIONARIO_NICHO_ID,
      bytes: fakeDictBytes,
    });
    expectSecurityError(
      () => decodeV3Container(encWithDict.bytes, { motor: baseStub }),
      'UNSUPPORTED_DICT_ID'
    );

    // 7. Arquivo sem dicionário (dictId=0) continua decodificando exatamente como antes
    const encNoDict = await comprimirV3(sample, {
      modo: 'forte',
      motor: baseStub,
      dictId: CLD1_V3_DICT_ID_SEM_DICIONARIO,
    });
    expect(encNoDict.dictId).toBe(0);
    removerDicionarioZstdV3();
    const decNoDict = await descomprimirV3(encNoDict.bytes, { motor: baseStub });
    expect(decNoDict.dictId).toBe(0);
    expect(bytesEqual(decNoDict.bytes, sample)).toBe(true);
  });

  test('F3-03: padrão do dicionário respeita corte de 64 KiB e opção explícita vence nos dois sentidos', async () => {
    expect(CLD1_V3_DICT_CUTOFF_BYTES).toBe(64 * 1024);
    expect(CLD1_V3_DICT_DEFAULT_POLICY).toBe('auto-cutoff');

    // Helper puro cobre fronteira exata e precedência
    expect(resolverDictIdV3(0)).toBe(0);
    expect(resolverDictIdV3(1024)).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
    expect(resolverDictIdV3(CLD1_V3_DICT_CUTOFF_BYTES)).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
    expect(resolverDictIdV3(CLD1_V3_DICT_CUTOFF_BYTES + 1)).toBe(0);
    expect(resolverDictIdV3(1024, { usarDicionario: false })).toBe(0);
    expect(resolverDictIdV3(1024, { dictId: 0 })).toBe(0);
    expect(resolverDictIdV3(CLD1_V3_DICT_CUTOFF_BYTES + 1, { usarDicionario: true })).toBe(
      CLD1_V3_DICIONARIO_NICHO_ID
    );
    expect(resolverDictIdV3(CLD1_V3_DICT_CUTOFF_BYTES + 1, { dictId: 7 })).toBe(7);

    // Stub reversível para validar roteamento e bytes 16..19 do cabeçalho v3 (NÃO é zstd real).
    const baseStub = createContainerStubEngine();
    const calls: string[] = [];
    const dictStub: ZstdEngine = {
      compress: (b, n) => {
        calls.push('sem-dict');
        return baseStub.compress(b, n);
      },
      decompress: (p) => baseStub.decompress(p),
      compressWithDict: (b, _n, dict) => {
        calls.push('com-dict');
        const out = new Uint8Array(b.byteLength + 2);
        out[0] = 0xd2;
        out[1] = dict[0] ^ 0x33;
        out.set(b, 2);
        return out;
      },
      decompressWithDict: (p, dict) => {
        if (p.byteLength < 2 || p[0] !== 0xd2 || p[1] !== (dict[0] ^ 0x33)) {
          throw new Error('dicionário incorreto para payload');
        }
        return p.subarray(2).slice();
      },
    };

    const fakeDictBytes = new Uint8Array([0x11, 0x22, 0x33, 0x44]);
    registrarDicionarioZstdV3({
      id: CLD1_V3_DICIONARIO_NICHO_ID,
      bytes: fakeDictBytes,
      nome: 'stub-corte',
    });

    const small = new Uint8Array(4096).fill(0x41);
    const exactBoundary = new Uint8Array(CLD1_V3_DICT_CUTOFF_BYTES).fill(0x42);
    const large = new Uint8Array(CLD1_V3_DICT_CUTOFF_BYTES + 1).fill(0x43);

    // 1. Pequeno (4 KiB) e fronteira exata (64 KiB) → dicionário ligado por padrão (dictId=1)
    const encSmallDefault = await comprimirV3(small, { modo: 'rapido', motor: dictStub });
    expect(encSmallDefault.dictId).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
    expect(encSmallDefault.bytes[16]).toBe(1);

    const encBoundaryDefault = await comprimirV3(exactBoundary, { modo: 'rapido', motor: dictStub });
    expect(encBoundaryDefault.dictId).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
    expect(encBoundaryDefault.bytes[16]).toBe(1);

    // 2. Grande (64 KiB + 1 B) → dicionário desligado por padrão (dictId=0)
    const encLargeDefault = await comprimirV3(large, { modo: 'rapido', motor: dictStub });
    expect(encLargeDefault.dictId).toBe(0);
    expect(encLargeDefault.bytes[16]).toBe(0);

    // 3. Opção explícita vence nos dois sentidos
    const encSmallForcedOff = await comprimirV3(small, {
      modo: 'forte',
      motor: dictStub,
      usarDicionario: false,
    });
    expect(encSmallForcedOff.dictId).toBe(0);
    expect(encSmallForcedOff.bytes[16]).toBe(0);

    const encLargeForcedOn = await comprimirV3(large, {
      modo: 'forte',
      motor: dictStub,
      usarDicionario: true,
    });
    expect(encLargeForcedOn.dictId).toBe(CLD1_V3_DICIONARIO_NICHO_ID);
    expect(encLargeForcedOn.bytes[16]).toBe(1);

    // dictId explícito 0 também vence o corte em arquivo pequeno
    const encSmallExplicitZero = await comprimirV3(small, {
      modo: 'rapido',
      motor: dictStub,
      dictId: 0,
    });
    expect(encSmallExplicitZero.dictId).toBe(0);

    expect(calls).toEqual([
      'com-dict',
      'com-dict',
      'sem-dict',
      'sem-dict',
      'com-dict',
      'sem-dict',
    ]);

    // Round-trip de leitura identifica dictId direto do cabeçalho
    expect(bytesEqual((await descomprimirV3(encSmallDefault.bytes, { motor: dictStub })).bytes, small)).toBe(true);
    expect(bytesEqual((await descomprimirV3(encLargeDefault.bytes, { motor: dictStub })).bytes, large)).toBe(true);
    expect(bytesEqual((await descomprimirV3(encLargeForcedOn.bytes, { motor: dictStub })).bytes, large)).toBe(true);

    // Sem dicionário registrado, forçar usarDicionario: true falha explicitamente
    removerDicionarioZstdV3();
    await expectAsyncSecurityError(
      () => comprimirV3(large, { modo: 'rapido', motor: dictStub, usarDicionario: true }),
      'MISSING_DICTIONARY'
    );
  });
});
