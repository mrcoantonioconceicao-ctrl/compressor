# Compressor Lossless

Aplicação web de **compressão sem perda (*lossless*)** escrita em TypeScript que executa **100% no navegador**, sem envio de dados para servidores. Projetada especificamente para **JSON repetitivo e arquivos de texto**, ela permite comprimir, comparar com `gzip` nativo, descomprimir e comprovar integridade bit a bit por meio de hash **SHA-256**.

---

## Para que serve o sistema

O **Compressor Lossless** resolve um problema prático de engenharia de dados e desenvolvimento: **reduzir o tamanho de payloads estruturados e textos repetitivos mantendo fidelidade absoluta ao arquivo original** (incluindo espaços em branco, indentação, quebras de linha `\n`/`\r\n`, ordem de chaves, chaves duplicadas, formatação numérica literal como `1.00` ou `-0` e sequências de escape Unicode).

Principais usos:

- **Avaliar ganho real de compressão** em arquivos JSON exportados de APIs, bancos de dados, ERPs, logs estruturados, NDJSON, CSV e texto plano.
- **Comparar um codec estrutural por dicionário + referências** (formato próprio `.cljson`) diretamente contra o **`gzip` nativo do navegador** (`CompressionStream` / `DecompressionStream`).
- **Auditar a integridade de round-trip** (comprimir → descomprimir) garantindo que cada bit restaurado é exatamente igual ao original via comparação byte a byte e hash **SHA-256**.
- **Inspecionar como a compressão funcionou**, visualizando a divisão do binário final (cabeçalho, dicionário e fluxo codificado), as referências emitidas e os tokens que mais economizaram bytes.
- **Gerar e reabrir arquivos `.cljson`**, com suporte a download do arquivo comprimido, do arquivo restaurado e da saída `.gz`.

---

## Escopo e transparência

- **Sem dados simulados ou mocks:** o aplicativo inicia vazio e mede exclusivamente o texto colado ou o arquivo enviado pelo usuário. Todos os tamanhos, taxas, economias e tempos exibidos são medidos em tempo de execução no próprio navegador.
- **Sem envio externo:** todo o processamento ocorre localmente via JavaScript/TypeScript, `Web Crypto API` e `CompressionStream`.
- **O que não é alvo deste app:** o sistema **não promete** compressão de vídeo, áudio ou imagens já comprimidas (como JPEG, PNG, MP4, MP3). Entradas muito pequenas ou com baixa repetição podem ficar maiores que o original devido ao overhead do cabeçalho e do dicionário — e o aplicativo exibe esse resultado real sem mascará-lo.

---

## Funcionalidades

1. **Entrada flexível de dados**
   - Área de texto para colar JSON ou texto diretamente.
   - Envio de arquivos locais via seletor ou *drag and drop* (`.json`, `.txt`, `.log`, `.csv`, `.ndjson`, `.xml`, `.md` e `.cljson`).
   - Detecção automática de arquivos `.cljson` ao soltar ou selecionar para descompressão imediata.
   - Contagem em tempo real de bytes (UTF-8 ou tamanho binário do arquivo enviado) e caracteres.

2. **Compressão sem perda (`.cljson` / `CLD1`)**
   - **Modo JSON (`0x01`):** tokenizador que preserva todos os caracteres originais, capturando chaves de objeto (ex.: `"campo": `), strings literais, sequências de pontuação/indentação e números literais sem passar por `JSON.parse`/`JSON.stringify` para reescrita.
   - **Modo texto (`0x02`):** tokenizador por palavras, espaços/quebras de linha e pontuação para logs, CSV, Markdown e texto geral.
   - **Modo bruto (`0x00`):** fallback automático caso o arquivo enviado contenha bytes não UTF-8, preservando o conteúdo exatamente como foi lido.

3. **Comparação real com `gzip` nativo**
   - Executa compressão e descompressão usando `CompressionStream('gzip')` e `DecompressionStream('gzip')` do próprio navegador.
   - Mede tamanho final, taxa de compressão, economia percentual, tempo de compressão, tempo de descompressão e verificação SHA-256.
   - Detecta automaticamente caso o navegador não ofereça suporte a `CompressionStream` e informa o usuário.

4. **Verificação de integridade bit a bit**
   - Calcula o hash **SHA-256** do conteúdo original e do conteúdo restaurado via `crypto.subtle.digest('SHA-256', ...)`.
   - Realiza comparação byte a byte (`bytesEqual`) entre as duas entradas.
   - Exibe o resultado explícito (**`idêntico`** ou **`diferente`**), os dois hashes completos e botão para copiar cada hash.

5. **Inspeção estrutural do arquivo comprimido**
   - Decomposição real em bytes: **Cabeçalho**, **Dicionário** e **Fluxo codificado**.
   - Contadores de operações: **referências de dicionário**, **referências de sequência** (e quantos tokens foram cobertos por elas) e **literais diretos**.
   - Tabela dos principais tokens armazenados no dicionário (até os 40 com maior economia líquida), exibindo índice, conteúdo, tamanho do token, custo da referência, número de ocorrências e economia líquida em bytes.
   - Aba de prévia do texto restaurado (primeiros 4.000 caracteres).

6. **Descompressão avulsa e downloads**
   - Descompressão independente de arquivos `.cljson` já salvos, exibindo tamanho original/restaurado, tempo de abertura, quantidade de entradas no dicionário e hash SHA-256.
   - Download dos três artefatos medidos:
     - Arquivo comprimido (`.cljson`)
     - Arquivo restaurado (preservando a extensão original ou usando `.json`/`.txt`)
     - Arquivo comprimido via gzip (`.gz`, quando disponível no navegador)

