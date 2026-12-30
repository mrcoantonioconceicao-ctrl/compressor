import type { CodecMode } from '../core/cld1';
import type { IdiomaWidget, MotorCodecWidget, WorkerProgressPhase } from './protocol';

export interface WidgetCopy {
  titulo: string;
  subtitulo: string;
  inputLabel: string;
  inputPlaceholder: string;
  dropHint: string;
  btnEnviarArquivo: string;
  btnAbrirCljson: string;
  btnLimpar: string;
  btnComprimir: string;
  btnCancelar: string;
  btnBaixarCljson: string;
  btnBaixarRestaurado: string;
  btnBaixarGzip: string;
  btnCopiarHash: string;
  hashCopiado: string;
  bytesUnidade: string;
  caracteresLabel: string;
  limiteLabel: string;
  origemTextoColado: string;
  origemArquivoLocal: string;
  estadoVazioTitulo: string;
  estadoVazioTexto: string;
  estadoProcessando: Record<WorkerProgressPhase, string>;
  seloIdentico: string;
  seloDivergente: string;
  seloIdenticoDesc: (bytes: number) => string;
  seloDivergenteDesc: string;
  hashOriginal: string;
  hashRestaurado: string;
  labelOriginal: string;
  labelCld1: string;
  labelGzip: string;
  labelTaxa: string;
  labelEconomia: string;
  labelTempo: string;
  labelTempoComprimir: string;
  labelTempoAbrir: string;
  gzipIndisponivel: string;
  menor: string;
  maior: string;
  modos: Record<CodecMode, string>;
  avisoCresceu: string;
  avisoBinario: string;
  avisoModoRaw: string;
  notaChecksumV1: string;
  notaChecksumV2: string;
  notaChecksumV3: (modo: 'rapido' | 'forte', nivel: number, dictId?: number) => string;
  motorLabel: string;
  motorOpcoes: Record<MotorCodecWidget, string>;
  motorHints: Record<MotorCodecWidget, string>;
  dictLabel: string;
  dictOpcoes: Record<'auto' | 'ligado' | 'desligado', string>;
  dictHints: Record<'auto' | 'ligado' | 'desligado', string>;
  v3DictIdLabel: string;
  v3DictSemUso: string;
  formatoBadgeV3Rapido: string;
  formatoBadgeV3Forte: string;
  formatoBadgeCld1V2: string;
  formatoBadgeCld1V1: string;
  labelResultadoComprimido: string;
  btnUsarCld1V2: string;
  v3DetalhesTitulo: string;
  v3PayloadZstd: string;
  v3RodapeSha256: string;
  v3SemDicionarioNota: string;
  avisoLimiteUltrapassado: (limiteFmt: string) => string;
  erroEntradaVazia: string;
  erroWorkerIndisponivel: string;
  erroCancelado: string;
  erroGenerico: string;
  erroArquivoInvalido: string;
  inspectorTitulo: string;
  inspectorCabecalho: string;
  inspectorDicionario: string;
  inspectorFluxo: string;
  inspectorRefDict: string;
  inspectorRefSeq: string;
  inspectorLiterais: string;
  inspectorSemEntradas: string;
  inspectorTabelaIndice: string;
  inspectorTabelaToken: string;
  inspectorTabelaOcorrencias: string;
  inspectorTabelaEconomia: string;
  inspectorPrevia: string;
  inspectorPreviaBinaria: string;
  inspectorPreviaTruncada: string;
  decompTitulo: (nome: string) => string;
  decompResumo: (comp: string, rest: string, ms: string, dict: number) => string;
  decompFechar: string;
  decompShaLabel: string;
  decompBinarioNota: string;
  comparacaoTitulo: string;
  notaEscopoRodape: string;
}

