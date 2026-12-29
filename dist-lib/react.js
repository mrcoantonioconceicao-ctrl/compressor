import { createContext as e, useContext as t, useEffect as n, useId as r, useMemo as i, useRef as a, useState as o } from "react";
import { Fragment as s, jsx as c, jsxs as l } from "react/jsx-runtime";
// src/core/hash.ts
function u(e, t) {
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
function d(e, t, n = "application/octet-stream") {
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
var ee = {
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
}, te = {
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
f = 8388608, ne = 67108864, p = "Verifique se a política CSP permite `worker-src blob:` (o worker é carregado via Blob URL embutida no bundle).", 
// src/widget/workerClient.ts
re = e(void 0), m = class e extends Error {
	constructor(t, n) {
		super(n), this.name = "WidgetWorkerError", this.code = t, Object.setPrototypeOf(this, e.prototype);
	}
};
function h(e) {
	let t = new Uint8Array(e.byteLength);
	return t.set(e), t.buffer;
}
function ie(e) {
	return e.byteLength >= 4 && e[0] === 67 && e[1] === 76 && e[2] === 68 && e[3] === 49;
}
var ae = class {
	constructor(e) {
		this.worker = null, this.nextId = 1, this.pending = /* @__PURE__ */ new Map(), this.workerFactory = e;
	}
	ensureWorker() {
		if (this.worker) return this.worker;
		if (typeof Worker > "u") throw new m("WORKER_INDISPONIVEL", "Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.");
		let e = this.workerFactory ? this.workerFactory() : function(e) {
			if (typeof Worker > "u") throw new m("WORKER_INDISPONIVEL", "Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.");
			if (typeof Blob > "u" || typeof URL > "u" || typeof URL.createObjectURL != "function") throw new m("WORKER_ERRO", `Blob URL não está disponível neste ambiente para iniciar o Web Worker. ${p}`);
			let t = new Blob(["(function(){var e=Object.freeze({MAX_DECODED_BYTES:67108864,MAX_DICT_ENTRIES:65536,MAX_TOKEN_BYTES:1048576,MAX_TOTAL_TOKENS:2e6,MAX_SEQ_LEN:65536,MAX_VARINT_BYTES:5,MAX_SEQ_WINDOW:4096}),t=class e extends Error{constructor(t,n){super(n),this.name=`CodecSecurityError`,this.code=t,Object.setPrototypeOf(this,e.prototype)}},n=new Uint8Array([67,76,68,49]),r=1,i=0,a=1,o=2,s=127,c=16511,l=32,u=224,d=225,f=226,p=e.MAX_SEQ_WINDOW,m=12,h=3,g=new TextEncoder,_=new TextDecoder(`utf-8`,{fatal:!0}),v=class{constructor(e=1024){this.len=0,this.buf=new Uint8Array(Math.max(64,e))}get length(){return this.len}ensure(e){let t=this.len+e;if(t<=this.buf.length)return;let n=this.buf.length*2;for(;n<t;)n*=2;let r=new Uint8Array(n);r.set(this.buf.subarray(0,this.len),0),this.buf=r}writeByte(e){this.ensure(1),this.buf[this.len++]=e&255}writeBytes(e){e.length!==0&&(this.ensure(e.length),this.buf.set(e,this.len),this.len+=e.length)}writeVarint(n){if(!Number.isInteger(n)||n<0||n>0xffffffff)throw new t(`VARINT_OUT_OF_RANGE`,`Valor varint fora do intervalo uint32.`);let r=n>>>0;for(this.ensure(e.MAX_VARINT_BYTES);r>=128;)this.buf[this.len++]=r&127|128,r>>>=7;this.buf[this.len++]=r}toUint8Array(){return this.buf.slice(0,this.len)}},y=class{constructor(e){this.buf=e,this.offset=0}get pos(){return this.offset}get remaining(){return this.buf.length-this.offset}readByte(){if(this.offset>=this.buf.length)throw new t(`TRUNCATED_INPUT`,`Fim inesperado do fluxo comprimido.`);return this.buf[this.offset++]}readSlice(e){if(!Number.isInteger(e)||e<0||e>this.remaining)throw new t(`TRUNCATED_INPUT`,`Dados truncados no arquivo comprimido.`);let n=this.buf.subarray(this.offset,this.offset+e);return this.offset+=e,n}readVarint(){let n=0,r=0;for(let i=0;i<e.MAX_VARINT_BYTES;i++){let a=this.readByte();if(i===e.MAX_VARINT_BYTES-1){if(a&128)throw new t(`VARINT_OVERFLOW`,`Varint excede o limite de 5 bytes.`);if(a&240)throw new t(`VARINT_OVERFLOW`,`Varint excede o limite de 32 bits sem sinal.`)}if(!(a&128)&&i>0&&a===0)throw new t(`VARINT_NON_CANONICAL`,`Varint não-canônico detectado (zeros à esquerda).`);if(n|=(a&127)<<r,!(a&128))return n>>>0;r+=7}throw new t(`VARINT_INVALID`,`Valor varint inválido no arquivo comprimido.`)}};function b(e){let t=e>>>0,n=1;for(;t>=128;)t>>>=7,n++;return n}function x(e){return e<=s?1:e<=c?2:1+b(e)}function S(e){return e>=1&&e<=l?1+e:1+b(e)+e}function C(e){return e===32||e===9||e===10||e===13}function w(e){return e>=48&&e<=57||e===45}function T(e){return e>=48&&e<=57||e===45||e===43||e===46||e===101||e===69}function E(e){return e>=48&&e<=57||e>=65&&e<=90||e>=97&&e<=122||e===95||e>=192}function D(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(i===34){let i=r+1,a=!1;for(;i<n;){let t=e.charCodeAt(i);if(t===92)i+=2;else{if(t===34){i++,a=!0;break}i++}}if(a){let a=i;for(;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;if(a<n&&e.charCodeAt(a)===58){for(a++;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;t.push(e.slice(r,a)),r=a;continue}}t.push(e.slice(r,Math.min(i,n))),r=Math.min(i,n)}else if(C(i)||i===44||i===123||i===125||i===91||i===93||i===58){let i=r;for(r++;r<n;){let t=e.charCodeAt(r);if(C(t)||t===44||t===123||t===125||t===91||t===93||t===58)r++;else break}let a=e.slice(i,r);if(a.length<=24)t.push(a);else for(let e=0;e<a.length;e+=16)t.push(a.slice(e,e+16))}else if(w(i)){let i=r;for(r++;r<n&&T(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else if(E(i)){let i=r;for(r++;r<n&&E(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else t.push(e[r]),r++}return t}function O(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(C(i)){let i=r;for(r++;r<n&&C(e.charCodeAt(r));)r++;let a=e.slice(i,r);for(let e=0;e<a.length;e+=24)t.push(a.slice(e,e+24));continue}if(E(i)){let i=r;for(r++;r<n&&E(e.charCodeAt(r));)r++;t.push(e.slice(i,r));continue}let a=r;for(r++;r<n;){let t=e.charCodeAt(r);if(!C(t)&&!E(t)){if(r-a>=8)break;r++}else break}t.push(e.slice(a,r))}return t}function k(e){let t=e.trimStart();if(t.length===0)return`text`;let n=t[0];if(n!==`{`&&n!==`[`)return`text`;try{return JSON.parse(e),`json`}catch{let t=e.slice(0,4096).match(/\"[^\"\\n]{1,64}\"\\s*:/g);return t&&t.length>=3?`json`:`text`}}function A(e){return e.length<6?!1:e[0]===n[0]&&e[1]===n[1]&&e[2]===n[2]&&e[3]===n[3]}function j(e,t){if(g.encode(e).length<=t)return[e];let n=[],r=0,i=0,a=0;for(;a<e.length;){let o=e.codePointAt(a),s=o>65535?2:1,c=o<=127?1:o<=2047?2:o<=65535?3:4;i+c>t&&a>r&&(n.push(e.slice(r,a)),r=a,i=0),i+=c,a+=s}return r<e.length&&n.push(e.slice(r)),n}function M(y){if(y.byteLength>e.MAX_DECODED_BYTES)throw new t(`INPUT_LIMIT_EXCEEDED`,`Entrada excede o limite máximo permitido (${e.MAX_DECODED_BYTES} bytes).`);let C=performance.now(),w=null;try{let e=_.decode(y),t=g.encode(e);if(t.length===y.length){let n=!0;for(let e=0;e<y.length;e++)if(y[e]!==t[e]){n=!1;break}n&&(w=e)}}catch{w=null}let T=()=>{let e=new v(6+y.length);e.writeBytes(n),e.writeByte(r),e.writeByte(i),e.writeVarint(y.length),e.writeBytes(y);let t=e.toUint8Array();return{bytes:t,stats:{mode:`raw`,originalBytes:y.length,compressedBytes:t.length,headerBytes:t.length-y.length,dictionaryBytes:0,streamBytes:y.length,totalTokens:0,dictionaryCount:0,dictRefCount:0,seqRefCount:0,seqTokensCovered:0,literalCount:0,topEntries:[],timeMs:performance.now()-C}}};if(w===null)return T();let E=k(w),A=E===`json`?D(w):O(w),M=[];for(let t=0;t<A.length;t++){let n=A[t];if(n.length!==0){if(n.length*3<=e.MAX_TOKEN_BYTES)M.push(n);else{let t=j(n,e.MAX_TOKEN_BYTES);for(let e=0;e<t.length;e++)M.push(t[e])}}}if(M.length>e.MAX_TOTAL_TOKENS)return T();let N=new Map;for(let e=0;e<M.length;e++){let t=M[e],n=N.get(t);n?n.count++:N.set(t,{count:1,bytes:g.encode(t)})}let P=[];for(let[t,n]of N){if(n.count<2||n.bytes.length===0||n.bytes.length>e.MAX_TOKEN_BYTES)continue;let r=n.count*S(n.bytes.length),i=b(n.bytes.length)+n.bytes.length+n.count*1;r>i&&P.push({token:t,bytes:n.bytes,count:n.count,optimisticSavings:r-i})}P.sort((e,t)=>t.count===e.count?t.optimisticSavings-e.optimisticSavings:t.count-e.count);let F=[];for(let t=0;t<P.length&&F.length<e.MAX_DICT_ENTRIES;t++){let e=P[t],n=x(F.length);e.count*S(e.bytes.length)>b(e.bytes.length)+e.bytes.length+e.count*n&&F.push(e)}let I=new Map,L=[];for(let e=0;e<F.length;e++){let t=F[e];I.set(t.token,e);let n=x(e),r=t.count*S(t.bytes.length),i=b(t.bytes.length)+t.bytes.length+t.count*n;L.push({id:e,token:t.token,byteLength:t.bytes.length,count:t.count,savedBytes:r-i,refBytes:n})}L.sort((e,t)=>t.savedBytes-e.savedBytes);let R=new Map,z=0,B=new Int32Array(M.length),V=new Uint32Array(M.length);for(let e=0;e<M.length;e++){let t=M[e],n=R.get(t);n===void 0&&(n=z++,R.set(t,n)),B[e]=n;let r=I.get(t);if(r!==void 0)V[e]=x(r);else{let n=N.get(t);V[e]=S(n.bytes.length)}}let H=new v(Math.max(256,y.length));H.writeBytes(n),H.writeByte(r),H.writeByte(E===`json`?a:o),H.writeVarint(y.length);let U=H.length;H.writeVarint(F.length);for(let e=0;e<F.length;e++){let t=F[e].bytes;H.writeVarint(t.length),H.writeBytes(t)}let W=H.length-U,G=H.length;H.writeVarint(M.length);let K=0,q=0,J=0,Y=0,X=new Map,Z=e=>{if(e+2>=M.length)return;let t=`${B[e]}:${B[e+1]}:${B[e+2]}`,n=X.get(t);n?(n.push(e),n.length>m&&n.shift()):(n=[e],X.set(t,n))},Q=0;for(;Q<M.length;){let t=0,n=0,r=0;if(Q+h<=M.length){let i=`${B[Q]}:${B[Q+1]}:${B[Q+2]}`,a=X.get(i);if(a)for(let i=a.length-1;i>=0;i--){let o=a[i],s=Q-o;if(s<=0||s>p)continue;let c=0,l=0,u=Math.min(M.length-Q,e.MAX_SEQ_LEN);for(;c<u&&B[o+c]===B[Q+c];)l+=V[Q+c],c++;if(c>=h){let e=1+b(s)+b(c),i=l-e;i>r&&(r=i,t=c,n=s)}}}if(r>0&&t>=h){H.writeByte(d),H.writeVarint(n),H.writeVarint(t),q++,J+=t;let e=Math.min(Q+t,Q+64);for(let t=Q;t<e;t++)Z(t);Q+=t;continue}let i=M[Q],a=I.get(i);if(a!==void 0){if(a<=s)H.writeByte(a);else if(a<=c){let e=a-128;H.writeByte(128|e>>8&63),H.writeByte(e&255)}else H.writeByte(f),H.writeVarint(a);K++}else{let e=N.get(i).bytes;e.length>=1&&e.length<=l?H.writeByte(192|e.length-1):(H.writeByte(u),H.writeVarint(e.length)),H.writeBytes(e),Y++}Z(Q),Q++}let $=H.toUint8Array(),ee=$.length-G;return{bytes:$,stats:{mode:E,originalBytes:y.length,compressedBytes:$.length,headerBytes:U,dictionaryBytes:W,streamBytes:ee,totalTokens:M.length,dictionaryCount:F.length,dictRefCount:K,seqRefCount:q,seqTokensCovered:J,literalCount:Y,topEntries:L.slice(0,40),timeMs:performance.now()-C}}}function N(n){let l=performance.now();if(!A(n))throw new t(`INVALID_MAGIC`,`Formato inválido: cabeçalho CLD1 não encontrado.`);let p=new y(n);p.readSlice(4);let m=p.readByte();if(m!==r)throw new t(`UNSUPPORTED_VERSION`,`Versão não suportada: ${m}.`);let h=p.readByte();if(h!==i&&h!==a&&h!==o)throw new t(`INVALID_MODE`,`Modo de compressão inválido: 0x${h.toString(16).padStart(2,`0`)}.`);let g=p.readVarint();if(g>e.MAX_DECODED_BYTES)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Tamanho declarado (${g} bytes) excede o limite máximo permitido (${e.MAX_DECODED_BYTES} bytes).`);if(h===i){if(g!==p.remaining)throw new t(g>p.remaining?`TRUNCATED_INPUT`:`TRAILING_BYTES`,`Tamanho declarado em modo bruto não corresponde ao restante do arquivo.`);let e=p.readSlice(g).slice();if(p.remaining!==0)throw new t(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);return{bytes:e,mode:`raw`,dictionaryCount:0,dictRefCount:0,seqRefCount:0,literalCount:0,timeMs:performance.now()-l}}let _=h===a?`json`:`text`,v=p.readVarint();if(v>e.MAX_DICT_ENTRIES)throw new t(`DICT_LIMIT_EXCEEDED`,`Quantidade de entradas no dicionário (${v}) excede o limite máximo permitido (${e.MAX_DICT_ENTRIES}).`);if(v>p.remaining)throw new t(`TRUNCATED_INPUT`,`Dicionário truncado: número de entradas excede os bytes disponíveis.`);let b=Array(v);for(let n=0;n<v;n++){let r=p.readVarint();if(r===0||r>e.MAX_TOKEN_BYTES)throw new t(`INVALID_DICT_ENTRY`,`Tamanho de entrada do dicionário fora dos limites permitidos (${r} bytes).`);b[n]=p.readSlice(r)}let x=p.readVarint();if(x>e.MAX_TOTAL_TOKENS)throw new t(`TOKEN_LIMIT_EXCEEDED`,`Quantidade de tokens declarada (${x}) excede o limite máximo permitido (${e.MAX_TOTAL_TOKENS}).`);if(x>g)throw new t(`INVALID_TOKEN_COUNT`,`Quantidade de tokens declarada é inconsistente com o tamanho original esperado.`);let S=g,C=[],w=0,T=0,E=0,D=0;for(;C.length<x;){let n=p.readByte();if(n<=s){if(n>=b.length)throw new t(`INVALID_DICT_REF`,`Referência de dicionário inválida: ${n}.`);let e=b[n];if(w+e.length>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);C.push(e),w+=e.length,T++}else if(n<=191){let e=p.readByte(),r=128+((n&63)<<8|e);if(r>=b.length)throw new t(`INVALID_DICT_REF`,`Referência estendida inválida: ${r}.`);let i=b[r];if(w+i.length>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);C.push(i),w+=i.length,T++}else if(n<=223){let e=(n&31)+1;if(w+e>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let r=p.readSlice(e);C.push(r),w+=r.length,D++}else if(n===u){let n=p.readVarint();if(n===0||n>e.MAX_TOKEN_BYTES)throw new t(`INVALID_LITERAL_LEN`,`Tamanho de literal longo fora dos limites permitidos (${n} bytes).`);if(w+n>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let r=p.readSlice(n);C.push(r),w+=r.length,D++}else if(n===d){let n=p.readVarint(),r=p.readVarint();if(n===0||n>C.length||n>e.MAX_SEQ_WINDOW)throw new t(`INVALID_SEQUENCE_REF`,`Distância de referência de sequência inválida: ${n}.`);if(r===0||r>e.MAX_SEQ_LEN)throw new t(`INVALID_SEQUENCE_LEN`,`Comprimento de referência de sequência fora dos limites permitidos: ${r}.`);if(C.length+r>x)throw new t(`TOKEN_LIMIT_EXCEEDED`,`Referência de sequência excede a quantidade total de tokens declarada.`);let i=C.length-n;for(let e=0;e<r;e++){let n=C[i+e];if(!n)throw new t(`INVALID_SEQUENCE_REF`,`Índice fora dos limites na cópia de sequência.`);if(w+n.length>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado durante cópia de sequência.`);C.push(n),w+=n.length}E++}else if(n===f){let e=p.readVarint();if(e<=c||e>=b.length)throw new t(`INVALID_DICT_REF`,`Referência grande inválida: ${e}.`);let n=b[e];if(w+n.length>S)throw new t(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);C.push(n),w+=n.length,T++}else throw new t(`UNKNOWN_OPCODE`,`Opcode desconhecido: 0x${n.toString(16)}.`)}if(p.remaining!==0)throw new t(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);if(w!==g)throw new t(`LENGTH_MISMATCH`,`Tamanho descomprimido (${w} bytes) diverge do tamanho declarado (${g} bytes).`);let O=new Uint8Array(w),k=0;for(let e=0;e<C.length;e++){let t=C[e];O.set(t,k),k+=t.length}return{bytes:O,mode:_,dictionaryCount:v,dictRefCount:T,seqRefCount:E,literalCount:D,timeMs:performance.now()-l}}function P(){return typeof CompressionStream<`u`&&typeof DecompressionStream<`u`}async function F(n,r=e.MAX_DECODED_BYTES){let i=n.getReader(),a=[],o=0;try{for(;;){let{done:e,value:n}=await i.read();if(e)break;if(n){if(o+n.byteLength>r){try{await i.cancel(`Limite máximo de bytes excedido.`)}catch{}throw new t(`STREAM_LIMIT_EXCEEDED`,`Saída do stream gzip excedeu o limite máximo permitido (${r} bytes).`)}a.push(n),o+=n.byteLength}}}finally{i.releaseLock()}let s=new Uint8Array(o),c=0;for(let e=0;e<a.length;e++)s.set(a[e],c),c+=a[e].byteLength;return s}async function I(e,t,n){let r=new Uint8Array(e.byteLength);r.set(e);let i=t.writable.getWriter(),a=null,o=!1,s=i.write(r).then(()=>i.close()).catch(e=>{a=e,o=!0}).finally(()=>{i.releaseLock()}),c;try{c=await F(t.readable,n)}catch(e){try{await i.abort(e)}catch{}throw await s,e}if(await s,o)throw a;return c}async function L(n,r=e.MAX_DECODED_BYTES){if(n.byteLength>r)throw new t(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${r} bytes).`);let i=performance.now();return{bytes:await I(n,new CompressionStream(`gzip`),r),timeMs:performance.now()-i}}async function R(n,r=e.MAX_DECODED_BYTES){if(n.byteLength>r)throw new t(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${r} bytes).`);let i=performance.now();return{bytes:await I(n,new DecompressionStream(`gzip`),r),timeMs:performance.now()-i}}async function z(e){if(typeof globalThis.crypto?.subtle?.digest!=`function`)throw new t(`CRYPTO_UNAVAILABLE`,`Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.`);let n=new Uint8Array(e.byteLength);n.set(e);let r=await globalThis.crypto.subtle.digest(`SHA-256`,n.buffer),i=new Uint8Array(r),a=``;for(let e=0;e<i.length;e++)a+=i[e].toString(16).padStart(2,`0`);return a}function B(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n++)if(e[n]!==t[n])return!1;return!0}function V(e,t){if(t!==void 0&&e.length>t)return{bytes:e.length,exceeded:!0};let n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);if(i<=127)n+=1;else if(i<=2047)n+=2;else if(i>=55296&&i<=56319){if(r+1<e.length){let t=e.charCodeAt(r+1);t>=56320&&t<=57343?(n+=4,r++):n+=3}else n+=3}else n+=3;if(t!==void 0&&n>t)return{bytes:n,exceeded:!0}}return{bytes:n,exceeded:!1}}var H=new TextEncoder,U=new TextDecoder(`utf-8`,{fatal:!0});function W(e,t){return e===0||t===0?0:e/t}function G(e,t){return e===0?0:(e-t)/e*100}function K(n){if(typeof n==`string`){if(V(n,e.MAX_DECODED_BYTES).exceeded)throw new t(`INPUT_LIMIT_EXCEEDED`,`A entrada excede o limite máximo permitido de ${e.MAX_DECODED_BYTES} bytes em UTF-8.`);return H.encode(n)}if(n.byteLength>e.MAX_DECODED_BYTES)throw new t(`INPUT_LIMIT_EXCEEDED`,`A entrada (${n.byteLength} bytes) excede o limite máximo permitido de ${e.MAX_DECODED_BYTES} bytes.`);return n}async function q(e,n={}){let r=K(e),i=M(r),a=N(i.bytes),[o,s]=await Promise.all([z(r),z(a.bytes)]),c=o===s&&B(r,a.bytes),l;if(!c)throw new t(`ROUND_TRIP_MISMATCH`,`Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.`);if(n.compararGzip){if(!P())l={suportado:!1,erro:`Este ambiente não disponibiliza CompressionStream/DecompressionStream.`};else try{let e=await L(r),t=await R(e.bytes),n=await z(t.bytes);l=n===o&&B(r,t.bytes)?{suportado:!0,bytes:e.bytes,tamanhoComprimido:e.bytes.byteLength,taxa:W(r.byteLength,e.bytes.byteLength),economiaPercentual:G(r.byteLength,e.bytes.byteLength),tempoCompressaoMs:e.timeMs,tempoDescompressaoMs:t.timeMs,sha256Restaurado:n,roundTripOk:!0}:{suportado:!1,erro:`Falha na verificação round-trip bit a bit do gzip.`}}catch(e){l={suportado:!1,erro:e instanceof Error?e.message:`Falha ao executar gzip no ambiente.`}}}return{bytes:i.bytes,tamanhoOriginal:r.byteLength,tamanhoComprimido:i.bytes.byteLength,taxa:W(r.byteLength,i.bytes.byteLength),economiaPercentual:G(r.byteLength,i.bytes.byteLength),modo:i.stats.mode,sha256:o,sha256Restaurado:s,roundTripOk:c,tempoCompressaoMs:i.stats.timeMs,tempoDescompressaoMs:a.timeMs,stats:i.stats,gzip:l}}async function J(e){let t=N(e),n=await z(t.bytes),r=null;try{r=U.decode(t.bytes)}catch{r=null}return{bytes:t.bytes,texto:r,tamanhoComprimido:e.byteLength,tamanhoOriginal:t.bytes.byteLength,modo:t.mode,sha256:n,tempoDescompressaoMs:t.timeMs,dicionarioEntradas:t.dictionaryCount,refDicionario:t.dictRefCount,refSequencia:t.seqRefCount,literais:t.literalCount}}async function Y(e){let n=performance.now();if(!A(e))return{valido:!1,estruturaValida:!1,formato:`desconhecido`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-n,codigoErro:`INVALID_MAGIC`,erro:`Formato inválido: cabeçalho CLD1 não encontrado.`};try{let t=N(e),r=await z(t.bytes);return{valido:!0,estruturaValida:!0,formato:`CLD1`,modo:t.mode,tamanhoComprimido:e.byteLength,tamanhoOriginal:t.bytes.byteLength,sha256:r,tempoVerificacaoMs:performance.now()-n}}catch(r){return{valido:!1,estruturaValida:!1,formato:`CLD1`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-n,codigoErro:r instanceof t?r.code:`DECODE_ERROR`,erro:r instanceof Error?r.message:`Falha desconhecida ao verificar arquivo CLD1.`}}}function X(e){if(e.byteOffset===0&&e.byteLength===e.buffer.byteLength&&e.buffer instanceof ArrayBuffer)return e.buffer;let t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function Z(e,t=[]){self.postMessage(e,t)}self.onmessage=async e=>{let n=e.data;if(n&&typeof n.id==`number`)try{if(n.tipo===`comprimir`){Z({id:n.id,tipo:`progresso`,fase:`comprimindo`});let e=await q(new Uint8Array(n.buffer),{compararGzip:n.compararGzip}),t=[],r=X(e.bytes),i;if(t.push(r),e.gzip){if(e.gzip.suportado&&e.gzip.bytes){Z({id:n.id,tipo:`progresso`,fase:`gzip`});let r=X(e.gzip.bytes);t.push(r),i={suportado:!0,buffer:r,tamanhoComprimido:e.gzip.tamanhoComprimido,taxa:e.gzip.taxa,economiaPercentual:e.gzip.economiaPercentual,tempoCompressaoMs:e.gzip.tempoCompressaoMs,tempoDescompressaoMs:e.gzip.tempoDescompressaoMs,sha256Restaurado:e.gzip.sha256Restaurado,roundTripOk:e.gzip.roundTripOk}}else i={suportado:!1,erro:e.gzip.erro}}Z({id:n.id,tipo:`progresso`,fase:`verificando`}),Z({id:n.id,tipo:`resultado-comprimir`,payload:{buffer:r,tamanhoOriginal:e.tamanhoOriginal,tamanhoComprimido:e.tamanhoComprimido,taxa:e.taxa,economiaPercentual:e.economiaPercentual,modo:e.modo,sha256:e.sha256,sha256Restaurado:e.sha256Restaurado,roundTripOk:e.roundTripOk,tempoCompressaoMs:e.tempoCompressaoMs,tempoDescompressaoMs:e.tempoDescompressaoMs,stats:e.stats,gzip:i}},t);return}if(n.tipo===`descomprimir`){Z({id:n.id,tipo:`progresso`,fase:`descomprimindo`});let e=await J(new Uint8Array(n.buffer)),t=X(e.bytes);Z({id:n.id,tipo:`resultado-descomprimir`,payload:{buffer:t,texto:e.texto,tamanhoComprimido:e.tamanhoComprimido,tamanhoOriginal:e.tamanhoOriginal,modo:e.modo,sha256:e.sha256,tempoDescompressaoMs:e.tempoDescompressaoMs,dicionarioEntradas:e.dicionarioEntradas,refDicionario:e.refDicionario,refSequencia:e.refSequencia,literais:e.literais}},[t]);return}if(n.tipo===`verificar`){Z({id:n.id,tipo:`progresso`,fase:`verificando`});let e=await Y(new Uint8Array(n.buffer));Z({id:n.id,tipo:`resultado-verificar`,payload:e})}}catch(e){Z({id:n.id,tipo:`erro`,codigo:e instanceof t?e.code:`WORKER_ERRO`,mensagem:e instanceof Error?e.message:`Erro inesperado durante o processamento no Web Worker.`})}}})();"], { type: "text/javascript" }), n = URL.createObjectURL(t), r = !1, i = () => {
				r || (r = !0, URL.revokeObjectURL(n));
			};
			try {
				let e = new Worker(n), t = e.terminate.bind(e);
				return e.terminate = () => {
					i(), t();
				}, e;
			} catch (e) {
				throw i(), new m("WORKER_ERRO", `Falha ao iniciar o Web Worker embutido. ${p}${e instanceof Error && e.message ? ` Detalhe: ${e.message}` : ""}`);
			}
		}();
		return e.onmessage = (e) => {
			let t = e.data;
			if (!t || typeof t.id != "number") return;
			let n = this.pending.get(t.id);
			n && (t.tipo === "progresso" ? n.onProgress?.(t.fase) : (this.pending.delete(t.id), t.tipo === "erro" ? n.reject(new m(t.codigo, t.mensagem)) : n.resolve(t)));
		}, e.onerror = (e) => {
			let t = e.message && e.message.trim().length > 0 ? e.message.trim() : "Falha inesperada na execução do Web Worker.", n = /worker-src\s+'self'\s+blob:/i.test(t) ? t : `${t} Verifique se a política CSP do hospedeiro permite \`worker-src 'self' blob:\` (caso contrário, o navegador pode bloquear o Web Worker).`;
			this.resetWorker(new m("WORKER_ERRO", n));
		}, e.onmessageerror = () => {
			this.resetWorker(new m("WORKER_ERRO", "Não foi possível desserializar a resposta do Web Worker."));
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
				this.pending.delete(e.id), a(new m("WORKER_ERRO", t instanceof Error ? t.message : "Falha ao enviar dados para o Web Worker."));
			}
		});
	}
	async comprimir(e, t, n) {
		let r = this.nextId++, i = h(e), a = await this.send({
			id: r,
			tipo: "comprimir",
			buffer: i,
			compararGzip: t
		}, [i], n);
		if (a.tipo !== "resultado-comprimir") throw new m("WORKER_ERRO", "Resposta inesperada do Web Worker para compressão.");
		return a.payload;
	}
	async descomprimir(e, t) {
		let n = this.nextId++, r = h(e), i = await this.send({
			id: n,
			tipo: "descomprimir",
			buffer: r
		}, [r], t);
		if (i.tipo !== "resultado-descomprimir") throw new m("WORKER_ERRO", "Resposta inesperada do Web Worker para descompressão.");
		return i.payload;
	}
	async verificar(e, t) {
		let n = this.nextId++, r = h(e), i = await this.send({
			id: n,
			tipo: "verificar",
			buffer: r
		}, [r], t);
		if (i.tipo !== "resultado-verificar") throw new m("WORKER_ERRO", "Resposta inesperada do Web Worker para verificação.");
		return i.payload;
	}
	cancelar() {
		(this.worker || this.pending.size !== 0) && this.resetWorker(new m("OPERACAO_CANCELADA", "Operação cancelada pelo usuário."));
	}
	destruir() {
		this.cancelar();
	}
}, 
// src/widget/CompressorWidget.tsx
oe = 4096, se = 150, ce = new TextEncoder(), le = new TextDecoder("utf-8", { fatal: !0 });
function g(e, t, n = 0) {
	return e.toLocaleString(t, {
		minimumFractionDigits: n,
		maximumFractionDigits: n
	});
}
function _(e, t) {
	if (e < 1024) return `${g(e, t)} B`;
	let n = e / 1024;
	return n < 1024 ? `${g(n, t, 2)} KB` : `${g(n / 1024, t, 2)} MB`;
}
function v(e, t) {
	return e < .01 ? t === "en" ? "< 0.01 ms" : "< 0,01 ms" : `${g(e, t, 2)} ms`;
}
function ue(e, t, n) {
	return e === 0 || t === 0 ? "—" : `${g(e / t, n, 2)}x`;
}
function de(e, t, n = !1) {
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
function et(e) {
	return e === "json" ? "application/json;charset=utf-8" : e === "raw" ? "application/octet-stream" : "text/plain;charset=utf-8";
}
function y({ tema: e = "auto", idioma: b = "pt-BR", limiteBytes: tt = f, mostrarGzip: C = !0, onResultado: p, className: h }) {
	let x = i(() => b === "en" ? te : ee, [b]), S = i(() => {
		var e = tt;
		return typeof e != "number" || Number.isNaN(e) || e <= 0 ? f : e === 1e400 ? ne : Number.isFinite(e) ? Math.min(e, ne) : f;
	}, [tt]), y = r(), nt = r(), [w, T] = o(""), [E, D] = o(x.origemTextoColado), [O, k] = o(null), [A, j] = o(null), [rt, M] = o(null), [N, P] = o("vazio"), [it, F] = o("iniciando"), [at, I] = o(!1), [L, R] = o(null), [ot, z] = o(null), [B, V] = o(null), [H, U] = o(null), [st, ct] = o(null), lt = t(re), W = a(null), ut = a(null), dt = a(null), G = a(null), en = a(p);
	en.current = p;
	let tn = () => (W.current ||= new ae(lt), W.current);
	n(() => () => {
		G.current && clearTimeout(G.current), W.current?.destruir(), W.current = null;
	}, []);
	let [K, nn] = o({
		bytes: 0,
		exceeded: !1
	});
	n(() => {
		if (O) return;
		if (w.length <= oe) {
			let e = u(w, S);
			nn({
				bytes: e.bytes,
				exceeded: e.exceeded
			});
			return;
		}
		let e = setTimeout(() => {
			let e = u(w, S);
			nn({
				bytes: e.bytes,
				exceeded: e.exceeded
			});
		}, se);
		return () => clearTimeout(e);
	}, [
		w,
		O,
		S
	]);
	let q = i(() => O ? {
		bytes: O.byteLength,
		chars: w.length,
		exceedsLimit: O.byteLength > S
	} : {
		bytes: K.bytes,
		chars: w.length,
		exceedsLimit: K.exceeded
	}, [
		w,
		O,
		S,
		K
	]), J = (e) => e instanceof m ? e.code === "WORKER_INDISPONIVEL" ? x.erroWorkerIndisponivel : e.code === "OPERACAO_CANCELADA" ? x.erroCancelado : e.code === "LIMITE_EXCEDIDO" || e.code === "INPUT_LIMIT_EXCEEDED" ? x.avisoLimiteUltrapassado(_(S, b)) : e.message || x.erroGenerico : e instanceof Error && e.message ? e.message : x.erroGenerico, Y = async (e, t, n) => {
		if (e.byteLength > S) P("erro"), M(x.avisoLimiteUltrapassado(_(S, b)));
		else {
			P("processando"), F("iniciando"), M(null), U(null);
			try {
				let r = await tn().comprimir(e, C, (e) => F(e)), i = new Uint8Array(r.buffer), a = r.gzip ? r.gzip.suportado && r.gzip.buffer ? {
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
					s = le.decode(e);
				} catch {
					s = null;
				}
				z(e), V(s), R(o), P("sucesso"), en.current?.(o);
			} catch (e) {
				P("erro"), R(null), z(null), V(null), M(J(e));
			}
		}
	}, rn = async (e, t) => {
		P("processando"), F("descomprimindo"), M(null), R(null), z(null), V(null);
		try {
			let n = await tn().descomprimir(e, (e) => F(e));
			U({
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
			}), P("sucesso");
		} catch (e) {
			U(null), P("erro"), M(J(e));
		}
	}, an = async () => {
		if (!O && w.length === 0) {
			P("erro"), M(x.erroEntradaVazia);
			return;
		}
		if (O) {
			await Y(O, E || x.origemTextoColado, A ? null : w);
			return;
		}
		if (u(w, S).exceeded) {
			P("erro"), M(x.avisoLimiteUltrapassado(_(S, b)));
			return;
		}
		let e = ce.encode(w);
		await Y(e, E || x.origemTextoColado, w);
	}, on = async (e) => {
		if (M(null), j(null), U(null), e.size > S) P("erro"), M(x.avisoLimiteUltrapassado(_(S, b)));
		else try {
			let t = new Uint8Array(await e.arrayBuffer());
			if (ie(t)) {
				await rn(t, e.name);
				return;
			}
			let n = "", r = !1;
			try {
				n = le.decode(t);
			} catch {
				r = !0, j(x.avisoBinario);
			}
			D(e.name), T(n), k(t), await Y(t, e.name, r ? null : n);
		} catch (e) {
			P("erro"), M(J(e));
		}
	}, sn = async (e) => {
		if (M(null), j(null), e.size > S) P("erro"), M(x.avisoLimiteUltrapassado(_(S, b)));
		else try {
			let t = new Uint8Array(await e.arrayBuffer());
			await rn(t, e.name);
		} catch (e) {
			P("erro"), M(e instanceof Error ? e.message : x.erroArquivoInvalido);
		}
	}, cn = () => {
		W.current?.cancelar();
	}, ln = () => {
		N === "processando" && W.current?.cancelar(), T(""), D(x.origemTextoColado), k(null), j(null), M(null), R(null), z(null), V(null), U(null), P("vazio");
	}, un = (e) => {
		T(e), k(null), j(null), N === "erro" && (M(null), P(L || H ? "sucesso" : "vazio")), E !== x.origemTextoColado && D(x.origemTextoColado);
	}, dn = (e) => {
		e.preventDefault(), I(!1);
		let t = e.dataTransfer.files?.[0];
		t && on(t);
	}, er = async (e, t) => {
		try {
			await navigator.clipboard.writeText(t), ct(e), G.current && clearTimeout(G.current), G.current = setTimeout(() => ct(null), 1500);
		} catch {}
	}, X = L !== null && L.tamanhoOriginal > 0 && L.tamanhoComprimido > L.tamanhoOriginal, Z = L ? Math.max(L.tamanhoOriginal, L.tamanhoComprimido, L.gzip?.tamanhoComprimido ?? 0, 1) : 1, Q = L ? function(e) {
		let t = e.lastIndexOf(".");
		return t <= 0 ? e : e.slice(0, t);
	}(L.nomeArquivo || "dados") : "dados", tr = L ? de(L.nomeArquivo || "dados", L.modo, O === null) : ".txt", $ = L ? Math.max(L.stats.compressedBytes, 1) : 1, nr = h ? `clw-root ${h}` : "clw-root";
	return /* @__PURE__ */ l("div", {
		className: nr,
		"data-clw-theme": e,
		lang: b,
		role: "region",
		"aria-label": x.titulo,
		children: [
			/* @__PURE__ */ c("div", {
				className: "clw-header",
				children: /* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("h2", {
					className: "clw-title",
					children: x.titulo
				}), /* @__PURE__ */ c("p", {
					className: "clw-subtitle",
					children: x.subtitulo
				})] })
			}),
			/* @__PURE__ */ l("div", {
				className: "clw-meta-row",
				children: [/* @__PURE__ */ l("div", {
					className: "clw-meta-inline",
					children: [
						/* @__PURE__ */ c("span", {
							className: "clw-meta-name",
							children: E
						}),
						/* @__PURE__ */ c("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ c("span", {
							className: `clw-mono ${q.exceedsLimit ? "clw-meta-over" : ""}`,
							children: q.exceedsLimit ? `> ${_(S, b)}` : `${g(q.bytes, b)} ${x.bytesUnidade}`
						}),
						/* @__PURE__ */ c("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ l("span", {
							className: "clw-mono",
							children: [
								g(q.chars, b),
								" ",
								x.caracteresLabel
							]
						}),
						/* @__PURE__ */ c("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ l("span", { children: [
							x.limiteLabel,
							": ",
							_(S, b)
						] }),
						/* @__PURE__ */ c("span", {
							"aria-hidden": "true",
							children: "·"
						}),
						/* @__PURE__ */ c("span", { children: O ? x.origemArquivoLocal : "UTF-8" })
					]
				}), /* @__PURE__ */ l("div", {
					className: "clw-toolbar",
					children: [/* @__PURE__ */ c("button", {
						type: "button",
						className: "clw-btn clw-btn-sm",
						onClick: () => ut.current?.click(),
						disabled: N === "processando",
						children: x.btnEnviarArquivo
					}), /* @__PURE__ */ c("button", {
						type: "button",
						className: "clw-btn clw-btn-ghost clw-btn-sm",
						onClick: ln,
						disabled: N === "vazio" && !O && w.length === 0 && !L && !H,
						children: x.btnLimpar
					})]
				})]
			}),
			/* @__PURE__ */ c("input", {
				ref: ut,
				type: "file",
				accept: ".json,.txt,.log,.csv,.ndjson,.xml,.md,.cljson,application/json,text/plain",
				className: "clw-hidden-input",
				"aria-label": x.btnEnviarArquivo,
				onChange: (e) => {
					let t = e.target.files?.[0];
					t && on(t), e.target.value = "";
				}
			}),
			/* @__PURE__ */ c("input", {
				ref: dt,
				type: "file",
				accept: ".cljson",
				className: "clw-hidden-input",
				"aria-label": x.btnAbrirCljson,
				onChange: (e) => {
					let t = e.target.files?.[0];
					t && sn(t), e.target.value = "";
				}
			}),
			/* @__PURE__ */ l("div", {
				className: `clw-dropzone ${at ? "clw-dropzone-active" : ""}`,
				onDragOver: (e) => {
					e.preventDefault(), I(!0);
				},
				onDragLeave: () => I(!1),
				onDrop: dn,
				children: [
					/* @__PURE__ */ c("label", {
						htmlFor: y,
						className: "clw-sr-only",
						children: x.inputLabel
					}),
					/* @__PURE__ */ c("textarea", {
						id: y,
						className: "clw-textarea",
						value: w,
						onChange: (e) => un(e.target.value),
						spellCheck: !1,
						placeholder: x.inputPlaceholder,
						disabled: N === "processando"
					}),
					at && /* @__PURE__ */ c("div", {
						className: "clw-drop-overlay",
						children: x.dropHint
					})
				]
			}),
			/* @__PURE__ */ l("div", {
				className: "clw-actions",
				children: [/* @__PURE__ */ c("button", {
					type: "button",
					className: "clw-btn-link",
					onClick: () => dt.current?.click(),
					disabled: N === "processando",
					children: x.btnAbrirCljson
				}), /* @__PURE__ */ l("div", {
					className: "clw-toolbar",
					children: [N === "processando" && /* @__PURE__ */ c("button", {
						type: "button",
						className: "clw-btn",
						onClick: cn,
						children: x.btnCancelar
					}), /* @__PURE__ */ c("button", {
						type: "button",
						className: "clw-btn clw-btn-primary",
						onClick: () => void an(),
						disabled: N === "processando" || !O && w.length === 0,
						children: x.btnComprimir
					})]
				})]
			}),
			A && /* @__PURE__ */ c("div", {
				className: "clw-banner clw-banner-warn",
				role: "status",
				"aria-live": "polite",
				children: /* @__PURE__ */ c("span", { children: A })
			}),
			/* @__PURE__ */ l("div", {
				id: nt,
				"aria-live": N === "erro" ? "assertive" : "polite",
				children: [N === "processando" && /* @__PURE__ */ l("div", {
					className: "clw-processing",
					role: "status",
					children: [/* @__PURE__ */ c("div", {
						className: "clw-processing-top",
						children: /* @__PURE__ */ c("span", { children: x.estadoProcessando[it] })
					}), /* @__PURE__ */ c("div", {
						className: "clw-progress-track",
						"aria-hidden": "true",
						children: /* @__PURE__ */ c("div", { className: "clw-progress-bar" })
					})]
				}), N === "erro" && rt && /* @__PURE__ */ c("div", {
					className: "clw-banner clw-banner-error",
					role: "alert",
					children: /* @__PURE__ */ c("div", { children: /* @__PURE__ */ c("p", {
						className: "clw-banner-body",
						children: rt
					}) })
				})]
			}),
			H && /* @__PURE__ */ l("div", {
				className: "clw-decomp",
				role: "region",
				"aria-label": x.decompTitulo(H.nomeArquivo),
				children: [
					/* @__PURE__ */ l("div", {
						className: "clw-decomp-head",
						children: [/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("h3", {
							className: "clw-section-title",
							children: x.decompTitulo(H.nomeArquivo)
						}), /* @__PURE__ */ c("p", {
							className: "clw-note clw-num",
							children: x.decompResumo(_(H.tamanhoComprimido, b), _(H.tamanhoOriginal, b), v(H.tempoDescompressaoMs, b), H.dicionarioEntradas)
						})] }), /* @__PURE__ */ c("button", {
							type: "button",
							className: "clw-btn clw-btn-ghost clw-btn-sm",
							onClick: () => {
								U(null), L || P("vazio");
							},
							"aria-label": x.decompFechar,
							children: "×"
						})]
					}),
					/* @__PURE__ */ l("div", {
						className: "clw-hash-row",
						children: [/* @__PURE__ */ c("span", {
							className: "clw-hash-label",
							children: x.decompShaLabel
						}), /* @__PURE__ */ c("code", {
							className: "clw-hash-value",
							children: H.sha256
						})]
					}),
					H.modo === "raw" && /* @__PURE__ */ c("div", {
						className: "clw-banner clw-banner-warn",
						role: "status",
						children: /* @__PURE__ */ c("span", { children: x.decompBinarioNota })
					}),
					/* @__PURE__ */ c("div", {
						className: "clw-downloads",
						children: /* @__PURE__ */ c("button", {
							type: "button",
							className: "clw-btn clw-btn-primary clw-btn-sm",
							onClick: () => {
								let e = H.nomeArquivo.replace(/\.cljson$/i, ""), t = de(H.nomeArquivo, H.modo);
								d(H.bytes, `${e}-restaurado${t}`, et(H.modo));
							},
							children: x.btnBaixarRestaurado
						})
					}),
					H.texto === null ? /* @__PURE__ */ c("p", {
						className: "clw-note",
						children: x.inspectorPreviaBinaria
					}) : /* @__PURE__ */ l("pre", {
						className: "clw-preview",
						children: [H.texto.slice(0, 2e3), H.texto.length > 2e3 ? `
${x.inspectorPreviaTruncada}` : ""]
					})
				]
			}),
			N === "vazio" && !L && !H && /* @__PURE__ */ l("div", {
				className: "clw-empty",
				children: [/* @__PURE__ */ c("h3", {
					className: "clw-empty-title",
					children: x.estadoVazioTitulo
				}), /* @__PURE__ */ c("p", {
					className: "clw-empty-text",
					children: x.estadoVazioTexto
				})]
			}),
			L && /* @__PURE__ */ l("div", {
				className: "clw-result",
				"aria-live": "polite",
				children: [
					/* @__PURE__ */ c("div", {
						className: `clw-banner ${L.roundTripOk ? "clw-banner-ok" : "clw-banner-error"}`,
						role: L.roundTripOk ? "status" : "alert",
						children: /* @__PURE__ */ l("div", {
							style: { width: "100%" },
							children: [
								/* @__PURE__ */ c("p", {
									className: "clw-banner-title",
									children: L.roundTripOk ? x.seloIdentico : x.seloDivergente
								}),
								/* @__PURE__ */ c("p", {
									className: "clw-banner-body",
									children: L.roundTripOk ? x.seloIdenticoDesc(L.tamanhoOriginal) : x.seloDivergenteDesc
								}),
								/* @__PURE__ */ l("div", {
									className: "clw-hashes",
									children: [/* @__PURE__ */ l("div", {
										className: "clw-hash-row",
										children: [/* @__PURE__ */ c("span", {
											className: "clw-hash-label",
											children: x.hashOriginal
										}), /* @__PURE__ */ l("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 8,
												minWidth: 0
											},
											children: [/* @__PURE__ */ c("code", {
												className: "clw-hash-value",
												children: L.sha256
											}), /* @__PURE__ */ c("button", {
												type: "button",
												className: "clw-btn clw-btn-ghost clw-btn-sm",
												onClick: () => void er("orig", L.sha256),
												"aria-label": `${x.btnCopiarHash} ${x.hashOriginal}`,
												children: st === "orig" ? x.hashCopiado : x.btnCopiarHash
											})]
										})]
									}), /* @__PURE__ */ l("div", {
										className: "clw-hash-row",
										children: [/* @__PURE__ */ c("span", {
											className: "clw-hash-label",
											children: x.hashRestaurado
										}), /* @__PURE__ */ l("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 8,
												minWidth: 0
											},
											children: [/* @__PURE__ */ c("code", {
												className: "clw-hash-value",
												children: L.sha256Restaurado
											}), /* @__PURE__ */ c("button", {
												type: "button",
												className: "clw-btn clw-btn-ghost clw-btn-sm",
												onClick: () => void er("rest", L.sha256Restaurado),
												"aria-label": `${x.btnCopiarHash} ${x.hashRestaurado}`,
												children: st === "rest" ? x.hashCopiado : x.btnCopiarHash
											})]
										})]
									})]
								})
							]
						})
					}),
					X && /* @__PURE__ */ c("div", {
						className: "clw-banner clw-banner-warn",
						role: "status",
						children: /* @__PURE__ */ c("span", { children: x.avisoCresceu })
					}),
					L.modo === "raw" && /* @__PURE__ */ c("div", {
						className: "clw-banner clw-banner-warn",
						role: "status",
						children: /* @__PURE__ */ c("span", { children: x.avisoModoRaw })
					}),
					/* @__PURE__ */ l("div", {
						className: "clw-metrics-grid",
						children: [
							/* @__PURE__ */ l("div", {
								className: "clw-metric-cell",
								children: [
									/* @__PURE__ */ c("p", {
										className: "clw-metric-label",
										children: x.labelOriginal
									}),
									/* @__PURE__ */ c("p", {
										className: "clw-metric-value",
										children: _(L.tamanhoOriginal, b)
									}),
									/* @__PURE__ */ l("p", {
										className: "clw-metric-sub",
										children: [
											g(L.tamanhoOriginal, b),
											" ",
											x.bytesUnidade,
											" ·",
											" ",
											x.modos[L.modo]
										]
									})
								]
							}),
							/* @__PURE__ */ l("div", {
								className: "clw-metric-cell",
								children: [
									/* @__PURE__ */ c("p", {
										className: "clw-metric-label",
										children: x.labelCld1
									}),
									/* @__PURE__ */ c("p", {
										className: `clw-metric-value ${X ? "clw-metric-warn" : "clw-metric-accent"}`,
										children: _(L.tamanhoComprimido, b)
									}),
									/* @__PURE__ */ l("p", {
										className: "clw-metric-sub",
										children: [
											g(L.tamanhoComprimido, b),
											" ",
											x.bytesUnidade
										]
									})
								]
							}),
							/* @__PURE__ */ l("div", {
								className: "clw-metric-cell",
								children: [
									/* @__PURE__ */ l("p", {
										className: "clw-metric-label",
										children: [
											x.labelTaxa,
											" · ",
											x.labelEconomia
										]
									}),
									/* @__PURE__ */ c("p", {
										className: `clw-metric-value ${X ? "clw-metric-warn" : ""}`,
										children: ue(L.tamanhoOriginal, L.tamanhoComprimido, b)
									}),
									/* @__PURE__ */ l("p", {
										className: "clw-metric-sub",
										children: [
											g(Math.abs(L.economiaPercentual), b, 1),
											"%",
											" ",
											L.economiaPercentual >= 0 ? x.menor : x.maior
										]
									})
								]
							}),
							C && /* @__PURE__ */ l("div", {
								className: "clw-metric-cell",
								children: [/* @__PURE__ */ c("p", {
									className: "clw-metric-label",
									children: x.labelGzip
								}), L.gzip?.suportado && L.gzip.tamanhoComprimido !== void 0 ? /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("p", {
									className: "clw-metric-value",
									children: _(L.gzip.tamanhoComprimido, b)
								}), /* @__PURE__ */ l("p", {
									className: "clw-metric-sub",
									children: [
										ue(L.tamanhoOriginal, L.gzip.tamanhoComprimido, b),
										" ",
										"· ",
										g(Math.abs(L.gzip.economiaPercentual ?? 0), b, 1),
										"%",
										" ",
										(L.gzip.economiaPercentual ?? 0) >= 0 ? x.menor : x.maior
									]
								})] }) : /* @__PURE__ */ l(s, { children: [/* @__PURE__ */ c("p", {
									className: "clw-metric-value",
									style: { fontSize: 14 },
									children: "—"
								}), /* @__PURE__ */ c("p", {
									className: "clw-metric-sub",
									children: L.gzip?.erro ?? x.gzipIndisponivel
								})] })]
							}),
							/* @__PURE__ */ l("div", {
								className: "clw-metric-cell",
								children: [
									/* @__PURE__ */ c("p", {
										className: "clw-metric-label",
										children: x.labelTempo
									}),
									/* @__PURE__ */ c("p", {
										className: "clw-metric-value",
										children: v(L.tempoCompressaoMs + L.tempoDescompressaoMs, b)
									}),
									/* @__PURE__ */ l("p", {
										className: "clw-metric-sub",
										children: [
											x.labelTempoComprimir,
											" ",
											v(L.tempoCompressaoMs, b),
											" ·",
											" ",
											x.labelTempoAbrir,
											" ",
											v(L.tempoDescompressaoMs, b)
										]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ l("div", {
						className: "clw-bars-box",
						children: [
							/* @__PURE__ */ c("h3", {
								className: "clw-section-title",
								children: x.comparacaoTitulo
							}),
							/* @__PURE__ */ l("div", {
								className: "clw-bar-row",
								children: [/* @__PURE__ */ l("div", {
									className: "clw-bar-header",
									children: [/* @__PURE__ */ c("span", { children: x.labelOriginal }), /* @__PURE__ */ l("span", {
										className: "clw-mono",
										children: [g(L.tamanhoOriginal, b), " B"]
									})]
								}), /* @__PURE__ */ c("div", {
									className: "clw-bar-track",
									children: /* @__PURE__ */ c("div", {
										className: "clw-bar-fill-orig",
										style: { width: `${Math.max(L.tamanhoOriginal / Z * 100, L.tamanhoOriginal > 0 ? .8 : 0)}%` }
									})
								})]
							}),
							/* @__PURE__ */ l("div", {
								className: "clw-bar-row",
								children: [/* @__PURE__ */ l("div", {
									className: "clw-bar-header",
									children: [/* @__PURE__ */ c("span", { children: x.labelCld1 }), /* @__PURE__ */ l("span", {
										className: "clw-mono",
										children: [g(L.tamanhoComprimido, b), " B"]
									})]
								}), /* @__PURE__ */ c("div", {
									className: "clw-bar-track",
									children: /* @__PURE__ */ c("div", {
										className: "clw-bar-fill-cld1",
										style: { width: `${Math.max(L.tamanhoComprimido / Z * 100, L.tamanhoComprimido > 0 ? .8 : 0)}%` }
									})
								})]
							}),
							C && L.gzip?.suportado && L.gzip.tamanhoComprimido !== void 0 && /* @__PURE__ */ l("div", {
								className: "clw-bar-row",
								children: [/* @__PURE__ */ l("div", {
									className: "clw-bar-header",
									children: [/* @__PURE__ */ c("span", { children: x.labelGzip }), /* @__PURE__ */ l("span", {
										className: "clw-mono",
										children: [g(L.gzip.tamanhoComprimido, b), " B"]
									})]
								}), /* @__PURE__ */ c("div", {
									className: "clw-bar-track",
									children: /* @__PURE__ */ c("div", {
										className: "clw-bar-fill-gzip",
										style: { width: `${Math.max(L.gzip.tamanhoComprimido / Z * 100, L.gzip.tamanhoComprimido > 0 ? .8 : 0)}%` }
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ l("div", {
						className: "clw-downloads",
						children: [
							/* @__PURE__ */ c("button", {
								type: "button",
								className: "clw-btn clw-btn-primary clw-btn-sm",
								onClick: () => d(L.bytes, `${Q}.cljson`, "application/octet-stream"),
								children: x.btnBaixarCljson
							}),
							ot && /* @__PURE__ */ l("button", {
								type: "button",
								className: "clw-btn clw-btn-sm",
								onClick: () => d(ot, `${Q}-restaurado${tr}`, et(L.modo)),
								children: [
									x.btnBaixarRestaurado,
									" (",
									tr,
									")"
								]
							}),
							C && L.gzip?.suportado && L.gzip.bytes && /* @__PURE__ */ c("button", {
								type: "button",
								className: "clw-btn clw-btn-sm",
								onClick: () => d(L.gzip.bytes, `${Q}${tr}.gz`, "application/gzip"),
								children: x.btnBaixarGzip
							})
						]
					}),
					/* @__PURE__ */ l("details", {
						className: "clw-inspector",
						children: [/* @__PURE__ */ l("summary", {
							className: "clw-inspector-summary",
							children: [/* @__PURE__ */ c("span", { children: x.inspectorTitulo }), /* @__PURE__ */ l("span", {
								className: "clw-mono",
								style: {
									fontWeight: 500,
									fontSize: 12
								},
								children: [
									L.stats.dictionaryCount,
									" · ",
									_(L.stats.dictionaryBytes, b)
								]
							})]
						}), /* @__PURE__ */ l("div", {
							className: "clw-inspector-body",
							children: [
								/* @__PURE__ */ l("div", {
									className: "clw-bar-track",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ c("div", {
											className: "clw-bar-fill-hdr",
											style: { width: `${L.stats.headerBytes / $ * 100}%` }
										}),
										/* @__PURE__ */ c("div", {
											className: "clw-bar-fill-dict",
											style: { width: `${L.stats.dictionaryBytes / $ * 100}%` }
										}),
										/* @__PURE__ */ c("div", {
											className: "clw-bar-fill-stream",
											style: { width: `${L.stats.streamBytes / $ * 100}%` }
										})
									]
								}),
								/* @__PURE__ */ l("div", {
									className: "clw-inspector-stats",
									children: [
										/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("span", {
											className: "clw-stat-label",
											children: x.inspectorCabecalho
										}), /* @__PURE__ */ l("span", {
											className: "clw-stat-value",
											children: [g(L.stats.headerBytes, b), " B"]
										})] }),
										/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("span", {
											className: "clw-stat-label",
											children: x.inspectorDicionario
										}), /* @__PURE__ */ l("span", {
											className: "clw-stat-value",
											children: [g(L.stats.dictionaryBytes, b), " B"]
										})] }),
										/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("span", {
											className: "clw-stat-label",
											children: x.inspectorFluxo
										}), /* @__PURE__ */ l("span", {
											className: "clw-stat-value",
											children: [g(L.stats.streamBytes, b), " B"]
										})] }),
										/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("span", {
											className: "clw-stat-label",
											children: x.inspectorRefDict
										}), /* @__PURE__ */ c("span", {
											className: "clw-stat-value",
											children: g(L.stats.dictRefCount, b)
										})] }),
										/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("span", {
											className: "clw-stat-label",
											children: x.inspectorRefSeq
										}), /* @__PURE__ */ c("span", {
											className: "clw-stat-value",
											children: g(L.stats.seqRefCount, b)
										})] }),
										/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("span", {
											className: "clw-stat-label",
											children: x.inspectorLiterais
										}), /* @__PURE__ */ c("span", {
											className: "clw-stat-value",
											children: g(L.stats.literalCount, b)
										})] })
									]
								}),
								L.stats.topEntries.length > 0 ? /* @__PURE__ */ c("div", {
									className: "clw-table-wrap",
									children: /* @__PURE__ */ l("table", {
										className: "clw-table",
										children: [/* @__PURE__ */ c("thead", { children: /* @__PURE__ */ l("tr", { children: [
											/* @__PURE__ */ c("th", { children: x.inspectorTabelaIndice }),
											/* @__PURE__ */ c("th", { children: x.inspectorTabelaToken }),
											/* @__PURE__ */ c("th", {
												className: "clw-table-num",
												children: x.inspectorTabelaOcorrencias
											}),
											/* @__PURE__ */ c("th", {
												className: "clw-table-num",
												children: x.inspectorTabelaEconomia
											})
										] }) }), /* @__PURE__ */ c("tbody", { children: L.stats.topEntries.slice(0, 15).map((e) => /* @__PURE__ */ l("tr", { children: [
											/* @__PURE__ */ l("td", {
												className: "clw-mono",
												children: ["#", e.id]
											}),
											/* @__PURE__ */ c("td", { children: /* @__PURE__ */ c("code", {
												className: "clw-token-code",
												children: e.token.replace(/\\/g, "\\\\").replace(/\r/g, "\\r").replace(/\n/g, "\\n").replace(/\t/g, "\\t")
											}) }),
											/* @__PURE__ */ c("td", {
												className: "clw-table-num",
												children: g(e.count, b)
											}),
											/* @__PURE__ */ l("td", {
												className: "clw-table-num",
												children: [g(e.savedBytes, b), " B"]
											})
										] }, e.id)) })]
									})
								}) : /* @__PURE__ */ c("p", {
									className: "clw-note",
									children: x.inspectorSemEntradas
								}),
								/* @__PURE__ */ l("div", { children: [/* @__PURE__ */ c("p", {
									className: "clw-section-title",
									style: { marginBottom: 6 },
									children: x.inspectorPrevia
								}), B === null ? /* @__PURE__ */ c("p", {
									className: "clw-note",
									children: x.inspectorPreviaBinaria
								}) : /* @__PURE__ */ l("pre", {
									className: "clw-preview",
									children: [B.slice(0, 2e3), B.length > 2e3 ? `
${x.inspectorPreviaTruncada}` : ""]
								})] })
							]
						})]
					}),
					/* @__PURE__ */ c("p", {
						className: "clw-note",
						children: x.notaChecksumV1
					})
				]
			}),
			/* @__PURE__ */ c("div", {
				className: "clw-footer",
				children: x.notaEscopoRodape
			})
		]
	});
}
export { y as CompressorWidget, f as DEFAULT_LIMITE_BYTES };
