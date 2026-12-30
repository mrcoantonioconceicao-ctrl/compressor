# Compressor Lossless

Widget universal de **compressão sem perda (*lossless*)** que executa **100% no navegador** (Web Worker dedicado; ou em Node.js/Bun no núcleo puro), sem rede, sem API keys e sem telemetria. Oferece o motor **Rust/WASM (`zstd`)** no contêiner auditável **`CLD1` v3** em dois modos (**`v3 rápido` / `zstd-3`** padrão e **`v3 forte` / `zstd-19`**), com **dicionário de nicho (`dictId = 1`) automático somente para entradas `≤ 64 KiB`**, mantendo o **`CLD1` v2** puro TypeScript como modo inspecionável (e leitura retroativa de `v1`/`v2`/`v3`).

## Limites honestos

- **Nenhum modo vence taxa e velocidade ao mesmo tempo:** `v3 rápido` (`zstd-3`) prioriza latência interativa (taxa inferior ao `gzip-6`); `v3 forte` (`zstd-19`) vence em taxa nos corpora grandes, mas é bem mais lento. Veja [`docs/benchmark.md`](docs/benchmark.md) e [`docs/fase0-rust-wasm.md`](docs/fase0-rust-wasm.md).
- **Dicionário de nicho ajuda arquivo pequeno e atrapalha arquivo grande:** na política padrão **`auto-cutoff` (`≤ 64 KiB` / `65.536 B`)**, entradas pequenas usam `dictId = 1` (quando `niche-v1.dict` está disponível/registrado) e entradas `> 64 KiB` usam `dictId = 0`. A opção explícita do usuário sempre vence o padrão nos dois sentidos. Treino e avaliação usam o mesmo gerador sintético (seeds disjuntas) — em dados reais o ganho tende a ser menor.
- **Arquivos já comprimidos não encolhem** (JPEG, PNG, MP4, MP3, ZIP, gzip) e podem crescer pelo overhead de cabeçalho e rodapé (`+32 B` em `CLD1` v2; `+52 B` fixos em `CLD1` v3).
- **`CLD1` v1 legado não tem checksum embutido** (`checksumVerificado: false`); arquivos `v2` e `v3` trazem rodapé SHA-256 de 32 bytes verificado automaticamente.
- **Não promete vencer `zstd`/`LZ4` nativos fora do navegador.**
- **Estratégia `.wasm` e dicionário (sem rede externa):** o bundle embed não embute `.wasm` nem `.dict` em base64. Eles são servidos como arquivos irmãos mesma-origem em `wasm/` (`motor_poc_bg.wasm`, `motor_poc.js` target `web`/ESM e `niche-v1.dict`). Se o `.wasm` faltar ou a CSP bloquear WebAssembly, **não há fallback silencioso**: a UI exibe erro orientado com botão para alternar manualmente para **`CLD1` v2**.
- **Requisitos de CSP:** além de `worker-src 'self' blob:;`, o modo WASM exige `script-src 'self' 'wasm-unsafe-eval';` e `connect-src 'self';`. Sem `'wasm-unsafe-eval'`, o widget continua funcional no modo `CLD1` v2.
- **Pacote npm preparado, mas ainda não publicado** (`"private": true` e `repository.url` com placeholder).

## Como usar

### 1. Componente React (`<CompressorWidget />`)

```tsx
import { CompressorWidget, type ResultadoWidget } from './src/widget';

export function MinhaPagina() {
  const handleResultado = (res: ResultadoWidget) => {
    console.log(res.versao, res.modoV3, res.dictId, res.tamanhoComprimido, res.sha256, res.roundTripOk);
  };

  return (
    <CompressorWidget
      tema="auto"                  // 'claro' | 'escuro' | 'auto'
      idioma="pt-BR"               // 'pt-BR' | 'en'
      modoPadrao="v3-rapido"       // 'v3-rapido' (padrão) | 'v3-forte' | 'cld1-v2'
      dicionarioPadrao="auto"      // 'auto' (≤ 64 KiB, padrão) | 'ligado' | 'desligado'
      wasmUrl="/wasm/motor_poc_bg.wasm"
      wasmGlueUrl="/wasm/motor_poc.js"
      dictUrl="/wasm/niche-v1.dict"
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
    dicionarioPadrao: 'auto',
    wasmUrl: '/wasm/motor_poc_bg.wasm',
    wasmGlueUrl: '/wasm/motor_poc.js',
    dictUrl: '/wasm/niche-v1.dict',
    limiteBytes: 8 * 1024 * 1024,
    mostrarGzip: true,
    onResultado: (r) => console.log(r.versao, r.dictId, r.tamanhoOriginal, r.tamanhoComprimido, r.sha256),
  });
</script>
```

### 3. Núcleo puro (sem React nem DOM)

```ts
import { comprimir, descomprimir, verificar, comprimirV3, descomprimirV3, verificarV3 } from 'compressor-lossless';

// CLD1 v2 (TypeScript puro, inspecionável, sem WASM)
const r2 = await comprimir(JSON.stringify([{ status: 'ativo' }, { status: 'ativo' }]), { compararGzip: true });

// CLD1 v3 (exige motor zstd WASM registrado/passado em `opcoes.motor`, sem fallback silencioso).
// Com dicionário id=1 registrado: ≤ 64 KiB usa dictId=1 por padrão; > 64 KiB usa dictId=0.
// Opção explícita (`usarDicionario: true|false` ou `dictId`) sempre vence o corte.
// const r3 = await comprimirV3(dados, { modo: 'rapido', motor });
```

