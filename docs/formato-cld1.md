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
