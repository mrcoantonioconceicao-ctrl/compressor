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

export function downloadBytes(bytes: Uint8Array, filename: string, mimeType = 'application/octet-stream'): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
