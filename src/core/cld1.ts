import { sha256BytesSync } from './sha256Sync';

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
  version?: 1 | 2;
  originalBytes: number;
  compressedBytes: number;
  headerBytes: number;
  dictionaryBytes: number;
  streamBytes: number;
  checksumBytes?: number;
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
  version: 1 | 2;
  checksumVerified: boolean;
  dictionaryCount: number;
  dictRefCount: number;
  seqRefCount: number;
  literalCount: number;
  timeMs: number;
}

export const CODEC_LIMITS = Object.freeze({
  MAX_DECODED_BYTES: 64 * 1024 * 1024, // 64 MiB
  MAX_DICT_ENTRIES: 65_536,
  MAX_TOKEN_BYTES: 1 * 1024 * 1024, // 1 MiB
  MAX_TOTAL_TOKENS: 2_000_000,
  MAX_SEQ_LEN: 65_536,
  MAX_VARINT_BYTES: 5,
  MAX_SEQ_WINDOW: 4096,
});

export class CodecSecurityError extends Error {
  public readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'CodecSecurityError';
    this.code = code;
    Object.setPrototypeOf(this, CodecSecurityError.prototype);
  }
}

const MAGIC = new Uint8Array([0x43, 0x4c, 0x44, 0x31]); // "CLD1"
const FORMAT_VERSION_V1 = 1;
const FORMAT_VERSION_V2 = 2;
export const CLD1_CHECKSUM_BYTES = 32; // SHA-256 em rodapé (32 bytes) no v2
const MODE_RAW = 0x00;
const MODE_JSON = 0x01;
const MODE_TEXT = 0x02;

const MAX_SHORT_DICT_ID = 127; // 0x00..0x7F -> 1 byte
const MAX_EXT_DICT_ID = 128 + 0x3fff; // 0x80..0xBF + 1 byte -> 16511 (2 bytes)
const MAX_SHORT_LITERAL_LEN = 32; // 0xC0..0xDF -> 1..32 bytes
const OP_LONG_LITERAL = 0xe0;
const OP_SEQ_REF = 0xe1;
const OP_LARGE_DICT_REF = 0xe2;

