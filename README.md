# Compressor Lossless

Núcleo TypeScript e aplicação web de **compressão sem perda (*lossless*)** que executa **100% no navegador** (ou em Node.js/Bun/Web Workers no núcleo puro), sem envio de dados para servidores. Projetado para **JSON repetitivo e arquivos de texto**, combina o formato binário próprio `CLD1` (dicionário + referências), comparação com `gzip` nativo (`CompressionStream`) e verificação de integridade bit a bit via **SHA-256**.

---

## Status do roadmap (Arquitetura em 4 camadas)

Este projeto está organizado em 4 camadas para atuar como um widget universal embutível. **As Fases 0, 1, 2 e 3 estão implementadas neste repositório** (o pacote npm da Fase 3 está **preparado, mas não publicado**):

| Camada | Pasta | Status | Descrição |
| --- | --- | --- | --- |
| **1. Núcleo puro (`core`)** | `src/core/` | **Implementado (Fase 0)** | Codec CLD1, gzip via `CompressionStream`, SHA-256 via `crypto.subtle`, medição UTF-8 e API pública tipada (`comprimir`, `descomprimir`, `verificar`). Zero dependência de React ou DOM. |
| **2. Componente React** | `src/widget/` | **Implementado (Fase 1)** | `<CompressorWidget />` autossuficiente com props de tema, idioma (`pt-BR`/`en`), `limiteBytes`, `mostrarGzip`, `onResultado` e `className`. CSS isolado (`.clw-*`) e execução 100% em Web Worker dedicado. |
| **3. Script embutível** | `src/embed/` | **Implementado (Fase 2)** | Bundle único `dist-embed/compressor-widget.js` para HTML puro (`<div>` + `<script>`), com **Shadow DOM**, global único `CompressorWidget` e Web Worker embutido via Blob URL. |
| **4. Pacote npm** | `src/lib/` | **Preparado — não publicado (Fase 3)** | `dist-lib/` com subpaths `"compressor-lossless"`, `"./react"`, `"./embed"` e `"./styles.css"`, ESM + CJS + `.d.ts`/`.d.cts`. Publicação (`npm publish`) é passo manual futuro. |

A interface atual em `src/App.tsx` funciona como **página hospedeira de demonstração** embutindo `<CompressorWidget />` sem importar nem executar o codec na thread principal. Para testar o modo HTML puro sem React, abra `exemplo-embed.html` (via servidor estático local após `npm run build:embed`).

---

## Limites honestos e transparência

- **Sem dados simulados ou mocks:** o aplicativo inicia vazio e mede exclusivamente o texto colado ou o arquivo enviado pelo usuário. Todos os tamanhos, taxas, economias e tempos são medidos em tempo de execução.
- **Sem envio externo:** todo o processamento ocorre localmente via TypeScript, `Web Crypto API` e `CompressionStream`. Não há backend, API keys nem telemetria.
- **Arquivos já comprimidos não encolhem:** formatos como **JPEG, PNG, MP4, MP3, ZIP** ou streams já passados por `gzip` não reduzem de tamanho e normalmente crescem alguns bytes pelo overhead do cabeçalho.
- **Entradas pequenas ou com pouca repetição podem crescer:** o cabeçalho e a tabela do dicionário têm custo fixo em bytes; quando o resultado fica maior que a entrada, a taxa exibida é `< 1x` e a economia percentual é negativa.
- **Não promete vencer `gzip` ou `zstd` em taxa:** o `CLD1` é um codec simples, inspecionável e educacional/verificável. Seu valor está em manter privacidade local, comprovar round-trip bit a bit via SHA-256 e permitir inspecionar o dicionário e as referências.
- **Integridade do formato `CLD1` v2 e compatibilidade `v1` (CMP-02 resolvido no v2):** todo arquivo novo gerado usa **`CLD1` v2**, que embute um **checksum SHA-256 de 32 bytes no rodapé** (+32 B de overhead). O decodificador valida sempre esse checksum em v2 e rejeita qualquer divergência com `CodecSecurityError('CHECKSUM_MISMATCH')`. Arquivos legados **`CLD1` v1** (sem checksum interno) continuam sendo abertos e verificados estruturalmente, porém retornam `checksumVerificado: false` — neles, compare o `sha256` exibido com o hash original salvo externamente.