const PT_BR: WidgetCopy = {
  titulo: 'Compressor Lossless',
  subtitulo: 'Processamento local em Web Worker · sem envio de dados para servidores.',
  inputLabel: 'Texto ou JSON para comprimir',
  inputPlaceholder:
    'Cole aqui seu JSON ou texto repetitivo, ou arraste um arquivo .json, .txt ou .cljson…',
  dropHint: 'Solte o arquivo para processar no Web Worker',
  btnEnviarArquivo: 'Enviar arquivo',
  btnAbrirCljson: 'Abrir .cljson',
  btnLimpar: 'Limpar',
  btnComprimir: 'Comprimir e verificar',
  btnCancelar: 'Cancelar',
  btnBaixarCljson: 'Baixar .cljson',
  btnBaixarRestaurado: 'Baixar restaurado',
  btnBaixarGzip: 'Baixar .gz',
  btnCopiarHash: 'Copiar hash',
  hashCopiado: 'Copiado',
  bytesUnidade: 'bytes',
  caracteresLabel: 'caracteres',
  limiteLabel: 'limite',
  origemTextoColado: 'texto-colado.txt',
  origemArquivoLocal: 'arquivo local',
  estadoVazioTitulo: 'Nenhuma medição executada ainda',
  estadoVazioTexto:
    'Cole um JSON/texto ou envie um arquivo para comprimir em segundo plano, comparar com gzip e conferir integridade bit a bit via SHA-256. Arquivos já comprimidos (JPEG, PNG, MP4, ZIP) não encolhem.',
  estadoProcessando: {
    iniciando: 'Iniciando Web Worker…',
    'carregando-wasm': 'Carregando motor Rust/WASM (zstd)…',
    comprimindo: 'Comprimindo em segundo plano…',
    descomprimindo: 'Descomprimindo arquivo .cljson…',
    verificando: 'Verificando integridade SHA-256…',
    gzip: 'Comparando com gzip nativo…',
  },
  seloIdentico: 'Integridade SHA-256: idêntico',
  seloDivergente: 'Integridade SHA-256: divergente',
  seloIdenticoDesc: (bytes) =>
    `Todos os ${bytes.toLocaleString('pt-BR')} bytes restaurados correspondem exatamente ao original.`,
  seloDivergenteDesc:
    'Os bytes restaurados divergiram do original na verificação bit a bit.',
  hashOriginal: 'Original',
  hashRestaurado: 'Restaurado',
  labelOriginal: 'Original',
  labelCld1: 'CLD1 (.cljson)',
  labelGzip: 'Gzip (nativo)',
  labelTaxa: 'Taxa',
  labelEconomia: 'Economia',
  labelTempo: 'Tempo total',
  labelTempoComprimir: 'Comprimir',
  labelTempoAbrir: 'Abrir',
  gzipIndisponivel: 'Indisponível neste ambiente',
  menor: 'menor',
  maior: 'maior',
  modos: {
    json: 'modo JSON',
    text: 'modo texto',
    raw: 'modo bruto',
  },
  avisoCresceu:
    'Esta entrada ficou maior após compressão (taxa < 1x). Em arquivos pequenos, aleatórios ou já comprimidos, o cabeçalho e o dicionário custam mais bytes que a repetição eliminada.',
  avisoBinario:
    'O arquivo selecionado não é UTF-8 válido. Ele será mantido intacto em modo bruto e baixado com extensão .bin para preservar cada bit.',
  avisoModoRaw:
    'Processado em modo bruto (bytes não UTF-8 ou já comprimidos). Nenhum ganho de tamanho é esperado para formatos como JPEG, PNG, MP4, ZIP ou gzip.',
  notaChecksumV1:
    'CLD1 v1 (legado): sem checksum embutido — compare o SHA-256 acima com o original salvo para comprovar integridade.',
  notaChecksumV2:
    'CLD1 v2: checksum SHA-256 de 32 bytes embutido e verificado (+32 B no arquivo).',
  notaChecksumV3: (modo, nivel, dictId) =>
    `CLD1 v3 (${modo === 'forte' ? 'forte' : 'rápido'}, zstd-${nivel}): cabeçalho 20 B + rodapé SHA-256 de 32 B embutido e verificado (+52 B fixos · ${dictId && dictId > 0 ? `dictId=${dictId}` : 'sem dicionário'}).`,
  motorLabel: 'Motor e modo de compressão',
  motorOpcoes: {
    'v3-rapido': 'v3 rápido (zstd-3)',
    'v3-forte': 'v3 forte (zstd-19)',
    'cld1-v2': 'CLD1 v2',
  },
  motorHints: {
    'v3-rapido': 'Padrão interativo via Rust/WASM: muito mais rápido que CLD1 v2 (taxa inferior ao zstd-19).',
    'v3-forte': 'Arquivo frio via Rust/WASM: maior taxa de compressão, porém bem mais lento.',
    'cld1-v2': 'TypeScript puro sem WASM: dicionário inspecionável, funciona mesmo se a CSP bloquear WebAssembly.',
  },
  dictLabel: 'Dicionário de nicho (dictId = 1)',
  dictOpcoes: {
    auto: 'Automático (≤ 64 KiB)',
    ligado: 'Forçar com dicionário',
    desligado: 'Sem dicionário (dictId = 0)',
  },
  dictHints: {
    auto: 'Padrão: aplica o dicionário em entradas ≤ 64 KiB (quando servido) e desliga acima do corte.',
    ligado: 'Força dictId = 1 em qualquer tamanho; falha se niche-v1.dict não estiver disponível.',
    desligado: 'Grava dictId = 0 mesmo em arquivos pequenos.',
  },
  v3DictIdLabel: 'Dicionário (dictId)',
  v3DictSemUso: '0 (nenhum)',
  formatoBadgeV3Rapido: 'v3 rápido (zstd-3)',
  formatoBadgeV3Forte: 'v3 forte (zstd-19)',
  formatoBadgeCld1V2: 'CLD1 v2 (inspecionável)',
  formatoBadgeCld1V1: 'CLD1 v1 (legado)',
  labelResultadoComprimido: 'Comprimido (.cljson)',
  btnUsarCld1V2: 'Usar modo CLD1 v2',
  v3DetalhesTitulo: 'Estrutura do contêiner CLD1 v3',
  v3PayloadZstd: 'Payload zstd',
  v3RodapeSha256: 'Rodapé SHA-256',
  v3SemDicionarioNota:
    'O modo v3 usa zstd via Rust/WASM sem tabela de dicionário inspecionável. Para inspecionar tokens e referências, use o modo CLD1 v2.',
  avisoLimiteUltrapassado: (limiteFmt) =>
    `A entrada excede o limite configurado (${limiteFmt}). Reduza o arquivo ou aumente limiteBytes.`,
  erroEntradaVazia: 'Cole um texto ou envie um arquivo antes de comprimir.',
  erroWorkerIndisponivel:
    'Web Workers não estão disponíveis neste ambiente. A compressão foi recusada para não congelar a página.',
  erroCancelado: 'Operação cancelada pelo usuário.',
  erroGenerico: 'Não foi possível concluir a operação no Web Worker.',
  erroArquivoInvalido: 'Arquivo .cljson inválido ou corrompido.',
  inspectorTitulo: 'Inspetor de dicionário (resumo)',
  inspectorCabecalho: 'Cabeçalho',
  inspectorDicionario: 'Dicionário',
  inspectorFluxo: 'Fluxo codificado',
  inspectorRefDict: 'Ref. dicionário',
  inspectorRefSeq: 'Ref. sequência',
  inspectorLiterais: 'Literais diretos',
  inspectorSemEntradas:
    'Nenhum token repetido gerou economia líquida suficiente para entrar no dicionário.',
  inspectorTabelaIndice: '#',
  inspectorTabelaToken: 'Token',
  inspectorTabelaOcorrencias: 'Ocorr.',
  inspectorTabelaEconomia: 'Economia',
  inspectorPrevia: 'Prévia do texto restaurado',
  inspectorPreviaBinaria:
    'Conteúdo binário não UTF-8. Use “Baixar restaurado” para obter o arquivo .bin intacto.',
  inspectorPreviaTruncada: '… (prévia truncada em 2.000 caracteres)',
  decompTitulo: (nome) => `Arquivo descomprimido: ${nome}`,
  decompResumo: (comp, rest, ms, dict) =>
    `${comp} → ${rest} · abertura em ${ms} · ${dict} entradas no dicionário`,
  decompFechar: 'Fechar painel de descompressão',
  decompShaLabel: 'SHA-256 do arquivo restaurado',
  decompBinarioNota:
    'Arquivo restaurado em modo bruto (binário não UTF-8). Será baixado com extensão .bin.',
  comparacaoTitulo: 'Comparação proporcional de tamanho',
  notaEscopoRodape: 'Zero rede · zero telemetria · zero storage · execução em Web Worker',
};

