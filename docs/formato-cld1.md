# Formato binário `CLD1` (`.cljson`)

[← Voltar ao README](../README.md)

## Estrutura do contêiner

1. **Cabeçalho**
   - `4 bytes`: assinatura mágica `CLD1` (`0x43 0x4C 0x44 0x31`)
   - `1 byte`: versão do formato (`2` padrão atual; `1` legado ainda suportado para leitura)
   - `1 byte`: modo (`0x00` bruto, `0x01` JSON, `0x02` texto)
   - `varint`: tamanho original em bytes

2. **Dicionário** *(modos `0x01` e `0x02`)*
   - `varint`: quantidade de entradas
   - Para cada entrada: `varint(tamanho_em_bytes)` + bytes UTF-8 do token
   - Somente tokens com economia líquida positiva entram no dicionário. Os 128 mais frequentes usam referência curta de 1 byte.

3. **Fluxo codificado** *(modos `0x01` e `0x02`)* ou **bytes brutos** *(modo `0x00`)*
   - `varint`: quantidade total de tokens a reconstruir *(apenas modos `0x01` e `0x02`)*
   - Opcodes alinhados em byte:

| Opcode / Faixa | Tamanho | Significado |
| --- | --- | --- |
| `0x00` – `0x7F` | 1 byte | Referência curta de dicionário (índices `0` a `127`) |
| `0x80` – `0xBF` | 2 bytes | Referência estendida de dicionário (índices `128` a `16.511`) |
| `0xC0` – `0xDF` | 1 byte + N bytes | Literal curto em linha (`1` a `32` bytes UTF-8) |
| `0xE0` | 1 byte + varint + N bytes | Literal longo em linha |
| `0xE1` | 1 byte + varint + varint | Referência de sequência anterior (`distância`, `comprimento`), janela de `4.096` tokens |
| `0xE2` | 1 byte + varint | Referência grande de dicionário (índices `>= 16.512`) |

4. **Rodapé de integridade (`CLD1` v2)**
   - `32 bytes`: SHA-256 dos bytes originais logo após o fluxo codificado ou bytes brutos (**overhead fixo de +32 B**).
   - *Por que no rodapé:* gravar o SHA-256 no final permite emitir o fluxo em uma única passada sem voltar ao cabeçalho e facilita isolar/validar o trailer no decodificador v2.
   - *Compatibilidade v1:* arquivos com byte de versão `1` não possuem esse rodapé; continuam sendo decodificados e verificados estruturalmente com `checksumVerificado: false`. Versões desconhecidas (`0`, `3+`) são rejeitadas com `UNSUPPORTED_VERSION`.

## Integridade `CLD1` v2 e compatibilidade `v1` (CMP-02)

Todo arquivo novo gerado usa **`CLD1` v2**, que embute um **checksum SHA-256 de 32 bytes no rodapé** (+32 B de overhead). O decodificador valida sempre esse checksum em v2 e rejeita qualquer divergência com `CodecSecurityError('CHECKSUM_MISMATCH')`. Arquivos legados **`CLD1` v1** (sem checksum interno) continuam sendo abertos e verificados estruturalmente, porém retornam `checksumVerificado: false` — neles, compare o `sha256` exibido com o hash original salvo externamente.

## Fidelidade garantida

Fidelidade garantida no modo JSON/texto: preservação exata de espaços em branco, indentação, `\n`/`\r\n`, ordem de chaves, chaves duplicadas, formatação numérica literal (`1.00`, `-0`, `1e+5`), escapes Unicode e emojis.

---

## Contêiner `CLD1` v3 (zstd via Rust/WASM + SHA-256 embutido)

> **Justificativa da assinatura (1 linha):** manter o magic `CLD1` com byte de versão `3` permite reutilizar o detector de arquivos `.cljson` e distinguir `v1`, `v2` e `v3` por um único byte sem quebrar compatibilidade retroativa.

O contêiner v3 está implementado em `src/core/cld1v3.ts` (reexportado por `src/core/index.ts` via `comprimirV3`, `descomprimirV3`, `verificarV3`) e integrado ao widget React e ao script embutível em dois modos (`v3-rapido` padrão e `v3-forte`), além do `CLD1` v2 inspecionável.

### Layout byte a byte

- **Cabeçalho fixo — `20 bytes`** (offsets `0..19`):

