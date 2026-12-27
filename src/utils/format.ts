export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes.toLocaleString('pt-BR')} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB`;
}

export function formatExactBytes(bytes: number): string {
  return `${bytes.toLocaleString('pt-BR')} bytes`;
}

export { measureUtf8Bytes } from '../core/hash';

export function formatMs(ms: number): string {
  if (ms < 0.01) return '< 0,01 ms';
  return `${ms.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ms`;
}

export function formatPercent(value: number): string {
  return `${value.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

export function formatRatio(original: number, compressed: number): string {
  if (original === 0) return '—';
  const ratio = original / compressed;
  return `${ratio.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}x`;
}

export function savingsPercent(original: number, compressed: number): number {
  if (original === 0) return 0;
  return ((original - compressed) / original) * 100;
}

export function formatSavingsLabel(original: number, compressed: number): string {
  if (original === 0) return '0,0%';
  const pct = savingsPercent(original, compressed);
  if (pct >= 0) {
    return `${formatPercent(pct)} menor`;
  }
  return `${formatPercent(Math.abs(pct))} maior`;
}

export function formatTokenPreview(token: string): string {
  return token
    .replace(/\\/g, '\\\\')
    .replace(/\r/g, '\\r')
    .replace(/\n/g, '\\n')
    .replace(/\t/g, '\\t');
}

export function sanitizeFilename(filename: string): string {
  // Remove ASCII control characters (0x00-0x1F, 0x7F) and path separators/reserved characters
  const cleaned = filename
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .replace(/[\\/]/g, '_')
    .replace(/[:*?"<>|]/g, '_')
    .replace(/\.\.+/g, '.')
    .replace(/^[\s.]+|[\s.]+$/g, '')
    .slice(0, 120);

  return cleaned.length > 0 ? cleaned : 'arquivo';
}

export function downloadBytes(
  bytes: Uint8Array,
  filename: string,
  mimeType = 'application/octet-stream'
): void {
  const safeName = sanitizeFilename(filename);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  let revoked = false;
  const revoke = () => {
    if (revoked) return;
    revoked = true;
    URL.revokeObjectURL(url);
    window.removeEventListener('pagehide', revoke);
  };

  window.addEventListener('pagehide', revoke, { once: true });
  const a = document.createElement('a');
  a.href = url;
  a.download = safeName;
  a.rel = 'noopener';
  try {
    document.body.appendChild(a);
    a.click();
  } finally {
    if (a.parentNode) {
      a.parentNode.removeChild(a);
    }
    setTimeout(revoke, 250);
  }
}
