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

## Ambientes das medições registradas

### 1. Medição completa em auditoria (inclui `v3 rápido/forte` e `+dict`)

- **Comando:** `node scripts/benchmark.mjs --require-wasm` (clone limpo da `main`)
- **Corpora:** determinísticos seed `20261228` (pequeno: `40` arquivos `1–10 KB`, seed disjunta `20280189`)
- **Metodologia:** mediana de `5` execuções com aquecimento; **round-trip SHA-256 OK nas 32 linhas**
- **Artefatos irmãos em `wasm/` (`status: "ready"`):** `motor_poc_bg.wasm` (`739.999 B`), `motor_poc.js` (`14.015 B`), `niche-v1.dict` (`32.768 B`, `dictId = 1`)
- **Corte padrão do dicionário:** `≤ 65.536 B` (`64 KiB`, política `auto-cutoff`)
- *Nota sobre escopo dos dados:* o resumo da auditoria publicou as **razões exatas** para os 4 corpora × 6 colunas abaixo; os bytes comprimidos, `ms` e `MB/s` individuais das linhas `v3`/`+dict` não foram reimpressos no resumo e por isso **não** foram estimados nem inventados aqui. **Tempos e MB/s variam por máquina; bytes e razões não.**

### 2. Medição de baseline executada neste contêiner (`CLD1 v2`, `gzip-6/9`, `zstd` nativo)

- **Data:** `2026-12-30T00:36:20.126Z`
- **Node:** `v22.24.0`
- **SO:** `linux 4.19.0-gvisor x64` (`2 vCPUs`, `CPU: unknown`)
- **Fonte do codec:** `dist-lib/index.js` (build do núcleo puro)
- **WASM neste contêiner:** `wasm/` está sincronizado (`status: "ready"`), porém `crates/motor-poc/pkg/` (target `nodejs`) não está presente neste contêiner sem `rustc`/`cargo`/`clang`; por isso `ms` e `MB/s` de `v3`/`+dict` não foram remedidos aqui.
- **Seed fixa (grandes):** `20261228` · **Seed pequena (disjunta):** `20280189`
- **Metodologia:** `1` aquecimento + `5` execuções medidas (mediana), MB/s decimal = `(bytes / 10^6) / s`, round-trip SHA-256 verificado
- **zstd nativo:** medido via `node:zlib` (`zlib.zstdCompressSync` / `zstdDecompressSync`, nível padrão)

## Corpora sintéticos determinísticos

> Estes corpora **não são dados reais coletados em produção** — são gerados localmente por PRNG próprio (`mulberry32`) em `scripts/benchmark-corpus.mjs`. Por virem do mesmo gerador sintético (ainda que com seeds disjuntas entre treino `20261228 ^ 0xD1C7` e avaliação `20261228 ^ 0x5A11`), **o ganho real do dicionário em dados heterogêneos tende a ser menor**.

- **`json-licitacoes`** (JSON de licitações sintético, estilo PNCP): `2.500.451 B` (1904 registros/seções) · SHA-256: `225cc439cdc3f1c048ba6a8de3a4a5a6c3e9e2c7ae4cc381294b8cbf0c921854`
- **`logs-ndjson`** (Logs NDJSON sintéticos): `2.500.246 B` (8108 registros/seções) · SHA-256: `40d1c05b33d3443b6089b09c86c7927ef77177aaef979fd82e66749a2d01ae86`
- **`texto-markdown`** (Texto/Markdown repetitivo sintético): `1.000.583 B` (1149 registros/seções) · SHA-256: `60be8aca36f0520fa930e0bce494c6273a3e183dc7c37f0f4936051352a082f0`
- **`pequeno-40-arqs`** (Corpus pequeno: 20 JSON PNCP + 20 NDJSON, 1–10 KB): `219.076 B` (40 arquivos) · SHA-256 manifesto: `44748f61d16526308089dfde9568d95d6c66284d3773e8c7249ea67d7b4ea51c`

## Tabela de razões medida em auditoria (`--require-wasm`, SHA-256 OK nas 32 linhas)

| Corpus | Original | CLD1 v2 | v3 rápido | v3 forte | rápido+dict | forte+dict | gzip-6 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `json-licitacoes` | 2.500.451 B | 9,73x | 23,52x | 39,34x | 23,55x | 36,92x | 24,98x |
| `logs-ndjson` | 2.500.246 B | 5,25x | 13,38x | 22,05x | 13,29x | 20,87x | 16,30x |
| `texto-markdown` | 1.000.583 B | 32,75x | 39,44x | 81,93x | 39,40x | 71,28x | 54,25x |
| `pequeno 1–10 KB` | 219.076 B | 2,37x | 4,65x | 5,00x | 12,07x | 16,63x | 5,12x |

*Tempos (`ms`) e throughput (`MB/s`) variam por máquina; tamanhos em bytes e razões acima são determinísticos em qualquer ambiente.*

## Tabela de baseline com `ms` e `MB/s` executada neste contêiner

