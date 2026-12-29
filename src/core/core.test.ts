import { describe, expect, test } from 'vitest';
import {
  CLD1_CHECKSUM_BYTES,
  CODEC_LIMITS,
  CodecSecurityError,
  bytesEqual,
  compressGzip,
  comprimir,
  decodeLossless,
  decompressGzip,
  descomprimir,
  encodeLossless,
  measureUtf8Bytes,
  readAllStreamBytes,
  sha256BytesSync,
  sha256Hex,
  supportsGzipStream,
  verificar,
} from './index';
import { sanitizeFilename } from '../utils/format';

const encoder = new TextEncoder();

function encodeVarintBytes(value: number): number[] {
  const out: number[] = [];
  let v = value >>> 0;
  while (v >= 0x80) {
    out.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  out.push(v);
  return out;
}

function buildCld1(parts: number[]): Uint8Array {
  return new Uint8Array([0x43, 0x4c, 0x44, 0x31, 0x01, ...parts]);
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

describe('Núcleo puro (src/core): API pública comprimir / descomprimir / verificar', () => {
  test('executa sem depender de window/document/DOM', () => {
    expect(typeof (globalThis as { window?: unknown }).window).toBe('undefined');
    expect(typeof (globalThis as { document?: unknown }).document).toBe('undefined');
  });

  test('entrada vazia (string "" e Uint8Array(0))', async () => {
    const rStr = await comprimir('', { compararGzip: supportsGzipStream() });
    expect(rStr.tamanhoOriginal).toBe(0);
    expect(rStr.roundTripOk).toBe(true);
    expect(rStr.sha256).toBe(rStr.sha256Restaurado);
    expect(rStr.taxa).toBe(0);
    expect(rStr.economiaPercentual).toBe(0);

    const rBin = await comprimir(new Uint8Array(0));
    expect(rBin.tamanhoOriginal).toBe(0);
    expect(rBin.roundTripOk).toBe(true);
    expect(rBin.sha256).toBe(rStr.sha256);

    const dec = await descomprimir(rBin.bytes);
    expect(dec.bytes.byteLength).toBe(0);
    expect(dec.texto).toBe('');
    expect(dec.sha256).toBe(rBin.sha256);

    const ver = await verificar(rBin.bytes);
    expect(ver.valido).toBe(true);
    expect(ver.estruturaValida).toBe(true);
    expect(ver.formato).toBe('CLD1');
    expect(ver.versao).toBe(2);
    expect(ver.checksumVerificado).toBe(true);
    expect(ver.sha256).toBe(rBin.sha256);
    expect(rBin.versao).toBe(2);
    expect(rBin.checksumVerificado).toBe(true);
    expect(dec.versao).toBe(2);
    expect(dec.checksumVerificado).toBe(true);
  });

  test('JSON repetitivo com chaves duplicadas, 1.00, -0, 1e+5, \\r\\n, escapes Unicode e emojis (+ gzip)', async () => {
    const rawJson = [
      '{',
      '  "versao": "1.00",',
      '  "valor": 1.00,',
      '  "negZero": -0,',
      '  "exp": 1e+5,',
      '  "escape": "\\u0041ção 🚀",',
      '  "duplicada": "primeiro",',
      '  "duplicada": "segundo",',
      '  "itens": [',
      ...Array.from(
        { length: 40 },
        (_, i) =>
          `    { "id": ${i}, "status": "ativo", "tipo": "padrao", "valor": 1.00, "zero": -0 }${i < 39 ? ',' : ''}`
      ),
      '  ]',
      '}',
      '',
    ].join('\r\n');

    const res = await comprimir(rawJson, { compararGzip: true });
    expect(res.modo).toBe('json');
    expect(res.roundTripOk).toBe(true);
    expect(res.sha256).toBe(res.sha256Restaurado);
    expect(res.tamanhoComprimido).toBeLessThan(res.tamanhoOriginal);
    expect(res.economiaPercentual).toBeGreaterThan(0);
    expect(res.stats.dictionaryCount).toBeGreaterThan(0);
    expect(res.stats.seqRefCount).toBeGreaterThan(0);

    if (supportsGzipStream()) {
      expect(res.gzip?.suportado).toBe(true);
      expect(res.gzip?.roundTripOk).toBe(true);
      expect(res.gzip?.sha256Restaurado).toBe(res.sha256);
    }

    const dec = await descomprimir(res.bytes);
    expect(dec.texto).toBe(rawJson);
    expect(dec.sha256).toBe(res.sha256);
    expect(dec.tamanhoOriginal).toBe(res.tamanhoOriginal);

    const ver = await verificar(res.bytes);
    expect(ver.valido).toBe(true);
    expect(ver.formato).toBe('CLD1');
    expect(ver.modo).toBe('json');
    expect(ver.sha256).toBe(res.sha256);
  });

  test('texto plano repetitivo', async () => {
    const text = Array.from(
      { length: 30 },
      (_, i) => `Parágrafo ${i}: compressão sem perda preserva espaços, pontuação e acentuação.`
    ).join('\n\n');

    const res = await comprimir(text);
    expect(res.modo).toBe('text');
    expect(res.roundTripOk).toBe(true);
    expect(res.tamanhoComprimido).toBeLessThan(res.tamanhoOriginal);

    const dec = await descomprimir(res.bytes);
    expect(dec.texto).toBe(text);
    expect(dec.sha256).toBe(res.sha256);
  });

  test('logs estruturados repetitivos', async () => {
    const logs =
      Array.from(
        { length: 50 },
        (_, i) =>
          `2026-12-27T09:00:${String(i % 60).padStart(2, '0')}Z level=INFO service=auditoria evento=verificacao status=ok req=${i} detalhe="texto acentuado é ç ã"`
      ).join('\n') + '\n';

    const res = await comprimir(logs);
    expect(res.modo).toBe('text');
    expect(res.roundTripOk).toBe(true);
    expect(res.economiaPercentual).toBeGreaterThan(0);

    const dec = await descomprimir(res.bytes);
    expect(dec.texto).toBe(logs);
    expect(dec.sha256).toBe(res.sha256);
  });

  test('CSV tabular repetitivo', async () => {
    const header = 'id,departamento,status,pais,moeda,valor';
    const rows = Array.from(
      { length: 60 },
      (_, i) => `${i + 1},engenharia,ativo,BR,BRL,100.00`
    );
    const csv = [header, ...rows].join('\r\n') + '\r\n';

    const res = await comprimir(csv);
    expect(res.roundTripOk).toBe(true);
    expect(res.tamanhoComprimido).toBeLessThan(res.tamanhoOriginal);

    const dec = await descomprimir(res.bytes);
    expect(dec.texto).toBe(csv);
    expect(dec.sha256).toBe(res.sha256);
  });

  test('entrada pequena preserva round-trip e reporta crescimento honesto pelo overhead do cabeçalho', async () => {
    const small = 'ok';
    const res = await comprimir(small);
    expect(res.roundTripOk).toBe(true);
    expect(res.tamanhoOriginal).toBe(2);
    expect(res.tamanhoComprimido).toBeGreaterThan(res.tamanhoOriginal);
    expect(res.economiaPercentual).toBeLessThan(0);
    expect(res.taxa).toBeLessThan(1);

    const dec = await descomprimir(res.bytes);
    expect(dec.texto).toBe(small);
  });

  test('entrada aleatória e entrada já comprimida (gzip) mantêm round-trip sem prometer redução', async () => {
    const randomBytes = new Uint8Array(2048);
    crypto.getRandomValues(randomBytes);

    const resRandom = await comprimir(randomBytes);
    expect(resRandom.roundTripOk).toBe(true);
    expect(resRandom.tamanhoComprimido).toBeGreaterThanOrEqual(resRandom.tamanhoOriginal);
    const decRandom = await descomprimir(resRandom.bytes);
    expect(bytesEqual(decRandom.bytes, randomBytes)).toBe(true);
    expect(decRandom.sha256).toBe(resRandom.sha256);

    if (supportsGzipStream()) {
      const repetitive = encoder.encode('{"status":"ok","tipo":"evento"}\n'.repeat(100));
      const gz = await compressGzip(repetitive);
      const resAlreadyCompressed = await comprimir(gz.bytes);
      expect(resAlreadyCompressed.roundTripOk).toBe(true);
      expect(resAlreadyCompressed.modo).toBe('raw');
      expect(resAlreadyCompressed.tamanhoComprimido).toBeGreaterThanOrEqual(
        resAlreadyCompressed.tamanhoOriginal
      );
      const decGz = await descomprimir(resAlreadyCompressed.bytes);
      expect(bytesEqual(decGz.bytes, gz.bytes)).toBe(true);
      expect(decGz.texto).toBeNull();
    }
  });

  test('Unicode com acentos, símbolos monetários, CJK e emojis', async () => {
    const unicodeText =
      'ação, coração, café, naïve, € 1.250,00, 日本語テスト, 🚀🔐✨ — linha 1\r\nlinha 2\n';
    const res = await comprimir(unicodeText);
    expect(res.roundTripOk).toBe(true);
    expect(res.tamanhoOriginal).toBe(encoder.encode(unicodeText).byteLength);

    const dec = await descomprimir(res.bytes);
    expect(dec.texto).toBe(unicodeText);
    expect(dec.sha256).toBe(res.sha256);
  });

  test('rejeita entrada acima de CODEC_LIMITS.MAX_DECODED_BYTES em string e Uint8Array', async () => {
    const oversizedText = 'a'.repeat(CODEC_LIMITS.MAX_DECODED_BYTES + 1);
    await expectAsyncSecurityError(() => comprimir(oversizedText), 'INPUT_LIMIT_EXCEEDED');

    const oversizedBytes = new Uint8Array(CODEC_LIMITS.MAX_DECODED_BYTES + 1);
    await expectAsyncSecurityError(() => comprimir(oversizedBytes), 'INPUT_LIMIT_EXCEEDED');
  });
});

describe('CLD1 round-trip lossless (codec de baixo nível)', () => {
  test('bytes binários não UTF-8 (modo raw)', async () => {
    const input = new Uint8Array([0xff, 0xfe, 0x00, 0x01, 0x80, 0x99, 0xab, 0xcd]);
    const enc = encodeLossless(input);
    const dec = decodeLossless(enc.bytes);

    expect(enc.stats.mode).toBe('raw');
    expect(dec.mode).toBe('raw');
    expect(bytesEqual(input, dec.bytes)).toBe(true);
    expect(await sha256Hex(input)).toBe(await sha256Hex(dec.bytes));
  });
});

describe('Detecção de corrupção e função verificar(bytes)', () => {
  test('rejeita magic inválido sem lançar exceção', async () => {
    const ver = await verificar(encoder.encode('nao sou um arquivo cld1'));
    expect(ver.valido).toBe(false);
    expect(ver.estruturaValida).toBe(false);
    expect(ver.formato).toBe('desconhecido');
    expect(ver.codigoErro).toBe('INVALID_MAGIC');
  });

  test('rejeita bit-flip em cabeçalho, modo e expectedLength', async () => {
    const sample = JSON.stringify(
      Array.from({ length: 12 }, (_, i) => ({ id: i, nome: 'item_repetido', ativo: true })),
      null,
      2
    );
    const compressed = (await comprimir(sample)).bytes;

    // Bit-flip no magic (byte 0)
    const badMagic = compressed.slice();
    badMagic[0] ^= 0x01;
    const vMagic = await verificar(badMagic);
    expect(vMagic.valido).toBe(false);
    expect(vMagic.formato).toBe('desconhecido');

    // Bit-flip na versão (byte 4)
    const badVersion = compressed.slice();
    badVersion[4] ^= 0x01;
    const vVersion = await verificar(badVersion);
    expect(vVersion.valido).toBe(false);
    expect(vVersion.formato).toBe('CLD1');
    expect(vVersion.codigoErro).toBe('UNSUPPORTED_VERSION');

    // Bit-flip no modo (byte 5)
    const badMode = compressed.slice();
    badMode[5] ^= 0x04;
    const vMode = await verificar(badMode);
    expect(vMode.valido).toBe(false);
    expect(vMode.formato).toBe('CLD1');
    expect(vMode.codigoErro).toBe('INVALID_MODE');

    // Bit-flip em expectedLength (byte 6)
    const badLen = compressed.slice();
    badLen[6] ^= 0x01;
    const vLen = await verificar(badLen);
    expect(vLen.valido).toBe(false);
    expect(vLen.formato).toBe('CLD1');
  });

  test('bit-flip dentro de literal válido: v2 rejeita com CHECKSUM_MISMATCH; v1 legado mantém aviso estrutural', async () => {
    const original = 'abc';
    const res = await comprimir(original);
    expect(res.versao).toBe(2);
    expect(res.checksumVerificado).toBe(true);

    // No CLD1 v2, os últimos 32 bytes são o footer SHA-256; o literal 'c' fica logo antes dele.
    const tamperedV2 = res.bytes.slice();
    tamperedV2[tamperedV2.length - 1 - CLD1_CHECKSUM_BYTES] ^= 0x01;

    const verV2 = await verificar(tamperedV2);
    expect(verV2.valido).toBe(false);
    expect(verV2.checksumVerificado).toBe(false);
    expect(verV2.versao).toBe(2);
    expect(verV2.codigoErro).toBe('CHECKSUM_MISMATCH');
    await expectAsyncSecurityError(() => descomprimir(tamperedV2), 'CHECKSUM_MISMATCH');

    // No CLD1 v1 legado (sem footer de checksum), o mesmo bit-flip permanece estruturalmente válido
    // com checksumVerificado: false e SHA-256 divergente do original salvo externamente.
    const v1Abc = buildCld1([0x02, 0x03, 0x00, 0x03, 0xc0, 0x61, 0xc0, 0x62, 0xc0, 0x63]);
    const tamperedV1 = v1Abc.slice();
    tamperedV1[tamperedV1.length - 1] ^= 0x01;

    const verV1 = await verificar(tamperedV1);
    expect(verV1.valido).toBe(true);
    expect(verV1.versao).toBe(1);
    expect(verV1.checksumVerificado).toBe(false);
    expect(verV1.sha256).toBeDefined();
    expect(verV1.sha256).not.toBe(res.sha256);

    const decV1 = await descomprimir(tamperedV1);
    expect(decV1.versao).toBe(1);
    expect(decV1.checksumVerificado).toBe(false);
    expect(decV1.texto).not.toBe(original);
  });

  test('verificar rejeita truncamento byte a byte em artefato CLD1 válido', async () => {
    const sample = JSON.stringify(
      Array.from({ length: 10 }, (_, i) => ({ id: i, nome: 'item_repetido', ativo: true })),
      null,
      2
    );
    const compressed = (await comprimir(sample)).bytes;

    for (let len = 0; len < compressed.length; len++) {
      const sliced = compressed.slice(0, len);
      const ver = await verificar(sliced);
      expect(ver.valido).toBe(false);
      expect(ver.estruturaValida).toBe(false);
    }
  });
});

describe('AUD-01: Decompression bomb e tetos de alocação', () => {
  test('rejeita expectedLength acima de MAX_DECODED_BYTES antes de alocar (AUD-01c)', () => {
    const crafted = buildCld1([
      0x01, // MODE_JSON
      ...encodeVarintBytes(CODEC_LIMITS.MAX_DECODED_BYTES + 1),
      0x00, // dictCount
      0x00, // totalTokens
    ]);
    expectSecurityError(() => decodeLossless(crafted), 'OUTPUT_LIMIT_EXCEEDED');
  });

  test('rejeita dictCount inflado (MAX_DICT_ENTRIES + 1 e uint32 max) antes de alocar (AUD-01a)', () => {
    const overLimit = buildCld1([
      0x01, // MODE_JSON
      ...encodeVarintBytes(100),
      ...encodeVarintBytes(CODEC_LIMITS.MAX_DICT_ENTRIES + 1),
    ]);
    expectSecurityError(() => decodeLossless(overLimit), 'DICT_LIMIT_EXCEEDED');

    const uint32Max = buildCld1([
      0x01,
      ...encodeVarintBytes(100),
      0xff, 0xff, 0xff, 0xff, 0x0f, // 0xffffffff
    ]);
    expectSecurityError(() => decodeLossless(uint32Max), 'DICT_LIMIT_EXCEEDED');
  });

  test('rejeita entryLen zero ou acima de MAX_TOKEN_BYTES no dicionário', () => {
    const zeroEntry = buildCld1([
      0x02,
      ...encodeVarintBytes(10),
      0x01, // dictCount = 1
      0x00, // entryLen = 0
    ]);
    expectSecurityError(() => decodeLossless(zeroEntry), 'INVALID_DICT_ENTRY');

    const hugeEntry = buildCld1([
      0x02,
      ...encodeVarintBytes(10),
      0x01,
      ...encodeVarintBytes(CODEC_LIMITS.MAX_TOKEN_BYTES + 1),
    ]);
    expectSecurityError(() => decodeLossless(hugeEntry), 'INVALID_DICT_ENTRY');
  });

  test('rejeita totalTokens inflado antes do loop', () => {
    const overTokens = buildCld1([
      0x02,
      ...encodeVarintBytes(10),
      0x00, // dictCount = 0
      ...encodeVarintBytes(CODEC_LIMITS.MAX_TOTAL_TOKENS + 1),
    ]);
    expectSecurityError(() => decodeLossless(overTokens), 'TOKEN_LIMIT_EXCEEDED');

    const inconsistentTokens = buildCld1([
      0x02,
      ...encodeVarintBytes(4), // expectedLength = 4
      0x00,
      ...encodeVarintBytes(5), // totalTokens = 5 > expectedLength
    ]);
    expectSecurityError(() => decodeLossless(inconsistentTokens), 'INVALID_TOKEN_COUNT');
  });

  test('rejeita decompression bomb via OP_SEQ_REF com overlapping match (AUD-01b / AUD-02h)', () => {
    const payload = new Array<number>(32).fill(0x41);
    const bomb = buildCld1([
      0x02, // MODE_TEXT
      ...encodeVarintBytes(1000), // expectedLength
      0x00, // dictCount = 0
      ...encodeVarintBytes(1000), // totalTokens (1 + 999)
      0xdf, ...payload, // short literal (32 bytes)
      0xe1, 0x01, ...encodeVarintBytes(999), // overlapping seq ref: 999 * 32 = 31968 bytes > 968 restantes
    ]);
    expectSecurityError(() => decodeLossless(bomb), 'OUTPUT_LIMIT_EXCEEDED');
  });

  test('rejeita divergência de expectedLength (menor que o declarado) ao final', () => {
    const mismatch = buildCld1([
      0x02,
      ...encodeVarintBytes(10),
      0x00,
      0x02, // totalTokens = 2
      0xc0, 0x61, // 'a'
      0xc0, 0x62, // 'b'
    ]);
    expectSecurityError(() => decodeLossless(mismatch), 'LENGTH_MISMATCH');
  });
});

describe('AUD-02: Varint, modos, opcodes 0xE0–0xE2 e truncamento', () => {
  test('rejeita modeByte inválido sem fallback silencioso (AUD-02d)', () => {
    for (const invalidMode of [0x03, 0x7f, 0xff]) {
      const crafted = buildCld1([invalidMode, 0x00]);
      expectSecurityError(() => decodeLossless(crafted), 'INVALID_MODE');
    }
  });

  test('rejeita bytes excedentes em MODE_RAW (AUD-02c) e em modo text/json', () => {
    const rawTrailing = buildCld1([
      0x00, // MODE_RAW
      0x02, // expectedLength = 2
      0x41, 0x42,
      0x99, // byte excedente
    ]);
    expectSecurityError(() => decodeLossless(rawTrailing), 'TRAILING_BYTES');

    const textTrailing = buildCld1([
      0x02,
      0x01,
      0x00,
      0x01,
      0xc0, 0x41,
      0x00, // byte excedente
    ]);
    expectSecurityError(() => decodeLossless(textTrailing), 'TRAILING_BYTES');
  });

  test('rejeita varint truncado, >5 bytes, overflow uint32 e não-canônico (AUD-02a)', () => {
    const truncated = buildCld1([0x02, 0x80]);
    expectSecurityError(() => decodeLossless(truncated), 'TRUNCATED_INPUT');

    const tooLong = buildCld1([0x02, 0x81, 0x81, 0x81, 0x81, 0x81, 0x00]);
    expectSecurityError(() => decodeLossless(tooLong), 'VARINT_OVERFLOW');

    const overflow35Bit = buildCld1([0x02, 0x80, 0x80, 0x80, 0x80, 0x10]);
    expectSecurityError(() => decodeLossless(overflow35Bit), 'VARINT_OVERFLOW');

    const nonCanonical = buildCld1([0x02, 0x80, 0x00]);
    expectSecurityError(() => decodeLossless(nonCanonical), 'VARINT_NON_CANONICAL');
  });

  test('rejeita OP_LONG_LITERAL com len=0, OP_SEQ_REF inválido e opcode desconhecido', () => {
    const longLitZero = buildCld1([0x02, 0x01, 0x00, 0x01, 0xe0, 0x00]);
    expectSecurityError(() => decodeLossless(longLitZero), 'INVALID_LITERAL_LEN');

    const seqDistZero = buildCld1([0x02, 0x02, 0x00, 0x02, 0xc0, 0x41, 0xe1, 0x00, 0x01]);
    expectSecurityError(() => decodeLossless(seqDistZero), 'INVALID_SEQUENCE_REF');

    const seqDistOob = buildCld1([0x02, 0x02, 0x00, 0x02, 0xc0, 0x41, 0xe1, 0x02, 0x01]);
    expectSecurityError(() => decodeLossless(seqDistOob), 'INVALID_SEQUENCE_REF');

    const seqLenZero = buildCld1([0x02, 0x02, 0x00, 0x02, 0xc0, 0x41, 0xe1, 0x01, 0x00]);
    expectSecurityError(() => decodeLossless(seqLenZero), 'INVALID_SEQUENCE_LEN');

    const seqLenOverLimit = buildCld1([
      0x02,
      ...encodeVarintBytes(CODEC_LIMITS.MAX_SEQ_LEN + 2),
      0x00,
      ...encodeVarintBytes(CODEC_LIMITS.MAX_SEQ_LEN + 2),
      0xc0, 0x41,
      0xe1, 0x01, ...encodeVarintBytes(CODEC_LIMITS.MAX_SEQ_LEN + 1),
    ]);
    expectSecurityError(() => decodeLossless(seqLenOverLimit), 'INVALID_SEQUENCE_LEN');

    const seqTokenOvershoot = buildCld1([
      0x02,
      0x05,
      0x00,
      0x02, // totalTokens = 2
      0xc0, 0x41,
      0xe1, 0x01, 0x03, // tenta emitir 3 tokens (1+3 > 2)
    ]);
    expectSecurityError(() => decodeLossless(seqTokenOvershoot), 'TOKEN_LIMIT_EXCEEDED');

    const unknownOpcode = buildCld1([0x02, 0x01, 0x00, 0x01, 0xe3]);
    expectSecurityError(() => decodeLossless(unknownOpcode), 'UNKNOWN_OPCODE');
  });

  test('rejeita truncamento byte a byte em artefato CLD1 válido', () => {
    const sample = encoder.encode(
      JSON.stringify(
        Array.from({ length: 10 }, (_, i) => ({ id: i, nome: 'item_repetido', ativo: true })),
        null,
        2
      )
    );
    const compressed = encodeLossless(sample).bytes;

    for (let len = 0; len < compressed.length; len++) {
      const sliced = compressed.slice(0, len);
      expectSecurityError(() => decodeLossless(sliced));
    }
  });
});

describe('Contenção de stream gzip, medição UTF-8 e sanitização de download', () => {
  test('readAllStreamBytes rejeita stream acima de maxBytes', async () => {
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(64));
        controller.enqueue(new Uint8Array(64));
        controller.close();
      },
    });
    let caught: unknown;
    try {
      await readAllStreamBytes(stream, 100);
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(CodecSecurityError);
    expect((caught as CodecSecurityError).code).toBe('STREAM_LIMIT_EXCEEDED');
  });

  test('decompressGzip rejeita entrada acima de maxBytes antes de alocar', async () => {
    const bigInput = new Uint8Array(2048);
    await expectAsyncSecurityError(
      () => decompressGzip(bigInput, 1024),
      'STREAM_LIMIT_EXCEEDED'
    );
  });

  test('decompressGzip cancela stream acima de maxBytes sem unhandled rejection', async () => {
    if (!supportsGzipStream()) return;
    const zeros = new Uint8Array(128 * 1024);
    const compressed = await compressGzip(zeros);
    expect(compressed.bytes.byteLength).toBeLessThan(1024);
    await expectAsyncSecurityError(
      () => decompressGzip(compressed.bytes, 1024),
      'STREAM_LIMIT_EXCEEDED'
    );
  });

  test('sanitizeFilename remove caracteres de controle, traversal e separadores', () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('_._etc_passwd');
    expect(sanitizeFilename('relatorio\r\n\x00:"*?.cljson')).toBe('relatorio____.cljson');
    expect(sanitizeFilename('   ...   ')).toBe('arquivo');
    expect(sanitizeFilename('a'.repeat(200)).length).toBe(120);
  });

  test('measureUtf8Bytes diverge de string.length em multi-byte e valida limite UTF-8 real', () => {
    const cases = [
      '',
      'abc\r\n',
      'ação é ç ã', // acentos (2 bytes cada)
      '€ 日本語', // BMP 3 bytes
      '🚀🔥', // pares substitutos (length=4, bytes=8)
      '\\u0041ção 🚀\r\n',
      '\ud800', // substituto alto isolado (U+FFFD = 3 bytes)
      '\udc00', // substituto baixo isolado (U+FFFD = 3 bytes)
      'a\ud800b',
    ];

    for (const sample of cases) {
      const expected = encoder.encode(sample).byteLength;
      const measured = measureUtf8Bytes(sample);
      expect(measured.bytes).toBe(expected);
      expect(measured.exceeded).toBe(false);
    }

    const emojis = '🚀'.repeat(10);
    expect(emojis.length).toBe(20);
    expect(encoder.encode(emojis).byteLength).toBe(40);

    expect(measureUtf8Bytes(emojis, 30).exceeded).toBe(true);
    expect(measureUtf8Bytes(emojis, 40)).toEqual({ bytes: 40, exceeded: false });
    expect(measureUtf8Bytes('a'.repeat(50), 20)).toEqual({ bytes: 50, exceeded: true });
  });
});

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