| Offset | Tamanho | Campo | Valores / Codificação |
| ---: | ---: | --- | --- |
| `0..3` | `4 B` | `magic` | ASCII `CLD1` (`0x43 0x4C 0x44 0x31`) |
| `4` | `1 B` | `version` | `0x03` (`3`) |
| `5` | `1 B` | `codec` | `0x01` = `zstd` (único codec aceito nesta fase) |
| `6` | `1 B` | `modo` | `0x01` = `rapido` (`zstd` nível `3`, **padrão**), `0x02` = `forte` (`zstd` nível `19`) |
| `7` | `1 B` | `flags` | `0x00` (reservado; qualquer bit `!= 0` é rejeitado) |
| `8..11` | `4 B` | `originalSize` | `uint32` little-endian (teto `64 MiB` = `67.108.864 B`) |
| `12..15` | `4 B` | `payloadSize` | `uint32` little-endian (tamanho exato do payload zstd, `>= 1` e `<= 65 MiB`) |
| `16..19` | `4 B` | `dictId` | `uint32` little-endian (`0` = sem dicionário; `> 0` = ID do dicionário zstd registrado, ex.: `1` = nicho v1) |

- **Payload** (offsets `20 .. 20 + payloadSize - 1`):
  - Saída bruta `zstd` (RFC 8878) produzida pelo motor Rust/WASM (`crates/motor-poc/`).
- **Rodapé de integridade — `32 bytes`** (últimos `32 B`):
  - `SHA-256` (32 bytes brutos) dos **bytes originais**, verificado em tempo constante.
- **Overhead total fixo:** **`52 bytes`** (`20 B` cabeçalho + `32 B` rodapé SHA-256).

### Modos (`comprimirV3`)

- **`rapido` (padrão, `zstd` nível `3`):** escolhido como padrão para uso interativo (latência muito menor que `CLD1` v2; velocidade ≥ 10x medida nos níveis 1/3 na auditoria da Fase 0).
- **`forte` (`zstd` nível `19`):** para arquivo frio, quando a taxa máxima importa mais que o tempo de compressão.
- *Sem fallback silencioso:* se nenhum motor WASM estiver registrado (`registrarMotorZstdV3`) ou fornecido em `opcoes.motor`, `comprimirV3` e `descomprimirV3` lançam `CodecSecurityError('WASM_UNAVAILABLE')`.

### Limites anti-bomba e erros tipados (`CodecSecurityError`)

| Código | Condição |
| --- | --- |
| `INVALID_MAGIC` | Primeiros 4 bytes diferentes de `CLD1` |
| `UNSUPPORTED_VERSION` | Byte de versão diferente de `3` no decoder v3 |
| `TRUNCATED_INPUT` | Tamanho total `< 52 B`, `payloadSize === 0` ou `< 20 + payloadSize + 32` |
| `TRAILING_BYTES` | Tamanho total `> 20 + payloadSize + 32` |
| `INVALID_CODEC` | Byte `5` diferente de `0x01` (`zstd`) |
| `INVALID_MODE` | Byte `6` fora de `{0x01, 0x02}` |
| `INVALID_FLAGS` | Byte `7` diferente de `0x00` |
| `OUTPUT_LIMIT_EXCEEDED` | `originalSize > 64 MiB`, `payloadSize > 65 MiB` ou saída real `> 64 MiB` |
| `MISSING_DICTIONARY` | `dictId > 0` ausente ou desconhecido (nunca decodifica silenciosamente) |
| `DICTIONARY_HASH_MISMATCH` | SHA-256 do dicionário diverge do hash declarado em `registrarDicionarioZstdV3` |
| `UNSUPPORTED_DICT_ID` | Motor zstd carregado não expõe `compressWithDict`/`decompressWithDict` |
| `WASM_UNAVAILABLE` | Motor Rust/WASM não carregado/registrado |
| `ZSTD_ENCODE_ERROR` / `ZSTD_DECODE_ERROR` | Falha devolvida pelo motor zstd |
| `LENGTH_MISMATCH` | Bytes decodificados `!== originalSize` declarado |
| `CHECKSUM_MISMATCH` | SHA-256 dos bytes decodificados diverge do rodapé de 32 bytes |

`verificarV3(bytes)` nunca lança exceção em dados inválidos e expõe `valido`, `estruturaValida`, `checksumVerificado`, `versao`, `codec`, `modo`, `nivelZstd`, `dictId`, `tamanhoComprimido`, `tamanhoOriginal`, `payloadBytes`, `sha256`, `codigoErro` e `erro`.

### Compatibilidade com `v1` e `v2`

- `comprimir`, `descomprimir` e `verificar` existentes permanecem inalterados para `CLD1` `v1` (`checksumVerificado: false`) e `CLD1` `v2` (`checksumVerificado: true`).
- Nenhum arquivo `v1` ou `v2` é rejeitado por ser antigo.

