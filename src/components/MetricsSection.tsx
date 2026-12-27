import { AlertTriangle, CheckCircle2, Copy, Download, Check } from 'lucide-react';
import { useState } from 'react';
import type { CompressionRunResult } from '../types/workbench';
import {
  downloadBytes,
  formatBytes,
  formatExactBytes,
  formatMs,
  formatPercent,
  formatRatio,
  formatSavingsLabel,
  savingsPercent,
} from '../utils/format';

interface MetricsSectionProps {
  result: CompressionRunResult;
}

function getBaseFilename(name: string): string {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return name;
  return name.slice(0, dot);
}

function getExtension(name: string, mode: 'json' | 'text' | 'raw'): string {
  if (mode === 'raw') {
    const dot = name.lastIndexOf('.');
    if (dot > 0) {
      const ext = name.slice(dot).toLowerCase();
      if (ext !== '.txt' && ext !== '.json') return name.slice(dot);
    }
    return '.bin';
  }
  const dot = name.lastIndexOf('.');
  if (dot > 0) return name.slice(dot);
  return mode === 'json' ? '.json' : '.txt';
}

export function MetricsSection({ result }: MetricsSectionProps) {
  const [copiedHash, setCopiedHash] = useState<'orig' | 'rest' | null>(null);

  const {
    sourceName,
    encodeStats,
    decodeTimeMs,
    sha256Original,
    sha256Restored,
    isIdentical,
    gzip,
    compressedBytes,
    restoredBytes,
  } = result;

  const origSize = encodeStats.originalBytes;
  const customSize = encodeStats.compressedBytes;
  const gzipSize = gzip.compressedBytes ?? null;

  const maxBarSize = Math.max(origSize, customSize, gzipSize ?? 0, 1);
  const origBarPct = (origSize / maxBarSize) * 100;
  const customBarPct = (customSize / maxBarSize) * 100;
  const gzipBarPct = gzipSize !== null ? (gzipSize / maxBarSize) * 100 : 0;

  const customTotalMs = encodeStats.timeMs + decodeTimeMs;
  const baseName = getBaseFilename(sourceName || 'dados');
  const originalExt = getExtension(sourceName || 'dados', encodeStats.mode);

  const handleCopyHash = async (which: 'orig' | 'rest', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedHash(which);
      setTimeout(() => setCopiedHash(null), 1600);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <section id="comparacao" className="scroll-mt-20 space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#101828]">
            Métricas medidas e verificação
          </h2>
          <p className="mt-1 text-sm text-[#475467]">
            Todos os tamanhos, taxas e tempos abaixo foram medidos neste navegador em{' '}
            <span className="tabular-nums text-[#101828]">{result.executedAt}</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              downloadBytes(compressedBytes, `${baseName}.cljson`, 'application/octet-stream')
            }
            className="inline-flex items-center gap-2 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Baixar comprimido (.cljson)
          </button>
          <button
            type="button"
            onClick={() =>
              downloadBytes(
                restoredBytes,
                `${baseName}-restaurado${originalExt}`,
                encodeStats.mode === 'json'
                  ? 'application/json;charset=utf-8'
                  : encodeStats.mode === 'raw'
                    ? 'application/octet-stream'
                    : 'text/plain;charset=utf-8'
              )
            }
            className="inline-flex items-center gap-2 rounded-md border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Baixar restaurado
          </button>
          {gzip.supported && gzip.bytes && (
            <button
              type="button"
              onClick={() =>
                downloadBytes(gzip.bytes!, `${baseName}${originalExt}.gz`, 'application/gzip')
              }
              className="inline-flex items-center gap-2 rounded-md border border-[#D0D5DD] bg-white px-3.5 py-2 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Baixar gzip (.gz)
            </button>
          )}
        </div>
      </div>

      {/* Round-trip SHA-256 verification strip */}
      <div
        className={`rounded-lg border px-5 py-4 ${
          isIdentical
            ? 'border-[#BBF7D0] bg-[#F0FDF4]'
            : 'border-[#FECACA] bg-[#FEF2F2]'
        }`}
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            {isIdentical ? (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]" aria-hidden="true" />
            ) : (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]" aria-hidden="true" />
            )}
            <div>
              <p
                className={`text-sm font-semibold ${
                  isIdentical ? 'text-[#14532D]' : 'text-[#7F1D1D]'
                }`}
              >
                Round-trip SHA-256: {isIdentical ? 'idêntico' : 'diferente'}
              </p>
              <p className={`mt-0.5 text-xs ${isIdentical ? 'text-[#166534]' : 'text-[#991B1B]'}`}>
                {isIdentical
                  ? `Os ${formatExactBytes(origSize)} originais e os ${formatExactBytes(
                      restoredBytes.length
                    )} restaurados possuem exatamente os mesmos bits.`
                  : 'O conteúdo restaurado divergiu do original na comparação bit a bit.'}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs lg:min-w-[490px]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-[#344054] shrink-0">Original</span>
              <div className="flex items-center gap-1.5 min-w-0">
                <code className="font-mono text-[11px] text-[#101828] truncate tabular-nums">
                  {sha256Original}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyHash('orig', sha256Original)}
                  className="p-1 text-[#475467] hover:text-[#101828] rounded focus-visible:outline-2 focus-visible:outline-[#1D4ED8] shrink-0"
                  title="Copiar hash SHA-256 original"
                  aria-label="Copiar hash SHA-256 original"
                >
                  {copiedHash === 'orig' ? (
                    <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-[#344054] shrink-0">Restaurado</span>
              <div className="flex items-center gap-1.5 min-w-0">
                <code className="font-mono text-[11px] text-[#101828] truncate tabular-nums">
                  {sha256Restored}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyHash('rest', sha256Restored)}
                  className="p-1 text-[#475467] hover:text-[#101828] rounded focus-visible:outline-2 focus-visible:outline-[#1D4ED8] shrink-0"
                  title="Copiar hash SHA-256 restaurado"
                  aria-label="Copiar hash SHA-256 restaurado"
                >
                  {copiedHash === 'rest' ? (
                    <Check className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key metrics strip (single flat bordered surface, divided by hairlines) */}
      <div className="grid grid-cols-1 divide-y divide-[#E4E7EC] rounded-lg border border-[#E4E7EC] bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        <div className="p-5 sm:border-b sm:border-[#E4E7EC] lg:border-b-0">
          <p className="text-xs font-medium text-[#475467]">Tamanho original</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#101828] tabular-nums">
            {formatBytes(origSize)}
          </p>
          <p className="mt-1 text-xs text-[#667085] tabular-nums">
            {formatExactBytes(origSize)}
          </p>
        </div>

        <div className="p-5 sm:border-b sm:border-l sm:border-[#E4E7EC] lg:border-b-0 lg:border-l-0">
          <p className="text-xs font-medium text-[#475467]">Dicionário + referências</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#1D4ED8] tabular-nums">
            {formatBytes(customSize)}
          </p>
          <p className="mt-1 text-xs text-[#667085] tabular-nums">
            {formatSavingsLabel(origSize, customSize)} · {formatRatio(origSize, customSize)}
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-[#475467]">Gzip (navegador)</p>
          {gzip.supported && gzipSize !== null ? (
            <>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#101828] tabular-nums">
                {formatBytes(gzipSize)}
              </p>
              <p className="mt-1 text-xs text-[#667085] tabular-nums">
                {formatSavingsLabel(origSize, gzipSize)} · {formatRatio(origSize, gzipSize)}
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-lg font-semibold text-[#667085]">Indisponível</p>
              <p className="mt-1 text-xs text-[#667085]">
                CompressionStream não suportado
              </p>
            </>
          )}
        </div>

        <div className="p-5 sm:border-l sm:border-[#E4E7EC] lg:border-l-0">
          <p className="text-xs font-medium text-[#475467]">Tempo (.cljson)</p>
          <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#101828] tabular-nums">
            {formatMs(customTotalMs)}
          </p>
          <p className="mt-1 text-xs text-[#667085] tabular-nums">
            Comprimir {formatMs(encodeStats.timeMs)} · Abrir {formatMs(decodeTimeMs)}
          </p>
        </div>
      </div>

      {/* Visual comparison bars + structured measurement table */}
      <div className="rounded-lg border border-[#E4E7EC] bg-white">
        <div className="space-y-4 border-b border-[#E4E7EC] p-5">
          <h3 className="text-sm font-semibold text-[#101828]">
            Comparação proporcional de tamanho
          </h3>

          <div className="space-y-3.5">
            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-4 text-xs">
                <span className="font-medium text-[#344054]">Original sem compressão</span>
                <span className="font-mono text-[#475467] tabular-nums">
                  {formatExactBytes(origSize)} · 100,0%
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-sm bg-[#F2F4F7]">
                <div
                  className="h-full bg-[#CBD5E1]"
                  style={{ width: `${Math.max(origBarPct, 0.5)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-4 text-xs">
                <span className="font-medium text-[#101828]">
                  Dicionário + referências (.cljson)
                </span>
                <span className="font-mono text-[#1D4ED8] tabular-nums">
                  {formatExactBytes(customSize)} ·{' '}
                  {origSize > 0 ? formatPercent((customSize / origSize) * 100) : '0,0%'}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-sm bg-[#F2F4F7]">
                <div
                  className="h-full bg-[#1D4ED8]"
                  style={{ width: `${Math.max(customBarPct, customSize > 0 ? 0.5 : 0)}%` }}
                />
              </div>
            </div>

            {gzip.supported && gzipSize !== null && (
              <div>
                <div className="mb-1.5 flex items-baseline justify-between gap-4 text-xs">
                  <span className="font-medium text-[#344054]">
                    Gzip (CompressionStream)
                  </span>
                  <span className="font-mono text-[#475467] tabular-nums">
                    {formatExactBytes(gzipSize)} ·{' '}
                    {origSize > 0 ? formatPercent((gzipSize / origSize) * 100) : '0,0%'}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-sm bg-[#F2F4F7]">
                  <div
                    className="h-full bg-[#475467]"
                    style={{ width: `${Math.max(gzipBarPct, gzipSize > 0 ? 0.5 : 0)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#E4E7EC] bg-[#F9FAFB] text-xs font-medium text-[#475467]">
                <th className="px-5 py-3">Método</th>
                <th className="px-4 py-3 text-right">Tamanho final</th>
                <th className="px-4 py-3 text-right">Taxa</th>
                <th className="px-4 py-3 text-right">Economia</th>
                <th className="px-4 py-3 text-right">Compressão</th>
                <th className="px-4 py-3 text-right">Descompressão</th>
                <th className="px-5 py-3 text-right">SHA-256</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7EC] text-[13px]">
              <tr className="hover:bg-[#F9FAFB]">
                <td className="px-5 py-3 font-medium text-[#101828]">
                  Dicionário + referências
                  <span className="ml-2 font-normal text-xs text-[#667085]">
                    {encodeStats.mode === 'json'
                      ? 'modo JSON'
                      : encodeStats.mode === 'text'
                        ? 'modo texto'
                        : 'modo bruto'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-[#101828] tabular-nums">
                  {formatExactBytes(customSize)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[#344054] tabular-nums">
                  {formatRatio(origSize, customSize)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[#344054] tabular-nums">
                  {formatPercent(savingsPercent(origSize, customSize))}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[#344054] tabular-nums">
                  {formatMs(encodeStats.timeMs)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-[#344054] tabular-nums">
                  {formatMs(decodeTimeMs)}
                </td>
                <td className="px-5 py-3 text-right font-medium">
                  <span className={isIdentical ? 'text-[#15803D]' : 'text-[#B91C1C]'}>
                    {isIdentical ? 'idêntico' : 'diferente'}
                  </span>
                </td>
              </tr>

              <tr className="hover:bg-[#F9FAFB]">
                <td className="px-5 py-3 font-medium text-[#101828]">
                  Gzip
                  <span className="ml-2 font-normal text-xs text-[#667085]">
                    CompressionStream
                  </span>
                </td>
                {gzip.supported && gzipSize !== null ? (
                  <>
                    <td className="px-4 py-3 text-right font-mono text-[#101828] tabular-nums">
                      {formatExactBytes(gzipSize)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#344054] tabular-nums">
                      {formatRatio(origSize, gzipSize)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#344054] tabular-nums">
                      {formatPercent(savingsPercent(origSize, gzipSize))}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#344054] tabular-nums">
                      {gzip.compressTimeMs !== undefined ? formatMs(gzip.compressTimeMs) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#344054] tabular-nums">
                      {gzip.decompressTimeMs !== undefined ? formatMs(gzip.decompressTimeMs) : '—'}
                    </td>
                    <td className="px-5 py-3 text-right font-medium">
                      <span
                        className={gzip.identical ? 'text-[#15803D]' : 'text-[#B91C1C]'}
                      >
                        {gzip.identical ? 'idêntico' : 'diferente'}
                      </span>
                    </td>
                  </>
                ) : (
                  <td colSpan={6} className="px-4 py-3 text-right text-xs text-[#667085]">
                    {gzip.error || 'Recurso CompressionStream indisponível neste navegador.'}
                  </td>
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {origSize < 256 && customSize > origSize && (
        <p className="text-xs text-[#475467]">
          Nota: em entradas muito curtas, o cabeçalho e o dicionário podem ocupar mais bytes que a
          repetição eliminada, gerando um arquivo maior que o original.
        </p>
      )}
    </section>
  );
}
