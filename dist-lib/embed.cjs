Object.defineProperty(exports,Symbol.toStringTag,{value:`Module`});var e=Object.create,t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,o=(e,i,o,s)=>{if(i&&typeof i==`object`||typeof i==`function`)for(let c of r(i))!a.call(e,c)&&c!==o&&(s=n(i,c),t(e,c,{get:s&&s.get&&!s.configurable?s.get:()=>i[c],enumerable:!s||s.enumerable}));return e},s=(n,r,s)=>(s=n==null?{}:e(i(n)),o(r||!n||!n.__esModule||!a.call(n,`default`)?t(s,`default`,{value:n,enumerable:!0}):s,n));let c=require("react"),l=require("react-dom/client"),u=require("react/jsx-runtime");c=s(c,1);function d(e,t){if(t!==void 0&&e.length>t)return{bytes:e.length,exceeded:!0};let n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);if(i<=127)n+=1;else if(i<=2047)n+=2;else if(i>=55296&&i<=56319){if(r+1<e.length){let t=e.charCodeAt(r+1);t>=56320&&t<=57343?(n+=4,r++):n+=3}else n+=3}else n+=3;if(t!==void 0&&n>t)return{bytes:n,exceeded:!0}}return{bytes:n,exceeded:!1}}function ee(e){return e.replace(/\\/g,`\\\\`).replace(/\r/g,`\\r`).replace(/\n/g,`\\n`).replace(/\t/g,`\\t`)}function f(e){let t=e.replace(/[\u0000-\u001f\u007f]/g,``).replace(/[\\/]/g,`_`).replace(/[:*?"<>|]/g,`_`).replace(/\.\.+/g,`.`).replace(/^[\s.]+|[\s.]+$/g,``).slice(0,120);return t.length>0?t:`arquivo`}function p(e,t,n=`application/octet-stream`){let r=f(t),i=new Uint8Array(e.byteLength);i.set(e);let a=new Blob([i.buffer],{type:n}),o=URL.createObjectURL(a),s=!1,c=()=>{s||(s=!0,URL.revokeObjectURL(o),window.removeEventListener(`pagehide`,c))};window.addEventListener(`pagehide`,c,{once:!0});let l=document.createElement(`a`);l.href=o,l.download=r,l.rel=`noopener`;try{document.body.appendChild(l),l.click()}finally{l.parentNode&&l.parentNode.removeChild(l),setTimeout(c,250)}}var m={titulo:`Compressor Lossless`,subtitulo:`Processamento local em Web Worker · sem envio de dados para servidores.`,inputLabel:`Texto ou JSON para comprimir`,inputPlaceholder:`Cole aqui seu JSON ou texto repetitivo, ou arraste um arquivo .json, .txt ou .cljson…`,dropHint:`Solte o arquivo para processar no Web Worker`,btnEnviarArquivo:`Enviar arquivo`,btnAbrirCljson:`Abrir .cljson`,btnLimpar:`Limpar`,btnComprimir:`Comprimir e verificar`,btnCancelar:`Cancelar`,btnBaixarCljson:`Baixar .cljson`,btnBaixarRestaurado:`Baixar restaurado`,btnBaixarGzip:`Baixar .gz`,btnCopiarHash:`Copiar hash`,hashCopiado:`Copiado`,bytesUnidade:`bytes`,caracteresLabel:`caracteres`,limiteLabel:`limite`,origemTextoColado:`texto-colado.txt`,origemArquivoLocal:`arquivo local`,estadoVazioTitulo:`Nenhuma medição executada ainda`,estadoVazioTexto:`Cole um JSON/texto ou envie um arquivo para comprimir em segundo plano, comparar com gzip e conferir integridade bit a bit via SHA-256. Arquivos já comprimidos (JPEG, PNG, MP4, ZIP) não encolhem.`,estadoProcessando:{iniciando:`Iniciando Web Worker…`,"carregando-wasm":`Carregando motor Rust/WASM (zstd)…`,comprimindo:`Comprimindo em segundo plano…`,descomprimindo:`Descomprimindo arquivo .cljson…`,verificando:`Verificando integridade SHA-256…`,gzip:`Comparando com gzip nativo…`},seloIdentico:`Integridade SHA-256: idêntico`,seloDivergente:`Integridade SHA-256: divergente`,seloIdenticoDesc:e=>`Todos os ${e.toLocaleString(`pt-BR`)} bytes restaurados correspondem exatamente ao original.`,seloDivergenteDesc:`Os bytes restaurados divergiram do original na verificação bit a bit.`,hashOriginal:`Original`,hashRestaurado:`Restaurado`,labelOriginal:`Original`,labelCld1:`CLD1 (.cljson)`,labelGzip:`Gzip (nativo)`,labelTaxa:`Taxa`,labelEconomia:`Economia`,labelTempo:`Tempo total`,labelTempoComprimir:`Comprimir`,labelTempoAbrir:`Abrir`,gzipIndisponivel:`Indisponível neste ambiente`,menor:`menor`,maior:`maior`,modos:{json:`modo JSON`,text:`modo texto`,raw:`modo bruto`},avisoCresceu:`Esta entrada ficou maior após compressão (taxa < 1x). Em arquivos pequenos, aleatórios ou já comprimidos, o cabeçalho e o dicionário custam mais bytes que a repetição eliminada.`,avisoBinario:`O arquivo selecionado não é UTF-8 válido. Ele será mantido intacto em modo bruto e baixado com extensão .bin para preservar cada bit.`,avisoModoRaw:`Processado em modo bruto (bytes não UTF-8 ou já comprimidos). Nenhum ganho de tamanho é esperado para formatos como JPEG, PNG, MP4, ZIP ou gzip.`,notaChecksumV1:`CLD1 v1 (legado): sem checksum embutido — compare o SHA-256 acima com o original salvo para comprovar integridade.`,notaChecksumV2:`CLD1 v2: checksum SHA-256 de 32 bytes embutido e verificado (+32 B no arquivo).`,notaChecksumV3:(e,t,n)=>`CLD1 v3 (${e===`forte`?`forte`:`rápido`}, zstd-${t}): cabeçalho 20 B + rodapé SHA-256 de 32 B embutido e verificado (+52 B fixos · ${n&&n>0?`dictId=${n}`:`sem dicionário`}).`,motorLabel:`Motor e modo de compressão`,motorOpcoes:{"v3-rapido":`v3 rápido (zstd-3)`,"v3-forte":`v3 forte (zstd-19)`,"cld1-v2":`CLD1 v2`},motorHints:{"v3-rapido":`Padrão interativo via Rust/WASM: muito mais rápido que CLD1 v2 (taxa inferior ao zstd-19).`,"v3-forte":`Arquivo frio via Rust/WASM: maior taxa de compressão, porém bem mais lento.`,"cld1-v2":`TypeScript puro sem WASM: dicionário inspecionável, funciona mesmo se a CSP bloquear WebAssembly.`},dictLabel:`Dicionário de nicho (dictId = 1)`,dictOpcoes:{auto:`Automático (≤ 64 KiB)`,ligado:`Forçar com dicionário`,desligado:`Sem dicionário (dictId = 0)`},dictHints:{auto:`Padrão: aplica o dicionário em entradas ≤ 64 KiB (quando servido) e desliga acima do corte.`,ligado:`Força dictId = 1 em qualquer tamanho; falha se niche-v1.dict não estiver disponível.`,desligado:`Grava dictId = 0 mesmo em arquivos pequenos.`},v3DictIdLabel:`Dicionário (dictId)`,v3DictSemUso:`0 (nenhum)`,formatoBadgeV3Rapido:`v3 rápido (zstd-3)`,formatoBadgeV3Forte:`v3 forte (zstd-19)`,formatoBadgeCld1V2:`CLD1 v2 (inspecionável)`,formatoBadgeCld1V1:`CLD1 v1 (legado)`,labelResultadoComprimido:`Comprimido (.cljson)`,btnUsarCld1V2:`Usar modo CLD1 v2`,v3DetalhesTitulo:`Estrutura do contêiner CLD1 v3`,v3PayloadZstd:`Payload zstd`,v3RodapeSha256:`Rodapé SHA-256`,v3SemDicionarioNota:`O modo v3 usa zstd via Rust/WASM sem tabela de dicionário inspecionável. Para inspecionar tokens e referências, use o modo CLD1 v2.`,avisoLimiteUltrapassado:e=>`A entrada excede o limite configurado (${e}). Reduza o arquivo ou aumente limiteBytes.`,erroEntradaVazia:`Cole um texto ou envie um arquivo antes de comprimir.`,erroWorkerIndisponivel:`Web Workers não estão disponíveis neste ambiente. A compressão foi recusada para não congelar a página.`,erroCancelado:`Operação cancelada pelo usuário.`,erroGenerico:`Não foi possível concluir a operação no Web Worker.`,erroArquivoInvalido:`Arquivo .cljson inválido ou corrompido.`,inspectorTitulo:`Inspetor de dicionário (resumo)`,inspectorCabecalho:`Cabeçalho`,inspectorDicionario:`Dicionário`,inspectorFluxo:`Fluxo codificado`,inspectorRefDict:`Ref. dicionário`,inspectorRefSeq:`Ref. sequência`,inspectorLiterais:`Literais diretos`,inspectorSemEntradas:`Nenhum token repetido gerou economia líquida suficiente para entrar no dicionário.`,inspectorTabelaIndice:`#`,inspectorTabelaToken:`Token`,inspectorTabelaOcorrencias:`Ocorr.`,inspectorTabelaEconomia:`Economia`,inspectorPrevia:`Prévia do texto restaurado`,inspectorPreviaBinaria:`Conteúdo binário não UTF-8. Use “Baixar restaurado” para obter o arquivo .bin intacto.`,inspectorPreviaTruncada:`… (prévia truncada em 2.000 caracteres)`,decompTitulo:e=>`Arquivo descomprimido: ${e}`,decompResumo:(e,t,n,r)=>`${e} → ${t} · abertura em ${n} · ${r} entradas no dicionário`,decompFechar:`Fechar painel de descompressão`,decompShaLabel:`SHA-256 do arquivo restaurado`,decompBinarioNota:`Arquivo restaurado em modo bruto (binário não UTF-8). Será baixado com extensão .bin.`,comparacaoTitulo:`Comparação proporcional de tamanho`,notaEscopoRodape:`Zero rede · zero telemetria · zero storage · execução em Web Worker`},h={titulo:`Lossless Compressor`,subtitulo:`Local Web Worker processing · no data ever leaves your browser.`,inputLabel:`Text or JSON to compress`,inputPlaceholder:`Paste repetitive JSON or text here, or drop a .json, .txt or .cljson file…`,dropHint:`Drop file to process in Web Worker`,btnEnviarArquivo:`Upload file`,btnAbrirCljson:`Open .cljson`,btnLimpar:`Clear`,btnComprimir:`Compress & verify`,btnCancelar:`Cancel`,btnBaixarCljson:`Download .cljson`,btnBaixarRestaurado:`Download restored`,btnBaixarGzip:`Download .gz`,btnCopiarHash:`Copy hash`,hashCopiado:`Copied`,bytesUnidade:`bytes`,caracteresLabel:`characters`,limiteLabel:`limit`,origemTextoColado:`pasted-text.txt`,origemArquivoLocal:`local file`,estadoVazioTitulo:`No measurement yet`,estadoVazioTexto:`Paste JSON/text or upload a file to compress off the main thread, compare against gzip, and verify bit-exact integrity via SHA-256. Already-compressed files (JPEG, PNG, MP4, ZIP) do not shrink.`,estadoProcessando:{iniciando:`Starting Web Worker…`,"carregando-wasm":`Loading Rust/WASM engine (zstd)…`,comprimindo:`Compressing in background…`,descomprimindo:`Decompressing .cljson file…`,verificando:`Verifying SHA-256 integrity…`,gzip:`Comparing with native gzip…`},seloIdentico:`SHA-256 integrity: identical`,seloDivergente:`SHA-256 integrity: mismatch`,seloIdenticoDesc:e=>`All ${e.toLocaleString(`en-US`)} restored bytes match the original bit for bit.`,seloDivergenteDesc:`The restored bytes diverged from the original in the bit-exact check.`,hashOriginal:`Original`,hashRestaurado:`Restored`,labelOriginal:`Original`,labelCld1:`CLD1 (.cljson)`,labelGzip:`Gzip (native)`,labelTaxa:`Ratio`,labelEconomia:`Savings`,labelTempo:`Total time`,labelTempoComprimir:`Compress`,labelTempoAbrir:`Decode`,gzipIndisponivel:`Unavailable in this environment`,menor:`smaller`,maior:`larger`,modos:{json:`JSON mode`,text:`text mode`,raw:`raw mode`},avisoCresceu:`This input grew after compression (ratio < 1x). On small, random, or already-compressed files, header and dictionary overhead exceed any removed repetition.`,avisoBinario:`The selected file is not valid UTF-8. It will be kept intact in raw mode and downloaded with a .bin extension to preserve every bit.`,avisoModoRaw:`Processed in raw mode (non-UTF-8 or already-compressed bytes). No size reduction is expected for formats like JPEG, PNG, MP4, ZIP or gzip.`,notaChecksumV1:`CLD1 v1 (legacy): no embedded checksum — compare the SHA-256 above with the saved original to verify integrity.`,notaChecksumV2:`CLD1 v2: embedded 32-byte SHA-256 checksum verified (+32 B overhead).`,notaChecksumV3:(e,t,n)=>`CLD1 v3 (${e===`forte`?`strong`:`fast`}, zstd-${t}): 20 B header + embedded 32-byte SHA-256 footer verified (+52 B fixed overhead · ${n&&n>0?`dictId=${n}`:`no dictionary`}).`,motorLabel:`Compression engine and mode`,motorOpcoes:{"v3-rapido":`v3 fast (zstd-3)`,"v3-forte":`v3 strong (zstd-19)`,"cld1-v2":`CLD1 v2`},motorHints:{"v3-rapido":`Interactive default via Rust/WASM: much faster than CLD1 v2 (lower ratio than zstd-19).`,"v3-forte":`Cold archive via Rust/WASM: highest compression ratio, noticeably slower.`,"cld1-v2":`Pure TypeScript without WASM: inspectable dictionary, works even if CSP blocks WebAssembly.`},dictLabel:`Niche dictionary (dictId = 1)`,dictOpcoes:{auto:`Auto (≤ 64 KiB)`,ligado:`Force dictionary`,desligado:`No dictionary (dictId = 0)`},dictHints:{auto:`Default: applies the dictionary for inputs ≤ 64 KiB (when served) and disables it above the cutoff.`,ligado:`Forces dictId = 1 at any size; fails if niche-v1.dict is unavailable.`,desligado:`Writes dictId = 0 even for small inputs.`},v3DictIdLabel:`Dictionary (dictId)`,v3DictSemUso:`0 (none)`,formatoBadgeV3Rapido:`v3 fast (zstd-3)`,formatoBadgeV3Forte:`v3 strong (zstd-19)`,formatoBadgeCld1V2:`CLD1 v2 (inspectable)`,formatoBadgeCld1V1:`CLD1 v1 (legacy)`,labelResultadoComprimido:`Compressed (.cljson)`,btnUsarCld1V2:`Switch to CLD1 v2`,v3DetalhesTitulo:`CLD1 v3 container breakdown`,v3PayloadZstd:`zstd payload`,v3RodapeSha256:`SHA-256 footer`,v3SemDicionarioNota:`v3 mode uses zstd via Rust/WASM without an inspectable dictionary table. Switch to CLD1 v2 to inspect tokens and references.`,avisoLimiteUltrapassado:e=>`Input exceeds the configured limit (${e}). Choose a smaller file or increase limiteBytes.`,erroEntradaVazia:`Paste text or upload a file before compressing.`,erroWorkerIndisponivel:`Web Workers are unavailable in this environment. Compression was refused to avoid freezing the page.`,erroCancelado:`Operation cancelled by user.`,erroGenerico:`Could not complete the operation in the Web Worker.`,erroArquivoInvalido:`Invalid or corrupted .cljson file.`,inspectorTitulo:`Dictionary inspector (summary)`,inspectorCabecalho:`Header`,inspectorDicionario:`Dictionary`,inspectorFluxo:`Encoded stream`,inspectorRefDict:`Dict refs`,inspectorRefSeq:`Seq refs`,inspectorLiterais:`Literals`,inspectorSemEntradas:`No repeated token achieved enough net savings to enter the dictionary.`,inspectorTabelaIndice:`#`,inspectorTabelaToken:`Token`,inspectorTabelaOcorrencias:`Count`,inspectorTabelaEconomia:`Saved`,inspectorPrevia:`Restored text preview`,inspectorPreviaBinaria:`Non-UTF-8 binary content. Use “Download restored” to save the intact .bin file.`,inspectorPreviaTruncada:`… (preview truncated at 2,000 characters)`,decompTitulo:e=>`Decompressed file: ${e}`,decompResumo:(e,t,n,r)=>`${e} → ${t} · opened in ${n} · ${r} dictionary entries`,decompFechar:`Close decompression panel`,decompShaLabel:`SHA-256 of restored file`,decompBinarioNota:`Restored in raw mode (non-UTF-8 binary). Will download with a .bin extension.`,comparacaoTitulo:`Proportional size comparison`,notaEscopoRodape:`Zero network · zero telemetry · zero storage · runs in Web Worker`};function te(e){return e===`en`?h:m}var g=8388608;function ne(e){return typeof e!=`number`||Number.isNaN(e)||e<=0?g:e===1/0?67108864:Number.isFinite(e)?Math.min(e,67108864):g}function _(){return'(function(){var e=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,961987163,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,310598401,607225278,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0xfc19dc6,604807628,770255983,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x6ca6351,338241895,666307205,773529912,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,275423344,430227734,506948616,659060556,883997877,958139571,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);function t(e,t){return e>>>t|e<<32-t}function n(n){let r=0x6a09e667,i=0xbb67ae85,a=0x3c6ef372,o=0xa54ff53a,s=0x510e527f,c=0x9b05688c,l=528734635,u=0x5be0cd19,d=new Uint32Array(64),f=new Uint8Array(64),p=n.byteLength,m=p-p%64,h=(n,f)=>{for(let e=0;e<16;e++){let t=f+e*4;d[e]=(n[t]<<24|n[t+1]<<16|n[t+2]<<8|n[t+3])>>>0}for(let e=16;e<64;e++){let n=(t(d[e-15],7)^t(d[e-15],18)^d[e-15]>>>3)>>>0,r=(t(d[e-2],17)^t(d[e-2],19)^d[e-2]>>>10)>>>0;d[e]=d[e-16]+n+d[e-7]+r>>>0}let p=r,m=i,h=a,g=o,_=s,v=c,y=l,b=u;for(let n=0;n<64;n++){let r=(t(_,6)^t(_,11)^t(_,25))>>>0,i=(_&v^~_&y)>>>0,a=b+r+i+e[n]+d[n]>>>0,o=((t(p,2)^t(p,13)^t(p,22))>>>0)+((p&m^p&h^m&h)>>>0)>>>0;b=y,y=v,v=_,_=g+a>>>0,g=h,h=m,m=p,p=a+o>>>0}r=r+p>>>0,i=i+m>>>0,a=a+h>>>0,o=o+g>>>0,s=s+_>>>0,c=c+v>>>0,l=l+y>>>0,u=u+b>>>0};for(let e=0;e<m;e+=64)h(n,e);let g=p-m;f.fill(0),g>0&&f.set(n.subarray(m),0),f[g]=128,g>=56&&(h(f,0),f.fill(0));let _=Math.floor(p*8/4294967296)>>>0,v=p*8>>>0;f[56]=_>>>24&255,f[57]=_>>>16&255,f[58]=_>>>8&255,f[59]=_&255,f[60]=v>>>24&255,f[61]=v>>>16&255,f[62]=v>>>8&255,f[63]=v&255,h(f,0);let y=new Uint8Array(32),b=[r,i,a,o,s,c,l,u];for(let e=0;e<8;e++)y[e*4]=b[e]>>>24&255,y[e*4+1]=b[e]>>>16&255,y[e*4+2]=b[e]>>>8&255,y[e*4+3]=b[e]&255;return y}var r=Object.freeze({MAX_DECODED_BYTES:67108864,MAX_DICT_ENTRIES:65536,MAX_TOKEN_BYTES:1048576,MAX_TOTAL_TOKENS:2e6,MAX_SEQ_LEN:65536,MAX_VARINT_BYTES:5,MAX_SEQ_WINDOW:4096}),i=class e extends Error{constructor(t,n){super(n),this.name=`CodecSecurityError`,this.code=t,Object.setPrototypeOf(this,e.prototype)}},a=new Uint8Array([67,76,68,49]),o=1,s=2,c=0,l=1,u=2,d=127,f=16511,p=32,m=224,h=225,g=226,_=r.MAX_SEQ_WINDOW,v=12,y=3,b=new TextEncoder,x=new TextDecoder(`utf-8`,{fatal:!0}),S=class{constructor(e=1024){this.len=0,this.buf=new Uint8Array(Math.max(64,e))}get length(){return this.len}ensure(e){let t=this.len+e;if(t<=this.buf.length)return;let n=this.buf.length*2;for(;n<t;)n*=2;let r=new Uint8Array(n);r.set(this.buf.subarray(0,this.len),0),this.buf=r}writeByte(e){this.ensure(1),this.buf[this.len++]=e&255}writeBytes(e){e.length!==0&&(this.ensure(e.length),this.buf.set(e,this.len),this.len+=e.length)}writeVarint(e){if(!Number.isInteger(e)||e<0||e>0xffffffff)throw new i(`VARINT_OUT_OF_RANGE`,`Valor varint fora do intervalo uint32.`);let t=e>>>0;for(this.ensure(r.MAX_VARINT_BYTES);t>=128;)this.buf[this.len++]=t&127|128,t>>>=7;this.buf[this.len++]=t}toUint8Array(){return this.buf.slice(0,this.len)}},C=class{constructor(e){this.buf=e,this.offset=0}get pos(){return this.offset}get remaining(){return this.buf.length-this.offset}readByte(){if(this.offset>=this.buf.length)throw new i(`TRUNCATED_INPUT`,`Fim inesperado do fluxo comprimido.`);return this.buf[this.offset++]}readSlice(e){if(!Number.isInteger(e)||e<0||e>this.remaining)throw new i(`TRUNCATED_INPUT`,`Dados truncados no arquivo comprimido.`);let t=this.buf.subarray(this.offset,this.offset+e);return this.offset+=e,t}readVarint(){let e=0,t=0;for(let n=0;n<r.MAX_VARINT_BYTES;n++){let a=this.readByte();if(n===r.MAX_VARINT_BYTES-1){if(a&128)throw new i(`VARINT_OVERFLOW`,`Varint excede o limite de 5 bytes.`);if(a&240)throw new i(`VARINT_OVERFLOW`,`Varint excede o limite de 32 bits sem sinal.`)}if(!(a&128)&&n>0&&a===0)throw new i(`VARINT_NON_CANONICAL`,`Varint não-canônico detectado (zeros à esquerda).`);if(e|=(a&127)<<t,!(a&128))return e>>>0;t+=7}throw new i(`VARINT_INVALID`,`Valor varint inválido no arquivo comprimido.`)}};function w(e){let t=e>>>0,n=1;for(;t>=128;)t>>>=7,n++;return n}function T(e){return e<=d?1:e<=f?2:1+w(e)}function E(e){return e>=1&&e<=p?1+e:1+w(e)+e}function D(e){return e===32||e===9||e===10||e===13}function O(e){return e>=48&&e<=57||e===45}function k(e){return e>=48&&e<=57||e===45||e===43||e===46||e===101||e===69}function A(e){return e>=48&&e<=57||e>=65&&e<=90||e>=97&&e<=122||e===95||e>=192}function j(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(i===34){let i=r+1,a=!1;for(;i<n;){let t=e.charCodeAt(i);if(t===92)i+=2;else{if(t===34){i++,a=!0;break}i++}}if(a){let a=i;for(;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;if(a<n&&e.charCodeAt(a)===58){for(a++;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;t.push(e.slice(r,a)),r=a;continue}}t.push(e.slice(r,Math.min(i,n))),r=Math.min(i,n)}else if(D(i)||i===44||i===123||i===125||i===91||i===93||i===58){let i=r;for(r++;r<n;){let t=e.charCodeAt(r);if(D(t)||t===44||t===123||t===125||t===91||t===93||t===58)r++;else break}let a=e.slice(i,r);if(a.length<=24)t.push(a);else for(let e=0;e<a.length;e+=16)t.push(a.slice(e,e+16))}else if(O(i)){let i=r;for(r++;r<n&&k(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else if(A(i)){let i=r;for(r++;r<n&&A(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else t.push(e[r]),r++}return t}function ee(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(D(i)){let i=r;for(r++;r<n&&D(e.charCodeAt(r));)r++;let a=e.slice(i,r);for(let e=0;e<a.length;e+=24)t.push(a.slice(e,e+24));continue}if(A(i)){let i=r;for(r++;r<n&&A(e.charCodeAt(r));)r++;t.push(e.slice(i,r));continue}let a=r;for(r++;r<n;){let t=e.charCodeAt(r);if(!D(t)&&!A(t)){if(r-a>=8)break;r++}else break}t.push(e.slice(a,r))}return t}function M(e){let t=e.trimStart();if(t.length===0)return`text`;let n=t[0];if(n!==`{`&&n!==`[`)return`text`;try{return JSON.parse(e),`json`}catch{let t=e.slice(0,4096).match(/"[^"\\n]{1,64}"\\s*:/g);return t&&t.length>=3?`json`:`text`}}function N(e){return e.length<6?!1:e[0]===a[0]&&e[1]===a[1]&&e[2]===a[2]&&e[3]===a[3]}function P(e,t){if(b.encode(e).length<=t)return[e];let n=[],r=0,i=0,a=0;for(;a<e.length;){let o=e.codePointAt(a),s=o>65535?2:1,c=o<=127?1:o<=2047?2:o<=65535?3:4;i+c>t&&a>r&&(n.push(e.slice(r,a)),r=a,i=0),i+=c,a+=s}return r<e.length&&n.push(e.slice(r)),n}function F(e){if(e.byteLength>r.MAX_DECODED_BYTES)throw new i(`INPUT_LIMIT_EXCEEDED`,`Entrada excede o limite máximo permitido (${r.MAX_DECODED_BYTES} bytes).`);let t=performance.now(),o=null;try{let t=x.decode(e),n=b.encode(t);if(n.length===e.length){let r=!0;for(let t=0;t<e.length;t++)if(e[t]!==n[t]){r=!1;break}r&&(o=t)}}catch{o=null}let C=n(e),D=()=>{let n=new S(6+e.length+32);n.writeBytes(a),n.writeByte(s),n.writeByte(c),n.writeVarint(e.length),n.writeBytes(e),n.writeBytes(C);let r=n.toUint8Array();return{bytes:r,stats:{mode:`raw`,version:2,originalBytes:e.length,compressedBytes:r.length,headerBytes:r.length-e.length-32,dictionaryBytes:0,streamBytes:e.length,checksumBytes:32,totalTokens:0,dictionaryCount:0,dictRefCount:0,seqRefCount:0,seqTokensCovered:0,literalCount:0,topEntries:[],timeMs:performance.now()-t}}};if(o===null)return D();let O=M(o),k=O===`json`?j(o):ee(o),A=[];for(let e=0;e<k.length;e++){let t=k[e];if(t.length!==0){if(t.length*3<=r.MAX_TOKEN_BYTES)A.push(t);else{let e=P(t,r.MAX_TOKEN_BYTES);for(let t=0;t<e.length;t++)A.push(e[t])}}}if(A.length>r.MAX_TOTAL_TOKENS)return D();let N=new Map;for(let e=0;e<A.length;e++){let t=A[e],n=N.get(t);n?n.count++:N.set(t,{count:1,bytes:b.encode(t)})}let F=[];for(let[e,t]of N){if(t.count<2||t.bytes.length===0||t.bytes.length>r.MAX_TOKEN_BYTES)continue;let n=t.count*E(t.bytes.length),i=w(t.bytes.length)+t.bytes.length+t.count*1;n>i&&F.push({token:e,bytes:t.bytes,count:t.count,optimisticSavings:n-i})}F.sort((e,t)=>t.count===e.count?t.optimisticSavings-e.optimisticSavings:t.count-e.count);let I=[];for(let e=0;e<F.length&&I.length<r.MAX_DICT_ENTRIES;e++){let t=F[e],n=T(I.length);t.count*E(t.bytes.length)>w(t.bytes.length)+t.bytes.length+t.count*n&&I.push(t)}let L=new Map,R=[];for(let e=0;e<I.length;e++){let t=I[e];L.set(t.token,e);let n=T(e),r=t.count*E(t.bytes.length),i=w(t.bytes.length)+t.bytes.length+t.count*n;R.push({id:e,token:t.token,byteLength:t.bytes.length,count:t.count,savedBytes:r-i,refBytes:n})}R.sort((e,t)=>t.savedBytes-e.savedBytes);let z=new Map,te=0,B=new Int32Array(A.length),V=new Uint32Array(A.length);for(let e=0;e<A.length;e++){let t=A[e],n=z.get(t);n===void 0&&(n=te++,z.set(t,n)),B[e]=n;let r=L.get(t);if(r!==void 0)V[e]=T(r);else{let n=N.get(t);V[e]=E(n.bytes.length)}}let H=new S(Math.max(256,e.length)+32);H.writeBytes(a),H.writeByte(s),H.writeByte(O===`json`?l:u),H.writeVarint(e.length);let U=H.length;H.writeVarint(I.length);for(let e=0;e<I.length;e++){let t=I[e].bytes;H.writeVarint(t.length),H.writeBytes(t)}let W=H.length-U,G=H.length;H.writeVarint(A.length);let K=0,ne=0,re=0,ie=0,q=new Map,J=e=>{if(e+2>=A.length)return;let t=`${B[e]}:${B[e+1]}:${B[e+2]}`,n=q.get(t);n?(n.push(e),n.length>v&&n.shift()):(n=[e],q.set(t,n))},Y=0;for(;Y<A.length;){let e=0,t=0,n=0;if(Y+y<=A.length){let i=`${B[Y]}:${B[Y+1]}:${B[Y+2]}`,a=q.get(i);if(a)for(let i=a.length-1;i>=0;i--){let o=a[i],s=Y-o;if(s<=0||s>_)continue;let c=0,l=0,u=Math.min(A.length-Y,r.MAX_SEQ_LEN);for(;c<u&&B[o+c]===B[Y+c];)l+=V[Y+c],c++;if(c>=y){let r=1+w(s)+w(c),i=l-r;i>n&&(n=i,e=c,t=s)}}}if(n>0&&e>=y){H.writeByte(h),H.writeVarint(t),H.writeVarint(e),ne++,re+=e;let n=Math.min(Y+e,Y+64);for(let e=Y;e<n;e++)J(e);Y+=e;continue}let i=A[Y],a=L.get(i);if(a!==void 0){if(a<=d)H.writeByte(a);else if(a<=f){let e=a-128;H.writeByte(128|e>>8&63),H.writeByte(e&255)}else H.writeByte(g),H.writeVarint(a);K++}else{let e=N.get(i).bytes;e.length>=1&&e.length<=p?H.writeByte(192|e.length-1):(H.writeByte(m),H.writeVarint(e.length)),H.writeBytes(e),ie++}J(Y),Y++}let ae=H.length-G;H.writeBytes(C);let oe=H.toUint8Array();return{bytes:oe,stats:{mode:O,version:2,originalBytes:e.length,compressedBytes:oe.length,headerBytes:U,dictionaryBytes:W,streamBytes:ae,checksumBytes:32,totalTokens:A.length,dictionaryCount:I.length,dictRefCount:K,seqRefCount:ne,seqTokensCovered:re,literalCount:ie,topEntries:R.slice(0,40),timeMs:performance.now()-t}}}function I(e){let t=performance.now();if(!N(e))throw new i(`INVALID_MAGIC`,`Formato inválido: cabeçalho CLD1 não encontrado.`);let a=e[4];if(a!==o&&a!==s)throw new i(`UNSUPPORTED_VERSION`,`Versão não suportada: ${a}.`);let p=a===s?2:1,_=null,v=e;if(p===2){if(e.byteLength<38)throw new i(`TRUNCATED_INPUT`,`Arquivo CLD1 v2 truncado: rodapé SHA-256 de 32 bytes ausente.`);let t=e.byteLength-32;_=e.subarray(t),v=e.subarray(0,t)}let y=e=>{if(!_)return!1;let t=n(e),r=0;for(let e=0;e<32;e++)r|=t[e]^_[e];if(r!==0)throw new i(`CHECKSUM_MISMATCH`,`Checksum SHA-256 embutido não corresponde ao conteúdo descomprimido.`);return!0},b=new C(v);b.readSlice(4),b.readByte();let x=b.readByte();if(x!==c&&x!==l&&x!==u)throw new i(`INVALID_MODE`,`Modo de compressão inválido: 0x${x.toString(16).padStart(2,`0`)}.`);let S=b.readVarint();if(S>r.MAX_DECODED_BYTES)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Tamanho declarado (${S} bytes) excede o limite máximo permitido (${r.MAX_DECODED_BYTES} bytes).`);if(x===c){if(S!==b.remaining)throw new i(S>b.remaining?`TRUNCATED_INPUT`:`TRAILING_BYTES`,`Tamanho declarado em modo bruto não corresponde ao restante do arquivo.`);let e=b.readSlice(S).slice();if(b.remaining!==0)throw new i(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);return{bytes:e,mode:`raw`,version:p,checksumVerified:y(e),dictionaryCount:0,dictRefCount:0,seqRefCount:0,literalCount:0,timeMs:performance.now()-t}}let w=x===l?`json`:`text`,T=b.readVarint();if(T>r.MAX_DICT_ENTRIES)throw new i(`DICT_LIMIT_EXCEEDED`,`Quantidade de entradas no dicionário (${T}) excede o limite máximo permitido (${r.MAX_DICT_ENTRIES}).`);if(T>b.remaining)throw new i(`TRUNCATED_INPUT`,`Dicionário truncado: número de entradas excede os bytes disponíveis.`);let E=Array(T);for(let e=0;e<T;e++){let t=b.readVarint();if(t===0||t>r.MAX_TOKEN_BYTES)throw new i(`INVALID_DICT_ENTRY`,`Tamanho de entrada do dicionário fora dos limites permitidos (${t} bytes).`);E[e]=b.readSlice(t)}let D=b.readVarint();if(D>r.MAX_TOTAL_TOKENS)throw new i(`TOKEN_LIMIT_EXCEEDED`,`Quantidade de tokens declarada (${D}) excede o limite máximo permitido (${r.MAX_TOTAL_TOKENS}).`);if(D>S)throw new i(`INVALID_TOKEN_COUNT`,`Quantidade de tokens declarada é inconsistente com o tamanho original esperado.`);let O=S,k=[],A=0,j=0,ee=0,M=0;for(;k.length<D;){let e=b.readByte();if(e<=d){if(e>=E.length)throw new i(`INVALID_DICT_REF`,`Referência de dicionário inválida: ${e}.`);let t=E[e];if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(t),A+=t.length,j++}else if(e<=191){let t=b.readByte(),n=128+((e&63)<<8|t);if(n>=E.length)throw new i(`INVALID_DICT_REF`,`Referência estendida inválida: ${n}.`);let r=E[n];if(A+r.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(r),A+=r.length,j++}else if(e<=223){let t=(e&31)+1;if(A+t>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let n=b.readSlice(t);k.push(n),A+=n.length,M++}else if(e===m){let e=b.readVarint();if(e===0||e>r.MAX_TOKEN_BYTES)throw new i(`INVALID_LITERAL_LEN`,`Tamanho de literal longo fora dos limites permitidos (${e} bytes).`);if(A+e>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let t=b.readSlice(e);k.push(t),A+=t.length,M++}else if(e===h){let e=b.readVarint(),t=b.readVarint();if(e===0||e>k.length||e>r.MAX_SEQ_WINDOW)throw new i(`INVALID_SEQUENCE_REF`,`Distância de referência de sequência inválida: ${e}.`);if(t===0||t>r.MAX_SEQ_LEN)throw new i(`INVALID_SEQUENCE_LEN`,`Comprimento de referência de sequência fora dos limites permitidos: ${t}.`);if(k.length+t>D)throw new i(`TOKEN_LIMIT_EXCEEDED`,`Referência de sequência excede a quantidade total de tokens declarada.`);let n=k.length-e;for(let e=0;e<t;e++){let t=k[n+e];if(!t)throw new i(`INVALID_SEQUENCE_REF`,`Índice fora dos limites na cópia de sequência.`);if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado durante cópia de sequência.`);k.push(t),A+=t.length}ee++}else if(e===g){let e=b.readVarint();if(e<=f||e>=E.length)throw new i(`INVALID_DICT_REF`,`Referência grande inválida: ${e}.`);let t=E[e];if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(t),A+=t.length,j++}else throw new i(`UNKNOWN_OPCODE`,`Opcode desconhecido: 0x${e.toString(16)}.`)}if(b.remaining!==0)throw new i(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);if(A!==S)throw new i(`LENGTH_MISMATCH`,`Tamanho descomprimido (${A} bytes) diverge do tamanho declarado (${S} bytes).`);let P=new Uint8Array(A),F=0;for(let e=0;e<k.length;e++){let t=k[e];P.set(t,F),F+=t.length}return{bytes:P,mode:w,version:p,checksumVerified:y(P),dictionaryCount:T,dictRefCount:j,seqRefCount:ee,literalCount:M,timeMs:performance.now()-t}}function L(){return typeof CompressionStream<`u`&&typeof DecompressionStream<`u`}async function R(e,t=r.MAX_DECODED_BYTES){let n=e.getReader(),a=[],o=0;try{for(;;){let{done:e,value:r}=await n.read();if(e)break;if(r){if(o+r.byteLength>t){try{await n.cancel(`Limite máximo de bytes excedido.`)}catch{}throw new i(`STREAM_LIMIT_EXCEEDED`,`Saída do stream gzip excedeu o limite máximo permitido (${t} bytes).`)}a.push(r),o+=r.byteLength}}}finally{n.releaseLock()}let s=new Uint8Array(o),c=0;for(let e=0;e<a.length;e++)s.set(a[e],c),c+=a[e].byteLength;return s}async function z(e,t,n){let r=new Uint8Array(e.byteLength);r.set(e);let i=t.writable.getWriter(),a=null,o=!1,s=i.write(r).then(()=>i.close()).catch(e=>{a=e,o=!0}).finally(()=>{i.releaseLock()}),c;try{c=await R(t.readable,n)}catch(e){try{await i.abort(e)}catch{}throw await s,e}if(await s,o)throw a;return c}async function te(e,t=r.MAX_DECODED_BYTES){if(e.byteLength>t)throw new i(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);let n=performance.now();return{bytes:await z(e,new CompressionStream(`gzip`),t),timeMs:performance.now()-n}}async function B(e,t=r.MAX_DECODED_BYTES){if(e.byteLength>t)throw new i(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);let n=performance.now();return{bytes:await z(e,new DecompressionStream(`gzip`),t),timeMs:performance.now()-n}}async function V(e){if(typeof globalThis.crypto?.subtle?.digest!=`function`)throw new i(`CRYPTO_UNAVAILABLE`,`Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.`);let t=new Uint8Array(e.byteLength);t.set(e);let n=await globalThis.crypto.subtle.digest(`SHA-256`,t.buffer),r=new Uint8Array(n),a=``;for(let e=0;e<r.length;e++)a+=r[e].toString(16).padStart(2,`0`);return a}function H(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n++)if(e[n]!==t[n])return!1;return!0}function U(e,t){if(t!==void 0&&e.length>t)return{bytes:e.length,exceeded:!0};let n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);if(i<=127)n+=1;else if(i<=2047)n+=2;else if(i>=55296&&i<=56319){if(r+1<e.length){let t=e.charCodeAt(r+1);t>=56320&&t<=57343?(n+=4,r++):n+=3}else n+=3}else n+=3;if(t!==void 0&&n>t)return{bytes:n,exceeded:!0}}return{bytes:n,exceeded:!1}}var W=new Uint8Array([67,76,68,49]),G=r.MAX_DECODED_BYTES+1048576,K=Object.freeze({rapido:3,forte:19});function ne(e,t={}){if(t.dictId!==void 0)return t.dictId;if(t.usarDicionario===!1)return 0;let n=t.dictIdPadrao??1;if(t.usarDicionario===!0)return n;let r=t.corteBytes??65536;return(t.dicionarioDisponivel??!0)&&e>0&&e<=r?n:0}var re=new TextEncoder,ie=new TextDecoder(`utf-8`,{fatal:!0}),q=null,J=new Map;function Y(e){let t=``;for(let n=0;n<e.byteLength;n++)t+=e[n].toString(16).padStart(2,`0`);return t}function ae(e){q=e}function oe(e){if(!Number.isInteger(e.id)||e.id<=0||e.id>0xffffffff)throw new i(`INVALID_DICT_ID`,`ID de dicionário v3 inválido: ${String(e.id)}. Use inteiro entre 1 e 4294967295.`);if(!(e.bytes instanceof Uint8Array)||e.bytes.byteLength===0)throw new i(`MISSING_DICTIONARY`,`Bytes do dicionário v3 (dictId=${e.id}) ausentes ou vazios.`);let t=Y(n(e.bytes));if(e.sha256&&e.sha256.toLowerCase()!==t)throw new i(`DICTIONARY_HASH_MISMATCH`,`SHA-256 do dicionário dictId=${e.id} diverge do esperado (obtido ${t}).`);J.set(e.id,{id:e.id,bytes:e.bytes.slice(),sha256:t,nome:e.nome})}function se(e){return J.get(e)??null}function ce(e,t,n){if(e===0)return null;if(t){if(t.byteLength===0)throw new i(`MISSING_DICTIONARY`,`Dicionário explícito vazio para dictId=${e}.`);return t}if(n&&n[e]){let t=n[e];if(t.byteLength===0)throw new i(`MISSING_DICTIONARY`,`Dicionário vazio fornecido em opcoes.dicionarios[${e}].`);return t}let r=J.get(e);if(r)return r.bytes;throw new i(`MISSING_DICTIONARY`,`Dicionário zstd ausente ou desconhecido para dictId=${e}. Carregue e registre o dicionário correspondente antes de descomprimir ou comprimir.`)}function le(e){let t=e??q;if(!t)throw new i(`WASM_UNAVAILABLE`,`Motor Rust/WASM (zstd) indisponível para CLD1 v3. Carregue e registre o módulo WASM antes de comprimir ou descomprimir v3 (sem fallback silencioso).`);return t}function ue(e){if(e.byteLength<W.byteLength)return!1;for(let t=0;t<W.byteLength;t++)if(e[t]!==W[t])return!1;return!0}function de(e){if(e.byteLength===0)return!0;if(e.byteLength>=W.byteLength)return!1;for(let t=0;t<e.byteLength;t++)if(e[t]!==W[t])return!1;return!0}function et(e){return ue(e)&&e.byteLength>=5&&e[4]===3}function tt(e,t){if(e.byteLength!==32||t.byteLength!==32)return!1;let n=0;for(let r=0;r<32;r++)n|=e[r]^t[r];return n===0}function nt(e,t){return(e[t]|e[t+1]<<8|e[t+2]<<16|e[t+3]<<24)>>>0}function rt(e,t,n){let r=n>>>0;e[t]=r&255,e[t+1]=r>>>8&255,e[t+2]=r>>>16&255,e[t+3]=r>>>24&255}function it(e){if(e===`rapido`)return{modoByte:1,nivelZstd:K.rapido};if(e===`forte`)return{modoByte:2,nivelZstd:K.forte};throw new i(`INVALID_MODE`,`Modo v3 inválido: "${String(e)}". Use "rapido" (nível 3) ou "forte" (nível 19).`)}function at(e){if(e===1)return{modo:`rapido`,nivelZstd:K.rapido};if(e===2)return{modo:`forte`,nivelZstd:K.forte};throw new i(`INVALID_MODE`,`Byte de modo v3 inválido: 0x${e.toString(16).padStart(2,`0`)}.`)}function ot(e){if(de(e))throw new i(`TRUNCATED_INPUT`,`Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`);if(!ue(e))throw new i(`INVALID_MAGIC`,`Formato inválido: assinatura mágica CLD1 não encontrada.`);if(e.byteLength<5)throw new i(`TRUNCATED_INPUT`,`Contêiner CLD1 v3 truncado no cabeçalho.`);let t=e[4];if(t!==3)throw new i(`UNSUPPORTED_VERSION`,`Versão CLD1 não suportada pelo decoder v3: ${t}.`);if(e.byteLength<52)throw new i(`TRUNCATED_INPUT`,`Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`);let n=e[5];if(n!==1)throw new i(`INVALID_CODEC`,`Codec CLD1 v3 inválido ou não suportado: 0x${n.toString(16).padStart(2,`0`)}.`);let{modo:a,nivelZstd:o}=at(e[6]),s=e[7];if(s!==0)throw new i(`INVALID_FLAGS`,`Flags reservadas inválidas no cabeçalho CLD1 v3: 0x${s.toString(16).padStart(2,`0`)}.`);let c=nt(e,8);if(c>r.MAX_DECODED_BYTES)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`originalSize (${c} B) excede o limite de ${r.MAX_DECODED_BYTES} B.`);let l=nt(e,12);if(l===0)throw new i(`TRUNCATED_INPUT`,`Contêiner CLD1 v3 inválido: payloadSize igual a zero.`);if(l>G)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`payloadSize (${l} B) excede o teto permitido de ${G} B.`);let u=nt(e,16),d=20+l+32;if(e.byteLength<d)throw new i(`TRUNCATED_INPUT`,`Contêiner CLD1 v3 truncado (${e.byteLength} B < esperado ${d} B).`);if(e.byteLength>d)throw new i(`TRAILING_BYTES`,`Bytes excedentes detectados no contêiner CLD1 v3 (${e.byteLength} B > esperado ${d} B).`);return{version:3,codec:`zstd`,modo:a,nivelZstd:o,originalSize:c,payloadSize:l,dictId:u,payload:e.subarray(20,20+l),expectedChecksum:e.subarray(20+l,d)}}function st(e,t={}){if(e.byteLength>r.MAX_DECODED_BYTES)throw new i(`INPUT_LIMIT_EXCEEDED`,`Entrada (${e.byteLength} B) excede o limite de ${r.MAX_DECODED_BYTES} B.`);let a=t.modo??`rapido`,{modoByte:o,nivelZstd:s}=it(a),c=!!t.dicionario||J.has(1),l=ne(e.byteLength,{dictId:t.dictId,usarDicionario:t.usarDicionario,corteBytes:t.corteDicionarioBytes,dictIdPadrao:1,dicionarioDisponivel:c});if(!Number.isInteger(l)||l<0||l>0xffffffff)throw new i(`INVALID_DICT_ID`,`dictId inválido: ${String(l)}. Use 0 (sem dicionário) ou inteiro entre 1 e 4294967295.`);let u=ce(l,t.dicionario),d=le(t.motor),f=performance.now(),p;try{if(l!==0&&u){if(typeof d.compressWithDict!=`function`)throw new i(`UNSUPPORTED_DICT_ID`,`O motor zstd carregado não suporta compressão com dicionário (dictId=${l}).`);p=d.compressWithDict(e,s,u)}else p=d.compress(e,s)}catch(e){throw e instanceof i?e:new i(`ZSTD_ENCODE_ERROR`,e instanceof Error?e.message:`Falha ao comprimir com motor zstd WASM.`)}if(p.byteLength===0)throw new i(`ZSTD_ENCODE_ERROR`,`Motor zstd devolveu payload vazio.`);if(p.byteLength>G)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Payload comprimido (${p.byteLength} B) excede o teto de ${G} B.`);let m=n(e),h=20+p.byteLength+32,g=new Uint8Array(h);return g.set(W,0),g[4]=3,g[5]=1,g[6]=o,g[7]=0,rt(g,8,e.byteLength),rt(g,12,p.byteLength),rt(g,16,l),g.set(p,20),g.set(m,20+p.byteLength),{bytes:g,version:3,codec:`zstd`,modo:a,nivelZstd:s,dictId:l,originalBytes:e.byteLength,payloadBytes:p.byteLength,headerBytes:20,footerBytes:32,overheadBytes:52,timeMs:performance.now()-f}}function ct(e,t={}){let a=performance.now(),o=ot(e),s=ce(o.dictId,t.dicionario,t.dicionarios),c=le(t.motor),l;try{if(o.dictId!==0&&s){if(typeof c.decompressWithDict!=`function`)throw new i(`UNSUPPORTED_DICT_ID`,`O motor zstd carregado não suporta descompressão com dicionário (dictId=${o.dictId}).`);l=c.decompressWithDict(o.payload,s)}else l=c.decompress(o.payload)}catch(e){throw e instanceof i?e:new i(`ZSTD_DECODE_ERROR`,e instanceof Error?e.message:`Falha ao descomprimir payload zstd WASM.`)}if(l.byteLength>r.MAX_DECODED_BYTES)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida (${l.byteLength} B) excede o limite de ${r.MAX_DECODED_BYTES} B.`);if(l.byteLength!==o.originalSize)throw new i(`LENGTH_MISMATCH`,`Tamanho restaurado (${l.byteLength} B) diverge do originalSize declarado (${o.originalSize} B).`);if(!tt(n(l),o.expectedChecksum))throw new i(`CHECKSUM_MISMATCH`,`Checksum SHA-256 embutido no rodapé CLD1 v3 não confere com os bytes restaurados.`);return{bytes:l,version:3,codec:o.codec,modo:o.modo,nivelZstd:o.nivelZstd,dictId:o.dictId,originalBytes:o.originalSize,payloadBytes:o.payloadSize,checksumVerified:!0,timeMs:performance.now()-a}}function lt(e){if(typeof e==`string`){if(U(e,r.MAX_DECODED_BYTES).exceeded)throw new i(`INPUT_LIMIT_EXCEEDED`,`A entrada excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes em UTF-8.`);return re.encode(e)}if(e.byteLength>r.MAX_DECODED_BYTES)throw new i(`INPUT_LIMIT_EXCEEDED`,`A entrada (${e.byteLength} B) excede o limite de ${r.MAX_DECODED_BYTES} B.`);return e}async function ut(e,t={}){let n=lt(e),r=st(n,t),a=ct(r.bytes,{motor:t.motor,dicionario:t.dicionario}),[o,s]=await Promise.all([V(n),V(a.bytes)]);if(o!==s||!H(n,a.bytes))throw new i(`ROUND_TRIP_MISMATCH`,`Falha na verificação round-trip bit a bit do contêiner CLD1 v3.`);let c=n.byteLength===0?0:n.byteLength/r.bytes.byteLength,l=n.byteLength===0?0:(n.byteLength-r.bytes.byteLength)/n.byteLength*100;return{bytes:r.bytes,tamanhoOriginal:n.byteLength,tamanhoComprimido:r.bytes.byteLength,taxa:c,economiaPercentual:l,versao:3,codec:`zstd`,modo:r.modo,nivelZstd:r.nivelZstd,dictId:r.dictId,overheadBytes:52,checksumVerificado:!0,sha256:o,sha256Restaurado:s,roundTripOk:!0,tempoCompressaoMs:r.timeMs,tempoDescompressaoMs:a.timeMs}}async function dt(e,t={}){let n=ct(e,t),r=await V(n.bytes),i=null;try{i=ie.decode(n.bytes)}catch{i=null}return{bytes:n.bytes,texto:i,tamanhoComprimido:e.byteLength,tamanhoOriginal:n.originalBytes,versao:3,codec:n.codec,modo:n.modo,nivelZstd:n.nivelZstd,dictId:n.dictId,checksumVerificado:!0,sha256:r,tempoDescompressaoMs:n.timeMs}}async function en(e,t={}){let n=performance.now();if(de(e))return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:e.byteLength===0?`desconhecido`:`CLD1`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-n,codigoErro:`TRUNCATED_INPUT`,erro:`Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`};if(!ue(e))return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:`desconhecido`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-n,codigoErro:`INVALID_MAGIC`,erro:`Formato inválido: assinatura CLD1 não encontrada.`};let r=e.byteLength>=5?e[4]:void 0,a={};try{a=ot(e);let r=ct(e,t),i=await V(r.bytes);return{valido:!0,estruturaValida:!0,checksumVerificado:!0,formato:`CLD1`,versao:3,codec:r.codec,modo:r.modo,nivelZstd:r.nivelZstd,dictId:r.dictId,tamanhoComprimido:e.byteLength,tamanhoOriginal:r.originalBytes,payloadBytes:r.payloadBytes,sha256:i,tempoVerificacaoMs:performance.now()-n}}catch(t){return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:`CLD1`,versao:r,codec:a.codec,modo:a.modo,nivelZstd:a.nivelZstd,dictId:a.dictId,tamanhoComprimido:e.byteLength,tamanhoOriginal:a.originalSize,payloadBytes:a.payloadSize,tempoVerificacaoMs:performance.now()-n,codigoErro:t instanceof i?t.code:`DECODE_ERROR`,erro:t instanceof Error?t.message:`Falha desconhecida ao verificar CLD1 v3.`}}}var tn=new TextEncoder,nn=new TextDecoder(`utf-8`,{fatal:!0});function rn(e,t){return e===0||t===0?0:e/t}function an(e,t){return e===0?0:(e-t)/e*100}function on(e){if(typeof e==`string`){if(U(e,r.MAX_DECODED_BYTES).exceeded)throw new i(`INPUT_LIMIT_EXCEEDED`,`A entrada excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes em UTF-8.`);return tn.encode(e)}if(e.byteLength>r.MAX_DECODED_BYTES)throw new i(`INPUT_LIMIT_EXCEEDED`,`A entrada (${e.byteLength} bytes) excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes.`);return e}async function sn(e,t={}){let n=on(e),r=F(n),a=I(r.bytes),[o,s]=await Promise.all([V(n),V(a.bytes)]),c=o===s&&H(n,a.bytes),l;if(!c)throw new i(`ROUND_TRIP_MISMATCH`,`Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.`);if(t.compararGzip){if(!L())l={suportado:!1,erro:`Este ambiente não disponibiliza CompressionStream/DecompressionStream.`};else try{let e=await te(n),t=await B(e.bytes),r=await V(t.bytes);l=r===o&&H(n,t.bytes)?{suportado:!0,bytes:e.bytes,tamanhoComprimido:e.bytes.byteLength,taxa:rn(n.byteLength,e.bytes.byteLength),economiaPercentual:an(n.byteLength,e.bytes.byteLength),tempoCompressaoMs:e.timeMs,tempoDescompressaoMs:t.timeMs,sha256Restaurado:r,roundTripOk:!0}:{suportado:!1,erro:`Falha na verificação round-trip bit a bit do gzip.`}}catch(e){l={suportado:!1,erro:e instanceof Error?e.message:`Falha ao executar gzip no ambiente.`}}}return{bytes:r.bytes,tamanhoOriginal:n.byteLength,tamanhoComprimido:r.bytes.byteLength,taxa:rn(n.byteLength,r.bytes.byteLength),economiaPercentual:an(n.byteLength,r.bytes.byteLength),modo:r.stats.mode,versao:a.version,checksumVerificado:a.checksumVerified,sha256:o,sha256Restaurado:s,roundTripOk:c,tempoCompressaoMs:r.stats.timeMs,tempoDescompressaoMs:a.timeMs,stats:r.stats,gzip:l}}async function cn(e){let t=I(e),n=await V(t.bytes),r=null;try{r=nn.decode(t.bytes)}catch{r=null}return{bytes:t.bytes,texto:r,tamanhoComprimido:e.byteLength,tamanhoOriginal:t.bytes.byteLength,modo:t.mode,versao:t.version,checksumVerificado:t.checksumVerified,sha256:n,tempoDescompressaoMs:t.timeMs,dicionarioEntradas:t.dictionaryCount,refDicionario:t.dictRefCount,refSequencia:t.seqRefCount,literais:t.literalCount}}async function ln(e){let t=performance.now();if(!N(e))return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:`desconhecido`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-t,codigoErro:`INVALID_MAGIC`,erro:`Formato inválido: cabeçalho CLD1 não encontrado.`};let n=e.byteLength>=5?e[4]:void 0,r=n===1||n===2?n:void 0;try{let n=I(e),r=await V(n.bytes);return{valido:n.version!==2||n.checksumVerified,estruturaValida:!0,checksumVerificado:n.checksumVerified,formato:`CLD1`,versao:n.version,modo:n.mode,tamanhoComprimido:e.byteLength,tamanhoOriginal:n.bytes.byteLength,sha256:r,tempoVerificacaoMs:performance.now()-t}}catch(n){return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:`CLD1`,versao:r,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-t,codigoErro:n instanceof i?n.code:`DECODE_ERROR`,erro:n instanceof Error?n.message:`Falha desconhecida ao verificar arquivo CLD1.`}}}var un=new TextDecoder(`utf-8`,{fatal:!0}),dn=null,er=null,tr=null,X=null;function Z(e){if(e.byteOffset===0&&e.byteLength===e.buffer.byteLength&&e.buffer instanceof ArrayBuffer)return e.buffer;let t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function Q(e,t=[]){self.postMessage(e,t)}function nr(e){let t=null;try{t=un.decode(e)}catch{return{mode:`raw`,texto:null}}let n=t.trimStart();if(n.startsWith(`{`)||n.startsWith(`[`))try{return JSON.parse(t),{mode:`json`,texto:t}}catch{}return{mode:`text`,texto:t}}function rr(e){let t=e instanceof Error?e.name:``,n=e instanceof Error?e.message:String(e??``);return t===`CompileError`||/wasm code generation disallowed|disallowed by embedder|wasm-unsafe-eval|content security policy/i.test(n)}function ir(e,t){let n=e.trim();if(n.length===0)throw new i(`WASM_UNAVAILABLE`,"URL do artefato WASM vazia. Configure um arquivo irmão mesma-origem `motor_poc_bg.wasm`.");let r=t&&t!==`null`?t:self.location&&self.location.origin&&self.location.origin!==`null`?self.location.origin:void 0,a;try{a=r?new URL(n,r):new URL(n)}catch{throw new i(`WASM_UNAVAILABLE`,`URL inválida para artefato WASM: "${n}".`)}if(a.protocol===`blob:`||a.protocol===`data:`)return a.href;if(a.protocol!==`http:`&&a.protocol!==`https:`)throw new i(`WASM_UNAVAILABLE`,`Protocolo não permitido para artefato WASM: "${a.protocol}".`);if(r&&a.origin!==r)throw new i(`WASM_UNAVAILABLE`,`Carregamento externo bloqueado (zero rede): o artefato WASM deve estar na mesma origem (${r}).`);return a.href}async function ar(e){let t=e?.hostOrigin,n=e?.wasmUrl??`/wasm/motor_poc_bg.wasm`,r=e?.wasmGlueUrl??`/wasm/motor_poc.js`,a=ir(n,t),o=ir(r,t),s=`${a}|${o}`,c,l;if(er&&dn===s)return er;try{let e=await fetch(a,{credentials:`omit`});if(!e.ok)throw new i(`WASM_UNAVAILABLE`,`Artefato WASM não encontrado em ${a} (HTTP ${e.status}). Gere com "npm run build:wasm" e sirva pkg-web/ na mesma origem, ou alterne para o modo CLD1 v2.`);c=await e.arrayBuffer()}catch(e){throw e instanceof i?e:new i(`WASM_UNAVAILABLE`,`Falha ao carregar o artefato WASM (${a}): ${e instanceof Error?e.message:`erro de leitura`}. Sirva o arquivo irmão na mesma origem ou alterne para o modo CLD1 v2.`)}try{l=await WebAssembly.compile(c)}catch(e){throw rr(e)?new i(`WASM_CSP_BLOCKED`,`A política CSP do hospedeiro bloqueou WebAssembly. Libere \\`script-src \'self\' \'wasm-unsafe-eval\';\\` (além de \\`worker-src \'self\' blob:;\\`) ou alterne para o modo CLD1 v2.${e instanceof Error&&e.message?` Detalhe: ${e.message}`:``}`):new i(`WASM_UNAVAILABLE`,`Falha ao compilar módulo WebAssembly: ${e instanceof Error?e.message:`binário inválido`}.`)}let u=null;try{let e=await import(o);if(typeof e.default!=`function`)throw Error("glue motor_poc.js não expõe init ESM default (gere pkg-web/ com `npm run build:wasm`, target web).");if(await e.default({module_or_path:l}),typeof e.comprimir!=`function`||typeof e.descomprimir!=`function`)throw Error(`exports ESM comprimir/descomprimir ausentes no módulo motor_poc.js (target web).`);u={comprimir:(t,n)=>e.comprimir(t,n),descomprimir:t=>e.descomprimir(t),...typeof e.comprimir_com_dicionario==`function`?{comprimirComDicionario:(t,n,r)=>e.comprimir_com_dicionario(t,n,r)}:{},...typeof e.descomprimir_com_dicionario==`function`?{descomprimirComDicionario:(t,n)=>e.descomprimir_com_dicionario(t,n)}:{}}}catch(e){throw rr(e)?new i(`WASM_CSP_BLOCKED`,"A política CSP do hospedeiro bloqueou a inicialização do WebAssembly. Libere `script-src \'self\' \'wasm-unsafe-eval\';` (além de `worker-src \'self\' blob:;`) ou alterne para o modo CLD1 v2."):new i(`WASM_UNAVAILABLE`,`Não foi possível inicializar o glue Rust/WASM (${o}): ${e instanceof Error?e.message:`erro desconhecido`}. Gere com "npm run build:wasm" ou alterne para o modo CLD1 v2.`)}let d={compress:(e,t)=>u.comprimir(e,t),decompress:e=>u.descomprimir(e),...u.comprimirComDicionario?{compressWithDict:(e,t,n)=>u.comprimirComDicionario(e,t,n)}:{},...u.descomprimirComDicionario?{decompressWithDict:(e,t)=>u.descomprimirComDicionario(e,t)}:{}};return dn=s,er=d,ae(d),d}async function $(e,t){let n=ir(e?.dictUrl??`/wasm/niche-v1.dict`,e?.hostOrigin);if(tr===n&&se(1))return!0;if(!t&&X===n)return!1;try{let e=await fetch(n,{credentials:`omit`});if(!e.ok){if(t)throw new i(`MISSING_DICTIONARY`,`Dicionário de nicho não encontrado em ${n} (HTTP ${e.status}). Gere com "npm run train:dict && npm run sync:wasm" ou selecione o modo sem dicionário.`);return X=n,!1}let r=new Uint8Array(await e.arrayBuffer());if(r.byteLength===0){if(t)throw new i(`MISSING_DICTIONARY`,`Dicionário de nicho vazio em ${n}.`);return X=n,!1}return oe({id:1,bytes:r,nome:`niche-v1`}),tr=n,X=null,!0}catch(e){if(e instanceof i)throw e;if(t)throw new i(`MISSING_DICTIONARY`,`Falha ao carregar o dicionário de nicho (${n}): ${e instanceof Error?e.message:`erro de leitura`}.`);return X=n,!1}}async function or(e,t){if(!L())return{suportado:!1,erro:`Este ambiente não disponibiliza CompressionStream/DecompressionStream.`};try{let n=await te(e),r=await B(n.bytes),i=await V(r.bytes);return i!==t||!H(e,r.bytes)?{suportado:!1,erro:`Falha na verificação round-trip bit a bit do gzip.`}:{suportado:!0,bytes:n.bytes,tamanhoComprimido:n.bytes.byteLength,taxa:e.byteLength===0?0:e.byteLength/n.bytes.byteLength,economiaPercentual:e.byteLength===0?0:(e.byteLength-n.bytes.byteLength)/e.byteLength*100,tempoCompressaoMs:n.timeMs,tempoDescompressaoMs:r.timeMs,sha256Restaurado:i,roundTripOk:!0}}catch(e){return{suportado:!1,erro:e instanceof Error?e.message:`Falha ao executar gzip no ambiente.`}}}self.onmessage=async e=>{let t=e.data;if(t&&typeof t.id==`number`)try{if(t.tipo===`comprimir`){let e=new Uint8Array(t.buffer),n=t.motor??`v3-rapido`;if(n===`v3-rapido`||n===`v3-forte`){Q({id:t.id,tipo:`progresso`,fase:`carregando-wasm`});let r=await ar(t.wasmConfig),a=n===`v3-forte`?`forte`:`rapido`,o=t.dictMode??`auto`,s=typeof r.compressWithDict==`function`,c;if(o===`desligado`)c=!1;else if(o===`ligado`){if(!s)throw new i(`UNSUPPORTED_DICT_ID`,`O motor WASM carregado não expõe compressão com dicionário (comprimir_com_dicionario).`);await $(t.wasmConfig,!0),c=!0}else s&&await $(t.wasmConfig,!1);Q({id:t.id,tipo:`progresso`,fase:`comprimindo`});let l=await ut(e,{modo:a,motor:r,...c===void 0?{}:{usarDicionario:c}}),u=[],d=Z(l.bytes),f;if(u.push(d),t.compararGzip){Q({id:t.id,tipo:`progresso`,fase:`gzip`});let n=await or(e,l.sha256);if(n.suportado&&n.bytes){let e=Z(n.bytes);u.push(e),f={suportado:!0,buffer:e,tamanhoComprimido:n.tamanhoComprimido,taxa:n.taxa,economiaPercentual:n.economiaPercentual,tempoCompressaoMs:n.tempoCompressaoMs,tempoDescompressaoMs:n.tempoDescompressaoMs,sha256Restaurado:n.sha256Restaurado,roundTripOk:n.roundTripOk}}else f={suportado:!1,erro:n.erro}}let p=nr(e),m=Math.max(0,l.tamanhoComprimido-20-32),h={mode:p.mode,originalBytes:l.tamanhoOriginal,compressedBytes:l.tamanhoComprimido,headerBytes:20,dictionaryBytes:0,streamBytes:m,totalTokens:0,dictionaryCount:0,dictRefCount:0,seqRefCount:0,seqTokensCovered:0,literalCount:0,topEntries:[],timeMs:l.tempoCompressaoMs};Q({id:t.id,tipo:`progresso`,fase:`verificando`}),Q({id:t.id,tipo:`resultado-comprimir`,payload:{buffer:d,tamanhoOriginal:l.tamanhoOriginal,tamanhoComprimido:l.tamanhoComprimido,taxa:l.taxa,economiaPercentual:l.economiaPercentual,modo:p.mode,versao:3,codec:`zstd`,modoV3:l.modo,nivelZstd:l.nivelZstd,dictId:l.dictId,checksumVerificado:!0,sha256:l.sha256,sha256Restaurado:l.sha256Restaurado,roundTripOk:l.roundTripOk,tempoCompressaoMs:l.tempoCompressaoMs,tempoDescompressaoMs:l.tempoDescompressaoMs,stats:h,gzip:f}},u);return}Q({id:t.id,tipo:`progresso`,fase:`comprimindo`});let r=await sn(e,{compararGzip:t.compararGzip}),a=[],o=Z(r.bytes),s;if(a.push(o),r.gzip){if(r.gzip.suportado&&r.gzip.bytes){Q({id:t.id,tipo:`progresso`,fase:`gzip`});let e=Z(r.gzip.bytes);a.push(e),s={suportado:!0,buffer:e,tamanhoComprimido:r.gzip.tamanhoComprimido,taxa:r.gzip.taxa,economiaPercentual:r.gzip.economiaPercentual,tempoCompressaoMs:r.gzip.tempoCompressaoMs,tempoDescompressaoMs:r.gzip.tempoDescompressaoMs,sha256Restaurado:r.gzip.sha256Restaurado,roundTripOk:r.gzip.roundTripOk}}else s={suportado:!1,erro:r.gzip.erro}}Q({id:t.id,tipo:`progresso`,fase:`verificando`}),Q({id:t.id,tipo:`resultado-comprimir`,payload:{buffer:o,tamanhoOriginal:r.tamanhoOriginal,tamanhoComprimido:r.tamanhoComprimido,taxa:r.taxa,economiaPercentual:r.economiaPercentual,modo:r.modo,versao:r.versao,codec:`cld1`,checksumVerificado:r.checksumVerificado,sha256:r.sha256,sha256Restaurado:r.sha256Restaurado,roundTripOk:r.roundTripOk,tempoCompressaoMs:r.tempoCompressaoMs,tempoDescompressaoMs:r.tempoDescompressaoMs,stats:r.stats,gzip:s}},a);return}if(t.tipo===`descomprimir`){let e=new Uint8Array(t.buffer);if(et(e)){Q({id:t.id,tipo:`progresso`,fase:`carregando-wasm`});let n=await ar(t.wasmConfig);e.byteLength>=20&&(e[16]|e[17]<<8|e[18]<<16|e[19]<<24)>>>0==1&&typeof n.decompressWithDict==`function`&&await $(t.wasmConfig,!1),Q({id:t.id,tipo:`progresso`,fase:`descomprimindo`});let r=await dt(e,{motor:n}),i=nr(r.bytes),a=Z(r.bytes);Q({id:t.id,tipo:`resultado-descomprimir`,payload:{buffer:a,texto:r.texto,tamanhoComprimido:r.tamanhoComprimido,tamanhoOriginal:r.tamanhoOriginal,modo:i.mode,versao:3,codec:`zstd`,modoV3:r.modo,nivelZstd:r.nivelZstd,dictId:r.dictId,checksumVerificado:!0,sha256:r.sha256,tempoDescompressaoMs:r.tempoDescompressaoMs,dicionarioEntradas:0,refDicionario:0,refSequencia:0,literais:0}},[a]);return}Q({id:t.id,tipo:`progresso`,fase:`descomprimindo`});let n=await cn(e),r=Z(n.bytes);Q({id:t.id,tipo:`resultado-descomprimir`,payload:{buffer:r,texto:n.texto,tamanhoComprimido:n.tamanhoComprimido,tamanhoOriginal:n.tamanhoOriginal,modo:n.modo,versao:n.versao,codec:`cld1`,checksumVerificado:n.checksumVerificado,sha256:n.sha256,tempoDescompressaoMs:n.tempoDescompressaoMs,dicionarioEntradas:n.dicionarioEntradas,refDicionario:n.refDicionario,refSequencia:n.refSequencia,literais:n.literais}},[r]);return}if(t.tipo===`verificar`){let e=new Uint8Array(t.buffer);if(et(e)){Q({id:t.id,tipo:`progresso`,fase:`carregando-wasm`});let n=await ar(t.wasmConfig);e.byteLength>=20&&(e[16]|e[17]<<8|e[18]<<16|e[19]<<24)>>>0==1&&typeof n.decompressWithDict==`function`&&await $(t.wasmConfig,!1),Q({id:t.id,tipo:`progresso`,fase:`verificando`});let r=await en(e,{motor:n});Q({id:t.id,tipo:`resultado-verificar`,payload:{valido:r.valido,estruturaValida:r.estruturaValida,checksumVerificado:r.checksumVerificado,formato:r.formato,versao:r.versao===1||r.versao===2?r.versao:void 0,tamanhoComprimido:r.tamanhoComprimido,tamanhoOriginal:r.tamanhoOriginal,sha256:r.sha256,tempoVerificacaoMs:r.tempoVerificacaoMs,codigoErro:r.codigoErro,erro:r.erro}});return}Q({id:t.id,tipo:`progresso`,fase:`verificando`});let n=await ln(e);Q({id:t.id,tipo:`resultado-verificar`,payload:n})}}catch(e){Q({id:t.id,tipo:`erro`,codigo:e instanceof i?e.code:`WORKER_ERRO`,mensagem:e instanceof Error?e.message:`Erro inesperado durante o processamento no Web Worker.`})}}})();'}var v="Verifique se a política CSP permite `worker-src blob:` (o worker é carregado via Blob URL embutida no bundle).";function y(e){if(typeof Worker>`u`)throw new b(`WORKER_INDISPONIVEL`,`Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.`);let t=e??_();if(t.length===0)throw new b(`WORKER_ERRO`,`Código do Web Worker embutido ausente neste bundle. ${v}`);if(typeof Blob>`u`||typeof URL>`u`||typeof URL.createObjectURL!=`function`)throw new b(`WORKER_ERRO`,`Blob URL não está disponível neste ambiente para iniciar o Web Worker. ${v}`);let n=new Blob([t],{type:`text/javascript`}),r=URL.createObjectURL(n),i=!1,a=()=>{i||(i=!0,URL.revokeObjectURL(r))};try{let e=new Worker(r,{type:`module`}),t=e.terminate.bind(e);return e.terminate=()=>{a(),t()},e}catch(e){throw a(),new b(`WORKER_ERRO`,`Falha ao iniciar o Web Worker embutido. ${v}${e instanceof Error&&e.message?` Detalhe: ${e.message}`:``}`)}}function re(){return y()}var ie=(0,c.createContext)(void 0),b=class e extends Error{constructor(t,n){super(n),this.name=`WidgetWorkerError`,this.code=t,Object.setPrototypeOf(this,e.prototype)}};function x(e){let t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function ae(e){return e.byteLength>=4&&e[0]===67&&e[1]===76&&e[2]===68&&e[3]===49}var oe=class{constructor(e){this.worker=null,this.nextId=1,this.pending=new Map,this.workerFactory=e}ensureWorker(){if(this.worker)return this.worker;if(typeof Worker>`u`)throw new b(`WORKER_INDISPONIVEL`,`Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.`);let e=this.workerFactory?this.workerFactory():re();return e.onmessage=e=>{let t=e.data;if(!t||typeof t.id!=`number`)return;let n=this.pending.get(t.id);n&&(t.tipo===`progresso`?n.onProgress?.(t.fase):(this.pending.delete(t.id),t.tipo===`erro`?n.reject(new b(t.codigo,t.mensagem)):n.resolve(t)))},e.onerror=e=>{let t=e.message&&e.message.trim().length>0?e.message.trim():`Falha inesperada na execução do Web Worker.`,n=/worker-src\s+'self'\s+blob:/i.test(t)?t:`${t} Verifique se a política CSP do hospedeiro permite \`worker-src 'self' blob:\` (caso contrário, o navegador pode bloquear o Web Worker).`;this.resetWorker(new b(`WORKER_ERRO`,n))},e.onmessageerror=()=>{this.resetWorker(new b(`WORKER_ERRO`,`Não foi possível desserializar a resposta do Web Worker.`))},this.worker=e,e}resetWorker(e){let t=this.worker;this.worker=null,t&&t.terminate();let n=Array.from(this.pending.values());this.pending.clear();for(let t of n)t.reject(e)}send(e,t,n){let r=this.ensureWorker();return new Promise((i,a)=>{this.pending.set(e.id,{resolve:i,reject:a,onProgress:n});try{r.postMessage(e,t)}catch(t){this.pending.delete(e.id),a(new b(`WORKER_ERRO`,t instanceof Error?t.message:`Falha ao enviar dados para o Web Worker.`))}})}async comprimir(e,t,n,r){let i=this.nextId++,a=x(e),o=r?.motor||r?.dictMode||r?.wasmConfig?{id:i,tipo:`comprimir`,buffer:a,compararGzip:t,...r.motor?{motor:r.motor}:{},...r.dictMode?{dictMode:r.dictMode}:{},...r.wasmConfig?{wasmConfig:r.wasmConfig}:{}}:{id:i,tipo:`comprimir`,buffer:a,compararGzip:t},s=await this.send(o,[a],n);if(s.tipo!==`resultado-comprimir`)throw new b(`WORKER_ERRO`,`Resposta inesperada do Web Worker para compressão.`);return s.payload}async descomprimir(e,t,n){let r=this.nextId++,i=x(e),a=n?{id:r,tipo:`descomprimir`,buffer:i,wasmConfig:n}:{id:r,tipo:`descomprimir`,buffer:i},o=await this.send(a,[i],t);if(o.tipo!==`resultado-descomprimir`)throw new b(`WORKER_ERRO`,`Resposta inesperada do Web Worker para descompressão.`);return o.payload}async verificar(e,t,n){let r=this.nextId++,i=x(e),a=n?{id:r,tipo:`verificar`,buffer:i,wasmConfig:n}:{id:r,tipo:`verificar`,buffer:i},o=await this.send(a,[i],t);if(o.tipo!==`resultado-verificar`)throw new b(`WORKER_ERRO`,`Resposta inesperada do Web Worker para verificação.`);return o.payload}cancelar(){(this.worker||this.pending.size!==0)&&this.resetWorker(new b(`OPERACAO_CANCELADA`,`Operação cancelada pelo usuário.`))}destruir(){this.cancelar()}},se=new TextEncoder,ce=new TextDecoder(`utf-8`,{fatal:!0});function S(e,t,n=0){return e.toLocaleString(t,{minimumFractionDigits:n,maximumFractionDigits:n})}function C(e,t){if(e<1024)return`${S(e,t)} B`;let n=e/1024;return n<1024?`${S(n,t,2)} KB`:`${S(n/1024,t,2)} MB`}function w(e,t){return e<.01?t===`en`?`< 0.01 ms`:`< 0,01 ms`:`${S(e,t,2)} ms`}function le(e,t,n){return e===0||t===0?`—`:`${S(e/t,n,2)}x`}function ue(e){let t=e.lastIndexOf(`.`);return t<=0?e:e.slice(0,t)}function de(e,t,n=!1){if(t===`raw`){let t=e.lastIndexOf(`.`);if(t>0){let n=e.slice(t).toLowerCase();if(n!==`.txt`&&n!==`.json`)return e.slice(t)}return`.bin`}if(n&&t===`json`)return`.json`;let r=e.lastIndexOf(`.`);return r>0?e.slice(r):t===`json`?`.json`:`.txt`}function et(e){return e===`json`?`application/json;charset=utf-8`:e===`raw`?`application/octet-stream`:`text/plain;charset=utf-8`}function T({tema:e=`auto`,idioma:i=`pt-BR`,limiteBytes:a=g,mostrarGzip:f=!0,modoPadrao:t=`v3-rapido`,dicionarioPadrao:n=`auto`,wasmUrl:o,wasmGlueUrl:s,dictUrl:l,onResultado:r,className:m}){let h=(0,c.useMemo)(()=>te(i),[i]),_=(0,c.useMemo)(()=>ne(a),[a]),v=(0,c.useId)(),y=(0,c.useId)(),re=(0,c.useId)(),[x,T]=(0,c.useState)(t),[E,tt]=(0,c.useState)(n),[D,O]=(0,c.useState)(``),[k,A]=(0,c.useState)(h.origemTextoColado),[j,M]=(0,c.useState)(null),[N,P]=(0,c.useState)(null),[nt,F]=(0,c.useState)(null),[rt,I]=(0,c.useState)(null),[L,R]=(0,c.useState)(`vazio`),[it,z]=(0,c.useState)(`iniciando`),[at,B]=(0,c.useState)(!1),[V,H]=(0,c.useState)(null),[ot,U]=(0,c.useState)(null),[W,G]=(0,c.useState)(null),[K,q]=(0,c.useState)(null),[st,ct]=(0,c.useState)(null),lt=(0,c.useMemo)(()=>({wasmUrl:o,wasmGlueUrl:s,dictUrl:l,hostOrigin:typeof window<`u`&&window.location&&window.location.origin!==`null`?window.location.origin:void 0}),[o,s,l]),ut=(0,c.useContext)(ie),J=(0,c.useRef)(null),dt=(0,c.useRef)(null),en=(0,c.useRef)(null),Y=(0,c.useRef)(null),tn=(0,c.useRef)(r);tn.current=r;let nn=()=>(J.current||=new oe(ut),J.current);(0,c.useEffect)(()=>()=>{Y.current&&clearTimeout(Y.current),J.current?.destruir(),J.current=null},[]);let[X,rn]=(0,c.useState)({bytes:0,exceeded:!1});(0,c.useEffect)(()=>{if(j)return;if(D.length<=4096){let e=d(D,_);rn({bytes:e.bytes,exceeded:e.exceeded});return}let e=setTimeout(()=>{let e=d(D,_);rn({bytes:e.bytes,exceeded:e.exceeded})},150);return()=>clearTimeout(e)},[D,j,_]);let Z=(0,c.useMemo)(()=>j?{bytes:j.byteLength,chars:D.length,exceedsLimit:j.byteLength>_}:{bytes:X.bytes,chars:D.length,exceedsLimit:X.exceeded},[D,j,_,X]),Q=e=>e instanceof b?e.code===`WORKER_INDISPONIVEL`?h.erroWorkerIndisponivel:e.code===`OPERACAO_CANCELADA`?h.erroCancelado:e.code===`LIMITE_EXCEDIDO`||e.code===`INPUT_LIMIT_EXCEEDED`?h.avisoLimiteUltrapassado(C(_,i)):e.message||h.erroGenerico:e instanceof Error&&e.message?e.message:h.erroGenerico,an=async(e,t,n)=>{if(e.byteLength>_)R(`erro`),I(`LIMITE_EXCEDIDO`),F(h.avisoLimiteUltrapassado(C(_,i)));else{R(`processando`),z(`iniciando`),F(null),I(null),q(null);try{let r=await nn().comprimir(e,f,e=>z(e),{motor:x,...x===`cld1-v2`?{}:{dictMode:E},wasmConfig:lt}),i=new Uint8Array(r.buffer),a=r.gzip?r.gzip.suportado&&r.gzip.buffer?{suportado:!0,bytes:new Uint8Array(r.gzip.buffer),tamanhoComprimido:r.gzip.tamanhoComprimido,taxa:r.gzip.taxa,economiaPercentual:r.gzip.economiaPercentual,tempoCompressaoMs:r.gzip.tempoCompressaoMs,tempoDescompressaoMs:r.gzip.tempoDescompressaoMs,sha256Restaurado:r.gzip.sha256Restaurado,roundTripOk:r.gzip.roundTripOk}:{suportado:!1,erro:r.gzip.erro}:void 0,o={operacao:`comprimir`,nomeArquivo:t,bytes:i,tamanhoOriginal:r.tamanhoOriginal,tamanhoComprimido:r.tamanhoComprimido,taxa:r.taxa,economiaPercentual:r.economiaPercentual,modo:r.modo,versao:r.versao,codec:r.codec,modoV3:r.modoV3,nivelZstd:r.nivelZstd,dictId:r.dictId,checksumVerificado:r.checksumVerificado,sha256:r.sha256,sha256Restaurado:r.sha256Restaurado,roundTripOk:r.roundTripOk,tempoCompressaoMs:r.tempoCompressaoMs,tempoDescompressaoMs:r.tempoDescompressaoMs,stats:r.stats,gzip:a},s=n;if(s===null&&r.modo!==`raw`)try{s=ce.decode(e)}catch{s=null}U(e),G(s),H(o),R(`sucesso`),tn.current?.(o)}catch(e){R(`erro`),H(null),U(null),G(null),I(e instanceof b?e.code:null),F(Q(e))}}},on=async(e,t)=>{R(`processando`),z(`descomprimindo`),F(null),I(null),H(null),U(null),G(null);try{let n=await nn().descomprimir(e,e=>z(e),lt);q({nomeArquivo:t,bytes:new Uint8Array(n.buffer),texto:n.texto,tamanhoComprimido:n.tamanhoComprimido,tamanhoOriginal:n.tamanhoOriginal,modo:n.modo,versao:n.versao,codec:n.codec,modoV3:n.modoV3,nivelZstd:n.nivelZstd,dictId:n.dictId,checksumVerificado:n.checksumVerificado,sha256:n.sha256,tempoDescompressaoMs:n.tempoDescompressaoMs,dicionarioEntradas:n.dicionarioEntradas,refDicionario:n.refDicionario,refSequencia:n.refSequencia,literais:n.literais}),R(`sucesso`)}catch(e){q(null),R(`erro`),I(e instanceof b?e.code:null),F(Q(e))}},sn=async()=>{if(!j&&D.length===0){R(`erro`),F(h.erroEntradaVazia);return}if(j){await an(j,k||h.origemTextoColado,N?null:D);return}if(d(D,_).exceeded){R(`erro`),F(h.avisoLimiteUltrapassado(C(_,i)));return}let e=se.encode(D);await an(e,k||h.origemTextoColado,D)},cn=async e=>{if(F(null),P(null),q(null),e.size>_)R(`erro`),F(h.avisoLimiteUltrapassado(C(_,i)));else try{let t=new Uint8Array(await e.arrayBuffer());if(ae(t)){await on(t,e.name);return}let n=``,r=!1;try{n=ce.decode(t)}catch{r=!0,P(h.avisoBinario)}A(e.name),O(n),M(t),await an(t,e.name,r?null:n)}catch(e){R(`erro`),F(Q(e))}},ln=async e=>{if(F(null),P(null),e.size>_)R(`erro`),F(h.avisoLimiteUltrapassado(C(_,i)));else try{let t=new Uint8Array(await e.arrayBuffer());await on(t,e.name)}catch(e){R(`erro`),F(e instanceof Error?e.message:h.erroArquivoInvalido)}},un=()=>{J.current?.cancelar()},dn=()=>{L===`processando`&&J.current?.cancelar(),O(``),A(h.origemTextoColado),M(null),P(null),F(null),I(null),H(null),U(null),G(null),q(null),R(`vazio`)},er=()=>{T(`cld1-v2`),F(null),I(null),R(V||K?`sucesso`:`vazio`)},tr=e=>{O(e),M(null),P(null),L===`erro`&&(F(null),I(null),R(V||K?`sucesso`:`vazio`)),k!==h.origemTextoColado&&A(h.origemTextoColado)},nr=e=>{e.preventDefault(),B(!1);let t=e.dataTransfer.files?.[0];t&&cn(t)},rr=async(e,t)=>{try{await navigator.clipboard.writeText(t),ct(e),Y.current&&clearTimeout(Y.current),Y.current=setTimeout(()=>ct(null),1500)}catch{}},ir=V!==null&&V.tamanhoOriginal>0&&V.tamanhoComprimido>V.tamanhoOriginal,ar=V?Math.max(V.tamanhoOriginal,V.tamanhoComprimido,V.gzip?.tamanhoComprimido??0,1):1,or=V?ue(V.nomeArquivo||`dados`):`dados`,sr=V?de(V.nomeArquivo||`dados`,V.modo,j===null):`.txt`,cr=V?Math.max(V.stats.compressedBytes,1):1,$=e=>e.versao===3?e.modoV3===`forte`?h.formatoBadgeV3Forte:h.formatoBadgeV3Rapido:e.versao===1||e.checksumVerificado===!1?h.formatoBadgeCld1V1:h.formatoBadgeCld1V2,lr=e=>{if(e.versao===3){let t=e.modoV3===`forte`?`forte`:`rapido`,n=e.nivelZstd??(t===`forte`?19:3);return h.notaChecksumV3(t,n,e.dictId)}return e.checksumVerificado===!1||e.versao===1?h.notaChecksumV1:h.notaChecksumV2},ur=rt===`WASM_CSP_BLOCKED`||rt===`WASM_UNAVAILABLE`,dr=m?`clw-root ${m}`:`clw-root`;return(0,u.jsxs)(`div`,{className:dr,"data-clw-theme":e,lang:i,role:`region`,"aria-label":h.titulo,children:[(0,u.jsx)(`div`,{className:`clw-header`,children:(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`h2`,{className:`clw-title`,children:h.titulo}),(0,u.jsx)(`p`,{className:`clw-subtitle`,children:h.subtitulo})]})}),(0,u.jsxs)(`div`,{className:`clw-meta-row`,children:[(0,u.jsxs)(`div`,{className:`clw-meta-inline`,children:[(0,u.jsx)(`span`,{className:`clw-meta-name`,children:k}),(0,u.jsx)(`span`,{"aria-hidden":`true`,children:`·`}),(0,u.jsx)(`span`,{className:`clw-mono ${Z.exceedsLimit?`clw-meta-over`:``}`,children:Z.exceedsLimit?`> ${C(_,i)}`:`${S(Z.bytes,i)} ${h.bytesUnidade}`}),(0,u.jsx)(`span`,{"aria-hidden":`true`,children:`·`}),(0,u.jsxs)(`span`,{className:`clw-mono`,children:[S(Z.chars,i),` `,h.caracteresLabel]}),(0,u.jsx)(`span`,{"aria-hidden":`true`,children:`·`}),(0,u.jsxs)(`span`,{children:[h.limiteLabel,`: `,C(_,i)]}),(0,u.jsx)(`span`,{"aria-hidden":`true`,children:`·`}),(0,u.jsx)(`span`,{children:j?h.origemArquivoLocal:`UTF-8`})]}),(0,u.jsxs)(`div`,{className:`clw-toolbar`,children:[(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-sm`,onClick:()=>dt.current?.click(),disabled:L===`processando`,children:h.btnEnviarArquivo}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-ghost clw-btn-sm`,onClick:dn,disabled:L===`vazio`&&!j&&D.length===0&&!V&&!K,children:h.btnLimpar})]})]}),(0,u.jsx)(`input`,{ref:dt,type:`file`,accept:`.json,.txt,.log,.csv,.ndjson,.xml,.md,.cljson,application/json,text/plain`,className:`clw-hidden-input`,"aria-label":h.btnEnviarArquivo,onChange:e=>{let t=e.target.files?.[0];t&&cn(t),e.target.value=``}}),(0,u.jsx)(`input`,{ref:en,type:`file`,accept:`.cljson`,className:`clw-hidden-input`,"aria-label":h.btnAbrirCljson,onChange:e=>{let t=e.target.files?.[0];t&&ln(t),e.target.value=``}}),(0,u.jsxs)(`div`,{className:`clw-dropzone ${at?`clw-dropzone-active`:``}`,onDragOver:e=>{e.preventDefault(),B(!0)},onDragLeave:()=>B(!1),onDrop:nr,children:[(0,u.jsx)(`label`,{htmlFor:v,className:`clw-sr-only`,children:h.inputLabel}),(0,u.jsx)(`textarea`,{id:v,className:`clw-textarea`,value:D,onChange:e=>tr(e.target.value),spellCheck:!1,placeholder:h.inputPlaceholder,disabled:L===`processando`}),at&&(0,u.jsx)(`div`,{className:`clw-drop-overlay`,children:h.dropHint})]}),(0,u.jsxs)(`div`,{className:`clw-mode-row`,children:[(0,u.jsxs)(`div`,{className:`clw-mode-bar`,children:[(0,u.jsx)(`span`,{className:`clw-mode-label`,children:h.motorLabel}),(0,u.jsx)(`div`,{className:`clw-mode-group`,role:`radiogroup`,"aria-label":h.motorLabel,children:[`v3-rapido`,`v3-forte`,`cld1-v2`].map(e=>{let t=x===e;return(0,u.jsx)(`button`,{type:`button`,role:`radio`,"aria-checked":t,className:`clw-mode-btn ${t?`clw-mode-btn-active`:``}`,onClick:()=>{T(e),ur&&e===`cld1-v2`&&(F(null),I(null),R(V||K?`sucesso`:`vazio`))},disabled:L===`processando`,children:h.motorOpcoes[e]},e)})})]}),(0,u.jsx)(`p`,{className:`clw-mode-hint`,children:h.motorHints[x]}),x!==`cld1-v2`&&(0,u.jsxs)(`div`,{className:`clw-dict-row`,children:[(0,u.jsx)(`label`,{htmlFor:y,className:`clw-dict-label`,children:h.dictLabel}),(0,u.jsxs)(`select`,{id:y,className:`clw-dict-select`,value:E,onChange:e=>tt(e.target.value),disabled:L===`processando`,children:[(0,u.jsx)(`option`,{value:`auto`,children:h.dictOpcoes.auto}),(0,u.jsx)(`option`,{value:`ligado`,children:h.dictOpcoes.ligado}),(0,u.jsx)(`option`,{value:`desligado`,children:h.dictOpcoes.desligado})]}),(0,u.jsx)(`span`,{className:`clw-mode-hint`,children:h.dictHints[E]})]})]}),(0,u.jsxs)(`div`,{className:`clw-actions`,children:[(0,u.jsx)(`button`,{type:`button`,className:`clw-btn-link`,onClick:()=>en.current?.click(),disabled:L===`processando`,children:h.btnAbrirCljson}),(0,u.jsxs)(`div`,{className:`clw-toolbar`,children:[L===`processando`&&(0,u.jsx)(`button`,{type:`button`,className:`clw-btn`,onClick:un,children:h.btnCancelar}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-primary`,onClick:()=>void sn(),disabled:L===`processando`||!j&&D.length===0,children:h.btnComprimir})]})]}),N&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-warn`,role:`status`,"aria-live":`polite`,children:(0,u.jsx)(`span`,{children:N})}),(0,u.jsxs)(`div`,{id:re,"aria-live":L===`erro`?`assertive`:`polite`,children:[L===`processando`&&(0,u.jsxs)(`div`,{className:`clw-processing`,role:`status`,children:[(0,u.jsx)(`div`,{className:`clw-processing-top`,children:(0,u.jsx)(`span`,{children:h.estadoProcessando[it]})}),(0,u.jsx)(`div`,{className:`clw-progress-track`,"aria-hidden":`true`,children:(0,u.jsx)(`div`,{className:`clw-progress-bar`})})]}),L===`erro`&&nt&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-error`,role:`alert`,children:(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`p`,{className:`clw-banner-body`,children:nt}),ur&&(0,u.jsx)(`div`,{className:`clw-banner-actions`,children:(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-sm`,onClick:er,children:h.btnUsarCld1V2})})]})})]}),K&&(0,u.jsxs)(`div`,{className:`clw-decomp`,role:`region`,"aria-label":h.decompTitulo(K.nomeArquivo),children:[(0,u.jsxs)(`div`,{className:`clw-decomp-head`,children:[(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`h3`,{className:`clw-section-title`,children:h.decompTitulo(K.nomeArquivo)}),(0,u.jsx)(`p`,{className:`clw-note clw-num`,children:h.decompResumo(C(K.tamanhoComprimido,i),C(K.tamanhoOriginal,i),w(K.tempoDescompressaoMs,i),K.dicionarioEntradas)})]}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-ghost clw-btn-sm`,onClick:()=>{q(null),V||R(`vazio`)},"aria-label":h.decompFechar,children:`×`})]}),(0,u.jsxs)(`div`,{className:`clw-hash-row`,children:[(0,u.jsx)(`span`,{className:`clw-hash-label`,children:h.decompShaLabel}),(0,u.jsx)(`code`,{className:`clw-hash-value`,children:K.sha256})]}),(0,u.jsxs)(`p`,{className:`clw-note`,children:[(0,u.jsx)(`strong`,{children:$(K)}),` · `,lr(K)]}),K.modo===`raw`&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-warn`,role:`status`,children:(0,u.jsx)(`span`,{children:h.decompBinarioNota})}),(0,u.jsx)(`div`,{className:`clw-downloads`,children:(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-primary clw-btn-sm`,onClick:()=>{let e=K.nomeArquivo.replace(/\.cljson$/i,``),t=de(K.nomeArquivo,K.modo);p(K.bytes,`${e}-restaurado${t}`,et(K.modo))},children:h.btnBaixarRestaurado})}),K.texto===null?(0,u.jsx)(`p`,{className:`clw-note`,children:h.inspectorPreviaBinaria}):(0,u.jsxs)(`pre`,{className:`clw-preview`,children:[K.texto.slice(0,2e3),K.texto.length>2e3?`
${h.inspectorPreviaTruncada}`:``]})]}),L===`vazio`&&!V&&!K&&(0,u.jsxs)(`div`,{className:`clw-empty`,children:[(0,u.jsx)(`h3`,{className:`clw-empty-title`,children:h.estadoVazioTitulo}),(0,u.jsx)(`p`,{className:`clw-empty-text`,children:h.estadoVazioTexto})]}),V&&(0,u.jsxs)(`div`,{className:`clw-result`,"aria-live":`polite`,children:[(0,u.jsx)(`div`,{className:`clw-banner ${V.roundTripOk?`clw-banner-ok`:`clw-banner-error`}`,role:V.roundTripOk?`status`:`alert`,children:(0,u.jsxs)(`div`,{style:{width:`100%`},children:[(0,u.jsx)(`p`,{className:`clw-banner-title`,children:V.roundTripOk?h.seloIdentico:h.seloDivergente}),(0,u.jsx)(`p`,{className:`clw-banner-body`,children:V.roundTripOk?h.seloIdenticoDesc(V.tamanhoOriginal):h.seloDivergenteDesc}),(0,u.jsxs)(`div`,{className:`clw-hashes`,children:[(0,u.jsxs)(`div`,{className:`clw-hash-row`,children:[(0,u.jsx)(`span`,{className:`clw-hash-label`,children:h.hashOriginal}),(0,u.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,gap:8,minWidth:0},children:[(0,u.jsx)(`code`,{className:`clw-hash-value`,children:V.sha256}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-ghost clw-btn-sm`,onClick:()=>void rr(`orig`,V.sha256),"aria-label":`${h.btnCopiarHash} ${h.hashOriginal}`,children:st===`orig`?h.hashCopiado:h.btnCopiarHash})]})]}),(0,u.jsxs)(`div`,{className:`clw-hash-row`,children:[(0,u.jsx)(`span`,{className:`clw-hash-label`,children:h.hashRestaurado}),(0,u.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,gap:8,minWidth:0},children:[(0,u.jsx)(`code`,{className:`clw-hash-value`,children:V.sha256Restaurado}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-ghost clw-btn-sm`,onClick:()=>void rr(`rest`,V.sha256Restaurado),"aria-label":`${h.btnCopiarHash} ${h.hashRestaurado}`,children:st===`rest`?h.hashCopiado:h.btnCopiarHash})]})]})]})]})}),ir&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-warn`,role:`status`,children:(0,u.jsx)(`span`,{children:h.avisoCresceu})}),V.modo===`raw`&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-warn`,role:`status`,children:(0,u.jsx)(`span`,{children:h.avisoModoRaw})}),(0,u.jsxs)(`div`,{className:`clw-metrics-grid`,children:[(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsx)(`p`,{className:`clw-metric-label`,children:h.labelOriginal}),(0,u.jsx)(`p`,{className:`clw-metric-value`,children:C(V.tamanhoOriginal,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[S(V.tamanhoOriginal,i),` `,h.bytesUnidade,` ·`,` `,h.modos[V.modo]]})]}),(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsx)(`p`,{className:`clw-metric-label`,children:h.labelCld1}),(0,u.jsx)(`p`,{className:`clw-metric-value ${ir?`clw-metric-warn`:`clw-metric-accent`}`,children:C(V.tamanhoComprimido,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[S(V.tamanhoComprimido,i),` `,h.bytesUnidade,(0,u.jsx)(`span`,{className:`clw-format-tag`,children:$(V)})]})]}),(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsxs)(`p`,{className:`clw-metric-label`,children:[h.labelTaxa,` · `,h.labelEconomia]}),(0,u.jsx)(`p`,{className:`clw-metric-value ${ir?`clw-metric-warn`:``}`,children:le(V.tamanhoOriginal,V.tamanhoComprimido,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[S(Math.abs(V.economiaPercentual),i,1),`%`,` `,V.economiaPercentual>=0?h.menor:h.maior]})]}),f&&(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsx)(`p`,{className:`clw-metric-label`,children:h.labelGzip}),V.gzip?.suportado&&V.gzip.tamanhoComprimido!==void 0?(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(`p`,{className:`clw-metric-value`,children:C(V.gzip.tamanhoComprimido,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[le(V.tamanhoOriginal,V.gzip.tamanhoComprimido,i),` `,`· `,S(Math.abs(V.gzip.economiaPercentual??0),i,1),`%`,` `,(V.gzip.economiaPercentual??0)>=0?h.menor:h.maior]})]}):(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(`p`,{className:`clw-metric-value`,style:{fontSize:14},children:`—`}),(0,u.jsx)(`p`,{className:`clw-metric-sub`,children:V.gzip?.erro??h.gzipIndisponivel})]})]}),(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsx)(`p`,{className:`clw-metric-label`,children:h.labelTempo}),(0,u.jsx)(`p`,{className:`clw-metric-value`,children:w(V.tempoCompressaoMs+V.tempoDescompressaoMs,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[h.labelTempoComprimir,` `,w(V.tempoCompressaoMs,i),` ·`,` `,h.labelTempoAbrir,` `,w(V.tempoDescompressaoMs,i)]})]})]}),(0,u.jsxs)(`div`,{className:`clw-bars-box`,children:[(0,u.jsx)(`h3`,{className:`clw-section-title`,children:h.comparacaoTitulo}),(0,u.jsxs)(`div`,{className:`clw-bar-row`,children:[(0,u.jsxs)(`div`,{className:`clw-bar-header`,children:[(0,u.jsx)(`span`,{children:h.labelOriginal}),(0,u.jsxs)(`span`,{className:`clw-mono`,children:[S(V.tamanhoOriginal,i),` B`]})]}),(0,u.jsx)(`div`,{className:`clw-bar-track`,children:(0,u.jsx)(`div`,{className:`clw-bar-fill-orig`,style:{width:`${Math.max(V.tamanhoOriginal/ar*100,V.tamanhoOriginal>0?.8:0)}%`}})})]}),(0,u.jsxs)(`div`,{className:`clw-bar-row`,children:[(0,u.jsxs)(`div`,{className:`clw-bar-header`,children:[(0,u.jsx)(`span`,{children:h.labelCld1}),(0,u.jsxs)(`span`,{className:`clw-mono`,children:[S(V.tamanhoComprimido,i),` B`]})]}),(0,u.jsx)(`div`,{className:`clw-bar-track`,children:(0,u.jsx)(`div`,{className:`clw-bar-fill-cld1`,style:{width:`${Math.max(V.tamanhoComprimido/ar*100,V.tamanhoComprimido>0?.8:0)}%`}})})]}),f&&V.gzip?.suportado&&V.gzip.tamanhoComprimido!==void 0&&(0,u.jsxs)(`div`,{className:`clw-bar-row`,children:[(0,u.jsxs)(`div`,{className:`clw-bar-header`,children:[(0,u.jsx)(`span`,{children:h.labelGzip}),(0,u.jsxs)(`span`,{className:`clw-mono`,children:[S(V.gzip.tamanhoComprimido,i),` B`]})]}),(0,u.jsx)(`div`,{className:`clw-bar-track`,children:(0,u.jsx)(`div`,{className:`clw-bar-fill-gzip`,style:{width:`${Math.max(V.gzip.tamanhoComprimido/ar*100,V.gzip.tamanhoComprimido>0?.8:0)}%`}})})]})]}),(0,u.jsxs)(`div`,{className:`clw-downloads`,children:[(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-primary clw-btn-sm`,onClick:()=>p(V.bytes,`${or}.cljson`,`application/octet-stream`),children:h.btnBaixarCljson}),ot&&(0,u.jsxs)(`button`,{type:`button`,className:`clw-btn clw-btn-sm`,onClick:()=>p(ot,`${or}-restaurado${sr}`,et(V.modo)),children:[h.btnBaixarRestaurado,` (`,sr,`)`]}),f&&V.gzip?.suportado&&V.gzip.bytes&&(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-sm`,onClick:()=>p(V.gzip.bytes,`${or}${sr}.gz`,`application/gzip`),children:h.btnBaixarGzip})]}),V.versao===3?(0,u.jsxs)(`details`,{className:`clw-inspector`,children:[(0,u.jsxs)(`summary`,{className:`clw-inspector-summary`,children:[(0,u.jsx)(`span`,{children:h.v3DetalhesTitulo}),(0,u.jsx)(`span`,{className:`clw-mono`,style:{fontWeight:500,fontSize:12},children:$(V)})]}),(0,u.jsxs)(`div`,{className:`clw-inspector-body`,children:[(0,u.jsxs)(`div`,{className:`clw-inspector-stats`,children:[(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.inspectorCabecalho}),(0,u.jsxs)(`span`,{className:`clw-stat-value`,children:[S(V.stats.headerBytes,i),` B`]})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.v3PayloadZstd}),(0,u.jsxs)(`span`,{className:`clw-stat-value`,children:[S(V.stats.streamBytes,i),` B`]})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.v3RodapeSha256}),(0,u.jsx)(`span`,{className:`clw-stat-value`,children:`32 B`})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.v3DictIdLabel}),(0,u.jsx)(`span`,{className:`clw-stat-value`,children:V.dictId&&V.dictId>0?String(V.dictId):h.v3DictSemUso})]})]}),(0,u.jsx)(`p`,{className:`clw-note`,children:h.v3SemDicionarioNota})]})]}):(0,u.jsxs)(`details`,{className:`clw-inspector`,children:[(0,u.jsxs)(`summary`,{className:`clw-inspector-summary`,children:[(0,u.jsx)(`span`,{children:h.inspectorTitulo}),(0,u.jsxs)(`span`,{className:`clw-mono`,style:{fontWeight:500,fontSize:12},children:[V.stats.dictionaryCount,` · `,C(V.stats.dictionaryBytes,i)]})]}),(0,u.jsxs)(`div`,{className:`clw-inspector-body`,children:[(0,u.jsxs)(`div`,{className:`clw-bar-track`,"aria-hidden":`true`,children:[(0,u.jsx)(`div`,{className:`clw-bar-fill-hdr`,style:{width:`${V.stats.headerBytes/cr*100}%`}}),(0,u.jsx)(`div`,{className:`clw-bar-fill-dict`,style:{width:`${V.stats.dictionaryBytes/cr*100}%`}}),(0,u.jsx)(`div`,{className:`clw-bar-fill-stream`,style:{width:`${V.stats.streamBytes/cr*100}%`}})]}),(0,u.jsxs)(`div`,{className:`clw-inspector-stats`,children:[(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.inspectorCabecalho}),(0,u.jsxs)(`span`,{className:`clw-stat-value`,children:[S(V.stats.headerBytes,i),` B`]})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.inspectorDicionario}),(0,u.jsxs)(`span`,{className:`clw-stat-value`,children:[S(V.stats.dictionaryBytes,i),` B`]})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.inspectorFluxo}),(0,u.jsxs)(`span`,{className:`clw-stat-value`,children:[S(V.stats.streamBytes,i),` B`]})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.inspectorRefDict}),(0,u.jsx)(`span`,{className:`clw-stat-value`,children:S(V.stats.dictRefCount,i)})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.inspectorRefSeq}),(0,u.jsx)(`span`,{className:`clw-stat-value`,children:S(V.stats.seqRefCount,i)})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:h.inspectorLiterais}),(0,u.jsx)(`span`,{className:`clw-stat-value`,children:S(V.stats.literalCount,i)})]})]}),V.stats.topEntries.length>0?(0,u.jsx)(`div`,{className:`clw-table-wrap`,children:(0,u.jsxs)(`table`,{className:`clw-table`,children:[(0,u.jsx)(`thead`,{children:(0,u.jsxs)(`tr`,{children:[(0,u.jsx)(`th`,{children:h.inspectorTabelaIndice}),(0,u.jsx)(`th`,{children:h.inspectorTabelaToken}),(0,u.jsx)(`th`,{className:`clw-table-num`,children:h.inspectorTabelaOcorrencias}),(0,u.jsx)(`th`,{className:`clw-table-num`,children:h.inspectorTabelaEconomia})]})}),(0,u.jsx)(`tbody`,{children:V.stats.topEntries.slice(0,15).map(e=>(0,u.jsxs)(`tr`,{children:[(0,u.jsxs)(`td`,{className:`clw-mono`,children:[`#`,e.id]}),(0,u.jsx)(`td`,{children:(0,u.jsx)(`code`,{className:`clw-token-code`,children:ee(e.token)})}),(0,u.jsx)(`td`,{className:`clw-table-num`,children:S(e.count,i)}),(0,u.jsxs)(`td`,{className:`clw-table-num`,children:[S(e.savedBytes,i),` B`]})]},e.id))})]})}):(0,u.jsx)(`p`,{className:`clw-note`,children:h.inspectorSemEntradas}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`p`,{className:`clw-section-title`,style:{marginBottom:6},children:h.inspectorPrevia}),W===null?(0,u.jsx)(`p`,{className:`clw-note`,children:h.inspectorPreviaBinaria}):(0,u.jsxs)(`pre`,{className:`clw-preview`,children:[W.slice(0,2e3),W.length>2e3?`
${h.inspectorPreviaTruncada}`:``]})]})]})]}),(0,u.jsx)(`p`,{className:`clw-note`,children:lr(V)})]}),(0,u.jsx)(`div`,{className:`clw-footer`,children:h.notaEscopoRodape})]})}var E=(()=>{if(typeof document>`u`)return null;let e=document.currentScript;if(e instanceof HTMLScriptElement&&e.src)try{return new URL(`./`,e.src).href}catch{}return null})();function tt(){if(!E)return{};try{return{wasmUrl:new URL(`wasm/motor_poc_bg.wasm`,E).href,wasmGlueUrl:new URL(`wasm/motor_poc.js`,E).href,dictUrl:new URL(`wasm/niche-v1.dict`,E).href}}catch{return{}}}function D(){return`:host { all: initial; display: block; }
/* Estilos isolados do <CompressorWidget /> — prefixo exclusivo .clw- */

.clw-root {
  --clw-bg: #f7f8fa;
  --clw-surface: #ffffff;
  --clw-surface-alt: #f9fafb;
  --clw-border: #e4e7ec;
  --clw-border-strong: #d0d5dd;
  --clw-text: #101828;
  --clw-text-secondary: #344054;
  --clw-muted: #667085;
  --clw-primary: #1d4ed8;
  --clw-primary-hover: #1e40af;
  --clw-primary-contrast: #ffffff;
  --clw-primary-soft: #eff6ff;
  --clw-bar-track: #f2f4f7;
  --clw-bar-orig: #cbd5e1;
  --clw-bar-cld1: #1d4ed8;
  --clw-bar-gzip: #475467;
  --clw-bar-hdr: #94a3b8;
  --clw-bar-dict: #3b82f6;
  --clw-bar-stream: #1e3a8a;
  --clw-ok-bg: #f0fdf4;
  --clw-ok-border: #bbf7d0;
  --clw-ok-text: #14532d;
  --clw-ok-sub: #166534;
  --clw-ok-accent: #15803d;
  --clw-err-bg: #fef2f2;
  --clw-err-border: #fecaca;
  --clw-err-text: #7f1d1d;
  --clw-err-sub: #991b1b;
  --clw-err-accent: #b91c1c;
  --clw-warn-bg: #fffbeb;
  --clw-warn-border: #fde68a;
  --clw-warn-text: #92400e;
  --clw-warn-accent: #b45309;
  --clw-radius: 10px;
  --clw-radius-sm: 6px;
  --clw-font-sans: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --clw-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  box-sizing: border-box;
  font-family: var(--clw-font-sans);
  font-size: 14px;
  line-height: 1.5;
  color: var(--clw-text);
  background: var(--clw-surface);
  border: 1px solid var(--clw-border);
  border-radius: var(--clw-radius);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 100%;
  text-align: left;
  -webkit-font-smoothing: antialiased;
}

.clw-root[data-clw-theme="escuro"] {
  --clw-bg: #0b1120;
  --clw-surface: #0f172a;
  --clw-surface-alt: #162033;
  --clw-border: #263248;
  --clw-border-strong: #3a4a66;
  --clw-text: #f1f5f9;
  --clw-text-secondary: #cbd5e1;
  --clw-muted: #94a3b8;
  --clw-primary: #2563eb;
  --clw-primary-hover: #3b82f6;
  --clw-primary-contrast: #ffffff;
  --clw-primary-soft: rgba(59, 130, 246, 0.14);
  --clw-bar-track: #1e293b;
  --clw-bar-orig: #64748b;
  --clw-bar-cld1: #3b82f6;
  --clw-bar-gzip: #94a3b8;
  --clw-bar-hdr: #64748b;
  --clw-bar-dict: #60a5fa;
  --clw-bar-stream: #2563eb;
  --clw-ok-bg: rgba(21, 128, 61, 0.16);
  --clw-ok-border: rgba(74, 222, 128, 0.35);
  --clw-ok-text: #bbf7d0;
  --clw-ok-sub: #86efac;
  --clw-ok-accent: #4ade80;
  --clw-err-bg: rgba(185, 28, 28, 0.18);
  --clw-err-border: rgba(248, 113, 113, 0.4);
  --clw-err-text: #fecaca;
  --clw-err-sub: #fca5a5;
  --clw-err-accent: #f87171;
  --clw-warn-bg: rgba(180, 83, 9, 0.18);
  --clw-warn-border: rgba(251, 191, 36, 0.38);
  --clw-warn-text: #fde68a;
  --clw-warn-accent: #fbbf24;
}

@media (prefers-color-scheme: dark) {
  .clw-root[data-clw-theme="auto"] {
    --clw-bg: #0b1120;
    --clw-surface: #0f172a;
    --clw-surface-alt: #162033;
    --clw-border: #263248;
    --clw-border-strong: #3a4a66;
    --clw-text: #f1f5f9;
    --clw-text-secondary: #cbd5e1;
    --clw-muted: #94a3b8;
    --clw-primary: #2563eb;
    --clw-primary-hover: #3b82f6;
    --clw-primary-contrast: #ffffff;
    --clw-primary-soft: rgba(59, 130, 246, 0.14);
    --clw-bar-track: #1e293b;
    --clw-bar-orig: #64748b;
    --clw-bar-cld1: #3b82f6;
    --clw-bar-gzip: #94a3b8;
    --clw-bar-hdr: #64748b;
    --clw-bar-dict: #60a5fa;
    --clw-bar-stream: #2563eb;
    --clw-ok-bg: rgba(21, 128, 61, 0.16);
    --clw-ok-border: rgba(74, 222, 128, 0.35);
    --clw-ok-text: #bbf7d0;
    --clw-ok-sub: #86efac;
    --clw-ok-accent: #4ade80;
    --clw-err-bg: rgba(185, 28, 28, 0.18);
    --clw-err-border: rgba(248, 113, 113, 0.4);
    --clw-err-text: #fecaca;
    --clw-err-sub: #fca5a5;
    --clw-err-accent: #f87171;
    --clw-warn-bg: rgba(180, 83, 9, 0.18);
    --clw-warn-border: rgba(251, 191, 36, 0.38);
    --clw-warn-text: #fde68a;
    --clw-warn-accent: #fbbf24;
  }
}

.clw-root *,
.clw-root *::before,
.clw-root *::after {
  box-sizing: border-box;
}

.clw-header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--clw-border);
}

