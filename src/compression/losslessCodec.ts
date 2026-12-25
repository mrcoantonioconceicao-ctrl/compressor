export type CodecMode = 'json' | 'text' | 'raw';

export interface DictionaryEntryInfo {
  id: number;
  token: string;
  byteLength: number;
  count: number;
  savedBytes: number;
  refBytes: number;
}

export interface EncodeStats {
  mode: CodecMode;
  originalBytes: number;
  compressedBytes: number;
  headerBytes: number;
  dictionaryBytes: number;
  streamBytes: number;
  totalTokens: number;
  dictionaryCount: number;
  dictRefCount: number;
  seqRefCount: number;
  seqTokensCovered: number;
  literalCount: number;
  topEntries: DictionaryEntryInfo[];
  timeMs: number;
}

export interface EncodeResult {
  bytes: Uint8Array;
  stats: EncodeStats;
}

export interface DecodeResult {
  bytes: Uint8Array;
  mode: CodecMode;
  dictionaryCount: number;
  dictRefCount: number;
  seqRefCount: number;
  literalCount: number;
  timeMs: number;
}

const MAGIC = new Uint8Array([0x43, 0x4c, 0x44, 0x31]); // "CLD1"
const FORMAT_VERSION = 1;
const MODE_RAW = 0x00;
const MODE_JSON = 0x01;
const MODE_TEXT = 0x02;

const MAX_SHORT_DICT_ID = 127; // 0x00..0x7F -> 1 byte
const MAX_EXT_DICT_ID = 128 + 0x3fff; // 0x80..0xBF + 1 byte -> 16511 (2 bytes)
const MAX_SHORT_LITERAL_LEN = 32; // 0xC0..0xDF -> 1..32 bytes
const OP_LONG_LITERAL = 0xe0;
const OP_SEQ_REF = 0xe1;
const OP_LARGE_DICT_REF = 0xe2;

const SEQ_WINDOW = 4096;
const SEQ_MAX_CANDIDATES = 12;
const SEQ_MIN_LEN = 3;

const textEncoder = new TextEncoder();
const textDecoderStrict = new TextDecoder('utf-8', { fatal: true });

class ByteWriter {
  private buf: Uint8Array;
  private len = 0;

  constructor(initialCapacity = 1024) {
    this.buf = new Uint8Array(Math.max(64, initialCapacity));
  }

  get length(): number {
    return this.len;
  }

  private ensure(extra: number): void {
    const needed = this.len + extra;
    if (needed <= this.buf.length) return;
    let nextCap = this.buf.length * 2;
    while (nextCap < needed) nextCap *= 2;
    const next = new Uint8Array(nextCap);
    next.set(this.buf.subarray(0, this.len), 0);
    this.buf = next;
  }

  writeByte(b: number): void {
    this.ensure(1);
    this.buf[this.len++] = b & 0xff;
  }

  writeBytes(bytes: Uint8Array): void {
    if (bytes.length === 0) return;
    this.ensure(bytes.length);
    this.buf.set(bytes, this.len);
    this.len += bytes.length;
  }

  writeVarint(value: number): void {
    let v = value >>> 0;
    this.ensure(5);
    while (v >= 0x80) {
      this.buf[this.len++] = (v & 0x7f) | 0x80;
      v >>>= 7;
    }
    this.buf[this.len++] = v;
  }

  toUint8Array(): Uint8Array {
    return this.buf.slice(0, this.len);
  }
}

class ByteReader {
  private offset = 0;

  constructor(private readonly buf: Uint8Array) {}

  get pos(): number {
    return this.offset;
  }

  get remaining(): number {
    return this.buf.length - this.offset;
  }

  readByte(): number {
    if (this.offset >= this.buf.length) {
      throw new Error('Fim inesperado do fluxo comprimido.');
    }
    return this.buf[this.offset++];
  }

  readSlice(length: number): Uint8Array {
    if (length < 0 || this.offset + length > this.buf.length) {
      throw new Error('Dados truncados no arquivo comprimido.');
    }
    const view = this.buf.subarray(this.offset, this.offset + length);
    this.offset += length;
    return view;
  }

