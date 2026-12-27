import { describe, expect, test } from 'vitest';
import {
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
    expect(ver.sha256).toBe(rBin.sha256);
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

  test('bit-flip dentro de literal válido altera o SHA-256 (limitação documentada da v1 sem checksum embutido)', async () => {
    const original = 'abc';
    const res = await comprimir(original);
    const tampered = res.bytes.slice();
    // Último byte pertence ao payload literal 'c' (0x63 -> 0x62)
    tampered[tampered.length - 1] ^= 0x01;

    const ver = await verificar(tampered);
    expect(ver.valido).toBe(true);
    expect(ver.sha256).toBeDefined();
    expect(ver.sha256).not.toBe(res.sha256);

    const dec = await descomprimir(tampered);
    expect(dec.texto).not.toBe(original);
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
