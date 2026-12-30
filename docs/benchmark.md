# Benchmark público v2 (reproduzível)

[← Voltar ao README](../README.md)

Um único comando reproduz a tabela completa nos 3 corpora grandes determinísticos (seed `20261228`) **e** no corpus pequeno de avaliação (40 arquivos 1–10 KB, seed disjunta `20280189`), sem rede e sem instalar dependências extras:

```bash
npm ci && npm run benchmark
```

Para exigir que os artefatos reais Rust/WASM (`crates/motor-poc/pkg/`) e o dicionário (`wasm/niche-v1.dict`) estejam presentes e falhar caso contrário:

```bash
npm run build:wasm && npm run train:dict && npm run sync:wasm && node scripts/benchmark.mjs --require-wasm
```

O script importa o codec real de `dist-lib/index.js`, gera os corpora **sintéticos e determinísticos** em memória (`scripts/benchmark-corpus.mjs`), executa `1` aquecimento + `5` medições (mediana) por corpus × motor, calcula throughput em **MB/s decimal = `(bytes / 10^6) / s`** e **falha com código ≠ 0** se qualquer round-trip divergir no SHA-256. Os dados crus são gravados em `benchmark/results.json` (ignorado pelo Git).

## Ambiente da medição registrada

- **Data:** `2026-12-30T00:36:20.126Z`
- **Node:** `v22.24.0`
- **SO:** `linux 4.19.0-gvisor x64` (`2 vCPUs`, `CPU: unknown`)
- **Fonte do codec:** `dist-lib/index.js` (build do núcleo puro)
- **Onde o WASM rodou:** não executado (artefatos Rust/WASM ausentes neste ambiente — sem `rustc`/`cargo`/`wasm-pack`/`clang`/`llvm-ar`/`zstd`)
- **Dicionário de nicho:** pendente (`wasm/niche-v1.dict` ausente neste ambiente)
- **Corte padrão do dicionário:** `≤ 65.536 B` (`64 KiB`, política `auto-cutoff`)
- **Seed fixa (grandes):** `20261228` · **Seed pequena (disjunta):** `20280189`
- **Metodologia:** `1` aquecimento + `5` execuções medidas (mediana), MB/s decimal = `(bytes / 10^6) / s`, round-trip SHA-256 verificado
- **zstd nativo:** medido via `node:zlib` (`zlib.zstdCompressSync` / `zstdDecompressSync`, nível padrão)
- *Nota:* **tempos e MB/s variam por máquina**; **bytes, razões, reduções e SHA-256 dos corpora são determinísticos** em qualquer ambiente.

## Corpora sintéticos determinísticos

> Estes corpora **não são dados reais coletados em produção** — são gerados localmente por PRNG próprio (`mulberry32`) em `scripts/benchmark-corpus.mjs`. Por virem do mesmo gerador sintético (ainda que com seeds disjuntas entre treino `20261228 ^ 0xD1C7` e avaliação `20261228 ^ 0x5A11`), **o ganho real do dicionário em dados heterogêneos tende a ser menor**.

- **`json-licitacoes`** (JSON de licitações sintético, estilo PNCP): `2.500.451 B` (1904 registros/seções) · SHA-256: `225cc439cdc3f1c048ba6a8de3a4a5a6c3e9e2c7ae4cc381294b8cbf0c921854`
- **`logs-ndjson`** (Logs NDJSON sintéticos): `2.500.246 B` (8108 registros/seções) · SHA-256: `40d1c05b33d3443b6089b09c86c7927ef77177aaef979fd82e66749a2d01ae86`
- **`texto-markdown`** (Texto/Markdown repetitivo sintético): `1.000.583 B` (1149 registros/seções) · SHA-256: `60be8aca36f0520fa930e0bce494c6273a3e183dc7c37f0f4936051352a082f0`
- **`pequeno-40-arqs`** (Corpus pequeno: 20 JSON PNCP + 20 NDJSON, 1–10 KB): `219.076 B` (40 arquivos) · SHA-256 manifesto: `44748f61d16526308089dfde9568d95d6c66284d3773e8c7249ea67d7b4ea51c`

## Tabela integral executada neste ambiente