.clw-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: -0.015em;
  color: var(--clw-text);
}

.clw-subtitle {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--clw-muted);
}

.clw-meta-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.clw-meta-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--clw-muted);
}

.clw-meta-name {
  font-weight: 600;
  color: var(--clw-text);
  word-break: break-all;
}

.clw-meta-over {
  color: var(--clw-err-accent);
  font-weight: 600;
}

.clw-mono {
  font-family: var(--clw-font-mono);
  font-variant-numeric: tabular-nums;
}

.clw-num {
  font-variant-numeric: tabular-nums;
}

.clw-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.clw-hidden-input {
  display: none;
}

.clw-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.clw-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 36px;
  padding: 7px 14px;
  font-family: var(--clw-font-sans);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  border-radius: var(--clw-radius-sm);
  border: 1px solid var(--clw-border-strong);
  background: var(--clw-surface);
  color: var(--clw-text-secondary);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;
}

.clw-btn:hover:not(:disabled) {
  background: var(--clw-surface-alt);
  color: var(--clw-text);
}

.clw-btn:focus-visible {
  outline: 2px solid var(--clw-primary);
  outline-offset: 2px;
}

.clw-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.clw-btn-primary {
  min-height: 40px;
  padding: 9px 18px;
  border-color: var(--clw-primary);
  background: var(--clw-primary);
  color: var(--clw-primary-contrast);
  font-weight: 600;
}

