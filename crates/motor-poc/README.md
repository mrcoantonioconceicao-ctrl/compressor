# `crates/motor-poc` — Motor Rust + WASM (`zstd`)

Crate usada pelo contêiner `CLD1` v3 (modos `rapido` = nível 3 e `forte` = nível 19) e pelo benchmark comparativo contra `CLD1 v2` e `gzip-6` (`node:zlib`). `publish = false` (nada publicado no crates.io).

## Binding e shims

- **Binding:** `zstd = "0.14"` (sobre `zstd-safe` / `zstd-sys`, compilando a `libzstd` oficial em C).
- **Por quê:** oferece compressão e descompressão completas nos níveis `1`, `3` e `19` (ao contrário de decoders puros como `ruzstd`, cujo encoder ainda é básico e sem paridade de taxa/velocidade com a `libzstd`).
- **Shims/requisitos para `wasm32-unknown-unknown`:** o `zstd-sys` ativa seu **`wasm-shim` embutido** (`wasm-shim/` + `wasm_shim.rs`) para suprir cabeçalhos/alocação básicos sem libc POSIX completa; é necessário **`clang`** e **`llvm-ar`** no `PATH` (além do target `wasm32-unknown-unknown`). A flag `no_wasm_shim` do `zstd-sys` **não** é usada aqui.
- **API exposta ao JS (`wasm-bindgen`):** `comprimir(bytes, nivel)` e `descomprimir(bytes)`, ambas com teto defensivo de `64 MiB` (`MAX_DECODED_BYTES`).
- **F1-01 (`wasm-opt = false`):** `[package.metadata.wasm-pack.profile.release]` desabilita o `wasm-opt` embutido do `wasm-pack`, evitando o abort que deixava `pkg/package.json` ausente e causava `exports is not defined in ES module scope`. O script `npm run build:wasm` garante explicitamente `"type": "commonjs"` em `crates/motor-poc/pkg/package.json`.

## Como compilar localmente

```bash
# 1. Instalar toolchain Rust, target WASM, clang/llvm e wasm-pack
rustup target add wasm32-unknown-unknown
cargo install wasm-pack --locked
# Linux (Debian/Ubuntu): sudo apt-get install -y clang llvm
# macOS (Homebrew):      brew install llvm

# 2. Compilar os dois alvos (nodejs → pkg/ e no-modules → pkg-web/) com F1-01 garantido
npm run build:wasm

# 3. Rodar a medição comparativa oficial sem contorno manual
node scripts/benchmark-rust-wasm.mjs --require-wasm

# 4. Rodar os testes reais (T-14 e T-15) e E2E com WASM real (T-17)
npx vitest run src/core/cld1v3.wasm.test.mjs
npm run test:e2e
```

## Política de `Cargo.lock` (F0-03 / F1-03)

`Cargo.lock` **é versionado** (`!Cargo.lock` no `.gitignore`) para garantir builds reproduzíveis do `.wasm`. **Situação atual:** o arquivo ainda não pôde ser gerado dentro do contêiner do AI Studio (sem `cargo`/`rustc`); na primeira compilação local ou no CI (`npm run build:wasm`), commite o `crates/motor-poc/Cargo.lock` gerado.