---

## Estrutura de pastas (atual e prevista)

```text
├── LICENSE                           # Licença MIT
├── ci.yml                            # Workflow CI (Node 22) para mover a .github/workflows/ci.yml
├── exemplo-embed.html                # Demo HTML pura sem React com duas instâncias em Shadow DOM
├── index.html                        # Metadados e título (sem fontes/URLs externas)
├── package.json                      # Dependências e scripts Vite / TypeScript / Vitest
├── package-lock.json                 # Lockfile oficial (npm)
├── scripts/
│   ├── benchmark-corpus.mjs          # Gerador determinístico de corpora sintéticos (seed fixa)
│   ├── benchmark.mjs                 # Benchmark reproduzível (CLD1 v2 vs gzip-6/9 e zstd nativo)
│   ├── build-embed.mjs               # Build dedicado que gera dist-embed/compressor-widget.js
│   ├── build-lib.mjs                 # Build da biblioteca npm (ESM/CJS/.d.ts/.d.cts/styles.css)
│   ├── check-embed.mjs               # Verificação CI de drift do dist-embed/compressor-widget.js
│   └── check-lib.mjs                 # Verificação CI de drift do dist-lib/
├── tsconfig.json                     # Checagem estática (tsc --noEmit)
├── tsconfig.lib.json                 # Emissão de declarações .d.ts para dist-lib/types/
├── vite.config.ts                    # Configuração do Vite e Tailwind CSS v4
└── src/
    ├── core/                         # [FASE 0 - IMPLEMENTADO] Núcleo puro (zero React/DOM)
    │   ├── index.ts                  # API pública: comprimir, descomprimir, verificar e re-exports
    │   ├── types.ts                  # Tipos públicos em português
    │   ├── cld1.ts                   # Codec CLD1 v2 (compatível v1), CODEC_LIMITS e CodecSecurityError
    │   ├── sha256Sync.ts             # SHA-256 síncrono puro (FIPS 180-4) para o footer v2
    │   ├── gzip.ts                   # CompressionStream/DecompressionStream com teto em entrada e saída
    │   ├── hash.ts                   # sha256Hex, bytesEqual e measureUtf8Bytes
    │   └── core.test.ts              # Suíte de testes do núcleo e segurança (npm test / Vitest)
    ├── widget/                       # [FASE 1 - IMPLEMENTADO] <CompressorWidget /> React + Web Worker
    │   ├── index.ts                  # Exports públicos do componente e tipos
    │   ├── CompressorWidget.tsx      # UI autossuficiente (estados, a11y, downloads, inspetor)
    │   ├── css.d.ts                  # Declaração *.css para emissão limpa de tipos da biblioteca
    │   ├── defaultWorkerFactory.ts   # Fábrica padrão de Worker via import.meta.url
    │   ├── worker.ts                 # Web Worker dedicado executando src/core (zero-copy ArrayBuffer)
    │   ├── workerClient.ts           # Cliente do worker (cancelamento, erros, recusa sem Worker)
    │   ├── protocol.ts               # Mensagens e tipos públicos do widget
    │   ├── i18n.ts                   # Textos bilíngues pt-BR / en
    │   ├── widget.css                # CSS isolado com prefixo .clw- (temas claro/escuro/auto)
    │   └── CompressorWidget.test.tsx # Testes do widget em jsdom com Worker mockado
    ├── embed/                        # [FASE 2 - IMPLEMENTADO] Script embutível Shadow DOM
    │   ├── index.tsx                 # API global CompressorWidget.mount(alvo, opcoes)
    │   ├── globalEntry.ts            # Entry IIFE (expõe apenas window.CompressorWidget)
    │   ├── embedWorker.ts            # Worker via Blob URL com revogação segura e dica CSP worker-src blob:
    │   ├── globals.d.ts              # Declaração das constantes injetadas no build embed
    │   └── embed.test.ts             # Testes de mount/destroy, isolamento e erro sem Worker
    ├── lib/                          # [FASE 3 - PREPARADO] Entry points do pacote npm (não publicado)
    │   ├── index.ts                  # Subpath "compressor-lossless" (núcleo puro)
    │   ├── react.ts                  # Subpath "compressor-lossless/react"
    │   ├── embed.ts                  # Subpath "compressor-lossless/embed"
    │   └── package.test.mjs          # Testes em Node puro importando dist-lib/ compilado
    ├── utils/
    │   └── format.ts                 # Formatação pt-BR, sanitizeFilename e download local
    ├── App.tsx                       # Página hospedeira demonstrando <CompressorWidget />
    ├── index.css                     # Estilos globais da página hospedeira (Tailwind v4)
    └── main.tsx                      # Ponto de entrada React
```