.clw-btn-primary:hover:not(:disabled) {
  background: var(--clw-primary-hover);
  border-color: var(--clw-primary-hover);
  color: var(--clw-primary-contrast);
}

.clw-btn-ghost {
  border-color: transparent;
  background: transparent;
  color: var(--clw-muted);
  padding: 6px 10px;
}

.clw-btn-ghost:hover:not(:disabled) {
  background: var(--clw-surface-alt);
  color: var(--clw-text);
}

.clw-btn-sm {
  min-height: 30px;
  padding: 4px 10px;
  font-size: 12px;
}

.clw-btn-link {
  background: transparent;
  border: none;
  padding: 4px 0;
  min-height: 32px;
  font-family: var(--clw-font-sans);
  font-size: 12px;
  font-weight: 500;
  color: var(--clw-text-secondary);
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.clw-btn-link:hover:not(:disabled) {
  color: var(--clw-text);
}

.clw-btn-link:focus-visible {
  outline: 2px solid var(--clw-primary);
  outline-offset: 2px;
  border-radius: 3px;
}

.clw-dropzone {
  position: relative;
  border: 1px solid var(--clw-border-strong);
  border-radius: var(--clw-radius-sm);
  background: var(--clw-surface);
  transition: border-color 120ms ease, background-color 120ms ease;
}

.clw-dropzone:focus-within {
  border-color: var(--clw-primary);
}

.clw-dropzone-active {
  border-color: var(--clw-primary);
  background: var(--clw-primary-soft);
}

.clw-textarea {
  display: block;
  width: 100%;
  min-height: 190px;
  max-height: 460px;
  resize: vertical;
  margin: 0;
  padding: 14px;
  border: none;
  border-radius: var(--clw-radius-sm);
  background: transparent;
  color: var(--clw-text);
  font-family: var(--clw-font-mono);
  font-size: 12px;
  line-height: 1.55;
  outline: none;
}

.clw-textarea::placeholder {
  color: var(--clw-muted);
}

.clw-drop-overlay {
  pointer-events: none;
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--clw-primary-soft);
  color: var(--clw-primary);
  font-size: 13px;
  font-weight: 600;
  border-radius: var(--clw-radius-sm);
}

