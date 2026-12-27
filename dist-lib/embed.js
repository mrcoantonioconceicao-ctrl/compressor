import e, { createContext as t, useContext as n, useEffect as r, useId as i, useMemo as a, useRef as o, useState as s } from "react";
import { createRoot as c } from "react-dom/client";
import { Fragment as l, jsx as u, jsxs as d } from "react/jsx-runtime";
// src/core/hash.ts
function f(e, t) {
	if (t !== void 0 && e.length > t) return {
		bytes: e.length,
		exceeded: !0
	};
	let n = 0;
	for (let r = 0; r < e.length; r++) {
		let i = e.charCodeAt(r);
		if (i <= 127) n += 1;
		else if (i <= 2047) n += 2;
		else if (i >= 55296 && i <= 56319) {
			if (r + 1 < e.length) {
				let t = e.charCodeAt(r + 1);
				t >= 56320 && t <= 57343 ? (n += 4, r++) : n += 3;
			} else n += 3;
		} else n += 3;
		if (t !== void 0 && n > t) return {
			bytes: n,
			exceeded: !0
		};
	}
	return {
		bytes: n,
		exceeded: !1
	};
}
function p(e, t, n = "application/octet-stream") {
	let r = function(e) {
		let t = e.replace(/[\u0000-\u001f\u007f]/g, "").replace(/[\\/]/g, "_").replace(/[:*?"<>|]/g, "_").replace(/\.\.+/g, ".").replace(/^[\s.]+|[\s.]+$/g, "").slice(0, 120);
		return t.length > 0 ? t : "arquivo";
	}(t), i = new Uint8Array(e.byteLength);
	i.set(e);
	let a = new Blob([i.buffer], { type: n }), o = URL.createObjectURL(a), s = !1, c = () => {
		s || (s = !0, URL.revokeObjectURL(o), window.removeEventListener("pagehide", c));
	};
	window.addEventListener("pagehide", c, { once: !0 });
	let l = document.createElement("a");
	l.href = o, l.download = r, l.rel = "noopener";
	try {
		document.body.appendChild(l), l.click();
	} finally {
		l.parentNode && l.parentNode.removeChild(l), setTimeout(c, 250);
	}
}
// src/widget/i18n.ts
var m = {
	titulo: "Compressor Lossless",
	subtitulo: "Processamento local em Web Worker · sem envio de dados para servidores.",
	inputLabel: "Texto ou JSON para comprimir",
	inputPlaceholder: "Cole aqui seu JSON ou texto repetitivo, ou arraste um arquivo .json, .txt ou .cljson…",
	dropHint: "Solte o arquivo para processar no Web Worker",
	btnEnviarArquivo: "Enviar arquivo",
	btnAbrirCljson: "Abrir .cljson",
	btnLimpar: "Limpar",
	btnComprimir: "Comprimir e verificar",
	btnCancelar: "Cancelar",
	btnBaixarCljson: "Baixar .cljson",
	btnBaixarRestaurado: "Baixar restaurado",
	btnBaixarGzip: "Baixar .gz",
	btnCopiarHash: "Copiar hash",
	hashCopiado: "Copiado",
	bytesUnidade: "bytes",
	caracteresLabel: "caracteres",
	limiteLabel: "limite",
	origemTextoColado: "texto-colado.txt",
	origemArquivoLocal: "arquivo local",
	estadoVazioTitulo: "Nenhuma medição executada ainda",
	estadoVazioTexto: "Cole um JSON/texto ou envie um arquivo para comprimir em segundo plano, comparar com gzip e conferir integridade bit a bit via SHA-256. Arquivos já comprimidos (JPEG, PNG, MP4, ZIP) não encolhem.",
	estadoProcessando: {
		iniciando: "Iniciando Web Worker…",
		comprimindo: "Comprimindo em segundo plano (CLD1)…",
		descomprimindo: "Descomprimindo arquivo .cljson…",
		verificando: "Verificando integridade SHA-256…",
		gzip: "Comparando com gzip nativo…"
	},
	seloIdentico: "Integridade SHA-256: idêntico",
	seloDivergente: "Integridade SHA-256: divergente",
	seloIdenticoDesc: (e) => `Todos os ${e.toLocaleString("pt-BR")} bytes restaurados correspondem exatamente ao original.`,
	seloDivergenteDesc: "Os bytes restaurados divergiram do original na verificação bit a bit.",
	hashOriginal: "Original",
	hashRestaurado: "Restaurado",
	labelOriginal: "Original",
	labelCld1: "CLD1 (.cljson)",
	labelGzip: "Gzip (nativo)",
	labelTaxa: "Taxa",
	labelEconomia: "Economia",
	labelTempo: "Tempo total",
	labelTempoComprimir: "Comprimir",
	labelTempoAbrir: "Abrir",
	gzipIndisponivel: "Indisponível neste ambiente",
	menor: "menor",
	maior: "maior",
	modos: {
		json: "modo JSON",
		text: "modo texto",
		raw: "modo bruto"
	},
	avisoCresceu: "Esta entrada ficou maior após compressão (taxa < 1x). Em arquivos pequenos, aleatórios ou já comprimidos, o cabeçalho e o dicionário custam mais bytes que a repetição eliminada.",
	avisoBinario: "O arquivo selecionado não é UTF-8 válido. Ele será mantido intacto em modo bruto e baixado com extensão .bin para preservar cada bit.",
	avisoModoRaw: "Processado em modo bruto (bytes não UTF-8 ou já comprimidos). Nenhum ganho de tamanho é esperado para formatos como JPEG, PNG, MP4, ZIP ou gzip.",
	notaChecksumV1: "Nota CLD1 v1: o arquivo binário não embute checksum interno — guarde o SHA-256 original acima para validar integridade futura.",
	avisoLimiteUltrapassado: (e) => `A entrada excede o limite configurado (${e}). Reduza o arquivo ou aumente limiteBytes.`,
	erroEntradaVazia: "Cole um texto ou envie um arquivo antes de comprimir.",
	erroWorkerIndisponivel: "Web Workers não estão disponíveis neste ambiente. A compressão foi recusada para não congelar a página.",
	erroCancelado: "Operação cancelada pelo usuário.",
	erroGenerico: "Não foi possível concluir a operação no Web Worker.",
	erroArquivoInvalido: "Arquivo .cljson inválido ou corrompido.",
	inspectorTitulo: "Inspetor de dicionário (resumo)",
	inspectorCabecalho: "Cabeçalho",
	inspectorDicionario: "Dicionário",
	inspectorFluxo: "Fluxo codificado",
	inspectorRefDict: "Ref. dicionário",
	inspectorRefSeq: "Ref. sequência",
	inspectorLiterais: "Literais diretos",
	inspectorSemEntradas: "Nenhum token repetido gerou economia líquida suficiente para entrar no dicionário.",
	inspectorTabelaIndice: "#",
	inspectorTabelaToken: "Token",
	inspectorTabelaOcorrencias: "Ocorr.",
	inspectorTabelaEconomia: "Economia",
	inspectorPrevia: "Prévia do texto restaurado",
	inspectorPreviaBinaria: "Conteúdo binário não UTF-8. Use “Baixar restaurado” para obter o arquivo .bin intacto.",
	inspectorPreviaTruncada: "… (prévia truncada em 2.000 caracteres)",
	decompTitulo: (e) => `Arquivo descomprimido: ${e}`,
	decompResumo: (e, t, n, r) => `${e} → ${t} · abertura em ${n} · ${r} entradas no dicionário`,
	decompFechar: "Fechar painel de descompressão",
	decompShaLabel: "SHA-256 do arquivo restaurado",
	decompBinarioNota: "Arquivo restaurado em modo bruto (binário não UTF-8). Será baixado com extensão .bin.",
	comparacaoTitulo: "Comparação proporcional de tamanho",
	notaEscopoRodape: "Zero rede · zero telemetria · zero storage · execução em Web Worker"
}, h = {
	titulo: "Lossless Compressor",
	subtitulo: "Local Web Worker processing · no data ever leaves your browser.",
	inputLabel: "Text or JSON to compress",
	inputPlaceholder: "Paste repetitive JSON or text here, or drop a .json, .txt or .cljson file…",
	dropHint: "Drop file to process in Web Worker",
	btnEnviarArquivo: "Upload file",
	btnAbrirCljson: "Open .cljson",
	btnLimpar: "Clear",
	btnComprimir: "Compress & verify",
	btnCancelar: "Cancel",
	btnBaixarCljson: "Download .cljson",
	btnBaixarRestaurado: "Download restored",
	btnBaixarGzip: "Download .gz",
	btnCopiarHash: "Copy hash",
	hashCopiado: "Copied",
	bytesUnidade: "bytes",
	caracteresLabel: "characters",
	limiteLabel: "limit",
	origemTextoColado: "pasted-text.txt",
	origemArquivoLocal: "local file",
	estadoVazioTitulo: "No measurement yet",
	estadoVazioTexto: "Paste JSON/text or upload a file to compress off the main thread, compare against gzip, and verify bit-exact integrity via SHA-256. Already-compressed files (JPEG, PNG, MP4, ZIP) do not shrink.",
	estadoProcessando: {
		iniciando: "Starting Web Worker…",
		comprimindo: "Compressing in background (CLD1)…",
		descomprimindo: "Decompressing .cljson file…",
		verificando: "Verifying SHA-256 integrity…",
		gzip: "Comparing with native gzip…"
	},
	seloIdentico: "SHA-256 integrity: identical",
	seloDivergente: "SHA-256 integrity: mismatch",
	seloIdenticoDesc: (e) => `All ${e.toLocaleString("en-US")} restored bytes match the original bit for bit.`,
	seloDivergenteDesc: "The restored bytes diverged from the original in the bit-exact check.",
	hashOriginal: "Original",
	hashRestaurado: "Restored",
	labelOriginal: "Original",
	labelCld1: "CLD1 (.cljson)",
	labelGzip: "Gzip (native)",
	labelTaxa: "Ratio",
	labelEconomia: "Savings",
	labelTempo: "Total time",
	labelTempoComprimir: "Compress",
	labelTempoAbrir: "Decode",
	gzipIndisponivel: "Unavailable in this environment",
	menor: "smaller",
	maior: "larger",
	modos: {
		json: "JSON mode",
		text: "text mode",
		raw: "raw mode"
	},
	avisoCresceu: "This input grew after compression (ratio < 1x). On small, random, or already-compressed files, header and dictionary overhead exceed any removed repetition.",
	avisoBinario: "The selected file is not valid UTF-8. It will be kept intact in raw mode and downloaded with a .bin extension to preserve every bit.",
	avisoModoRaw: "Processed in raw mode (non-UTF-8 or already-compressed bytes). No size reduction is expected for formats like JPEG, PNG, MP4, ZIP or gzip.",
	notaChecksumV1: "CLD1 v1 note: the binary container has no embedded checksum — keep the original SHA-256 above to validate future integrity.",
	avisoLimiteUltrapassado: (e) => `Input exceeds the configured limit (${e}). Choose a smaller file or increase limiteBytes.`,
	erroEntradaVazia: "Paste text or upload a file before compressing.",
	erroWorkerIndisponivel: "Web Workers are unavailable in this environment. Compression was refused to avoid freezing the page.",
	erroCancelado: "Operation cancelled by user.",
	erroGenerico: "Could not complete the operation in the Web Worker.",
	erroArquivoInvalido: "Invalid or corrupted .cljson file.",
	inspectorTitulo: "Dictionary inspector (summary)",
	inspectorCabecalho: "Header",
	inspectorDicionario: "Dictionary",
	inspectorFluxo: "Encoded stream",
	inspectorRefDict: "Dict refs",
	inspectorRefSeq: "Seq refs",
	inspectorLiterais: "Literals",
	inspectorSemEntradas: "No repeated token achieved enough net savings to enter the dictionary.",
	inspectorTabelaIndice: "#",
	inspectorTabelaToken: "Token",
	inspectorTabelaOcorrencias: "Count",
	inspectorTabelaEconomia: "Saved",
	inspectorPrevia: "Restored text preview",
	inspectorPreviaBinaria: "Non-UTF-8 binary content. Use “Download restored” to save the intact .bin file.",
	inspectorPreviaTruncada: "… (preview truncated at 2,000 characters)",
	decompTitulo: (e) => `Decompressed file: ${e}`,
	decompResumo: (e, t, n, r) => `${e} → ${t} · opened in ${n} · ${r} dictionary entries`,
	decompFechar: "Close decompression panel",
	decompShaLabel: "SHA-256 of restored file",
	decompBinarioNota: "Restored in raw mode (non-UTF-8 binary). Will download with a .bin extension.",
	comparacaoTitulo: "Proportional size comparison",
	notaEscopoRodape: "Zero network · zero telemetry · zero storage · runs in Web Worker"
}, 
// src/widget/protocol.ts
ee = 8388608, g = "Verifique se a política CSP permite `worker-src blob:` (o worker é carregado via Blob URL embutida no bundle).";
function _(e) {
	if (typeof Worker > "u") throw new v("WORKER_INDISPONIVEL", "Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.");
	let t = e ?? "(function(){var e=Object.freeze({MAX_DECODED_BYTES:67108864,MAX_DICT_ENTRIES:65536,MAX_TOKEN_BYTES:1048576,MAX_TOTAL_TOKENS:2e6,MAX_SEQ_LEN:65536,MAX_VARINT_BYTES:5,MAX_SEQ_WINDOW:4096}),t=class e extends Error{constructor(t,n){super(n),this.name=`CodecSecurityError`,this.code=t,Object.setPrototypeOf(this,e.prototype)}},n=new Uint8Array([67,76,68,49]),r=1,i=0,a=1,o=2,s=127,c=16511,l=32,u=224,d=225,f=226,p=e.MAX_SEQ_WINDOW,m=12,h=3,g=new TextEncoder,_=new TextDecoder(`utf-8`,{fatal:!0}),v=class{constructor(e=1024){this.len=0,this.buf=new Uint8Array(Math.max(64,e))}get length(){return this.len}ensure(e){let t=this.len+e;if(t<=this.buf.length)return;let n=this.buf.length*2;for(;n<t;)n*=2;let r=new Uint8Array(n);r.set(this.buf.subarray(0,this.len),0),this.buf=r}writeByte(e){this.ensure(1),this.buf[this.len++]=e&255}writeBytes(e){e.length!==0&&(this.ensure(e.length),this.buf.set(e,this.len),this.len+=e.length)}writeVarint(n){if(!Number.isInteger(n)||n<0||n>0xffffffff)throw new t(`VARINT_OUT_OF_RANGE`,`Valor varint fora do intervalo uint32.`);let r=n>>>0;for(this.ensure(e.MAX_VARINT_BYTES);r>=128;)this.buf[this.len++]=r&127|128,r>>>=7;this.buf[this.len++]=r}toUint8Array(){return this.buf.slice(0,this.len)}},y=class{constructor(e){this.buf=e,this.offset=0}get pos(){return this.offset}get remaining(){return this.buf.length-this.offset}readByte(){if(this.offset>=this.buf.length)throw new t(`TRUNCATED_INPUT`,`Fim inesperado do fluxo comprimido.`);return this.buf[this.offset++]}readSlice(e){if(!Number.isInteger(e)||e<0||e>this.remaining)throw new t(`TRUNCATED_INPUT`,`Dados truncados no arquivo comprimido.`);let n=this.buf.subarray(this.offset,this.offset+e);return this.offset+=e,n}readVarint(){let n=0,r=0;for(let i=0;i<e.MAX_VARINT_BYTES;i++){let a=this.readByte();if(i===e.MAX_VARINT_BYTES-1){if(a&128)throw new t(`VARINT_OVERFLOW`,`Varint excede o limite de 5 bytes.`);if(a&240)throw new t(`VARINT_OVERFLOW`,`Varint excede o limite de 32 bits sem sinal.`)}if(!(a&128)&&i>0&&a===0)throw new t(`VARINT_NON_CANONICAL`,`Varint não-canônico detectado (zeros à esquerda).`);if(n|=(a&127)<<r,!(a&128))return n>>>0;r+=7}throw new t(`VARINT_INVALID`,`Valor varint inválido no arquivo comprimido.`)}};function b(e){let t=e>>>0,n=1;for(;t>=128;)t>>>=7,n++;return n}function x(e){return e<=s?1:e<=c?2:1+b(e)}function S(e){return e>=1&&e<=l?1+e:1+b(e)+e}function C(e){return e===32||e===9||e===10||e===13}function w(e){return e>=48&&e<=57||e===45}function T(e){return e>=48&&e<=57||e===45||e===43||e===46||e===101||e===69}function E(e){return e>=48&&e<=57||e>=65&&e<=90||e>=97&&e<=122||e===95||e>=192}function D(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(i===34){let i=r+1,a=!1;for(;i<n;){let t=e.charCodeAt(i);if(t===92)i+=2;else{if(t===34){i++,a=!0;break}i++}}if(a){let a=i;for(;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;if(a<n&&e.charCodeAt(a)===58){for(a++;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;t.push(e.slice(r,a)),r=a;continue}}t.push(e.slice(r,Math.min(i,n))),r=Math.min(i,n)}else if(C(i)||i===44||i===123||i===125||i===91||i===93||i===58){let i=r;for(r++;r<n;){let t=e.charCodeAt(r);if(C(t)||t===44||t===123||t===125||t===91||t===93||t===58)r++;else break}let a=e.slice(i,r);if(a.length<=24)t.push(a);else for(let e=0;e<a.length;e+=16)t.push(a.slice(e,e+16))}else if(w(i)){let i=r;for(r++;r<n&&T(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else if(E(i)){let i=r;for(r++;r<n&&E(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else t.push(e[r]),r++}return t}function O(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(C(i)){let i=r;for(r++;r<n&&C(e.charCodeAt(r));)r++;let a=e.slice(i,r);for(let e=0;e<a.length;e+=24)t.push(a.slice(e,e+24));continue}if(E(i)){let i=r;for(r++;r<n&&E(e.charCodeAt(r));)r++;t.push(e.slice(i,r));continue}let a=r;for(r++;r<n;){let t=e.charCodeAt(r);if(!C(t)&&!E(t)){if(r-a>=8)break;r++}else break}t.push(e.slice(a,r))}return t}function k(e){let t=e.trimStart();if(t.length===0)return`text`;let n=t[0];if(n!==`{`&&n!==`[`)return`text`;try{return JSON.parse(e),`json`}catch{let t=e.slice(0,4096).match(/\"[^\"\\n]{1,64}\"\\s*:/g);return t&&t.length>=3?`json`:`text`}}function A(e){return e.length<6?!1:e[0]===n[0]&&e[1]===n[1]&&e[2]===n[2]&&e[3]===n[3]}function j(e,t){if(g.encode(e).length<=t)return[e];let n=[],r=0,i=0,a=0;for(;a<e.length;){let o=e.codePointAt(a),s=o>65535?2:1,c=o<=127?1:o<=2047?2:o<=65535?3:4;i+c>t&&a>r&&(n.push(e.slice(r,a)),r=a,i=0),i+=c,a+=s}return r<e.length&&n.push(e.slice(r)),n}function M(y){if(y.byteLength>e.MAX_DECODED_BYTES)throw new t(`INPUT_LIMIT_EXCEEDED`,`Entrada excede o limite máximo permitido (${e.MAX_DECODED_BYTES} bytes).`);let C=performance.now(),w=null;try{let e=_.decode(y),t=g.encode(e);if(t.length===y.length){let n=!0;for(let e=0;e<y.length;e++)if(y[e]!==t[e]){n=!1;break}n&&(w=e)}}catch{w=null}let T=()=>{let e=new v(6+y.length);e.writeBytes(n),e.writeByte(r),e.writeByte(i),e.writeVarint(y.length),e.writeBytes(y);let t=e.toUint8Array();return{bytes:t,stats:{mode:`raw`,originalBytes:y.length,compressedBytes:t.length,headerBytes:t.length-y.length,dictionaryBytes:0,streamBytes:y.length,totalTokens:0,dictionaryCount:0,dictRefCount:0,seqRefCount:0,seqTokensCovered:0,literalCount:0,topEntries:[],timeMs:performance.now()-C}}};if(w===null)return T();let E=k(w),A=E===`json`?D(w):O(w),M=[];for(let t=0;t<A.length;t++){let n=A[t];if(n.length!==0){if(n.length*3<=e.MAX_TOKEN_BYTES)M.push(n);else{let t=j(n,e.MAX_TOKEN_BYTES);for(let e=0;e<t.length;e++)M.push(t[e])}}}if(M.length>e.MAX_TOTAL_TOKENS)return T();let N=new Map;for(let e=0;e<M.length;e++){let t=M[e],n=N.get(t);n?n.count++:N.set(t,{count:1,bytes:g.encode(t)})}let P=[];for(let[t,n]of N){if(n.count<2||n.bytes.length===0||n.bytes.length>e.MAX_TOKEN_BYTES)continue;let r=n.count*S(n.bytes.length),i=b(n.bytes.length)+n.bytes.length+n.count*1;r>i&&P.push({token:t,bytes:n.bytes,count:n.count,optimisticSavings:r-i})}P.sort((e,t)=>t.count===e.count?t.optimisticSavings-e.optimisticSavings:t.count-e.count);let F=[];for(let t=0;t<P.length&&F.length<e.MAX_DICT_ENTRIES;t++){let e=P[t],n=x(F.length);e.count*S(e.bytes.length)>b(e.bytes.length)+e.bytes.length+e.count*n&&F.push(e)}let I=new Map,L=[];for(let e=0;e<F.length;e++){let t=F[e];I.set(t.token,e);let n=x(e),r=t.count*S(t.bytes.length),i=b(t.bytes.length)+t.bytes.length+t.count*n;L.push({id:e,token:t.token,byteLength:t.bytes.length,count:t.count,savedBytes:r-i,refBytes:n})}L.sort((e,t)=>t.savedBytes-e.savedBytes);let R=new Map,z=0,B=new Int32Array(M.length),V=new Uint32Array(M.length);for(let e=0;e<M.length;e++){let t=M[e],n=R.get(t);n===void 0&&(n=z++,R.set(t,n)),B[e]=n;let r=I.get(t);if(r!==void 0)V[e]=x(r);else{let n=N.get(t);V[e]=S(n.bytes.length)}}let H=new v(Math.max(256,y.length));H.writeBytes(n),H.writeByte(r),H.writeByte(E===`json`?a:o),H.writeVarint(y.length);let U=H.length;H.writeVarint(F.length);for(let e=0;e<F.length;e++){let t=F[e].bytes;H.writeVarint(t.length),H.writeBytes(t)}let W=H.length-U,G=H.length;H.writeVarint(M.length);let K=0,q=0,J=0,Y=0,X=new Map,Z=e=>{if(e+2>=M.length)return;let t=`${B[e]}:${B[e+1]}:${B[e+2]}`,n=X.get(t);n?(n.push(e),n.length>m&&n.shift()):(n=[e],X.set(t,n))},Q=0;for(;Q<M.length;){let t=0,n=0,r=0;if(Q+h<=M.length){let i=`${B[Q]}:${B[Q+1]}:${B[Q+2]}`,a=X.get(i);if(a)for(let i=a.length-1;i>=0;i--){let o=a[i],s=Q-o;if(s<=0||s>p)continue;let c=0,l=0,u=Math.min(M.length-Q,e.MAX_SEQ_LEN);for(;c<u&&B[o+c]===B[Q+c];)l+=V[Q+c],c++;if(c>=h){let e=1+b(s)+b(c),i=l-e;i>r&&(r=i,t=c,n=s)}}}if(r>0&&t>=h){H.writeByte(d),H.writeVarint(n),H.writeVarint(t),q++,J+=t;let e=Math.min(Q+t,Q+64);for(let t=Q;t<e;t++)Z(t);Q+=t;continue}let i=M[Q],a=I.get(i);if(a!==void 0){if(a<=s)H.writeByte(a);else if(a<=c){let e=a-128;H.writeByte(128|e>>8&63),H.writeByte(e&255)}else H.writeByte(f),H.writeVarint(a);K++}else{let e=N.get(i).bytes;e.length>=1&&e.length<=l?H.writeByte(192|e.length-1):(H.writeByte(u),H.writeVarint(e.length)),H.writeBytes(e),Y++}Z(Q),Q++}let $=H.toUint8Array(),ee=$.length-G;return{bytes:$,stats:{mode:E,originalBytes:y.length,compressedBytes:$.length,headerBytes:U,dictionaryBytes:W,streamBytes:ee,totalTokens:M.length,dictionaryCount:F.length,dictRefCount:K,seqRefCount:q,seqTokensCovered:J,literalCount:Y,topEntries:L.slice(0,40),timeMs:performance.now()-C}}}function N(n){let l=performance.now();if(!A(n))throw new t(`INVALID_MAGIC`,`Formato inválido: cabeçalho CLD1 não encontrado.`);let p=new y(n);p.readSlice(4);let m=p.readByte();if(m!==r)throw new t(`UNSUPPORTED_VERSION`,`Versão não suportada: ${m}.`);let h=p.readByte();if(h!==i&&h!==a&&h!==o)throw new t(`INVALID_MODE`,`Modo de compressão inválido: 0x${h.toString(16).padStart(2,`0`)}.`);let g=p.readVarint();if(g>e.MAX_DECODED_BYTES)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Tamanho declarado (${g} bytes) excede o limite máximo permitido (${e.MAX_DECODED_BYTES} bytes).`);if(h===i){if(g!==p.remaining)throw new t(g>p.remaining?`TRUNCATED_INPUT`:`TRAILING_BYTES`,`Tamanho declarado em modo bruto não corresponde ao restante do arquivo.`);let e=p.readSlice(g).slice();if(p.remaining!==0)throw new t(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);return{bytes:e,mode:`raw`,dictionaryCount:0,dictRefCount:0,seqRefCount:0,literalCount:0,timeMs:performance.now()-l}}let _=h===a?`json`:`text`,v=p.readVarint();if(v>e.MAX_DICT_ENTRIES)throw new t(`DICT_LIMIT_EXCEEDED`,`Quantidade de entradas no dicionário (${v}) excede o limite máximo permitido (${e.MAX_DICT_ENTRIES}).`);if(v>p.remaining)throw new t(`TRUNCATED_INPUT`,`Dicionário truncado: número de entradas excede os bytes disponíveis.`);let b=Array(v);for(let n=0;n<v;n++){let r=p.readVarint();if(r===0||r>e.MAX_TOKEN_BYTES)throw new t(`INVALID_DICT_ENTRY`,`Tamanho de entrada do dicionário fora dos limites permitidos (${r} bytes).`);b[n]=p.readSlice(r)}let x=p.readVarint();if(x>e.MAX_TOTAL_TOKENS)throw new t(`TOKEN_LIMIT_EXCEEDED`,`Quantidade de tokens declarada (${x}) excede o limite máximo permitido (${e.MAX_TOTAL_TOKENS}).`);if(x>g)throw new t(`INVALID_TOKEN_COUNT`,`Quantidade de tokens declarada é inconsistente com o tamanho original esperado.`);let S=g,C=[],w=0,T=0,E=0,D=0;for(;C.length<x;){let n=p.readByte();if(n<=s){if(n>=b.length)throw new t(`INVALID_DICT_REF`,`Referência de dicionário inválida: ${n}.`);let e=b[n];if(w+e.length>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);C.push(e),w+=e.length,T++}else if(n<=191){let e=p.readByte(),r=128+((n&63)<<8|e);if(r>=b.length)throw new t(`INVALID_DICT_REF`,`Referência estendida inválida: ${r}.`);let i=b[r];if(w+i.length>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);C.push(i),w+=i.length,T++}else if(n<=223){let e=(n&31)+1;if(w+e>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let r=p.readSlice(e);C.push(r),w+=r.length,D++}else if(n===u){let n=p.readVarint();if(n===0||n>e.MAX_TOKEN_BYTES)throw new t(`INVALID_LITERAL_LEN`,`Tamanho de literal longo fora dos limites permitidos (${n} bytes).`);if(w+n>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let r=p.readSlice(n);C.push(r),w+=r.length,D++}else if(n===d){let n=p.readVarint(),r=p.readVarint();if(n===0||n>C.length||n>e.MAX_SEQ_WINDOW)throw new t(`INVALID_SEQUENCE_REF`,`Distância de referência de sequência inválida: ${n}.`);if(r===0||r>e.MAX_SEQ_LEN)throw new t(`INVALID_SEQUENCE_LEN`,`Comprimento de referência de sequência fora dos limites permitidos: ${r}.`);if(C.length+r>x)throw new t(`TOKEN_LIMIT_EXCEEDED`,`Referência de sequência excede a quantidade total de tokens declarada.`);let i=C.length-n;for(let e=0;e<r;e++){let n=C[i+e];if(!n)throw new t(`INVALID_SEQUENCE_REF`,`Índice fora dos limites na cópia de sequência.`);if(w+n.length>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado durante cópia de sequência.`);C.push(n),w+=n.length}E++}else if(n===f){let e=p.readVarint();if(e<=c||e>=b.length)throw new t(`INVALID_DICT_REF`,`Referência grande inválida: ${e}.`);let n=b[e];if(w+n.length>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);C.push(n),w+=n.length,T++}else throw new t(`UNKNOWN_OPCODE`,`Opcode desconhecido: 0x${n.toString(16)}.`)}if(p.remaining!==0)throw new t(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);if(w!==g)throw new t(`LENGTH_MISMATCH`,`Tamanho descomprimido (${w} bytes) diverge do tamanho declarado (${g} bytes).`);let O=new Uint8Array(w),k=0;for(let e=0;e<C.length;e++){let t=C[e];O.set(t,k),k+=t.length}return{bytes:O,mode:_,dictionaryCount:v,dictRefCount:T,seqRefCount:E,literalCount:D,timeMs:performance.now()-l}}function P(){return typeof CompressionStream<`u`&&typeof DecompressionStream<`u`}async function F(n,r=e.MAX_DECODED_BYTES){let i=n.getReader(),a=[],o=0;try{for(;;){let{done:e,value:n}=await i.read();if(e)break;if(n){if(o+n.byteLength>r){try{await i.cancel(`Limite máximo de bytes excedido.`)}catch{}throw new t(`STREAM_LIMIT_EXCEEDED`,`Saída do stream gzip excedeu o limite máximo permitido (${r} bytes).`)}a.push(n),o+=n.byteLength}}}finally{i.releaseLock()}let s=new Uint8Array(o),c=0;for(let e=0;e<a.length;e++)s.set(a[e],c),c+=a[e].byteLength;return s}async function I(e,t,n){let r=new Uint8Array(e.byteLength);r.set(e);let i=t.writable.getWriter(),a=null,o=!1,s=i.write(r).then(()=>i.close()).catch(e=>{a=e,o=!0}).finally(()=>{i.releaseLock()}),c;try{c=await F(t.readable,n)}catch(e){try{await i.abort(e)}catch{}throw await s,e}if(await s,o)throw a;return c}async function L(n,r=e.MAX_DECODED_BYTES){if(n.byteLength>r)throw new t(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${r} bytes).`);let i=performance.now();return{bytes:await I(n,new CompressionStream(`gzip`),r),timeMs:performance.now()-i}}async function R(n,r=e.MAX_DECODED_BYTES){if(n.byteLength>r)throw new t(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${r} bytes).`);let i=performance.now();return{bytes:await I(n,new DecompressionStream(`gzip`),r),timeMs:performance.now()-i}}async function z(e){if(typeof globalThis.crypto?.subtle?.digest!=`function`)throw new t(`CRYPTO_UNAVAILABLE`,`Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.`);let n=new Uint8Array(e.byteLength);n.set(e);let r=await globalThis.crypto.subtle.digest(`SHA-256`,n.buffer),i=new Uint8Array(r),a=``;for(let e=0;e<i.length;e++)a+=i[e].toString(16).padStart(2,`0`);return a}function B(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n++)if(e[n]!==t[n])return!1;return!0}function V(e,t){if(t!==void 0&&e.length>t)return{bytes:e.length,exceeded:!0};let n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);if(i<=127)n+=1;else if(i<=2047)n+=2;else if(i>=55296&&i<=56319){if(r+1<e.length){let t=e.charCodeAt(r+1);t>=56320&&t<=57343?(n+=4,r++):n+=3}else n+=3}else n+=3;if(t!==void 0&&n>t)return{bytes:n,exceeded:!0}}return{bytes:n,exceeded:!1}}var H=new TextEncoder,U=new TextDecoder(`utf-8`,{fatal:!0});function W(e,t){return e===0||t===0?0:e/t}function G(e,t){return e===0?0:(e-t)/e*100}function K(n){if(typeof n==`string`){if(V(n,e.MAX_DECODED_BYTES).exceeded)throw new t(`INPUT_LIMIT_EXCEEDED`,`A entrada excede o limite máximo permitido de ${e.MAX_DECODED_BYTES} bytes em UTF-8.`);return H.encode(n)}if(n.byteLength>e.MAX_DECODED_BYTES)throw new t(`INPUT_LIMIT_EXCEEDED`,`A entrada (${n.byteLength} bytes) excede o limite máximo permitido de ${e.MAX_DECODED_BYTES} bytes.`);return n}async function q(e,n={}){let r=K(e),i=M(r),a=N(i.bytes),[o,s]=await Promise.all([z(r),z(a.bytes)]),c=o===s&&B(r,a.bytes),l;if(!c)throw new t(`ROUND_TRIP_MISMATCH`,`Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.`);if(n.compararGzip){if(!P())l={suportado:!1,erro:`Este ambiente não disponibiliza CompressionStream/DecompressionStream.`};else try{let e=await L(r),t=await R(e.bytes),n=await z(t.bytes);l=n===o&&B(r,t.bytes)?{suportado:!0,bytes:e.bytes,tamanhoComprimido:e.bytes.byteLength,taxa:W(r.byteLength,e.bytes.byteLength),economiaPercentual:G(r.byteLength,e.bytes.byteLength),tempoCompressaoMs:e.timeMs,tempoDescompressaoMs:t.timeMs,sha256Restaurado:n,roundTripOk:!0}:{suportado:!1,erro:`Falha na verificação round-trip bit a bit do gzip.`}}catch(e){l={suportado:!1,erro:e instanceof Error?e.message:`Falha ao executar gzip no ambiente.`}}}return{bytes:i.bytes,tamanhoOriginal:r.byteLength,tamanhoComprimido:i.bytes.byteLength,taxa:W(r.byteLength,i.bytes.byteLength),economiaPercentual:G(r.byteLength,i.bytes.byteLength),modo:i.stats.mode,sha256:o,sha256Restaurado:s,roundTripOk:c,tempoCompressaoMs:i.stats.timeMs,tempoDescompressaoMs:a.timeMs,stats:i.stats,gzip:l}}async function J(e){let t=N(e),n=await z(t.bytes),r=null;try{r=U.decode(t.bytes)}catch{r=null}return{bytes:t.bytes,texto:r,tamanhoComprimido:e.byteLength,tamanhoOriginal:t.bytes.byteLength,modo:t.mode,sha256:n,tempoDescompressaoMs:t.timeMs,dicionarioEntradas:t.dictionaryCount,refDicionario:t.dictRefCount,refSequencia:t.seqRefCount,literais:t.literalCount}}async function Y(e){let n=performance.now();if(!A(e))return{valido:!1,estruturaValida:!1,formato:`desconhecido`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-n,codigoErro:`INVALID_MAGIC`,erro:`Formato inválido: cabeçalho CLD1 não encontrado.`};try{let t=N(e),r=await z(t.bytes);return{valido:!0,estruturaValida:!0,formato:`CLD1`,modo:t.mode,tamanhoComprimido:e.byteLength,tamanhoOriginal:t.bytes.byteLength,sha256:r,tempoVerificacaoMs:performance.now()-n}}catch(r){return{valido:!1,estruturaValida:!1,formato:`CLD1`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-n,codigoErro:r instanceof t?r.code:`DECODE_ERROR`,erro:r instanceof Error?r.message:`Falha desconhecida ao verificar arquivo CLD1.`}}}function X(e){if(e.byteOffset===0&&e.byteLength===e.buffer.byteLength&&e.buffer instanceof ArrayBuffer)return e.buffer;let t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function Z(e,t=[]){self.postMessage(e,t)}self.onmessage=async e=>{let n=e.data;if(n&&typeof n.id==`number`)try{if(n.tipo===`comprimir`){Z({id:n.id,tipo:`progresso`,fase:`comprimindo`});let e=await q(new Uint8Array(n.buffer),{compararGzip:n.compararGzip}),t=[],r=X(e.bytes),i;if(t.push(r),e.gzip){if(e.gzip.suportado&&e.gzip.bytes){Z({id:n.id,tipo:`progresso`,fase:`gzip`});let r=X(e.gzip.bytes);t.push(r),i={suportado:!0,buffer:r,tamanhoComprimido:e.gzip.tamanhoComprimido,taxa:e.gzip.taxa,economiaPercentual:e.gzip.economiaPercentual,tempoCompressaoMs:e.gzip.tempoCompressaoMs,tempoDescompressaoMs:e.gzip.tempoDescompressaoMs,sha256Restaurado:e.gzip.sha256Restaurado,roundTripOk:e.gzip.roundTripOk}}else i={suportado:!1,erro:e.gzip.erro}}Z({id:n.id,tipo:`progresso`,fase:`verificando`}),Z({id:n.id,tipo:`resultado-comprimir`,payload:{buffer:r,tamanhoOriginal:e.tamanhoOriginal,tamanhoComprimido:e.tamanhoComprimido,taxa:e.taxa,economiaPercentual:e.economiaPercentual,modo:e.modo,sha256:e.sha256,sha256Restaurado:e.sha256Restaurado,roundTripOk:e.roundTripOk,tempoCompressaoMs:e.tempoCompressaoMs,tempoDescompressaoMs:e.tempoDescompressaoMs,stats:e.stats,gzip:i}},t);return}if(n.tipo===`descomprimir`){Z({id:n.id,tipo:`progresso`,fase:`descomprimindo`});let e=await J(new Uint8Array(n.buffer)),t=X(e.bytes);Z({id:n.id,tipo:`resultado-descomprimir`,payload:{buffer:t,texto:e.texto,tamanhoComprimido:e.tamanhoComprimido,tamanhoOriginal:e.tamanhoOriginal,modo:e.modo,sha256:e.sha256,tempoDescompressaoMs:e.tempoDescompressaoMs,dicionarioEntradas:e.dicionarioEntradas,refDicionario:e.refDicionario,refSequencia:e.refSequencia,literais:e.literais}},[t]);return}if(n.tipo===`verificar`){Z({id:n.id,tipo:`progresso`,fase:`verificando`});let e=await Y(new Uint8Array(n.buffer));Z({id:n.id,tipo:`resultado-verificar`,payload:e})}}catch(e){Z({id:n.id,tipo:`erro`,codigo:e instanceof t?e.code:`WORKER_ERRO`,mensagem:e instanceof Error?e.message:`Erro inesperado durante o processamento no Web Worker.`})}}})();";
	if (t.length === 0) throw new v("WORKER_ERRO", `Código do Web Worker embutido ausente neste bundle. ${g}`);
	if (typeof Blob > "u" || typeof URL > "u" || typeof URL.createObjectURL != "function") throw new v("WORKER_ERRO", `Blob URL não está disponível neste ambiente para iniciar o Web Worker. ${g}`);
	let n = new Blob([t], { type: "text/javascript" }), r = URL.createObjectURL(n), i = !1, a = () => {
		i || (i = !0, URL.revokeObjectURL(r));
	};
	try {
		let e = new Worker(r), t = e.terminate.bind(e);
		return e.terminate = () => {
			a(), t();
		}, e;
	} catch (e) {
		throw a(), new v("WORKER_ERRO", `Falha ao iniciar o Web Worker embutido. ${g}${e instanceof Error && e.message ? ` Detalhe: ${e.message}` : ""}`);
	}
}
// src/widget/workerClient.ts
var te = t(void 0), v = class e extends Error {
	constructor(t, n) {
		super(n), this.name = "WidgetWorkerError", this.code = t, Object.setPrototypeOf(this, e.prototype);
	}
};
function y(e) {
	let t = new Uint8Array(e.byteLength);
	return t.set(e), t.buffer;
}
function ne(e) {
	return e.byteLength >= 4 && e[0] === 67 && e[1] === 76 && e[2] === 68 && e[3] === 49;
}
var re = class {
	constructor(e) {
		this.worker = null, this.nextId = 1, this.pending = /* @__PURE__ */ new Map(), this.workerFactory = e;
	}
	ensureWorker() {
		if (this.worker) return this.worker;
		if (typeof Worker > "u") throw new v("WORKER_INDISPONIVEL", "Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.");
		let e = this.workerFactory ? this.workerFactory() : _();
		return e.onmessage = (e) => {
			let t = e.data;
			if (!t || typeof t.id != "number") return;
			let n = this.pending.get(t.id);
			n && (t.tipo === "progresso" ? n.onProgress?.(t.fase) : (this.pending.delete(t.id), t.tipo === "erro" ? n.reject(new v(t.codigo, t.mensagem)) : n.resolve(t)));
		}, e.onerror = (e) => {
			let t = e.message || "Falha inesperada na execução do Web Worker.";
			this.resetWorker(new v("WORKER_ERRO", t));
		}, e.onmessageerror = () => {
			this.resetWorker(new v("WORKER_ERRO", "Não foi possível desserializar a resposta do Web Worker."));
		}, this.worker = e, e;
	}
	resetWorker(e) {
		let t = this.worker;
		this.worker = null, t && t.terminate();
		let n = Array.from(this.pending.values());
		this.pending.clear();
		for (let t of n) t.reject(e);
	}
	send(e, t, n) {
		let r = this.ensureWorker();
		return new Promise((i, a) => {
			this.pending.set(e.id, {
				resolve: i,
				reject: a,
				onProgress: n
			});
			try {
				r.postMessage(e, t);
			} catch (t) {
				this.pending.delete(e.id), a(new v("WORKER_ERRO", t instanceof Error ? t.message : "Falha ao enviar dados para o Web Worker."));
			}
		});
	}
	async comprimir(e, t, n) {
		let r = this.nextId++, i = y(e), a = await this.send({
			id: r,
			tipo: "comprimir",
			buffer: i,
			compararGzip: t
		}, [i], n);
		if (a.tipo !== "resultado-comprimir") throw new v("WORKER_ERRO", "Resposta inesperada do Web Worker para compressão.");
		return a.payload;
	}
	async descomprimir(e, t) {
		let n = this.nextId++, r = y(e), i = await this.send({
			id: n,
			tipo: "descomprimir",
			buffer: r
		}, [r], t);
		if (i.tipo !== "resultado-descomprimir") throw new v("WORKER_ERRO", "Resposta inesperada do Web Worker para descompressão.");
		return i.payload;
	}
	async verificar(e, t) {
		let n = this.nextId++, r = y(e), i = await this.send({
			id: n,
			tipo: "verificar",
			buffer: r
		}, [r], t);
		if (i.tipo !== "resultado-verificar") throw new v("WORKER_ERRO", "Resposta inesperada do Web Worker para verificação.");
		return i.payload;
	}
	cancelar() {
		(this.worker || this.pending.size !== 0) && this.resetWorker(new v("OPERACAO_CANCELADA", "Operação cancelada pelo usuário."));
	}
	destruir() {
		this.cancelar();
	}
}, 
// src/widget/CompressorWidget.tsx
ie = 4096, ae = 150, oe = new TextEncoder(), se = new TextDecoder("utf-8", { fatal: !0 });
function b(e, t, n = 0) {
	return e.toLocaleString(t, {
		minimumFractionDigits: n,
		maximumFractionDigits: n
	});
}
function x(e, t) {
	if (e < 1024) return `${b(e, t)} B`;
	let n = e / 1024;
	return n < 1024 ? `${b(n, t, 2)} KB` : `${b(n / 1024, t, 2)} MB`;
}
function S(e, t) {
	return e < .01 ? t === "en" ? "< 0.01 ms" : "< 0,01 ms" : `${b(e, t, 2)} ms`;
}
function ce(e, t, n) {
	return e === 0 || t === 0 ? "—" : `${b(e / t, n, 2)}x`;
}
function le(e, t, n = !1) {
	if (t === "raw") {
		let t = e.lastIndexOf(".");
		if (t > 0) {
			let n = e.slice(t).toLowerCase();
			if (n !== ".txt" && n !== ".json") return e.slice(t);
		}
		return ".bin";
	}
	if (n && t === "json") return ".json";
	let r = e.lastIndexOf(".");
	return r > 0 ? e.slice(r) : t === "json" ? ".json" : ".txt";
}
function ue(e) {
	return e === "json" ? "application/json;charset=utf-8" : e === "raw" ? "application/octet-stream" : "text/plain;charset=utf-8";
}
function C({ tema: e = "auto", idioma: _ = "pt-BR", limiteBytes: y = ee, mostrarGzip: w = !0, onResultado: t, className: c }) {
	let C = a(() => _ === "en" ? h : m, [_]), g = i(), de = i(), [T, E] = s(""), [D, O] = s(C.origemTextoColado), [k, A] = s(null), [j, M] = s(null), [et, N] = s(null), [P, F] = s("vazio"), [tt, I] = s("iniciando"), [nt, L] = s(!1), [R, z] = s(null), [rt, B] = s(null), [V, H] = s(null), [U, W] = s(null), [it, at] = s(null), ot = n(te), G = o(null), st = o(null), ct = o(null), K = o(null), lt = o(t);
	lt.current = t;
	let ut = () => (G.current ||= new re(ot), G.current);
	r(() => () => {
		K.current && clearTimeout(K.current), G.current?.destruir(), G.current = null;
	}, []);
	let [q, dt] = s({
		bytes: 0,
		exceeded: !1
	});
	r(() => {
		if (k) return;
		if (T.length <= ie) {
			let e = f(T, y);
			dt({
				bytes: e.bytes,
				exceeded: e.exceeded
			});
			return;
		}
		let e = setTimeout(() => {
			let e = f(T, y);
			dt({
				bytes: e.bytes,
				exceeded: e.exceeded
			});
		}, ae);
		return () => clearTimeout(e);
	}, [
		T,
		k,
		y
	]);
	let J = a(() => k ? {
		bytes: k.byteLength,
		chars: T.length,
		exceedsLimit: k.byteLength > y
	} : {
		bytes: q.bytes,
		chars: T.length,
		exceedsLimit: q.exceeded
	}, [
		T,
		k,
		y,
		q
	]), Y = (e) => e instanceof v ? e.code === "WORKER_INDISPONIVEL" ? C.erroWorkerIndisponivel : e.code === "OPERACAO_CANCELADA" ? C.erroCancelado : e.code === "LIMITE_EXCEDIDO" || e.code === "INPUT_LIMIT_EXCEEDED" ? C.avisoLimiteUltrapassado(x(y, _)) : e.message || C.erroGenerico : e instanceof Error && e.message ? e.message : C.erroGenerico, X = async (e, t, n) => {
		if (e.byteLength > y) F("erro"), N(C.avisoLimiteUltrapassado(x(y, _)));
		else {
			F("processando"), I("iniciando"), N(null), W(null);
			try {
				let r = await ut().comprimir(e, w, (e) => I(e)), i = new Uint8Array(r.buffer), a = r.gzip ? r.gzip.suportado && r.gzip.buffer ? {
					suportado: !0,
					bytes: new Uint8Array(r.gzip.buffer),
					tamanhoComprimido: r.gzip.tamanhoComprimido,
					taxa: r.gzip.taxa,
					economiaPercentual: r.gzip.economiaPercentual,
					tempoCompressaoMs: r.gzip.tempoCompressaoMs,
					tempoDescompressaoMs: r.gzip.tempoDescompressaoMs,
					sha256Restaurado: r.gzip.sha256Restaurado,
					roundTripOk: r.gzip.roundTripOk
				} : {
					suportado: !1,
					erro: r.gzip.erro
				} : void 0, o = {
					operacao: "comprimir",
					nomeArquivo: t,
					bytes: i,
					tamanhoOriginal: r.tamanhoOriginal,
					tamanhoComprimido: r.tamanhoComprimido,
					taxa: r.taxa,
					economiaPercentual: r.economiaPercentual,
					modo: r.modo,
					sha256: r.sha256,
					sha256Restaurado: r.sha256Restaurado,
					roundTripOk: r.roundTripOk,
					tempoCompressaoMs: r.tempoCompressaoMs,
					tempoDescompressaoMs: r.tempoDescompressaoMs,
					stats: r.stats,
					gzip: a
				}, s = n;
				if (s === null && r.modo !== "raw") try {
					s = se.decode(e);
				} catch {
					s = null;
				}
				B(e), H(s), z(o), F("sucesso"), lt.current?.(o);
			} catch (e) {
				F("erro"), z(null), B(null), H(null), N(Y(e));
			}
		}
	}, en = async (e, t) => {
		F("processando"), I("descomprimindo"), N(null), z(null), B(null), H(null);
		try {
			let n = await ut().descomprimir(e, (e) => I(e));
			W({
				nomeArquivo: t,
				bytes: new Uint8Array(n.buffer),
				texto: n.texto,
				tamanhoComprimido: n.tamanhoComprimido,
				tamanhoOriginal: n.tamanhoOriginal,
				modo: n.modo,
				sha256: n.sha256,
				tempoDescompressaoMs: n.tempoDescompressaoMs,
				dicionarioEntradas: n.dicionarioEntradas,
				refDicionario: n.refDicionario,
				refSequencia: n.refSequencia,
				literais: n.literais
			}), F("sucesso");
		} catch (e) {
			W(null), F("erro"), N(Y(e));
		}
	}, tn = async () => {
		if (!k && T.length === 0) {
			F("erro"), N(C.erroEntradaVazia);
			return;
		}
		if (k) {
			await X(k, D || C.origemTextoColado, j ? null : T);
			return;
		}
		if (f(T, y).exceeded) {
			F("erro"), N(C.avisoLimiteUltrapassado(x(y, _)));
			return;
		}
		let e = oe.encode(T);
		await X(e, D || C.origemTextoColado, T);
	}, nn = async (e) => {
		if (N(null), M(null), W(null), e.size > y) F("erro"), N(C.avisoLimiteUltrapassado(x(y, _)));
		else try {
			let t = new Uint8Array(await e.arrayBuffer());
			if (ne(t)) {
				await en(t, e.name);
				return;
			}
			let n = "", r = !1;
			try {
				n = se.decode(t);
			} catch {
				r = !0, M(C.avisoBinario);
			}
			O(e.name), E(n), A(t), await X(t, e.name, r ? null : n);
		} catch (e) {
			F("erro"), N(Y(e));
		}
	}, rn = async (e) => {
		if (N(null), M(null), e.size > y) F("erro"), N(C.avisoLimiteUltrapassado(x(y, _)));
		else try {
			let t = new Uint8Array(await e.arrayBuffer());
			await en(t, e.name);
		} catch (e) {
			F("erro"), N(e instanceof Error ? e.message : C.erroArquivoInvalido);
		}
	}, an = () => {
		G.current?.cancelar();
	}, on = () => {
		P === "processando" && G.current?.cancelar(), E(""), O(C.origemTextoColado), A(null), M(null), N(null), z(null), B(null), H(null), W(null), F("vazio");
	}, sn = (e) => {
		E(e), A(null), M(null), P === "erro" && (N(null), F(R || U ? "sucesso" : "vazio")), D !== C.origemTextoColado && O(C.origemTextoColado);
	}, cn = (e) => {
		e.preventDefault(), L(!1);
		let t = e.dataTransfer.files?.[0];
		t && nn(t);
	}, ln = async (e, t) => {
		try {
			await navigator.clipboard.writeText(t), at(e), K.current && clearTimeout(K.current), K.current = setTimeout(() => at(null), 1500);
		} catch {}
	}, Z = R !== null && R.tamanhoOriginal > 0 && R.tamanhoComprimido > R.tamanhoOriginal, Q = R ? Math.max(R.tamanhoOriginal, R.tamanhoComprimido, R.gzip?.tamanhoComprimido ?? 0, 1) : 1, un = R ? function(e) {
		let t = e.lastIndexOf(".");
		return t <= 0 ? e : e.slice(0, t);
	}(R.nomeArquivo || "dados") : "dados", dn = R ? le(R.nomeArquivo || "dados", R.modo, k === null) : ".txt", $ = R ? Math.max(R.stats.compressedBytes, 1) : 1, er = c ? `clw-root ${c}` : "clw-root";
	return /* @__PURE__ */ d("div", {
		className: er,
		"data-clw-theme": e,
		lang: _,
		role: "region",
		"aria-label": C.titulo,
		children: [
			/* @__PURE__ */ u("div", {
				className: "clw-header",
				children: /* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("h2", {
					className: "clw-title",
					children: C.titulo
				}), /* @__PURE__ */ u("p", {
					className: "clw-subtitle",
					children: C.subtitulo
				})] })
			}),
			/* @__PURE__ */ d("div", {
				className: "clw-meta-row",
				children: [/* @__PURE__ */ d("div", {
					className: "clw-meta-inline",
					children: [
						/* @__PURE__ */ u("span", {
							className: "clw-meta-name",
							children: D
						}),
						/* @__PURE__ */ u("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ u("span", {
							className: `clw-mono ${J.exceedsLimit ? "clw-meta-over" : ""}`,
							children: J.exceedsLimit ? `> ${x(y, _)}` : `${b(J.bytes, _)} ${C.bytesUnidade}`
						}),
						/* @__PURE__ */ u("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ d("span", {
							className: "clw-mono",
							children: [
								b(J.chars, _),
								" ",
								C.caracteresLabel
							]
						}),
						/* @__PURE__ */ u("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ d("span", { children: [
							C.limiteLabel,
							": ",
							x(y, _)
						] }),
						/* @__PURE__ */ u("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ u("span", { children: k ? C.origemArquivoLocal : "UTF-8" })
					]
				}), /* @__PURE__ */ d("div", {
					className: "clw-toolbar",
					children: [/* @__PURE__ */ u("button", {
						type: "button",
						className: "clw-btn clw-btn-sm",
						onClick: () => st.current?.click(),
						disabled: P === "processando",
						children: C.btnEnviarArquivo
					}), /* @__PURE__ */ u("button", {
						type: "button",
						className: "clw-btn clw-btn-ghost clw-btn-sm",
						onClick: on,
						disabled: P === "vazio" && !k && T.length === 0 && !R && !U,
						children: C.btnLimpar
					})]
				})]
			}),
			/* @__PURE__ */ u("input", {
				ref: st,
				type: "file",
				accept: ".json,.txt,.log,.csv,.ndjson,.xml,.md,.cljson,application/json,text/plain",
				className: "clw-hidden-input",
				"aria-label": C.btnEnviarArquivo,
				onChange: (e) => {
					let t = e.target.files?.[0];
					t && nn(t), e.target.value = "";
				}
			}),
			/* @__PURE__ */ u("input", {
				ref: ct,
				type: "file",
				accept: ".cljson",
				className: "clw-hidden-input",
				"aria-label": C.btnAbrirCljson,
				onChange: (e) => {
					let t = e.target.files?.[0];
					t && rn(t), e.target.value = "";
				}
			}),
			/* @__PURE__ */ d("div", {
				className: `clw-dropzone ${nt ? "clw-dropzone-active" : ""}`,
				onDragOver: (e) => {
					e.preventDefault(), L(!0);
				},
				onDragLeave: () => L(!1),
				onDrop: cn,
				children: [
					/* @__PURE__ */ u("label", {
						htmlFor: g,
						className: "clw-sr-only",
						children: C.inputLabel
					}),
					/* @__PURE__ */ u("textarea", {
						id: g,
						className: "clw-textarea",
						value: T,
						onChange: (e) => sn(e.target.value),
						spellCheck: !1,
						placeholder: C.inputPlaceholder,
						disabled: P === "processando"
					}),
					nt && /* @__PURE__ */ u("div", {
						className: "clw-drop-overlay",
						children: C.dropHint
					})
				]
			}),
			/* @__PURE__ */ d("div", {
				className: "clw-actions",
				children: [/* @__PURE__ */ u("button", {
					type: "button",
					className: "clw-btn-link",
					onClick: () => ct.current?.click(),
					disabled: P === "processando",
					children: C.btnAbrirCljson
				}), /* @__PURE__ */ d("div", {
					className: "clw-toolbar",
					children: [P === "processando" && /* @__PURE__ */ u("button", {
						type: "button",
						className: "clw-btn",
						onClick: an,
						children: C.btnCancelar
					}), /* @__PURE__ */ u("button", {
						type: "button",
						className: "clw-btn clw-btn-primary",
						onClick: () => void tn(),
						disabled: P === "processando" || !k && T.length === 0,
						children: C.btnComprimir
					})]
				})]
			}),
			j && /* @__PURE__ */ u("div", {
				className: "clw-banner clw-banner-warn",
				role: "status",
				"aria-live": "polite",
				children: /* @__PURE__ */ u("span", { children: j })
			}),
			/* @__PURE__ */ d("div", {
				id: de,
				"aria-live": P === "erro" ? "assertive" : "polite",
				children: [P === "processando" && /* @__PURE__ */ d("div", {
					className: "clw-processing",
					role: "status",
					children: [/* @__PURE__ */ u("div", {
						className: "clw-processing-top",
						children: /* @__PURE__ */ u("span", { children: C.estadoProcessando[tt] })
					}), /* @__PURE__ */ u("div", {
						className: "clw-progress-track",
						"aria-hidden": "true",
						children: /* @__PURE__ */ u("div", { className: "clw-progress-bar" })
					})]
				}), P === "erro" && et && /* @__PURE__ */ u("div", {
					className: "clw-banner clw-banner-error",
					role: "alert",
					children: /* @__PURE__ */ u("div", { children: /* @__PURE__ */ u("p", {
						className: "clw-banner-body",
						children: et
					}) })
				})]
			}),
			U && /* @__PURE__ */ d("div", {
				className: "clw-decomp",
				role: "region",
				"aria-label": C.decompTitulo(U.nomeArquivo),
				children: [
					/* @__PURE__ */ d("div", {
						className: "clw-decomp-head",
						children: [/* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("h3", {
							className: "clw-section-title",
							children: C.decompTitulo(U.nomeArquivo)
						}), /* @__PURE__ */ u("p", {
							className: "clw-note clw-num",
							children: C.decompResumo(x(U.tamanhoComprimido, _), x(U.tamanhoOriginal, _), S(U.tempoDescompressaoMs, _), U.dicionarioEntradas)
						})] }), /* @__PURE__ */ u("button", {
							type: "button",
							className: "clw-btn clw-btn-ghost clw-btn-sm",
							onClick: () => {
								W(null), R || F("vazio");
							},
							"aria-label": C.decompFechar,
							children: "×"
						})]
					}),
					/* @__PURE__ */ d("div", {
						className: "clw-hash-row",
						children: [/* @__PURE__ */ u("span", {
							className: "clw-hash-label",
							children: C.decompShaLabel
						}), /* @__PURE__ */ u("code", {
							className: "clw-hash-value",
							children: U.sha256
						})]
					}),
					U.modo === "raw" && /* @__PURE__ */ u("div", {
						className: "clw-banner clw-banner-warn",
						role: "status",
						children: /* @__PURE__ */ u("span", { children: C.decompBinarioNota })
					}),
					/* @__PURE__ */ u("div", {
						className: "clw-downloads",
						children: /* @__PURE__ */ u("button", {
							type: "button",
							className: "clw-btn clw-btn-primary clw-btn-sm",
							onClick: () => {
								let e = U.nomeArquivo.replace(/\.cljson$/i, ""), t = le(U.nomeArquivo, U.modo);
								p(U.bytes, `${e}-restaurado${t}`, ue(U.modo));
							},
							children: C.btnBaixarRestaurado
						})
					}),
					U.texto === null ? /* @__PURE__ */ u("p", {
						className: "clw-note",
						children: C.inspectorPreviaBinaria
					}) : /* @__PURE__ */ d("pre", {
						className: "clw-preview",
						children: [U.texto.slice(0, 2e3), U.texto.length > 2e3 ? `
${C.inspectorPreviaTruncada}` : ""]
					})
				]
			}),
			P === "vazio" && !R && !U && /* @__PURE__ */ d("div", {
				className: "clw-empty",
				children: [/* @__PURE__ */ u("h3", {
					className: "clw-empty-title",
					children: C.estadoVazioTitulo
				}), /* @__PURE__ */ u("p", {
					className: "clw-empty-text",
					children: C.estadoVazioTexto
				})]
			}),
			R && /* @__PURE__ */ d("div", {
				className: "clw-result",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ u("div", {
						className: `clw-banner ${R.roundTripOk ? "clw-banner-ok" : "clw-banner-error"}`,
						role: R.roundTripOk ? "status" : "alert",
						children: /* @__PURE__ */ d("div", {
							style: { width: "100%" },
							children: [
								/* @__PURE__ */ u("p", {
									className: "clw-banner-title",
									children: R.roundTripOk ? C.seloIdentico : C.seloDivergente
								}),
								/* @__PURE__ */ u("p", {
									className: "clw-banner-body",
									children: R.roundTripOk ? C.seloIdenticoDesc(R.tamanhoOriginal) : C.seloDivergenteDesc
								}),
								/* @__PURE__ */ d("div", {
									className: "clw-hashes",
									children: [/* @__PURE__ */ d("div", {
										className: "clw-hash-row",
										children: [/* @__PURE__ */ u("span", {
											className: "clw-hash-label",
											children: C.hashOriginal
										}), /* @__PURE__ */ d("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 8,
												minWidth: 0
											},
											children: [/* @__PURE__ */ u("code", {
												className: "clw-hash-value",
												children: R.sha256
											}), /* @__PURE__ */ u("button", {
												type: "button",
												className: "clw-btn clw-btn-ghost clw-btn-sm",
												onClick: () => void ln("orig", R.sha256),
												"aria-label": `${C.btnCopiarHash} ${C.hashOriginal}`,
												children: it === "orig" ? C.hashCopiado : C.btnCopiarHash
											})]
										})]
									}), /* @__PURE__ */ d("div", {
										className: "clw-hash-row",
										children: [/* @__PURE__ */ u("span", {
											className: "clw-hash-label",
											children: C.hashRestaurado
										}), /* @__PURE__ */ d("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 8,
												minWidth: 0
											},
											children: [/* @__PURE__ */ u("code", {
												className: "clw-hash-value",
												children: R.sha256Restaurado
											}), /* @__PURE__ */ u("button", {
												type: "button",
												className: "clw-btn clw-btn-ghost clw-btn-sm",
												onClick: () => void ln("rest", R.sha256Restaurado),
												"aria-label": `${C.btnCopiarHash} ${C.hashRestaurado}`,
												children: it === "rest" ? C.hashCopiado : C.btnCopiarHash
											})]
										})]
									})]
								})
							]
						})
					}),
					Z && /* @__PURE__ */ u("div", {
						className: "clw-banner clw-banner-warn",
						role: "status",
						children: /* @__PURE__ */ u("span", { children: C.avisoCresceu })
					}),
					R.modo === "raw" && /* @__PURE__ */ u("div", {
						className: "clw-banner clw-banner-warn",
						role: "status",
						children: /* @__PURE__ */ u("span", { children: C.avisoModoRaw })
					}),
					/* @__PURE__ */ d("div", {
						className: "clw-metrics-grid",
						children: [
							/* @__PURE__ */ d("div", {
								className: "clw-metric-cell",
								children: [
									/* @__PURE__ */ u("p", {
										className: "clw-metric-label",
										children: C.labelOriginal
									}),
									/* @__PURE__ */ u("p", {
										className: "clw-metric-value",
										children: x(R.tamanhoOriginal, _)
									}),
									/* @__PURE__ */ d("p", {
										className: "clw-metric-sub",
										children: [
											b(R.tamanhoOriginal, _),
											" ",
											C.bytesUnidade,
											" ·",
											" ",
											C.modos[R.modo]
										]
									})
								]
							}),
							/* @__PURE__ */ d("div", {
								className: "clw-metric-cell",
								children: [
									/* @__PURE__ */ u("p", {
										className: "clw-metric-label",
										children: C.labelCld1
									}),
									/* @__PURE__ */ u("p", {
										className: `clw-metric-value ${Z ? "clw-metric-warn" : "clw-metric-accent"}`,
										children: x(R.tamanhoComprimido, _)
									}),
									/* @__PURE__ */ d("p", {
										className: "clw-metric-sub",
										children: [
											b(R.tamanhoComprimido, _),
											" ",
											C.bytesUnidade
										]
									})
								]
							}),
							/* @__PURE__ */ d("div", {
								className: "clw-metric-cell",
								children: [
									/* @__PURE__ */ d("p", {
										className: "clw-metric-label",
										children: [
											C.labelTaxa,
											" · ",
											C.labelEconomia
										]
									}),
									/* @__PURE__ */ u("p", {
										className: `clw-metric-value ${Z ? "clw-metric-warn" : ""}`,
										children: ce(R.tamanhoOriginal, R.tamanhoComprimido, _)
									}),
									/* @__PURE__ */ d("p", {
										className: "clw-metric-sub",
										children: [
											b(Math.abs(R.economiaPercentual), _, 1),
											"%",
											" ",
											R.economiaPercentual >= 0 ? C.menor : C.maior
										]
									})
								]
							}),
							w && /* @__PURE__ */ d("div", {
								className: "clw-metric-cell",
								children: [/* @__PURE__ */ u("p", {
									className: "clw-metric-label",
									children: C.labelGzip
								}), R.gzip?.suportado && R.gzip.tamanhoComprimido !== void 0 ? /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("p", {
									className: "clw-metric-value",
									children: x(R.gzip.tamanhoComprimido, _)
								}), /* @__PURE__ */ d("p", {
									className: "clw-metric-sub",
									children: [
										ce(R.tamanhoOriginal, R.gzip.tamanhoComprimido, _),
										" ",
										"· ",
										b(Math.abs(R.gzip.economiaPercentual ?? 0), _, 1),
										"%",
										" ",
										(R.gzip.economiaPercentual ?? 0) >= 0 ? C.menor : C.maior
									]
								})] }) : /* @__PURE__ */ d(l, { children: [/* @__PURE__ */ u("p", {
									className: "clw-metric-value",
									style: { fontSize: 14 },
									children: "—"
								}), /* @__PURE__ */ u("p", {
									className: "clw-metric-sub",
									children: R.gzip?.erro ?? C.gzipIndisponivel
								})] })]
							}),
							/* @__PURE__ */ d("div", {
								className: "clw-metric-cell",
								children: [
									/* @__PURE__ */ u("p", {
										className: "clw-metric-label",
										children: C.labelTempo
									}),
									/* @__PURE__ */ u("p", {
										className: "clw-metric-value",
										children: S(R.tempoCompressaoMs + R.tempoDescompressaoMs, _)
									}),
									/* @__PURE__ */ d("p", {
										className: "clw-metric-sub",
										children: [
											C.labelTempoComprimir,
											" ",
											S(R.tempoCompressaoMs, _),
											" ·",
											" ",
											C.labelTempoAbrir,
											" ",
											S(R.tempoDescompressaoMs, _)
										]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ d("div", {
						className: "clw-bars-box",
						children: [
							/* @__PURE__ */ u("h3", {
								className: "clw-section-title",
								children: C.comparacaoTitulo
							}),
							/* @__PURE__ */ d("div", {
								className: "clw-bar-row",
								children: [/* @__PURE__ */ d("div", {
									className: "clw-bar-header",
									children: [/* @__PURE__ */ u("span", { children: C.labelOriginal }), /* @__PURE__ */ d("span", {
										className: "clw-mono",
										children: [b(R.tamanhoOriginal, _), " B"]
									})]
								}), /* @__PURE__ */ u("div", {
									className: "clw-bar-track",
									children: /* @__PURE__ */ u("div", {
										className: "clw-bar-fill-orig",
										style: { width: `${Math.max(R.tamanhoOriginal / Q * 100, R.tamanhoOriginal > 0 ? .8 : 0)}%` }
									})
								})]
							}),
							/* @__PURE__ */ d("div", {
								className: "clw-bar-row",
								children: [/* @__PURE__ */ d("div", {
									className: "clw-bar-header",
									children: [/* @__PURE__ */ u("span", { children: C.labelCld1 }), /* @__PURE__ */ d("span", {
										className: "clw-mono",
										children: [b(R.tamanhoComprimido, _), " B"]
									})]
								}), /* @__PURE__ */ u("div", {
									className: "clw-bar-track",
									children: /* @__PURE__ */ u("div", {
										className: "clw-bar-fill-cld1",
										style: { width: `${Math.max(R.tamanhoComprimido / Q * 100, R.tamanhoComprimido > 0 ? .8 : 0)}%` }
									})
								})]
							}),
							w && R.gzip?.suportado && R.gzip.tamanhoComprimido !== void 0 && /* @__PURE__ */ d("div", {
								className: "clw-bar-row",
								children: [/* @__PURE__ */ d("div", {
									className: "clw-bar-header",
									children: [/* @__PURE__ */ u("span", { children: C.labelGzip }), /* @__PURE__ */ d("span", {
										className: "clw-mono",
										children: [b(R.gzip.tamanhoComprimido, _), " B"]
									})]
								}), /* @__PURE__ */ u("div", {
									className: "clw-bar-track",
									children: /* @__PURE__ */ u("div", {
										className: "clw-bar-fill-gzip",
										style: { width: `${Math.max(R.gzip.tamanhoComprimido / Q * 100, R.gzip.tamanhoComprimido > 0 ? .8 : 0)}%` }
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ d("div", {
						className: "clw-downloads",
						children: [
							/* @__PURE__ */ u("button", {
								type: "button",
								className: "clw-btn clw-btn-primary clw-btn-sm",
								onClick: () => p(R.bytes, `${un}.cljson`, "application/octet-stream"),
								children: C.btnBaixarCljson
							}),
							rt && /* @__PURE__ */ d("button", {
								type: "button",
								className: "clw-btn clw-btn-sm",
								onClick: () => p(rt, `${un}-restaurado${dn}`, ue(R.modo)),
								children: [
									C.btnBaixarRestaurado,
									" (",
									dn,
									")"
								]
							}),
							w && R.gzip?.suportado && R.gzip.bytes && /* @__PURE__ */ u("button", {
								type: "button",
								className: "clw-btn clw-btn-sm",
								onClick: () => p(R.gzip.bytes, `${un}${dn}.gz`, "application/gzip"),
								children: C.btnBaixarGzip
							})
						]
					}),
					/* @__PURE__ */ d("details", {
						className: "clw-inspector",
						children: [/* @__PURE__ */ d("summary", {
							className: "clw-inspector-summary",
							children: [/* @__PURE__ */ u("span", { children: C.inspectorTitulo }), /* @__PURE__ */ d("span", {
								className: "clw-mono",
								style: {
									fontWeight: 500,
									fontSize: 12
								},
								children: [
									R.stats.dictionaryCount,
									" · ",
									x(R.stats.dictionaryBytes, _)
								]
							})]
						}), /* @__PURE__ */ d("div", {
							className: "clw-inspector-body",
							children: [
								/* @__PURE__ */ d("div", {
									className: "clw-bar-track",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ u("div", {
											className: "clw-bar-fill-hdr",
											style: { width: `${R.stats.headerBytes / $ * 100}%` }
										}),
										/* @__PURE__ */ u("div", {
											className: "clw-bar-fill-dict",
											style: { width: `${R.stats.dictionaryBytes / $ * 100}%` }
										}),
										/* @__PURE__ */ u("div", {
											className: "clw-bar-fill-stream",
											style: { width: `${R.stats.streamBytes / $ * 100}%` }
										})
									]
								}),
								/* @__PURE__ */ d("div", {
									className: "clw-inspector-stats",
									children: [
										/* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("span", {
											className: "clw-stat-label",
											children: C.inspectorCabecalho
										}), /* @__PURE__ */ d("span", {
											className: "clw-stat-value",
											children: [b(R.stats.headerBytes, _), " B"]
										})] }),
										/* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("span", {
											className: "clw-stat-label",
											children: C.inspectorDicionario
										}), /* @__PURE__ */ d("span", {
											className: "clw-stat-value",
											children: [b(R.stats.dictionaryBytes, _), " B"]
										})] }),
										/* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("span", {
											className: "clw-stat-label",
											children: C.inspectorFluxo
										}), /* @__PURE__ */ d("span", {
											className: "clw-stat-value",
											children: [b(R.stats.streamBytes, _), " B"]
										})] }),
										/* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("span", {
											className: "clw-stat-label",
											children: C.inspectorRefDict
										}), /* @__PURE__ */ u("span", {
											className: "clw-stat-value",
											children: b(R.stats.dictRefCount, _)
										})] }),
										/* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("span", {
											className: "clw-stat-label",
											children: C.inspectorRefSeq
										}), /* @__PURE__ */ u("span", {
											className: "clw-stat-value",
											children: b(R.stats.seqRefCount, _)
										})] }),
										/* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("span", {
											className: "clw-stat-label",
											children: C.inspectorLiterais
										}), /* @__PURE__ */ u("span", {
											className: "clw-stat-value",
											children: b(R.stats.literalCount, _)
										})] })
									]
								}),
								R.stats.topEntries.length > 0 ? /* @__PURE__ */ u("div", {
									className: "clw-table-wrap",
									children: /* @__PURE__ */ d("table", {
										className: "clw-table",
										children: [/* @__PURE__ */ u("thead", { children: /* @__PURE__ */ d("tr", { children: [
											/* @__PURE__ */ u("th", { children: C.inspectorTabelaIndice }),
											/* @__PURE__ */ u("th", { children: C.inspectorTabelaToken }),
											/* @__PURE__ */ u("th", {
												className: "clw-table-num",
												children: C.inspectorTabelaOcorrencias
											}),
											/* @__PURE__ */ u("th", {
												className: "clw-table-num",
												children: C.inspectorTabelaEconomia
											})
										] }) }), /* @__PURE__ */ u("tbody", { children: R.stats.topEntries.slice(0, 15).map((e) => /* @__PURE__ */ d("tr", { children: [
											/* @__PURE__ */ d("td", {
												className: "clw-mono",
												children: ["#", e.id]
											}),
											/* @__PURE__ */ u("td", { children: /* @__PURE__ */ u("code", {
												className: "clw-token-code",
												children: e.token.replace(/\\/g, "\\\\").replace(/\r/g, "\\r").replace(/\n/g, "\\n").replace(/\t/g, "\\t")
											}) }),
											/* @__PURE__ */ u("td", {
												className: "clw-table-num",
												children: b(e.count, _)
											}),
											/* @__PURE__ */ d("td", {
												className: "clw-table-num",
												children: [b(e.savedBytes, _), " B"]
											})
										] }, e.id)) })]
									})
								}) : /* @__PURE__ */ u("p", {
									className: "clw-note",
									children: C.inspectorSemEntradas
								}),
								/* @__PURE__ */ d("div", { children: [/* @__PURE__ */ u("p", {
									className: "clw-section-title",
									style: { marginBottom: 6 },
									children: C.inspectorPrevia
								}), V === null ? /* @__PURE__ */ u("p", {
									className: "clw-note",
									children: C.inspectorPreviaBinaria
								}) : /* @__PURE__ */ d("pre", {
									className: "clw-preview",
									children: [V.slice(0, 2e3), V.length > 2e3 ? `
${C.inspectorPreviaTruncada}` : ""]
								})] })
							]
						})]
					}),
					/* @__PURE__ */ u("p", {
						className: "clw-note",
						children: C.notaChecksumV1
					})
				]
			}),
			/* @__PURE__ */ u("div", {
				className: "clw-footer",
				children: C.notaEscopoRodape
			})
		]
	});
}
var w = /* @__PURE__ */ new WeakMap(), de = 0;
function T(t, n = {}) {
	let r = function(e) {
		if (typeof e == "string") {
			let t = document.querySelector(e);
			if (!t || !(t instanceof HTMLElement)) throw Error(`Elemento alvo não encontrado para CompressorWidget.mount("${e}").`);
			return t;
		}
		if (e instanceof HTMLElement) return e;
		throw Error("Alvo inválido para CompressorWidget.mount: informe um seletor CSS ou HTMLElement.");
	}(t), i = w.get(r);
	i && i.destroy();
	let a = r.shadowRoot ?? r.attachShadow({ mode: "open" }), o = document.createElement("style");
	o.setAttribute("data-clw-style", "true"), o.textContent = ":host { all: initial; display: block; }\n/* Estilos isolados do <CompressorWidget /> — prefixo exclusivo .clw- */\n\n.clw-root {\n  --clw-bg: #f7f8fa;\n  --clw-surface: #ffffff;\n  --clw-surface-alt: #f9fafb;\n  --clw-border: #e4e7ec;\n  --clw-border-strong: #d0d5dd;\n  --clw-text: #101828;\n  --clw-text-secondary: #344054;\n  --clw-muted: #667085;\n  --clw-primary: #1d4ed8;\n  --clw-primary-hover: #1e40af;\n  --clw-primary-contrast: #ffffff;\n  --clw-primary-soft: #eff6ff;\n  --clw-bar-track: #f2f4f7;\n  --clw-bar-orig: #cbd5e1;\n  --clw-bar-cld1: #1d4ed8;\n  --clw-bar-gzip: #475467;\n  --clw-bar-hdr: #94a3b8;\n  --clw-bar-dict: #3b82f6;\n  --clw-bar-stream: #1e3a8a;\n  --clw-ok-bg: #f0fdf4;\n  --clw-ok-border: #bbf7d0;\n  --clw-ok-text: #14532d;\n  --clw-ok-sub: #166534;\n  --clw-ok-accent: #15803d;\n  --clw-err-bg: #fef2f2;\n  --clw-err-border: #fecaca;\n  --clw-err-text: #7f1d1d;\n  --clw-err-sub: #991b1b;\n  --clw-err-accent: #b91c1c;\n  --clw-warn-bg: #fffbeb;\n  --clw-warn-border: #fde68a;\n  --clw-warn-text: #92400e;\n  --clw-warn-accent: #b45309;\n  --clw-radius: 10px;\n  --clw-radius-sm: 6px;\n  --clw-font-sans: system-ui, -apple-system, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif;\n  --clw-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n\n  box-sizing: border-box;\n  font-family: var(--clw-font-sans);\n  font-size: 14px;\n  line-height: 1.5;\n  color: var(--clw-text);\n  background: var(--clw-surface);\n  border: 1px solid var(--clw-border);\n  border-radius: var(--clw-radius);\n  padding: 20px;\n  display: flex;\n  flex-direction: column;\n  gap: 20px;\n  width: 100%;\n  max-width: 100%;\n  text-align: left;\n  -webkit-font-smoothing: antialiased;\n}\n\n.clw-root[data-clw-theme=\"escuro\"] {\n  --clw-bg: #0b1120;\n  --clw-surface: #0f172a;\n  --clw-surface-alt: #162033;\n  --clw-border: #263248;\n  --clw-border-strong: #3a4a66;\n  --clw-text: #f1f5f9;\n  --clw-text-secondary: #cbd5e1;\n  --clw-muted: #94a3b8;\n  --clw-primary: #2563eb;\n  --clw-primary-hover: #3b82f6;\n  --clw-primary-contrast: #ffffff;\n  --clw-primary-soft: rgba(59, 130, 246, 0.14);\n  --clw-bar-track: #1e293b;\n  --clw-bar-orig: #64748b;\n  --clw-bar-cld1: #3b82f6;\n  --clw-bar-gzip: #94a3b8;\n  --clw-bar-hdr: #64748b;\n  --clw-bar-dict: #60a5fa;\n  --clw-bar-stream: #2563eb;\n  --clw-ok-bg: rgba(21, 128, 61, 0.16);\n  --clw-ok-border: rgba(74, 222, 128, 0.35);\n  --clw-ok-text: #bbf7d0;\n  --clw-ok-sub: #86efac;\n  --clw-ok-accent: #4ade80;\n  --clw-err-bg: rgba(185, 28, 28, 0.18);\n  --clw-err-border: rgba(248, 113, 113, 0.4);\n  --clw-err-text: #fecaca;\n  --clw-err-sub: #fca5a5;\n  --clw-err-accent: #f87171;\n  --clw-warn-bg: rgba(180, 83, 9, 0.18);\n  --clw-warn-border: rgba(251, 191, 36, 0.38);\n  --clw-warn-text: #fde68a;\n  --clw-warn-accent: #fbbf24;\n}\n\n@media (prefers-color-scheme: dark) {\n  .clw-root[data-clw-theme=\"auto\"] {\n    --clw-bg: #0b1120;\n    --clw-surface: #0f172a;\n    --clw-surface-alt: #162033;\n    --clw-border: #263248;\n    --clw-border-strong: #3a4a66;\n    --clw-text: #f1f5f9;\n    --clw-text-secondary: #cbd5e1;\n    --clw-muted: #94a3b8;\n    --clw-primary: #2563eb;\n    --clw-primary-hover: #3b82f6;\n    --clw-primary-contrast: #ffffff;\n    --clw-primary-soft: rgba(59, 130, 246, 0.14);\n    --clw-bar-track: #1e293b;\n    --clw-bar-orig: #64748b;\n    --clw-bar-cld1: #3b82f6;\n    --clw-bar-gzip: #94a3b8;\n    --clw-bar-hdr: #64748b;\n    --clw-bar-dict: #60a5fa;\n    --clw-bar-stream: #2563eb;\n    --clw-ok-bg: rgba(21, 128, 61, 0.16);\n    --clw-ok-border: rgba(74, 222, 128, 0.35);\n    --clw-ok-text: #bbf7d0;\n    --clw-ok-sub: #86efac;\n    --clw-ok-accent: #4ade80;\n    --clw-err-bg: rgba(185, 28, 28, 0.18);\n    --clw-err-border: rgba(248, 113, 113, 0.4);\n    --clw-err-text: #fecaca;\n    --clw-err-sub: #fca5a5;\n    --clw-err-accent: #f87171;\n    --clw-warn-bg: rgba(180, 83, 9, 0.18);\n    --clw-warn-border: rgba(251, 191, 36, 0.38);\n    --clw-warn-text: #fde68a;\n    --clw-warn-accent: #fbbf24;\n  }\n}\n\n.clw-root *,\n.clw-root *::before,\n.clw-root *::after {\n  box-sizing: border-box;\n}\n\n.clw-header {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px 16px;\n  padding-bottom: 14px;\n  border-bottom: 1px solid var(--clw-border);\n}\n\n.clw-title {\n  margin: 0;\n  font-size: 16px;\n  font-weight: 700;\n  letter-spacing: -0.015em;\n  color: var(--clw-text);\n}\n\n.clw-subtitle {\n  margin: 2px 0 0;\n  font-size: 12px;\n  color: var(--clw-muted);\n}\n\n.clw-meta-row {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n\n.clw-meta-inline {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  font-size: 12px;\n  color: var(--clw-muted);\n}\n\n.clw-meta-name {\n  font-weight: 600;\n  color: var(--clw-text);\n  word-break: break-all;\n}\n\n.clw-meta-over {\n  color: var(--clw-err-accent);\n  font-weight: 600;\n}\n\n.clw-mono {\n  font-family: var(--clw-font-mono);\n  font-variant-numeric: tabular-nums;\n}\n\n.clw-num {\n  font-variant-numeric: tabular-nums;\n}\n\n.clw-sr-only {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  padding: 0;\n  margin: -1px;\n  overflow: hidden;\n  clip: rect(0, 0, 0, 0);\n  white-space: nowrap;\n  border: 0;\n}\n\n.clw-hidden-input {\n  display: none;\n}\n\n.clw-toolbar {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n}\n\n.clw-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  min-height: 36px;\n  padding: 7px 14px;\n  font-family: var(--clw-font-sans);\n  font-size: 13px;\n  font-weight: 500;\n  line-height: 1.2;\n  border-radius: var(--clw-radius-sm);\n  border: 1px solid var(--clw-border-strong);\n  background: var(--clw-surface);\n  color: var(--clw-text-secondary);\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background-color 120ms ease, border-color 120ms ease, color 120ms ease;\n}\n\n.clw-btn:hover:not(:disabled) {\n  background: var(--clw-surface-alt);\n  color: var(--clw-text);\n}\n\n.clw-btn:focus-visible {\n  outline: 2px solid var(--clw-primary);\n  outline-offset: 2px;\n}\n\n.clw-btn:disabled {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n\n.clw-btn-primary {\n  min-height: 40px;\n  padding: 9px 18px;\n  border-color: var(--clw-primary);\n  background: var(--clw-primary);\n  color: var(--clw-primary-contrast);\n  font-weight: 600;\n}\n\n.clw-btn-primary:hover:not(:disabled) {\n  background: var(--clw-primary-hover);\n  border-color: var(--clw-primary-hover);\n  color: var(--clw-primary-contrast);\n}\n\n.clw-btn-ghost {\n  border-color: transparent;\n  background: transparent;\n  color: var(--clw-muted);\n  padding: 6px 10px;\n}\n\n.clw-btn-ghost:hover:not(:disabled) {\n  background: var(--clw-surface-alt);\n  color: var(--clw-text);\n}\n\n.clw-btn-sm {\n  min-height: 30px;\n  padding: 4px 10px;\n  font-size: 12px;\n}\n\n.clw-btn-link {\n  background: transparent;\n  border: none;\n  padding: 4px 0;\n  min-height: 32px;\n  font-family: var(--clw-font-sans);\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--clw-text-secondary);\n  text-decoration: underline;\n  text-underline-offset: 3px;\n  cursor: pointer;\n}\n\n.clw-btn-link:hover:not(:disabled) {\n  color: var(--clw-text);\n}\n\n.clw-btn-link:focus-visible {\n  outline: 2px solid var(--clw-primary);\n  outline-offset: 2px;\n  border-radius: 3px;\n}\n\n.clw-dropzone {\n  position: relative;\n  border: 1px solid var(--clw-border-strong);\n  border-radius: var(--clw-radius-sm);\n  background: var(--clw-surface);\n  transition: border-color 120ms ease, background-color 120ms ease;\n}\n\n.clw-dropzone:focus-within {\n  border-color: var(--clw-primary);\n}\n\n.clw-dropzone-active {\n  border-color: var(--clw-primary);\n  background: var(--clw-primary-soft);\n}\n\n.clw-textarea {\n  display: block;\n  width: 100%;\n  min-height: 190px;\n  max-height: 460px;\n  resize: vertical;\n  margin: 0;\n  padding: 14px;\n  border: none;\n  border-radius: var(--clw-radius-sm);\n  background: transparent;\n  color: var(--clw-text);\n  font-family: var(--clw-font-mono);\n  font-size: 12px;\n  line-height: 1.55;\n  outline: none;\n}\n\n.clw-textarea::placeholder {\n  color: var(--clw-muted);\n}\n\n.clw-drop-overlay {\n  pointer-events: none;\n  position: absolute;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  background: var(--clw-primary-soft);\n  color: var(--clw-primary);\n  font-size: 13px;\n  font-weight: 600;\n  border-radius: var(--clw-radius-sm);\n}\n\n.clw-actions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n}\n\n.clw-banner {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 12px 14px;\n  border-radius: var(--clw-radius-sm);\n  border: 1px solid var(--clw-border);\n  font-size: 13px;\n  line-height: 1.45;\n}\n\n.clw-banner-error {\n  background: var(--clw-err-bg);\n  border-color: var(--clw-err-border);\n  color: var(--clw-err-sub);\n}\n\n.clw-banner-warn {\n  background: var(--clw-warn-bg);\n  border-color: var(--clw-warn-border);\n  color: var(--clw-warn-text);\n}\n\n.clw-banner-ok {\n  background: var(--clw-ok-bg);\n  border-color: var(--clw-ok-border);\n  color: var(--clw-ok-sub);\n}\n\n.clw-banner-title {\n  margin: 0;\n  font-size: 13px;\n  font-weight: 700;\n}\n\n.clw-banner-ok .clw-banner-title {\n  color: var(--clw-ok-text);\n}\n\n.clw-banner-error .clw-banner-title {\n  color: var(--clw-err-text);\n}\n\n.clw-banner-body {\n  margin: 2px 0 0;\n  font-size: 12px;\n}\n\n.clw-processing {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 16px;\n  border-radius: var(--clw-radius-sm);\n  border: 1px solid var(--clw-border);\n  background: var(--clw-surface-alt);\n}\n\n.clw-processing-top {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  font-size: 13px;\n  font-weight: 500;\n  color: var(--clw-text);\n}\n\n.clw-progress-track {\n  width: 100%;\n  height: 6px;\n  border-radius: 999px;\n  background: var(--clw-bar-track);\n  overflow: hidden;\n}\n\n.clw-progress-bar {\n  height: 100%;\n  width: 42%;\n  background: var(--clw-primary);\n  border-radius: 999px;\n  animation: clw-indeterminate 1.2s ease-in-out infinite;\n}\n\n@keyframes clw-indeterminate {\n  0% {\n    transform: translateX(-100%);\n  }\n  100% {\n    transform: translateX(260%);\n  }\n}\n\n.clw-empty {\n  padding: 28px 18px;\n  border: 1px dashed var(--clw-border-strong);\n  border-radius: var(--clw-radius-sm);\n  background: var(--clw-surface-alt);\n  text-align: center;\n}\n\n.clw-empty-title {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 600;\n  color: var(--clw-text);\n}\n\n.clw-empty-text {\n  margin: 6px auto 0;\n  max-width: 560px;\n  font-size: 12px;\n  color: var(--clw-muted);\n  line-height: 1.5;\n}\n\n.clw-result {\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n}\n\n.clw-hashes {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  margin-top: 8px;\n}\n\n.clw-hash-row {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px 12px;\n  font-size: 12px;\n}\n\n.clw-hash-label {\n  font-weight: 600;\n  color: var(--clw-text-secondary);\n}\n\n.clw-hash-value {\n  font-family: var(--clw-font-mono);\n  font-size: 11px;\n  word-break: break-all;\n  color: var(--clw-text);\n  font-variant-numeric: tabular-nums;\n}\n\n.clw-metrics-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));\n  border: 1px solid var(--clw-border);\n  border-radius: var(--clw-radius-sm);\n  overflow: hidden;\n  background: var(--clw-surface);\n}\n\n.clw-metric-cell {\n  padding: 14px;\n  border-right: 1px solid var(--clw-border);\n  border-bottom: 1px solid var(--clw-border);\n  margin-right: -1px;\n  margin-bottom: -1px;\n}\n\n.clw-metric-label {\n  margin: 0;\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--clw-muted);\n}\n\n.clw-metric-value {\n  margin: 6px 0 0;\n  font-family: var(--clw-font-mono);\n  font-size: 20px;\n  font-weight: 600;\n  letter-spacing: -0.02em;\n  color: var(--clw-text);\n  font-variant-numeric: tabular-nums;\n}\n\n.clw-metric-accent {\n  color: var(--clw-primary);\n}\n\n.clw-metric-warn {\n  color: var(--clw-warn-accent);\n}\n\n.clw-metric-sub {\n  margin: 4px 0 0;\n  font-size: 11px;\n  color: var(--clw-muted);\n  font-variant-numeric: tabular-nums;\n}\n\n.clw-bars-box {\n  padding: 14px;\n  border: 1px solid var(--clw-border);\n  border-radius: var(--clw-radius-sm);\n  background: var(--clw-surface);\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.clw-section-title {\n  margin: 0;\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--clw-text);\n}\n\n.clw-bar-row {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.clw-bar-header {\n  display: flex;\n  justify-content: space-between;\n  gap: 12px;\n  font-size: 12px;\n  color: var(--clw-text-secondary);\n}\n\n.clw-bar-track {\n  width: 100%;\n  height: 10px;\n  border-radius: 3px;\n  background: var(--clw-bar-track);\n  overflow: hidden;\n  display: flex;\n}\n\n.clw-bar-fill-orig {\n  height: 100%;\n  background: var(--clw-bar-orig);\n}\n\n.clw-bar-fill-cld1 {\n  height: 100%;\n  background: var(--clw-bar-cld1);\n}\n\n.clw-bar-fill-gzip {\n  height: 100%;\n  background: var(--clw-bar-gzip);\n}\n\n.clw-bar-fill-hdr {\n  height: 100%;\n  background: var(--clw-bar-hdr);\n}\n\n.clw-bar-fill-dict {\n  height: 100%;\n  background: var(--clw-bar-dict);\n}\n\n.clw-bar-fill-stream {\n  height: 100%;\n  background: var(--clw-bar-stream);\n}\n\n.clw-downloads {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.clw-inspector {\n  border: 1px solid var(--clw-border);\n  border-radius: var(--clw-radius-sm);\n  background: var(--clw-surface);\n  overflow: hidden;\n}\n\n.clw-inspector-summary {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 12px 14px;\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--clw-text);\n  background: var(--clw-surface-alt);\n  cursor: pointer;\n  list-style: none;\n}\n\n.clw-inspector-summary::-webkit-details-marker {\n  display: none;\n}\n\n.clw-inspector-summary:focus-visible {\n  outline: 2px solid var(--clw-primary);\n  outline-offset: -2px;\n}\n\n.clw-inspector-body {\n  padding: 14px;\n  border-top: 1px solid var(--clw-border);\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n}\n\n.clw-inspector-stats {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));\n  gap: 10px;\n  font-size: 12px;\n}\n\n.clw-stat-label {\n  display: block;\n  color: var(--clw-muted);\n}\n\n.clw-stat-value {\n  display: block;\n  margin-top: 2px;\n  font-family: var(--clw-font-mono);\n  font-weight: 600;\n  color: var(--clw-text);\n  font-variant-numeric: tabular-nums;\n}\n\n.clw-table-wrap {\n  max-height: 260px;\n  overflow: auto;\n  border: 1px solid var(--clw-border);\n  border-radius: var(--clw-radius-sm);\n}\n\n.clw-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 12px;\n}\n\n.clw-table th,\n.clw-table td {\n  padding: 7px 10px;\n  border-bottom: 1px solid var(--clw-border);\n  text-align: left;\n  vertical-align: top;\n}\n\n.clw-table th {\n  position: sticky;\n  top: 0;\n  background: var(--clw-surface-alt);\n  font-weight: 600;\n  color: var(--clw-muted);\n}\n\n.clw-table tr:last-child td {\n  border-bottom: none;\n}\n\n.clw-table-num {\n  text-align: right;\n  font-family: var(--clw-font-mono);\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n\n.clw-token-code {\n  font-family: var(--clw-font-mono);\n  font-size: 11px;\n  word-break: break-all;\n  color: var(--clw-text);\n}\n\n.clw-preview {\n  margin: 0;\n  max-height: 180px;\n  overflow: auto;\n  padding: 10px 12px;\n  border: 1px solid var(--clw-border);\n  border-radius: var(--clw-radius-sm);\n  background: var(--clw-surface-alt);\n  font-family: var(--clw-font-mono);\n  font-size: 11px;\n  line-height: 1.5;\n  color: var(--clw-text);\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n\n.clw-decomp {\n  padding: 14px;\n  border: 1px solid var(--clw-border);\n  border-radius: var(--clw-radius-sm);\n  background: var(--clw-surface-alt);\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n.clw-decomp-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n}\n\n.clw-note {\n  margin: 0;\n  font-size: 11px;\n  color: var(--clw-muted);\n  line-height: 1.45;\n}\n\n.clw-footer {\n  padding-top: 12px;\n  border-top: 1px solid var(--clw-border);\n  font-size: 11px;\n  color: var(--clw-muted);\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .clw-progress-bar {\n    animation: none;\n    width: 100%;\n    opacity: 0.65;\n  }\n  .clw-btn,\n  .clw-dropzone {\n    transition: none;\n  }\n}\n";
	let s = document.createElement("div");
	s.setAttribute("data-clw-mount", "true"), a.appendChild(o), a.appendChild(s);
	let l = ++de, u = /* @__PURE__ */ new Set();
	typeof n.onResultado == "function" && u.add(n.onResultado);
	let d = (e) => {
		for (let t of Array.from(u)) t(e);
	}, f = () => _(), p = c(s, { identifierPrefix: `clw-embed-${l}-` });
	p.render(e.createElement(te.Provider, { value: f }, e.createElement(C, {
		tema: n.tema ?? "auto",
		idioma: n.idioma ?? "pt-BR",
		limiteBytes: n.limiteBytes ?? 8388608,
		mostrarGzip: n.mostrarGzip ?? !0,
		className: n.className,
		onResultado: d
	})));
	let m = !1, h = () => {
		m || (m = !0, u.clear(), p.unmount(), s.parentNode === a && a.removeChild(s), o.parentNode === a && a.removeChild(o), w.get(r)?.destroy === h && w.delete(r));
	};
	return w.set(r, { destroy: h }), {
		destroy: h,
		onResultado: (e) => {
			m || typeof e != "function" || u.add(e);
		}
	};
}
var E = { mount: T };
typeof window < "u" && (window.CompressorWidget = E);
export { E as CompressorWidgetAPI, T as mount };
