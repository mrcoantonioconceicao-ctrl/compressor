# `crates/motor-poc` — PoC Rust + WASM (Fase 0)

Crate isolada para medir `zstd` compilado para `wasm32-unknown-unknown` contra `CLD1 v2` e `gzip-6` (`node:zlib`). **Não está integrada ao widget, embed, `dist-lib/`, `package.json` nem ao CI.**

## Binding e shims

- **Binding:** `zstd = "0.14"` (sobre `zstd-safe` / `zstd-sys`, compilando a `libzstd` oficial em C).
- **Por quê:** oferece compressão e descompressão completas nos níveis `1`, `3` e `19` (ao contrário de decoders puros como `ruzstd`, cujo encoder ainda é básico e sem paridade de taxa/velocidade com a `libzstd`).
- **Shims/requisitos para `wasm32-unknown-unknown`:** o `zstd-sys` ativa seu **`wasm-shim` embutido** (`wasm-shim/` + `wasm_shim.rs`) para suprir cabeçalhos/alocação básicos sem libc POSIX completa; é necessário **`clang`** e **`llvm-ar`** no `PATH` (além do target `wasm32-unknown-unknown`). A flag `no_wasm_shim` do `zstd-sys` **não** é usada aqui.
- **API exposta ao JS (`wasm-bindgen`):** `comprimir(bytes, nivel)` e `descomprimir(bytes)`, ambas com teto defensivo de `64 MiB` (`MAX_DECODED_BYTES`).

## Como compilar localmente

```bash
# 1. Instalar toolchain Rust, target WASM, clang/llvm e wasm-pack
rustup target add wasm32-unknown-unknown
cargo install wasm-pack --locked
# Linux (Debian/Ubuntu): sudo apt-get install -y clang llvm binaryen
# macOS (Homebrew):      brew install llvm binaryen

# 2. Compilar para Node.js (usado por scripts/benchmark-rust-wasm.mjs)
export CC_wasm32_unknown_unknown=clang
export AR_wasm32_unknown_unknown=llvm-ar
wasm-pack build crates/motor-poc --target nodejs --release

# 3. (Opcional) Otimizar o .wasm e registrar tamanho antes/depois
ls -la crates/motor-poc/pkg/motor_poc_bg.wasm
wasm-opt -O3 crates/motor-poc/pkg/motor_poc_bg.wasm -o crates/motor-poc/pkg/motor_poc_bg.opt.wasm
ls -la crates/motor-poc/pkg/motor_poc_bg.opt.wasm

# 4. Rodar a medicao comparativa oficial (scripts/benchmark-rust-wasm.mjs usa createRequire para o CJS gerado — F0-01)
node scripts/benchmark-rust-wasm.mjs --require-wasm
```

## Política de `Cargo.lock` (F0-03)

`Cargo.lock` **é versionado** (não está no `.gitignore`) para garantir builds reproduzíveis do `.wasm` (`publish = false`). Na primeira compilação local/CI, faça commit do `crates/motor-poc/Cargo.lock` gerado.
