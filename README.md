# Compressor Lossless

Widget universal de **compressão sem perda (*lossless*)** que executa **100% no navegador** (Web Worker dedicado; ou em Node.js/Bun no núcleo puro), sem rede, sem API keys e sem telemetria. Oferece o motor **Rust/WASM (`zstd`)** no contêiner auditável **`CLD1` v3** em dois modos (**`v3 rápido` / `zstd-3`** padrão e **`v3 forte` / `zstd-19`**), mantendo o **`CLD1` v2** puro TypeScript como modo inspecionável (e leitura retroativa de `v1`/`v2`/`v3`).

## Limites honestos

- **Nenhum modo vence taxa e velocidade ao mesmo tempo:** no benchmark Rust/WASM (Fase 0 auditada), só **`zstd-19`** (`v3 forte`) bateu `gzip-6` em taxa (`39,37x` / `22,06x` / `82,28x`) e só **`zstd-1/3`** (`v3 rápido`) bateu `46x–184x` a velocidade do `CLD1 v2`. Veja [`docs/fase0-rust-wasm.md`](docs/fase0-rust-wasm.md) e [`docs/benchmark.md`](docs/benchmark.md).
- **Arquivos já comprimidos não encolhem** (JPEG, PNG, MP4, MP3, ZIP, gzip) e podem crescer pelo overhead de cabeçalho e rodapé (`+32 B` em `CLD1` v2; `+52 B` fixos em `CLD1` v3).
- **`CLD1` v1 legado não tem checksum embutido** (`checksumVerificado: false`); arquivos `v2` e `v3` trazem rodapé SHA-256 de 32 bytes verificado automaticamente.
- **Não promete vencer `zstd`/`LZ4` nativos fora do navegador.**
- **Estratégia `.wasm` (sem rede externa):** o bundle embed não embute o `.wasm` (`719.654 B` cru na Fase 0) em base64 para não inflar o JS em ~959 KB. Ele carrega o arquivo irmão mesma-origem `wasm/motor_poc_bg.wasm` (ou `wasmUrl`/`wasmGlueUrl` mesma-origem) dentro do Web Worker. Se o `.wasm` não estiver servido ou a CSP bloquear WebAssembly, **não há fallback silencioso**: a UI exibe erro orientado com botão para alternar manualmente para **`CLD1` v2**.
- **Requisitos de CSP:** além de `worker-src 'self' blob:;` (Worker via Blob URL), o modo WASM exige `script-src 'self' 'wasm-unsafe-eval';` e `connect-src 'self';`. Sem `'wasm-unsafe-eval'`, o widget continua funcional no modo `CLD1` v2.
- **Pacote npm preparado, mas ainda não publicado** (`"private": true` e `repository.url` com placeholder).

## Como usar

### 1. Componente React (`<CompressorWidget />`)

```tsx
import { CompressorWidget, type ResultadoWidget } from './src/widget';

export function MinhaPagina() {
  const handleResultado = (res: ResultadoWidget) => {
    console.log(res.versao, res.modoV3, res.tamanhoComprimido, res.sha256, res.roundTripOk);
  };

  return (
    <CompressorWidget
      tema="auto"                  // 'claro' | 'escuro' | 'auto'
      idioma="pt-BR"               // 'pt-BR' | 'en'
      modoPadrao="v3-rapido"       // 'v3-rapido' (padrão) | 'v3-forte' | 'cld1-v2'
      wasmUrl="/wasm/motor_poc_bg.wasm"
      wasmGlueUrl="/wasm/motor_poc.js"
      limiteBytes={8 * 1024 * 1024} // padrão: 8 MiB
      mostrarGzip={true}
      onResultado={handleResultado}
    />
  );
}
```

### 2. Script embutível em HTML puro (Shadow DOM)

```html
<div id="compressor"></div>
<script src="compressor-widget.js"></script>
<script>
  const instancia = CompressorWidget.mount('#compressor', {
    tema: 'auto',
    idioma: 'pt-BR',
    modoPadrao: 'v3-rapido',
    wasmUrl: '/wasm/motor_poc_bg.wasm',
    wasmGlueUrl: '/wasm/motor_poc.js',
    limiteBytes: 8 * 1024 * 1024,
    mostrarGzip: true,
    onResultado: (r) => console.log(r.versao, r.tamanhoOriginal, r.tamanhoComprimido, r.sha256),
  });
</script>
```