  readVarint(): number {
    let result = 0;
    let shift = 0;
    for (let i = 0; i < 5; i++) {
      const byte = this.readByte();
      result |= (byte & 0x7f) << shift;
      if ((byte & 0x80) === 0) {
        return result >>> 0;
      }
      shift += 7;
    }
    throw new Error('Valor varint inválido no arquivo comprimido.');
  }
}

function varintSize(value: number): number {
  let v = value >>> 0;
  let size = 1;
  while (v >= 0x80) {
    v >>>= 7;
    size++;
  }
  return size;
}

function dictRefByteSize(dictId: number): number {
  if (dictId <= MAX_SHORT_DICT_ID) return 1;
  if (dictId <= MAX_EXT_DICT_ID) return 2;
  return 1 + varintSize(dictId);
}

function inlineLiteralByteSize(byteLen: number): number {
  if (byteLen >= 1 && byteLen <= MAX_SHORT_LITERAL_LEN) {
    return 1 + byteLen;
  }
  return 1 + varintSize(byteLen) + byteLen;
}

function isWhitespaceChar(code: number): boolean {
  return code === 32 || code === 9 || code === 10 || code === 13;
}

function isJsonNumberStart(code: number): boolean {
  return (code >= 48 && code <= 57) || code === 45; // 0-9 or -
}

function isJsonNumberChar(code: number): boolean {
  return (
    (code >= 48 && code <= 57) || // 0-9
    code === 45 || // -
    code === 43 || // +
    code === 46 || // .
    code === 101 || // e
    code === 69 // E
  );
}

function isWordChar(code: number): boolean {
  return (
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    code === 95 || // _
    code >= 192 // Unicode letters
  );
}

/**
 * Lossless JSON-aware tokenizer.
 * Guarantees tokens.join('') === input identically (preserves all whitespace,
 * key ordering, duplicate keys, number formatting, unicode escapes, and newlines).
 */
function tokenizeJsonLossless(input: string): string[] {
  const tokens: string[] = [];
  const n = input.length;
  let i = 0;

  while (i < n) {
    const ch = input.charCodeAt(i);

    // 1. JSON string literal (and capture trailing spaces + ':' + optional single space for object keys)
    if (ch === 34) {
      let j = i + 1;
      let closed = false;
      while (j < n) {
        const c = input.charCodeAt(j);
        if (c === 92) {
          // Escape sequence: skip next char safely
          j += 2;
          continue;
        }
        if (c === 34) {
          j++;
          closed = true;
          break;
        }
        j++;
      }
      if (closed) {
        let k = j;
        while (k < n && (input.charCodeAt(k) === 32 || input.charCodeAt(k) === 9)) {
          k++;
        }
        if (k < n && input.charCodeAt(k) === 58) {
          // Object key token: include colon and optional following spaces on the same line
          k++;
          while (k < n && (input.charCodeAt(k) === 32 || input.charCodeAt(k) === 9)) {
            k++;
          }
          tokens.push(input.slice(i, k));
          i = k;
          continue;
        }
      }
      tokens.push(input.slice(i, Math.min(j, n)));
      i = Math.min(j, n);
      continue;
    }

    // 2. Whitespace and structural JSON punctuation runs (e.g. ",\n    ", "{\n  ", "\n  },")
    if (isWhitespaceChar(ch) || ch === 44 || ch === 123 || ch === 125 || ch === 91 || ch === 93 || ch === 58) {
      const start = i;
      i++;
      while (i < n) {
        const c = input.charCodeAt(i);
        if (isWhitespaceChar(c) || c === 44 || c === 123 || c === 125 || c === 91 || c === 93 || c === 58) {
          i++;
        } else {
          break;
        }
      }
      // Split very long punctuation/whitespace chunks to improve dictionary reuse
      const slice = input.slice(start, i);
      if (slice.length <= 24) {
        tokens.push(slice);
      } else {
        for (let p = 0; p < slice.length; p += 16) {
          tokens.push(slice.slice(p, p + 16));
        }
      }
      continue;
    }

    // 3. Number literals preserved verbatim (e.g. "12.50", "-0", "1e10")
    if (isJsonNumberStart(ch)) {
      const start = i;
      i++;
      while (i < n && isJsonNumberChar(input.charCodeAt(i))) {
        i++;
      }
      tokens.push(input.slice(start, i));
      continue;
    }

    // 4. Identifiers / literals (true, false, null) or fallback characters
    if (isWordChar(ch)) {
      const start = i;
      i++;
      while (i < n && isWordChar(input.charCodeAt(i))) {
        i++;
      }
      tokens.push(input.slice(start, i));
      continue;
    }

    tokens.push(input[i]);
    i++;
  }

  return tokens;
}