.clw-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.clw-banner {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--clw-radius-sm);
  border: 1px solid var(--clw-border);
  font-size: 13px;
  line-height: 1.45;
}

.clw-banner-error {
  background: var(--clw-err-bg);
  border-color: var(--clw-err-border);
  color: var(--clw-err-sub);
}

.clw-banner-warn {
  background: var(--clw-warn-bg);
  border-color: var(--clw-warn-border);
  color: var(--clw-warn-text);
}

.clw-banner-ok {
  background: var(--clw-ok-bg);
  border-color: var(--clw-ok-border);
  color: var(--clw-ok-sub);
}

.clw-banner-title {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
}

.clw-banner-ok .clw-banner-title {
  color: var(--clw-ok-text);
}

.clw-banner-error .clw-banner-title {
  color: var(--clw-err-text);
}

.clw-banner-body {
  margin: 2px 0 0;
  font-size: 12px;
}

.clw-processing {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-radius: var(--clw-radius-sm);
  border: 1px solid var(--clw-border);
  background: var(--clw-surface-alt);
}

.clw-processing-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  font-weight: 500;
  color: var(--clw-text);
}

.clw-progress-track {
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: var(--clw-bar-track);
  overflow: hidden;
}

.clw-progress-bar {
  height: 100%;
  width: 42%;
  background: var(--clw-primary);
  border-radius: 999px;
  animation: clw-indeterminate 1.2s ease-in-out infinite;
}

