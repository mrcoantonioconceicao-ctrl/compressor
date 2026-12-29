# Segurança, privacidade e CSP

[← Voltar ao README](../README.md)

## Limites honestos e transparência

- **Sem dados simulados ou mocks:** o aplicativo inicia vazio e mede exclusivamente o texto colado ou o arquivo enviado pelo usuário. Todos os tamanhos, taxas, economias e tempos são medidos em tempo de execução.
- **Sem envio externo:** todo o processamento ocorre localmente via TypeScript, `Web Crypto API` e `CompressionStream`. Não há backend, API keys nem telemetria.
- **Arquivos já comprimidos não encolhem:** formatos como **JPEG, PNG, MP4, MP3, ZIP** ou streams já passados por `gzip` não reduzem de tamanho e normalmente crescem alguns bytes pelo overhead do cabeçalho.
- **Entradas pequenas ou com pouca repetição podem crescer:** o cabeçalho e a tabela do dicionário têm custo fixo em bytes; quando o resultado fica maior que a entrada, a taxa exibida é `< 1x` e a economia percentual é negativa.
- **Não promete vencer `gzip` ou `zstd` em taxa:** o `CLD1` é um codec simples, inspecionável e educacional/verificável. Seu valor está em manter privacidade local, comprovar round-trip bit a bit via SHA-256 e permitir inspecionar o dicionário e as referências. Veja os números medidos em [`benchmark.md`](benchmark.md).
- **Integridade do formato `CLD1` v2 e compatibilidade `v1` (CMP-02 resolvido no v2):** todo arquivo novo gerado usa **`CLD1` v2**, que embute um **checksum SHA-256 de 32 bytes no rodapé** (+32 B de overhead). O decodificador valida sempre esse checksum em v2 e rejeita qualquer divergência com `CodecSecurityError('CHECKSUM_MISMATCH')`. Arquivos legados **`CLD1` v1** (sem checksum interno) continuam sendo abertos e verificados estruturalmente, porém retornam `checksumVerificado: false` — neles, compare o `sha256` exibido com o hash original salvo externamente. Veja [`formato-cld1.md`](formato-cld1.md).

## Controles de segurança

- **Sem egress externo:** nenhum link externo em `index.html`; sem chamadas de rede com dados do usuário.
- **Contenção contra OOM e *decompression bombs*:** `decodeLossless` valida estritamente `CODEC_LIMITS` (`MAX_DECODED_BYTES = 64 MiB`, `MAX_DICT_ENTRIES = 65.536`, `MAX_TOKEN_BYTES = 1 MiB`, `MAX_TOTAL_TOKENS = 2.000.000`, `MAX_SEQ_LEN = 65.536`, `MAX_VARINT_BYTES = 5`, `MAX_SEQ_WINDOW = 4.096`), varint canônico, `modeByte` estrito, `totalOutputBytes === expectedLength` e ausência de bytes excedentes (`reader.remaining === 0`).
- **Medição UTF-8 exata sem alocação desnecessária:** `measureUtf8Bytes` calcula bytes UTF-8 reais (com paridade de substitutos isolados com `TextEncoder`) e rejeita entradas acima do teto antes de alocar buffers.
- **Uploads e streams:** `<CompressorWidget />` normaliza a prop `limiteBytes` (padrão `8 MiB`; `+Infinity` e valores acima do teto são limitados a `MAX_LIMITE_BYTES = 64 MiB`, igual a `CODEC_LIMITS.MAX_DECODED_BYTES`; `-Infinity`, `NaN`, `0` ou negativos caem para `8 MiB`) e rejeita arquivos acima do teto efetivo por `file.size` antes de `file.arrayBuffer()`. `compressGzip` e `decompressGzip` validam teto na entrada e `readAllStreamBytes` cancela streams acima de `maxBytes` tratando a rejeição da escrita sem *unhandled rejection*.
- **Downloads locais:** `sanitizeFilename()` limpa nomes de arquivo, arquivos em modo `raw` são baixados com extensão `.bin` (`application/octet-stream`, nunca `.txt`) e `URL.createObjectURL` é revogado após o download e em `pagehide`.

## Impacto em CSP do bundle embutível e do motor WASM

> **Worker via Blob URL:** o bundle único (`dist-embed/compressor-widget.js`) inicia o Web Worker a partir de uma **Blob URL** (revogada ao encerrar o worker) e não inclui fallback para arquivo externo `compressor-worker.js`. Políticas CSP muito restritas precisam incluir `worker-src 'self' blob:;`.

> **WebAssembly (`CLD1` v3):** o motor Rust/WASM (`wasm/motor_poc_bg.wasm` + `wasm/motor_poc.js`) é carregado exclusivamente na **mesma origem** dentro do Web Worker (qualquer URL externa `http(s):` é recusada). Para compilar o módulo WASM, o hospedeiro precisa liberar `'wasm-unsafe-eval'` em `script-src` (sem precisar liberar `'unsafe-eval'` de JavaScript) e `connect-src 'self';`. Se a CSP bloquear WebAssembly, o Worker retorna `WASM_CSP_BLOCKED` com orientação clara e a UI oferece um botão para alternar manualmente para **`CLD1` v2** (TypeScript puro, sem WASM).

## CSP recomendada para host estático (cabeçalho HTTP)

```http
Content-Security-Policy: default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none';
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
```

## Notas do ambiente de desenvolvimento e metadados

> **Exposição de rede no `npm run dev` (I-01):** o script mantém `--host=0.0.0.0` apenas porque o proxy de preview deste ambiente (AI Studio) precisa alcançar a porta `3000`. Em uso local sem proxy, prefira `npx vite --port=3000` para vincular somente a `localhost`.

> **Arquivo `metadata.json` (I-02):** mantido na raiz apenas como metadado de nome/descrição do ambiente de preview/hospedagem. Ele não é importado nem referenciado pelo código, pelos builds ou pelo tarball npm (`files` em `package.json`).