/**
 * Lossless general text tokenizer (words, whitespace runs, punctuation).
 * Guarantees tokens.join('') === input identically.
 */
function tokenizeTextLossless(input: string): string[] {
  const tokens: string[] = [];
  const n = input.length;
  let i = 0;

  while (i < n) {
    const ch = input.charCodeAt(i);
    if (isWhitespaceChar(ch)) {
      const start = i;
      i++;
      while (i < n && isWhitespaceChar(input.charCodeAt(i))) {
        i++;
      }
      const slice = input.slice(start, i);
      for (let p = 0; p < slice.length; p += 24) {
        tokens.push(slice.slice(p, p + 24));
      }
      continue;
    }

    if (isWordChar(ch)) {
      const start = i;
      i++;
      while (i < n && isWordChar(input.charCodeAt(i))) {
        i++;
      }
      tokens.push(input.slice(start, i));
      continue;
    }

    const start = i;
    i++;
    while (i < n) {
      const c = input.charCodeAt(i);
      if (!isWhitespaceChar(c) && !isWordChar(c)) {
        if (i - start >= 8) break;
        i++;
      } else {
        break;
      }
    }
    tokens.push(input.slice(start, i));
  }

  return tokens;
}

function detectMode(text: string): 'json' | 'text' {
  const trimmed = text.trimStart();
  if (trimmed.length === 0) return 'text';
  const first = trimmed[0];
  if (first !== '{' && first !== '[') return 'text';
  try {
    JSON.parse(text);
    return 'json';
  } catch {
    // Still treat JSON-like text (e.g. NDJSON / JSON fragments) with JSON tokenizer
    // if it has a noticeable density of JSON key-value markers.
    const keyMatches = text.slice(0, 4096).match(/"[^"\n]{1,64}"\s*:/g);
    if (keyMatches && keyMatches.length >= 3) {
      return 'json';
    }
    return 'text';
  }
}

export function isCljsonFormat(bytes: Uint8Array): boolean {
  if (bytes.length < 6) return false;
  return (
    bytes[0] === MAGIC[0] &&
    bytes[1] === MAGIC[1] &&
    bytes[2] === MAGIC[2] &&
    bytes[3] === MAGIC[3]
  );
}

/**
 * Compresses arbitrary bytes with our lossless dictionary + token-sequence
 * reference format (CLD1). Preserves every single bit identically.
 */
