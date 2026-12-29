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
export declare const CODEC_LIMITS: Readonly<{
    MAX_DECODED_BYTES: number;
    MAX_DICT_ENTRIES: 65536;
    MAX_TOKEN_BYTES: number;
    MAX_TOTAL_TOKENS: 2000000;
    MAX_SEQ_LEN: 65536;
    MAX_VARINT_BYTES: 5;
    MAX_SEQ_WINDOW: 4096;
}>;
export declare class CodecSecurityError extends Error {
    readonly code: string;
    constructor(code: string, message: string);
}
export declare const CLD1_CHECKSUM_BYTES = 32;
export declare function isCljsonFormat(bytes: Uint8Array): boolean;
/**
 * Compresses arbitrary bytes with our lossless dictionary + token-sequence
 * reference format (CLD1). Preserves every single bit identically.
 */
export declare function encodeLossless(originalBytes: Uint8Array): EncodeResult;
/**
 * Decompresses a CLD1 byte stream back into the exact original bytes,
 * strictly enforcing CODEC_LIMITS to prevent decompression bombs and OOM.
 */
export declare function decodeLossless(compressedBytes: Uint8Array): DecodeResult;