const EN: WidgetCopy = {
  titulo: 'Lossless Compressor',
  subtitulo: 'Local Web Worker processing · no data ever leaves your browser.',
  inputLabel: 'Text or JSON to compress',
  inputPlaceholder:
    'Paste repetitive JSON or text here, or drop a .json, .txt or .cljson file…',
  dropHint: 'Drop file to process in Web Worker',
  btnEnviarArquivo: 'Upload file',
  btnAbrirCljson: 'Open .cljson',
  btnLimpar: 'Clear',
  btnComprimir: 'Compress & verify',
  btnCancelar: 'Cancel',
  btnBaixarCljson: 'Download .cljson',
  btnBaixarRestaurado: 'Download restored',
  btnBaixarGzip: 'Download .gz',
  btnCopiarHash: 'Copy hash',
  hashCopiado: 'Copied',
  bytesUnidade: 'bytes',
  caracteresLabel: 'characters',
  limiteLabel: 'limit',
  origemTextoColado: 'pasted-text.txt',
  origemArquivoLocal: 'local file',
  estadoVazioTitulo: 'No measurement yet',
  estadoVazioTexto:
    'Paste JSON/text or upload a file to compress off the main thread, compare against gzip, and verify bit-exact integrity via SHA-256. Already-compressed files (JPEG, PNG, MP4, ZIP) do not shrink.',
  estadoProcessando: {
    iniciando: 'Starting Web Worker…',
    'carregando-wasm': 'Loading Rust/WASM engine (zstd)…',
    comprimindo: 'Compressing in background…',
    descomprimindo: 'Decompressing .cljson file…',
    verificando: 'Verifying SHA-256 integrity…',
    gzip: 'Comparing with native gzip…',
  },
  seloIdentico: 'SHA-256 integrity: identical',
  seloDivergente: 'SHA-256 integrity: mismatch',
  seloIdenticoDesc: (bytes) =>
    `All ${bytes.toLocaleString('en-US')} restored bytes match the original bit for bit.`,
  seloDivergenteDesc:
    'The restored bytes diverged from the original in the bit-exact check.',
  hashOriginal: 'Original',
  hashRestaurado: 'Restored',
  labelOriginal: 'Original',
  labelCld1: 'CLD1 (.cljson)',
  labelGzip: 'Gzip (native)',
  labelTaxa: 'Ratio',
  labelEconomia: 'Savings',
  labelTempo: 'Total time',
  labelTempoComprimir: 'Compress',
  labelTempoAbrir: 'Decode',
  gzipIndisponivel: 'Unavailable in this environment',
  menor: 'smaller',
  maior: 'larger',
  modos: {
    json: 'JSON mode',
    text: 'text mode',
    raw: 'raw mode',
  },
  avisoCresceu:
    'This input grew after compression (ratio < 1x). On small, random, or already-compressed files, header and dictionary overhead exceed any removed repetition.',
  avisoBinario:
    'The selected file is not valid UTF-8. It will be kept intact in raw mode and downloaded with a .bin extension to preserve every bit.',
  avisoModoRaw:
    'Processed in raw mode (non-UTF-8 or already-compressed bytes). No size reduction is expected for formats like JPEG, PNG, MP4, ZIP or gzip.',
  notaChecksumV1:
    'CLD1 v1 (legacy): no embedded checksum — compare the SHA-256 above with the saved original to verify integrity.',
  notaChecksumV2:
    'CLD1 v2: embedded 32-byte SHA-256 checksum verified (+32 B overhead).',
  notaChecksumV3: (modo, nivel, dictId) =>
    `CLD1 v3 (${modo === 'forte' ? 'strong' : 'fast'}, zstd-${nivel}): 20 B header + embedded 32-byte SHA-256 footer verified (+52 B fixed overhead · ${dictId && dictId > 0 ? `dictId=${dictId}` : 'no dictionary'}).`,
  motorLabel: 'Compression engine and mode',
  motorOpcoes: {
    'v3-rapido': 'v3 fast (zstd-3)',
    'v3-forte': 'v3 strong (zstd-19)',
    'cld1-v2': 'CLD1 v2',
  },
  motorHints: {
    'v3-rapido': 'Interactive default via Rust/WASM: much faster than CLD1 v2 (lower ratio than zstd-19).',
    'v3-forte': 'Cold archive via Rust/WASM: highest compression ratio, noticeably slower.',
    'cld1-v2': 'Pure TypeScript without WASM: inspectable dictionary, works even if CSP blocks WebAssembly.',
  },
  dictLabel: 'Niche dictionary (dictId = 1)',
  dictOpcoes: {
    auto: 'Auto (≤ 64 KiB)',
    ligado: 'Force dictionary',
    desligado: 'No dictionary (dictId = 0)',
  },
  dictHints: {
    auto: 'Default: applies the dictionary for inputs ≤ 64 KiB (when served) and disables it above the cutoff.',
    ligado: 'Forces dictId = 1 at any size; fails if niche-v1.dict is unavailable.',
    desligado: 'Writes dictId = 0 even for small inputs.',
  },
  v3DictIdLabel: 'Dictionary (dictId)',
  v3DictSemUso: '0 (none)',
  formatoBadgeV3Rapido: 'v3 fast (zstd-3)',
  formatoBadgeV3Forte: 'v3 strong (zstd-19)',
  formatoBadgeCld1V2: 'CLD1 v2 (inspectable)',
  formatoBadgeCld1V1: 'CLD1 v1 (legacy)',
  labelResultadoComprimido: 'Compressed (.cljson)',
  btnUsarCld1V2: 'Switch to CLD1 v2',
  v3DetalhesTitulo: 'CLD1 v3 container breakdown',
  v3PayloadZstd: 'zstd payload',
  v3RodapeSha256: 'SHA-256 footer',
  v3SemDicionarioNota:
    'v3 mode uses zstd via Rust/WASM without an inspectable dictionary table. Switch to CLD1 v2 to inspect tokens and references.',
  avisoLimiteUltrapassado: (limiteFmt) =>
    `Input exceeds the configured limit (${limiteFmt}). Choose a smaller file or increase limiteBytes.`,
  erroEntradaVazia: 'Paste text or upload a file before compressing.',
  erroWorkerIndisponivel:
    'Web Workers are unavailable in this environment. Compression was refused to avoid freezing the page.',
  erroCancelado: 'Operation cancelled by user.',
  erroGenerico: 'Could not complete the operation in the Web Worker.',
  erroArquivoInvalido: 'Invalid or corrupted .cljson file.',
  inspectorTitulo: 'Dictionary inspector (summary)',
  inspectorCabecalho: 'Header',
  inspectorDicionario: 'Dictionary',
  inspectorFluxo: 'Encoded stream',
  inspectorRefDict: 'Dict refs',
  inspectorRefSeq: 'Seq refs',
  inspectorLiterais: 'Literals',
  inspectorSemEntradas:
    'No repeated token achieved enough net savings to enter the dictionary.',
  inspectorTabelaIndice: '#',
  inspectorTabelaToken: 'Token',
  inspectorTabelaOcorrencias: 'Count',
  inspectorTabelaEconomia: 'Saved',
  inspectorPrevia: 'Restored text preview',
  inspectorPreviaBinaria:
    'Non-UTF-8 binary content. Use “Download restored” to save the intact .bin file.',
  inspectorPreviaTruncada: '… (preview truncated at 2,000 characters)',
  decompTitulo: (nome) => `Decompressed file: ${nome}`,
  decompResumo: (comp, rest, ms, dict) =>
    `${comp} → ${rest} · opened in ${ms} · ${dict} dictionary entries`,
  decompFechar: 'Close decompression panel',
  decompShaLabel: 'SHA-256 of restored file',
  decompBinarioNota:
    'Restored in raw mode (non-UTF-8 binary). Will download with a .bin extension.',
  comparacaoTitulo: 'Proportional size comparison',
  notaEscopoRodape: 'Zero network · zero telemetry · zero storage · runs in Web Worker',
};

export function getWidgetCopy(idioma: IdiomaWidget): WidgetCopy {
  return idioma === 'en' ? EN : PT_BR;
}
