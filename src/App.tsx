import { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FileArchive,
  FileText,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  bytesEqual,
  compressGzip,
  decompressGzip,
  sha256Hex,
  supportsGzipStream,
} from './compression/gzipAndHash';
import { decodeLossless, encodeLossless, isCljsonFormat } from './compression/losslessCodec';
import { DictionaryInspector } from './components/DictionaryInspector';
import { MetricsSection } from './components/MetricsSection';
import type {
  CompressionRunResult,
  GzipComparisonResult,
  StandaloneDecompressResult,
} from './types/workbench';
import { downloadBytes, formatExactBytes, formatMs } from './utils/format';

const textEncoder = new TextEncoder();
const textDecoderStrict = new TextDecoder('utf-8', { fatal: true });

export default function App() {
  const [inputText, setInputText] = useState<string>('');
  const [sourceName, setSourceName] = useState<string>('texto-colado.txt');
  const [rawUploadedBytes, setRawUploadedBytes] = useState<Uint8Array | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CompressionRunResult | null>(null);
  const [standaloneDecompress, setStandaloneDecompress] =
    useState<StandaloneDecompressResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const decompressInputRef = useRef<HTMLInputElement>(null);

  const inputStats = useMemo(() => {
    if (rawUploadedBytes) {
      return { bytes: rawUploadedBytes.byteLength, chars: inputText.length };
    }
    return {
      bytes: textEncoder.encode(inputText).byteLength,
      chars: inputText.length,
    };
  }, [inputText, rawUploadedBytes]);

  const runCompressionPipeline = useCallback(
    async (bytesToCompress: Uint8Array, label: string, textVersion: string | null) => {
      setIsRunning(true);
      setErrorMessage(null);
      setStandaloneDecompress(null);

      try {
        // Run custom lossless codec + round-trip decode
        const encoded = encodeLossless(bytesToCompress);
        const decoded = decodeLossless(encoded.bytes);

        const [origHash, restHash] = await Promise.all([
          sha256Hex(bytesToCompress),
          sha256Hex(decoded.bytes),
        ]);
        const identical = origHash === restHash && bytesEqual(bytesToCompress, decoded.bytes);

        let restoredText: string | null = null;
        try {
          restoredText = textDecoderStrict.decode(decoded.bytes);
        } catch {
          restoredText = null;
        }

        // Run browser-native gzip comparison via CompressionStream
        let gzip: GzipComparisonResult;
        if (!supportsGzipStream()) {
          gzip = {
            supported: false,
            error: 'Este navegador não disponibiliza CompressionStream/DecompressionStream.',
          };
        } else {
          try {
            const gzEnc = await compressGzip(bytesToCompress);
            const gzDec = await decompressGzip(gzEnc.bytes);
            const gzHash = await sha256Hex(gzDec.bytes);
            gzip = {
              supported: true,
              bytes: gzEnc.bytes,
              compressedBytes: gzEnc.bytes.byteLength,
              compressTimeMs: gzEnc.timeMs,
              decompressTimeMs: gzDec.timeMs,
              sha256Restored: gzHash,
              identical: gzHash === origHash && bytesEqual(bytesToCompress, gzDec.bytes),
            };
          } catch (err) {
            gzip = {
              supported: false,
              error: err instanceof Error ? err.message : 'Falha ao executar gzip no navegador.',
            };
          }
        }

        const now = new Date();
        const executedAt = now.toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });

        setResult({
          sourceName: label,
          originalBytes: bytesToCompress,
          originalText: textVersion,
          compressedBytes: encoded.bytes,
          restoredBytes: decoded.bytes,
          restoredText,
          encodeStats: encoded.stats,
          decodeTimeMs: decoded.timeMs,
          sha256Original: origHash,
          sha256Restored: restHash,
          isIdentical: identical,
          gzip,
          executedAt,
        });
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Ocorreu um erro ao comprimir ou verificar os dados.'
        );
      } finally {
        setIsRunning(false);
      }
    },
    []
  );

  const handleCompressClick = async () => {
    if (!rawUploadedBytes && inputText.length === 0) {
      setErrorMessage('Cole um texto ou envie um arquivo JSON/texto antes de comprimir.');
      return;
    }
    const bytes = rawUploadedBytes ?? textEncoder.encode(inputText);
    await runCompressionPipeline(bytes, sourceName || 'entrada.txt', inputText);
  };

  const handleTextChange = (nextText: string) => {
    setInputText(nextText);
    setRawUploadedBytes(null);
    setErrorMessage(null);
    if (sourceName !== 'texto-colado.txt') {
      setSourceName('texto-colado.txt');
    }
  };

  const handleLoadFile = async (file: File) => {
    setErrorMessage(null);
    setStandaloneDecompress(null);

    try {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);

      // If the user drops or uploads a .cljson file, decompress it automatically
      if (isCljsonFormat(bytes)) {
        const decoded = decodeLossless(bytes);
        const hash = await sha256Hex(decoded.bytes);
        let decodedText: string | null = null;
        try {
          decodedText = textDecoderStrict.decode(decoded.bytes);
        } catch {
          decodedText = null;
        }
        setStandaloneDecompress({
          fileName: file.name,
          compressedSize: bytes.byteLength,
          restoredBytes: decoded.bytes,
          restoredText: decodedText,
          restoredSha256: hash,
          mode: decoded.mode,
          dictionaryCount: decoded.dictionaryCount,
          dictRefCount: decoded.dictRefCount,
          seqRefCount: decoded.seqRefCount,
          literalCount: decoded.literalCount,
          decodeTimeMs: decoded.timeMs,
        });
        return;
      }

      let decodedText: string;
      try {
        decodedText = textDecoderStrict.decode(bytes);
      } catch {
        setErrorMessage(
          'O arquivo selecionado não é UTF-8 válido. Ele será mantido intacto em modo bruto para preservar cada bit.'
        );
        decodedText = '';
      }

      setSourceName(file.name);
      setInputText(decodedText);
      setRawUploadedBytes(bytes);
      await runCompressionPipeline(bytes, file.name, decodedText || null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Não foi possível ler o arquivo enviado.'
      );
    }
  };

  const handleDecompressUpload = async (file: File) => {
    setErrorMessage(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const decoded = decodeLossless(bytes);
      const hash = await sha256Hex(decoded.bytes);
      let decodedText: string | null = null;
      try {
        decodedText = textDecoderStrict.decode(decoded.bytes);
      } catch {
        decodedText = null;
      }
      setStandaloneDecompress({
        fileName: file.name,
        compressedSize: bytes.byteLength,
        restoredBytes: decoded.bytes,
        restoredText: decodedText,
        restoredSha256: hash,
        mode: decoded.mode,
        dictionaryCount: decoded.dictionaryCount,
        dictRefCount: decoded.dictRefCount,
        seqRefCount: decoded.seqRefCount,
        literalCount: decoded.literalCount,
        decodeTimeMs: decoded.timeMs,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Arquivo .cljson inválido ou corrompido.'
      );
    }
  };

  const handleClear = () => {
    setInputText('');
    setSourceName('texto-colado.txt');
    setRawUploadedBytes(null);
    setResult(null);
    setStandaloneDecompress(null);
    setErrorMessage(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleLoadFile(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#101828]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-20 border-b border-[#E4E7EC] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
          <a
            href="#entrada"
            className="text-lg font-bold tracking-tight text-[#101828] whitespace-nowrap shrink-0"
          >
            Compressor Lossless
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#475467] md:flex">
            <a
              href="#entrada"
              className="transition-colors hover:text-[#101828] whitespace-nowrap shrink-0"
            >
              Entrada
            </a>
            <a
              href="#comparacao"
              className="transition-colors hover:text-[#101828] whitespace-nowrap shrink-0"
            >
              Comparação
            </a>
            <a
              href="#dicionario"
              className="transition-colors hover:text-[#101828] whitespace-nowrap shrink-0"
            >
              Dicionário
            </a>
          </nav>

          <button
            type="button"
            onClick={() => void handleCompressClick()}
            disabled={isRunning || (!rawUploadedBytes && inputText.length === 0)}
            className="inline-flex items-center justify-center rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
          >
            {isRunning ? 'Comprimindo…' : 'Comprimir e verificar'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] space-y-12 px-6 py-8">
        {/* Intro */}
        <section className="max-w-3xl">
          <h1
            className="text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl"
            style={{ textWrap: 'balance' }}
          >
            Compressão sem perda para texto e JSON repetitivo
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#475467]">
            Todo o processamento ocorre no seu navegador em TypeScript, sem envio de dados para
            servidores. Os arquivos são reduzidos com dicionário de chaves/valores e referências de
            sequência, comparados com gzip nativo e conferidos bit a bit via SHA-256.
          </p>
        </section>

        {/* Section 1: Input area */}
        <section id="entrada" className="scroll-mt-20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#475467]">
              <span className="font-medium text-[#101828]">{sourceName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{formatExactBytes(inputStats.bytes)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {inputStats.chars.toLocaleString('pt-BR')} caracteres
              </span>
              <span aria-hidden="true">·</span>
              <span>{rawUploadedBytes ? 'arquivo local' : 'UTF-8'}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D0D5DD] bg-white px-3 py-1.5 text-xs font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Enviar arquivo
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={!rawUploadedBytes && inputText.length === 0 && !result && !standaloneDecompress}
                className="inline-flex items-center gap-1.5 rounded-md border border-transparent px-2.5 py-1.5 text-xs font-medium text-[#667085] transition-colors hover:bg-[#EAECF0] hover:text-[#101828] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Limpar
              </button>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.txt,.log,.csv,.ndjson,.xml,.md,.cljson,application/json,text/plain"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleLoadFile(file);
              e.target.value = '';
            }}
          />

          <input
            ref={decompressInputRef}
            type="file"
            accept=".cljson"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleDecompressUpload(file);
              e.target.value = '';
            }}
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative rounded-lg border bg-white transition-colors ${
              isDragging
                ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                : 'border-[#D0D5DD] focus-within:border-[#1D4ED8]'
            }`}
          >
            <textarea
              value={inputText}
              onChange={(e) => handleTextChange(e.target.value)}
              spellCheck={false}
              aria-label="Área para colar texto ou JSON"
              placeholder="Cole aqui seu JSON ou texto repetitivo, ou arraste um arquivo .json, .txt ou .cljson…"
              className="h-[260px] w-full resize-y rounded-lg bg-transparent p-4 font-mono text-xs leading-relaxed text-[#101828] placeholder:text-[#98A2B3] focus:outline-none"
            />
            {isDragging && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-[#EFF6FF]/90 text-sm font-medium text-[#1D4ED8]">
                Solte o arquivo para carregar e processar
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => decompressInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475467] underline underline-offset-4 transition-colors hover:text-[#101828] whitespace-nowrap shrink-0"
            >
              <FileArchive className="h-3.5 w-3.5" aria-hidden="true" />
              Descomprimir um arquivo .cljson existente
            </button>

            <button
              type="button"
              onClick={() => void handleCompressClick()}
              disabled={isRunning || (!rawUploadedBytes && inputText.length === 0)}
              className="inline-flex items-center gap-2 rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] whitespace-nowrap shrink-0"
            >
              {isRunning ? 'Processando…' : 'Comprimir, descomprimir e verificar'}
            </button>
          </div>

          {errorMessage && (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#B91C1C]" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {standaloneDecompress && (
            <div className="rounded-lg border border-[#E4E7EC] bg-white p-5 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#101828]">
                      Arquivo descomprimido: {standaloneDecompress.fileName}
                    </h3>
                    <p className="mt-1 text-xs text-[#475467] tabular-nums">
                      {formatExactBytes(standaloneDecompress.compressedSize)} →{' '}
                      {formatExactBytes(standaloneDecompress.restoredBytes.byteLength)} · tempo de
                      abertura {formatMs(standaloneDecompress.decodeTimeMs)} ·{' '}
                      {standaloneDecompress.dictionaryCount} entradas no dicionário
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStandaloneDecompress(null)}
                  className="rounded p-1 text-[#667085] hover:bg-[#F2F4F7] hover:text-[#101828]"
                  aria-label="Fechar painel de descompressão"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E7EC] pt-3">
                <div className="min-w-0">
                  <span className="text-xs text-[#667085]">SHA-256 do arquivo restaurado</span>
                  <code className="block font-mono text-xs text-[#101828] break-all tabular-nums">
                    {standaloneDecompress.restoredSha256}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const base = standaloneDecompress.fileName.replace(/\.cljson$/i, '');
                    const ext = standaloneDecompress.mode === 'json' ? '.json' : '.txt';
                    downloadBytes(
                      standaloneDecompress.restoredBytes,
                      `${base}-restaurado${ext}`,
                      standaloneDecompress.mode === 'json'
                        ? 'application/json;charset=utf-8'
                        : 'text/plain;charset=utf-8'
                    );
                  }}
                  className="inline-flex items-center gap-2 rounded-md bg-[#1D4ED8] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Baixar restaurado
                </button>
              </div>

              {standaloneDecompress.restoredText !== null && (
                <pre className="max-h-[200px] overflow-auto rounded-md border border-[#E4E7EC] bg-[#F9FAFB] p-3 font-mono text-xs text-[#101828]">
                  {standaloneDecompress.restoredText.slice(0, 2000)}
                  {standaloneDecompress.restoredText.length > 2000
                    ? '\n… (trecho truncado apenas na prévia)'
                    : ''}
                </pre>
              )}
            </div>
          )}
        </section>

        {/* Sections 2 & 3: Measured results or clear empty state */}
        {result ? (
          <>
            <MetricsSection result={result} />
            <DictionaryInspector result={result} />
          </>
        ) : (
          <section className="rounded-lg border border-dashed border-[#D0D5DD] bg-white px-6 py-12 text-center">
            <h2 className="text-base font-semibold text-[#101828]">
              Nenhuma medição executada ainda
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#475467]">
              Cole um JSON ou texto acima ou envie um arquivo do seu dispositivo para medir a
              compressão, comparar com gzip e verificar o round-trip via SHA-256.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Enviar arquivo
              </button>
              <button
                type="button"
                onClick={() => decompressInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#D0D5DD] bg-white px-4 py-2 text-sm font-medium text-[#344054] transition-colors hover:bg-[#F9FAFB] whitespace-nowrap shrink-0"
              >
                <FileArchive className="h-4 w-4" aria-hidden="true" />
                Abrir arquivo .cljson
              </button>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-16 border-t border-[#E4E7EC] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-2 px-6 py-6 text-xs text-[#667085] sm:flex-row sm:items-center">
          <span>
            Compressor Lossless · voltado para texto e JSON repetitivo (não destinado a vídeo,
            áudio ou imagens já comprimidas).
          </span>
          <span>Processamento 100% local via Web Crypto e CompressionStream</span>
        </div>
      </footer>
    </div>
  );
}