## Benchmark v2 resumido

Reproduza localmente com um único comando (sem rede e sem dependências extras):

```bash
npm ci && npm run benchmark
# Com artefatos WASM e dicionário reais obrigatórios:
npm run build:wasm && npm run train:dict && npm run sync:wasm && node scripts/benchmark.mjs --require-wasm
```

Razões medidas em auditoria (clone limpo da `main`, `node scripts/benchmark.mjs --require-wasm`, corpora sintéticos determinísticos seed `20261228`, pequeno `20280189`, 40 arquivos `1–10 KB`, mediana de 5 com aquecimento, **round-trip SHA-256 OK nas 32 linhas**):

| Corpus | Original | CLD1 v2 | v3 rápido | v3 forte | rápido+dict | forte+dict | gzip-6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `json-licitacoes` | 2.500.451 B | 9,73x | 23,52x | 39,34x | 23,55x | 36,92x | 24,98x |
| `logs-ndjson` | 2.500.246 B | 5,25x | 13,38x | 22,05x | 13,29x | 20,87x | 16,30x |
| `texto-markdown` | 1.000.583 B | 32,75x | 39,44x | 81,93x | 39,40x | 71,28x | 54,25x |
| `pequeno 1–10 KB` | 219.076 B | 2,37x | 4,65x | 5,00x | 12,07x | 16,63x | 5,12x |

**Leitura honesta:** nenhum modo vence taxa e velocidade ao mesmo tempo (`v3 rápido` prioriza latência e fica abaixo do `gzip-6` nos corpora grandes; `v3 forte` vence em taxa e é bem mais lento). O dicionário ajuda arquivo pequeno (`forte+dict 16,63x` vs `gzip-6 5,12x`) e atrapalha arquivo grande (`forte+dict` abaixo de `v3 forte` nos 3 corpora grandes) — por isso o corte automático `≤ 64 KiB`. Treino e avaliação vêm do mesmo gerador sintético (seeds disjuntas); o ganho em dados reais tende a ser menor. Tempos variam por máquina; tamanhos e razões não. Tabela completa (incluindo `gzip-9`, `zstd` nativo, ms/MB/s medidos localmente e SHA-256 dos corpora) em [`docs/benchmark.md`](docs/benchmark.md).

## Tamanhos medidos dos artefatos

- **`dist-embed/compressor-widget.js`**: `322.279 B` (`314,73 KB` | gzip: `95.416 B` / `93,18 KB`), Worker embutido: `41.690 chars`.
- **`dist-lib/`**: `index.js` `39.883 B` (gzip `11.299 B`), `index.cjs` `32.231 B`, `react.js` `97.880 B`, `embed.js` `119.909 B`, `styles.css` `18.634 B` — tabela completa em [`docs/arquitetura.md`](docs/arquitetura.md).
- **Artefatos binários em `wasm/` (`status: "ready"`, arquivos irmãos mesma-origem):** `motor_poc_bg.wasm` `739.999 B`, `motor_poc.js` `14.015 B` (target `web`/ESM), `niche-v1.dict` `32.768 B` (`dictId = 1`), `manifest.json` `822 B` — hashes SHA-256 em [`docs/dicionario-e-artefatos.md`](docs/dicionario-e-artefatos.md).
- **Tarball (`npm pack --dry-run`, com `wasm/` completo):** `456.955 B` (`457,0 kB`) compactado / `1.657.564 B` descompactado (`40` arquivos).

## Documentação detalhada

- [Formato binário `CLD1` (`.cljson`) — v1, v2 e v3](docs/formato-cld1.md) — cabeçalho, dicionário, opcodes, rodapé SHA-256, especificação byte a byte do v3 e compatibilidade.
- [Dicionário de nicho e artefatos binários (`wasm/`)](docs/dicionario-e-artefatos.md) — `dictId = 1`, corte `≤ 64 KiB` (`F3-03`), distribuição no tarball npm, `check:wasm`, `T-19`/`T-20`/`T-21` e comandos de geração/medição.
- [Fase 0 — PoC Rust + WASM (zstd)](docs/fase0-rust-wasm.md) — crate, números auditados, `.wasm` e correções F0-01/F0-02/F0-03.
- [Benchmark público v2 (reproduzível)](docs/benchmark.md) — ambiente, corpora sintéticos, SHA-256, `gzip-6/9`, `zstd` nativo, MB/s e leitura honesta.
- [Segurança, privacidade e CSP](docs/seguranca.md) — limites do codec, `wasm-unsafe-eval`, `worker-src 'self' blob:`, nota do `npm run dev` (I-01) e `metadata.json` (I-02).
- [Arquitetura e camadas](docs/arquitetura.md) — 4 camadas, estrutura de pastas, contrato da API pública (incluindo v3 e corte do dicionário), tamanhos de `dist-embed/` e `dist-lib/`, scripts e publicação manual futura.