| Corpus | Motor | Original (B) | Comprimido (B) | Razão | Redução | Enc (ms) | Enc (MB/s) | Dec (ms) | Dec (MB/s) | Round-trip |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `json-licitacoes` | CLD1 v2 | 2.500.451 | 256.862 | 9,73x | 89,7% | 494,3 ms | 5,1 MB/s | 156,9 ms | 15,9 MB/s | OK |
| `json-licitacoes` | v3 rápido (zstd-3, WASM) | 2.500.451 | PENDENTE | — | — | — | — | — | — | — |
| `json-licitacoes` | v3 forte (zstd-19, WASM) | 2.500.451 | PENDENTE | — | — | — | — | — | — | — |
| `json-licitacoes` | v3 rápido+dict (zstd-3, WASM) | 2.500.451 | PENDENTE | — | — | — | — | — | — | — |
| `json-licitacoes` | v3 forte+dict (zstd-19, WASM) | 2.500.451 | PENDENTE | — | — | — | — | — | — | — |
| `json-licitacoes` | gzip-6 (node:zlib) | 2.500.451 | 100.118 | 24,98x | 96,0% | 14,7 ms | 169,8 MB/s | 10,6 ms | 234,9 MB/s | OK |
| `json-licitacoes` | gzip-9 (node:zlib) | 2.500.451 | 92.240 | 27,11x | 96,3% | 40,5 ms | 61,7 MB/s | 3,5 ms | 710,1 MB/s | OK |
| `json-licitacoes` | zstd (node:zlib, padrão) | 2.500.451 | 106.235 | 23,54x | 95,8% | 7,5 ms | 334,6 MB/s | 2,4 ms | 1032,1 MB/s | OK |
| `logs-ndjson` | CLD1 v2 | 2.500.246 | 475.945 | 5,25x | 81,0% | 527,2 ms | 4,7 MB/s | 169,0 ms | 14,8 MB/s | OK |
| `logs-ndjson` | v3 rápido (zstd-3, WASM) | 2.500.246 | PENDENTE | — | — | — | — | — | — | — |
| `logs-ndjson` | v3 forte (zstd-19, WASM) | 2.500.246 | PENDENTE | — | — | — | — | — | — | — |
| `logs-ndjson` | v3 rápido+dict (zstd-3, WASM) | 2.500.246 | PENDENTE | — | — | — | — | — | — | — |
| `logs-ndjson` | v3 forte+dict (zstd-19, WASM) | 2.500.246 | PENDENTE | — | — | — | — | — | — | — |
| `logs-ndjson` | gzip-6 (node:zlib) | 2.500.246 | 153.434 | 16,30x | 93,9% | 22,9 ms | 109,1 MB/s | 4,0 ms | 631,9 MB/s | OK |
| `logs-ndjson` | gzip-9 (node:zlib) | 2.500.246 | 136.105 | 18,37x | 94,6% | 60,1 ms | 41,6 MB/s | 3,2 ms | 769,4 MB/s | OK |
| `logs-ndjson` | zstd (node:zlib, padrão) | 2.500.246 | 186.908 | 13,38x | 92,5% | 10,4 ms | 241,6 MB/s | 10,5 ms | 238,9 MB/s | OK |
| `texto-markdown` | CLD1 v2 | 1.000.583 | 30.550 | 32,75x | 96,9% | 290,8 ms | 3,4 MB/s | 92,6 ms | 10,8 MB/s | OK |
| `texto-markdown` | v3 rápido (zstd-3, WASM) | 1.000.583 | PENDENTE | — | — | — | — | — | — | — |
| `texto-markdown` | v3 forte (zstd-19, WASM) | 1.000.583 | PENDENTE | — | — | — | — | — | — | — |
| `texto-markdown` | v3 rápido+dict (zstd-3, WASM) | 1.000.583 | PENDENTE | — | — | — | — | — | — | — |
| `texto-markdown` | v3 forte+dict (zstd-19, WASM) | 1.000.583 | PENDENTE | — | — | — | — | — | — | — |
| `texto-markdown` | gzip-6 (node:zlib) | 1.000.583 | 18.445 | 54,25x | 98,2% | 4,4 ms | 226,6 MB/s | 0,9 ms | 1078,4 MB/s | OK |
| `texto-markdown` | gzip-9 (node:zlib) | 1.000.583 | 16.283 | 61,45x | 98,4% | 6,2 ms | 160,7 MB/s | 0,9 ms | 1113,2 MB/s | OK |
| `texto-markdown` | zstd (node:zlib, padrão) | 1.000.583 | 25.316 | 39,52x | 97,5% | 1,4 ms | 713,8 MB/s | 0,8 ms | 1311,2 MB/s | OK |
| `pequeno-40-arqs` | CLD1 v2 | 219.076 | 92.321 | 2,37x | 57,9% | 34,8 ms | 6,3 MB/s | 12,0 ms | 18,3 MB/s | OK |
| `pequeno-40-arqs` | v3 rápido (zstd-3, WASM) | 219.076 | PENDENTE | — | — | — | — | — | — | — |
| `pequeno-40-arqs` | v3 forte (zstd-19, WASM) | 219.076 | PENDENTE | — | — | — | — | — | — | — |
| `pequeno-40-arqs` | v3 rápido+dict (zstd-3, WASM) | 219.076 | PENDENTE | — | — | — | — | — | — | — |
| `pequeno-40-arqs` | v3 forte+dict (zstd-19, WASM) | 219.076 | PENDENTE | — | — | — | — | — | — | — |
| `pequeno-40-arqs` | gzip-6 (node:zlib) | 219.076 | 42.789 | 5,12x | 80,5% | 3,9 ms | 56,5 MB/s | 1,0 ms | 222,8 MB/s | OK |
| `pequeno-40-arqs` | gzip-9 (node:zlib) | 219.076 | 42.463 | 5,16x | 80,6% | 4,3 ms | 51,0 MB/s | 1,0 ms | 225,2 MB/s | OK |
| `pequeno-40-arqs` | zstd (node:zlib, padrão) | 219.076 | 45.005 | 4,87x | 79,5% | 2,7 ms | 81,3 MB/s | 3,2 ms | 67,4 MB/s | OK |

