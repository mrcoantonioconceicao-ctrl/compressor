import React, { useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { measureUtf8Bytes } from '../core/hash';
import type { CodecMode } from '../core/cld1';
import { downloadBytes, formatTokenPreview } from '../utils/format';
import { getWidgetCopy } from './i18n';
import {
  DEFAULT_DICT_MODE_WIDGET,
  DEFAULT_LIMITE_BYTES,
  DEFAULT_MOTOR_WIDGET,
  normalizarLimiteBytes,
  type CompressorWidgetProps,
  type IdiomaWidget,
  type ModoDicionarioWidget,
  type MotorCodecWidget,
  type ResultadoDescompressaoWidget,
  type ResultadoWidget,
  type WasmWorkerConfig,
  type WorkerProgressPhase,
} from './protocol';
import {
  CodecWorkerClient,
  WidgetWorkerError,
  WorkerFactoryContext,
  hasCld1Magic,
} from './workerClient';
import './widget.css';

const UTF8_DEBOUNCE_THRESHOLD = 4096;
const UTF8_DEBOUNCE_MS = 150;

const textEncoder = new TextEncoder();
const textDecoderStrict = new TextDecoder('utf-8', { fatal: true });

function formatNum(value: number, idioma: IdiomaWidget, digits = 0): string {
  return value.toLocaleString(idioma, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function formatBytesLocal(bytes: number, idioma: IdiomaWidget): string {
  if (bytes < 1024) {
    return `${formatNum(bytes, idioma)} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${formatNum(kb, idioma, 2)} KB`;
  }
  return `${formatNum(kb / 1024, idioma, 2)} MB`;
}

function formatMsLocal(ms: number, idioma: IdiomaWidget): string {
  if (ms < 0.01) return idioma === 'en' ? '< 0.01 ms' : '< 0,01 ms';
  return `${formatNum(ms, idioma, 2)} ms`;
}

function formatRatioLocal(original: number, compressed: number, idioma: IdiomaWidget): string {
  if (original === 0 || compressed === 0) return '—';
  return `${formatNum(original / compressed, idioma, 2)}x`;
}

function getBaseFilename(name: string): string {
  const dot = name.lastIndexOf('.');
  if (dot <= 0) return name;
  return name.slice(0, dot);
}

function getRestoredExtension(name: string, mode: CodecMode, isPasted = false): string {
  if (mode === 'raw') {
    const dot = name.lastIndexOf('.');
    if (dot > 0) {
      const ext = name.slice(dot).toLowerCase();
      if (ext !== '.txt' && ext !== '.json') return name.slice(dot);
    }
    return '.bin';
  }
  if (isPasted && mode === 'json') {
    return '.json';
  }
  const dot = name.lastIndexOf('.');
  if (dot > 0) return name.slice(dot);
  return mode === 'json' ? '.json' : '.txt';
}

function getRestoredMimeType(mode: CodecMode): string {
  if (mode === 'json') return 'application/json;charset=utf-8';
  if (mode === 'raw') return 'application/octet-stream';
  return 'text/plain;charset=utf-8';
}

type WidgetStatus = 'vazio' | 'processando' | 'sucesso' | 'erro';

export function CompressorWidget({
  tema = 'auto',
  idioma = 'pt-BR',
  limiteBytes = DEFAULT_LIMITE_BYTES,
  mostrarGzip = true,
  modoPadrao = DEFAULT_MOTOR_WIDGET,
  dicionarioPadrao = DEFAULT_DICT_MODE_WIDGET,
  wasmUrl,
  wasmGlueUrl,
  dictUrl,
  onResultado,
  className,
}: CompressorWidgetProps) {
  const copy = useMemo(() => getWidgetCopy(idioma), [idioma]);
  const effectiveLimiteBytes = useMemo(
    () => normalizarLimiteBytes(limiteBytes),
    [limiteBytes]
  );
  const inputId = useId();
  const dictSelectId = useId();
  const statusRegionId = useId();

  const [motor, setMotor] = useState<MotorCodecWidget>(modoPadrao);
  const [dictMode, setDictMode] = useState<ModoDicionarioWidget>(dicionarioPadrao);
  const [inputText, setInputText] = useState<string>('');
  const [sourceName, setSourceName] = useState<string>(copy.origemTextoColado);
  const [uploadedBytes, setUploadedBytes] = useState<Uint8Array | null>(null);
  const [warningText, setWarningText] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [status, setStatus] = useState<WidgetStatus>('vazio');
  const [phase, setPhase] = useState<WorkerProgressPhase>('iniciando');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [result, setResult] = useState<ResultadoWidget | null>(null);
  const [restoredBytes, setRestoredBytes] = useState<Uint8Array | null>(null);
  const [restoredText, setRestoredText] = useState<string | null>(null);
  const [decompResult, setDecompResult] = useState<ResultadoDescompressaoWidget | null>(null);
  const [copiedHash, setCopiedHash] = useState<'orig' | 'rest' | null>(null);

  const wasmConfig = useMemo<WasmWorkerConfig>(() => {
    const hostOrigin =
      typeof window !== 'undefined' && window.location && window.location.origin !== 'null'
        ? window.location.origin
        : undefined;
    return {
      wasmUrl,
      wasmGlueUrl,
      dictUrl,
      hostOrigin,
    };
  }, [wasmUrl, wasmGlueUrl, dictUrl]);

  const workerFactory = useContext(WorkerFactoryContext);
  const clientRef = useRef<CodecWorkerClient | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cljsonInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onResultadoRef = useRef(onResultado);
  onResultadoRef.current = onResultado;

  const getClient = (): CodecWorkerClient => {
    if (!clientRef.current) {
      clientRef.current = new CodecWorkerClient(workerFactory);
    }
    return clientRef.current;
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      clientRef.current?.destruir();
      clientRef.current = null;
    };
  }, []);

  const [measuredTextStats, setMeasuredTextStats] = useState<{
    bytes: number;
    exceeded: boolean;
  }>({ bytes: 0, exceeded: false });

  useEffect(() => {
    if (uploadedBytes) return;
    if (inputText.length <= UTF8_DEBOUNCE_THRESHOLD) {
      const m = measureUtf8Bytes(inputText, effectiveLimiteBytes);
      setMeasuredTextStats({ bytes: m.bytes, exceeded: m.exceeded });
      return;
    }
    const timer = setTimeout(() => {
      const m = measureUtf8Bytes(inputText, effectiveLimiteBytes);
      setMeasuredTextStats({ bytes: m.bytes, exceeded: m.exceeded });
    }, UTF8_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [inputText, uploadedBytes, effectiveLimiteBytes]);

  const inputStats = useMemo(() => {
    if (uploadedBytes) {
      return {
        bytes: uploadedBytes.byteLength,
        chars: inputText.length,
        exceedsLimit: uploadedBytes.byteLength > effectiveLimiteBytes,
      };
    }
    return {
      bytes: measuredTextStats.bytes,
      chars: inputText.length,
      exceedsLimit: measuredTextStats.exceeded,
    };
  }, [inputText, uploadedBytes, effectiveLimiteBytes, measuredTextStats]);

  const mapErrorMessage = (err: unknown): string => {
    if (err instanceof WidgetWorkerError) {
      if (err.code === 'WORKER_INDISPONIVEL') return copy.erroWorkerIndisponivel;
      if (err.code === 'OPERACAO_CANCELADA') return copy.erroCancelado;
      if (err.code === 'LIMITE_EXCEDIDO' || err.code === 'INPUT_LIMIT_EXCEEDED') {
        return copy.avisoLimiteUltrapassado(formatBytesLocal(effectiveLimiteBytes, idioma));
      }
      return err.message || copy.erroGenerico;
    }
    if (err instanceof Error && err.message) return err.message;
    return copy.erroGenerico;
  };

  const runCompressBytes = async (
    bytesToCompress: Uint8Array,
    label: string,
    textPreviewSource: string | null
  ) => {
    if (bytesToCompress.byteLength > effectiveLimiteBytes) {
      setStatus('erro');
      setErrorCode('LIMITE_EXCEDIDO');
      setErrorText(copy.avisoLimiteUltrapassado(formatBytesLocal(effectiveLimiteBytes, idioma)));
      return;
    }

    setStatus('processando');
    setPhase('iniciando');
    setErrorText(null);
    setErrorCode(null);
    setDecompResult(null);

    try {
      const payload = await getClient().comprimir(
        bytesToCompress,
        mostrarGzip,
        (nextPhase) => setPhase(nextPhase),
        {
          motor,
          ...(motor !== 'cld1-v2' ? { dictMode } : {}),
          wasmConfig,
        }
      );

      const compressedBytes = new Uint8Array(payload.buffer);
      const gzip = payload.gzip
        ? payload.gzip.suportado && payload.gzip.buffer
          ? {
              suportado: true,
              bytes: new Uint8Array(payload.gzip.buffer),
              tamanhoComprimido: payload.gzip.tamanhoComprimido,
              taxa: payload.gzip.taxa,
              economiaPercentual: payload.gzip.economiaPercentual,
              tempoCompressaoMs: payload.gzip.tempoCompressaoMs,
              tempoDescompressaoMs: payload.gzip.tempoDescompressaoMs,
              sha256Restaurado: payload.gzip.sha256Restaurado,
              roundTripOk: payload.gzip.roundTripOk,
            }
          : {
              suportado: false,
              erro: payload.gzip.erro,
            }
        : undefined;

      const widgetResult: ResultadoWidget = {
        operacao: 'comprimir',
        nomeArquivo: label,
        bytes: compressedBytes,
        tamanhoOriginal: payload.tamanhoOriginal,
        tamanhoComprimido: payload.tamanhoComprimido,
        taxa: payload.taxa,
        economiaPercentual: payload.economiaPercentual,
        modo: payload.modo,
        versao: payload.versao,
        codec: payload.codec,
        modoV3: payload.modoV3,
        nivelZstd: payload.nivelZstd,
        dictId: payload.dictId,
        checksumVerificado: payload.checksumVerificado,
        sha256: payload.sha256,
        sha256Restaurado: payload.sha256Restaurado,
        roundTripOk: payload.roundTripOk,
        tempoCompressaoMs: payload.tempoCompressaoMs,
        tempoDescompressaoMs: payload.tempoDescompressaoMs,
        stats: payload.stats,
        gzip,
      };

      let previewText: string | null = textPreviewSource;
      if (previewText === null && payload.modo !== 'raw') {
        try {
          previewText = textDecoderStrict.decode(bytesToCompress);
        } catch {
          previewText = null;
        }
      }

      setRestoredBytes(bytesToCompress);
      setRestoredText(previewText);
      setResult(widgetResult);
      setStatus('sucesso');
      onResultadoRef.current?.(widgetResult);
    } catch (err) {
      setStatus('erro');
      setResult(null);
      setRestoredBytes(null);
      setRestoredText(null);
      setErrorCode(err instanceof WidgetWorkerError ? err.code : null);
      setErrorText(mapErrorMessage(err));
    }
  };

  const runDecompressBytes = async (bytes: Uint8Array, fileName: string) => {
    setStatus('processando');
    setPhase('descomprimindo');
    setErrorText(null);
    setErrorCode(null);
    setResult(null);
    setRestoredBytes(null);
    setRestoredText(null);

    try {
      const payload = await getClient().descomprimir(
        bytes,
        (nextPhase) => setPhase(nextPhase),
        wasmConfig
      );
      setDecompResult({
        nomeArquivo: fileName,
        bytes: new Uint8Array(payload.buffer),
        texto: payload.texto,
        tamanhoComprimido: payload.tamanhoComprimido,
        tamanhoOriginal: payload.tamanhoOriginal,
        modo: payload.modo,
        versao: payload.versao,
        codec: payload.codec,
        modoV3: payload.modoV3,
        nivelZstd: payload.nivelZstd,
        dictId: payload.dictId,
        checksumVerificado: payload.checksumVerificado,
        sha256: payload.sha256,
        tempoDescompressaoMs: payload.tempoDescompressaoMs,
        dicionarioEntradas: payload.dicionarioEntradas,
        refDicionario: payload.refDicionario,
        refSequencia: payload.refSequencia,
        literais: payload.literais,
      });
      setStatus('sucesso');
    } catch (err) {
      setDecompResult(null);
      setStatus('erro');
      setErrorCode(err instanceof WidgetWorkerError ? err.code : null);
      setErrorText(mapErrorMessage(err));
    }
  };

  const handleCompressClick = async () => {
    if (!uploadedBytes && inputText.length === 0) {
      setStatus('erro');
      setErrorText(copy.erroEntradaVazia);
      return;
    }

    if (uploadedBytes) {
      await runCompressBytes(
        uploadedBytes,
        sourceName || copy.origemTextoColado,
        warningText ? null : inputText
      );
      return;
    }

    const measured = measureUtf8Bytes(inputText, effectiveLimiteBytes);
    if (measured.exceeded) {
      setStatus('erro');
      setErrorText(copy.avisoLimiteUltrapassado(formatBytesLocal(effectiveLimiteBytes, idioma)));
      return;
    }

    const bytes = textEncoder.encode(inputText);
    await runCompressBytes(bytes, sourceName || copy.origemTextoColado, inputText);
  };

  const handleLoadFile = async (file: File) => {
    setErrorText(null);
    setWarningText(null);
    setDecompResult(null);

    if (file.size > effectiveLimiteBytes) {
      setStatus('erro');
      setErrorText(copy.avisoLimiteUltrapassado(formatBytesLocal(effectiveLimiteBytes, idioma)));
      return;
    }

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());

      if (hasCld1Magic(bytes)) {
        await runDecompressBytes(bytes, file.name);
        return;
      }

      let decodedText = '';
      let isBinary = false;
      try {
        decodedText = textDecoderStrict.decode(bytes);
      } catch {
        isBinary = true;
        setWarningText(copy.avisoBinario);
      }

      setSourceName(file.name);
      setInputText(decodedText);
      setUploadedBytes(bytes);
      await runCompressBytes(bytes, file.name, isBinary ? null : decodedText);
    } catch (err) {
      setStatus('erro');
      setErrorText(mapErrorMessage(err));
    }
  };

  const handleOpenCljson = async (file: File) => {
    setErrorText(null);
    setWarningText(null);

    if (file.size > effectiveLimiteBytes) {
      setStatus('erro');
      setErrorText(copy.avisoLimiteUltrapassado(formatBytesLocal(effectiveLimiteBytes, idioma)));
      return;
    }

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      await runDecompressBytes(bytes, file.name);
    } catch (err) {
      setStatus('erro');
      setErrorText(err instanceof Error ? err.message : copy.erroArquivoInvalido);
    }
  };

  const handleCancel = () => {
    clientRef.current?.cancelar();
  };

  const handleClear = () => {
    if (status === 'processando') {
      clientRef.current?.cancelar();
    }
    setInputText('');
    setSourceName(copy.origemTextoColado);
    setUploadedBytes(null);
    setWarningText(null);
    setErrorText(null);
    setErrorCode(null);
    setResult(null);
    setRestoredBytes(null);
    setRestoredText(null);
    setDecompResult(null);
    setStatus('vazio');
  };

  const handleSwitchToCld1V2 = () => {
    setMotor('cld1-v2');
    setErrorText(null);
    setErrorCode(null);
    setStatus(result || decompResult ? 'sucesso' : 'vazio');
  };

  const handleTextChange = (next: string) => {
    setInputText(next);
    setUploadedBytes(null);
    setWarningText(null);
    if (status === 'erro') {
      setErrorText(null);
      setErrorCode(null);
      setStatus(result || decompResult ? 'sucesso' : 'vazio');
    }
    if (sourceName !== copy.origemTextoColado) {
      setSourceName(copy.origemTextoColado);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleLoadFile(file);
    }
  };

  const handleCopyHash = async (which: 'orig' | 'rest', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedHash(which);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedHash(null), 1500);
    } catch {
      // Clipboard API pode não estar disponível em contextos restritos
    }
  };

  const grew =
    result !== null &&
    result.tamanhoOriginal > 0 &&
    result.tamanhoComprimido > result.tamanhoOriginal;

  const maxBar = result
    ? Math.max(
        result.tamanhoOriginal,
        result.tamanhoComprimido,
        result.gzip?.tamanhoComprimido ?? 0,
        1
      )
    : 1;

  const baseName = result ? getBaseFilename(result.nomeArquivo || 'dados') : 'dados';
  const restoredExt = result
    ? getRestoredExtension(result.nomeArquivo || 'dados', result.modo, uploadedBytes === null)
    : '.txt';
  const totalComp = result ? Math.max(result.stats.compressedBytes, 1) : 1;

  const getFormatBadge = (info: {
    versao?: 1 | 2 | 3;
    modoV3?: 'rapido' | 'forte';
    checksumVerificado?: boolean;
  }): string => {
    if (info.versao === 3) {
      return info.modoV3 === 'forte' ? copy.formatoBadgeV3Forte : copy.formatoBadgeV3Rapido;
    }
    if (info.versao === 1 || info.checksumVerificado === false) {
      return copy.formatoBadgeCld1V1;
    }
    return copy.formatoBadgeCld1V2;
  };

  const getChecksumNote = (info: {
    versao?: 1 | 2 | 3;
    modoV3?: 'rapido' | 'forte';
    nivelZstd?: 3 | 19;
    dictId?: number;
    checksumVerificado?: boolean;
  }): string => {
    if (info.versao === 3) {
      const m = info.modoV3 === 'forte' ? 'forte' : 'rapido';
      const nivel = info.nivelZstd ?? (m === 'forte' ? 19 : 3);
      return copy.notaChecksumV3(m, nivel, info.dictId);
    }
    if (info.checksumVerificado === false || info.versao === 1) {
      return copy.notaChecksumV1;
    }
    return copy.notaChecksumV2;
  };

  const showSwitchToCld1 =
    errorCode === 'WASM_CSP_BLOCKED' || errorCode === 'WASM_UNAVAILABLE';

  const rootClassName = className ? `clw-root ${className}` : 'clw-root';

  return (
    <div
      className={rootClassName}
      data-clw-theme={tema}
      lang={idioma}
      role="region"
      aria-label={copy.titulo}
    >
      <div className="clw-header">
        <div>
          <h2 className="clw-title">{copy.titulo}</h2>
          <p className="clw-subtitle">{copy.subtitulo}</p>
        </div>
      </div>

      {/* Entrada e metadados */}
      <div className="clw-meta-row">
        <div className="clw-meta-inline">
          <span className="clw-meta-name">{sourceName}</span>
          <span aria-hidden="true">·</span>
          <span
            className={`clw-mono ${inputStats.exceedsLimit ? 'clw-meta-over' : ''}`}
          >
            {inputStats.exceedsLimit
              ? `> ${formatBytesLocal(effectiveLimiteBytes, idioma)}`
              : `${formatNum(inputStats.bytes, idioma)} ${copy.bytesUnidade}`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="clw-mono">
            {formatNum(inputStats.chars, idioma)} {copy.caracteresLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {copy.limiteLabel}: {formatBytesLocal(effectiveLimiteBytes, idioma)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{uploadedBytes ? copy.origemArquivoLocal : 'UTF-8'}</span>
        </div>

        <div className="clw-toolbar">
          <button
            type="button"
            className="clw-btn clw-btn-sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={status === 'processando'}
          >
            {copy.btnEnviarArquivo}
          </button>
          <button
            type="button"
            className="clw-btn clw-btn-ghost clw-btn-sm"
            onClick={handleClear}
            disabled={
              status === 'vazio' &&
              !uploadedBytes &&
              inputText.length === 0 &&
              !result &&
              !decompResult
            }
          >
            {copy.btnLimpar}
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.txt,.log,.csv,.ndjson,.xml,.md,.cljson,application/json,text/plain"
        className="clw-hidden-input"
        aria-label={copy.btnEnviarArquivo}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleLoadFile(file);
          e.target.value = '';
        }}
      />

      <input
        ref={cljsonInputRef}
        type="file"
        accept=".cljson"
        className="clw-hidden-input"
        aria-label={copy.btnAbrirCljson}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleOpenCljson(file);
          e.target.value = '';
        }}
      />

      <div
        className={`clw-dropzone ${isDragging ? 'clw-dropzone-active' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <label htmlFor={inputId} className="clw-sr-only">
          {copy.inputLabel}
        </label>
        <textarea
          id={inputId}
          className="clw-textarea"
          value={inputText}
          onChange={(e) => handleTextChange(e.target.value)}
          spellCheck={false}
          placeholder={copy.inputPlaceholder}
          disabled={status === 'processando'}
        />
        {isDragging && <div className="clw-drop-overlay">{copy.dropHint}</div>}
      </div>

      {/* Seletor de motor / modo de compressão */}
      <div className="clw-mode-row">
        <div className="clw-mode-bar">
          <span className="clw-mode-label">{copy.motorLabel}</span>
          <div
            className="clw-mode-group"
            role="radiogroup"
            aria-label={copy.motorLabel}
          >
            {(['v3-rapido', 'v3-forte', 'cld1-v2'] as const).map((option) => {
              const active = motor === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`clw-mode-btn ${active ? 'clw-mode-btn-active' : ''}`}
                  onClick={() => {
                    setMotor(option);
                    if (showSwitchToCld1 && option === 'cld1-v2') {
                      setErrorText(null);
                      setErrorCode(null);
                      setStatus(result || decompResult ? 'sucesso' : 'vazio');
                    }
                  }}
                  disabled={status === 'processando'}
                >
                  {copy.motorOpcoes[option]}
                </button>
              );
            })}
          </div>
        </div>
        <p className="clw-mode-hint">{copy.motorHints[motor]}</p>
        {motor !== 'cld1-v2' && (
          <div className="clw-dict-row">
            <label htmlFor={dictSelectId} className="clw-dict-label">
              {copy.dictLabel}
            </label>
            <select
              id={dictSelectId}
              className="clw-dict-select"
              value={dictMode}
              onChange={(e) => setDictMode(e.target.value as ModoDicionarioWidget)}
              disabled={status === 'processando'}
            >
              <option value="auto">{copy.dictOpcoes.auto}</option>
              <option value="ligado">{copy.dictOpcoes.ligado}</option>
              <option value="desligado">{copy.dictOpcoes.desligado}</option>
            </select>
            <span className="clw-mode-hint">{copy.dictHints[dictMode]}</span>
          </div>
        )}
      </div>

      <div className="clw-actions">
        <button
          type="button"
          className="clw-btn-link"
          onClick={() => cljsonInputRef.current?.click()}
          disabled={status === 'processando'}
        >
          {copy.btnAbrirCljson}
        </button>

        <div className="clw-toolbar">
          {status === 'processando' && (
            <button
              type="button"
              className="clw-btn"
              onClick={handleCancel}
            >
              {copy.btnCancelar}
            </button>
          )}
          <button
            type="button"
            className="clw-btn clw-btn-primary"
            onClick={() => void handleCompressClick()}
            disabled={
              status === 'processando' ||
              (!uploadedBytes && inputText.length === 0)
            }
          >
            {copy.btnComprimir}
          </button>
        </div>
      </div>

      {/* Aviso de binário não UTF-8 (independente do estado de erro) */}
      {warningText && (
        <div className="clw-banner clw-banner-warn" role="status" aria-live="polite">
          <span>{warningText}</span>
        </div>
      )}

      {/* Região de status acessível */}
      <div id={statusRegionId} aria-live={status === 'erro' ? 'assertive' : 'polite'}>
        {status === 'processando' && (
          <div className="clw-processing" role="status">
            <div className="clw-processing-top">
              <span>{copy.estadoProcessando[phase]}</span>
            </div>
            <div className="clw-progress-track" aria-hidden="true">
              <div className="clw-progress-bar" />
            </div>
          </div>
        )}

        {status === 'erro' && errorText && (
          <div className="clw-banner clw-banner-error" role="alert">
            <div>
              <p className="clw-banner-body">{errorText}</p>
              {showSwitchToCld1 && (
                <div className="clw-banner-actions">
                  <button
                    type="button"
                    className="clw-btn clw-btn-sm"
                    onClick={handleSwitchToCld1V2}
                  >
                    {copy.btnUsarCld1V2}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Painel de descompressão avulsa (.cljson) */}
      {decompResult && (
        <div className="clw-decomp" role="region" aria-label={copy.decompTitulo(decompResult.nomeArquivo)}>
          <div className="clw-decomp-head">
            <div>
              <h3 className="clw-section-title">
                {copy.decompTitulo(decompResult.nomeArquivo)}
              </h3>
              <p className="clw-note clw-num">
                {copy.decompResumo(
                  formatBytesLocal(decompResult.tamanhoComprimido, idioma),
                  formatBytesLocal(decompResult.tamanhoOriginal, idioma),
                  formatMsLocal(decompResult.tempoDescompressaoMs, idioma),
                  decompResult.dicionarioEntradas
                )}
              </p>
            </div>
            <button
              type="button"
              className="clw-btn clw-btn-ghost clw-btn-sm"
              onClick={() => {
                setDecompResult(null);
                if (!result) setStatus('vazio');
              }}
              aria-label={copy.decompFechar}
            >
              ×
            </button>
          </div>

          <div className="clw-hash-row">
            <span className="clw-hash-label">{copy.decompShaLabel}</span>
            <code className="clw-hash-value">{decompResult.sha256}</code>
          </div>

          <p className="clw-note">
            <strong>{getFormatBadge(decompResult)}</strong> · {getChecksumNote(decompResult)}
          </p>

          {decompResult.modo === 'raw' && (
            <div className="clw-banner clw-banner-warn" role="status">
              <span>{copy.decompBinarioNota}</span>
            </div>
          )}

          <div className="clw-downloads">
            <button
              type="button"
              className="clw-btn clw-btn-primary clw-btn-sm"
              onClick={() => {
                const base = decompResult.nomeArquivo.replace(/\.cljson$/i, '');
                const ext = getRestoredExtension(decompResult.nomeArquivo, decompResult.modo);
                downloadBytes(
                  decompResult.bytes,
                  `${base}-restaurado${ext}`,
                  getRestoredMimeType(decompResult.modo)
                );
              }}
            >
              {copy.btnBaixarRestaurado}
            </button>
          </div>

          {decompResult.texto !== null ? (
            <pre className="clw-preview">
              {decompResult.texto.slice(0, 2000)}
              {decompResult.texto.length > 2000 ? `\n${copy.inspectorPreviaTruncada}` : ''}
            </pre>
          ) : (
            <p className="clw-note">{copy.inspectorPreviaBinaria}</p>
          )}
        </div>
      )}

      {/* Estado vazio */}
      {status === 'vazio' && !result && !decompResult && (
        <div className="clw-empty">
          <h3 className="clw-empty-title">{copy.estadoVazioTitulo}</h3>
          <p className="clw-empty-text">{copy.estadoVazioTexto}</p>
        </div>
      )}

      {/* Resultado da compressão */}
      {result && (
        <div className="clw-result" aria-live="polite">
          {/* Selo de integridade SHA-256 */}
          <div
            className={`clw-banner ${
              result.roundTripOk ? 'clw-banner-ok' : 'clw-banner-error'
            }`}
            role={result.roundTripOk ? 'status' : 'alert'}
          >
            <div style={{ width: '100%' }}>
              <p className="clw-banner-title">
                {result.roundTripOk ? copy.seloIdentico : copy.seloDivergente}
              </p>
              <p className="clw-banner-body">
                {result.roundTripOk
                  ? copy.seloIdenticoDesc(result.tamanhoOriginal)
                  : copy.seloDivergenteDesc}
              </p>
              <div className="clw-hashes">
                <div className="clw-hash-row">
                  <span className="clw-hash-label">{copy.hashOriginal}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <code className="clw-hash-value">{result.sha256}</code>
                    <button
                      type="button"
                      className="clw-btn clw-btn-ghost clw-btn-sm"
                      onClick={() => void handleCopyHash('orig', result.sha256)}
                      aria-label={`${copy.btnCopiarHash} ${copy.hashOriginal}`}
                    >
                      {copiedHash === 'orig' ? copy.hashCopiado : copy.btnCopiarHash}
                    </button>
                  </div>
                </div>
                <div className="clw-hash-row">
                  <span className="clw-hash-label">{copy.hashRestaurado}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                    <code className="clw-hash-value">{result.sha256Restaurado}</code>
                    <button
                      type="button"
                      className="clw-btn clw-btn-ghost clw-btn-sm"
                      onClick={() => void handleCopyHash('rest', result.sha256Restaurado)}
                      aria-label={`${copy.btnCopiarHash} ${copy.hashRestaurado}`}
                    >
                      {copiedHash === 'rest' ? copy.hashCopiado : copy.btnCopiarHash}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Avisos honestos (nunca escondidos) */}
          {grew && (
            <div className="clw-banner clw-banner-warn" role="status">
              <span>{copy.avisoCresceu}</span>
            </div>
          )}
          {result.modo === 'raw' && (
            <div className="clw-banner clw-banner-warn" role="status">
              <span>{copy.avisoModoRaw}</span>
            </div>
          )}

          {/* Métricas medidas */}
          <div className="clw-metrics-grid">
            <div className="clw-metric-cell">
              <p className="clw-metric-label">{copy.labelOriginal}</p>
              <p className="clw-metric-value">
                {formatBytesLocal(result.tamanhoOriginal, idioma)}
              </p>
              <p className="clw-metric-sub">
                {formatNum(result.tamanhoOriginal, idioma)} {copy.bytesUnidade} ·{' '}
                {copy.modos[result.modo]}
              </p>
            </div>

            <div className="clw-metric-cell">
              <p className="clw-metric-label">{copy.labelCld1}</p>
              <p
                className={`clw-metric-value ${
                  grew ? 'clw-metric-warn' : 'clw-metric-accent'
                }`}
              >
                {formatBytesLocal(result.tamanhoComprimido, idioma)}
              </p>
              <p className="clw-metric-sub">
                {formatNum(result.tamanhoComprimido, idioma)} {copy.bytesUnidade}
                <span className="clw-format-tag">{getFormatBadge(result)}</span>
              </p>
            </div>

            <div className="clw-metric-cell">
              <p className="clw-metric-label">
                {copy.labelTaxa} · {copy.labelEconomia}
              </p>
              <p className={`clw-metric-value ${grew ? 'clw-metric-warn' : ''}`}>
                {formatRatioLocal(result.tamanhoOriginal, result.tamanhoComprimido, idioma)}
              </p>
              <p className="clw-metric-sub">
                {formatNum(Math.abs(result.economiaPercentual), idioma, 1)}%{' '}
                {result.economiaPercentual >= 0 ? copy.menor : copy.maior}
              </p>
            </div>

            {mostrarGzip && (
              <div className="clw-metric-cell">
                <p className="clw-metric-label">{copy.labelGzip}</p>
                {result.gzip?.suportado && result.gzip.tamanhoComprimido !== undefined ? (
                  <>
                    <p className="clw-metric-value">
                      {formatBytesLocal(result.gzip.tamanhoComprimido, idioma)}
                    </p>
                    <p className="clw-metric-sub">
                      {formatRatioLocal(
                        result.tamanhoOriginal,
                        result.gzip.tamanhoComprimido,
                        idioma
                      )}{' '}
                      · {formatNum(Math.abs(result.gzip.economiaPercentual ?? 0), idioma, 1)}%{' '}
                      {(result.gzip.economiaPercentual ?? 0) >= 0 ? copy.menor : copy.maior}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="clw-metric-value" style={{ fontSize: 14 }}>
                      —
                    </p>
                    <p className="clw-metric-sub">
                      {result.gzip?.erro ?? copy.gzipIndisponivel}
                    </p>
                  </>
                )}
              </div>
            )}

            <div className="clw-metric-cell">
              <p className="clw-metric-label">{copy.labelTempo}</p>
              <p className="clw-metric-value">
                {formatMsLocal(result.tempoCompressaoMs + result.tempoDescompressaoMs, idioma)}
              </p>
              <p className="clw-metric-sub">
                {copy.labelTempoComprimir} {formatMsLocal(result.tempoCompressaoMs, idioma)} ·{' '}
                {copy.labelTempoAbrir} {formatMsLocal(result.tempoDescompressaoMs, idioma)}
              </p>
            </div>
          </div>

          {/* Barras proporcionais */}
          <div className="clw-bars-box">
            <h3 className="clw-section-title">{copy.comparacaoTitulo}</h3>
            <div className="clw-bar-row">
              <div className="clw-bar-header">
                <span>{copy.labelOriginal}</span>
                <span className="clw-mono">
                  {formatNum(result.tamanhoOriginal, idioma)} B
                </span>
              </div>
              <div className="clw-bar-track">
                <div
                  className="clw-bar-fill-orig"
                  style={{
                    width: `${Math.max((result.tamanhoOriginal / maxBar) * 100, result.tamanhoOriginal > 0 ? 0.8 : 0)}%`,
                  }}
                />
              </div>
            </div>

            <div className="clw-bar-row">
              <div className="clw-bar-header">
                <span>{copy.labelCld1}</span>
                <span className="clw-mono">
                  {formatNum(result.tamanhoComprimido, idioma)} B
                </span>
              </div>
              <div className="clw-bar-track">
                <div
                  className="clw-bar-fill-cld1"
                  style={{
                    width: `${Math.max((result.tamanhoComprimido / maxBar) * 100, result.tamanhoComprimido > 0 ? 0.8 : 0)}%`,
                  }}
                />
              </div>
            </div>

            {mostrarGzip &&
              result.gzip?.suportado &&
              result.gzip.tamanhoComprimido !== undefined && (
                <div className="clw-bar-row">
                  <div className="clw-bar-header">
                    <span>{copy.labelGzip}</span>
                    <span className="clw-mono">
                      {formatNum(result.gzip.tamanhoComprimido, idioma)} B
                    </span>
                  </div>
                  <div className="clw-bar-track">
                    <div
                      className="clw-bar-fill-gzip"
                      style={{
                        width: `${Math.max((result.gzip.tamanhoComprimido / maxBar) * 100, result.gzip.tamanhoComprimido > 0 ? 0.8 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              )}
          </div>

          {/* Downloads */}
          <div className="clw-downloads">
            <button
              type="button"
              className="clw-btn clw-btn-primary clw-btn-sm"
              onClick={() =>
                downloadBytes(result.bytes, `${baseName}.cljson`, 'application/octet-stream')
              }
            >
              {copy.btnBaixarCljson}
            </button>

            {restoredBytes && (
              <button
                type="button"
                className="clw-btn clw-btn-sm"
                onClick={() =>
                  downloadBytes(
                    restoredBytes,
                    `${baseName}-restaurado${restoredExt}`,
                    getRestoredMimeType(result.modo)
                  )
                }
              >
                {copy.btnBaixarRestaurado} ({restoredExt})
              </button>
            )}

            {mostrarGzip && result.gzip?.suportado && result.gzip.bytes && (
              <button
                type="button"
                className="clw-btn clw-btn-sm"
                onClick={() =>
                  downloadBytes(
                    result.gzip!.bytes!,
                    `${baseName}${restoredExt}.gz`,
                    'application/gzip'
                  )
                }
              >
                {copy.btnBaixarGzip}
              </button>
            )}
          </div>

          {/* Inspetor de dicionário (CLD1 v2) ou estrutura do contêiner (CLD1 v3) */}
          {result.versao === 3 ? (
            <details className="clw-inspector">
              <summary className="clw-inspector-summary">
                <span>{copy.v3DetalhesTitulo}</span>
                <span className="clw-mono" style={{ fontWeight: 500, fontSize: 12 }}>
                  {getFormatBadge(result)}
                </span>
              </summary>
              <div className="clw-inspector-body">
                <div className="clw-inspector-stats">
                  <div>
                    <span className="clw-stat-label">{copy.inspectorCabecalho}</span>
                    <span className="clw-stat-value">
                      {formatNum(result.stats.headerBytes, idioma)} B
                    </span>
                  </div>
                  <div>
                    <span className="clw-stat-label">{copy.v3PayloadZstd}</span>
                    <span className="clw-stat-value">
                      {formatNum(result.stats.streamBytes, idioma)} B
                    </span>
                  </div>
                  <div>
                    <span className="clw-stat-label">{copy.v3RodapeSha256}</span>
                    <span className="clw-stat-value">32 B</span>
                  </div>
                  <div>
                    <span className="clw-stat-label">{copy.v3DictIdLabel}</span>
                    <span className="clw-stat-value">
                      {result.dictId && result.dictId > 0 ? String(result.dictId) : copy.v3DictSemUso}
                    </span>
                  </div>
                </div>
                <p className="clw-note">{copy.v3SemDicionarioNota}</p>
              </div>
            </details>
          ) : (
            <details className="clw-inspector">
              <summary className="clw-inspector-summary">
                <span>{copy.inspectorTitulo}</span>
                <span className="clw-mono" style={{ fontWeight: 500, fontSize: 12 }}>
                  {result.stats.dictionaryCount} · {formatBytesLocal(result.stats.dictionaryBytes, idioma)}
                </span>
              </summary>
              <div className="clw-inspector-body">
              <div className="clw-bar-track" aria-hidden="true">
                <div
                  className="clw-bar-fill-hdr"
                  style={{ width: `${(result.stats.headerBytes / totalComp) * 100}%` }}
                />
                <div
                  className="clw-bar-fill-dict"
                  style={{ width: `${(result.stats.dictionaryBytes / totalComp) * 100}%` }}
                />
                <div
                  className="clw-bar-fill-stream"
                  style={{ width: `${(result.stats.streamBytes / totalComp) * 100}%` }}
                />
              </div>

              <div className="clw-inspector-stats">
                <div>
                  <span className="clw-stat-label">{copy.inspectorCabecalho}</span>
                  <span className="clw-stat-value">
                    {formatNum(result.stats.headerBytes, idioma)} B
                  </span>
                </div>
                <div>
                  <span className="clw-stat-label">{copy.inspectorDicionario}</span>
                  <span className="clw-stat-value">
                    {formatNum(result.stats.dictionaryBytes, idioma)} B
                  </span>
                </div>
                <div>
                  <span className="clw-stat-label">{copy.inspectorFluxo}</span>
                  <span className="clw-stat-value">
                    {formatNum(result.stats.streamBytes, idioma)} B
                  </span>
                </div>
                <div>
                  <span className="clw-stat-label">{copy.inspectorRefDict}</span>
                  <span className="clw-stat-value">
                    {formatNum(result.stats.dictRefCount, idioma)}
                  </span>
                </div>
                <div>
                  <span className="clw-stat-label">{copy.inspectorRefSeq}</span>
                  <span className="clw-stat-value">
                    {formatNum(result.stats.seqRefCount, idioma)}
                  </span>
                </div>
                <div>
                  <span className="clw-stat-label">{copy.inspectorLiterais}</span>
                  <span className="clw-stat-value">
                    {formatNum(result.stats.literalCount, idioma)}
                  </span>
                </div>
              </div>

              {result.stats.topEntries.length > 0 ? (
                <div className="clw-table-wrap">
                  <table className="clw-table">
                    <thead>
                      <tr>
                        <th>{copy.inspectorTabelaIndice}</th>
                        <th>{copy.inspectorTabelaToken}</th>
                        <th className="clw-table-num">{copy.inspectorTabelaOcorrencias}</th>
                        <th className="clw-table-num">{copy.inspectorTabelaEconomia}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.stats.topEntries.slice(0, 15).map((entry) => (
                        <tr key={entry.id}>
                          <td className="clw-mono">#{entry.id}</td>
                          <td>
                            <code className="clw-token-code">
                              {formatTokenPreview(entry.token)}
                            </code>
                          </td>
                          <td className="clw-table-num">{formatNum(entry.count, idioma)}</td>
                          <td className="clw-table-num">
                            {formatNum(entry.savedBytes, idioma)} B
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="clw-note">{copy.inspectorSemEntradas}</p>
              )}

              <div>
                <p className="clw-section-title" style={{ marginBottom: 6 }}>
                  {copy.inspectorPrevia}
                </p>
                {restoredText !== null ? (
                  <pre className="clw-preview">
                    {restoredText.slice(0, 2000)}
                    {restoredText.length > 2000 ? `\n${copy.inspectorPreviaTruncada}` : ''}
                  </pre>
                ) : (
                  <p className="clw-note">{copy.inspectorPreviaBinaria}</p>
                )}
              </div>
              </div>
            </details>
          )}

          <p className="clw-note">{getChecksumNote(result)}</p>
        </div>
      )}

      <div className="clw-footer">{copy.notaEscopoRodape}</div>
    </div>
  );
}
