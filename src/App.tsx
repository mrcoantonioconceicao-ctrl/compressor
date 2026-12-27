import { useState } from 'react';
import {
  CompressorWidget,
  type IdiomaWidget,
  type ResultadoWidget,
  type TemaWidget,
} from './widget';

export default function App() {
  const [tema, setTema] = useState<TemaWidget>('claro');
  const [idioma, setIdioma] = useState<IdiomaWidget>('pt-BR');
  const [mostrarGzip, setMostrarGzip] = useState<boolean>(true);
  const [ultimoResultado, setUltimoResultado] = useState<ResultadoWidget | null>(null);

  const isEn = idioma === 'en';

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#101828]">
      <header className="sticky top-0 z-20 border-b border-[#E4E7EC] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between gap-6 px-6">
          <span className="text-lg font-bold tracking-tight text-[#101828] whitespace-nowrap shrink-0">
            Compressor Lossless
          </span>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#475467]">
            <label className="inline-flex items-center gap-2 whitespace-nowrap">
              <span>{isEn ? 'Theme' : 'Tema'}</span>
              <select
                value={tema}
                onChange={(e) => setTema(e.target.value as TemaWidget)}
                className="rounded-md border border-[#D0D5DD] bg-white px-2 py-1 text-xs font-medium text-[#101828] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
              >
                <option value="claro">{isEn ? 'Light' : 'Claro'}</option>
                <option value="escuro">{isEn ? 'Dark' : 'Escuro'}</option>
                <option value="auto">{isEn ? 'Auto' : 'Auto'}</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-2 whitespace-nowrap">
              <span>{isEn ? 'Language' : 'Idioma'}</span>
              <select
                value={idioma}
                onChange={(e) => setIdioma(e.target.value as IdiomaWidget)}
                className="rounded-md border border-[#D0D5DD] bg-white px-2 py-1 text-xs font-medium text-[#101828] focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
              >
                <option value="pt-BR">pt-BR</option>
                <option value="en">en</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer">
              <input
                type="checkbox"
                checked={mostrarGzip}
                onChange={(e) => setMostrarGzip(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#1D4ED8]"
              />
              <span>gzip</span>
            </label>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1080px] space-y-6 px-6 py-8">
        <section className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
            {isEn
              ? 'Demo host embedding <CompressorWidget />'
              : 'Página hospedeira demonstrando <CompressorWidget />'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#475467]">
            {isEn
              ? 'The host app does not import or run the codec. All CLD1 compression, decompression, gzip comparison, and SHA-256 verification execute inside a dedicated Web Worker with isolated CSS.'
              : 'A página hospedeira não importa nem executa o codec. Toda compressão CLD1, descompressão, comparação gzip e verificação SHA-256 rodam em um Web Worker dedicado, com CSS isolado.'}
          </p>
        </section>

        <CompressorWidget
          tema={tema}
          idioma={idioma}
          mostrarGzip={mostrarGzip}
          onResultado={setUltimoResultado}
        />

        {ultimoResultado && (
          <section
            className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E4E7EC] pt-4 text-xs text-[#475467]"
            aria-live="polite"
          >
            <span className="font-semibold text-[#101828]">onResultado</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{ultimoResultado.nomeArquivo}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {ultimoResultado.tamanhoOriginal.toLocaleString(idioma)} B →{' '}
              {ultimoResultado.tamanhoComprimido.toLocaleString(idioma)} B
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {ultimoResultado.taxa > 0
                ? `${ultimoResultado.taxa.toLocaleString(idioma, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}x`
                : '—'}
            </span>
            <span aria-hidden="true">·</span>
            <span
              className={
                ultimoResultado.roundTripOk
                  ? 'font-medium text-[#15803D]'
                  : 'font-medium text-[#B91C1C]'
              }
            >
              SHA-256:{' '}
              {ultimoResultado.roundTripOk
                ? isEn
                  ? 'identical'
                  : 'idêntico'
                : isEn
                  ? 'mismatch'
                  : 'divergente'}
            </span>
          </section>
        )}
      </main>

      <footer className="mt-12 border-t border-[#E4E7EC] bg-white">
        <div className="mx-auto flex max-w-[1080px] flex-col items-start justify-between gap-2 px-6 py-5 text-xs text-[#667085] sm:flex-row sm:items-center">
          <span>
            {isEn
              ? 'Compressor Lossless · already-compressed files (JPEG, PNG, MP4, ZIP) do not shrink, and small or low-repetition inputs can grow.'
              : 'Compressor Lossless · arquivos já comprimidos (JPEG, PNG, MP4, ZIP) não encolhem e entradas pequenas ou pouco repetitivas podem crescer.'}
          </span>
          <span>
            {isEn
              ? '100% local · Web Worker · zero network'
              : '100% local · Web Worker · zero rede'}
          </span>
        </div>
      </footer>
    </div>
  );
}