| Corpus | Motor | Original (B) | Comprimido (B) | Razão | Redução | Enc (ms) | Enc (MB/s) | Dec (ms) | Dec (MB/s) | Round-trip |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `json-licitacoes` | CLD1 v2 | 2.500.451 | 256.862 | 9,73x | 89,7% | 494,3 ms | 5,1 MB/s | 156,9 ms | 15,9 MB/s | OK |
| `json-licitacoes` | gzip-6 (node:zlib) | 2.500.451 | 100.118 | 24,98x | 96,0% | 14,7 ms | 169,8 MB/s | 10,6 ms | 234,9 MB/s | OK |
| `json-licitacoes` | gzip-9 (node:zlib) | 2.500.451 | 92.240 | 27,11x | 96,3% | 40,5 ms | 61,7 MB/s | 3,5 ms | 710,1 MB/s | OK |
| `json-licitacoes` | zstd (node:zlib, padrão) | 2.500.451 | 106.235 | 23,54x | 95,8% | 7,5 ms | 334,6 MB/s | 2,4 ms | 1032,1 MB/s | OK |
| `logs-ndjson` | CLD1 v2 | 2.500.246 | 475.945 | 5,25x | 81,0% | 527,2 ms | 4,7 MB/s | 169,0 ms | 14,8 MB/s | OK |
| `logs-ndjson` | gzip-6 (node:zlib) | 2.500.246 | 153.434 | 16,30x | 93,9% | 22,9 ms | 109,1 MB/s | 4,0 ms | 631,9 MB/s | OK |
| `logs-ndjson` | gzip-9 (node:zlib) | 2.500.246 | 136.105 | 18,37x | 94,6% | 60,1 ms | 41,6 MB/s | 3,2 ms | 769,4 MB/s | OK |
| `logs-ndjson` | zstd (node:zlib, padrão) | 2.500.246 | 186.908 | 13,38x | 92,5% | 10,4 ms | 241,6 MB/s | 10,5 ms | 238,9 MB/s | OK |
| `texto-markdown` | CLD1 v2 | 1.000.583 | 30.550 | 32,75x | 96,9% | 290,8 ms | 3,4 MB/s | 92,6 ms | 10,8 MB/s | OK |
| `texto-markdown` | gzip-6 (node:zlib) | 1.000.583 | 18.445 | 54,25x | 98,2% | 4,4 ms | 226,6 MB/s | 0,9 ms | 1078,4 MB/s | OK |
| `texto-markdown` | gzip-9 (node:zlib) | 1.000.583 | 16.283 | 61,45x | 98,4% | 6,2 ms | 160,7 MB/s | 0,9 ms | 1113,2 MB/s | OK |
| `texto-markdown` | zstd (node:zlib, padrão) | 1.000.583 | 25.316 | 39,52x | 97,5% | 1,4 ms | 713,8 MB/s | 0,8 ms | 1311,2 MB/s | OK |
| `pequeno-40-arqs` | CLD1 v2 | 219.076 | 92.321 | 2,37x | 57,9% | 34,8 ms | 6,3 MB/s | 12,0 ms | 18,3 MB/s | OK |
| `pequeno-40-arqs` | gzip-6 (node:zlib) | 219.076 | 42.789 | 5,12x | 80,5% | 3,9 ms | 56,5 MB/s | 1,0 ms | 222,8 MB/s | OK |
| `pequeno-40-arqs` | gzip-9 (node:zlib) | 219.076 | 42.463 | 5,16x | 80,6% | 4,3 ms | 51,0 MB/s | 1,0 ms | 225,2 MB/s | OK |
| `pequeno-40-arqs` | zstd (node:zlib, padrão) | 219.076 | 45.005 | 4,87x | 79,5% | 2,7 ms | 81,3 MB/s | 3,2 ms | 67,4 MB/s | OK |

*Para gerar localmente também `ms` e `MB/s` de `v3 rápido/forte` e `+dict` em `benchmark/results.json`, execute `npm run build:wasm && npm run train:dict && npm run sync:wasm && node scripts/benchmark.mjs --require-wasm` em máquina com Rust + Clang/LLVM + `zstd`.*

## Leitura honesta dos números

- **Nenhum modo vence taxa e velocidade ao mesmo tempo:** `v3 rápido` (`zstd-3`) prioriza latência e fica abaixo do `gzip-6` nos 3 corpora grandes (`23,52x` vs `24,98x`; `13,38x` vs `16,30x`; `39,44x` vs `54,25x`). `v3 forte` (`zstd-19`) vence em taxa nos 3 corpora grandes (`39,34x` / `22,05x` / `81,93x`), porém é bem mais lento.
- **Dicionário ajuda arquivo pequeno e atrapalha arquivo grande:** no corpus pequeno (`1–10 KB`), `forte+dict` atinge `16,63x` contra `5,12x` do `gzip-6` e `5,00x` sem dicionário (`rápido+dict` vai de `4,65x` para `12,07x`). Nos 3 corpora grandes, `forte+dict` fica abaixo de `v3 forte` sem dicionário (`36,92x` vs `39,34x`; `20,87x` vs `22,05x`; `71,28x` vs `81,93x`) — por isso o corte automático **`≤ 64 KiB` (`65.536 B`)**.
- **Corpus sintético determinístico:** treino e avaliação do dicionário vêm do mesmo gerador (seeds disjuntas) — ganho em dado real tende a ser menor.
- **Custo declarado:** `.wasm` **`739.999 B`** + dicionário **`32.768 B`** (mais glue ESM `motor_poc.js` `14.015 B`) servidos como arquivos irmãos mesma-origem em `wasm/`.
- **Onde o `CLD1 v2` perde:** perde em taxa e em velocidade para `gzip-6`, `gzip-9`, `zstd` nativo e `v3` em todos os corpora (inclusive no conjunto pequeno de 40 arquivos: `2,37x` contra `5,12x` do `gzip-6` e `4,87x` do `zstd` nativo). Em `logs-ndjson`, cai para `5,25x` porque timestamps e `request_id` quebram tokens inteiros sem codificação entrópica (Huffman/FSE). Seu valor está em **privacidade local, formato simples/inspecionável e ausência de WASM**.
- **Fora do navegador**, o `zstd` nativo (`node:zlib`) é imbatível em throughput (`241,6–713,8 MB/s` enc, `238,9–1311,2 MB/s` dec nos corpora grandes medidos aqui).
