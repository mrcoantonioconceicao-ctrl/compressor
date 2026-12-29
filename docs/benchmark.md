# Benchmark (reproduzível)

[← Voltar ao README](../README.md)

Qualquer pessoa pode reproduzir os números abaixo localmente, sem rede e sem instalar dependências extras:

```bash
npm ci && npm run benchmark
```

O script importa o codec real do build do núcleo puro (`dist-lib/index.js`), gera os corpora **sintéticos e determinísticos** em memória com `scripts/benchmark-corpus.mjs` (seed fixa `20261228`), executa `1` aquecimento + `5` medições (mediana) por codec e **falha com código ≠ 0** se qualquer round-trip divergir no SHA-256. Os dados crus são gravados em `benchmark/results.json` (ignorado pelo Git para manter o `git status` limpo).

## Ambiente da medição registrada

- **Data:** `2026-12-29T03:06:09.696Z`
- **Node:** `v22.24.0`
- **SO:** `linux 4.19.0-gvisor x64` (`2 vCPUs`, `CPU: unknown` no container)
- **Fonte do codec:** `dist-lib/index.js` (CLD1 v2 síncrono, incluindo cálculo/validação do rodapé SHA-256 de 32 B)
- **Comparativos:** `node:zlib` nativo (`gzipSync` níveis `6` e `9`, e `zstdCompressSync` nível padrão — sem pacote externo; em versões do Node 22 sem `zlib.zstdCompressSync`, o script pula `zstd` e declara explicitamente)
- *Nota:* os **tempos variam por máquina**; os **tamanhos em bytes, razões, reduções e SHA-256 dos corpora são determinísticos** em qualquer ambiente.

## Corpora sintéticos determinísticos

> Estes corpora **não são dados reais coletados em produção** — são gerados localmente por PRNG próprio (`mulberry32`, seed `20261228`) em `scripts/benchmark-corpus.mjs` para garantir reprodutibilidade exata byte a byte.

- **`json-licitacoes`** (JSON de licitações sintético, estilo PNCP): `2.500.451 B` (1904 registros) · SHA-256: `225cc439cdc3f1c048ba6a8de3a4a5a6c3e9e2c7ae4cc381294b8cbf0c921854`
- **`logs-ndjson`** (Logs NDJSON sintéticos): `2.500.246 B` (8108 linhas) · SHA-256: `40d1c05b33d3443b6089b09c86c7927ef77177aaef979fd82e66749a2d01ae86`
- **`texto-markdown`** (Texto/Markdown repetitivo sintético): `1.000.583 B` (1149 seções) · SHA-256: `60be8aca36f0520fa930e0bce494c6273a3e183dc7c37f0f4936051352a082f0`

## Tabela medida

| Corpus | Codec | Original (B) | Comprimido (B) | Razão | Redução | Compressão (ms) | Descompressão (ms) | Round-trip SHA-256 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `json-licitacoes` | CLD1 v2 | 2.500.451 | 256.862 | 9,73x | 89,7% | 323,3 ms | 124,8 ms | OK |
| `json-licitacoes` | gzip-6 (node:zlib) | 2.500.451 | 100.118 | 24,98x | 96,0% | 15,7 ms | 10,4 ms | OK |
| `json-licitacoes` | gzip-9 (node:zlib) | 2.500.451 | 92.240 | 27,11x | 96,3% | 38,2 ms | 2,8 ms | OK |
| `json-licitacoes` | zstd (node:zlib, padrão) | 2.500.451 | 106.235 | 23,54x | 95,8% | 3,5 ms | 7,3 ms | OK |
| `logs-ndjson` | CLD1 v2 | 2.500.246 | 475.945 | 5,25x | 81,0% | 406,7 ms | 143,8 ms | OK |
| `logs-ndjson` | gzip-6 (node:zlib) | 2.500.246 | 153.434 | 16,30x | 93,9% | 19,8 ms | 7,1 ms | OK |
| `logs-ndjson` | gzip-9 (node:zlib) | 2.500.246 | 136.105 | 18,37x | 94,6% | 50,1 ms | 3,2 ms | OK |
| `logs-ndjson` | zstd (node:zlib, padrão) | 2.500.246 | 186.908 | 13,38x | 92,5% | 5,3 ms | 10,0 ms | OK |
| `texto-markdown` | CLD1 v2 | 1.000.583 | 30.550 | 32,75x | 96,9% | 235,7 ms | 71,8 ms | OK |
| `texto-markdown` | gzip-6 (node:zlib) | 1.000.583 | 18.445 | 54,25x | 98,2% | 4,2 ms | 0,9 ms | OK |
| `texto-markdown` | gzip-9 (node:zlib) | 1.000.583 | 16.283 | 61,45x | 98,4% | 5,9 ms | 0,9 ms | OK |
| `texto-markdown` | zstd (node:zlib, padrão) | 1.000.583 | 25.316 | 39,52x | 97,5% | 3,8 ms | 5,1 ms | OK |

## Leitura honesta dos números

- **O CLD1 v2 perde em taxa e em velocidade para `gzip-6`, `gzip-9` e `zstd` nos três corpora testados.** Em `json-licitacoes`, o CLD1 v2 entrega `9,73x` (`89,7%`) contra `24,98x` do `gzip-6` (`~2,57×` maior que o gzip-6). Em `logs-ndjson`, o pior caso do benchmark, entrega `5,25x` (`81,0%`) contra `16,30x` do `gzip-6` (`~3,10×` maior) porque timestamps e `request_id` quebram a repetição de tokens inteiros sem codificação entrópica (Huffman/FSE). Em `texto-markdown`, onde o vocabulário é fechado, chega mais perto em redução (`96,9%` vs `98,2%` do `gzip-6`), mas ainda gera arquivo `~1,66×` maior (`30.550 B` vs `18.445 B`).
- **Em velocidade**, o CLD1 v2 roda em TypeScript/JavaScript puro e calcula/verifica o SHA-256 embutido de forma síncrona dentro de `encodeLossless`/`decodeLossless`, enquanto `node:zlib` executa C/C++ nativo. Por isso os tempos de compressão e descompressão do CLD1 v2 ficam na casa de dezenas a centenas de ms (vs poucos ms no `node:zlib`).
- **Conclusão direta:** se o objetivo for menor arquivo ou maior throughput, use `gzip` ou `zstd`. O valor do `CLD1 v2` está em **privacidade local, formato simples e inspecionável (dicionário/referências) e integridade autônoma verificável via SHA-256 embutido**, não em vencer `gzip`/`zstd` em taxa.
