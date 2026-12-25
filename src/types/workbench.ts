import type { EncodeStats, CodecMode } from '../compression/losslessCodec';

export interface GzipComparisonResult {
  supported: boolean;
  error?: string;
  compressedBytes?: number;
  bytes?: Uint8Array;
  compressTimeMs?: number;
  decompressTimeMs?: number;
  sha256Restored?: string;
  identical?: boolean;
}

export interface CompressionRunResult {
  sourceName: string;
  originalBytes: Uint8Array;
  originalText: string | null;
  compressedBytes: Uint8Array;
  restoredBytes: Uint8Array;
  restoredText: string | null;
  encodeStats: EncodeStats;
  decodeTimeMs: number;
  sha256Original: string;
  sha256Restored: string;
  isIdentical: boolean;
  gzip: GzipComparisonResult;
  executedAt: string;
}

export interface StandaloneDecompressResult {
  fileName: string;
  compressedSize: number;
  restoredBytes: Uint8Array;
  restoredText: string | null;
  restoredSha256: string;
  mode: CodecMode;
  dictionaryCount: number;
  dictRefCount: number;
  seqRefCount: number;
  literalCount: number;
  decodeTimeMs: number;
}