---

## Como usar cada camada

### Camada 1 — Núcleo puro (`src/core/`) *(disponível agora)*

Não importa `react`, `window` nem `document`. Pode ser usado em navegador, Web Worker, Node.js 22+ ou Bun.

```ts
import {
  comprimir,
  descomprimir,
  verificar,
  CODEC_LIMITS,
  CodecSecurityError,
} from './src/core';

// 1. Comprimir string UTF-8 ou Uint8Array (opcionalmente comparando com gzip nativo)
const resultado = await comprimir(
  JSON.stringify([{ status: 'ativo', tipo: 'padrao' }, { status: 'ativo', tipo: 'padrao' }]),
  { compararGzip: true }
);

// resultado: {
//   bytes, tamanhoOriginal, tamanhoComprimido, taxa, economiaPercentual,
//   modo, sha256, sha256Restaurado, roundTripOk,
//   tempoCompressaoMs, tempoDescompressaoMs, stats, gzip?
// }

// 2. Verificar validade estrutural sem lançar exceção
const check = await verificar(resultado.bytes);
// check.valido === true && check.sha256 === resultado.sha256

// 3. Descomprimir (lança CodecSecurityError em caso de corrupção ou violação de limites)
const restaurado = await descomprimir(resultado.bytes);
// restaurado.bytes, restaurado.texto (string | null para binário não UTF-8), restaurado.sha256
```

#### Contrato da API pública (`src/core/index.ts`)

| Função | Entrada | Retorno | Comportamento |
| --- | --- | --- | --- |
| `comprimir(dado, opcoes?)` | `string \| Uint8Array`, `{ compararGzip?: boolean }` | `Promise<ResultadoCompressao>` | Valida o limite UTF-8 real antes de codificar (`CODEC_LIMITS.MAX_DECODED_BYTES`), codifica em `CLD1` v2 (com footer SHA-256 de 32 B), executa round-trip imediato e compara `sha256` + `bytesEqual`. Lança `CodecSecurityError('ROUND_TRIP_MISMATCH')` se a verificação falhar (nunca devolve resultado não verificado). Retorna `versao: 2` e `checksumVerificado: true`. Se `compararGzip: true`, mede também `gzip` nativo quando suportado pelo ambiente. |
| `descomprimir(bytes)` | `Uint8Array` | `Promise<ResultadoDescompressao>` | Decodifica `CLD1` v2 (validando sempre o checksum SHA-256 embutido) e v1 legado (sem checksum interno) sob `CODEC_LIMITS`. Retorna `versao`, `checksumVerificado`, `sha256` e `texto` (`null` se não for UTF-8 válido). Lança `CodecSecurityError` se inválido ou se o checksum v2 divergir (`CHECKSUM_MISMATCH`). |
| `verificar(bytes)` | `Uint8Array` | `Promise<ResultadoVerificacao>` | Nunca lança exceção para entradas malformadas: retorna `valido` (em v2 exige estrutura **e** checksum SHA-256 válidos), `estruturaValida`, `versao` (`1 \| 2`), `checksumVerificado` (`true` em v2 válido; `false` em v1 ou erro), `formato` (`'CLD1' \| 'desconhecido'`), `codigoErro`/`erro` e `sha256` quando decodificável. |

