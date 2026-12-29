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
    versao?: 1 | 2;
    checksumVerificado?: boolean;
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
    versao?: 1 | 2;
    checksumVerificado?: boolean;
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
 * - CLD1 v2: embute SHA-256 (32 bytes) em rodapé. `valido: true` exige estrutura válida
 *   E checksum conferindo (`checksumVerificado: true`).
 * - CLD1 v1 (legado): não embute checksum interno (`checksumVerificado: false`).
 *   `estruturaValida: true` indica apenas decodificação sem erros estruturais sob
 *   `CODEC_LIMITS`; para provar integridade, compare `sha256` com o original salvo.
 */
export interface ResultadoVerificacao {
    valido: boolean;
    /** `true` somente quando o arquivo CLD1 foi decodificado integralmente sem erros estruturais. */
    estruturaValida: boolean;
    /** `true` somente para CLD1 v2 quando o SHA-256 embutido foi verificado e coincidiu. */
    checksumVerificado: boolean;
    formato: 'CLD1' | 'desconhecido';
    versao?: 1 | 2;
    modo?: CodecMode;
    tamanhoComprimido: number;
    tamanhoOriginal?: number;
    sha256?: string;
    tempoVerificacaoMs: number;
    codigoErro?: string;
    erro?: string;
}
