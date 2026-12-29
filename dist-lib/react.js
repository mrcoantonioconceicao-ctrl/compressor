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
	notaChecksumV1: "CLD1 v1 (legado): sem checksum embutido — compare o SHA-256 acima com o original salvo para comprovar integridade.",
	notaChecksumV2: "CLD1 v2: checksum SHA-256 de 32 bytes embutido e verificado (+32 B no arquivo).",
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
	notaChecksumV1: "CLD1 v1 (legacy): no embedded checksum — compare the SHA-256 above with the saved original to verify integrity.",
	notaChecksumV2: "CLD1 v2: embedded 32-byte SHA-256 checksum verified (+32 B overhead).",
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
			let t = new Blob(["(function(){var e=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,961987163,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,310598401,607225278,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0xfc19dc6,604807628,770255983,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x6ca6351,338241895,666307205,773529912,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,275423344,430227734,506948616,659060556,883997877,958139571,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);function t(e,t){return e>>>t|e<<32-t}function n(n){let r=0x6a09e667,i=0xbb67ae85,a=0x3c6ef372,o=0xa54ff53a,s=0x510e527f,c=0x9b05688c,l=528734635,u=0x5be0cd19,d=new Uint32Array(64),f=new Uint8Array(64),p=n.byteLength,m=p-p%64,h=(n,f)=>{for(let e=0;e<16;e++){let t=f+e*4;d[e]=(n[t]<<24|n[t+1]<<16|n[t+2]<<8|n[t+3])>>>0}for(let e=16;e<64;e++){let n=(t(d[e-15],7)^t(d[e-15],18)^d[e-15]>>>3)>>>0,r=(t(d[e-2],17)^t(d[e-2],19)^d[e-2]>>>10)>>>0;d[e]=d[e-16]+n+d[e-7]+r>>>0}let p=r,m=i,h=a,g=o,_=s,v=c,y=l,b=u;for(let n=0;n<64;n++){let r=(t(_,6)^t(_,11)^t(_,25))>>>0,i=(_&v^~_&y)>>>0,a=b+r+i+e[n]+d[n]>>>0,o=((t(p,2)^t(p,13)^t(p,22))>>>0)+((p&m^p&h^m&h)>>>0)>>>0;b=y,y=v,v=_,_=g+a>>>0,g=h,h=m,m=p,p=a+o>>>0}r=r+p>>>0,i=i+m>>>0,a=a+h>>>0,o=o+g>>>0,s=s+_>>>0,c=c+v>>>0,l=l+y>>>0,u=u+b>>>0};for(let e=0;e<m;e+=64)h(n,e);let g=p-m;f.fill(0),g>0&&f.set(n.subarray(m),0),f[g]=128,g>=56&&(h(f,0),f.fill(0));let _=Math.floor(p*8/4294967296)>>>0,v=p*8>>>0;f[56]=_>>>24&255,f[57]=_>>>16&255,f[58]=_>>>8&255,f[59]=_&255,f[60]=v>>>24&255,f[61]=v>>>16&255,f[62]=v>>>8&255,f[63]=v&255,h(f,0);let y=new Uint8Array(32),b=[r,i,a,o,s,c,l,u];for(let e=0;e<8;e++)y[e*4]=b[e]>>>24&255,y[e*4+1]=b[e]>>>16&255,y[e*4+2]=b[e]>>>8&255,y[e*4+3]=b[e]&255;return y}var r=Object.freeze({MAX_DECODED_BYTES:67108864,MAX_DICT_ENTRIES:65536,MAX_TOKEN_BYTES:1048576,MAX_TOTAL_TOKENS:2e6,MAX_SEQ_LEN:65536,MAX_VARINT_BYTES:5,MAX_SEQ_WINDOW:4096}),i=class e extends Error{constructor(t,n){super(n),this.name=`CodecSecurityError`,this.code=t,Object.setPrototypeOf(this,e.prototype)}},a=new Uint8Array([67,76,68,49]),o=1,s=2,c=0,l=1,u=2,d=127,f=16511,p=32,m=224,h=225,g=226,_=r.MAX_SEQ_WINDOW,v=12,y=3,b=new TextEncoder,x=new TextDecoder(`utf-8`,{fatal:!0}),S=class{constructor(e=1024){this.len=0,this.buf=new Uint8Array(Math.max(64,e))}get length(){return this.len}ensure(e){let t=this.len+e;if(t<=this.buf.length)return;let n=this.buf.length*2;for(;n<t;)n*=2;let r=new Uint8Array(n);r.set(this.buf.subarray(0,this.len),0),this.buf=r}writeByte(e){this.ensure(1),this.buf[this.len++]=e&255}writeBytes(e){e.length!==0&&(this.ensure(e.length),this.buf.set(e,this.len),this.len+=e.length)}writeVarint(e){if(!Number.isInteger(e)||e<0||e>0xffffffff)throw new i(`VARINT_OUT_OF_RANGE`,`Valor varint fora do intervalo uint32.`);let t=e>>>0;for(this.ensure(r.MAX_VARINT_BYTES);t>=128;)this.buf[this.len++]=t&127|128,t>>>=7;this.buf[this.len++]=t}toUint8Array(){return this.buf.slice(0,this.len)}},C=class{constructor(e){this.buf=e,this.offset=0}get pos(){return this.offset}get remaining(){return this.buf.length-this.offset}readByte(){if(this.offset>=this.buf.length)throw new i(`TRUNCATED_INPUT`,`Fim inesperado do fluxo comprimido.`);return this.buf[this.offset++]}readSlice(e){if(!Number.isInteger(e)||e<0||e>this.remaining)throw new i(`TRUNCATED_INPUT`,`Dados truncados no arquivo comprimido.`);let t=this.buf.subarray(this.offset,this.offset+e);return this.offset+=e,t}readVarint(){let e=0,t=0;for(let n=0;n<r.MAX_VARINT_BYTES;n++){let a=this.readByte();if(n===r.MAX_VARINT_BYTES-1){if(a&128)throw new i(`VARINT_OVERFLOW`,`Varint excede o limite de 5 bytes.`);if(a&240)throw new i(`VARINT_OVERFLOW`,`Varint excede o limite de 32 bits sem sinal.`)}if(!(a&128)&&n>0&&a===0)throw new i(`VARINT_NON_CANONICAL`,`Varint não-canônico detectado (zeros à esquerda).`);if(e|=(a&127)<<t,!(a&128))return e>>>0;t+=7}throw new i(`VARINT_INVALID`,`Valor varint inválido no arquivo comprimido.`)}};function w(e){let t=e>>>0,n=1;for(;t>=128;)t>>>=7,n++;return n}function T(e){return e<=d?1:e<=f?2:1+w(e)}function E(e){return e>=1&&e<=p?1+e:1+w(e)+e}function D(e){return e===32||e===9||e===10||e===13}function O(e){return e>=48&&e<=57||e===45}function k(e){return e>=48&&e<=57||e===45||e===43||e===46||e===101||e===69}function A(e){return e>=48&&e<=57||e>=65&&e<=90||e>=97&&e<=122||e===95||e>=192}function j(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(i===34){let i=r+1,a=!1;for(;i<n;){let t=e.charCodeAt(i);if(t===92)i+=2;else{if(t===34){i++,a=!0;break}i++}}if(a){let a=i;for(;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;if(a<n&&e.charCodeAt(a)===58){for(a++;a<n&&(e.charCodeAt(a)===32||e.charCodeAt(a)===9);)a++;t.push(e.slice(r,a)),r=a;continue}}t.push(e.slice(r,Math.min(i,n))),r=Math.min(i,n)}else if(D(i)||i===44||i===123||i===125||i===91||i===93||i===58){let i=r;for(r++;r<n;){let t=e.charCodeAt(r);if(D(t)||t===44||t===123||t===125||t===91||t===93||t===58)r++;else break}let a=e.slice(i,r);if(a.length<=24)t.push(a);else for(let e=0;e<a.length;e+=16)t.push(a.slice(e,e+16))}else if(O(i)){let i=r;for(r++;r<n&&k(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else if(A(i)){let i=r;for(r++;r<n&&A(e.charCodeAt(r));)r++;t.push(e.slice(i,r))}else t.push(e[r]),r++}return t}function M(e){let t=[],n=e.length,r=0;for(;r<n;){let i=e.charCodeAt(r);if(D(i)){let i=r;for(r++;r<n&&D(e.charCodeAt(r));)r++;let a=e.slice(i,r);for(let e=0;e<a.length;e+=24)t.push(a.slice(e,e+24));continue}if(A(i)){let i=r;for(r++;r<n&&A(e.charCodeAt(r));)r++;t.push(e.slice(i,r));continue}let a=r;for(r++;r<n;){let t=e.charCodeAt(r);if(!D(t)&&!A(t)){if(r-a>=8)break;r++}else break}t.push(e.slice(a,r))}return t}function N(e){let t=e.trimStart();if(t.length===0)return`text`;let n=t[0];if(n!==`{`&&n!==`[`)return`text`;try{return JSON.parse(e),`json`}catch{let t=e.slice(0,4096).match(/\"[^\"\\n]{1,64}\"\\s*:/g);return t&&t.length>=3?`json`:`text`}}function P(e){return e.length<6?!1:e[0]===a[0]&&e[1]===a[1]&&e[2]===a[2]&&e[3]===a[3]}function F(e,t){if(b.encode(e).length<=t)return[e];let n=[],r=0,i=0,a=0;for(;a<e.length;){let o=e.codePointAt(a),s=o>65535?2:1,c=o<=127?1:o<=2047?2:o<=65535?3:4;i+c>t&&a>r&&(n.push(e.slice(r,a)),r=a,i=0),i+=c,a+=s}return r<e.length&&n.push(e.slice(r)),n}function I(e){if(e.byteLength>r.MAX_DECODED_BYTES)throw new i(`INPUT_LIMIT_EXCEEDED`,`Entrada excede o limite máximo permitido (${r.MAX_DECODED_BYTES} bytes).`);let t=performance.now(),o=null;try{let t=x.decode(e),n=b.encode(t);if(n.length===e.length){let r=!0;for(let t=0;t<e.length;t++)if(e[t]!==n[t]){r=!1;break}r&&(o=t)}}catch{o=null}let C=n(e),D=()=>{let n=new S(6+e.length+32);n.writeBytes(a),n.writeByte(s),n.writeByte(c),n.writeVarint(e.length),n.writeBytes(e),n.writeBytes(C);let r=n.toUint8Array();return{bytes:r,stats:{mode:`raw`,version:2,originalBytes:e.length,compressedBytes:r.length,headerBytes:r.length-e.length-32,dictionaryBytes:0,streamBytes:e.length,checksumBytes:32,totalTokens:0,dictionaryCount:0,dictRefCount:0,seqRefCount:0,seqTokensCovered:0,literalCount:0,topEntries:[],timeMs:performance.now()-t}}};if(o===null)return D();let O=N(o),k=O===`json`?j(o):M(o),A=[];for(let e=0;e<k.length;e++){let t=k[e];if(t.length!==0){if(t.length*3<=r.MAX_TOKEN_BYTES)A.push(t);else{let e=F(t,r.MAX_TOKEN_BYTES);for(let t=0;t<e.length;t++)A.push(e[t])}}}if(A.length>r.MAX_TOTAL_TOKENS)return D();let P=new Map;for(let e=0;e<A.length;e++){let t=A[e],n=P.get(t);n?n.count++:P.set(t,{count:1,bytes:b.encode(t)})}let I=[];for(let[e,t]of P){if(t.count<2||t.bytes.length===0||t.bytes.length>r.MAX_TOKEN_BYTES)continue;let n=t.count*E(t.bytes.length),i=w(t.bytes.length)+t.bytes.length+t.count*1;n>i&&I.push({token:e,bytes:t.bytes,count:t.count,optimisticSavings:n-i})}I.sort((e,t)=>t.count===e.count?t.optimisticSavings-e.optimisticSavings:t.count-e.count);let L=[];for(let e=0;e<I.length&&L.length<r.MAX_DICT_ENTRIES;e++){let t=I[e],n=T(L.length);t.count*E(t.bytes.length)>w(t.bytes.length)+t.bytes.length+t.count*n&&L.push(t)}let R=new Map,z=[];for(let e=0;e<L.length;e++){let t=L[e];R.set(t.token,e);let n=T(e),r=t.count*E(t.bytes.length),i=w(t.bytes.length)+t.bytes.length+t.count*n;z.push({id:e,token:t.token,byteLength:t.bytes.length,count:t.count,savedBytes:r-i,refBytes:n})}z.sort((e,t)=>t.savedBytes-e.savedBytes);let B=new Map,V=0,H=new Int32Array(A.length),U=new Uint32Array(A.length);for(let e=0;e<A.length;e++){let t=A[e],n=B.get(t);n===void 0&&(n=V++,B.set(t,n)),H[e]=n;let r=R.get(t);if(r!==void 0)U[e]=T(r);else{let n=P.get(t);U[e]=E(n.bytes.length)}}let W=new S(Math.max(256,e.length)+32);W.writeBytes(a),W.writeByte(s),W.writeByte(O===`json`?l:u),W.writeVarint(e.length);let G=W.length;W.writeVarint(L.length);for(let e=0;e<L.length;e++){let t=L[e].bytes;W.writeVarint(t.length),W.writeBytes(t)}let ee=W.length-G,te=W.length;W.writeVarint(A.length);let K=0,q=0,J=0,Y=0,X=new Map,Z=e=>{if(e+2>=A.length)return;let t=`${H[e]}:${H[e+1]}:${H[e+2]}`,n=X.get(t);n?(n.push(e),n.length>v&&n.shift()):(n=[e],X.set(t,n))},Q=0;for(;Q<A.length;){let e=0,t=0,n=0;if(Q+y<=A.length){let i=`${H[Q]}:${H[Q+1]}:${H[Q+2]}`,a=X.get(i);if(a)for(let i=a.length-1;i>=0;i--){let o=a[i],s=Q-o;if(s<=0||s>_)continue;let c=0,l=0,u=Math.min(A.length-Q,r.MAX_SEQ_LEN);for(;c<u&&H[o+c]===H[Q+c];)l+=U[Q+c],c++;if(c>=y){let r=1+w(s)+w(c),i=l-r;i>n&&(n=i,e=c,t=s)}}}if(n>0&&e>=y){W.writeByte(h),W.writeVarint(t),W.writeVarint(e),q++,J+=e;let n=Math.min(Q+e,Q+64);for(let e=Q;e<n;e++)Z(e);Q+=e;continue}let i=A[Q],a=R.get(i);if(a!==void 0){if(a<=d)W.writeByte(a);else if(a<=f){let e=a-128;W.writeByte(128|e>>8&63),W.writeByte(e&255)}else W.writeByte(g),W.writeVarint(a);K++}else{let e=P.get(i).bytes;e.length>=1&&e.length<=p?W.writeByte(192|e.length-1):(W.writeByte(m),W.writeVarint(e.length)),W.writeBytes(e),Y++}Z(Q),Q++}let $=W.length-te;W.writeBytes(C);let ne=W.toUint8Array();return{bytes:ne,stats:{mode:O,version:2,originalBytes:e.length,compressedBytes:ne.length,headerBytes:G,dictionaryBytes:ee,streamBytes:$,checksumBytes:32,totalTokens:A.length,dictionaryCount:L.length,dictRefCount:K,seqRefCount:q,seqTokensCovered:J,literalCount:Y,topEntries:z.slice(0,40),timeMs:performance.now()-t}}}function L(e){let t=performance.now();if(!P(e))throw new i(`INVALID_MAGIC`,`Formato inválido: cabeçalho CLD1 não encontrado.`);let a=e[4];if(a!==o&&a!==s)throw new i(`UNSUPPORTED_VERSION`,`Versão não suportada: ${a}.`);let p=a===s?2:1,_=null,v=e;if(p===2){if(e.byteLength<38)throw new i(`TRUNCATED_INPUT`,`Arquivo CLD1 v2 truncado: rodapé SHA-256 de 32 bytes ausente.`);let t=e.byteLength-32;_=e.subarray(t),v=e.subarray(0,t)}let y=e=>{if(!_)return!1;let t=n(e),r=0;for(let e=0;e<32;e++)r|=t[e]^_[e];if(r!==0)throw new i(`CHECKSUM_MISMATCH`,`Checksum SHA-256 embutido não corresponde ao conteúdo descomprimido.`);return!0},b=new C(v);b.readSlice(4),b.readByte();let x=b.readByte();if(x!==c&&x!==l&&x!==u)throw new i(`INVALID_MODE`,`Modo de compressão inválido: 0x${x.toString(16).padStart(2,`0`)}.`);let S=b.readVarint();if(S>r.MAX_DECODED_BYTES)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Tamanho declarado (${S} bytes) excede o limite máximo permitido (${r.MAX_DECODED_BYTES} bytes).`);if(x===c){if(S!==b.remaining)throw new i(S>b.remaining?`TRUNCATED_INPUT`:`TRAILING_BYTES`,`Tamanho declarado em modo bruto não corresponde ao restante do arquivo.`);let e=b.readSlice(S).slice();if(b.remaining!==0)throw new i(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);return{bytes:e,mode:`raw`,version:p,checksumVerified:y(e),dictionaryCount:0,dictRefCount:0,seqRefCount:0,literalCount:0,timeMs:performance.now()-t}}let w=x===l?`json`:`text`,T=b.readVarint();if(T>r.MAX_DICT_ENTRIES)throw new i(`DICT_LIMIT_EXCEEDED`,`Quantidade de entradas no dicionário (${T}) excede o limite máximo permitido (${r.MAX_DICT_ENTRIES}).`);if(T>b.remaining)throw new i(`TRUNCATED_INPUT`,`Dicionário truncado: número de entradas excede os bytes disponíveis.`);let E=Array(T);for(let e=0;e<T;e++){let t=b.readVarint();if(t===0||t>r.MAX_TOKEN_BYTES)throw new i(`INVALID_DICT_ENTRY`,`Tamanho de entrada do dicionário fora dos limites permitidos (${t} bytes).`);E[e]=b.readSlice(t)}let D=b.readVarint();if(D>r.MAX_TOTAL_TOKENS)throw new i(`TOKEN_LIMIT_EXCEEDED`,`Quantidade de tokens declarada (${D}) excede o limite máximo permitido (${r.MAX_TOTAL_TOKENS}).`);if(D>S)throw new i(`INVALID_TOKEN_COUNT`,`Quantidade de tokens declarada é inconsistente com o tamanho original esperado.`);let O=S,k=[],A=0,j=0,M=0,N=0;for(;k.length<D;){let e=b.readByte();if(e<=d){if(e>=E.length)throw new i(`INVALID_DICT_REF`,`Referência de dicionário inválida: ${e}.`);let t=E[e];if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(t),A+=t.length,j++}else if(e<=191){let t=b.readByte(),n=128+((e&63)<<8|t);if(n>=E.length)throw new i(`INVALID_DICT_REF`,`Referência estendida inválida: ${n}.`);let r=E[n];if(A+r.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(r),A+=r.length,j++}else if(e<=223){let t=(e&31)+1;if(A+t>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let n=b.readSlice(t);k.push(n),A+=n.length,N++}else if(e===m){let e=b.readVarint();if(e===0||e>r.MAX_TOKEN_BYTES)throw new i(`INVALID_LITERAL_LEN`,`Tamanho de literal longo fora dos limites permitidos (${e} bytes).`);if(A+e>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);let t=b.readSlice(e);k.push(t),A+=t.length,N++}else if(e===h){let e=b.readVarint(),t=b.readVarint();if(e===0||e>k.length||e>r.MAX_SEQ_WINDOW)throw new i(`INVALID_SEQUENCE_REF`,`Distância de referência de sequência inválida: ${e}.`);if(t===0||t>r.MAX_SEQ_LEN)throw new i(`INVALID_SEQUENCE_LEN`,`Comprimento de referência de sequência fora dos limites permitidos: ${t}.`);if(k.length+t>D)throw new i(`TOKEN_LIMIT_EXCEEDED`,`Referência de sequência excede a quantidade total de tokens declarada.`);let n=k.length-e;for(let e=0;e<t;e++){let t=k[n+e];if(!t)throw new i(`INVALID_SEQUENCE_REF`,`Índice fora dos limites na cópia de sequência.`);if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado durante cópia de sequência.`);k.push(t),A+=t.length}M++}else if(e===g){let e=b.readVarint();if(e<=f||e>=E.length)throw new i(`INVALID_DICT_REF`,`Referência grande inválida: ${e}.`);let t=E[e];if(A+t.length>O)throw new i(`OUTPUT_LIMIT_EXCEEDED`,`Saída descomprimida excede o tamanho declarado.`);k.push(t),A+=t.length,j++}else throw new i(`UNKNOWN_OPCODE`,`Opcode desconhecido: 0x${e.toString(16)}.`)}if(b.remaining!==0)throw new i(`TRAILING_BYTES`,`Bytes excedentes inesperados ao final do arquivo.`);if(A!==S)throw new i(`LENGTH_MISMATCH`,`Tamanho descomprimido (${A} bytes) diverge do tamanho declarado (${S} bytes).`);let F=new Uint8Array(A),I=0;for(let e=0;e<k.length;e++){let t=k[e];F.set(t,I),I+=t.length}return{bytes:F,mode:w,version:p,checksumVerified:y(F),dictionaryCount:T,dictRefCount:j,seqRefCount:M,literalCount:N,timeMs:performance.now()-t}}function R(){return typeof CompressionStream<`u`&&typeof DecompressionStream<`u`}async function z(e,t=r.MAX_DECODED_BYTES){let n=e.getReader(),a=[],o=0;try{for(;;){let{done:e,value:r}=await n.read();if(e)break;if(r){if(o+r.byteLength>t){try{await n.cancel(`Limite máximo de bytes excedido.`)}catch{}throw new i(`STREAM_LIMIT_EXCEEDED`,`Saída do stream gzip excedeu o limite máximo permitido (${t} bytes).`)}a.push(r),o+=r.byteLength}}}finally{n.releaseLock()}let s=new Uint8Array(o),c=0;for(let e=0;e<a.length;e++)s.set(a[e],c),c+=a[e].byteLength;return s}async function B(e,t,n){let r=new Uint8Array(e.byteLength);r.set(e);let i=t.writable.getWriter(),a=null,o=!1,s=i.write(r).then(()=>i.close()).catch(e=>{a=e,o=!0}).finally(()=>{i.releaseLock()}),c;try{c=await z(t.readable,n)}catch(e){try{await i.abort(e)}catch{}throw await s,e}if(await s,o)throw a;return c}async function V(e,t=r.MAX_DECODED_BYTES){if(e.byteLength>t)throw new i(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);let n=performance.now();return{bytes:await B(e,new CompressionStream(`gzip`),t),timeMs:performance.now()-n}}async function H(e,t=r.MAX_DECODED_BYTES){if(e.byteLength>t)throw new i(`STREAM_LIMIT_EXCEEDED`,`Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);let n=performance.now();return{bytes:await B(e,new DecompressionStream(`gzip`),t),timeMs:performance.now()-n}}async function U(e){if(typeof globalThis.crypto?.subtle?.digest!=`function`)throw new i(`CRYPTO_UNAVAILABLE`,`Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.`);let t=new Uint8Array(e.byteLength);t.set(e);let n=await globalThis.crypto.subtle.digest(`SHA-256`,t.buffer),r=new Uint8Array(n),a=``;for(let e=0;e<r.length;e++)a+=r[e].toString(16).padStart(2,`0`);return a}function W(e,t){if(e.length!==t.length)return!1;for(let n=0;n<e.length;n++)if(e[n]!==t[n])return!1;return!0}function G(e,t){if(t!==void 0&&e.length>t)return{bytes:e.length,exceeded:!0};let n=0;for(let r=0;r<e.length;r++){let i=e.charCodeAt(r);if(i<=127)n+=1;else if(i<=2047)n+=2;else if(i>=55296&&i<=56319){if(r+1<e.length){let t=e.charCodeAt(r+1);t>=56320&&t<=57343?(n+=4,r++):n+=3}else n+=3}else n+=3;if(t!==void 0&&n>t)return{bytes:n,exceeded:!0}}return{bytes:n,exceeded:!1}}var ee=new TextEncoder,te=new TextDecoder(`utf-8`,{fatal:!0});function K(e,t){return e===0||t===0?0:e/t}function q(e,t){return e===0?0:(e-t)/e*100}function J(e){if(typeof e==`string`){if(G(e,r.MAX_DECODED_BYTES).exceeded)throw new i(`INPUT_LIMIT_EXCEEDED`,`A entrada excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes em UTF-8.`);return ee.encode(e)}if(e.byteLength>r.MAX_DECODED_BYTES)throw new i(`INPUT_LIMIT_EXCEEDED`,`A entrada (${e.byteLength} bytes) excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes.`);return e}async function Y(e,t={}){let n=J(e),r=I(n),a=L(r.bytes),[o,s]=await Promise.all([U(n),U(a.bytes)]),c=o===s&&W(n,a.bytes),l;if(!c)throw new i(`ROUND_TRIP_MISMATCH`,`Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.`);if(t.compararGzip){if(!R())l={suportado:!1,erro:`Este ambiente não disponibiliza CompressionStream/DecompressionStream.`};else try{let e=await V(n),t=await H(e.bytes),r=await U(t.bytes);l=r===o&&W(n,t.bytes)?{suportado:!0,bytes:e.bytes,tamanhoComprimido:e.bytes.byteLength,taxa:K(n.byteLength,e.bytes.byteLength),economiaPercentual:q(n.byteLength,e.bytes.byteLength),tempoCompressaoMs:e.timeMs,tempoDescompressaoMs:t.timeMs,sha256Restaurado:r,roundTripOk:!0}:{suportado:!1,erro:`Falha na verificação round-trip bit a bit do gzip.`}}catch(e){l={suportado:!1,erro:e instanceof Error?e.message:`Falha ao executar gzip no ambiente.`}}}return{bytes:r.bytes,tamanhoOriginal:n.byteLength,tamanhoComprimido:r.bytes.byteLength,taxa:K(n.byteLength,r.bytes.byteLength),economiaPercentual:q(n.byteLength,r.bytes.byteLength),modo:r.stats.mode,versao:a.version,checksumVerificado:a.checksumVerified,sha256:o,sha256Restaurado:s,roundTripOk:c,tempoCompressaoMs:r.stats.timeMs,tempoDescompressaoMs:a.timeMs,stats:r.stats,gzip:l}}async function X(e){let t=L(e),n=await U(t.bytes),r=null;try{r=te.decode(t.bytes)}catch{r=null}return{bytes:t.bytes,texto:r,tamanhoComprimido:e.byteLength,tamanhoOriginal:t.bytes.byteLength,modo:t.mode,versao:t.version,checksumVerificado:t.checksumVerified,sha256:n,tempoDescompressaoMs:t.timeMs,dicionarioEntradas:t.dictionaryCount,refDicionario:t.dictRefCount,refSequencia:t.seqRefCount,literais:t.literalCount}}async function Z(e){let t=performance.now();if(!P(e))return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:`desconhecido`,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-t,codigoErro:`INVALID_MAGIC`,erro:`Formato inválido: cabeçalho CLD1 não encontrado.`};let n=e.byteLength>=5?e[4]:void 0,r=n===1||n===2?n:void 0;try{let n=L(e),r=await U(n.bytes);return{valido:n.version!==2||n.checksumVerified,estruturaValida:!0,checksumVerificado:n.checksumVerified,formato:`CLD1`,versao:n.version,modo:n.mode,tamanhoComprimido:e.byteLength,tamanhoOriginal:n.bytes.byteLength,sha256:r,tempoVerificacaoMs:performance.now()-t}}catch(n){return{valido:!1,estruturaValida:!1,checksumVerificado:!1,formato:`CLD1`,versao:r,tamanhoComprimido:e.byteLength,tempoVerificacaoMs:performance.now()-t,codigoErro:n instanceof i?n.code:`DECODE_ERROR`,erro:n instanceof Error?n.message:`Falha desconhecida ao verificar arquivo CLD1.`}}}function Q(e){if(e.byteOffset===0&&e.byteLength===e.buffer.byteLength&&e.buffer instanceof ArrayBuffer)return e.buffer;let t=new Uint8Array(e.byteLength);return t.set(e),t.buffer}function $(e,t=[]){self.postMessage(e,t)}self.onmessage=async e=>{let t=e.data;if(t&&typeof t.id==`number`)try{if(t.tipo===`comprimir`){$({id:t.id,tipo:`progresso`,fase:`comprimindo`});let e=await Y(new Uint8Array(t.buffer),{compararGzip:t.compararGzip}),n=[],r=Q(e.bytes),i;if(n.push(r),e.gzip){if(e.gzip.suportado&&e.gzip.bytes){$({id:t.id,tipo:`progresso`,fase:`gzip`});let r=Q(e.gzip.bytes);n.push(r),i={suportado:!0,buffer:r,tamanhoComprimido:e.gzip.tamanhoComprimido,taxa:e.gzip.taxa,economiaPercentual:e.gzip.economiaPercentual,tempoCompressaoMs:e.gzip.tempoCompressaoMs,tempoDescompressaoMs:e.gzip.tempoDescompressaoMs,sha256Restaurado:e.gzip.sha256Restaurado,roundTripOk:e.gzip.roundTripOk}}else i={suportado:!1,erro:e.gzip.erro}}$({id:t.id,tipo:`progresso`,fase:`verificando`}),$({id:t.id,tipo:`resultado-comprimir`,payload:{buffer:r,tamanhoOriginal:e.tamanhoOriginal,tamanhoComprimido:e.tamanhoComprimido,taxa:e.taxa,economiaPercentual:e.economiaPercentual,modo:e.modo,versao:e.versao,checksumVerificado:e.checksumVerificado,sha256:e.sha256,sha256Restaurado:e.sha256Restaurado,roundTripOk:e.roundTripOk,tempoCompressaoMs:e.tempoCompressaoMs,tempoDescompressaoMs:e.tempoDescompressaoMs,stats:e.stats,gzip:i}},n);return}if(t.tipo===`descomprimir`){$({id:t.id,tipo:`progresso`,fase:`descomprimindo`});let e=await X(new Uint8Array(t.buffer)),n=Q(e.bytes);$({id:t.id,tipo:`resultado-descomprimir`,payload:{buffer:n,texto:e.texto,tamanhoComprimido:e.tamanhoComprimido,tamanhoOriginal:e.tamanhoOriginal,modo:e.modo,versao:e.versao,checksumVerificado:e.checksumVerificado,sha256:e.sha256,tempoDescompressaoMs:e.tempoDescompressaoMs,dicionarioEntradas:e.dicionarioEntradas,refDicionario:e.refDicionario,refSequencia:e.refSequencia,literais:e.literais}},[n]);return}if(t.tipo===`verificar`){$({id:t.id,tipo:`progresso`,fase:`verificando`});let e=await Z(new Uint8Array(t.buffer));$({id:t.id,tipo:`resultado-verificar`,payload:e})}}catch(e){$({id:t.id,tipo:`erro`,codigo:e instanceof i?e.code:`WORKER_ERRO`,mensagem:e instanceof Error?e.message:`Erro inesperado durante o processamento no Web Worker.`})}}})();"], { type: "text/javascript" }), n = URL.createObjectURL(t), r = !1, i = () => {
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
					versao: r.versao,
					checksumVerificado: r.checksumVerificado,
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
				versao: n.versao,
				checksumVerificado: n.checksumVerificado,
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
					/* @__PURE__ */ c("p", {
						className: "clw-note",
						children: H.checksumVerificado ? x.notaChecksumV2 : x.notaChecksumV1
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
						children: L.checksumVerificado === !1 || L.versao === 1 ? x.notaChecksumV1 : x.notaChecksumV2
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