function bytesIdentical(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== b.byteLength) return false;
  for (let i = 0; i < a.byteLength; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

describe('Segurança avançada, fronteiras e fuzzing (T-01 a T-04)', () => {
  test('T-01: property round-trip semeado (>=500 casos) com 0 divergências', () => {
    const rng = createMulberry32(20261228);
    const totalCases = 520;
    const accents = ['ação', 'coração', 'café', 'über', '€', '日本語', '🚀', '🔥', '✨'];
    const tokenPool = ['alpha', 'beta_1', 'status', '"ativo"', '1.00', '-0', '\r\n', '  ', ':', ',', '\\u0041'];

    for (let c = 0; c < totalCases; c++) {
      let input: Uint8Array;
      const kind = c % 4;

      if (kind === 0) {
        // JSON repetitivo com chaves duplicadas, espaços e números literais
        const rows = randInt(rng, 1, 24);
        const parts: string[] = [];
        for (let r = 0; r < rows; r++) {
          const val = r % 3 === 0 ? '1.00' : r % 3 === 1 ? '-0' : '1e+5';
          const esc = '\\u0041ção';
          parts.push(`  {"k": ${val}, "k": "${esc}", "id": ${r % 5}}`);
        }
        const sep = c % 8 === 0 ? ',\r\n' : ',\n';
        input = encoder.encode(`[\n${parts.join(sep)}\n]`);
      } else if (kind === 1) {
        // Logs com acentos e emojis
        const lines = randInt(rng, 1, 30);
        const out: string[] = [];
        for (let l = 0; l < lines; l++) {
          const word = accents[randInt(rng, 0, accents.length - 1)];
          const level = l % 2 === 0 ? 'INFO' : 'WARN';
          out.push(`[2026-12-28T10:00:${String(l % 60).padStart(2, '0')}Z] ${level} ${word} id=${l % 4}`);
        }
        input = encoder.encode(out.join(c % 2 === 0 ? '\n' : '\r\n'));
      } else if (kind === 2) {
        // Binário aleatório (incluindo sequências UTF-8 inválidas para exercitar MODE_RAW)
        const len = c === 2 ? 0 : randInt(rng, 1, 512);
        const raw = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          raw[i] = randInt(rng, 0, 255);
        }
        input = raw;
      } else {
        // Mistura de tokens
        const count = randInt(rng, 1, 80);
        let text = '';
        for (let i = 0; i < count; i++) {
          text += tokenPool[randInt(rng, 0, tokenPool.length - 1)];
        }
        input = encoder.encode(text);
      }

      const encoded = encodeLossless(input);
      const decoded = decodeLossless(encoded.bytes);
      expect(bytesIdentical(decoded.bytes, input), `divergência no caso ${c} (kind=${kind})`).toBe(true);
    }
  });

  test('T-02: mutation fuzz do decoder (>=10.000 mutações de 1–4 bit-flips)', () => {
    const rng = createMulberry32(2026122802);
    const jsonSample = encoder.encode(
      JSON.stringify(
        Array.from({ length: 16 }, (_, i) => ({
          id: i % 4,
          status: 'ativo',
          msg: 'ação 🚀',
          valor: '1.00',
        })),
        null,
        2
      )
    );
    const textSample = encoder.encode(
      Array.from({ length: 20 }, (_, i) => `linha repetida ${i % 3} ação\r\n`).join('')
    );
    const rawSample = new Uint8Array(64);
    for (let i = 0; i < rawSample.length; i++) rawSample[i] = (i * 37 + 0x80) & 0xff;

    const seeds = [
      encodeLossless(jsonSample).bytes,
      encodeLossless(textSample).bytes,
      encodeLossless(rawSample).bytes,
    ];

    const mutations = 10_000;
    for (let m = 0; m < mutations; m++) {
      const base = seeds[m % seeds.length];
      const mutated = base.slice();
      const flips = randInt(rng, 1, 4);
      for (let f = 0; f < flips; f++) {
        const byteIdx = randInt(rng, 0, mutated.length - 1);
        const bitIdx = randInt(rng, 0, 7);
        mutated[byteIdx] ^= 1 << bitIdx;
      }

      try {
        const res = decodeLossless(mutated);
        // Com CLD1 v2 (checksum SHA-256 embutido de 32 bytes), toda saída aceita deve ser idêntica.
        expect(res.bytes.byteLength).toBeLessThanOrEqual(CODEC_LIMITS.MAX_DECODED_BYTES);
        expect(res.checksumVerified).toBe(true);
      } catch (err) {
        expect(err, `erro inesperado na mutação ${m}`).toBeInstanceOf(CodecSecurityError);
      }
    }
  });

  test('T-03: fronteira de dicionário grande (>16.512 entradas) exercitando opcode 0xE2', () => {
    const entryCount = 16_600;
    // Tokens alfanuméricos de 12 bytes repetidos 3x em blocos distantes (> SEQ_WINDOW = 4096)
    // para que o encoder prefira referência de dicionário grande (opcode 0xE2) em vez de OP_SEQ_REF.
    const blockTokens: string[] = new Array(entryCount);
    for (let i = 0; i < entryCount; i++) {
      blockTokens[i] = `tok_${String(i).padStart(8, '0')}`;
    }
    const block = blockTokens.join(' ');
    const fullText = `${block} ${block} ${block}`;
    const original = encoder.encode(fullText);

    const encoded = encodeLossless(original);
    expect(encoded.stats.dictionaryCount).toBeGreaterThan(16_512);
    // Confirma presença do opcode OP_LARGE_DICT_REF (0xE2) no fluxo codificado.
    expect(encoded.bytes.includes(0xe2)).toBe(true);

    const decoded = decodeLossless(encoded.bytes);
    expect(bytesIdentical(decoded.bytes, original)).toBe(true);
    expect(decoded.dictionaryCount).toBe(encoded.stats.dictionaryCount);
  });

  test('T-04a: OP_SEQ_REF aceita distância exatamente igual ao limite da janela (4.096)', () => {
    const windowSize = CODEC_LIMITS.MAX_SEQ_WINDOW; // 4096
    const body: number[] = [
      0x02, // MODE_TEXT
      ...encodeVarintBytes(windowSize + 1), // expectedLength: 4096 literais de 1 byte + 1 byte copiado
      0x00, // dictCount = 0
      ...encodeVarintBytes(windowSize + 1), // totalTokens
    ];

    // 4096 literais curtos de 1 byte (0xC0 + byte)
    for (let i = 0; i < windowSize; i++) {
      body.push(0xc0, 0x41 + (i % 26));
    }
    // Referência de sequência com distância exata = 4096 e comprimento = 1 (copia o 1º token: 0x41)
    body.push(0xe1, ...encodeVarintBytes(windowSize), 0x01);

    const crafted = buildCld1(body);
    const decoded = decodeLossless(crafted);
    expect(decoded.bytes.byteLength).toBe(windowSize + 1);
    expect(decoded.bytes[0]).toBe(0x41);
    expect(decoded.bytes[windowSize]).toBe(0x41);
    expect(decoded.seqRefCount).toBe(1);
  });

  test('T-04b: OP_SEQ_REF rejeita distâncias 4.097 e 0 com CodecSecurityError', () => {
    const overWindow = CODEC_LIMITS.MAX_SEQ_WINDOW + 1; // 4097
    const buildWithDist = (dist: number): Uint8Array => {
      const body: number[] = [
        0x02,
        ...encodeVarintBytes(overWindow + 1),
        0x00,
        ...encodeVarintBytes(overWindow + 1),
      ];
      for (let i = 0; i < overWindow; i++) {
        body.push(0xc0, 0x41 + (i % 26));
      }
      body.push(0xe1, ...encodeVarintBytes(dist), 0x01);
      return buildCld1(body);
    };

    expectSecurityError(() => decodeLossless(buildWithDist(overWindow)), 'INVALID_SEQUENCE_REF');
    expectSecurityError(() => decodeLossless(buildWithDist(0)), 'INVALID_SEQUENCE_REF');
  });

  test('T-11: orcamento de performance adversarial — encode de 200 mil tokens unicos < 5s', () => {
    const uniqueCount = 200_000;
    const parts: string[] = new Array(uniqueCount);
    for (let i = 0; i < uniqueCount; i++) {
      parts[i] = `u${i}`;
    }
    const input = encoder.encode(parts.join(' '));

    const start = performance.now();
    const encoded = encodeLossless(input);
    const elapsedMs = performance.now() - start;

    expect(encoded.bytes.byteLength).toBeGreaterThan(0);
    expect(elapsedMs, `encode adversarial levou ${elapsedMs.toFixed(1)} ms (>= 5000 ms)`).toBeLessThan(5_000);
  }, 15_000);
});

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