@keyframes clw-indeterminate {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(260%);
  }
}

.clw-empty {
  padding: 28px 18px;
  border: 1px dashed var(--clw-border-strong);
  border-radius: var(--clw-radius-sm);
  background: var(--clw-surface-alt);
  text-align: center;
}

.clw-empty-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--clw-text);
}

.clw-empty-text {
  margin: 6px auto 0;
  max-width: 560px;
  font-size: 12px;
  color: var(--clw-muted);
  line-height: 1.5;
}

.clw-result {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.clw-hashes {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
}

.clw-hash-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 12px;
  font-size: 12px;
}

.clw-hash-label {
  font-weight: 600;
  color: var(--clw-text-secondary);
}

.clw-hash-value {
  font-family: var(--clw-font-mono);
  font-size: 11px;
  word-break: break-all;
  color: var(--clw-text);
  font-variant-numeric: tabular-nums;
}

.clw-metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  border: 1px solid var(--clw-border);
  border-radius: var(--clw-radius-sm);
  overflow: hidden;
  background: var(--clw-surface);
}

.clw-metric-cell {
  padding: 14px;
  border-right: 1px solid var(--clw-border);
  border-bottom: 1px solid var(--clw-border);
  margin-right: -1px;
  margin-bottom: -1px;
}

.clw-metric-label {
  margin: 0;
  font-size: 12px;
  font-weight: 500;
  color: var(--clw-muted);
}

