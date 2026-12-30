# Arquitetura, camadas e scripts

[← Voltar ao README](../README.md)

## Status do roadmap (Arquitetura em 4 camadas)

Este projeto está organizado em 4 camadas para atuar como um widget universal embutível. **As Fases 0, 1, 2 e 3 estão implementadas neste repositório** (o pacote npm da Fase 3 está **preparado, mas não publicado**):

| Camada | Pasta | Status | Descrição |
| --- | --- | --- | --- |
| **1. Núcleo puro (`core`)** | `src/core/` | **Implementado (Fase 0)** | Codec CLD1, gzip via `CompressionStream`, SHA-256 via `crypto.subtle`, medição UTF-8 e API pública tipada (`comprimir`, `descomprimir`, `verificar`). Zero dependência de React ou DOM. |
| **2. Componente React** | `src/widget/` | **Implementado (Fase 1)** | `<CompressorWidget />` autossuficiente com props de tema, idioma (`pt-BR`/`en`), `limiteBytes`, `mostrarGzip`, `onResultado` e `className`. CSS isolado (`.clw-*`) e execução 100% em Web Worker dedicado. |
| **3. Script embutível** | `src/embed/` | **Implementado (Fase 2)** | Bundle único `dist-embed/compressor-widget.js` para HTML puro (`<div>` + `<script>`), com **Shadow DOM**, global único `CompressorWidget` e Web Worker embutido via Blob URL. |
| **4. Pacote npm** | `src/lib/` | **Preparado — não publicado (Fase 3)** | `dist-lib/` com subpaths `"compressor-lossless"`, `"./react"`, `"./embed"` e `"./styles.css"`, ESM + CJS + `.d.ts`/`.d.cts`. Publicação (`npm publish`) é passo manual futuro. |

A interface atual em `src/App.tsx` funciona como **página hospedeira de demonstração** embutindo `<CompressorWidget />` sem importar nem executar o codec na thread principal. Para testar o modo HTML puro sem React, abra `exemplo-embed.html` (via servidor estático local após `npm run build:embed`).

## Estrutura de pastas (atual e prevista)

```text
├── LICENSE                           # Licença MIT
├── ci.yml                            # Workflow CI (Node 22) para mover a .github/workflows/ci.yml
├── exemplo-embed.html                # Demo HTML pura sem React com duas instâncias em Shadow DOM
├── index.html                        # Metadados e título (sem fontes/URLs externas)
├── package.json                      # Dependências e scripts Vite / TypeScript / Vitest
├── package-lock.json                 # Lockfile oficial (npm)
├── docs/                             # Documentação detalhada (formato, benchmark, segurança, arquitetura)
│   ├── arquitetura.md
│   ├── benchmark.md
│   ├── formato-cld1.md
│   └── seguranca.md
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

## Camada 1 — Núcleo puro (`src/core/`) *(disponível agora)*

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

### Contrato da API pública (`src/core/index.ts`)

| Função | Entrada | Retorno | Comportamento |
| --- | --- | --- | --- |
| `comprimir(dado, opcoes?)` | `string \| Uint8Array`, `{ compararGzip?: boolean }` | `Promise<ResultadoCompressao>` | Valida o limite UTF-8 real antes de codificar (`CODEC_LIMITS.MAX_DECODED_BYTES`), codifica em `CLD1` v2 (com footer SHA-256 de 32 B), executa round-trip imediato e compara `sha256` + `bytesEqual`. Lança `CodecSecurityError('ROUND_TRIP_MISMATCH')` se a verificação falhar (nunca devolve resultado não verificado). Retorna `versao: 2` e `checksumVerificado: true`. Se `compararGzip: true`, mede também `gzip` nativo quando suportado pelo ambiente. |
| `descomprimir(bytes)` | `Uint8Array` | `Promise<ResultadoDescompressao>` | Decodifica `CLD1` v2 (validando sempre o checksum SHA-256 embutido) e v1 legado (sem checksum interno) sob `CODEC_LIMITS`. Retorna `versao`, `checksumVerificado`, `sha256` e `texto` (`null` se não for UTF-8 válido). Lança `CodecSecurityError` se inválido ou se o checksum v2 divergir (`CHECKSUM_MISMATCH`). |
| `verificar(bytes)` | `Uint8Array` | `Promise<ResultadoVerificacao>` | Nunca lança exceção para entradas malformadas: retorna `valido` (em v2 exige estrutura **e** checksum SHA-256 válidos), `estruturaValida`, `versao` (`1 \| 2`), `checksumVerificado` (`true` em v2 válido; `false` em v1 ou erro), `formato` (`'CLD1' \| 'desconhecido'`), `codigoErro`/`erro` e `sha256` quando decodificável. |

> Em entradas vazias (`0` bytes), `taxa` e `economiaPercentual` retornam `0` (evitando divisão por zero).

## Camada 2 — Componente React (`src/widget/`) *(disponível agora)*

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

## Camada 3 — Script embutível em HTML puro (`src/embed/`) *(disponível agora)*

Gere o bundle único com `npm run build:embed` — saída em **`dist-embed/compressor-widget.js`**:

- **Tamanho medido do bundle único:** `322.279 bytes` (**314,73 KB** | gzip: `95.416 bytes` / **93,18 KB**).
- **Artefato irmão opcional para v3 (Rust/WASM):** `wasm/motor_poc_bg.wasm` (`719.654 B` cru medidos externamente na Fase 0, antes de `wasm-opt`; não embutido em base64 para não adicionar ~959 KB ao JS) + `wasm/motor_poc.js` (target `web` / ESM via `import()` dinâmico em module Worker) + `wasm/niche-v1.dict` (`id = 1`, `≤ 32 KiB`, corte automático `≤ 64 KiB`), carregados exclusivamente na mesma origem dentro do Web Worker.
- **Global único:** expõe somente `window.CompressorWidget` (nenhum global secundário).
- **Zero dependências externas em runtime:** React, CSS isolado (injetado dentro do Shadow DOM) e o Web Worker (`41.690 chars`) estão embutidos no próprio arquivo. Nenhuma requisição externa, telemetria ou storage é executada.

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

> Sobre CSP (`worker-src 'self' blob:;`), veja [`seguranca.md`](seguranca.md#impacto-em-csp-do-bundle-embutível).

## Camada 4 — Pacote npm (`src/lib/` → `dist-lib/`) *(preparado — não publicado)*

O pacote `compressor-lossless` está pronto para build e empacotamento local (`npm run build:lib` / `npm pack --dry-run`), mas **não foi publicado no npm**. O `package.json` mantém `"private": true` como trava de segurança contra publicação acidental e `repository.url` com placeholder (`https://github.com/SEU-USUARIO/compressor-lossless.git`).