> Em entradas vazias (`0` bytes), `taxa` e `economiaPercentual` retornam `0` (evitando divisão por zero).

### Camada 2 — Componente React (`src/widget/`) *(disponível agora)*

Componente autossuficiente com CSS isolado (prefixo `.clw-*`, sem depender de Tailwind no hospedeiro) e execução **100% em Web Worker dedicado** (`src/widget/worker.ts`) com transferência zero-copy de `ArrayBuffer` e cancelamento real via `worker.terminate()`. Se o navegador não oferecer `Worker`, o widget recusa a operação com mensagem clara em vez de congelar a thread principal.

```tsx
import { CompressorWidget, type ResultadoWidget } from './src/widget';

export function MinhaPagina() {
  const handleResultado = (res: ResultadoWidget) => {
    console.log(res.tamanhoOriginal, res.tamanhoComprimido, res.taxa, res.sha256, res.roundTripOk);
  };

  return (
    <CompressorWidget
      tema="auto"                  // 'claro' | 'escuro' | 'auto'
      idioma="pt-BR"               // 'pt-BR' | 'en'
      limiteBytes={8 * 1024 * 1024} // padrão: 8 MiB
      mostrarGzip={true}
      onResultado={handleResultado}
    />
  );
}
```

### Camada 3 — Script embutível em HTML puro (`src/embed/`) *(disponível agora)*

Gere o bundle único com `npm run build:embed` — saída em **`dist-embed/compressor-widget.js`**:

- **Tamanho medido do bundle único:** `293.069 bytes` (**286,20 KB** | gzip: `88.502 bytes` / **86,43 KB**).
- **Global único:** expõe somente `window.CompressorWidget` (nenhum global secundário).
- **Zero dependências externas em runtime:** React, CSS isolado (injetado dentro do Shadow DOM) e o Web Worker (`22.965 chars`) estão embutidos no próprio arquivo. Nenhuma requisição de rede, telemetria ou storage é executada.

```html
<div id="compressor"></div>
<script src="compressor-widget.js"></script>
<script>
  const instancia = CompressorWidget.mount('#compressor', {
    tema: 'auto',                  // 'claro' | 'escuro' | 'auto'
    idioma: 'pt-BR',               // 'pt-BR' | 'en'
    limiteBytes: 8 * 1024 * 1024,  // padrão: 8 MiB
    mostrarGzip: true,
    onResultado: (r) => console.log(r.tamanhoOriginal, r.tamanhoComprimido, r.sha256),
  });

  // Inscrição adicional ou limpeza posterior:
  // instancia.onResultado((r) => { ... });
  // instancia.destroy();
</script>
```

Você pode montar múltiplas instâncias independentes na mesma página (veja `exemplo-embed.html`).

> **Impacto em CSP (honestidade):** o bundle único inicia o Web Worker a partir de uma **Blob URL** (revogada ao encerrar o worker) e não inclui fallback para arquivo externo `compressor-worker.js`. Políticas CSP muito restritas precisam incluir `worker-src 'self' blob:;` (caso contrário, o navegador bloqueia a criação do worker e o widget exibe erro explícito orientando sobre `worker-src blob:`).

### Camada 4 — Pacote npm (`src/lib/` → `dist-lib/`) *(preparado — não publicado)*

O pacote `compressor-lossless` está pronto para build e empacotamento local (`npm run build:lib` / `npm pack --dry-run`), mas **não foi publicado no npm**. O `package.json` mantém `"private": true` como trava de segurança contra publicação acidental e `repository.url` com placeholder (`https://github.com/SEU-USUARIO/compressor-lossless.git`).

#### Subpaths e tamanhos medidos (`npm run build:lib`)