.clw-metric-value {
  margin: 6px 0 0;
  font-family: var(--clw-font-mono);
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--clw-text);
  font-variant-numeric: tabular-nums;
}

.clw-metric-accent {
  color: var(--clw-primary);
}

.clw-metric-warn {
  color: var(--clw-warn-accent);
}

.clw-metric-sub {
  margin: 4px 0 0;
  font-size: 11px;
  color: var(--clw-muted);
  font-variant-numeric: tabular-nums;
}

.clw-bars-box {
  padding: 14px;
  border: 1px solid var(--clw-border);
  border-radius: var(--clw-radius-sm);
  background: var(--clw-surface);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.clw-section-title {
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--clw-text);
}

.clw-bar-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.clw-bar-header {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 12px;
  color: var(--clw-text-secondary);
}

.clw-bar-track {
  width: 100%;
  height: 10px;
  border-radius: 3px;
  background: var(--clw-bar-track);
  overflow: hidden;
  display: flex;
}

.clw-bar-fill-orig {
  height: 100%;
  background: var(--clw-bar-orig);
}

.clw-bar-fill-cld1 {
  height: 100%;
  background: var(--clw-bar-cld1);
}

.clw-bar-fill-gzip {
  height: 100%;
  background: var(--clw-bar-gzip);
}

