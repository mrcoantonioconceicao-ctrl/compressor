# Dicionário de nicho (`dictId = 1`) e distribuição de artefatos binários (`wasm/`)

[← Voltar ao README](../README.md)

## Status atual dos artefatos (`wasm/`)

> **Sincronizado (`status: "ready"`):** os três artefatos binários estão presentes e verificados por SHA-256 via `npm run check:wasm`: `wasm/motor_poc_bg.wasm` (`739.999 B`), `wasm/motor_poc.js` (`14.015 B`, target `web`/ESM) e `wasm/niche-v1.dict` (`32.768 B`, `dictId = 1`).
> **Nota deste contêiner:** `rustc`, `cargo`, `wasm-pack`, `clang`, `llvm-ar` e `zstd`, além de `crates/motor-poc/pkg/`/`pkg-web/` e `.git`, não estão presentes aqui — portanto rebuild/retreino exigem máquina local ou CI com a toolchain completa.

## Sequência exata para gerar, medir e validar (local / CI)

```bash
# 1. Compilar motor Rust/WASM (nodejs → pkg/ com F1-01 e web/ESM → pkg-web/)
npm run build:wasm

# 2. Versionar Cargo.lock (F1-03) — execute em clone com git:
git add crates/motor-poc/Cargo.lock && git commit -m "chore(wasm): versionar Cargo.lock (F1-03)"

# 3. Treinar dicionário determinístico de nicho (JSON licitações + logs NDJSON, zero dados reais)
npm run train:dict

# 4. Sincronizar binários + dicionário em wasm/ e atualizar SHA-256 em wasm/manifest.json
npm run sync:wasm

# 5. Validar integridade e sincronismo contra pkg-web/
npm run check:wasm

# 6. Medir ganho real (corpus pequeno 1–10 KB + 3 corpora grandes, mediana de 5 com aquecimento)
npm run benchmark:dict -- --require-artifacts

# 7. Executar T-14, T-15, T-19, T-20, T-21 e E2E T-17 em Chromium real
npm test && npm run test:e2e
```

## Especificação do dicionário de nicho

| Propriedade | Valor |
| --- | --- |
| **ID numérico (`dictId` no cabeçalho v3)** | `1` (`CLD1_V3_DICIONARIO_NICHO_ID`); `0` = sem dicionário |
| **Arquivo versionado** | `wasm/niche-v1.dict` |
| **Tamanho máximo no treino** | `32.768 B` (`32 KiB`, configurável via `--max-size`) |
| **Origem das amostras** | Sintéticas determinísticas via `generateDictTrainingSamples()` em `scripts/benchmark-corpus.mjs` — **nenhum dado real de cliente, zero rede** |
| **Seed de treino (disjunta da avaliação)** | `CORPUS_SEED ^ 0xD1C7` (`20261228 ^ 0xD1C7`) |
| **Seed de avaliação pequena (1–10 KB)** | `CORPUS_SEED ^ 0x5A11` (`20261228 ^ 0x5A11`, 20 lotes JSON + 20 lotes NDJSON) |
| **SHA-256** | `6f71589c1da9b68f0165543116f39551f72602c04d94657967d62fb4c148bb09` |
| **Tamanho real medido** | `32.768 B` (`32 KiB`) |
| **Comando exato de retreino do zero** | `node scripts/train-dict.mjs --max-size 32768 --samples-per-niche 120` |

### Semântica no contêiner `CLD1` v3

- Os bytes `16..19` (`dictId`, `uint32 LE`) do cabeçalho v3 agora são ativos:
  - `dictId = 0`: decodifica exatamente como antes, sem exigir dicionário.
  - `dictId > 0`: exige o dicionário correspondente registrado via `registrarDicionarioZstdV3({ id, bytes, sha256? })` ou passado em `opcoes.dicionario` / `opcoes.dicionarios`.
- Se o `dictId` for desconhecido ou o dicionário estiver ausente, o decoder lança **`CodecSecurityError('MISSING_DICTIONARY')`** (nomeando o `dictId` exigido) — nunca devolve saída errada silenciosa.
- Se um dicionário for registrado com `sha256` declarado divergente, `registrarDicionarioZstdV3` rejeita imediatamente com **`CodecSecurityError('DICTIONARY_HASH_MISMATCH')`**.
- Se o motor WASM carregado não expuser `compressWithDict`/`decompressWithDict`, a operação falha com **`CodecSecurityError('UNSUPPORTED_DICT_ID')`**.

## Política padrão do dicionário (F3-03: corte por tamanho)

- **Regra implementada (`auto-cutoff`):** o dicionário de nicho (`dictId = 1`) é ligado por padrão **somente para entradas `≤ 64 KiB` (`65.536 B`, `CLD1_V3_DICT_CUTOFF_BYTES`)** quando `niche-v1.dict` está registrado/disponível; acima de `64 KiB`, grava `dictId = 0` por padrão.
- **Justificativa numérica (evidência auditada da Fase 3, citada no projeto):** no corpus pequeno (40 arquivos 1–10 KB), o dicionário deu `+179,99%` no `zstd-3` (`4,87x → 13,63x`) e `+276,34%` no `zstd-19` (`5,25x → 19,75x`); nos corpora grandes (1–2,5 MB), degradou a razão (`−5%` a `−13%` no nível 19). `64 KiB` equivale a `2×` o tamanho máximo do dicionário (`32 KiB`). *Neste contêiner sem toolchain Rust/WASM, esses números permanecem marcados como referência auditada externa e não foram reexecutados aqui.*
- **Precedência:** opção explícita do usuário (`dictId`, `usarDicionario: true|false`, ou seletor `Auto (≤ 64 KiB)` / `Forçar com dicionário` / `Sem dicionário` na UI) **sempre vence** o corte automático nos dois sentidos.
- **Manifesto:** `wasm/manifest.json` registra `"status": "ready"`, `"dictId": 1`, `"dictDefaultEnabled": "auto-cutoff"`, `"dictPolicy": "auto-cutoff"`, `"dictCutoffBytes": 65536` e `"dictCriterionGainPct": 5`.
- **Limite honesto:** treino e avaliação vêm do mesmo gerador sintético (seeds disjuntas); em dados reais heterogêneos, o ganho tende a ser menor.