| Subpath | Arquivo | Tamanho | Gzip | Observação |
| --- | --- | --- | --- | --- |
| `compressor-lossless` | `dist-lib/index.js` | `26.874 B` (26,24 KB) | `8.394 B` (8,20 KB) | Núcleo puro ESM (zero React/DOM/CSS) |
| `compressor-lossless` | `dist-lib/index.cjs` | `21.113 B` (20,62 KB) | `7.409 B` (7,24 KB) | Núcleo puro CJS (zero React/DOM/CSS) |
| `compressor-lossless/react` | `dist-lib/react.js` | `69.049 B` (67,43 KB) | `18.808 B` (18,37 KB) | `react`/`react-dom` como `peerDependencies`, sem import mágico de CSS |
| `compressor-lossless/react` | `dist-lib/react.cjs` | `58.298 B` (56,93 KB) | `17.263 B` (16,86 KB) | Versão CJS |
| `compressor-lossless/embed` | `dist-lib/embed.js` | `87.942 B` (85,88 KB) | `22.885 B` (22,35 KB) | Shadow DOM + Worker embutido; seguro para import em Node/SSR |
| `compressor-lossless/embed` | `dist-lib/embed.cjs` | `75.995 B` (74,21 KB) | `21.181 B` (20,68 KB) | Versão CJS |
| `compressor-lossless/styles.css` | `dist-lib/styles.css` | `16.224 B` (15,84 KB) | `3.312 B` (3,23 KB) | CSS explícito (`.clw-*`) para consumidores React |

Todos os subpaths JS acompanham declarações TypeScript `.d.ts` (ESM) e `.d.cts` (CJS) sem imports de `.css` nem `any` vazando.

#### Uso previsto após publicação manual

```ts
// 1. Núcleo puro (Node 22+ ou navegador, zero React/CSS)
import { comprimir, descomprimir, verificar } from 'compressor-lossless';

// 2. Componente React (importe o CSS explicitamente; seguro para SSR)
import { CompressorWidget } from 'compressor-lossless/react';
import 'compressor-lossless/styles.css';

// 3. Montador Shadow DOM (acessa window/document somente ao chamar mount())
import { mount } from 'compressor-lossless/embed';
```

> **Publicação manual futura:** quando desejar publicar no npm, atualize `repository.url` em `package.json`, remova `"private": true`, rode `npm run build:embed && npm run check:embed && npm run build:lib && npm test && npm run lint`, confira `npm pack --dry-run` e execute `npm publish` manualmente.

---

## Como funciona o formato binário `CLD1` (`.cljson`)

1. **Cabeçalho**
   - `4 bytes`: assinatura mágica `CLD1` (`0x43 0x4C 0x44 0x31`)
   - `1 byte`: versão do formato (`2` padrão atual; `1` legado ainda suportado para leitura)
   - `1 byte`: modo (`0x00` bruto, `0x01` JSON, `0x02` texto)
   - `varint`: tamanho original em bytes

2. **Dicionário** *(modos `0x01` e `0x02`)*
   - `varint`: quantidade de entradas
   - Para cada entrada: `varint(tamanho_em_bytes)` + bytes UTF-8 do token
   - Somente tokens com economia líquida positiva entram no dicionário. Os 128 mais frequentes usam referência curta de 1 byte.

3. **Fluxo codificado** *(modos `0x01` e `0x02`)* ou **bytes brutos** *(modo `0x00`)*
   - `varint`: quantidade total de tokens a reconstruir *(apenas modos `0x01` e `0x02`)*
   - Opcodes alinhados em byte:

| Opcode / Faixa | Tamanho | Significado |
| --- | --- | --- |
| `0x00` – `0x7F` | 1 byte | Referência curta de dicionário (índices `0` a `127`) |
| `0x80` – `0xBF` | 2 bytes | Referência estendida de dicionário (índices `128` a `16.511`) |
| `0xC0` – `0xDF` | 1 byte + N bytes | Literal curto em linha (`1` a `32` bytes UTF-8) |
| `0xE0` | 1 byte + varint + N bytes | Literal longo em linha |
| `0xE1` | 1 byte + varint + varint | Referência de sequência anterior (`distância`, `comprimento`), janela de `4.096` tokens |
| `0xE2` | 1 byte + varint | Referência grande de dicionário (índices `>= 16.512`) |

