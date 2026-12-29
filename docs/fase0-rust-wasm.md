# Fase 0 — Prova de conceito Rust + WASM (zstd)

[← Voltar ao README](../README.md)

## Status neste ambiente (BLOQUEIO DE TOOLCHAIN)

**A compilação Rust → WebAssembly NÃO pôde ser executada neste ambiente (container AI Studio)** porque não estão instalados:

- `rustc` / `cargo` / `rustup` (target `wasm32-unknown-unknown`)
- `wasm-pack` / `wasm-bindgen-cli` / `wasm-opt`
- `clang` / `llvm-ar` (somente `/usr/bin/gcc`, `/usr/bin/cc` e Node `v22.24.0` estão presentes)

Conforme regra explícita desta fase, **nenhum número de Rust/WASM (taxa, tempo, MB/s ou tamanho do `.wasm`) foi simulado ou estimado**. Todos os artefatos da PoC estão prontos em `crates/motor-poc/` e `scripts/benchmark-rust-wasm.mjs` para compilação e medição em máquina local ou runner de CI com toolchain Rust + LLVM/Clang.

---

## Arquitetura da PoC (`crates/motor-poc/`)

- **Isolamento:** pasta própria `crates/motor-poc/`, sem tocar em `src/`, widget, embed, `dist-lib/`, `README.md`, `package.json` ou scripts existentes.
- **CI:** a crate **não** foi adicionada ao `.github/workflows/ci.yml` nesta fase (arquivo de CI não foi alterado; o bloqueio/custo de instalar Rust + Clang/LLVM deve ser decidido após a primeira medição real).
- **Binding de zstd escolhido:** `zstd = "0.14"` (sobre `zstd-safe` / `zstd-sys`, compilando a `libzstd` oficial em C).
  - **Por quê:** entrega compressão e descompressão completas nos níveis `1`, `3` e `19`, ao contrário de alternativas pure-Rust historicamente focadas em decoder (como `ruzstd`, cujo encoder ainda é básico e sem paridade de taxa/velocidade com a `libzstd`).
  - **Shims / requisitos para `wasm32-unknown-unknown`:** o `zstd-sys` ativa por padrão seu **`wasm-shim` embutido** (`wasm-shim/` + `wasm_shim.rs`) para suprir cabeçalhos/alocação básicos sem libc POSIX completa; exige **`clang`** e **`llvm-ar`** no `PATH` (além do target `wasm32-unknown-unknown`). A flag `no_wasm_shim` **não** é ativada.
  - **Nota honesta:** por falta de `rustc`/`cargo`/`clang` neste container, **a compilação da crate `crates/motor-poc` ainda não foi executada** — confirme na primeira execução local/CI se há necessidade de ajustes finos de versão/features.
- **API exposta ao JS (`wasm-bindgen = "0.2"`):**
  - `comprimir(bytes, nivel) -> Vec<u8>` (nível `0..=22`; `0` usa padrão `3`; teto `64 MiB`).
  - `descomprimir(bytes) -> Vec<u8>` (`zstd::stream::Decoder` com `.take(64 MiB + 1)` contra *decompression bombs*).
  - Zero rede, zero storage, zero telemetria.
- **Tamanho do `.wasm`:** **não medido neste ambiente** (artefato não compilado). Na execução real, `scripts/benchmark-rust-wasm.mjs` imprime automaticamente o tamanho em bytes antes (`motor_poc_bg.wasm`) e depois de `wasm-opt` (`motor_poc_bg.opt.wasm`).

---

## Ambiente da medição de referência executada aqui

- **Data:** `2026-12-29T13:01:49.751Z`
- **Execução:** Node.js `v22.24.0` (fora do navegador)
- **SO:** `linux 4.19.0-gvisor x64` (`2 vCPUs`, `CPU: unknown` no container)
- **Seed fixa:** `20261228` (`5` execuções medidas + `1` aquecimento; mediana)

### Corpora (SHA-256 conferidos com `docs/benchmark.md`)

- **`json-licitacoes`**: `2.500.451 B` · SHA-256: `225cc439cdc3f1c048ba6a8de3a4a5a6c3e9e2c7ae4cc381294b8cbf0c921854` (**CONFERE**)
- **`logs-ndjson`**: `2.500.246 B` · SHA-256: `40d1c05b33d3443b6089b09c86c7927ef77177aaef979fd82e66749a2d01ae86` (**CONFERE**)
- **`texto-markdown`**: `1.000.583 B` · SHA-256: `60be8aca36f0520fa930e0bce494c6273a3e183dc7c37f0f4936051352a082f0` (**CONFERE**)

