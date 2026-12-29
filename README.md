# Compressor Lossless

Widget universal de **compressão sem perda (*lossless*)** que executa **100% no navegador** (ou em Node.js/Bun/Web Workers no núcleo puro), sem rede, sem API keys e sem telemetria. Projetado para **JSON repetitivo e texto auditável**, com integridade verificável bit a bit via **SHA-256 embutido** no formato binário `CLD1` v2.

## Limites honestos

- **Não vence `gzip` ou `zstd` em taxa nem em velocidade** — veja os números medidos em [`docs/benchmark.md`](docs/benchmark.md).
- **Arquivos já comprimidos não encolhem** (JPEG, PNG, MP4, MP3, ZIP, gzip) e podem crescer pelo custo do cabeçalho e rodapé.
- **Entradas pequenas ou com pouca repetição podem crescer** (taxa `< 1x`, economia negativa).
- **`CLD1` v1 legado não tem checksum embutido** (`checksumVerificado: false`); arquivos novos usam **`CLD1` v2** com rodapé SHA-256 de 32 bytes (+32 B).
- **Pacote npm preparado, mas ainda não publicado** (`"private": true` e `repository.url` com placeholder). O bundle embutível usa Blob URL para o Web Worker e exige `worker-src 'self' blob:;` em CSPs restritas.

## Como usar

### 1. Componente React (`<CompressorWidget />`)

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

### 2. Script embutível em HTML puro (Shadow DOM)

```html
<div id="compressor"></div>
<script src="compressor-widget.js"></script>
<script>
  const instancia = CompressorWidget.mount('#compressor', {
    tema: 'auto',
    idioma: 'pt-BR',
    limiteBytes: 8 * 1024 * 1024,
    mostrarGzip: true,
    onResultado: (r) => console.log(r.tamanhoOriginal, r.tamanhoComprimido, r.sha256),
  });
</script>
```

### 3. Núcleo puro (sem React nem DOM)

```ts
import { comprimir, descomprimir, verificar } from './src/core';

const resultado = await comprimir(
  JSON.stringify([{ status: 'ativo', tipo: 'padrao' }, { status: 'ativo', tipo: 'padrao' }]),
  { compararGzip: true }
);
const check = await verificar(resultado.bytes);
const restaurado = await descomprimir(resultado.bytes);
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

Resultados completos (incluindo `gzip-9`, `zstd`, tempos, SHA-256 dos corpora e leitura honesta): [`docs/benchmark.md`](docs/benchmark.md).

## Status e qualidade

- **Testes:** `66` testes unitários anteriores + novos testes do contêiner v3 (`npm test`) + `2` E2E em Chromium real (`npm run test:e2e`), cobrindo round-trip, fuzzing, segurança, embed/Worker/Shadow DOM e CSP. (`T-14` e `T-15` com motor WASM real aguardam compilação Rust/WASM local/CI.)
- **CI:** verde com checagens de sincronismo de artefatos (`check:embed` e `check:lib`), `tsc --noEmit` e build.
- **Formatos:** `CLD1` v2 (padrão do widget/embed atual, SHA-256 de 32 B no rodapé), `CLD1` v1 legado (leitura retroativa sem checksum) e **`CLD1` v3** (contêiner zstd em `src/core/cld1v3.ts` com dois modos: `rapido` nível 3 e `forte` nível 19; widget/embed **ainda não usam v3** — previsto para a Fase 2).
- **Motor Rust/WASM (Fase 0 auditada):** `.wasm` de `719.654 B` (antes de `wasm-opt`); `zstd-19` bateu `gzip-6` (`39,37x` / `22,06x` / `82,28x`) e `zstd-1/3` bateram `46x–184x` a velocidade do CLD1 v2 — detalhes em [`docs/fase0-rust-wasm.md`](docs/fase0-rust-wasm.md).
- **Execução rápida:** `npm install && npm test && npm run build` (Node.js 22+).

## Documentação detalhada

- [Formato binário `CLD1` (`.cljson`) — v1, v2 e v3](docs/formato-cld1.md) — cabeçalho, dicionário, opcodes, rodapé SHA-256, especificação byte a byte do v3 e compatibilidade.
- [Fase 0 — PoC Rust + WASM (zstd)](docs/fase0-rust-wasm.md) — crate isolada, números auditados, `.wasm` e correções F0-01/F0-02/F0-03.
- [Benchmark completo (reproduzível)](docs/benchmark.md) — ambiente, corpora sintéticos, SHA-256, `gzip-9`, `zstd`, tempos e leitura honesta.
- [Segurança, privacidade e CSP](docs/seguranca.md) — limites do codec, contenção contra *decompression bombs*, uploads, downloads, CSP recomendada, nota do `npm run dev` (I-01) e `metadata.json` (I-02).
- [Arquitetura e camadas](docs/arquitetura.md) — 4 camadas, estrutura de pastas, contrato da API pública, tamanhos de `dist-embed/` e `dist-lib/`, publicação manual futura.
- [Scripts disponíveis](docs/arquitetura.md#scripts-disponíveis) — todos os comandos npm e pré-requisitos locais.