4. **Rodapé de integridade (`CLD1` v2)**
   - `32 bytes`: SHA-256 dos bytes originais logo após o fluxo codificado ou bytes brutos (**overhead fixo de +32 B**).
   - *Por que no rodapé:* gravar o SHA-256 no final permite emitir o fluxo em uma única passada sem voltar ao cabeçalho e facilita isolar/validar o trailer no decodificador v2.
   - *Compatibilidade v1:* arquivos com byte de versão `1` não possuem esse rodapé; continuam sendo decodificados e verificados estruturalmente com `checksumVerificado: false`. Versões desconhecidas (`0`, `3+`) são rejeitadas com `UNSUPPORTED_VERSION`.

Fidelidade garantida no modo JSON/texto: preservação exata de espaços em branco, indentação, `\n`/`\r\n`, ordem de chaves, chaves duplicadas, formatação numérica literal (`1.00`, `-0`, `1e+5`), escapes Unicode e emojis.

---

## Como executar localmente

### Pré-requisitos

- Node.js 22+ e npm (`engines.node: ">=22"` porque `vitest` 5 e `jsdom` 31 exigem Node 22+, alinhado ao `ci.yml`).

### Instalação, testes e build

```bash
npm install
npm test
npm run build
```

Para subir o servidor de desenvolvimento local (disponível em `http://localhost:3000`):

```bash
npm run dev
```

> **Exposição de rede no `npm run dev` (I-01):** o script mantém `--host=0.0.0.0` apenas porque o proxy de preview deste ambiente (AI Studio) precisa alcançar a porta `3000`. Em uso local sem proxy, prefira `npx vite --port=3000` para vincular somente a `localhost`.

> **Arquivo `metadata.json` (I-02):** mantido na raiz apenas como metadado de nome/descrição do ambiente de preview/hospedagem. Ele não é importado nem referenciado pelo código, pelos builds ou pelo tarball npm (`files` em `package.json`).

### Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor Vite na porta `3000` com `--host=0.0.0.0` (exigido pelo preview do container; use `npx vite --port=3000` localmente) |
| `npm test` | Executa as suítes de testes (núcleo, widget, embed e empacotamento `dist-lib`) via Vitest |
| `npm run test:e2e` | Executa os testes E2E em Chromium real via Playwright (T-07 round-trip embed/Worker/Shadow DOM e T-08 CSP sem `blob:`) |
| `npm run lint` | Executa checagem estática de tipos com `tsc --noEmit` (incluindo os testes) |
| `npm run build` | Gera a build de produção do app demo em `dist/` |
| `npm run build:embed` | Gera o bundle único embutível em `dist-embed/compressor-widget.js` |
| `npm run check:embed` | Falha (exit 1) se `dist-embed/compressor-widget.js` estiver ausente ou dessincronizado do fonte |
| `npm run build:lib` | Gera a biblioteca npm em `dist-lib/` (ESM, CJS, `.d.ts`, `.d.cts` e `styles.css`) |
| `npm run check:lib` | Falha (exit 1) se `dist-lib/` estiver ausente, com arquivos extras/faltantes ou dessincronizado do fonte |
| `npm run benchmark` | Gera corpora sintéticos determinísticos, mede CLD1 v2 (`dist-lib/index.js`) vs `gzip-6`/`gzip-9`/`zstd` nativo (`node:zlib`) e verifica round-trip SHA-256 |
| `npm run preview` | Serve localmente a build de produção |
| `npm run clean` | Remove os diretórios de build (`dist`, `dist-embed` e `dist-lib`) |

---

## Benchmark (reproduzível)

Qualquer pessoa pode reproduzir os números abaixo localmente, sem rede e sem instalar dependências extras:

```bash
npm ci && npm run benchmark
```

O script importa o codec real do build do núcleo puro (`dist-lib/index.js`), gera os corpora **sintéticos e determinísticos** em memória com `scripts/benchmark-corpus.mjs` (seed fixa `20261228`), executa `1` aquecimento + `5` medições (mediana) por codec e **falha com código ≠ 0** se qualquer round-trip divergir no SHA-256. Os dados crus são gravados em `benchmark/results.json` (ignorado pelo Git para manter o `git status` limpo).