---

## Tabela de resultados

| Corpus | Motor / nivel | Original (B) | Comprimido (B) | Razao | Comp. (ms) | Comp. (MB/s) | Descomp. (ms) | Descomp. (MB/s) | Round-trip |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `json-licitacoes` | CLD1 v2 (dist-lib) | 2.500.451 | 256.862 | 9,73x | 323,9 ms | 7,4 MB/s | 127,8 ms | 18,7 MB/s | OK |
| `json-licitacoes` | gzip-6 (node:zlib) | 2.500.451 | 100.118 | 24,98x | 15,0 ms | 158,6 MB/s | 10,9 ms | 219,6 MB/s | OK |
| `json-licitacoes` | Rust/WASM zstd-1 | 2.500.451 | nao medido | — | — | — | — | — | PENDENTE |
| `json-licitacoes` | Rust/WASM zstd-3 | 2.500.451 | nao medido | — | — | — | — | — | PENDENTE |
| `json-licitacoes` | Rust/WASM zstd-19 | 2.500.451 | nao medido | — | — | — | — | — | PENDENTE |
| `logs-ndjson` | CLD1 v2 (dist-lib) | 2.500.246 | 475.945 | 5,25x | 414,5 ms | 5,8 MB/s | 142,8 ms | 16,7 MB/s | OK |
| `logs-ndjson` | gzip-6 (node:zlib) | 2.500.246 | 153.434 | 16,30x | 19,7 ms | 120,8 MB/s | 3,6 ms | 662,1 MB/s | OK |
| `logs-ndjson` | Rust/WASM zstd-1 | 2.500.246 | nao medido | — | — | — | — | — | PENDENTE |
| `logs-ndjson` | Rust/WASM zstd-3 | 2.500.246 | nao medido | — | — | — | — | — | PENDENTE |
| `logs-ndjson` | Rust/WASM zstd-19 | 2.500.246 | nao medido | — | — | — | — | — | PENDENTE |
| `texto-markdown` | CLD1 v2 (dist-lib) | 1.000.583 | 30.550 | 32,75x | 242,6 ms | 3,9 MB/s | 72,6 ms | 13,1 MB/s | OK |
| `texto-markdown` | gzip-6 (node:zlib) | 1.000.583 | 18.445 | 54,25x | 4,6 ms | 208,6 MB/s | 1,0 ms | 977,0 MB/s | OK |
| `texto-markdown` | Rust/WASM zstd-1 | 1.000.583 | nao medido | — | — | — | — | — | PENDENTE |
| `texto-markdown` | Rust/WASM zstd-3 | 1.000.583 | nao medido | — | — | — | — | — | PENDENTE |
| `texto-markdown` | Rust/WASM zstd-19 | 1.000.583 | nao medido | — | — | — | — | — | PENDENTE |

> **Comparação honesta do baseline:** para o critério de velocidade (`≥ 10x CLD1 v2`), a meta mínima no ambiente acima seria comprimir em `≤ 32,4 ms` (`json-licitacoes`), `≤ 41,5 ms` (`logs-ndjson`) e `≤ 24,3 ms` (`texto-markdown`). Para o critério de taxa (`≥ gzip-6`), o Rust/WASM precisa atingir `≥ 24,98x`, `≥ 16,30x` e `≥ 54,25x` em pelo menos um nível (`1`, `3` ou `19`). **Nota prévia do benchmark anterior (`docs/benchmark.md`):** no `node:zlib` nativo, o `zstd` padrão fez `23,54x` / `13,38x` / `39,52x` (abaixo do `gzip-6` nos 3 corpora!) — portanto será decisivo medir `zstd-19` (e avaliar também `zstd-15`–`22` caso `zstd-1`/`3` percam em taxa para o `gzip-6`).

---

## Veredito contra os critérios de avanço