## Tabela de razões medida em auditoria (benchmark v2, `--require-wasm`)

*Round-trip SHA-256 OK nas 32 linhas do benchmark v2 (clone limpo da `main`, mediana de 5 com aquecimento). Tabela completa com `CLD1 v2` e `gzip-6` em [`benchmark.md`](benchmark.md).*

| Corpus | Modo | Sem dict (razão) | Com dict (razão) | Efeito do dicionário |
| --- | --- | ---: | ---: | --- |
| `pequeno 1–10 KB` (40 arqs, `219.076 B`) | `zstd-3` (`rapido`) | `4,65x` | **`12,07x`** | ajuda fortemente |
| `pequeno 1–10 KB` (40 arqs, `219.076 B`) | `zstd-19` (`forte`) | `5,00x` | **`16,63x`** | ajuda fortemente (vs `gzip-6` `5,12x`) |
| `json-licitacoes` (`2.500.451 B`) | `zstd-3` (`rapido`) | `23,52x` | `23,55x` | marginal |
| `json-licitacoes` (`2.500.451 B`) | `zstd-19` (`forte`) | `39,34x` | `36,92x` | atrapalha |
| `logs-ndjson` (`2.500.246 B`) | `zstd-3` (`rapido`) | `13,38x` | `13,29x` | atrapalha |
| `logs-ndjson` (`2.500.246 B`) | `zstd-19` (`forte`) | `22,05x` | `20,87x` | atrapalha |
| `texto-markdown` (`1.000.583 B`) | `zstd-3` (`rapido`) | `39,44x` | `39,40x` | atrapalha |
| `texto-markdown` (`1.000.583 B`) | `zstd-19` (`forte`) | `81,93x` | `71,28x` | atrapalha |

## Distribuição dos artefatos binários (F2-02)

### Caminho canônico e tarball npm

Os artefatos ficam fora do bundle JS (evitando inflar `dist-embed/compressor-widget.js` com base64) em **`wasm/`**, incluído na allowlist `"files"` do `package.json` (`"private": true` mantido, **nada publicado**):

| Arquivo | Origem | Função | Tamanho | SHA-256 |
| --- | --- | --- | --- | --- |
| `wasm/motor_poc_bg.wasm` | `crates/motor-poc/pkg-web/motor_poc_bg.wasm` | Motor Rust/WASM (`zstd` + dict) | `739.999 B` | `34d356cc24f04c60e75a54bd12788b6fcf6bd322400a6681ba6cf6ccf150766a` |
| `wasm/motor_poc.js` | `crates/motor-poc/pkg-web/motor_poc.js` | Glue ESM (`target web`) | `14.015 B` | `8c270a48b4693a342efb2e907ceaead24e0c3a6eaa85cbd2edc5dba4407ce31b` |
| `wasm/niche-v1.dict` | `scripts/train-dict.mjs` | Dicionário zstd de nicho (`id = 1`) | `32.768 B` | `6f71589c1da9b68f0165543116f39551f72602c04d94657967d62fb4c148bb09` |
| `wasm/manifest.json` | `scripts/sync-wasm-artifacts.mjs` | Manifesto de tamanhos e hashes | `822 B` | verificado por `check:wasm` |

### Como servir os arquivos irmãos (mesma origem)

Sirva o diretório `wasm/` na mesma origem do widget em `/wasm/` (ou informe caminhos mesma-origem explícitos em `wasmUrl` / `wasmGlueUrl`):

- `dist-embed/compressor-widget.js` → resolve automaticamente `wasm/motor_poc_bg.wasm` e `wasm/motor_poc.js` relativos ao `<script src="...">`.
- `<CompressorWidget />` (React) → usa `/wasm/motor_poc_bg.wasm` e `/wasm/motor_poc.js` por padrão (ou props `wasmUrl`/`wasmGlueUrl`).
- Se os arquivos estiverem ausentes ou bloqueados por CSP (`script-src 'self' 'wasm-unsafe-eval';` + `worker-src 'self' blob:;` + `connect-src 'self';`), **não há fallback silencioso**: a UI exibe erro orientado com botão para alternar manualmente para **`CLD1` v2**.

### Verificação de sincronismo (`check:wasm` e prova negativa `T-21`)

- `npm run check:wasm`: valida existência, tamanho exato e SHA-256 de cada item em `wasm/manifest.json` e compara `motor_poc_bg.wasm` e `motor_poc.js` contra `crates/motor-poc/pkg-web/` quando presentes. Em divergência ou adulteração de 1 byte, falha com `exit 1` nomeando o arquivo exato.
- `npm run check:wasm -- --allow-pending`: modo opcional enquanto `status === "pending-build"`.
- O teste **`T-21`** (em `src/lib/package.test.mjs`) prova negativamente em diretório temporário que adulterar 1 byte em `motor_poc_bg.wasm` ou `niche-v1.dict` faz `scripts/check-wasm.mjs` falhar nomeando o arquivo afetado.