### Ambiente da medição registrada

- **Data:** `2026-12-29T03:06:09.696Z`
- **Node:** `v22.24.0`
- **SO:** `linux 4.19.0-gvisor x64` (`2 vCPUs`, `CPU: unknown` no container)
- **Fonte do codec:** `dist-lib/index.js` (CLD1 v2 síncrono, incluindo cálculo/validação do rodapé SHA-256 de 32 B)
- **Comparativos:** `node:zlib` nativo (`gzipSync` níveis `6` e `9`, e `zstdCompressSync` nível padrão — sem pacote externo; em versões do Node 22 sem `zlib.zstdCompressSync`, o script pula `zstd` e declara explicitamente)
- *Nota:* os **tempos variam por máquina**; os **tamanhos em bytes, razões, reduções e SHA-256 dos corpora são determinísticos** em qualquer ambiente.

### Corpora sintéticos determinísticos

> Estes corpora **não são dados reais coletados em produção** — são gerados localmente por PRNG próprio (`mulberry32`, seed `20261228`) em `scripts/benchmark-corpus.mjs` para garantir reprodutibilidade exata byte a byte.

- **`json-licitacoes`** (JSON de licitações sintético, estilo PNCP): `2.500.451 B` (1904 registros) · SHA-256: `225cc439cdc3f1c048ba6a8de3a4a5a6c3e9e2c7ae4cc381294b8cbf0c921854`
- **`logs-ndjson`** (Logs NDJSON sintéticos): `2.500.246 B` (8108 linhas) · SHA-256: `40d1c05b33d3443b6089b09c86c7927ef77177aaef979fd82e66749a2d01ae86`
- **`texto-markdown`** (Texto/Markdown repetitivo sintético): `1.000.583 B` (1149 seções) · SHA-256: `60be8aca36f0520fa930e0bce494c6273a3e183dc7c37f0f4936051352a082f0`

### Tabela medida

| Corpus | Codec | Original (B) | Comprimido (B) | Razão | Redução | Compressão (ms) | Descompressão (ms) | Round-trip SHA-256 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `json-licitacoes` | CLD1 v2 | 2.500.451 | 256.862 | 9,73x | 89,7% | 323,3 ms | 124,8 ms | OK |
| `json-licitacoes` | gzip-6 (node:zlib) | 2.500.451 | 100.118 | 24,98x | 96,0% | 15,7 ms | 10,4 ms | OK |
| `json-licitacoes` | gzip-9 (node:zlib) | 2.500.451 | 92.240 | 27,11x | 96,3% | 38,2 ms | 2,8 ms | OK |
| `json-licitacoes` | zstd (node:zlib, padrão) | 2.500.451 | 106.235 | 23,54x | 95,8% | 3,5 ms | 7,3 ms | OK |
| `logs-ndjson` | CLD1 v2 | 2.500.246 | 475.945 | 5,25x | 81,0% | 406,7 ms | 143,8 ms | OK |
| `logs-ndjson` | gzip-6 (node:zlib) | 2.500.246 | 153.434 | 16,30x | 93,9% | 19,8 ms | 7,1 ms | OK |
| `logs-ndjson` | gzip-9 (node:zlib) | 2.500.246 | 136.105 | 18,37x | 94,6% | 50,1 ms | 3,2 ms | OK |
| `logs-ndjson` | zstd (node:zlib, padrão) | 2.500.246 | 186.908 | 13,38x | 92,5% | 5,3 ms | 10,0 ms | OK |
| `texto-markdown` | CLD1 v2 | 1.000.583 | 30.550 | 32,75x | 96,9% | 235,7 ms | 71,8 ms | OK |
| `texto-markdown` | gzip-6 (node:zlib) | 1.000.583 | 18.445 | 54,25x | 98,2% | 4,2 ms | 0,9 ms | OK |
| `texto-markdown` | gzip-9 (node:zlib) | 1.000.583 | 16.283 | 61,45x | 98,4% | 5,9 ms | 0,9 ms | OK |
| `texto-markdown` | zstd (node:zlib, padrão) | 1.000.583 | 25.316 | 39,52x | 97,5% | 3,8 ms | 5,1 ms | OK |