- **Critério 1 — Taxa ≥ `gzip-6` nos 3 corpora (em pelo menos um nível):** **PENDENTE** (binário WASM não compilado neste ambiente).
- **Critério 2 — Compressão ≥ `10x` mais rápida que `CLD1 v2` nos 3 corpora:** **PENDENTE** (binário WASM não compilado neste ambiente).
- **Veredito atual:** **PENDENTE — não aprovar as próximas fases até rodar os comandos abaixo em máquina/CI com Rust + Clang/LLVM e preencher a tabela real (incluindo tamanho do `.wasm` antes/depois de `wasm-opt`).**

---

## Como reproduzir do zero (local ou GitHub Actions)

### 1. Instalar pré-requisitos

- Node.js `>= 22` e `npm`
- Rust (stable via `rustup`) e target `wasm32-unknown-unknown`
- `clang` + `llvm-ar` (para compilar a `libzstd` em C via `zstd-sys`)
- `wasm-pack` (inclui geração de bindings JS para Node/Web)
- `wasm-opt` (opcional, pacote `binaryen`, para medir redução de tamanho do `.wasm`)

```bash
# Target WASM e wasm-pack
rustup target add wasm32-unknown-unknown
cargo install wasm-pack --locked

# Linux (Debian/Ubuntu)
sudo apt-get update && sudo apt-get install -y clang llvm binaryen

# macOS (Homebrew)
brew install llvm binaryen
export PATH="$(brew --prefix llvm)/bin:$PATH"
```

### 2. Compilar a crate e medir tamanho do `.wasm`

```bash
export CC_wasm32_unknown_unknown=clang
export AR_wasm32_unknown_unknown=llvm-ar

# Testes nativos da crate (opcional)
cargo test --manifest-path crates/motor-poc/Cargo.toml

# Build WASM para Node.js
wasm-pack build crates/motor-poc --target nodejs --release

# Tamanho antes e depois de wasm-opt
wc -c crates/motor-poc/pkg/motor_poc_bg.wasm
wasm-opt -O3 crates/motor-poc/pkg/motor_poc_bg.wasm -o crates/motor-poc/pkg/motor_poc_bg.opt.wasm
wc -c crates/motor-poc/pkg/motor_poc_bg.opt.wasm
```

### 3. Executar a medição oficial e obter o veredito automático

```bash
node scripts/benchmark-rust-wasm.mjs --require-wasm
```

O script valida os SHA-256 publicados, remede `CLD1 v2` e `gzip-6`, mede `Rust/WASM zstd-1/3/19` (com round-trip SHA-256 obrigatório em todas as execuções) e imprime o veredito automático **por nível** (F0-02).

---

## Registro da auditoria externa da Fase 0 e correções (Fase 1)

Números **reportados pela auditoria da Fase 0** (fora deste container AI Studio, que não possui Rust/Clang — **não** foram remedidos aqui):

- **Tamanho do `.wasm`:** `719.654 B` antes de `wasm-opt` (referência de custo conhecido para a Fase 2; pós-`wasm-opt` ainda não registrado).
- **Taxa (`zstd-19`):** `39,37x` (`json-licitacoes`) / `22,06x` (`logs-ndjson`) / `82,28x` (`texto-markdown`) — único nível que bate `gzip-6` nos 3 corpora.
- **Velocidade (`zstd-1`/`3`):** `46x–184x` mais rápida que `CLD1 v2` — únicos níveis que batem `≥ 10x`.
- **Decisão:** arquitetura de **dois modos** (`rapido` = nível `3`, `forte` = nível `19`). Nenhum nível único bate ambos os eixos.

### Achados corrigidos na Fase 1

- **F0-01 (carregamento CJS em repo ESM):** `scripts/benchmark-rust-wasm.mjs` agora usa `createRequire(import.meta.url)` para carregar `crates/motor-poc/pkg/motor_poc.js` (CommonJS gerado por `wasm-pack --target nodejs`).
- **F0-02 (veredito agregado enganoso):** `scripts/benchmark-rust-wasm.mjs` agora imprime uma tabela de veredito **por nível** (`zstd-1`, `zstd-3`, `zstd-19`) e declara explicitamente quando nenhum nível único bate os dois critérios ao mesmo tempo.
- **F0-03 (`Cargo.lock` indefinido):** decisão explícita de **versionar `Cargo.lock`** para reprodutibilidade determinística do `.wasm` (`!Cargo.lock` em `crates/motor-poc/.gitignore` e nota no `crates/motor-poc/README.md`). Como este container não tem `cargo`, o arquivo deve ser gerado e commitado na primeira execução local/CI.
