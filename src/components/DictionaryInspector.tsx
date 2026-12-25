import { useState } from 'react';
import type { CompressionRunResult } from '../types/workbench';
import { formatExactBytes, formatPercent, formatTokenPreview } from '../utils/format';

interface DictionaryInspectorProps {
  result: CompressionRunResult;
}

export function DictionaryInspector({ result }: DictionaryInspectorProps) {
  const [activeTab, setActiveTab] = useState<'dicionario' | 'restaurado'>('dicionario');
  const { encodeStats, restoredText } = result;

  const totalComp = Math.max(encodeStats.compressedBytes, 1);
  const headerPct = (encodeStats.headerBytes / totalComp) * 100;
  const dictPct = (encodeStats.dictionaryBytes / totalComp) * 100;
  const streamPct = (encodeStats.streamBytes / totalComp) * 100;

  return (
    <section id="dicionario" className="scroll-mt-20 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-[#101828]">
            Estrutura do arquivo comprimido
          </h2>
          <p className="mt-1 text-sm text-[#475467]">
            Composição real do binário <code className="font-mono text-xs text-[#101828]">.cljson</code>{' '}
            gerado pelo tokenizador{' '}
            {encodeStats.mode === 'json'
              ? 'de JSON (chaves, valores e estrutura)'
              : encodeStats.mode === 'text'
                ? 'de texto geral (palavras e separadores)'
                : 'em modo bruto (sem perda para bytes não UTF-8)'}
            .
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-md border border-[#E4E7EC] bg-[#F2F4F7] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('dicionario')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'dicionario'
                ? 'bg-white text-[#101828] shadow-xs'
                : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            Dicionário ({encodeStats.dictionaryCount})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('restaurado')}
            className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'restaurado'
                ? 'bg-white text-[#101828] shadow-xs'
                : 'text-[#475467] hover:text-[#101828]'
            }`}
          >
            Prévia do restaurado
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-[#E4E7EC] bg-white">
        {/* Binary composition breakdown */}
        <div className="border-b border-[#E4E7EC] p-5 space-y-4">
          <div className="flex h-3 w-full overflow-hidden rounded-sm bg-[#F2F4F7]">
            <div
              className="h-full bg-[#94A3B8]"
              style={{ width: `${headerPct}%` }}
              title={`Cabeçalho: ${formatExactBytes(encodeStats.headerBytes)}`}
            />
            <div
              className="h-full bg-[#3B82F6]"
              style={{ width: `${dictPct}%` }}
              title={`Dicionário: ${formatExactBytes(encodeStats.dictionaryBytes)}`}
            />
            <div
              className="h-full bg-[#1E3A8A]"
              style={{ width: `${streamPct}%` }}
              title={`Fluxo de referências: ${formatExactBytes(encodeStats.streamBytes)}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[#475467]">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#94A3B8]" aria-hidden="true" />
                Cabeçalho
              </span>
              <p className="mt-1 font-mono text-sm font-medium text-[#101828] tabular-nums">
                {formatExactBytes(encodeStats.headerBytes)}
              </p>
              <p className="text-[#667085] tabular-nums">{formatPercent(headerPct)}</p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[#475467]">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#3B82F6]" aria-hidden="true" />
                Dicionário
              </span>
              <p className="mt-1 font-mono text-sm font-medium text-[#101828] tabular-nums">
                {formatExactBytes(encodeStats.dictionaryBytes)}
              </p>
              <p className="text-[#667085] tabular-nums">{formatPercent(dictPct)}</p>
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-[#475467]">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#1E3A8A]" aria-hidden="true" />
                Fluxo codificado
              </span>
              <p className="mt-1 font-mono text-sm font-medium text-[#101828] tabular-nums">
                {formatExactBytes(encodeStats.streamBytes)}
              </p>
              <p className="text-[#667085] tabular-nums">{formatPercent(streamPct)}</p>
            </div>
            <div>
              <span className="text-[#475467]">Ref. de dicionário</span>
              <p className="mt-1 font-mono text-sm font-medium text-[#101828] tabular-nums">
                {encodeStats.dictRefCount.toLocaleString('pt-BR')}
              </p>
              <p className="text-[#667085]">emissões diretas</p>
            </div>
            <div>
              <span className="text-[#475467]">Ref. de sequência</span>
              <p className="mt-1 font-mono text-sm font-medium text-[#101828] tabular-nums">
                {encodeStats.seqRefCount.toLocaleString('pt-BR')}
              </p>
              <p className="text-[#667085] tabular-nums">
                {encodeStats.seqTokensCovered.toLocaleString('pt-BR')} tokens
              </p>
            </div>
            <div>
              <span className="text-[#475467]">Literais diretos</span>
              <p className="mt-1 font-mono text-sm font-medium text-[#101828] tabular-nums">
                {encodeStats.literalCount.toLocaleString('pt-BR')}
              </p>
              <p className="text-[#667085]">sem repetição útil</p>
            </div>
          </div>
        </div>

        {activeTab === 'dicionario' ? (
          encodeStats.topEntries.length > 0 ? (
            <div className="max-h-[380px] overflow-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead className="sticky top-0 bg-[#F9FAFB] border-b border-[#E4E7EC] text-xs font-medium text-[#475467]">
                  <tr>
                    <th className="px-5 py-2.5 w-20">Índice</th>
                    <th className="px-4 py-2.5">Token armazenado</th>
                    <th className="px-4 py-2.5 text-right w-28">Tam. (token)</th>
                    <th className="px-4 py-2.5 text-right w-28">Cód. (ref.)</th>
                    <th className="px-4 py-2.5 text-right w-28">Ocorrências</th>
                    <th className="px-5 py-2.5 text-right w-36">Economia líquida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E7EC] text-[13px]">
                  {encodeStats.topEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-5 py-2 font-mono text-xs text-[#667085] tabular-nums">
                        #{entry.id}
                      </td>
                      <td className="px-4 py-2">
                        <code className="font-mono text-xs text-[#101828] break-all">
                          {formatTokenPreview(entry.token)}
                        </code>
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-xs text-[#475467] tabular-nums">
                        {entry.byteLength} B
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-xs text-[#475467] tabular-nums">
                        {entry.refBytes} B
                      </td>
                      <td className="px-4 py-2 text-right font-mono text-xs text-[#101828] tabular-nums">
                        {entry.count.toLocaleString('pt-BR')}
                      </td>
                      <td className="px-5 py-2 text-right font-mono text-xs font-medium text-[#1D4ED8] tabular-nums">
                        {entry.savedBytes.toLocaleString('pt-BR')} B
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-[#667085]">
              Nenhum token repetido gerou economia líquida suficiente para entrar no dicionário
              nesta entrada.
            </div>
          )
        ) : (
          <div className="p-5">
            {restoredText !== null ? (
              <>
                <p className="mb-2 text-xs text-[#475467]">
                  Exibindo os primeiros{' '}
                  <span className="tabular-nums">
                    {Math.min(restoredText.length, 4000).toLocaleString('pt-BR')}
                  </span>{' '}
                  de{' '}
                  <span className="tabular-nums">
                    {restoredText.length.toLocaleString('pt-BR')}
                  </span>{' '}
                  caracteres restaurados. Use &ldquo;Baixar restaurado&rdquo; para obter o arquivo
                  completo.
                </p>
                <pre className="max-h-[340px] overflow-auto rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-4 font-mono text-xs leading-relaxed text-[#101828]">
                  {restoredText.slice(0, 4000)}
                  {restoredText.length > 4000 ? '\n… (trecho truncado apenas na prévia)' : ''}
                </pre>
              </>
            ) : (
              <p className="text-sm text-[#667085]">
                O arquivo restaurado contém bytes binários não UTF-8. Baixe o arquivo restaurado
                para inspecioná-lo diretamente.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