### Leitura honesta dos números

- **O CLD1 v2 perde em taxa e em velocidade para `gzip-6`, `gzip-9` e `zstd` nos três corpora testados.** Em `json-licitacoes`, o CLD1 v2 entrega `9,73x` (`89,7%`) contra `24,98x` do `gzip-6` (`~2,57×` maior que o gzip-6). Em `logs-ndjson`, o pior caso do benchmark, entrega `5,25x` (`81,0%`) contra `16,30x` do `gzip-6` (`~3,10×` maior) porque timestamps e `request_id` quebram a repetição de tokens inteiros sem codificação entrópica (Huffman/FSE). Em `texto-markdown`, onde o vocabulário é fechado, chega mais perto em redução (`96,9%` vs `98,2%` do `gzip-6`), mas ainda gera arquivo `~1,66×` maior (`30.550 B` vs `18.445 B`).
- **Em velocidade**, o CLD1 v2 roda em TypeScript/JavaScript puro e calcula/verifica o SHA-256 embutido de forma síncrona dentro de `encodeLossless`/`decodeLossless`, enquanto `node:zlib` executa C/C++ nativo. Por isso os tempos de compressão e descompressão do CLD1 v2 ficam na casa de dezenas a centenas de ms (vs poucos ms no `node:zlib`).
- **Conclusão direta:** se o objetivo for menor arquivo ou maior throughput, use `gzip` ou `zstd`. O valor do `CLD1 v2` está em **privacidade local, formato simples e inspecionável (dicionário/referências) e integridade autônoma verificável via SHA-256 embutido**, não em vencer `gzip`/`zstd` em taxa.

---

## Segurança e privacidade

- **Sem egress externo:** nenhum link externo em `index.html`; sem chamadas de rede com dados do usuário.
- **Contenção contra OOM e *decompression bombs*:** `decodeLossless` valida estritamente `CODEC_LIMITS` (`MAX_DECODED_BYTES = 64 MiB`, `MAX_DICT_ENTRIES = 65.536`, `MAX_TOKEN_BYTES = 1 MiB`, `MAX_TOTAL_TOKENS = 2.000.000`, `MAX_SEQ_LEN = 65.536`, `MAX_VARINT_BYTES = 5`, `MAX_SEQ_WINDOW = 4.096`), varint canônico, `modeByte` estrito, `totalOutputBytes === expectedLength` e ausência de bytes excedentes (`reader.remaining === 0`).
- **Medição UTF-8 exata sem alocação desnecessária:** `measureUtf8Bytes` calcula bytes UTF-8 reais (com paridade de substitutos isolados com `TextEncoder`) e rejeita entradas acima do teto antes de alocar buffers.
- **Uploads e streams:** `<CompressorWidget />` normaliza a prop `limiteBytes` (padrão `8 MiB`; `+Infinity` e valores acima do teto são limitados a `MAX_LIMITE_BYTES = 64 MiB`, igual a `CODEC_LIMITS.MAX_DECODED_BYTES`; `-Infinity`, `NaN`, `0` ou negativos caem para `8 MiB`) e rejeita arquivos acima do teto efetivo por `file.size` antes de `file.arrayBuffer()`. `compressGzip` e `decompressGzip` validam teto na entrada e `readAllStreamBytes` cancela streams acima de `maxBytes` tratando a rejeição da escrita sem *unhandled rejection*.
- **Downloads locais:** `sanitizeFilename()` limpa nomes de arquivo, arquivos em modo `raw` são baixados com extensão `.bin` (`application/octet-stream`, nunca `.txt`) e `URL.createObjectURL` é revogado após o download e em `pagehide`.

### CSP recomendada para host estático (cabeçalho HTTP)

```http
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none';
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
```