const SEQ_WINDOW = CODEC_LIMITS.MAX_SEQ_WINDOW;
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
    if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) {
      throw new CodecSecurityError('VARINT_OUT_OF_RANGE', 'Valor varint fora do intervalo uint32.');
    }
    let v = value >>> 0;
    this.ensure(CODEC_LIMITS.MAX_VARINT_BYTES);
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
      throw new CodecSecurityError('TRUNCATED_INPUT', 'Fim inesperado do fluxo comprimido.');
    }
    return this.buf[this.offset++];
  }

  readSlice(length: number): Uint8Array {
    if (!Number.isInteger(length) || length < 0 || length > this.remaining) {
      throw new CodecSecurityError('TRUNCATED_INPUT', 'Dados truncados no arquivo comprimido.');
    }
    const view = this.buf.subarray(this.offset, this.offset + length);
    this.offset += length;
    return view;
  }

  readVarint(): number {
    let result = 0;
    let shift = 0;
    for (let i = 0; i < CODEC_LIMITS.MAX_VARINT_BYTES; i++) {
      const byte = this.readByte();
      if (i === CODEC_LIMITS.MAX_VARINT_BYTES - 1) {
        if ((byte & 0x80) !== 0) {
          throw new CodecSecurityError('VARINT_OVERFLOW', 'Varint excede o limite de 5 bytes.');
        }
        if ((byte & 0xf0) !== 0) {
          throw new CodecSecurityError('VARINT_OVERFLOW', 'Varint excede o limite de 32 bits sem sinal.');
        }
      }
      if ((byte & 0x80) === 0 && i > 0 && byte === 0) {
        throw new CodecSecurityError('VARINT_NON_CANONICAL', 'Varint não-canônico detectado (zeros à esquerda).');
      }
      result |= (byte & 0x7f) << shift;
      if ((byte & 0x80) === 0) {
        return result >>> 0;
      }
      shift += 7;
    }
    throw new CodecSecurityError('VARINT_INVALID', 'Valor varint inválido no arquivo comprimido.');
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

function splitTokenUtf8Safe(token: string, maxBytes: number): string[] {
  const fullBytes = textEncoder.encode(token);
  if (fullBytes.length <= maxBytes) return [token];
  const parts: string[] = [];
  let start = 0;
  let byteCount = 0;
  let i = 0;
  while (i < token.length) {
    const code = token.codePointAt(i)!;
    const charLen = code > 0xffff ? 2 : 1;
    const utf8Len = code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
    if (byteCount + utf8Len > maxBytes && i > start) {
      parts.push(token.slice(start, i));
      start = i;
      byteCount = 0;
    }
    byteCount += utf8Len;
    i += charLen;
  }
  if (start < token.length) {
    parts.push(token.slice(start));
  }
  return parts;
}

/**
 * Compresses arbitrary bytes with our lossless dictionary + token-sequence
 * reference format (CLD1). Preserves every single bit identically.
 */
export function encodeLossless(originalBytes: Uint8Array): EncodeResult {
  if (originalBytes.byteLength > CODEC_LIMITS.MAX_DECODED_BYTES) {
    throw new CodecSecurityError(
      'INPUT_LIMIT_EXCEEDED',
      `Entrada excede o limite máximo permitido (${CODEC_LIMITS.MAX_DECODED_BYTES} bytes).`
    );
  }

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

  const checksum = sha256BytesSync(originalBytes);

  const encodeRawFallback = (): EncodeResult => {
    const writer = new ByteWriter(6 + originalBytes.length + CLD1_CHECKSUM_BYTES);
    writer.writeBytes(MAGIC);
    writer.writeByte(FORMAT_VERSION_V2);
    writer.writeByte(MODE_RAW);
    writer.writeVarint(originalBytes.length);
    writer.writeBytes(originalBytes);
    writer.writeBytes(checksum);
    const out = writer.toUint8Array();
    return {
      bytes: out,
      stats: {
        mode: 'raw',
        version: 2,
        originalBytes: originalBytes.length,
        compressedBytes: out.length,
        headerBytes: out.length - originalBytes.length - CLD1_CHECKSUM_BYTES,
        dictionaryBytes: 0,
        streamBytes: originalBytes.length,
        checksumBytes: CLD1_CHECKSUM_BYTES,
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
  };

  // Fallback for non-UTF-8 binary content: store raw bytes losslessly
  if (text === null) {
    return encodeRawFallback();
  }

  const mode = detectMode(text);
  const rawTokens = mode === 'json' ? tokenizeJsonLossless(text) : tokenizeTextLossless(text);

  // Enforce MAX_TOKEN_BYTES safely without losing a single character or splitting surrogate pairs
  const tokens: string[] = [];
  for (let i = 0; i < rawTokens.length; i++) {
    const tok = rawTokens[i];
    if (tok.length === 0) continue;
    // Fast check: worst-case UTF-8 expansion for UTF-16 code unit is 3 bytes
    if (tok.length * 3 <= CODEC_LIMITS.MAX_TOKEN_BYTES) {
      tokens.push(tok);
    } else {
      const parts = splitTokenUtf8Safe(tok, CODEC_LIMITS.MAX_TOKEN_BYTES);
      for (let p = 0; p < parts.length; p++) {
        tokens.push(parts[p]);
      }
    }
  }

  if (tokens.length > CODEC_LIMITS.MAX_TOTAL_TOKENS) {
    return encodeRawFallback();
  }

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
    if (info.count < 2 || info.bytes.length === 0 || info.bytes.length > CODEC_LIMITS.MAX_TOKEN_BYTES) {
      continue;
    }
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
  for (let i = 0; i < candidates.length && dictEntries.length < CODEC_LIMITS.MAX_DICT_ENTRIES; i++) {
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
  const writer = new ByteWriter(Math.max(256, originalBytes.length) + CLD1_CHECKSUM_BYTES);
  writer.writeBytes(MAGIC);
  writer.writeByte(FORMAT_VERSION_V2);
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

          // Match as many consecutive tokens as identical (capped at MAX_SEQ_LEN)
          let matchLen = 0;
          let sumCost = 0;
          const maxCheck = Math.min(tokens.length - idx, CODEC_LIMITS.MAX_SEQ_LEN);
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

  const streamEnd = writer.length;
  const streamBytes = streamEnd - streamStart;

  // Rodapé CLD1 v2: SHA-256 (32 bytes) dos bytes originais para verificação autossuficiente
  writer.writeBytes(checksum);
  const outBytes = writer.toUint8Array();

  return {
    bytes: outBytes,
    stats: {
      mode,
      version: 2,
      originalBytes: originalBytes.length,
      compressedBytes: outBytes.length,
      headerBytes,
      dictionaryBytes,
      streamBytes,
      checksumBytes: CLD1_CHECKSUM_BYTES,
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
 * Decompresses a CLD1 byte stream back into the exact original bytes,
 * strictly enforcing CODEC_LIMITS to prevent decompression bombs and OOM.
 */
export function decodeLossless(compressedBytes: Uint8Array): DecodeResult {
  const startTime = performance.now();

  if (!isCljsonFormat(compressedBytes)) {
    throw new CodecSecurityError('INVALID_MAGIC', 'Formato inválido: cabeçalho CLD1 não encontrado.');
  }

  const versionByte = compressedBytes[4];
  if (versionByte !== FORMAT_VERSION_V1 && versionByte !== FORMAT_VERSION_V2) {
    throw new CodecSecurityError('UNSUPPORTED_VERSION', `Versão não suportada: ${versionByte}.`);
  }
  const version: 1 | 2 = versionByte === FORMAT_VERSION_V2 ? 2 : 1;

  let expectedChecksum: Uint8Array | null = null;
  let bodyBytes = compressedBytes;
  if (version === 2) {
    if (compressedBytes.byteLength < 6 + CLD1_CHECKSUM_BYTES) {
      throw new CodecSecurityError(
        'TRUNCATED_INPUT',
        'Arquivo CLD1 v2 truncado: rodapé SHA-256 de 32 bytes ausente.'
      );
    }
    const footerOffset = compressedBytes.byteLength - CLD1_CHECKSUM_BYTES;
    expectedChecksum = compressedBytes.subarray(footerOffset);
    bodyBytes = compressedBytes.subarray(0, footerOffset);
  }

  const verifyChecksumIfPresent = (decodedBytes: Uint8Array): boolean => {
    if (!expectedChecksum) return false;
    const actualChecksum = sha256BytesSync(decodedBytes);
    let diff = 0;
    for (let i = 0; i < CLD1_CHECKSUM_BYTES; i++) {
      diff |= actualChecksum[i] ^ expectedChecksum[i];
    }
    if (diff !== 0) {
      throw new CodecSecurityError(
        'CHECKSUM_MISMATCH',
        'Checksum SHA-256 embutido não corresponde ao conteúdo descomprimido.'
      );
    }
    return true;
  };

  const reader = new ByteReader(bodyBytes);
  reader.readSlice(4); // MAGIC
  reader.readByte(); // VERSION (já validado acima)

  const modeByte = reader.readByte();
  if (modeByte !== MODE_RAW && modeByte !== MODE_JSON && modeByte !== MODE_TEXT) {
    throw new CodecSecurityError(
      'INVALID_MODE',
      `Modo de compressão inválido: 0x${modeByte.toString(16).padStart(2, '0')}.`
    );
  }

  const expectedLength = reader.readVarint();
  if (expectedLength > CODEC_LIMITS.MAX_DECODED_BYTES) {
    throw new CodecSecurityError(
      'OUTPUT_LIMIT_EXCEEDED',
      `Tamanho declarado (${expectedLength} bytes) excede o limite máximo permitido (${CODEC_LIMITS.MAX_DECODED_BYTES} bytes).`
    );
  }

  if (modeByte === MODE_RAW) {
    if (expectedLength !== reader.remaining) {
      throw new CodecSecurityError(
        expectedLength > reader.remaining ? 'TRUNCATED_INPUT' : 'TRAILING_BYTES',
        'Tamanho declarado em modo bruto não corresponde ao restante do arquivo.'
      );
    }
    const raw = reader.readSlice(expectedLength).slice();
    if (reader.remaining !== 0) {
      throw new CodecSecurityError('TRAILING_BYTES', 'Bytes excedentes inesperados ao final do arquivo.');
    }
    const checksumVerified = verifyChecksumIfPresent(raw);
    return {
      bytes: raw,
      mode: 'raw',
      version,
      checksumVerified,
      dictionaryCount: 0,
      dictRefCount: 0,
      seqRefCount: 0,
      literalCount: 0,
      timeMs: performance.now() - startTime,
    };
  }

  const mode: CodecMode = modeByte === MODE_JSON ? 'json' : 'text';

  const dictCount = reader.readVarint();
  if (dictCount > CODEC_LIMITS.MAX_DICT_ENTRIES) {
    throw new CodecSecurityError(
      'DICT_LIMIT_EXCEEDED',
      `Quantidade de entradas no dicionário (${dictCount}) excede o limite máximo permitido (${CODEC_LIMITS.MAX_DICT_ENTRIES}).`
    );
  }
  if (dictCount > reader.remaining) {
    throw new CodecSecurityError(
      'TRUNCATED_INPUT',
      'Dicionário truncado: número de entradas excede os bytes disponíveis.'
    );
  }

  const dict: Uint8Array[] = new Array(dictCount);
  for (let i = 0; i < dictCount; i++) {
    const entryLen = reader.readVarint();
    if (entryLen === 0 || entryLen > CODEC_LIMITS.MAX_TOKEN_BYTES) {
      throw new CodecSecurityError(
        'INVALID_DICT_ENTRY',
        `Tamanho de entrada do dicionário fora dos limites permitidos (${entryLen} bytes).`
      );
    }
    dict[i] = reader.readSlice(entryLen);
  }

  const totalTokens = reader.readVarint();
  if (totalTokens > CODEC_LIMITS.MAX_TOTAL_TOKENS) {
    throw new CodecSecurityError(
      'TOKEN_LIMIT_EXCEEDED',
      `Quantidade de tokens declarada (${totalTokens}) excede o limite máximo permitido (${CODEC_LIMITS.MAX_TOTAL_TOKENS}).`
    );
  }
  if (totalTokens > expectedLength) {
    throw new CodecSecurityError(
      'INVALID_TOKEN_COUNT',
      'Quantidade de tokens declarada é inconsistente com o tamanho original esperado.'
    );
  }

  const maxOutputBytes = expectedLength;
  const emitted: Uint8Array[] = [];
  let totalOutputBytes = 0;
  let dictRefCount = 0;
  let seqRefCount = 0;
  let literalCount = 0;

  while (emitted.length < totalTokens) {
    const op = reader.readByte();

    if (op <= MAX_SHORT_DICT_ID) {
      if (op >= dict.length) {
        throw new CodecSecurityError('INVALID_DICT_REF', `Referência de dicionário inválida: ${op}.`);
      }
      const entry = dict[op];
      if (totalOutputBytes + entry.length > maxOutputBytes) {
        throw new CodecSecurityError('OUTPUT_LIMIT_EXCEEDED', 'Saída descomprimida excede o tamanho declarado.');
      }
      emitted.push(entry);
      totalOutputBytes += entry.length;
      dictRefCount++;
    } else if (op <= 0xbf) {
      const next = reader.readByte();
      const id = 128 + (((op & 0x3f) << 8) | next);
      if (id >= dict.length) {
        throw new CodecSecurityError('INVALID_DICT_REF', `Referência estendida inválida: ${id}.`);
      }
      const entry = dict[id];
      if (totalOutputBytes + entry.length > maxOutputBytes) {
        throw new CodecSecurityError('OUTPUT_LIMIT_EXCEEDED', 'Saída descomprimida excede o tamanho declarado.');
      }
      emitted.push(entry);
      totalOutputBytes += entry.length;
      dictRefCount++;
    } else if (op <= 0xdf) {
      const len = (op & 0x1f) + 1;
      if (totalOutputBytes + len > maxOutputBytes) {
        throw new CodecSecurityError('OUTPUT_LIMIT_EXCEEDED', 'Saída descomprimida excede o tamanho declarado.');
      }
      const slice = reader.readSlice(len);
      emitted.push(slice);
      totalOutputBytes += slice.length;
      literalCount++;
    } else if (op === OP_LONG_LITERAL) {
      const len = reader.readVarint();
      if (len === 0 || len > CODEC_LIMITS.MAX_TOKEN_BYTES) {
        throw new CodecSecurityError(
          'INVALID_LITERAL_LEN',
          `Tamanho de literal longo fora dos limites permitidos (${len} bytes).`
        );
      }
      if (totalOutputBytes + len > maxOutputBytes) {
        throw new CodecSecurityError('OUTPUT_LIMIT_EXCEEDED', 'Saída descomprimida excede o tamanho declarado.');
      }
      const slice = reader.readSlice(len);
      emitted.push(slice);
      totalOutputBytes += slice.length;
      literalCount++;
    } else if (op === OP_SEQ_REF) {
      const dist = reader.readVarint();
      const len = reader.readVarint();
      if (dist === 0 || dist > emitted.length || dist > CODEC_LIMITS.MAX_SEQ_WINDOW) {
        throw new CodecSecurityError(
          'INVALID_SEQUENCE_REF',
          `Distância de referência de sequência inválida: ${dist}.`
        );
      }
      if (len === 0 || len > CODEC_LIMITS.MAX_SEQ_LEN) {
        throw new CodecSecurityError(
          'INVALID_SEQUENCE_LEN',
          `Comprimento de referência de sequência fora dos limites permitidos: ${len}.`
        );
      }
      if (emitted.length + len > totalTokens) {
        throw new CodecSecurityError(
          'TOKEN_LIMIT_EXCEEDED',
          'Referência de sequência excede a quantidade total de tokens declarada.'
        );
      }
      const startPos = emitted.length - dist;
      for (let k = 0; k < len; k++) {
        const refToken = emitted[startPos + k];
        if (!refToken) {
          throw new CodecSecurityError(
            'INVALID_SEQUENCE_REF',
            'Índice fora dos limites na cópia de sequência.'
          );
        }
        if (totalOutputBytes + refToken.length > maxOutputBytes) {
          throw new CodecSecurityError(
            'OUTPUT_LIMIT_EXCEEDED',
            'Saída descomprimida excede o tamanho declarado durante cópia de sequência.'
          );
        }
        emitted.push(refToken);
        totalOutputBytes += refToken.length;
      }
      seqRefCount++;
    } else if (op === OP_LARGE_DICT_REF) {
      const id = reader.readVarint();
      if (id <= MAX_EXT_DICT_ID || id >= dict.length) {
        throw new CodecSecurityError('INVALID_DICT_REF', `Referência grande inválida: ${id}.`);
      }
      const entry = dict[id];
      if (totalOutputBytes + entry.length > maxOutputBytes) {
        throw new CodecSecurityError('OUTPUT_LIMIT_EXCEEDED', 'Saída descomprimida excede o tamanho declarado.');
      }
      emitted.push(entry);
      totalOutputBytes += entry.length;
      dictRefCount++;
    } else {
      throw new CodecSecurityError('UNKNOWN_OPCODE', `Opcode desconhecido: 0x${op.toString(16)}.`);
    }
  }

  if (reader.remaining !== 0) {
    throw new CodecSecurityError('TRAILING_BYTES', 'Bytes excedentes inesperados ao final do arquivo.');
  }

  if (totalOutputBytes !== expectedLength) {
    throw new CodecSecurityError(
      'LENGTH_MISMATCH',
      `Tamanho descomprimido (${totalOutputBytes} bytes) diverge do tamanho declarado (${expectedLength} bytes).`
    );
  }

  const out = new Uint8Array(totalOutputBytes);
  let writePos = 0;
  for (let i = 0; i < emitted.length; i++) {
    const chunk = emitted[i];
    out.set(chunk, writePos);
    writePos += chunk.length;
  }

  const checksumVerified = verifyChecksumIfPresent(out);

  return {
    bytes: out,
    mode,
    version,
    checksumVerified,
    dictionaryCount: dictCount,
    dictRefCount,
    seqRefCount,
    literalCount,
    timeMs: performance.now() - startTime,
  };
}