---

## Como funciona o formato binário `CLD1` (`.cljson`)

O codec implementado em `src/compression/losslessCodec.ts` gera um fluxo binário compacto e determinístico:

### Estrutura geral

1. **Cabeçalho**
   - `4 bytes`: assinatura mágica `CLD1` (`0x43 0x4C 0x44 0x31`)
   - `1 byte`: versão do formato (`1`)
   - `1 byte`: modo (`0x00` bruto, `0x01` JSON, `0x02` texto)
   - `varint`: tamanho original em bytes

2. **Dicionário** *(presente nos modos `0x01` e `0x02`)*
   - `varint`: quantidade de entradas no dicionário
   - Para cada entrada: `varint(tamanho_em_bytes)` + bytes UTF-8 do token
   - Somente tokens com **economia líquida positiva** entram no dicionário. Os tokens são ordenados por frequência para que os 128 mais usados recebam referências curtas de 1 byte.

3. **Fluxo codificado** *(presente nos modos `0x01` e `0x02`)*
   - `varint`: quantidade total de tokens a reconstruir
   - Sequência de *opcodes* alinhados em byte:

| Opcode / Faixa | Tamanho | Significado |
| --- | --- | --- |
| `0x00` – `0x7F` | 1 byte | Referência curta de dicionário (índices `0` a `127`) |
| `0x80` – `0xBF` | 2 bytes | Referência estendida de dicionário (índices `128` a `16.511`) |
| `0xC0` – `0xDF` | 1 byte + N bytes | Literal curto em linha (`1` a `32` bytes UTF-8) |
| `0xE0` | 1 byte + varint + N bytes | Literal longo em linha |
| `0xE1` | 1 byte + varint + varint | Referência de sequência anterior (`distância`, `comprimento`), janela de `4.096` tokens |
| `0xE2` | 1 byte + varint | Referência grande de dicionário (índices `>= 16.512`) |

As referências de sequência (`0xE1`) só são emitidas quando o custo codificado (`1 + varint(distância) + varint(comprimento)`) é estritamente menor do que emitir os tokens individualmente. Durante a decodificação, cada token é copiado sequencialmente, garantindo reconstrução exata inclusive em cópias sobrepostas (*overlapping matches*).

---

## Estrutura do projeto

```text
├── index.html                        # Metadados, título e fontes (Plus Jakarta Sans / IBM Plex Mono)
├── package.json                      # Dependências e scripts Vite / TypeScript
├── vite.config.ts                    # Configuração do Vite e Tailwind CSS v4
└── src/
    ├── main.tsx                      # Ponto de entrada React
    ├── index.css                     # Estilos globais, fontes e regras base
    ├── App.tsx                       # Fluxo principal: entrada, upload, drag & drop, pipeline e estado vazio
    ├── compression/
    │   ├── losslessCodec.ts          # Tokenizadores lossless, dicionário otimizado, encoder e decoder CLD1
    │   └── gzipAndHash.ts            # SHA-256 (Web Crypto), bytesEqual e gzip via CompressionStream
    ├── components/
    │   ├── MetricsSection.tsx        # Veredito SHA-256, cartões de métricas, barras proporcionais, tabela e downloads
    │   └── DictionaryInspector.tsx   # Decomposição binária, tabela do dicionário e prévia do restaurado
    ├── types/
    │   └── workbench.ts              # Tipos TypeScript para resultados de compressão, gzip e descompressão
    └── utils/
        └── format.ts                 # Formatação pt-BR (bytes, ms, %, razão, prévia de tokens) e download local
```

---

## Tecnologias e requisitos

- **Interface:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Build:** Vite 8
- **APIs nativas do navegador utilizadas:**
  - `Web Crypto API` (`crypto.subtle.digest`) para SHA-256
  - `CompressionStream` / `DecompressionStream` para comparação com `gzip`
  - `TextEncoder` / `TextDecoder` com modo estrito (`fatal: true`) para validação UTF-8
  - `Blob` e `URL.createObjectURL` para download dos arquivos

### Compatibilidade de navegadores

Funciona em versões modernas do Chrome, Edge, Firefox e Safari. A comparação com `gzip` requer suporte a `CompressionStream('gzip')` (e o app continua funcionando normalmente caso esse recurso não esteja disponível no ambiente).

---

## Como executar localmente

### Pré-requisitos

- Node.js 20+ (ou superior compatível com Vite 8)

### Instalação e desenvolvimento

```bash
npm install
npm run dev
```

A aplicação ficará disponível em `http://localhost:3000`.

### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite na porta `3000` |
| `npm run build` | Gera a build de produção em `dist/` |
| `npm run preview` | Serve localmente a build de produção para inspeção |
| `npm run lint` | Executa checagem estática de tipos com `tsc --noEmit` |
| `npm run clean` | Remove os diretórios/artefatos de build (`dist` e `server.js`) |

---

## Nota sobre arquitetura de segurança e privacidade

- Nenhum texto colado ou arquivo enviado sai do navegador do usuário.
- Não há telemetria, analytics, banco de dados externo nem armazenamento persistente em servidor.
- Todos os downloads são gerados localmente em memória via `Blob` e revogados automaticamente após o clique.
