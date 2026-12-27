import { CodecSecurityError } from './cld1';

/**
 * Calcula o hash SHA-256 hexadecimal (minúsculas, 64 caracteres) usando a Web Crypto API.
 * Funciona em navegadores modernos, Web Workers, Node.js e Bun sem dependência de DOM.
 */
export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  if (typeof globalThis.crypto?.subtle?.digest !== 'function') {
    throw new CodecSecurityError(
      'CRYPTO_UNAVAILABLE',
      'Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.'
    );
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', copy.buffer);
  const hashArray = new Uint8Array(hashBuffer);
  let hex = '';
  for (let i = 0; i < hashArray.length; i++) {
    hex += hashArray[i].toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * Comparação exata byte a byte entre dois Uint8Array.
 */
export function bytesEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Mede o tamanho real em bytes UTF-8 sem alocar um Uint8Array temporário.
 * Mantém paridade exata com TextEncoder.encode(text).byteLength (incluindo
 * pares substitutos de 4 bytes e substitutos isolados convertidos para U+FFFD = 3 bytes).
 */
export function measureUtf8Bytes(
  text: string,
  maxBytes?: number
): { bytes: number; exceeded: boolean } {
  // Cada unidade UTF-16 produz ao menos 1 byte UTF-8 (BMP: 1-3; par substituto: 4/2; isolado: 3).
  if (maxBytes !== undefined && text.length > maxBytes) {
    return { bytes: text.length, exceeded: true };
  }

  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code <= 0x7f) {
      bytes += 1;
    } else if (code <= 0x7ff) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      if (i + 1 < text.length) {
        const next = text.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          bytes += 4;
          i++;
        } else {
          bytes += 3;
        }
      } else {
        bytes += 3;
      }
    } else {
      bytes += 3;
    }

    if (maxBytes !== undefined && bytes > maxBytes) {
      return { bytes, exceeded: true };
    }
  }

  return { bytes, exceeded: false };
}