.clw-bar-fill-hdr {
  height: 100%;
  background: var(--clw-bar-hdr);
}

.clw-bar-fill-dict {
  height: 100%;
  background: var(--clw-bar-dict);
}

.clw-bar-fill-stream {
  height: 100%;
  background: var(--clw-bar-stream);
}

.clw-downloads {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.clw-inspector {
  border: 1px solid var(--clw-border);
  border-radius: var(--clw-radius-sm);
  background: var(--clw-surface);
  overflow: hidden;
}

.clw-inspector-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px;
  font-size: 13px;
  font-weight: 600;
  color: var(--clw-text);
  background: var(--clw-surface-alt);
  cursor: pointer;
  list-style: none;
}

.clw-inspector-summary::-webkit-details-marker {
  display: none;
}

.clw-inspector-summary:focus-visible {
  outline: 2px solid var(--clw-primary);
  outline-offset: -2px;
}

.clw-inspector-body {
  padding: 14px;
  border-top: 1px solid var(--clw-border);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.clw-inspector-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));
  gap: 10px;
  font-size: 12px;
}

.clw-stat-label {
  display: block;
  color: var(--clw-muted);
}

.clw-stat-value {
  display: block;
  margin-top: 2px;
  font-family: var(--clw-font-mono);
  font-weight: 600;
  color: var(--clw-text);
  font-variant-numeric: tabular-nums;
}