export function encodeLossless(originalBytes: Uint8Array): EncodeResult {
  const startTime = performance.now();

  let text: string | null = null;
  try {
    const decoded = textDecoderStrict.decode(originalBytes);
    // Double-check round-trip UTF-8 byte identity before using text tokenization
    const reencoded = textEncoder.encode(decoded);
    if (reencoded.length === originalBytes.length) {
      let same = true;
      for (let i = 0; i < originalBytes.length; i++) {
        if (originalBytes[i] !== reencoded[i]) {
          same = false;
          break;
        }
      }
      if (same) text = decoded;
    }
  } catch {
    text = null;
  }

  // Fallback for non-UTF-8 binary content: store raw bytes losslessly
  if (text === null) {
    const writer = new ByteWriter(6 + originalBytes.length);
    writer.writeBytes(MAGIC);
    writer.writeByte(FORMAT_VERSION);
    writer.writeByte(MODE_RAW);
    writer.writeVarint(originalBytes.length);
    writer.writeBytes(originalBytes);
    const out = writer.toUint8Array();
    return {
      bytes: out,
      stats: {
        mode: 'raw',
        originalBytes: originalBytes.length,
        compressedBytes: out.length,
        headerBytes: out.length - originalBytes.length,
        dictionaryBytes: 0,
        streamBytes: originalBytes.length,
        totalTokens: 0,
        dictionaryCount: 0,
        dictRefCount: 0,
        seqRefCount: 0,
        seqTokensCovered: 0,
        literalCount: 0,
        topEntries: [],
        timeMs: performance.now() - startTime,
      },
    };
  }

  const mode = detectMode(text);
  const tokens = mode === 'json' ? tokenizeJsonLossless(text) : tokenizeTextLossless(text);

  // Count token frequencies and pre-encode UTF-8 byte lengths
  const freqMap = new Map<string, { count: number; bytes: Uint8Array }>();
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    const existing = freqMap.get(tok);
    if (existing) {
      existing.count++;
    } else {
      freqMap.set(tok, { count: 1, bytes: textEncoder.encode(tok) });
    }
  }

  // Select candidate dictionary entries that save bytes when referenced
  interface Candidate {
    token: string;
    bytes: Uint8Array;
    count: number;
    optimisticSavings: number;
  }
  const candidates: Candidate[] = [];
  for (const [token, info] of freqMap) {
    if (info.count < 2 || info.bytes.length === 0) continue;
    const inlineTotal = info.count * inlineLiteralByteSize(info.bytes.length);
    const dictCostBest = varintSize(info.bytes.length) + info.bytes.length + info.count * 1;
    if (inlineTotal > dictCostBest) {
      candidates.push({
        token,
        bytes: info.bytes,
        count: info.count,
        optimisticSavings: inlineTotal - dictCostBest,
      });
    }
  }

  // Sort by highest savings / frequency so top 128 entries get 1-byte short IDs
  candidates.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return b.optimisticSavings - a.optimisticSavings;
  });

  // Final pass: prune any entry whose true assigned ref size no longer yields positive savings
  const dictEntries: Candidate[] = [];
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    const nextId = dictEntries.length;
    const refSize = dictRefByteSize(nextId);
    const inlineTotal = c.count * inlineLiteralByteSize(c.bytes.length);
    const dictCostReal = varintSize(c.bytes.length) + c.bytes.length + c.count * refSize;
    if (inlineTotal > dictCostReal) {
      dictEntries.push(c);
    }
  }

  const dictIndexMap = new Map<string, number>();
  const topEntries: DictionaryEntryInfo[] = [];
  for (let id = 0; id < dictEntries.length; id++) {
    const entry = dictEntries[id];
    dictIndexMap.set(entry.token, id);
    const refSize = dictRefByteSize(id);
    const inlineTotal = entry.count * inlineLiteralByteSize(entry.bytes.length);
    const dictCostReal = varintSize(entry.bytes.length) + entry.bytes.length + entry.count * refSize;
    topEntries.push({
      id,
      token: entry.token,
      byteLength: entry.bytes.length,
      count: entry.count,
      savedBytes: inlineTotal - dictCostReal,
      refBytes: refSize,
    });
  }

  // Sort topEntries for display by saved bytes descending (keep id intact)
  topEntries.sort((a, b) => b.savedBytes - a.savedBytes);

  // Assign an internal integer symbol ID to every token for fast sequence back-reference matching
  const symMap = new Map<string, number>();
  let nextSymId = 0;
  const tokenSyms = new Int32Array(tokens.length);
  const tokenCost = new Uint32Array(tokens.length);

  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    let sid = symMap.get(tok);
    if (sid === undefined) {
      sid = nextSymId++;
      symMap.set(tok, sid);
    }
    tokenSyms[i] = sid;

    const dictId = dictIndexMap.get(tok);
    if (dictId !== undefined) {
      tokenCost[i] = dictRefByteSize(dictId);
    } else {
      const info = freqMap.get(tok)!;
      tokenCost[i] = inlineLiteralByteSize(info.bytes.length);
    }
  }

  // Write header + dictionary
  const writer = new ByteWriter(Math.max(256, originalBytes.length));
  writer.writeBytes(MAGIC);
  writer.writeByte(FORMAT_VERSION);
  writer.writeByte(mode === 'json' ? MODE_JSON : MODE_TEXT);
  writer.writeVarint(originalBytes.length);
  const headerBytes = writer.length;

  writer.writeVarint(dictEntries.length);
  for (let id = 0; id < dictEntries.length; id++) {
    const bytes = dictEntries[id].bytes;
    writer.writeVarint(bytes.length);
    writer.writeBytes(bytes);
  }
  const dictionaryBytes = writer.length - headerBytes;

  // Write encoded token stream with dictionary references + sequence back-references
  const streamStart = writer.length;
  writer.writeVarint(tokens.length);

  let dictRefCount = 0;
  let seqRefCount = 0;
  let seqTokensCovered = 0;
  let literalCount = 0;

  const trigramIndex = new Map<string, number[]>();
  const registerTrigram = (pos: number): void => {
    if (pos + 2 >= tokens.length) return;
    const key = `${tokenSyms[pos]}:${tokenSyms[pos + 1]}:${tokenSyms[pos + 2]}`;
    let list = trigramIndex.get(key);
    if (!list) {
      list = [pos];
      trigramIndex.set(key, list);
    } else {
      list.push(pos);
      if (list.length > SEQ_MAX_CANDIDATES) {
        list.shift();
      }
    }
  };

  let idx = 0;
  while (idx < tokens.length) {
    // Attempt a token-sequence back-reference if at least SEQ_MIN_LEN tokens remain
    let bestLen = 0;
    let bestDist = 0;
    let bestSavings = 0;

    if (idx + SEQ_MIN_LEN <= tokens.length) {
      const key = `${tokenSyms[idx]}:${tokenSyms[idx + 1]}:${tokenSyms[idx + 2]}`;
      const positions = trigramIndex.get(key);
      if (positions) {
        for (let pIdx = positions.length - 1; pIdx >= 0; pIdx--) {
          const prevPos = positions[pIdx];
          const dist = idx - prevPos;
          if (dist <= 0 || dist > SEQ_WINDOW) continue;

          // Match as many consecutive tokens as identical
          let matchLen = 0;
          let sumCost = 0;
          const maxCheck = tokens.length - idx;
          while (matchLen < maxCheck && tokenSyms[prevPos + matchLen] === tokenSyms[idx + matchLen]) {
            sumCost += tokenCost[idx + matchLen];
            matchLen++;
          }

          if (matchLen >= SEQ_MIN_LEN) {
            const refCost = 1 + varintSize(dist) + varintSize(matchLen);
            const savings = sumCost - refCost;
            if (savings > bestSavings) {
              bestSavings = savings;
              bestLen = matchLen;
              bestDist = dist;
            }
          }
        }
      }
    }

    if (bestSavings > 0 && bestLen >= SEQ_MIN_LEN) {
      writer.writeByte(OP_SEQ_REF);
      writer.writeVarint(bestDist);
      writer.writeVarint(bestLen);
      seqRefCount++;
      seqTokensCovered += bestLen;

      // Register skipped positions (capped for speed on huge repetitive spans)
      const stepEnd = Math.min(idx + bestLen, idx + 64);
      for (let r = idx; r < stepEnd; r++) {
        registerTrigram(r);
      }
      idx += bestLen;
      continue;
    }

    // Otherwise emit dictionary reference or inline literal token
    const tok = tokens[idx];
    const dictId = dictIndexMap.get(tok);
    if (dictId !== undefined) {
      if (dictId <= MAX_SHORT_DICT_ID) {
        writer.writeByte(dictId);
      } else if (dictId <= MAX_EXT_DICT_ID) {
        const adj = dictId - 128;
        writer.writeByte(0x80 | ((adj >> 8) & 0x3f));
        writer.writeByte(adj & 0xff);
      } else {
        writer.writeByte(OP_LARGE_DICT_REF);
        writer.writeVarint(dictId);
      }
      dictRefCount++;
    } else {
      const raw = freqMap.get(tok)!.bytes;
      if (raw.length >= 1 && raw.length <= MAX_SHORT_LITERAL_LEN) {
        writer.writeByte(0xc0 | (raw.length - 1));
        writer.writeBytes(raw);
      } else {
        writer.writeByte(OP_LONG_LITERAL);
        writer.writeVarint(raw.length);
        writer.writeBytes(raw);
      }
      literalCount++;
    }

    registerTrigram(idx);
    idx++;
  }

  const outBytes = writer.toUint8Array();
  const streamBytes = outBytes.length - streamStart;

  return {
    bytes: outBytes,
    stats: {
      mode,
      originalBytes: originalBytes.length,
      compressedBytes: outBytes.length,
      headerBytes,
      dictionaryBytes,
      streamBytes,
      totalTokens: tokens.length,
      dictionaryCount: dictEntries.length,
      dictRefCount,
      seqRefCount,
      seqTokensCovered,
      literalCount,
      topEntries: topEntries.slice(0, 40),
      timeMs: performance.now() - startTime,
    },
  };
}

