# Dicionário de nicho (`dictId = 1`) e distribuição de artefatos binários (`wasm/`)

[← Voltar ao README](../README.md)

## Status atual neste ambiente

> **Pendência declarada (sem números simulados):** este contêiner não possui `rustc`, `cargo`, `wasm-pack`, `clang`, `llvm-ar` nem `zstd`, além de não possuir `.git`. Por isso:
> - `wasm/motor_poc_bg.wasm`, `wasm/motor_poc.js` (target `web`/ESM) e `wasm/niche-v1.dict` **ainda não foram compilados/treinados** aqui (`wasm/manifest.json` está em `"status": "pending-build"`).
> - **Nenhum ganho de dicionário foi simulado ou estimado.** Todos os scripts, bindings Rust/TS e testes (`T-19`, `T-20`, `T-21`) estão prontos para execução com um único comando em ambiente local ou CI.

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
| **SHA-256** | **PENDENTE** (preencher automaticamente após `npm run train:dict && npm run sync:wasm` em `wasm/manifest.json`) |
| **Tamanho real medido** | **PENDENTE** (preencher após `npm run train:dict`) |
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
- **Manifesto:** `wasm/manifest.json` registra `"dictDefaultEnabled": "auto-cutoff"`, `"dictPolicy": "auto-cutoff"` e `"dictCutoffBytes": 65536` (mantendo `"status": "pending-build"` enquanto os binários reais não forem gerados neste ambiente).
- **Limite honesto:** treino e avaliação vêm do mesmo gerador sintético (seeds disjuntas); em dados reais heterogêneos, o ganho tende a ser menor.

## Tabela de resultados medidos (pendente de execução real com WASM + `.dict`)

| Grupo | Modo | Sem dict (B / razão) | Com dict (B / razão) | Ganho | Critério ≥ +5% |
| --- | --- | --- | --- | --- | --- |
| pequeno/total (40 arqs 1–10 KB) | `zstd-3` (`rapido`) | PENDENTE | PENDENTE | PENDENTE | PENDENTE |
| pequeno/total (40 arqs 1–10 KB) | `zstd-19` (`forte`) | PENDENTE | PENDENTE | PENDENTE | PENDENTE |
| grande/json-licitacoes | `zstd-3` / `zstd-19` | PENDENTE | PENDENTE | PENDENTE | n/a (informativo) |
| grande/logs-ndjson | `zstd-3` / `zstd-19` | PENDENTE | PENDENTE | PENDENTE | n/a (informativo) |
| grande/texto-markdown | `zstd-3` / `zstd-19` | PENDENTE | PENDENTE | PENDENTE | n/a (informativo) |

## Distribuição dos artefatos binários (F2-02)

### Caminho canônico e tarball npm

Os artefatos ficam fora do bundle JS (evitando inflar `dist-embed/compressor-widget.js` com base64) em **`wasm/`**, incluído na allowlist `"files"` do `package.json` (`"private": true` mantido, **nada publicado**):

| Arquivo | Origem | Função | Tamanho | SHA-256 |
| --- | --- | --- | --- | --- |
| `wasm/motor_poc_bg.wasm` | `crates/motor-poc/pkg-web/motor_poc_bg.wasm` | Motor Rust/WASM (`zstd` + dict) | `719.654 B` ref. Fase 0 (rebuild pendente) | PENDENTE |
| `wasm/motor_poc.js` | `crates/motor-poc/pkg-web/motor_poc.js` | Glue ESM (`target web`) | PENDENTE | PENDENTE |
| `wasm/niche-v1.dict` | `scripts/train-dict.mjs` | Dicionário zstd de nicho (`id = 1`) | PENDENTE (`≤ 32 KiB`) | PENDENTE |
| `wasm/manifest.json` | `scripts/sync-wasm-artifacts.mjs` | Manifesto de tamanhos e hashes | gerado | verificado por `check:wasm` |

### Como servir os arquivos irmãos (mesma origem)

Sirva o diretório `wasm/` na mesma origem do widget em `/wasm/` (ou informe caminhos mesma-origem explícitos em `wasmUrl` / `wasmGlueUrl`):

- `dist-embed/compressor-widget.js` → resolve automaticamente `wasm/motor_poc_bg.wasm` e `wasm/motor_poc.js` relativos ao `<script src="...">`.
- `<CompressorWidget />` (React) → usa `/wasm/motor_poc_bg.wasm` e `/wasm/motor_poc.js` por padrão (ou props `wasmUrl`/`wasmGlueUrl`).
- Se os arquivos estiverem ausentes ou bloqueados por CSP (`script-src 'self' 'wasm-unsafe-eval';` + `worker-src 'self' blob:;` + `connect-src 'self';`), **não há fallback silencioso**: a UI exibe erro orientado com botão para alternar manualmente para **`CLD1` v2**.

### Verificação de sincronismo (`check:wasm` e prova negativa `T-21`)

- `npm run check:wasm`: valida existência, tamanho exato e SHA-256 de cada item em `wasm/manifest.json` e compara `motor_poc_bg.wasm` e `motor_poc.js` contra `crates/motor-poc/pkg-web/` quando presentes. Em divergência ou adulteração de 1 byte, falha com `exit 1` nomeando o arquivo exato.
- `npm run check:wasm -- --allow-pending`: modo opcional enquanto `status === "pending-build"`.
- O teste **`T-21`** (em `src/lib/package.test.mjs`) prova negativamente em diretório temporário que adulterar 1 byte em `motor_poc_bg.wasm` ou `niche-v1.dict` faz `scripts/check-wasm.mjs` falhar nomeando o arquivo afetado.