.clw-table-wrap {
  max-height: 260px;
  overflow: auto;
  border: 1px solid var(--clw-border);
  border-radius: var(--clw-radius-sm);
}

.clw-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.clw-table th,
.clw-table td {
  padding: 7px 10px;
  border-bottom: 1px solid var(--clw-border);
  text-align: left;
  vertical-align: top;
}

.clw-table th {
  position: sticky;
  top: 0;
  background: var(--clw-surface-alt);
  font-weight: 600;
  color: var(--clw-muted);
}

.clw-table tr:last-child td {
  border-bottom: none;
}

.clw-table-num {
  text-align: right;
  font-family: var(--clw-font-mono);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.clw-token-code {
  font-family: var(--clw-font-mono);
  font-size: 11px;
  word-break: break-all;
  color: var(--clw-text);
}

.clw-preview {
  margin: 0;
  max-height: 180px;
  overflow: auto;
  padding: 10px 12px;
  border: 1px solid var(--clw-border);
  border-radius: var(--clw-radius-sm);
  background: var(--clw-surface-alt);
  font-family: var(--clw-font-mono);
  font-size: 11px;
  line-height: 1.5;
  color: var(--clw-text);
  white-space: pre-wrap;
  word-break: break-word;
}

.clw-decomp {
  padding: 14px;
  border: 1px solid var(--clw-border);
  border-radius: var(--clw-radius-sm);
  background: var(--clw-surface-alt);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.clw-decomp-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.clw-note {
  margin: 0;
  font-size: 11px;
  color: var(--clw-muted);
  line-height: 1.45;
}

.clw-footer {
  padding-top: 12px;
  border-top: 1px solid var(--clw-border);
  font-size: 11px;
  color: var(--clw-muted);
}

.clw-mode-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.clw-mode-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}

.clw-mode-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--clw-text-secondary);
}

.clw-mode-group {
  display: inline-flex;
  flex-wrap: wrap;
  border: 1px solid var(--clw-border-strong);
  border-radius: var(--clw-radius-sm);
  overflow: hidden;
  background: var(--clw-surface-alt);
}

.clw-mode-btn {
  appearance: none;
  border: none;
  border-right: 1px solid var(--clw-border-strong);
  background: transparent;
  color: var(--clw-text-secondary);
  font-family: var(--clw-font-sans);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
  padding: 7px 12px;
  min-height: 32px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 120ms ease, color 120ms ease;
}

.clw-mode-btn:last-child {
  border-right: none;
}

.clw-mode-btn:hover:not(:disabled):not(.clw-mode-btn-active) {
  background: var(--clw-surface);
  color: var(--clw-text);
}

.clw-mode-btn-active {
  background: var(--clw-primary);
  color: var(--clw-primary-contrast);
  font-weight: 600;
}

.clw-mode-btn:focus-visible {
  outline: 2px solid var(--clw-primary);
  outline-offset: -2px;
}

.clw-mode-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.clw-mode-hint {
  margin: 0;
  font-size: 11px;
  color: var(--clw-muted);
  line-height: 1.4;
}

.clw-dict-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  padding-top: 4px;
}

.clw-dict-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--clw-text-secondary);
}

.clw-dict-select {
  appearance: auto;
  min-height: 30px;
  padding: 4px 8px;
  border: 1px solid var(--clw-border-strong);
  border-radius: var(--clw-radius-sm);
  background: var(--clw-surface);
  color: var(--clw-text);
  font-family: var(--clw-font-sans);
  font-size: 12px;
  cursor: pointer;
}

.clw-dict-select:focus-visible {
  outline: 2px solid var(--clw-primary);
  outline-offset: 2px;
}

.clw-dict-select:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.clw-banner-actions {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.clw-format-tag {
  display: inline-block;
  margin-left: 6px;
  font-size: 11px;
  font-weight: 600;
  color: var(--clw-text-secondary);
}

@media (prefers-reduced-motion: reduce) {
  .clw-progress-bar {
    animation: none;
    width: 100%;
    opacity: 0.65;
  }
  .clw-btn,
  .clw-mode-btn,
  .clw-dropzone {
    transition: none;
  }
}
`}function O(e){if(typeof e==`string`){let t=document.querySelector(e);if(!t||!(t instanceof HTMLElement))throw Error(`Elemento alvo não encontrado para CompressorWidget.mount("${e}").`);return t}if(e instanceof HTMLElement)return e;throw Error(`Alvo inválido para CompressorWidget.mount: informe um seletor CSS ou HTMLElement.`)}var k=new WeakMap,A=0;function j(e,t={}){let n=O(e),r=k.get(n);r&&r.destroy();let i=n.shadowRoot??n.attachShadow({mode:`open`}),a=document.createElement(`style`);a.setAttribute(`data-clw-style`,`true`),a.textContent=D();let o=document.createElement(`div`);o.setAttribute(`data-clw-mount`,`true`),i.appendChild(a),i.appendChild(o);let s=++A,u=new Set;typeof t.onResultado==`function`&&u.add(t.onResultado);let d=e=>{for(let t of Array.from(u))t(e)},ee=()=>y(),f=tt(),p=(0,l.createRoot)(o,{identifierPrefix:`clw-embed-${s}-`});p.render(c.default.createElement(ie.Provider,{value:ee},c.default.createElement(T,{tema:t.tema??`auto`,idioma:t.idioma??`pt-BR`,limiteBytes:t.limiteBytes??8388608,mostrarGzip:t.mostrarGzip??!0,modoPadrao:t.modoPadrao,dicionarioPadrao:t.dicionarioPadrao,wasmUrl:t.wasmUrl??f.wasmUrl,wasmGlueUrl:t.wasmGlueUrl??f.wasmGlueUrl,dictUrl:t.dictUrl??f.dictUrl,className:t.className,onResultado:d})));let m=!1,h=()=>{m||(m=!0,u.clear(),p.unmount(),o.parentNode===i&&i.removeChild(o),a.parentNode===i&&i.removeChild(a),k.get(n)?.destroy===h&&k.delete(n))};return k.set(n,{destroy:h}),{destroy:h,onResultado:e=>{m||typeof e!=`function`||u.add(e)}}}var M={mount:j};typeof window<`u`&&(window.CompressorWidget=M),exports.CompressorWidgetAPI=M,exports.mount=j;