/**
 * Decompresses a CLD1 byte stream back into the exact original bytes.
 */
export function decodeLossless(compressedBytes: Uint8Array): DecodeResult {
  const startTime = performance.now();

  if (!isCljsonFormat(compressedBytes)) {
    throw new Error('Formato inválido: cabeçalho CLD1 não encontrado.');
  }

  const reader = new ByteReader(compressedBytes);
  reader.readSlice(4); // MAGIC
  const version = reader.readByte();
  if (version !== FORMAT_VERSION) {
    throw new Error(`Versão não suportada: ${version}.`);
  }

  const modeByte = reader.readByte();
  const expectedLength = reader.readVarint();

  if (modeByte === MODE_RAW) {
    const raw = reader.readSlice(expectedLength).slice();
    return {
      bytes: raw,
      mode: 'raw',
      dictionaryCount: 0,
      dictRefCount: 0,
      seqRefCount: 0,
      literalCount: 0,
      timeMs: performance.now() - startTime,
    };
  }

  const mode: CodecMode = modeByte === MODE_JSON ? 'json' : 'text';

  const dictCount = reader.readVarint();
  const dict: Uint8Array[] = new Array(dictCount);
  for (let i = 0; i < dictCount; i++) {
    const entryLen = reader.readVarint();
    dict[i] = reader.readSlice(entryLen);
  }

  const totalTokens = reader.readVarint();
  const emitted: Uint8Array[] = [];
  let totalOutputBytes = 0;
  let dictRefCount = 0;
  let seqRefCount = 0;
  let literalCount = 0;

  while (emitted.length < totalTokens) {
    const op = reader.readByte();

    if (op <= MAX_SHORT_DICT_ID) {
      const entry = dict[op];
      if (!entry) throw new Error(`Referência de dicionário inválida: ${op}.`);
      emitted.push(entry);
      totalOutputBytes += entry.length;
      dictRefCount++;
    } else if (op <= 0xbf) {
      const next = reader.readByte();
      const id = 128 + (((op & 0x3f) << 8) | next);
      const entry = dict[id];
      if (!entry) throw new Error(`Referência estendida inválida: ${id}.`);
      emitted.push(entry);
      totalOutputBytes += entry.length;
      dictRefCount++;
    } else if (op <= 0xdf) {
      const len = (op & 0x1f) + 1;
      const slice = reader.readSlice(len);
      emitted.push(slice);
      totalOutputBytes += slice.length;
      literalCount++;
    } else if (op === OP_LONG_LITERAL) {
      const len = reader.readVarint();
      const slice = reader.readSlice(len);
      emitted.push(slice);
      totalOutputBytes += slice.length;
      literalCount++;
    } else if (op === OP_SEQ_REF) {
      const dist = reader.readVarint();
      const len = reader.readVarint();
      if (dist === 0 || dist > emitted.length) {
        throw new Error(`Distância de referência de sequência inválida: ${dist}.`);
      }
      const startPos = emitted.length - dist;
      for (let k = 0; k < len; k++) {
        const refToken = emitted[startPos + k];
        if (!refToken) throw new Error('Índice fora dos limites na cópia de sequência.');
        emitted.push(refToken);
        totalOutputBytes += refToken.length;
      }
      seqRefCount++;
    } else if (op === OP_LARGE_DICT_REF) {
      const id = reader.readVarint();
      const entry = dict[id];
      if (!entry) throw new Error(`Referência grande inválida: ${id}.`);
      emitted.push(entry);
      totalOutputBytes += entry.length;
      dictRefCount++;
    } else {
      throw new Error(`Opcode desconhecido: 0x${op.toString(16)}.`);
    }
  }

  if (reader.remaining !== 0) {
    throw new Error('Bytes excedentes inesperados ao final do arquivo.');
  }

  const out = new Uint8Array(totalOutputBytes);
  let writePos = 0;
  for (let i = 0; i < emitted.length; i++) {
    const chunk = emitted[i];
    out.set(chunk, writePos);
    writePos += chunk.length;
  }

  return {
    bytes: out,
    mode,
    dictionaryCount: dictCount,
    dictRefCount,
    seqRefCount,
    literalCount,
    timeMs: performance.now() - startTime,
  };
}