### 3. Núcleo puro (sem React nem DOM)

```ts
import { comprimir, descomprimir, verificar, comprimirV3, descomprimirV3, verificarV3 } from 'compressor-lossless';

// CLD1 v2 (TypeScript puro, inspecionável, sem WASM)
const r2 = await comprimir(JSON.stringify([{ status: 'ativo' }, { status: 'ativo' }]), { compararGzip: true });

// CLD1 v3 (exige motor zstd WASM registrado ou passado em `opcoes.motor`, sem fallback silencioso)
// const r3 = await comprimirV3(dados, { modo: 'rapido', motor });
```

## Benchmark resumido

Reproduza localmente (sem rede e sem dependências extras):

```bash
npm ci && npm run benchmark
```

Corpora sintéticos determinísticos (seed `20261228`, `Node v22.24.0`, `linux 4.19.0-gvisor x64`):

| Corpus | Original (B) | CLD1 v2 | gzip-6 (`node:zlib`) |
| --- | ---: | ---: | ---: |
| `json-licitacoes` | 2.500.451 | 256.862 B (`9,73x` / 89,7%) | 100.118 B (`24,98x` / 96,0%) |
| `logs-ndjson` | 2.500.246 | 475.945 B (`5,25x` / 81,0%) | 153.434 B (`16,30x` / 93,9%) |
| `texto-markdown` | 1.000.583 | 30.550 B (`32,75x` / 96,9%) | 18.445 B (`54,25x` / 98,2%) |

Resultados completos de `CLD1 v2`, `gzip-6/9` e `zstd` nativo em [`docs/benchmark.md`](docs/benchmark.md). Números da Fase 0 Rust/WASM (`zstd-1/3/19` em `.wasm`) em [`docs/fase0-rust-wasm.md`](docs/fase0-rust-wasm.md).

## Tamanhos medidos dos artefatos (Fase 3 — antes dos binários `wasm/` pendentes)

- **`dist-embed/compressor-widget.js`**: `316.933 B` (`309,50 KB` | gzip: `94.021 B` / `91,82 KB`), Worker embutido: `39.145 chars`.
- **`dist-lib/`**: `index.js` `39.295 B` (gzip `11.085 B`), `index.cjs` `31.731 B`, `react.js` `92.553 B`, `embed.js` `113.733 B`, `styles.css` `17.951 B` — tabela completa em [`docs/arquitetura.md`](docs/arquitetura.md).
- **Tarball (`npm pack --dry-run`, com `wasm/manifest.json` apenas):** `231.406 B` compactado / `836.689 B` descompactado (`37` arquivos).
- **Artefatos binários em `wasm/`:** `.wasm` (`719.654 B` cru na Fase 0), `motor_poc.js` (target `web`/ESM) e `niche-v1.dict` (`≤ 32 KiB`) **pendentes de build/treino** neste ambiente sem Rust/clang/zstd — veja [`docs/dicionario-e-artefatos.md`](docs/dicionario-e-artefatos.md).

## Documentação detalhada

- [Formato binário `CLD1` (`.cljson`) — v1, v2 e v3](docs/formato-cld1.md) — cabeçalho, dicionário, opcodes, rodapé SHA-256, especificação byte a byte do v3 e compatibilidade.
- [Dicionário de nicho e artefatos binários (`wasm/`)](docs/dicionario-e-artefatos.md) — `dictId = 1`, critério de 5%, distribuição no tarball npm, `check:wasm`, `T-19`/`T-20`/`T-21` e comandos de geração/medição.
- [Fase 0 — PoC Rust + WASM (zstd)](docs/fase0-rust-wasm.md) — crate, números auditados, `.wasm` e correções F0-01/F0-02/F0-03.
- [Benchmark completo (reproduzível)](docs/benchmark.md) — ambiente, corpora sintéticos, SHA-256, `gzip-9`, `zstd`, tempos e leitura honesta.
- [Segurança, privacidade e CSP](docs/seguranca.md) — limites do codec, `wasm-unsafe-eval`, `worker-src 'self' blob:`, nota do `npm run dev` (I-01) e `metadata.json` (I-02).
- [Arquitetura e camadas](docs/arquitetura.md) — 4 camadas, estrutura de pastas, contrato da API pública (incluindo v3), tamanhos de `dist-embed/` e `dist-lib/`, scripts e publicação manual futura.