> **Pendência declarada (sem simulação):** as linhas `v3 … (WASM)` e `+dict` aparecem como `PENDENTE` porque este contêiner não contém `crates/motor-poc/pkg/`, `wasm/niche-v1.dict` nem toolchain Rust/clang/zstd. Nenhum número foi copiado ou estimado para preencher essas células. Para gerar e medir as linhas completas localmente ou no CI, execute `npm run build:wasm && npm run train:dict && npm run sync:wasm && node scripts/benchmark.mjs --require-wasm`.

## Leitura honesta dos números

- **Onde o `CLD1 v2` perde:** perde em taxa e em velocidade para `gzip-6`, `gzip-9` e `zstd` nativo em todos os corpora (inclusive no conjunto pequeno de 40 arquivos: `2,37x` contra `5,12x` do `gzip-6` e `4,87x` do `zstd` nativo). Em `logs-ndjson`, cai para `5,25x` porque timestamps e `request_id` quebram tokens inteiros sem codificação entrópica (Huffman/FSE). Seu valor está em **privacidade local, formato simples/inspecionável e ausência de WASM**.
- **Onde o motor `v3` (`zstd` em Rust/WASM) se posiciona** *(medição neste contêiner pendente; referência auditada da Fase 0/3 em [`fase0-rust-wasm.md`](fase0-rust-wasm.md))*:
  - **Nenhum modo vence taxa e velocidade ao mesmo tempo:** `v3 rápido` (`zstd-3`) prioriza latência interativa (mas perde em taxa para `gzip-6` nos 3 corpora grandes); `v3 forte` (`zstd-19`) supera `gzip-6`/`gzip-9` em taxa nos 3 corpora grandes, porém é bem mais lento.
  - **Custo do `.wasm`:** o binário WASM não é embutido em base64 no JS para não inflar o bundle embed — é servido como arquivo irmão mesma-origem em `wasm/` (719.654 B antes de `wasm-opt` na Fase 0; 739.999 B reportado na Fase 3 após inclusão das APIs de dicionário) + `niche-v1.dict` (`≤ 32 KiB`).
  - **Dicionário de nicho (`dictId = 1`):** na referência auditada da Fase 3, ajudou muito em arquivos pequenos (1–10 KB: `+179,99%` no `zstd-3` e `+276,34%` no `zstd-19`), mas **atrapalhou** nos corpora grandes de 1–2,5 MB (`−5%` a `−13%` no nível 19). Por isso a política padrão do código e do widget é **corte em `≤ 64 KiB` (`65.536 B`)**: acima do corte, grava `dictId = 0` por padrão (opção explícita do usuário sempre vence).
  - **Corpus sintético declarado:** treino e avaliação usam o mesmo gerador com seeds disjuntas; em arquivos reais heterogêneos, os ganhos do dicionário tendem a ser menores.
- **Fora do navegador**, o `zstd` nativo (`node:zlib`) é imbatível em throughput (`241,6–713,8 MB/s` enc, `238,9–1311,2 MB/s` dec nos corpora grandes medidos aqui).