// Fixture CLD1 v1 autêntica capturada ANTES da migração para v2 (134 bytes, byte de versão = 1).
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

describe('CLD1 v2 (CMP-02): checksum SHA-256 embutido e compatibilidade v1', () => {
  test('sha256BytesSync coincide bit a bit com crypto.subtle em fronteiras de bloco FIPS 180-4', async () => {
    const rng = createMulberry32(2026122899);
    const lengths = [0, 1, 3, 55, 56, 63, 64, 65, 119, 120, 128, 1024, 4099];
    for (const len of lengths) {
      const data = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        data[i] = randInt(rng, 0, 255);
      }
      const syncHex = bytesToHex(sha256BytesSync(data));
      const subtleHex = await sha256Hex(data);
      expect(syncHex, `divergência SHA-256 para length=${len}`).toBe(subtleHex);
    }
  });

  test('T-09: mutation fuzz no formato v2 (>=10.000 mutações de 1–4 bits) com 0 saídas alteradas aceitas', () => {
    const rng = createMulberry32(2026122809);
    const sample = encoder.encode(
      JSON.stringify(
        Array.from({ length: 18 }, (_, i) => ({
          id: i + 1,
          nome: 'alpha',
          status: i % 2 === 0 ? 'ativo' : 'pendente',
          valor: '1.00',
          nota: 'ação 🚀',
        })),
        null,
        2
      )
    );
    const encoded = encodeLossless(sample).bytes;
    expect(encoded[4]).toBe(2);

    const mutations = 12_000;
    let rejected = 0;
    let identical = 0;
    let alteredAccepted = 0;

    for (let m = 0; m < mutations; m++) {
      const mutated = encoded.slice();
      const flips = randInt(rng, 1, 4);
      for (let f = 0; f < flips; f++) {
        const byteIdx = randInt(rng, 0, mutated.length - 1);
        const bitIdx = randInt(rng, 0, 7);
        mutated[byteIdx] ^= 1 << bitIdx;
      }

      try {
        const decoded = decodeLossless(mutated);
        if (bytesIdentical(decoded.bytes, sample)) {
          identical++;
        } else {
          alteredAccepted++;
        }
      } catch (err) {
        expect(err, `erro inesperado na mutação ${m}`).toBeInstanceOf(CodecSecurityError);
        rejected++;
      }
    }

    console.info(
      `[T-09 v2 fuzz] mutações=${mutations} rejeitadas=${rejected} idênticas=${identical} alteradas_aceitas=${alteredAccepted}`
    );
    expect(rejected + identical + alteredAccepted).toBe(mutations);
    expect(alteredAccepted).toBe(0);
  });

  test('T-12: fixture CLD1 v1 real decodifica/verifica com checksumVerificado=false e recompressão gera v2 (+32 B)', async () => {
    const v1Bytes = hexToBytes(AUTHENTIC_V1_FIXTURE_HEX);
    expect(v1Bytes[4]).toBe(1);
    expect(v1Bytes.byteLength).toBe(134);

    const decLow = decodeLossless(v1Bytes);
    expect(decLow.version).toBe(1);
    expect(decLow.checksumVerified).toBe(false);
    expect(new TextDecoder().decode(decLow.bytes)).toBe(AUTHENTIC_V1_ORIGINAL_JSON);

    const decHigh = await descomprimir(v1Bytes);
    expect(decHigh.versao).toBe(1);
    expect(decHigh.checksumVerificado).toBe(false);
    expect(decHigh.texto).toBe(AUTHENTIC_V1_ORIGINAL_JSON);

    const verV1 = await verificar(v1Bytes);
    expect(verV1.valido).toBe(true);
    expect(verV1.estruturaValida).toBe(true);
    expect(verV1.formato).toBe('CLD1');
    expect(verV1.versao).toBe(1);
    expect(verV1.checksumVerificado).toBe(false);

    // Recomprimir o mesmo conteúdo produz v2 com footer SHA-256 (+32 bytes exatos sobre o corpo v1)
    const recompressed = await comprimir(AUTHENTIC_V1_ORIGINAL_JSON);
    expect(recompressed.versao).toBe(2);
    expect(recompressed.checksumVerificado).toBe(true);
    expect(recompressed.bytes[4]).toBe(2);
    expect(recompressed.bytes.byteLength).toBe(v1Bytes.byteLength + CLD1_CHECKSUM_BYTES);

    const verV2 = await verificar(recompressed.bytes);
    expect(verV2.valido).toBe(true);
    expect(verV2.versao).toBe(2);
    expect(verV2.checksumVerificado).toBe(true);
    expect(verV2.sha256).toBe(verV1.sha256);
  });

  test('T-13: corrupção no footer de 32 B lança CHECKSUM_MISMATCH e truncamento lança CodecSecurityError', async () => {
    const sample = encoder.encode(AUTHENTIC_V1_ORIGINAL_JSON);
    const v2 = encodeLossless(sample).bytes;
    const footerStart = v2.byteLength - CLD1_CHECKSUM_BYTES;

    // Flip de bit em cada um dos 32 bytes do footer deve falhar especificamente com CHECKSUM_MISMATCH
    for (let offset = 0; offset < CLD1_CHECKSUM_BYTES; offset++) {
      const tampered = v2.slice();
      tampered[footerStart + offset] ^= 0x01;
      expectSecurityError(() => decodeLossless(tampered), 'CHECKSUM_MISMATCH');

      if (offset === 0 || offset === 15 || offset === 31) {
        const ver = await verificar(tampered);
        expect(ver.valido).toBe(false);
        expect(ver.estruturaValida).toBe(false);
        expect(ver.checksumVerificado).toBe(false);
        expect(ver.versao).toBe(2);
        expect(ver.codigoErro).toBe('CHECKSUM_MISMATCH');
      }
    }

    // Truncamento removendo 1, 16 ou todos os 32 bytes do footer deve falhar com CodecSecurityError
    for (const cut of [1, 16, 31, 32]) {
      const truncated = v2.slice(0, v2.byteLength - cut);
      expectSecurityError(() => decodeLossless(truncated), 'TRUNCATED_INPUT');

      const ver = await verificar(truncated);
      expect(ver.valido).toBe(false);
      expect(ver.estruturaValida).toBe(false);
      expect(ver.checksumVerificado).toBe(false);
      expect(ver.codigoErro).toBe('TRUNCATED_INPUT');
    }
  });
});

