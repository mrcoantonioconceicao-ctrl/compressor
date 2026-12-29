Object.defineProperty(exports,Symbol.toStringTag,{value:`Module`});var e=Object.create,t=Object.defineProperty,n=Object.getOwnPropertyDescriptor,r=Object.getOwnPropertyNames,i=Object.getPrototypeOf,a=Object.prototype.hasOwnProperty,o=(e,i,o,s)=>{if(i&&typeof i==`object`||typeof i==`function`)for(let c of r(i))!a.call(e,c)&&c!==o&&(s=n(i,c),t(e,c,{get:s&&s.get&&!s.configurable?s.get:()=>i[c],enumerable:!s||s.enumerable}));return e},s=(n,r,s)=>(s=n==null?{}:e(i(n)),o(r||!n||!n.__esModule||!a.call(n,`default`)?t(s,`default`,{value:n,enumerable:!0}):s,n));let c=require("react"),l=require("react-dom/client"),u=require("react/jsx-runtime");c=s(c,1);function d(e,t){if(t!==void 0&&e.length>t)return{bytes:e.length,exceeded:!0};let n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);if(i<=127)n+=1;else if(i<=2047)n+=2;else if(i>=55296&&i<=56319){if(r+1<e.length){let t=e.charCodeAt(r+1);t>=56320&&t<=57343?(n+=4,r++):n+=3}else n+=3}else n+=3;if(t!==void 0&&n>t)return{bytes:n,exceeded:!0}}return{bytes:n,exceeded:!1}}function ee(e){return e.replace(/\\/g,`\\\\`).replace(/\r/g,`\\r`).replace(/\n/g,`\\n`).replace(/\t/g,`\\t`)}function f(e){let t=e.replace(/[\u0000-\u001f\u007f]/g,``).replace(/[\\/]/g,`_`).replace(/[:*?"<>|]/g,`_`).replace(/\.\.+/g,`.`).replace(/^[\s.]+|[\s.]+$/g,``).slice(0,120);return t.length>0?t:`arquivo`}function p(e,t,n=`application/octet-stream`){let r=f(t),i=new Uint8Array(e.byteLength);i.set(e);let a=new Blob([i.buffer],{type:n}),o=URL.createObjectURL(a),s=!1,c=()=>{s||(s=!0,URL.revokeObjectURL(o),window.removeEventListener(`pagehide`,c))};window.addEventListener(`pagehide`,c,{once:!0});let l=document.createElement(`a`);l.href=o,l.download=r,l.rel=`noopener`;try{document.body.appendChild(l),l.click()}finally{l.parentNode&&l.parentNode.removeChild(l),setTimeout(c,250)}}var m={titulo:`Compressor Lossless`,subtitulo:`Processamento local em Web Worker · sem envio de dados para servidores.`,inputLabel:`Texto ou JSON para comprimir`,inputPlaceholder:`Cole aqui seu JSON ou texto repetitivo, ou arraste um arquivo .json, .txt ou .cljson…`,dropHint:`Solte o arquivo para processar no Web Worker`,btnEnviarArquivo:`Enviar arquivo`,btnAbrirCljson:`Abrir .cljson`,btnLimpar:`Limpar`,btnComprimir:`Comprimir e verificar`,btnCancelar:`Cancelar`,btnBaixarCljson:`Baixar .cljson`,btnBaixarRestaurado:`Baixar restaurado`,btnBaixarGzip:`Baixar .gz`,btnCopiarHash:`Copiar hash`,hashCopiado:`Copiado`,bytesUnidade:`bytes`,caracteresLabel:`caracteres`,limiteLabel:`limite`,origemTextoColado:`texto-colado.txt`,origemArquivoLocal:`arquivo local`,estadoVazioTitulo:`Nenhuma medição executada ainda`,estadoVazioTexto:`Cole um JSON/texto ou envie um arquivo para comprimir em segundo plano, comparar com gzip e conferir integridade bit a bit via SHA-256. Arquivos já comprimidos (JPEG, PNG, MP4, ZIP) não encolhem.`,estadoProcessando:{iniciando:`Iniciando Web Worker…`,comprimindo:`Comprimindo em segundo plano (CLD1)…`,descomprimindo:`Descomprimindo arquivo .cljson…`,verificando:`Verificando integridade SHA-256…`,gzip:`Comparando com gzip nativo…`},seloIdentico:`Integridade SHA-256: idêntico`,seloDivergente:`Integridade SHA-256: divergente`,seloIdenticoDesc:e=>`Todos os ${e.toLocaleString(`pt-BR`)} bytes restaurados correspondem exatamente ao original.`,seloDivergenteDesc:`Os bytes restaurados divergiram do original na verificação bit a bit.`,hashOriginal:`Original`,hashRestaurado:`Restaurado`,labelOriginal:`Original`,labelCld1:`CLD1 (.cljson)`,labelGzip:`Gzip (nativo)`,labelTaxa:`Taxa`,labelEconomia:`Economia`,labelTempo:`Tempo total`,labelTempoComprimir:`Comprimir`,labelTempoAbrir:`Abrir`,gzipIndisponivel:`Indisponível neste ambiente`,menor:`menor`,maior:`maior`,modos:{json:`modo JSON`,text:`modo texto`,raw:`modo bruto`},avisoCresceu:`Esta entrada ficou maior após compressão (taxa < 1x). Em arquivos pequenos, aleatórios ou já comprimidos, o cabeçalho e o dicionário custam mais bytes que a repetição eliminada.`,avisoBinario:`O arquivo selecionado não é UTF-8 válido. Ele será mantido intacto em modo bruto e baixado com extensão .bin para preservar cada bit.`,avisoModoRaw:`Processado em modo bruto (bytes não UTF-8 ou já comprimidos). Nenhum ganho de tamanho é esperado para formatos como JPEG, PNG, MP4, ZIP ou gzip.`,notaChecksumV1:`CLD1 v1 (legado): sem checksum embutido — compare o SHA-256 acima com o original salvo para comprovar integridade.`,notaChecksumV2:`CLD1 v2: checksum SHA-256 de 32 bytes embutido e verificado (+32 B no arquivo).`,avisoLimiteUltrapassado:e=>`A entrada excede o limite configurado (${e}). Reduza o arquivo ou aumente limiteBytes.`,erroEntradaVazia:`Cole um texto ou envie um arquivo antes de comprimir.`,erroWorkerIndisponivel:`Web Workers não estão disponíveis neste ambiente. A compressão foi recusada para não congelar a página.`,erroCancelado:`Operação cancelada pelo usuário.`,erroGenerico:`Não foi possível concluir a operação no Web Worker.`,erroArquivoInvalido:`Arquivo .cljson inválido ou corrompido.`,inspectorTitulo:`Inspetor de dicionário (resumo)`,inspectorCabecalho:`Cabeçalho`,inspectorDicionario:`Dicionário`,inspectorFluxo:`Fluxo codificado`,inspectorRefDict:`Ref. dicionário`,inspectorRefSeq:`Ref. sequência`,inspectorLiterais:`Literais diretos`,inspectorSemEntradas:`Nenhum token repetido gerou economia líquida suficiente para entrar no dicionário.`,inspectorTabelaIndice:`#`,inspectorTabelaToken:`Token`,inspectorTabelaOcorrencias:`Ocorr.`,inspectorTabelaEconomia:`Economia`,inspectorPrevia:`Prévia do texto restaurado`,inspectorPreviaBinaria:`Conteúdo binário não UTF-8. Use “Baixar restaurado” para obter o arquivo .bin intacto.`,inspectorPreviaTruncada:`… (prévia truncada em 2.000 caracteres)`,decompTitulo:e=>`Arquivo descomprimido: ${e}`,decompResumo:(e,t,n,r)=>`${e} → ${t} · abertura em ${n} · ${r} entradas no dicionário`,decompFechar:`Fechar painel de descompressão`,decompShaLabel:`SHA-256 do arquivo restaurado`,decompBinarioNota:`Arquivo restaurado em modo bruto (binário não UTF-8). Será baixado com extensão .bin.`,comparacaoTitulo:`Comparação proporcional de tamanho`,notaEscopoRodape:`Zero rede · zero telemetria · zero storage · execução em Web Worker`},h={titulo:`Lossless Compressor`,subtitulo:`Local Web Worker processing · no data ever leaves your browser.`,inputLabel:`Text or JSON to compress`,inputPlaceholder:`Paste repetitive JSON or text here, or drop a .json, .txt or .cljson file…`,dropHint:`Drop file to process in Web Worker`,btnEnviarArquivo:`Upload file`,btnAbrirCljson:`Open .cljson`,btnLimpar:`Clear`,btnComprimir:`Compress & verify`,btnCancelar:`Cancel`,btnBaixarCljson:`Download .cljson`,btnBaixarRestaurado:`Download restored`,btnBaixarGzip:`Download .gz`,btnCopiarHash:`Copy hash`,hashCopiado:`Copied`,bytesUnidade:`bytes`,caracteresLabel:`characters`,limiteLabel:`limit`,origemTextoColado:`pasted-text.txt`,origemArquivoLocal:`local file`,estadoVazioTitulo:`No measurement yet`,estadoVazioTexto:`Paste JSON/text or upload a file to compress off the main thread, compare against gzip, and verify bit-exact integrity via SHA-256. Already-compressed files (JPEG, PNG, MP4, ZIP) do not shrink.`,estadoProcessando:{iniciando:`Starting Web Worker…`,comprimindo:`Compressing in background (CLD1)…`,descomprimindo:`Decompressing .cljson file…`,verificando:`Verifying SHA-256 integrity…`,gzip:`Comparing with native gzip…`},seloIdentico:`SHA-256 integrity: identical`,seloDivergente:`SHA-256 integrity: mismatch`,seloIdenticoDesc:e=>`All ${e.toLocaleString(`en-US`)} restored bytes match the original bit for bit.`,seloDivergenteDesc:`The restored bytes diverged from the original in the bit-exact check.`,hashOriginal:`Original`,hashRestaurado:`Restored`,labelOriginal:`Original`,labelCld1:`CLD1 (.cljson)`,labelGzip:`Gzip (native)`,labelTaxa:`Ratio`,labelEconomia:`Savings`,labelTempo:`Total time`,labelTempoComprimir:`Compress`,labelTempoAbrir:`Decode`,gzipIndisponivel:`Unavailable in this environment`,menor:`smaller`,maior:`larger`,modos:{json:`JSON mode`,text:`text mode`,raw:`raw mode`},avisoCresceu:`This input grew after compression (ratio < 1x). On small, random, or already-compressed files, header and dictionary overhead exceed any removed repetition.`,avisoBinario:`The selected file is not valid UTF-8. It will be kept intact in raw mode and downloaded with a .bin extension to preserve every bit.`,avisoModoRaw:`Processed in raw mode (non-UTF-8 or already-compressed bytes). No size reduction is expected for formats like JPEG, PNG, MP4, ZIP or gzip.`,notaChecksumV1:`CLD1 v1 (legacy): no embedded checksum — compare the SHA-256 above with the saved original to verify integrity.`,notaChecksumV2:`CLD1 v2: embedded 32-byte SHA-256 checksum verified (+32 B overhead).`,avisoLimiteUltrapassado:e=>`Input exceeds the configured limit (${e}). Choose a smaller file or increase limiteBytes.`,erroEntradaVazia:`Paste text or upload a file before compressing.`,erroWorkerIndisponivel:`Web Workers are unavailable in this environment. Compression was refused to avoid freezing the page.`,erroCancelado:`Operation cancelled by user.`,erroGenerico:`Could not complete the operation in the Web Worker.`,erroArquivoInvalido:`Invalid or corrupted .cljson file.`,inspectorTitulo:`Dictionary inspector (summary)`,inspectorCabecalho:`Header`,inspectorDicionario:`Dictionary`,inspectorFluxo:`Encoded stream`,inspectorRefDict:`Dict refs`,inspectorRefSeq:`Seq refs`,inspectorLiterais:`Literals`,inspectorSemEntradas:`No repeated token achieved enough net savings to enter the dictionary.`,inspectorTabelaIndice:`#`,inspectorTabelaToken:`Token`,inspectorTabelaOcorrencias:`Count`,inspectorTabelaEconomia:`Saved`,inspectorPrevia:`Restored text preview`,inspectorPreviaBinaria:`Non-UTF-8 binary content. Use “Download restored” to save the intact .bin file.`,inspectorPreviaTruncada:`… (preview truncated at 2,000 characters)`,decompTitulo:e=>`Decompressed file: ${e}`,decompResumo:(e,t,n,r)=>`${e} → ${t} · opened in ${n} · ${r} dictionary entries`,decompFechar:`Close decompression panel`,decompShaLabel:`SHA-256 of restored file`,decompBinarioNota:`Restored in raw mode (non-UTF-8 binary). Will download with a .bin extension.`,comparacaoTitulo:`Proportional size comparison`,notaEscopoRodape:`Zero network · zero telemetry · zero storage · runs in Web Worker`};function te(e){return e===`en`?h:m}var g=8388608;function ne(e){return typeof e!=`number`||Number.isNaN(e)||e<=0?g:e===1/0?67108864:Number.isFinite(e)?Math.min(e,67108864):g}function _(){return'(function(){var e=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,961987163,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,310598401,607225278,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0xfc19dc6,604807628,770255983,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x6ca6351,338241895,666307205,773529912,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,275423344,430227734,506948616,659060556,883997877,958139571,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);function t(e,t){return e>>>t|e<<32-t}function n(n){let r=0x6a09e667,i=0xbb67ae85,a=0x3c6ef372,o=0xa54ff53a,s=0x510e527f,c=0x9b05688c,l=528734635,u=0x5be0cd19,d=new Uint32Array(64),f=new Uint8Array(64),p=n.byteLength,m=p-p%64,h=(n,f)=>{for(let e=0;e<16;e++){let t=f+e*4;d[e]=(n[t]<<24|n[t+1]<<16|n[t+2]<<8|n[t+3])>>>0}for(let e=16;e<64;e++){let n=(t(d[e-15],7)^t(d[e-15],18)^d[e-15]>>>3)>>>0,r=(t(d[e-2],17)^t(d[e-2],19)^d[e-2]>>>10)>>>0;d[e]=d[e-16]+n+d[e-7]+r>>>0}let p=r,m=i,h=a,g=o,_=s,v=c,y=l,b=u;for(let n=0;n<64;n++){let r=(t(_,6)^t(_,11)^t(_,25))>>>0,i=(_&v^~_&y)>>>0,a=b+r+i+e[n]+d[n]>>>0,o=((t(p,2)^t(p,13)^t(p,22))>>>0)+((p&m^p&h^m&h)>>>0)>>>0;b=y,y=v,v=_,_=g+a>>>0,g=h,h=m,m=p,p=a+o>>>0}r=r+p>>>0,i=i+m>>>0,a=a+h>>>0,o=o+g>>>0,s=s+_>>>0,c=c+v>>>0,l=l+y>>>0,u=u+b>>>0};for(let e=0;e<m;e+=64)h(n,e);let g=p-m;f.fill(0),g>0&&f.set(n.subarray(m),0),f[g]=128,g>=56&&(h(f,0),f.fill(0));let _=Math.floor(p*8/4294967296)>>>0,v=p*8>>>0;f[56]=_>>>24&255,f[57]=_>>>16&255,f[58]=_>>>8&255,f[59]=_&255,f[60]=v>>>24&255,f[61]=v>>>16&255,f[62]=v>>>8&255,f[63]=v&255,h(f,0);let y=new Uint8Array(32),b=[r,i,a,o,s,c,l,u];for(let e=0;e<8;e++)y[e*4]=b[e]>>>24&255,y[e*4+1]=b[e]>>>16&255,y[e*4+2]=b[e]>>>8&255,y[e*4+3]=b[e]&255;return y}var r=Object.freeze({MAX_DECODED_BYTES:67108864,MAX_DICT_ENTRIES:65536,MAX_TOKEN_BYTES:1048576,MAX_TOTAL_TOKENS:2e6,MAX_SEQ_LEN:65536,MAX_VARINT_BYTES:5,MAX_SEQ_WINDOW:4096}),i=class e extends Error{constructor(t,n){super(n),this.name=`CodecSecurityError`,this.code=t,Object.setPrototypeOf(this,e.prototype)}},a=new Uint8Array([67,76,68,49]),o=1,s=2,c=0,l=1,u=2,d=127,f=16511,p=32,m=224,h=225,g=226,_=r.MAX_SEQ_WINDOW,v=12,y=3,b=new TextEncoder,x=new TextDecoder(`utf-8`,{fatal:!0}),S=class{constructor(e=1024){this.len=0,this.buf=new Uint8Array(Math.max(64,e))}get length(){return this.len}ensure(e){let t=this.len+e;if(t<=this.buf.length)return;let n=this.buf.length*2;for(;n<t;)n*=2;let r=new Uint8Array(n);r.set(this.buf.subarray(0,this.len),0),this.buf=r}writeByte(e){this.ensure(1),this.buf[this.len++]=e&255}writeBytes(e){e.length!==0&&(this.ensure(e.length),this.buf.set(e,this.len),this.len+=e.length)}writeVarint(e){if(!Number.isInteger(e)||e<0||e>0xffffffff)throw new i(`VARINT_OUT_OF_RANGE`,`Valor varint fora do intervalo uint32.`);let t=e>>>0;for(this.ensure(r.MAX_VARINT_BYTES);t>=128;)this.buf[this.len++]=t&127|128,t>>>=7;this.buf[this.len++]=t}toUint8Array(){return this.buf.slice(0,this.len)}},C=class{constructor(e){this.buf=e,this.offset=0}get pos(){return this.offset}get remaining(){return this.buf.length-this.offset}readByte(){if(this.offset>=this.buf.length)throw new i(`TRUNCATED_INPUT`,`Fim inesperado do fluxo comprimido.`);return this.buf[this.offset++]}readSlice(e){if(!Number.isInteger(e)||e<0||e>this.remaining)throw new i(`TRUNCATED_INPUT`,`Dados truncados no arquivo comprimido.`);let t=this.buf.subarray(this.offset,this.offset+e);return this.offset+=e,t}readVarint(){let e=0,t=0;for(let n=0;n<r.MAX_VARINT_BYTES;n++){let a=this.readByte();if(n===r.MAX_VARINT_BYTES-1){if(a&128)throw new i(`VARINT_OVERFLOW`,`Varint excede o limite de 5 bytes.`);if(a&240)throw new i(`VARINT_OVERFLOW`,`Varint excede o limite de 32 bits sem sinal.`)}if(!(a&128)&&n>0&&a===0)throw new i(`VARINT_NON_CANONICAL`,`Varint não-canônico detectado (zeros à esquerda).`);if(e|=(a&127)<<t,!(a&128))return e>>>0;t+=7}throw new i(`VARINT_INVALID`,`Valor varint inválido no arquivo comprimido.`)}};function w(e){let t=e>>>0,n=1;for(;t>=128;)t>>>=7,n++;return n}function T(e){return e<=d?1:e<=f?2:1+w(e)}function E(e){return e>=1&&e<=p?1+e:1+w(e)+e}function D(e){return e===32||e===9||e===10||e===13}function O(e){return e>=48&&e<=57||e===45}function k(e){return e>=48&&e<=57||e===45||e===43||e===46||e===101||e===69}function A(e){return e>=48&&e<=57||e>=65&&e<=90||e>=97&&e<=122||e===95||e>=192}function j(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(i===34){let i=r+1,a=!1;for(;i<n;){let t=e.charCodeAt(i);if(t===92)i+=2;else{if(t===34){i++,a=!0;break}i++}}if(a){let a=i;for(;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;if(a<n&&e.charCodeAt(a)===58){for(a++;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;t.push(e.slice(r,a)),r=a;continue}}t.push(e.slice(r,Math.min(i,n))),r=Math.min(i,n)}else if(D(i)||i===44||i===123||i===125||i===91||i===93||i===58){let i=r;for(r++;r<n;){let t=e.charCodeAt(r);if(D(t)||t===44||t===123||t===125||t===91||t===93||t===58)r++;else break}let a=e.slice(i,r);if(a.length<=24)t.push(a);else for(let e=0;e<a.length;e+=16)t.push(a.slice(e,e+16))}else if(O(i)){let i=r;for(r++;r<n&&k(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else if(A(i)){let i=r;for(r++;r<n&&A(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else t.push(e[r]),r++}return t}function M(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(D(i)){let i=r;for(r++;r<n&&D(e.charCodeAt(r));)r++;let a=e.slice(i,r);for(let e=0;e<a.length;e+=24)t.push(a.slice(e,e+24));continue}if(A(i)){let i=r;for(r++;r<n&&A(e.charCodeAt(r));)r++;t.push(e.slice(i,r));continue}let a=r;for(r++;r<n;){let t=e.charCodeAt(r);if(!D(t)&&!A(t)){if(r-a>=8)break;r++}else break}t.push(e.slice(a,r))}return t}function N(e){let t=e.trimStart();if(t.length===0)return`text`;let n=t[0];if(n!==`{`&&n!==`[`)return`text`;try{return JSON.parse(e),`json`}catch{let t=e.slice(0,4096).match(/"[^"\\n]{1,64}"\\s*:/g);return t&&t.length>=3?`json`:`text`}}function P(e){return e.length<6?!1:e[0]===a[0]&&e[1]===a[1]&&e[2]===a[2]&&e[3]===a[3]}function F(e,t){if(b.encode(e).length<=t)return[e];let n=[],r=0,i=0,a=0;for(;a<e.length;){let o=e.codePointAt(a),s=o>65535?2:1,c=o<=127?1:o<=2047?2:o<=65535?3:4;i+c>t&&a>r&&(n.push(e.slice(r,a)),r=a,i=0),i+=c,a+=s}return r<e.length&&n.push(e.slice(r)),n}function I(e){if(e.byteLength>r.MAX_DECODED_BYTES)throw new i(`INPUT_LIMIT_EXCEEDED`,`Entrada excede o limite máximo permitido (${r.MAX_DECODED_BYTES} bytes).`);let t=performance.now(),o=null;try{let t=x.decode(e),n=b.encode(t);if(n.length===e.length){let r=!0;for(let t=0;t<e.length;t++)if(e[t]!==n[t]){r=!1;break}r&&(o=t)}}catch{o=null}let C=n(e),D=()=>{let n=new S(6+e.length+32);n.writeBytes(a),n.writeByte(s),n.writeByte(c),n.writeVarint(e.length),n.writeBytes(e),n.writeBytes(C);let r=n.toUint8Array();return{bytes:r,stats:{mode:`raw`,version:2,originalBytes:e.length,compressedBytes:r.length,headerBytes:r.length-e.length-32,dictionaryBytes:0,streamBytes:e.length,checksumBytes:32,totalTokens:0,dictionaryCount:0,dictRefCount:0,seqRefCount:0,seqTokensCovered:0,literalCount:0,topEntries:[],timeMs:performance.now()-t}}};if(o===null)return D();let O=N(o),k=O===`json`?j(o):M(o),A=[];for(let e=0;e<k.length;e++){let t=k[e];if(t.length!==0){if(t.length*3<=r.MAX_TOKEN_BYTES)A.push(t);else{let e=F(t,r.MAX_TOKEN_BYTES);for(let t=0;t<e.length;t++)A.push(e[t])}}}if(A.length>r.MAX_TOTAL_TOKENS)return D();let P=new Map;for(let e=0;e<A.length;e++){let t=A[e],n=P.get(t);n?n.count++:P.set(t,{count:1,bytes:b.encode(t)})}let I=[];for(let[e,t]of P){if(t.count<2||t.bytes.length===0||t.bytes.length>r.MAX_TOKEN_BYTES)continue;let n=t.count*E(t.bytes.length),i=w(t.bytes.length)+t.bytes.length+t.count*1;n>i&&I.push({token:e,bytes:t.bytes,count:t.count,optimisticSavings:n-i})}I.sort((e,t)=>t.count===e.count?t.optimisticSavings-e.optimisticSavings:t.count-e.count);let L=[];for(let e=0;e<I.length&&L.length<r.MAX_DICT_ENTRIES;e++){let t=I[e],n=T(L.length);t.count*E(t.bytes.length)>w(t.bytes.length)+t.bytes.length+t.count*n&&L.push(t)}let R=new Map,z=[];for(let e=0;e<L.length;e++){let t=L[e];R.set(t.token,e);let n=T(e),r=t.count*E(t.bytes.length),i=w(t.bytes.length)+t.bytes.length+t.count*n;z.push({id:e,token:t.token,byteLength:t.bytes.length,count:t.count,savedBytes:r-i,refBytes:n})}z.sort((e,t)=>t.savedBytes-e.savedBytes);let B=new Map,V=0,H=new Int32Array(A.length),U=new Uint32Array(A.length);for(let e=0;e<A.length;e++){let t=A[e],n=B.get(t);n===void 0&&(n=V++,B.set(t,n)),H[e]=n;let r=R.get(t);if(r!==void 0)U[e]=T(r);else{let n=P.get(t);U[e]=E(n.bytes.length)}}let W=new S(Math.max(256,e.length)+32);W.writeBytes(a),W.writeByte(s),W.writeByte(O===`json`?l:u),W.writeVarint(e.length);let G=W.length;W.writeVarint(L.length);for(let e=0;e<L.length;e++){let t=L[e].bytes;W.writeVarint(t.length),W.writeBytes(t)}let ee=W.length-G,te=W.length;W.writeVarint(A.length);let K=0,q=0,J=0,Y=0,X=new Map,Z=e=>{if(e+2>=A.length)return;let t=`${H[e]}:${H[e+1]}:${H[e+2]}`,n=X.get(t);n?(n.push(e),n.length>v&&n.shift()):(n=[e],X.set(t,n))},Q=0;for(;Q<A.length;){let e=0,t=0,n=0;if(Q+y<=A.length){let i=`${H[Q]}:${H[Q+1]}:${H[Q+2]}`,a=X.get(i);if(a)for(let i=a.length-1;i>=0;i--){let o=a[i],s=Q-o;if(s<=0||s>_)continue;let c=0,l=0,u=Math.min(A.length-Q,r.MAX_SEQ_LEN);for(;c<u&&H[o+c]===H[Q+c];)l+=U[Q+c],c++;if(c>=y){let r=1+w(s)+w(c),i=l-r;i>n&&(n=i,e=c,t=s)}}}if(n>0&&e>=y){W.writeByte(h),W.writeVarint(t),W.writeVarint(e),q++,J+=e;let n=Math.min(Q+e,Q+64);for(let e=Q;e<n;e++)Z(e);Q+=e;continue}let i=A[Q],a=R.get(i);if(a!==void 0){if(a<=d)W.writeByte(a);else if(a<=f){let e=a-128;W.writeByte(128|e>>8&63),W.writeByte(e&255)}else W.writeByte(g),W.writeVarint(a);K++}else{let e=P.get(i).bytes;e.length>=1&&e.length<=p?W.writeByte(192|e.length-1):(W.writeByte(m),W.writeVarint(e.length)),W.writeBytes(e),Y++}Z(Q),Q++}let $=W.length-te;W.writeBytes(C);let ne=W.toUint8Array();return{bytes:ne,stats:{mode:O,version:2,originalBytes:e.length,compressedBytes:ne.length,headerBytes:G,dictionaryBytes:ee,streamBytes:$,checksumBytes:32,totalTokens:A.length,dictionaryCount:L.length,dictRefCount:K,seqRefCount:q,seqTokensCovered:J,literalCount:Y,topEntries:z.slice(0,40),timeMs:performance.now()-t}}}function L(e){let t=performance.now();if(!P(e))throw new i(`INVALID_MAGIC`,`Formato inválido: cabeçalho CLD1 não encontrado.`);let a=e[4];if(a!==o&&a!==s)throw new i(`UNSUPPORTED_VERSION`,`Versão não suportada: ${a}.`);let p=a===s?2:1,_=null,v=e;if(p===2){if(e.byteLength<38)throw new i(`TRUNCATED_INPUT`,`Arquivo CLD1 v2 truncado: rodapé SHA-256 de 32 bytes ausente.`);let t=e.byteLength-32;_=e.subarray(t),v=e.subarray(0,t)}let y=e=>{if(!_)return!1;let t=n(e),r=0;for(let e=0;e<32;e++)r|=t[e]^_[e];if(r!==0)throw new i(`CHECKSUM_MISMATCH`,`Checksum SHA-256 embutido não corresponde ao conteúdo descomprimido.`);return!0},b=new C(v);b.readSlice(4),b.readByte();let x=b.readByte();if(x!==c&&x!==l&&x!==u)throw new i(`INVALID_MODE`,`Modo de compressão inválido: 0x${x.toString(16).padStart(2,`0`)}.`);let S=b.readVarint();if(S>r.MAX_DECODED_BYTES)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Tamanho declarado (${S} bytes) excede o limite máximo permitido (${r.MAX_DECODED_BYTES} bytes).`);if(x===c){if(S!==b.remaining)throw new i(S>b.remaining?`TRUNCATED_INPUT`:`TRAILING_BYTES`,`Tamanho declarado em modo bruto não corresponde ao restante do arquivo.`);let e=b.readSlice(S).slice();if(b.remaining!==0)throw new i(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);return{bytes:e,mode:`raw`,version:p,checksumVerified:y(e),dictionaryCount:0,dictRefCount:0,seqRefCount:0,literalCount:0,timeMs:performance.now()-t}}let w=x===l?`json`:`text`,T=b.readVarint();if(T>r.MAX_DICT_ENTRIES)throw new i(`DICT_LIMIT_EXCEEDED`,`Quantidade de entradas no dicionário (${T}) excede o limite máximo permitido (${r.MAX_DICT_ENTRIES}).`);if(T>b.remaining)throw new i(`TRUNCATED_INPUT`,`Dicionário truncado: número de entradas excede os bytes disponíveis.`);let E=Array(T);for(let e=0;e<T;e++){let t=b.readVarint();if(t===0||t>r.MAX_TOKEN_BYTES)throw new i(`INVALID_DICT_ENTRY`,`Tamanho de entrada do dicionário fora dos limites permitidos (${t} bytes).`);E[e]=b.readSlice(t)}let D=b.readVarint();if(D>r.MAX_TOTAL_TOKENS)throw new i(`TOKEN_LIMIT_EXCEEDED`,`Quantidade de tokens declarada (${D}) excede o limite máximo permitido (${r.MAX_TOTAL_TOKENS}).`);if(D>S)throw new i(`INVALID_TOKEN_COUNT`,`Quantidade de tokens declarada é inconsistente com o tamanho original esperado.`);let O=S,k=[],A=0,j=0,M=0,N=0;for(;k.length<D;){let e=b.readByte();if(e<=d){if(e>=E.length)throw new i(`INVALID_DICT_REF`,`Referência de dicionário inválida: ${e}.`);let t=E[e];if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(t),A+=t.length,j++}else if(e<=191){let t=b.readByte(),n=128+((e&63)<<8|t);if(n>=E.length)throw new i(`INVALID_DICT_REF`,`Referência estendida inválida: ${n}.`);let r=E[n];if(A+r.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(r),A+=r.length,j++}else if(e<=223){let t=(e&31)+1;if(A+t>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let n=b.readSlice(t);k.push(n),A+=n.length,N++}else if(e===m){let e=b.readVarint();if(e===0||e>r.MAX_TOKEN_BYTES)throw new i(`INVALID_LITERAL_LEN`,`Tamanho de literal longo fora dos limites permitidos (${e} bytes).`);if(A+e>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let t=b.readSlice(e);k.push(t),A+=t.length,N++}else if(e===h){let e=b.readVarint(),t=b.readVarint();if(e===0||e>k.length||e>r.MAX_SEQ_WINDOW)throw new i(`INVALID_SEQUENCE_REF`,`Distância de referência de sequência inválida: ${e}.`);if(t===0||t>r.MAX_SEQ_LEN)throw new i(`INVALID_SEQUENCE_LEN`,`Comprimento de referência de sequência fora dos limites permitidos: ${t}.`);if(k.length+t>D)throw new i(`TOKEN_LIMIT_EXCEEDED`,`Referência de sequência excede a quantidade total de tokens declarada.`);let n=k.length-e;for(let e=0;e<t;e++){let t=k[n+e];if(!t)throw new i(`INVALID_SEQUENCE_REF`,`Índice fora dos limites na cópia de sequência.`);if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado durante cópia de sequência.`);k.push(t),A+=t.length}M++}else if(e===g){let e=b.readVarint();if(e<=f||e>=E.length)throw new i(`INVALID_DICT_REF`,`Referência grande inválida: ${e}.`);let t=E[e];if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(t),A+=t.length,j++}else throw new i(`UNKNOWN_OPCODE`,`Opcode desconhecido: 0x${e.toString(16)}.`)}if(b.remaining!==0)throw new i(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);if(A!==S)throw new i(`LENGTH_MISMATCH`,`Tamanho descomprimido (${A} bytes) diverge do tamanho declarado (${S} bytes).`);let F=new Uint8Array(A),I=0;for(let e=0;e<k.length;e++){let t=k[e];F.set(t,I),I+=t.length}return{bytes:F,mode:w,version:p,checksumVerified:y(F),dictionaryCount:T,dictRefCount:j,seqRefCount:M,literalCount:N,timeMs:performance.now()-t}}function R(){return typeof CompressionStream<`u`&&typeof DecompressionStream<`u`}async function z(e,t=r.MAX_DECODED_BYTES){let n=e.getReader(),a=[],o=0;try{for(;;){let{done:e,value:r}=await n.read();if(e)break;if(r){if(o+r.byteLength>t){try{await n.cancel(`Limite máximo de bytes excedido.`)}catch{}throw new i(`STREAM_LIMIT_EXCEEDED`,`Saída do stream gzip excedeu o limite máximo permitido (${t} bytes).`)}a.push(r),o+=r.byteLength}}}finally{n.releaseLock()}let s=new Uint8Array(o),c=0;for(let e=0;e<a.length;e++)s.set(a[e],c),c+=a[e].byteLength;return s}async function B(e,t,n){let r=new Uint8Array(e.byteLength);r.set(e);let i=t.writable.getWriter(),a=null,o=!1,s=i.write(r).then(()=>i.close()).catch(e=>{a=e,o=!0}).finally(()=>{i.releaseLock()}),c;try{c=await z(t.readable,n)}catch(e){try{await i.abort(e)}catch{}throw await s,e}if(await s,o)throw a;return c}async function V(e,t=r.MAX_DECODED_BYTES){if(e.byteLength>t)throw new i(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);let n=performance.now();return{bytes:await B(e,new CompressionStream(`gzip`),t),timeMs:performance.now()-n}}async function H(e,t=r.MAX_DECODED_BYTES){if(e.byteLength>t)throw new i(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);let n=performance.now();return{bytes:await B(e,new DecompressionStream(`gzip`),t),timeMs:performance.now()-n}}async function U(e){if(typeof globalThis.crypto?.subtle?.digest!=`function`)throw new i(`CRYPTO_UNAVAILABLE`,`Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.`);let t=new Uint8Array(e.byteLength);t.set(e);let n=await globalThis.crypto.subtle.digest(`SHA-256`,t.buffer),r=new Uint8Array(n),a=``;for(let e=0;e<r.length;e++)a+=r[e].toString(16).padStart(2,`0`);return a}function W(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n++)if(e[n]!==t[n])return!1;return!0}function G(e,t){if(t!==void 0&&e.length>t)return{bytes:e.length,exceeded:!0};let n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);if(i<=127)n+=1;else if(i<=2047)n+=2;else if(i>=55296&&i<=56319){if(r+1<e.length){let t=e.charCodeAt(r+1);t>=56320&&t<=57343?(n+=4,r++):n+=3}else n+=3}else n+=3;if(t!==void 0&&n>t)return{bytes:n,exceeded:!0}}return{bytes:n,exceeded:!1}}var ee=new TextEncoder,te=new TextDecoder(`utf-8`,{fatal:!0});function K(e,t){return e===0||t===0?0:e/t}function q(e,t){return e===0?0:(e-t)/e*100}function J(e){if(typeof e==`string`){if(G(e,r.MAX_DECODED_BYTES).exceeded)throw new i(`INPUT_LIMIT_EXCEEDED`,`A entrada excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes em UTF-8.`);return ee.encode(e)}if(e.byteLength>r.MAX_DECODED_BYTES)throw new i(`INPUT_LIMIT_EXCEEDED`,`A entrada (${e.byteLength} bytes) excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes.`);return e}async function Y(e,t={}){let n=J(e),r=I(n),a=L(r.bytes),[o,s]=await Promise.all([U(n),U(a.bytes)]),c=o===s&&W(n,a.bytes),l;if(!c)throw new i(`ROUND_TRIP_MISMATCH`,`Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.`);if(t.compararGzip){if(!R())l={suportado:!1,erro:`Este ambiente não disponibiliza CompressionStream/DecompressionStream.`};else try{let e=await V(n),t=await H(e.bytes),r=await U(t.bytes);l=r===o&&W(n,t.bytes)?{suportado:!0,bytes:e.bytes,tamanhoComprimido:e.bytes.byteLength,taxa:K(n.byteLength,e.bytes.byteLength),economiaPercentual:q(n.byteLength,e.bytes.byteLength),tempoCompressaoMs:e.timeMs,tempoDescompressaoMs:t.timeMs,sha256Restaurado:r,roundTripOk:!0}:{suportado:!1,erro:`Falha na verificação round-trip bit a bit do gzip.`}}catch(e){l={suportado:!1,erro:e instanceof Error?e.message:`Falha ao executar gzip no ambiente.`}}}return{bytes:r.bytes,tamanhoOriginal:n.byteLength,tamanhoComprimido:r.bytes.byteLength,taxa:K(n.byteLength,r.bytes.byteLength),economiaPercentual:q(n.byteLength,r.bytes.byteLength),modo:r.stats.mode,versao:a.version,checksumVerificado:a.checksumVerified,sha256:o,sha256Restaurado:s,roundTripOk:c,tempoCompressaoMs:r.stats.timeMs,tempoDescompressaoMs:a.timeMs,stats:r.stats,gzip:l}}async function X(e){let t=L(e),n=await U(t.bytes),r=null;try{r=te.decode(t.bytes)}catch{r=null}return{bytes:t.bytes,texto:r,tamanhoComprimido:e.byteLength,tamanhoOriginal:t.bytes.byteLength,modo:t.mode,versao:t.version,checksumVerificado:t.checksumVerified,sha256:n,tempoDescompressaoMs:t.timeMs,dicionarioEntradas:t.dictionaryCount,refDicionario:t.dictRefCount,refSequencia:t.seqRefCount,literais:t.literalCount}}async function Z(e){let t=performance.now();if(!P(e))return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:`desconhecido`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-t,codigoErro:`INVALID_MAGIC`,erro:`Formato inválido: cabeçalho CLD1 não encontrado.`};let n=e.byteLength>=5?e[4]:void 0,r=n===1||n===2?n:void 0;try{let n=L(e),r=await U(n.bytes);return{valido:n.version!==2||n.checksumVerified,estruturaValida:!0,checksumVerificado:n.checksumVerified,formato:`CLD1`,versao:n.version,modo:n.mode,tamanhoComprimido:e.byteLength,tamanhoOriginal:n.bytes.byteLength,sha256:r,tempoVerificacaoMs:performance.now()-t}}catch(n){return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:`CLD1`,versao:r,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-t,codigoErro:n instanceof i?n.code:`DECODE_ERROR`,erro:n instanceof Error?n.message:`Falha desconhecida ao verificar arquivo CLD1.`}}}function Q(e){if(e.byteOffset===0&&e.byteLength===e.buffer.byteLength&&e.buffer instanceof ArrayBuffer)return e.buffer;let t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function $(e,t=[]){self.postMessage(e,t)}self.onmessage=async e=>{let t=e.data;if(t&&typeof t.id==`number`)try{if(t.tipo===`comprimir`){$({id:t.id,tipo:`progresso`,fase:`comprimindo`});let e=await Y(new Uint8Array(t.buffer),{compararGzip:t.compararGzip}),n=[],r=Q(e.bytes),i;if(n.push(r),e.gzip){if(e.gzip.suportado&&e.gzip.bytes){$({id:t.id,tipo:`progresso`,fase:`gzip`});let r=Q(e.gzip.bytes);n.push(r),i={suportado:!0,buffer:r,tamanhoComprimido:e.gzip.tamanhoComprimido,taxa:e.gzip.taxa,economiaPercentual:e.gzip.economiaPercentual,tempoCompressaoMs:e.gzip.tempoCompressaoMs,tempoDescompressaoMs:e.gzip.tempoDescompressaoMs,sha256Restaurado:e.gzip.sha256Restaurado,roundTripOk:e.gzip.roundTripOk}}else i={suportado:!1,erro:e.gzip.erro}}$({id:t.id,tipo:`progresso`,fase:`verificando`}),$({id:t.id,tipo:`resultado-comprimir`,payload:{buffer:r,tamanhoOriginal:e.tamanhoOriginal,tamanhoComprimido:e.tamanhoComprimido,taxa:e.taxa,economiaPercentual:e.economiaPercentual,modo:e.modo,versao:e.versao,checksumVerificado:e.checksumVerificado,sha256:e.sha256,sha256Restaurado:e.sha256Restaurado,roundTripOk:e.roundTripOk,tempoCompressaoMs:e.tempoCompressaoMs,tempoDescompressaoMs:e.tempoDescompressaoMs,stats:e.stats,gzip:i}},n);return}if(t.tipo===`descomprimir`){$({id:t.id,tipo:`progresso`,fase:`descomprimindo`});let e=await X(new Uint8Array(t.buffer)),n=Q(e.bytes);$({id:t.id,tipo:`resultado-descomprimir`,payload:{buffer:n,texto:e.texto,tamanhoComprimido:e.tamanhoComprimido,tamanhoOriginal:e.tamanhoOriginal,modo:e.modo,versao:e.versao,checksumVerificado:e.checksumVerificado,sha256:e.sha256,tempoDescompressaoMs:e.tempoDescompressaoMs,dicionarioEntradas:e.dicionarioEntradas,refDicionario:e.refDicionario,refSequencia:e.refSequencia,literais:e.literais}},[n]);return}if(t.tipo===`verificar`){$({id:t.id,tipo:`progresso`,fase:`verificando`});let e=await Z(new Uint8Array(t.buffer));$({id:t.id,tipo:`resultado-verificar`,payload:e})}}catch(e){$({id:t.id,tipo:`erro`,codigo:e instanceof i?e.code:`WORKER_ERRO`,mensagem:e instanceof Error?e.message:`Erro inesperado durante o processamento no Web Worker.`})}}})();'}var v="Verifique se a política CSP permite `worker-src blob:` (o worker é carregado via Blob URL embutida no bundle).";function y(e){if(typeof Worker>`u`)throw new x(`WORKER_INDISPONIVEL`,`Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.`);let t=e??_();if(t.length===0)throw new x(`WORKER_ERRO`,`Código do Web Worker embutido ausente neste bundle. ${v}`);if(typeof Blob>`u`||typeof URL>`u`||typeof URL.createObjectURL!=`function`)throw new x(`WORKER_ERRO`,`Blob URL não está disponível neste ambiente para iniciar o Web Worker. ${v}`);let n=new Blob([t],{type:`text/javascript`}),r=URL.createObjectURL(n),i=!1,a=()=>{i||(i=!0,URL.revokeObjectURL(r))};try{let e=new Worker(r),t=e.terminate.bind(e);return e.terminate=()=>{a(),t()},e}catch(e){throw a(),new x(`WORKER_ERRO`,`Falha ao iniciar o Web Worker embutido. ${v}${e instanceof Error&&e.message?` Detalhe: ${e.message}`:``}`)}}function b(){return y()}var re=(0,c.createContext)(void 0),x=class e extends Error{constructor(t,n){super(n),this.name=`WidgetWorkerError`,this.code=t,Object.setPrototypeOf(this,e.prototype)}};function S(e){let t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function ie(e){return e.byteLength>=4&&e[0]===67&&e[1]===76&&e[2]===68&&e[3]===49}var ae=class{constructor(e){this.worker=null,this.nextId=1,this.pending=new Map,this.workerFactory=e}ensureWorker(){if(this.worker)return this.worker;if(typeof Worker>`u`)throw new x(`WORKER_INDISPONIVEL`,`Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.`);let e=this.workerFactory?this.workerFactory():b();return e.onmessage=e=>{let t=e.data;if(!t||typeof t.id!=`number`)return;let n=this.pending.get(t.id);n&&(t.tipo===`progresso`?n.onProgress?.(t.fase):(this.pending.delete(t.id),t.tipo===`erro`?n.reject(new x(t.codigo,t.mensagem)):n.resolve(t)))},e.onerror=e=>{let t=e.message&&e.message.trim().length>0?e.message.trim():`Falha inesperada na execução do Web Worker.`,n=/worker-src\s+'self'\s+blob:/i.test(t)?t:`${t} Verifique se a política CSP do hospedeiro permite \`worker-src 'self' blob:\` (caso contrário, o navegador pode bloquear o Web Worker).`;this.resetWorker(new x(`WORKER_ERRO`,n))},e.onmessageerror=()=>{this.resetWorker(new x(`WORKER_ERRO`,`Não foi possível desserializar a resposta do Web Worker.`))},this.worker=e,e}resetWorker(e){let t=this.worker;this.worker=null,t&&t.terminate();let n=Array.from(this.pending.values());this.pending.clear();for(let t of n)t.reject(e)}send(e,t,n){let r=this.ensureWorker();return new Promise((i,a)=>{this.pending.set(e.id,{resolve:i,reject:a,onProgress:n});try{r.postMessage(e,t)}catch(t){this.pending.delete(e.id),a(new x(`WORKER_ERRO`,t instanceof Error?t.message:`Falha ao enviar dados para o Web Worker.`))}})}async comprimir(e,t,n){let r=this.nextId++,i=S(e),a=await this.send({id:r,tipo:`comprimir`,buffer:i,compararGzip:t},[i],n);if(a.tipo!==`resultado-comprimir`)throw new x(`WORKER_ERRO`,`Resposta inesperada do Web Worker para compressão.`);return a.payload}async descomprimir(e,t){let n=this.nextId++,r=S(e),i=await this.send({id:n,tipo:`descomprimir`,buffer:r},[r],t);if(i.tipo!==`resultado-descomprimir`)throw new x(`WORKER_ERRO`,`Resposta inesperada do Web Worker para descompressão.`);return i.payload}async verificar(e,t){let n=this.nextId++,r=S(e),i=await this.send({id:n,tipo:`verificar`,buffer:r},[r],t);if(i.tipo!==`resultado-verificar`)throw new x(`WORKER_ERRO`,`Resposta inesperada do Web Worker para verificação.`);return i.payload}cancelar(){(this.worker||this.pending.size!==0)&&this.resetWorker(new x(`OPERACAO_CANCELADA`,`Operação cancelada pelo usuário.`))}destruir(){this.cancelar()}},oe=new TextEncoder,se=new TextDecoder(`utf-8`,{fatal:!0});function C(e,t,n=0){return e.toLocaleString(t,{minimumFractionDigits:n,maximumFractionDigits:n})}function w(e,t){if(e<1024)return`${C(e,t)} B`;let n=e/1024;return n<1024?`${C(n,t,2)} KB`:`${C(n/1024,t,2)} MB`}function T(e,t){return e<.01?t===`en`?`< 0.01 ms`:`< 0,01 ms`:`${C(e,t,2)} ms`}function E(e,t,n){return e===0||t===0?`—`:`${C(e/t,n,2)}x`}function ce(e){let t=e.lastIndexOf(`.`);return t<=0?e:e.slice(0,t)}function le(e,t,n=!1){if(t===`raw`){let t=e.lastIndexOf(`.`);if(t>0){let n=e.slice(t).toLowerCase();if(n!==`.txt`&&n!==`.json`)return e.slice(t)}return`.bin`}if(n&&t===`json`)return`.json`;let r=e.lastIndexOf(`.`);return r>0?e.slice(r):t===`json`?`.json`:`.txt`}function ue(e){return e===`json`?`application/json;charset=utf-8`:e===`raw`?`application/octet-stream`:`text/plain;charset=utf-8`}function D({tema:e=`auto`,idioma:i=`pt-BR`,limiteBytes:a=g,mostrarGzip:l=!0,onResultado:t,className:n}){let o=(0,c.useMemo)(()=>te(i),[i]),s=(0,c.useMemo)(()=>ne(a),[a]),r=(0,c.useId)(),f=(0,c.useId)(),[m,h]=(0,c.useState)(``),[_,v]=(0,c.useState)(o.origemTextoColado),[y,b]=(0,c.useState)(null),[S,D]=(0,c.useState)(null),[O,k]=(0,c.useState)(null),[A,j]=(0,c.useState)(`vazio`),[M,N]=(0,c.useState)(`iniciando`),[P,F]=(0,c.useState)(!1),[I,L]=(0,c.useState)(null),[de,R]=(0,c.useState)(null),[z,B]=(0,c.useState)(null),[V,H]=(0,c.useState)(null),[et,tt]=(0,c.useState)(null),nt=(0,c.useContext)(re),U=(0,c.useRef)(null),rt=(0,c.useRef)(null),it=(0,c.useRef)(null),W=(0,c.useRef)(null),at=(0,c.useRef)(t);at.current=t;let ot=()=>(U.current||=new ae(nt),U.current);(0,c.useEffect)(()=>()=>{W.current&&clearTimeout(W.current),U.current?.destruir(),U.current=null},[]);let[G,st]=(0,c.useState)({bytes:0,exceeded:!1});(0,c.useEffect)(()=>{if(y)return;if(m.length<=4096){let e=d(m,s);st({bytes:e.bytes,exceeded:e.exceeded});return}let e=setTimeout(()=>{let e=d(m,s);st({bytes:e.bytes,exceeded:e.exceeded})},150);return()=>clearTimeout(e)},[m,y,s]);let K=(0,c.useMemo)(()=>y?{bytes:y.byteLength,chars:m.length,exceedsLimit:y.byteLength>s}:{bytes:G.bytes,chars:m.length,exceedsLimit:G.exceeded},[m,y,s,G]),q=e=>e instanceof x?e.code===`WORKER_INDISPONIVEL`?o.erroWorkerIndisponivel:e.code===`OPERACAO_CANCELADA`?o.erroCancelado:e.code===`LIMITE_EXCEDIDO`||e.code===`INPUT_LIMIT_EXCEEDED`?o.avisoLimiteUltrapassado(w(s,i)):e.message||o.erroGenerico:e instanceof Error&&e.message?e.message:o.erroGenerico,J=async(e,t,n)=>{if(e.byteLength>s)j(`erro`),k(o.avisoLimiteUltrapassado(w(s,i)));else{j(`processando`),N(`iniciando`),k(null),H(null);try{let r=await ot().comprimir(e,l,e=>N(e)),i=new Uint8Array(r.buffer),a=r.gzip?r.gzip.suportado&&r.gzip.buffer?{suportado:!0,bytes:new Uint8Array(r.gzip.buffer),tamanhoComprimido:r.gzip.tamanhoComprimido,taxa:r.gzip.taxa,economiaPercentual:r.gzip.economiaPercentual,tempoCompressaoMs:r.gzip.tempoCompressaoMs,tempoDescompressaoMs:r.gzip.tempoDescompressaoMs,sha256Restaurado:r.gzip.sha256Restaurado,roundTripOk:r.gzip.roundTripOk}:{suportado:!1,erro:r.gzip.erro}:void 0,o={operacao:`comprimir`,nomeArquivo:t,bytes:i,tamanhoOriginal:r.tamanhoOriginal,tamanhoComprimido:r.tamanhoComprimido,taxa:r.taxa,economiaPercentual:r.economiaPercentual,modo:r.modo,versao:r.versao,checksumVerificado:r.checksumVerificado,sha256:r.sha256,sha256Restaurado:r.sha256Restaurado,roundTripOk:r.roundTripOk,tempoCompressaoMs:r.tempoCompressaoMs,tempoDescompressaoMs:r.tempoDescompressaoMs,stats:r.stats,gzip:a},s=n;if(s===null&&r.modo!==`raw`)try{s=se.decode(e)}catch{s=null}R(e),B(s),L(o),j(`sucesso`),at.current?.(o)}catch(e){j(`erro`),L(null),R(null),B(null),k(q(e))}}},ct=async(e,t)=>{j(`processando`),N(`descomprimindo`),k(null),L(null),R(null),B(null);try{let n=await ot().descomprimir(e,e=>N(e));H({nomeArquivo:t,bytes:new Uint8Array(n.buffer),texto:n.texto,tamanhoComprimido:n.tamanhoComprimido,tamanhoOriginal:n.tamanhoOriginal,modo:n.modo,versao:n.versao,checksumVerificado:n.checksumVerificado,sha256:n.sha256,tempoDescompressaoMs:n.tempoDescompressaoMs,dicionarioEntradas:n.dicionarioEntradas,refDicionario:n.refDicionario,refSequencia:n.refSequencia,literais:n.literais}),j(`sucesso`)}catch(e){H(null),j(`erro`),k(q(e))}},lt=async()=>{if(!y&&m.length===0){j(`erro`),k(o.erroEntradaVazia);return}if(y){await J(y,_||o.origemTextoColado,S?null:m);return}if(d(m,s).exceeded){j(`erro`),k(o.avisoLimiteUltrapassado(w(s,i)));return}let e=oe.encode(m);await J(e,_||o.origemTextoColado,m)},ut=async e=>{if(k(null),D(null),H(null),e.size>s)j(`erro`),k(o.avisoLimiteUltrapassado(w(s,i)));else try{let t=new Uint8Array(await e.arrayBuffer());if(ie(t)){await ct(t,e.name);return}let n=``,r=!1;try{n=se.decode(t)}catch{r=!0,D(o.avisoBinario)}v(e.name),h(n),b(t),await J(t,e.name,r?null:n)}catch(e){j(`erro`),k(q(e))}},dt=async e=>{if(k(null),D(null),e.size>s)j(`erro`),k(o.avisoLimiteUltrapassado(w(s,i)));else try{let t=new Uint8Array(await e.arrayBuffer());await ct(t,e.name)}catch(e){j(`erro`),k(e instanceof Error?e.message:o.erroArquivoInvalido)}},en=()=>{U.current?.cancelar()},tn=()=>{A===`processando`&&U.current?.cancelar(),h(``),v(o.origemTextoColado),b(null),D(null),k(null),L(null),R(null),B(null),H(null),j(`vazio`)},nn=e=>{h(e),b(null),D(null),A===`erro`&&(k(null),j(I||V?`sucesso`:`vazio`)),_!==o.origemTextoColado&&v(o.origemTextoColado)},rn=e=>{e.preventDefault(),F(!1);let t=e.dataTransfer.files?.[0];t&&ut(t)},an=async(e,t)=>{try{await navigator.clipboard.writeText(t),tt(e),W.current&&clearTimeout(W.current),W.current=setTimeout(()=>tt(null),1500)}catch{}},Y=I!==null&&I.tamanhoOriginal>0&&I.tamanhoComprimido>I.tamanhoOriginal,X=I?Math.max(I.tamanhoOriginal,I.tamanhoComprimido,I.gzip?.tamanhoComprimido??0,1):1,Z=I?ce(I.nomeArquivo||`dados`):`dados`,Q=I?le(I.nomeArquivo||`dados`,I.modo,y===null):`.txt`,$=I?Math.max(I.stats.compressedBytes,1):1,on=n?`clw-root ${n}`:`clw-root`;return(0,u.jsxs)(`div`,{className:on,"data-clw-theme":e,lang:i,role:`region`,"aria-label":o.titulo,children:[(0,u.jsx)(`div`,{className:`clw-header`,children:(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`h2`,{className:`clw-title`,children:o.titulo}),(0,u.jsx)(`p`,{className:`clw-subtitle`,children:o.subtitulo})]})}),(0,u.jsxs)(`div`,{className:`clw-meta-row`,children:[(0,u.jsxs)(`div`,{className:`clw-meta-inline`,children:[(0,u.jsx)(`span`,{className:`clw-meta-name`,children:_}),(0,u.jsx)(`span`,{"aria-hidden":`true`,children:`·`}),(0,u.jsx)(`span`,{className:`clw-mono ${K.exceedsLimit?`clw-meta-over`:``}`,children:K.exceedsLimit?`> ${w(s,i)}`:`${C(K.bytes,i)} ${o.bytesUnidade}`}),(0,u.jsx)(`span`,{"aria-hidden":`true`,children:`·`}),(0,u.jsxs)(`span`,{className:`clw-mono`,children:[C(K.chars,i),` `,o.caracteresLabel]}),(0,u.jsx)(`span`,{"aria-hidden":`true`,children:`·`}),(0,u.jsxs)(`span`,{children:[o.limiteLabel,`: `,w(s,i)]}),(0,u.jsx)(`span`,{"aria-hidden":`true`,children:`·`}),(0,u.jsx)(`span`,{children:y?o.origemArquivoLocal:`UTF-8`})]}),(0,u.jsxs)(`div`,{className:`clw-toolbar`,children:[(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-sm`,onClick:()=>rt.current?.click(),disabled:A===`processando`,children:o.btnEnviarArquivo}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-ghost clw-btn-sm`,onClick:tn,disabled:A===`vazio`&&!y&&m.length===0&&!I&&!V,children:o.btnLimpar})]})]}),(0,u.jsx)(`input`,{ref:rt,type:`file`,accept:`.json,.txt,.log,.csv,.ndjson,.xml,.md,.cljson,application/json,text/plain`,className:`clw-hidden-input`,"aria-label":o.btnEnviarArquivo,onChange:e=>{let t=e.target.files?.[0];t&&ut(t),e.target.value=``}}),(0,u.jsx)(`input`,{ref:it,type:`file`,accept:`.cljson`,className:`clw-hidden-input`,"aria-label":o.btnAbrirCljson,onChange:e=>{let t=e.target.files?.[0];t&&dt(t),e.target.value=``}}),(0,u.jsxs)(`div`,{className:`clw-dropzone ${P?`clw-dropzone-active`:``}`,onDragOver:e=>{e.preventDefault(),F(!0)},onDragLeave:()=>F(!1),onDrop:rn,children:[(0,u.jsx)(`label`,{htmlFor:r,className:`clw-sr-only`,children:o.inputLabel}),(0,u.jsx)(`textarea`,{id:r,className:`clw-textarea`,value:m,onChange:e=>nn(e.target.value),spellCheck:!1,placeholder:o.inputPlaceholder,disabled:A===`processando`}),P&&(0,u.jsx)(`div`,{className:`clw-drop-overlay`,children:o.dropHint})]}),(0,u.jsxs)(`div`,{className:`clw-actions`,children:[(0,u.jsx)(`button`,{type:`button`,className:`clw-btn-link`,onClick:()=>it.current?.click(),disabled:A===`processando`,children:o.btnAbrirCljson}),(0,u.jsxs)(`div`,{className:`clw-toolbar`,children:[A===`processando`&&(0,u.jsx)(`button`,{type:`button`,className:`clw-btn`,onClick:en,children:o.btnCancelar}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-primary`,onClick:()=>void lt(),disabled:A===`processando`||!y&&m.length===0,children:o.btnComprimir})]})]}),S&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-warn`,role:`status`,"aria-live":`polite`,children:(0,u.jsx)(`span`,{children:S})}),(0,u.jsxs)(`div`,{id:f,"aria-live":A===`erro`?`assertive`:`polite`,children:[A===`processando`&&(0,u.jsxs)(`div`,{className:`clw-processing`,role:`status`,children:[(0,u.jsx)(`div`,{className:`clw-processing-top`,children:(0,u.jsx)(`span`,{children:o.estadoProcessando[M]})}),(0,u.jsx)(`div`,{className:`clw-progress-track`,"aria-hidden":`true`,children:(0,u.jsx)(`div`,{className:`clw-progress-bar`})})]}),A===`erro`&&O&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-error`,role:`alert`,children:(0,u.jsx)(`div`,{children:(0,u.jsx)(`p`,{className:`clw-banner-body`,children:O})})})]}),V&&(0,u.jsxs)(`div`,{className:`clw-decomp`,role:`region`,"aria-label":o.decompTitulo(V.nomeArquivo),children:[(0,u.jsxs)(`div`,{className:`clw-decomp-head`,children:[(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`h3`,{className:`clw-section-title`,children:o.decompTitulo(V.nomeArquivo)}),(0,u.jsx)(`p`,{className:`clw-note clw-num`,children:o.decompResumo(w(V.tamanhoComprimido,i),w(V.tamanhoOriginal,i),T(V.tempoDescompressaoMs,i),V.dicionarioEntradas)})]}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-ghost clw-btn-sm`,onClick:()=>{H(null),I||j(`vazio`)},"aria-label":o.decompFechar,children:`×`})]}),(0,u.jsxs)(`div`,{className:`clw-hash-row`,children:[(0,u.jsx)(`span`,{className:`clw-hash-label`,children:o.decompShaLabel}),(0,u.jsx)(`code`,{className:`clw-hash-value`,children:V.sha256})]}),(0,u.jsx)(`p`,{className:`clw-note`,children:V.checksumVerificado?o.notaChecksumV2:o.notaChecksumV1}),V.modo===`raw`&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-warn`,role:`status`,children:(0,u.jsx)(`span`,{children:o.decompBinarioNota})}),(0,u.jsx)(`div`,{className:`clw-downloads`,children:(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-primary clw-btn-sm`,onClick:()=>{let e=V.nomeArquivo.replace(/\.cljson$/i,``),t=le(V.nomeArquivo,V.modo);p(V.bytes,`${e}-restaurado${t}`,ue(V.modo))},children:o.btnBaixarRestaurado})}),V.texto===null?(0,u.jsx)(`p`,{className:`clw-note`,children:o.inspectorPreviaBinaria}):(0,u.jsxs)(`pre`,{className:`clw-preview`,children:[V.texto.slice(0,2e3),V.texto.length>2e3?`
${o.inspectorPreviaTruncada}`:``]})]}),A===`vazio`&&!I&&!V&&(0,u.jsxs)(`div`,{className:`clw-empty`,children:[(0,u.jsx)(`h3`,{className:`clw-empty-title`,children:o.estadoVazioTitulo}),(0,u.jsx)(`p`,{className:`clw-empty-text`,children:o.estadoVazioTexto})]}),I&&(0,u.jsxs)(`div`,{className:`clw-result`,"aria-live":`polite`,children:[(0,u.jsx)(`div`,{className:`clw-banner ${I.roundTripOk?`clw-banner-ok`:`clw-banner-error`}`,role:I.roundTripOk?`status`:`alert`,children:(0,u.jsxs)(`div`,{style:{width:`100%`},children:[(0,u.jsx)(`p`,{className:`clw-banner-title`,children:I.roundTripOk?o.seloIdentico:o.seloDivergente}),(0,u.jsx)(`p`,{className:`clw-banner-body`,children:I.roundTripOk?o.seloIdenticoDesc(I.tamanhoOriginal):o.seloDivergenteDesc}),(0,u.jsxs)(`div`,{className:`clw-hashes`,children:[(0,u.jsxs)(`div`,{className:`clw-hash-row`,children:[(0,u.jsx)(`span`,{className:`clw-hash-label`,children:o.hashOriginal}),(0,u.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,gap:8,minWidth:0},children:[(0,u.jsx)(`code`,{className:`clw-hash-value`,children:I.sha256}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-ghost clw-btn-sm`,onClick:()=>void an(`orig`,I.sha256),"aria-label":`${o.btnCopiarHash} ${o.hashOriginal}`,children:et===`orig`?o.hashCopiado:o.btnCopiarHash})]})]}),(0,u.jsxs)(`div`,{className:`clw-hash-row`,children:[(0,u.jsx)(`span`,{className:`clw-hash-label`,children:o.hashRestaurado}),(0,u.jsxs)(`div`,{style:{display:`flex`,alignItems:`center`,gap:8,minWidth:0},children:[(0,u.jsx)(`code`,{className:`clw-hash-value`,children:I.sha256Restaurado}),(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-ghost clw-btn-sm`,onClick:()=>void an(`rest`,I.sha256Restaurado),"aria-label":`${o.btnCopiarHash} ${o.hashRestaurado}`,children:et===`rest`?o.hashCopiado:o.btnCopiarHash})]})]})]})]})}),Y&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-warn`,role:`status`,children:(0,u.jsx)(`span`,{children:o.avisoCresceu})}),I.modo===`raw`&&(0,u.jsx)(`div`,{className:`clw-banner clw-banner-warn`,role:`status`,children:(0,u.jsx)(`span`,{children:o.avisoModoRaw})}),(0,u.jsxs)(`div`,{className:`clw-metrics-grid`,children:[(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsx)(`p`,{className:`clw-metric-label`,children:o.labelOriginal}),(0,u.jsx)(`p`,{className:`clw-metric-value`,children:w(I.tamanhoOriginal,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[C(I.tamanhoOriginal,i),` `,o.bytesUnidade,` ·`,` `,o.modos[I.modo]]})]}),(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsx)(`p`,{className:`clw-metric-label`,children:o.labelCld1}),(0,u.jsx)(`p`,{className:`clw-metric-value ${Y?`clw-metric-warn`:`clw-metric-accent`}`,children:w(I.tamanhoComprimido,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[C(I.tamanhoComprimido,i),` `,o.bytesUnidade]})]}),(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsxs)(`p`,{className:`clw-metric-label`,children:[o.labelTaxa,` · `,o.labelEconomia]}),(0,u.jsx)(`p`,{className:`clw-metric-value ${Y?`clw-metric-warn`:``}`,children:E(I.tamanhoOriginal,I.tamanhoComprimido,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[C(Math.abs(I.economiaPercentual),i,1),`%`,` `,I.economiaPercentual>=0?o.menor:o.maior]})]}),l&&(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsx)(`p`,{className:`clw-metric-label`,children:o.labelGzip}),I.gzip?.suportado&&I.gzip.tamanhoComprimido!==void 0?(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(`p`,{className:`clw-metric-value`,children:w(I.gzip.tamanhoComprimido,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[E(I.tamanhoOriginal,I.gzip.tamanhoComprimido,i),` `,`· `,C(Math.abs(I.gzip.economiaPercentual??0),i,1),`%`,` `,(I.gzip.economiaPercentual??0)>=0?o.menor:o.maior]})]}):(0,u.jsxs)(u.Fragment,{children:[(0,u.jsx)(`p`,{className:`clw-metric-value`,style:{fontSize:14},children:`—`}),(0,u.jsx)(`p`,{className:`clw-metric-sub`,children:I.gzip?.erro??o.gzipIndisponivel})]})]}),(0,u.jsxs)(`div`,{className:`clw-metric-cell`,children:[(0,u.jsx)(`p`,{className:`clw-metric-label`,children:o.labelTempo}),(0,u.jsx)(`p`,{className:`clw-metric-value`,children:T(I.tempoCompressaoMs+I.tempoDescompressaoMs,i)}),(0,u.jsxs)(`p`,{className:`clw-metric-sub`,children:[o.labelTempoComprimir,` `,T(I.tempoCompressaoMs,i),` ·`,` `,o.labelTempoAbrir,` `,T(I.tempoDescompressaoMs,i)]})]})]}),(0,u.jsxs)(`div`,{className:`clw-bars-box`,children:[(0,u.jsx)(`h3`,{className:`clw-section-title`,children:o.comparacaoTitulo}),(0,u.jsxs)(`div`,{className:`clw-bar-row`,children:[(0,u.jsxs)(`div`,{className:`clw-bar-header`,children:[(0,u.jsx)(`span`,{children:o.labelOriginal}),(0,u.jsxs)(`span`,{className:`clw-mono`,children:[C(I.tamanhoOriginal,i),` B`]})]}),(0,u.jsx)(`div`,{className:`clw-bar-track`,children:(0,u.jsx)(`div`,{className:`clw-bar-fill-orig`,style:{width:`${Math.max(I.tamanhoOriginal/X*100,I.tamanhoOriginal>0?.8:0)}%`}})})]}),(0,u.jsxs)(`div`,{className:`clw-bar-row`,children:[(0,u.jsxs)(`div`,{className:`clw-bar-header`,children:[(0,u.jsx)(`span`,{children:o.labelCld1}),(0,u.jsxs)(`span`,{className:`clw-mono`,children:[C(I.tamanhoComprimido,i),` B`]})]}),(0,u.jsx)(`div`,{className:`clw-bar-track`,children:(0,u.jsx)(`div`,{className:`clw-bar-fill-cld1`,style:{width:`${Math.max(I.tamanhoComprimido/X*100,I.tamanhoComprimido>0?.8:0)}%`}})})]}),l&&I.gzip?.suportado&&I.gzip.tamanhoComprimido!==void 0&&(0,u.jsxs)(`div`,{className:`clw-bar-row`,children:[(0,u.jsxs)(`div`,{className:`clw-bar-header`,children:[(0,u.jsx)(`span`,{children:o.labelGzip}),(0,u.jsxs)(`span`,{className:`clw-mono`,children:[C(I.gzip.tamanhoComprimido,i),` B`]})]}),(0,u.jsx)(`div`,{className:`clw-bar-track`,children:(0,u.jsx)(`div`,{className:`clw-bar-fill-gzip`,style:{width:`${Math.max(I.gzip.tamanhoComprimido/X*100,I.gzip.tamanhoComprimido>0?.8:0)}%`}})})]})]}),(0,u.jsxs)(`div`,{className:`clw-downloads`,children:[(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-primary clw-btn-sm`,onClick:()=>p(I.bytes,`${Z}.cljson`,`application/octet-stream`),children:o.btnBaixarCljson}),de&&(0,u.jsxs)(`button`,{type:`button`,className:`clw-btn clw-btn-sm`,onClick:()=>p(de,`${Z}-restaurado${Q}`,ue(I.modo)),children:[o.btnBaixarRestaurado,` (`,Q,`)`]}),l&&I.gzip?.suportado&&I.gzip.bytes&&(0,u.jsx)(`button`,{type:`button`,className:`clw-btn clw-btn-sm`,onClick:()=>p(I.gzip.bytes,`${Z}${Q}.gz`,`application/gzip`),children:o.btnBaixarGzip})]}),(0,u.jsxs)(`details`,{className:`clw-inspector`,children:[(0,u.jsxs)(`summary`,{className:`clw-inspector-summary`,children:[(0,u.jsx)(`span`,{children:o.inspectorTitulo}),(0,u.jsxs)(`span`,{className:`clw-mono`,style:{fontWeight:500,fontSize:12},children:[I.stats.dictionaryCount,` · `,w(I.stats.dictionaryBytes,i)]})]}),(0,u.jsxs)(`div`,{className:`clw-inspector-body`,children:[(0,u.jsxs)(`div`,{className:`clw-bar-track`,"aria-hidden":`true`,children:[(0,u.jsx)(`div`,{className:`clw-bar-fill-hdr`,style:{width:`${I.stats.headerBytes/$*100}%`}}),(0,u.jsx)(`div`,{className:`clw-bar-fill-dict`,style:{width:`${I.stats.dictionaryBytes/$*100}%`}}),(0,u.jsx)(`div`,{className:`clw-bar-fill-stream`,style:{width:`${I.stats.streamBytes/$*100}%`}})]}),(0,u.jsxs)(`div`,{className:`clw-inspector-stats`,children:[(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:o.inspectorCabecalho}),(0,u.jsxs)(`span`,{className:`clw-stat-value`,children:[C(I.stats.headerBytes,i),` B`]})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:o.inspectorDicionario}),(0,u.jsxs)(`span`,{className:`clw-stat-value`,children:[C(I.stats.dictionaryBytes,i),` B`]})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:o.inspectorFluxo}),(0,u.jsxs)(`span`,{className:`clw-stat-value`,children:[C(I.stats.streamBytes,i),` B`]})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:o.inspectorRefDict}),(0,u.jsx)(`span`,{className:`clw-stat-value`,children:C(I.stats.dictRefCount,i)})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:o.inspectorRefSeq}),(0,u.jsx)(`span`,{className:`clw-stat-value`,children:C(I.stats.seqRefCount,i)})]}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`span`,{className:`clw-stat-label`,children:o.inspectorLiterais}),(0,u.jsx)(`span`,{className:`clw-stat-value`,children:C(I.stats.literalCount,i)})]})]}),I.stats.topEntries.length>0?(0,u.jsx)(`div`,{className:`clw-table-wrap`,children:(0,u.jsxs)(`table`,{className:`clw-table`,children:[(0,u.jsx)(`thead`,{children:(0,u.jsxs)(`tr`,{children:[(0,u.jsx)(`th`,{children:o.inspectorTabelaIndice}),(0,u.jsx)(`th`,{children:o.inspectorTabelaToken}),(0,u.jsx)(`th`,{className:`clw-table-num`,children:o.inspectorTabelaOcorrencias}),(0,u.jsx)(`th`,{className:`clw-table-num`,children:o.inspectorTabelaEconomia})]})}),(0,u.jsx)(`tbody`,{children:I.stats.topEntries.slice(0,15).map(e=>(0,u.jsxs)(`tr`,{children:[(0,u.jsxs)(`td`,{className:`clw-mono`,children:[`#`,e.id]}),(0,u.jsx)(`td`,{children:(0,u.jsx)(`code`,{className:`clw-token-code`,children:ee(e.token)})}),(0,u.jsx)(`td`,{className:`clw-table-num`,children:C(e.count,i)}),(0,u.jsxs)(`td`,{className:`clw-table-num`,children:[C(e.savedBytes,i),` B`]})]},e.id))})]})}):(0,u.jsx)(`p`,{className:`clw-note`,children:o.inspectorSemEntradas}),(0,u.jsxs)(`div`,{children:[(0,u.jsx)(`p`,{className:`clw-section-title`,style:{marginBottom:6},children:o.inspectorPrevia}),z===null?(0,u.jsx)(`p`,{className:`clw-note`,children:o.inspectorPreviaBinaria}):(0,u.jsxs)(`pre`,{className:`clw-preview`,children:[z.slice(0,2e3),z.length>2e3?`
${o.inspectorPreviaTruncada}`:``]})]})]})]}),(0,u.jsx)(`p`,{className:`clw-note`,children:I.checksumVerificado===!1||I.versao===1?o.notaChecksumV1:o.notaChecksumV2})]}),(0,u.jsx)(`div`,{className:`clw-footer`,children:o.notaEscopoRodape})]})}function O(){return`:host { all: initial; display: block; }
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

@media (prefers-reduced-motion: reduce) {
  .clw-progress-bar {
    animation: none;
    width: 100%;
    opacity: 0.65;
  }
  .clw-btn,
  .clw-dropzone {
    transition: none;
  }
}
`}function k(e){if(typeof e==`string`){let t=document.querySelector(e);if(!t||!(t instanceof HTMLElement))throw Error(`Elemento alvo não encontrado para CompressorWidget.mount("${e}").`);return t}if(e instanceof HTMLElement)return e;throw Error(`Alvo inválido para CompressorWidget.mount: informe um seletor CSS ou HTMLElement.`)}var A=new WeakMap,j=0;function M(e,t={}){let n=k(e),r=A.get(n);r&&r.destroy();let i=n.shadowRoot??n.attachShadow({mode:`open`}),a=document.createElement(`style`);a.setAttribute(`data-clw-style`,`true`),a.textContent=O();let o=document.createElement(`div`);o.setAttribute(`data-clw-mount`,`true`),i.appendChild(a),i.appendChild(o);let s=++j,u=new Set;typeof t.onResultado==`function`&&u.add(t.onResultado);let d=e=>{for(let t of Array.from(u))t(e)},ee=()=>y(),f=(0,l.createRoot)(o,{identifierPrefix:`clw-embed-${s}-`});f.render(c.default.createElement(re.Provider,{value:ee},c.default.createElement(D,{tema:t.tema??`auto`,idioma:t.idioma??`pt-BR`,limiteBytes:t.limiteBytes??8388608,mostrarGzip:t.mostrarGzip??!0,className:t.className,onResultado:d})));let p=!1,m=()=>{p||(p=!0,u.clear(),f.unmount(),o.parentNode===i&&i.removeChild(o),a.parentNode===i&&i.removeChild(a),A.get(n)?.destroy===m&&A.delete(n))};return A.set(n,{destroy:m}),{destroy:m,onResultado:e=>{p||typeof e!=`function`||u.add(e)}}}var N={mount:M};typeof window<`u`&&(window.CompressorWidget=N),exports.CompressorWidgetAPI=N,exports.mount=M;