/**
 * Calcula o hash SHA-256 hexadecimal (minúsculas, 64 caracteres) usando a Web Crypto API.
 * Funciona em navegadores modernos, Web Workers, Node.js e Bun sem dependência de DOM.
 */
export declare function sha256Hex(bytes: Uint8Array): Promise<string>;
/**
 * Comparação exata byte a byte entre dois Uint8Array.
 */
export declare function bytesEqual(a: Uint8Array, b: Uint8Array): boolean;
/**
 * Mede o tamanho real em bytes UTF-8 sem alocar um Uint8Array temporário.
 * Mantém paridade exata com TextEncoder.encode(text).byteLength (incluindo
 * pares substitutos de 4 bytes e substitutos isolados convertidos para U+FFFD = 3 bytes).
 */
export declare function measureUtf8Bytes(text: string, maxBytes?: number): {
    bytes: number;
    exceeded: boolean;
};