### Subpaths e tamanhos medidos (`npm run build:lib`)

| Subpath | Arquivo | Tamanho | Gzip | Observação |
| --- | --- | --- | --- | --- |
| `compressor-lossless` | `dist-lib/index.js` | `39.883 B` (38,95 KB) | `11.299 B` (11,03 KB) | Núcleo puro ESM (v1/v2 + API v3 + corte 64 KiB, zero React/DOM/CSS) |
| `compressor-lossless` | `dist-lib/index.cjs` | `32.231 B` (31,48 KB) | `10.097 B` (9,86 KB) | Núcleo puro CJS (v1/v2 + API v3 + corte 64 KiB, zero React/DOM/CSS) |
| `compressor-lossless/react` | `dist-lib/react.js` | `97.880 B` (95,59 KB) | `25.643 B` (25,04 KB) | `react`/`react-dom` como `peerDependencies`, `modoPadrao`/`dicionarioPadrao`/`wasmUrl`/`wasmGlueUrl`/`dictUrl` |
| `compressor-lossless/react` | `dist-lib/react.cjs` | `84.765 B` (82,78 KB) | `23.692 B` (23,14 KB) | Versão CJS |
| `compressor-lossless/embed` | `dist-lib/embed.js` | `119.909 B` (117,10 KB) | `30.235 B` (29,53 KB) | Shadow DOM + Worker embutido; seguro para import em Node/SSR |
| `compressor-lossless/embed` | `dist-lib/embed.cjs` | `105.318 B` (102,85 KB) | `28.020 B` (27,36 KB) | Versão CJS |
| `compressor-lossless/styles.css` | `dist-lib/styles.css` | `18.634 B` (18,20 KB) | `3.580 B` (3,50 KB) | CSS explícito (`.clw-*`) para consumidores React |

Todos os subpaths JS acompanham declarações TypeScript `.d.ts` (ESM) e `.d.cts` (CJS) sem imports de `.css` nem `any` vazando.

### Uso previsto após publicação manual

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

Notas sobre `--host=0.0.0.0` (I-01) e `metadata.json` (I-02): veja [`seguranca.md`](seguranca.md#notas-do-ambiente-de-desenvolvimento-e-metadados).

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor Vite na porta `3000` com `--host=0.0.0.0` (exigido pelo preview do container; use `npx vite --port=3000` localmente) |
| `npm test` | Executa as suítes de testes (núcleo, widget, embed e empacotamento `dist-lib`) via Vitest |
| `npm run test:e2e` | Executa os testes E2E em Chromium real via Playwright (`T-07`, `T-08`, `T-18` e, quando `pkg-web/` existe, `T-17`) |
| `npm run lint` | Executa checagem estática de tipos com `tsc --noEmit` (incluindo os testes) |
| `npm run build` | Gera a build de produção do app demo em `dist/` |
| `npm run build:embed` | Gera o bundle único embutível em `dist-embed/compressor-widget.js` |
| `npm run build:wasm` | Compila `crates/motor-poc` (`nodejs` → `pkg/` com `"type": "commonjs"` garantido e `web`/ESM → `pkg-web/`) |
| `npm run train:dict` | Treina `wasm/niche-v1.dict` (`id = 1`, `≤ 32 KiB`) com amostras sintéticas disjuntas (`CORPUS_SEED ^ 0xD1C7`) |
| `npm run sync:wasm` | Copia `pkg-web/` + `niche-v1.dict` para `wasm/` e atualiza SHA-256 em `wasm/manifest.json` |
| `npm run check:embed` | Falha (exit 1) se `dist-embed/compressor-widget.js` estiver ausente ou dessincronizado do fonte |
| `npm run build:lib` | Gera a biblioteca npm em `dist-lib/` (ESM, CJS, `.d.ts`, `.d.cts` e `styles.css`) |
| `npm run check:lib` | Falha (exit 1) se `dist-lib/` estiver ausente, com arquivos extras/faltantes ou dessincronizado do fonte |
| `npm run check:wasm` | Falha (exit 1) nomeando o arquivo se `wasm/` estiver pendente, adulterado ou defasado de `pkg-web/` |
| `npm run benchmark` | Gera corpora sintéticos determinísticos, mede CLD1 v2 (`dist-lib/index.js`) vs `gzip-6`/`gzip-9`/`zstd` nativo (`node:zlib`) e verifica round-trip SHA-256 |
| `npm run benchmark:dict` | Compara `zstd-3`/`zstd-19` com e sem dicionário no corpus pequeno (1–10 KB) e nos 3 corpora grandes (critério `≥ +5%`) |
| `npm run preview` | Serve localmente a build de produção |
| `npm run clean` | Remove os diretórios de build (`dist`, `dist-embed` e `dist-lib`) |
