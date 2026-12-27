import type { CodecMode, EncodeStats } from './cld1.js';
/**
 * Entrada aceita pela API pública de compressão.
 * Strings são codificadas em UTF-8 estrito antes da compressão.
 */
export type DadoEntrada = string | Uint8Array;
/**
 * Opções opcionais para a função `comprimir`.
 */
export interface OpcoesCompressao {
    /**
     * Quando `true`, executa também compressão e descompressão via gzip nativo
     * (`CompressionStream` / `DecompressionStream`) para comparação de tamanho e tempo.
     * Padrão: `false`.
     */
    compararGzip?: boolean;
}
/**
 * Resultado da comparação opcional com gzip nativo do ambiente.
 */
export interface ResultadoGzip {
    suportado: boolean;
    bytes?: Uint8Array;
    tamanhoComprimido?: number;
    taxa?: number;
    economiaPercentual?: number;
    tempoCompressaoMs?: number;
    tempoDescompressaoMs?: number;
    sha256Restaurado?: string;
    roundTripOk?: boolean;
    erro?: string;
}
/**
 * Resultado completo retornado por `comprimir`.
 * Todos os números são medidos em tempo de execução — sem estimativas.
 */
export interface ResultadoCompressao {
    bytes: Uint8Array;
    tamanhoOriginal: number;
    tamanhoComprimido: number;
    /** Razão `tamanhoOriginal / tamanhoComprimido` (0 quando a entrada é vazia). */
    taxa: number;
    /** Economia percentual `((original - comprimido) / original) * 100`. Valores negativos indicam crescimento. */
    economiaPercentual: number;
    modo: CodecMode;
    /** SHA-256 hexadecimal dos bytes originais. */
    sha256: string;
    /** SHA-256 hexadecimal dos bytes obtidos após descompressão imediata (round-trip). */
    sha256Restaurado: string;
    /** `true` somente quando SHA-256 e comparação byte a byte coincidem integralmente. */
    roundTripOk: boolean;
    tempoCompressaoMs: number;
    tempoDescompressaoMs: number;
    stats: EncodeStats;
    gzip?: ResultadoGzip;
}
/**
 * Resultado retornado por `descomprimir`.
 */
export interface ResultadoDescompressao {
    bytes: Uint8Array;
    /** Decodificação UTF-8 estrita dos bytes restaurados, ou `null` quando os bytes não formam UTF-8 válido. */
    texto: string | null;
    tamanhoComprimido: number;
    tamanhoOriginal: number;
    modo: CodecMode;
    sha256: string;
    tempoDescompressaoMs: number;
    dicionarioEntradas: number;
    refDicionario: number;
    refSequencia: number;
    literais: number;
}
/**
 * Resultado retornado por `verificar(bytes)`.
 * Não lança exceção em dados corrompidos ou inválidos: relata o erro de forma estruturada.
 *
 * Atenção: como o formato CLD1 v1 não embute checksum interno, `estruturaValida: true`
 * indica apenas que o contêiner é estruturalmente decodificável sob `CODEC_LIMITS` sem
 * bytes excedentes — não prova igualdade contra um original desconhecido. Para provar
 * integridade bit a bit, compare o campo `sha256` com o hash original salvo.
 */
export interface ResultadoVerificacao {
    valido: boolean;
    /** `true` somente quando o arquivo CLD1 foi decodificado integralmente sem erros estruturais. */
    estruturaValida: boolean;
    formato: 'CLD1' | 'desconhecido';
    modo?: CodecMode;
    tamanhoComprimido: number;
    tamanhoOriginal?: number;
    sha256?: string;
    tempoVerificacaoMs: number;
    codigoErro?: string;
    erro?: string;
}
