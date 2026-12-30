// src/core/sha256Sync.ts
var c = new Uint32Array([
	0x428a2f98,
	0x71374491,
	0xb5c0fbcf,
	0xe9b5dba5,
	961987163,
	0x59f111f1,
	0x923f82a4,
	0xab1c5ed5,
	0xd807aa98,
	310598401,
	607225278,
	0x550c7dc3,
	0x72be5d74,
	0x80deb1fe,
	0x9bdc06a7,
	0xc19bf174,
	0xe49b69c1,
	0xefbe4786,
	0xfc19dc6,
	604807628,
	770255983,
	0x4a7484aa,
	0x5cb0a9dc,
	0x76f988da,
	0x983e5152,
	0xa831c66d,
	0xb00327c8,
	0xbf597fc7,
	0xc6e00bf3,
	0xd5a79147,
	0x6ca6351,
	338241895,
	666307205,
	773529912,
	0x4d2c6dfc,
	0x53380d13,
	0x650a7354,
	0x766a0abb,
	0x81c2c92e,
	0x92722c85,
	0xa2bfe8a1,
	0xa81a664b,
	0xc24b8b70,
	0xc76c51a3,
	0xd192e819,
	0xd6990624,
	0xf40e3585,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	0x4ed8aa4a,
	0x5b9cca4f,
	0x682e6ff3,
	0x748f82ee,
	0x78a5636f,
	0x84c87814,
	0x8cc70208,
	0x90befffa,
	0xa4506ceb,
	0xbef9a3f7,
	0xc67178f2
]);
function U(e, t) {
	return e >>> t | e << 32 - t;
}
function W(e) {
	let t = 0x6a09e667, n = 0xbb67ae85, r = 0x3c6ef372, i = 0xa54ff53a, a = 0x510e527f, o = 0x9b05688c, s = 528734635, l = 0x5be0cd19, u = /* @__PURE__ */ new Uint32Array(64), d = /* @__PURE__ */ new Uint8Array(64), f = e.byteLength, p = f - f % 64, m = (e, d) => {
		for (let t = 0; t < 16; t++) {
			let n = d + t * 4;
			u[t] = (e[n] << 24 | e[n + 1] << 16 | e[n + 2] << 8 | e[n + 3]) >>> 0;
		}
		for (let e = 16; e < 64; e++) {
			let t = (U(u[e - 15], 7) ^ U(u[e - 15], 18) ^ u[e - 15] >>> 3) >>> 0, n = (U(u[e - 2], 17) ^ U(u[e - 2], 19) ^ u[e - 2] >>> 10) >>> 0;
			u[e] = u[e - 16] + t + u[e - 7] + n >>> 0;
		}
		let f = t, p = n, m = r, h = i, g = a, _ = o, v = s, y = l;
		for (let e = 0; e < 64; e++) {
			let t = (U(g, 6) ^ U(g, 11) ^ U(g, 25)) >>> 0, n = (g & _ ^ ~g & v) >>> 0, r = y + t + n + c[e] + u[e] >>> 0, i = ((U(f, 2) ^ U(f, 13) ^ U(f, 22)) >>> 0) + ((f & p ^ f & m ^ p & m) >>> 0) >>> 0;
			y = v, v = _, _ = g, g = h + r >>> 0, h = m, m = p, p = f, f = r + i >>> 0;
		}
		t = t + f >>> 0, n = n + p >>> 0, r = r + m >>> 0, i = i + h >>> 0, a = a + g >>> 0, o = o + _ >>> 0, s = s + v >>> 0, l = l + y >>> 0;
	};
	for (let t = 0; t < p; t += 64) m(e, t);
	let h = f - p;
	d.fill(0), h > 0 && d.set(e.subarray(p), 0), d[h] = 128, h >= 56 && (m(d, 0), d.fill(0));
	let g = Math.floor(f * 8 / 4294967296) >>> 0, _ = f * 8 >>> 0;
	d[56] = g >>> 24 & 255, d[57] = g >>> 16 & 255, d[58] = g >>> 8 & 255, d[59] = g & 255, d[60] = _ >>> 24 & 255, d[61] = _ >>> 16 & 255, d[62] = _ >>> 8 & 255, d[63] = _ & 255, m(d, 0);
	let v = /* @__PURE__ */ new Uint8Array(32), y = [
		t,
		n,
		r,
		i,
		a,
		o,
		s,
		l
	];
	for (let e = 0; e < 8; e++) v[e * 4] = y[e] >>> 24 & 255, v[e * 4 + 1] = y[e] >>> 16 & 255, v[e * 4 + 2] = y[e] >>> 8 & 255, v[e * 4 + 3] = y[e] & 255;
	return v;
}
// src/core/cld1.ts
var G = Object.freeze({
	MAX_DECODED_BYTES: 67108864,
	MAX_DICT_ENTRIES: 65536,
	MAX_TOKEN_BYTES: 1048576,
	MAX_TOTAL_TOKENS: 2e6,
	MAX_SEQ_LEN: 65536,
	MAX_VARINT_BYTES: 5,
	MAX_SEQ_WINDOW: 4096
}), i = class e extends Error {
	constructor(t, n) {
		super(n), this.name = "CodecSecurityError", this.code = t, Object.setPrototypeOf(this, e.prototype);
	}
}, a = new Uint8Array([
	67,
	76,
	68,
	49
]), o = 1, s = 2, e = 32, l = 0, u = 1, d = 2, f = 127, p = 16511, m = 32, h = 224, g = 225, _ = 226, v = G.MAX_SEQ_WINDOW, y = 12, b = 3, x = new TextEncoder(), S = new TextDecoder("utf-8", { fatal: !0 }), C = class {
	constructor(e = 1024) {
		this.len = 0, this.buf = new Uint8Array(Math.max(64, e));
	}
	get length() {
		return this.len;
	}
	ensure(e) {
		let t = this.len + e;
		if (t <= this.buf.length) return;
		let n = this.buf.length * 2;
		for (; n < t;) n *= 2;
		let r = new Uint8Array(n);
		r.set(this.buf.subarray(0, this.len), 0), this.buf = r;
	}
	writeByte(e) {
		this.ensure(1), this.buf[this.len++] = e & 255;
	}
	writeBytes(e) {
		e.length !== 0 && (this.ensure(e.length), this.buf.set(e, this.len), this.len += e.length);
	}
	writeVarint(e) {
		if (!Number.isInteger(e) || e < 0 || e > 0xffffffff) throw new i("VARINT_OUT_OF_RANGE", "Valor varint fora do intervalo uint32.");
		let t = e >>> 0;
		for (this.ensure(G.MAX_VARINT_BYTES); t >= 128;) this.buf[this.len++] = t & 127 | 128, t >>>= 7;
		this.buf[this.len++] = t;
	}
	toUint8Array() {
		return this.buf.slice(0, this.len);
	}
}, ee = class {
	constructor(e) {
		this.buf = e, this.offset = 0;
	}
	get pos() {
		return this.offset;
	}
	get remaining() {
		return this.buf.length - this.offset;
	}
	readByte() {
		if (this.offset >= this.buf.length) throw new i("TRUNCATED_INPUT", "Fim inesperado do fluxo comprimido.");
		return this.buf[this.offset++];
	}
	readSlice(e) {
		if (!Number.isInteger(e) || e < 0 || e > this.remaining) throw new i("TRUNCATED_INPUT", "Dados truncados no arquivo comprimido.");
		let t = this.buf.subarray(this.offset, this.offset + e);
		return this.offset += e, t;
	}
	readVarint() {
		let e = 0, t = 0;
		for (let n = 0; n < G.MAX_VARINT_BYTES; n++) {
			let r = this.readByte();
			if (n === G.MAX_VARINT_BYTES - 1) {
				if (r & 128) throw new i("VARINT_OVERFLOW", "Varint excede o limite de 5 bytes.");
				if (r & 240) throw new i("VARINT_OVERFLOW", "Varint excede o limite de 32 bits sem sinal.");
			}
			if (!(r & 128) && n > 0 && r === 0) throw new i("VARINT_NON_CANONICAL", "Varint não-canônico detectado (zeros à esquerda).");
			if (e |= (r & 127) << t, !(r & 128)) return e >>> 0;
			t += 7;
		}
		throw new i("VARINT_INVALID", "Valor varint inválido no arquivo comprimido.");
	}
};
function w(e) {
	let t = e >>> 0, n = 1;
	for (; t >= 128;) t >>>= 7, n++;
	return n;
}
function T(e) {
	return e <= f ? 1 : e <= p ? 2 : 1 + w(e);
}
function E(e) {
	return e >= 1 && e <= m ? 1 + e : 1 + w(e) + e;
}
function D(e) {
	return e === 32 || e === 9 || e === 10 || e === 13;
}
function O(e) {
	return e >= 48 && e <= 57 || e === 45;
}
function k(e) {
	return e >= 48 && e <= 57 || e === 45 || e === 43 || e === 46 || e === 101 || e === 69;
}
function A(e) {
	return e >= 48 && e <= 57 || e >= 65 && e <= 90 || e >= 97 && e <= 122 || e === 95 || e >= 192;
}
function j(e) {
	return e.length < 6 ? !1 : e[0] === a[0] && e[1] === a[1] && e[2] === a[2] && e[3] === a[3];
}
function te(e, t) {
	if (x.encode(e).length <= t) return [e];
	let n = [], r = 0, i = 0, a = 0;
	for (; a < e.length;) {
		let o = e.codePointAt(a), s = o > 65535 ? 2 : 1, c = o <= 127 ? 1 : o <= 2047 ? 2 : o <= 65535 ? 3 : 4;
		i + c > t && a > r && (n.push(e.slice(r, a)), r = a, i = 0), i += c, a += s;
	}
	return r < e.length && n.push(e.slice(r)), n;
}
function M(e) {
	if (e.byteLength > G.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `Entrada excede o limite máximo permitido (${G.MAX_DECODED_BYTES} bytes).`);
	let t = performance.now(), n = null;
	try {
		let t = S.decode(e), r = x.encode(t);
		if (r.length === e.length) {
			let i = !0;
			for (let t = 0; t < e.length; t++) if (e[t] !== r[t]) {
				i = !1;
				break;
			}
			i && (n = t);
		}
	} catch {
		n = null;
	}
	let r = W(e), o = () => {
		let n = new C(6 + e.length + 32);
		n.writeBytes(a), n.writeByte(s), n.writeByte(l), n.writeVarint(e.length), n.writeBytes(e), n.writeBytes(r);
		let i = n.toUint8Array();
		return {
			bytes: i,
			stats: {
				mode: "raw",
				version: 2,
				originalBytes: e.length,
				compressedBytes: i.length,
				headerBytes: i.length - e.length - 32,
				dictionaryBytes: 0,
				streamBytes: e.length,
				checksumBytes: 32,
				totalTokens: 0,
				dictionaryCount: 0,
				dictRefCount: 0,
				seqRefCount: 0,
				seqTokensCovered: 0,
				literalCount: 0,
				topEntries: [],
				timeMs: performance.now() - t
			}
		};
	};
	if (n === null) return o();
	let c = function(e) {
		let t = e.trimStart();
		if (t.length === 0) return "text";
		let n = t[0];
		if (n !== "{" && n !== "[") return "text";
		try {
			return JSON.parse(e), "json";
		} catch {
			let t = e.slice(0, 4096).match(/"[^"\n]{1,64}"\s*:/g);
			return t && t.length >= 3 ? "json" : "text";
		}
	}(n), ee = c === "json" ? function(e) {
		let t = [], n = e.length, r = 0;
		for (; r < n;) {
			let i = e.charCodeAt(r);
			if (i === 34) {
				let i = r + 1, a = !1;
				for (; i < n;) {
					let t = e.charCodeAt(i);
					if (t === 92) i += 2;
					else {
						if (t === 34) {
							i++, a = !0;
							break;
						}
						i++;
					}
				}
				if (a) {
					let a = i;
					for (; a < n && (e.charCodeAt(a) === 32 || e.charCodeAt(a) === 9);) a++;
					if (a < n && e.charCodeAt(a) === 58) {
						for (a++; a < n && (e.charCodeAt(a) === 32 || e.charCodeAt(a) === 9);) a++;
						t.push(e.slice(r, a)), r = a;
						continue;
					}
				}
				t.push(e.slice(r, Math.min(i, n))), r = Math.min(i, n);
			} else if (D(i) || i === 44 || i === 123 || i === 125 || i === 91 || i === 93 || i === 58) {
				let i = r;
				for (r++; r < n;) {
					let t = e.charCodeAt(r);
					if (D(t) || t === 44 || t === 123 || t === 125 || t === 91 || t === 93 || t === 58) r++;
					else break;
				}
				let a = e.slice(i, r);
				if (a.length <= 24) t.push(a);
				else for (let e = 0; e < a.length; e += 16) t.push(a.slice(e, e + 16));
			} else if (O(i)) {
				let i = r;
				for (r++; r < n && k(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
			} else if (A(i)) {
				let i = r;
				for (r++; r < n && A(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
			} else t.push(e[r]), r++;
		}
		return t;
	}(n) : function(e) {
		let t = [], n = e.length, r = 0;
		for (; r < n;) {
			let i = e.charCodeAt(r);
			if (D(i)) {
				let i = r;
				for (r++; r < n && D(e.charCodeAt(r));) r++;
				let a = e.slice(i, r);
				for (let e = 0; e < a.length; e += 24) t.push(a.slice(e, e + 24));
				continue;
			}
			if (A(i)) {
				let i = r;
				for (r++; r < n && A(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
				continue;
			}
			let a = r;
			for (r++; r < n;) {
				let t = e.charCodeAt(r);
				if (!D(t) && !A(t)) {
					if (r - a >= 8) break;
					r++;
				} else break;
			}
			t.push(e.slice(a, r));
		}
		return t;
	}(n), j = [];
	for (let e = 0; e < ee.length; e++) {
		let t = ee[e];
		if (t.length !== 0) {
			if (t.length * 3 <= G.MAX_TOKEN_BYTES) j.push(t);
			else {
				let e = te(t, G.MAX_TOKEN_BYTES);
				for (let t = 0; t < e.length; t++) j.push(e[t]);
			}
		}
	}
	if (j.length > G.MAX_TOTAL_TOKENS) return o();
	let M = /* @__PURE__ */ new Map();
	for (let e = 0; e < j.length; e++) {
		let t = j[e], n = M.get(t);
		n ? n.count++ : M.set(t, {
			count: 1,
			bytes: x.encode(t)
		});
	}
	let N = [];
	for (let [e, t] of M) {
		if (t.count < 2 || t.bytes.length === 0 || t.bytes.length > G.MAX_TOKEN_BYTES) continue;
		let n = t.count * E(t.bytes.length), r = w(t.bytes.length) + t.bytes.length + t.count * 1;
		n > r && N.push({
			token: e,
			bytes: t.bytes,
			count: t.count,
			optimisticSavings: n - r
		});
	}
	N.sort((e, t) => t.count === e.count ? t.optimisticSavings - e.optimisticSavings : t.count - e.count);
	let P = [];
	for (let e = 0; e < N.length && P.length < G.MAX_DICT_ENTRIES; e++) {
		let t = N[e], n = T(P.length);
		t.count * E(t.bytes.length) > w(t.bytes.length) + t.bytes.length + t.count * n && P.push(t);
	}
	let F = /* @__PURE__ */ new Map(), I = [];
	for (let e = 0; e < P.length; e++) {
		let t = P[e];
		F.set(t.token, e);
		let n = T(e), r = t.count * E(t.bytes.length), i = w(t.bytes.length) + t.bytes.length + t.count * n;
		I.push({
			id: e,
			token: t.token,
			byteLength: t.bytes.length,
			count: t.count,
			savedBytes: r - i,
			refBytes: n
		});
	}
	I.sort((e, t) => t.savedBytes - e.savedBytes);
	let L = /* @__PURE__ */ new Map(), R = 0, z = new Int32Array(j.length), B = new Uint32Array(j.length);
	for (let e = 0; e < j.length; e++) {
		let t = j[e], n = L.get(t);
		n === void 0 && (n = R++, L.set(t, n)), z[e] = n;
		let r = F.get(t);
		if (r !== void 0) B[e] = T(r);
		else {
			let n = M.get(t);
			B[e] = E(n.bytes.length);
		}
	}
	let V = new C(Math.max(256, e.length) + 32);
	V.writeBytes(a), V.writeByte(s), V.writeByte(c === "json" ? u : d), V.writeVarint(e.length);
	let H = V.length;
	V.writeVarint(P.length);
	for (let e = 0; e < P.length; e++) {
		let t = P[e].bytes;
		V.writeVarint(t.length), V.writeBytes(t);
	}
	let U = V.length - H, ne = V.length;
	V.writeVarint(j.length);
	let re = 0, ie = 0, K = 0, q = 0, J = /* @__PURE__ */ new Map(), Y = (e) => {
		if (e + 2 >= j.length) return;
		let t = `${z[e]}:${z[e + 1]}:${z[e + 2]}`, n = J.get(t);
		n ? (n.push(e), n.length > y && n.shift()) : (n = [e], J.set(t, n));
	}, X = 0;
	for (; X < j.length;) {
		let e = 0, t = 0, n = 0;
		if (X + b <= j.length) {
			let r = `${z[X]}:${z[X + 1]}:${z[X + 2]}`, i = J.get(r);
			if (i) for (let r = i.length - 1; r >= 0; r--) {
				let a = i[r], o = X - a;
				if (o <= 0 || o > v) continue;
				let s = 0, c = 0, l = Math.min(j.length - X, G.MAX_SEQ_LEN);
				for (; s < l && z[a + s] === z[X + s];) c += B[X + s], s++;
				if (s >= b) {
					let r = 1 + w(o) + w(s), i = c - r;
					i > n && (n = i, e = s, t = o);
				}
			}
		}
		if (n > 0 && e >= b) {
			V.writeByte(g), V.writeVarint(t), V.writeVarint(e), ie++, K += e;
			let n = Math.min(X + e, X + 64);
			for (let e = X; e < n; e++) Y(e);
			X += e;
			continue;
		}
		let r = j[X], i = F.get(r);
		if (i !== void 0) {
			if (i <= f) V.writeByte(i);
			else if (i <= p) {
				let e = i - 128;
				V.writeByte(128 | e >> 8 & 63), V.writeByte(e & 255);
			} else V.writeByte(_), V.writeVarint(i);
			re++;
		} else {
			let e = M.get(r).bytes;
			e.length >= 1 && e.length <= m ? V.writeByte(192 | e.length - 1) : (V.writeByte(h), V.writeVarint(e.length)), V.writeBytes(e), q++;
		}
		Y(X), X++;
	}
	let ae = V.length - ne;
	V.writeBytes(r);
	let oe = V.toUint8Array();
	return {
		bytes: oe,
		stats: {
			mode: c,
			version: 2,
			originalBytes: e.length,
			compressedBytes: oe.length,
			headerBytes: H,
			dictionaryBytes: U,
			streamBytes: ae,
			checksumBytes: 32,
			totalTokens: j.length,
			dictionaryCount: P.length,
			dictRefCount: re,
			seqRefCount: ie,
			seqTokensCovered: K,
			literalCount: q,
			topEntries: I.slice(0, 40),
			timeMs: performance.now() - t
		}
	};
}
function N(e) {
	let t = performance.now();
	if (!j(e)) throw new i("INVALID_MAGIC", "Formato inválido: cabeçalho CLD1 não encontrado.");
	let n = e[4];
	if (n !== o && n !== s) throw new i("UNSUPPORTED_VERSION", `Versão não suportada: ${n}.`);
	let r = n === s ? 2 : 1, a = null, c = e;
	if (r === 2) {
		if (e.byteLength < 38) throw new i("TRUNCATED_INPUT", "Arquivo CLD1 v2 truncado: rodapé SHA-256 de 32 bytes ausente.");
		let t = e.byteLength - 32;
		a = e.subarray(t), c = e.subarray(0, t);
	}
	let m = (e) => {
		if (!a) return !1;
		let t = W(e), n = 0;
		for (let e = 0; e < 32; e++) n |= t[e] ^ a[e];
		if (n !== 0) throw new i("CHECKSUM_MISMATCH", "Checksum SHA-256 embutido não corresponde ao conteúdo descomprimido.");
		return !0;
	}, v = new ee(c);
	v.readSlice(4), v.readByte();
	let y = v.readByte();
	if (y !== l && y !== u && y !== d) throw new i("INVALID_MODE", `Modo de compressão inválido: 0x${y.toString(16).padStart(2, "0")}.`);
	let b = v.readVarint();
	if (b > G.MAX_DECODED_BYTES) throw new i("OUTPUT_LIMIT_EXCEEDED", `Tamanho declarado (${b} bytes) excede o limite máximo permitido (${G.MAX_DECODED_BYTES} bytes).`);
	if (y === l) {
		if (b !== v.remaining) throw new i(b > v.remaining ? "TRUNCATED_INPUT" : "TRAILING_BYTES", "Tamanho declarado em modo bruto não corresponde ao restante do arquivo.");
		let e = v.readSlice(b).slice();
		if (v.remaining !== 0) throw new i("TRAILING_BYTES", "Bytes excedentes inesperados ao final do arquivo.");
		return {
			bytes: e,
			mode: "raw",
			version: r,
			checksumVerified: m(e),
			dictionaryCount: 0,
			dictRefCount: 0,
			seqRefCount: 0,
			literalCount: 0,
			timeMs: performance.now() - t
		};
	}
	let x = y === u ? "json" : "text", S = v.readVarint();
	if (S > G.MAX_DICT_ENTRIES) throw new i("DICT_LIMIT_EXCEEDED", `Quantidade de entradas no dicionário (${S}) excede o limite máximo permitido (${G.MAX_DICT_ENTRIES}).`);
	if (S > v.remaining) throw new i("TRUNCATED_INPUT", "Dicionário truncado: número de entradas excede os bytes disponíveis.");
	let C = Array(S);
	for (let e = 0; e < S; e++) {
		let t = v.readVarint();
		if (t === 0 || t > G.MAX_TOKEN_BYTES) throw new i("INVALID_DICT_ENTRY", `Tamanho de entrada do dicionário fora dos limites permitidos (${t} bytes).`);
		C[e] = v.readSlice(t);
	}
	let w = v.readVarint();
	if (w > G.MAX_TOTAL_TOKENS) throw new i("TOKEN_LIMIT_EXCEEDED", `Quantidade de tokens declarada (${w}) excede o limite máximo permitido (${G.MAX_TOTAL_TOKENS}).`);
	if (w > b) throw new i("INVALID_TOKEN_COUNT", "Quantidade de tokens declarada é inconsistente com o tamanho original esperado.");
	let T = [], E = 0, D = 0, O = 0, k = 0;
	for (; T.length < w;) {
		let e = v.readByte();
		if (e <= f) {
			if (e >= C.length) throw new i("INVALID_DICT_REF", `Referência de dicionário inválida: ${e}.`);
			let t = C[e];
			if (E + t.length > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			T.push(t), E += t.length, D++;
		} else if (e <= 191) {
			let t = v.readByte(), n = 128 + ((e & 63) << 8 | t);
			if (n >= C.length) throw new i("INVALID_DICT_REF", `Referência estendida inválida: ${n}.`);
			let r = C[n];
			if (E + r.length > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			T.push(r), E += r.length, D++;
		} else if (e <= 223) {
			let t = (e & 31) + 1;
			if (E + t > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			let n = v.readSlice(t);
			T.push(n), E += n.length, k++;
		} else if (e === h) {
			let e = v.readVarint();
			if (e === 0 || e > G.MAX_TOKEN_BYTES) throw new i("INVALID_LITERAL_LEN", `Tamanho de literal longo fora dos limites permitidos (${e} bytes).`);
			if (E + e > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			let t = v.readSlice(e);
			T.push(t), E += t.length, k++;
		} else if (e === g) {
			let e = v.readVarint(), t = v.readVarint();
			if (e === 0 || e > T.length || e > G.MAX_SEQ_WINDOW) throw new i("INVALID_SEQUENCE_REF", `Distância de referência de sequência inválida: ${e}.`);
			if (t === 0 || t > G.MAX_SEQ_LEN) throw new i("INVALID_SEQUENCE_LEN", `Comprimento de referência de sequência fora dos limites permitidos: ${t}.`);
			if (T.length + t > w) throw new i("TOKEN_LIMIT_EXCEEDED", "Referência de sequência excede a quantidade total de tokens declarada.");
			let n = T.length - e;
			for (let e = 0; e < t; e++) {
				let t = T[n + e];
				if (!t) throw new i("INVALID_SEQUENCE_REF", "Índice fora dos limites na cópia de sequência.");
				if (E + t.length > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado durante cópia de sequência.");
				T.push(t), E += t.length;
			}
			O++;
		} else if (e === _) {
			let e = v.readVarint();
			if (e <= p || e >= C.length) throw new i("INVALID_DICT_REF", `Referência grande inválida: ${e}.`);
			let t = C[e];
			if (E + t.length > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			T.push(t), E += t.length, D++;
		} else throw new i("UNKNOWN_OPCODE", `Opcode desconhecido: 0x${e.toString(16)}.`);
	}
	if (v.remaining !== 0) throw new i("TRAILING_BYTES", "Bytes excedentes inesperados ao final do arquivo.");
	if (E !== b) throw new i("LENGTH_MISMATCH", `Tamanho descomprimido (${E} bytes) diverge do tamanho declarado (${b} bytes).`);
	let A = new Uint8Array(E), te = 0;
	for (let e = 0; e < T.length; e++) {
		let t = T[e];
		A.set(t, te), te += t.length;
	}
	return {
		bytes: A,
		mode: x,
		version: r,
		checksumVerified: m(A),
		dictionaryCount: S,
		dictRefCount: D,
		seqRefCount: O,
		literalCount: k,
		timeMs: performance.now() - t
	};
}
// src/core/gzip.ts
function P() {
	return typeof CompressionStream < "u" && typeof DecompressionStream < "u";
}
async function F(e, t = G.MAX_DECODED_BYTES) {
	let n = e.getReader(), r = [], a = 0;
	try {
		for (;;) {
			let { done: e, value: o } = await n.read();
			if (e) break;
			if (o) {
				if (a + o.byteLength > t) {
					try {
						await n.cancel("Limite máximo de bytes excedido.");
					} catch {}
					throw new i("STREAM_LIMIT_EXCEEDED", `Saída do stream gzip excedeu o limite máximo permitido (${t} bytes).`);
				}
				r.push(o), a += o.byteLength;
			}
		}
	} finally {
		n.releaseLock();
	}
	let o = new Uint8Array(a), s = 0;
	for (let e = 0; e < r.length; e++) o.set(r[e], s), s += r[e].byteLength;
	return o;
}
async function I(e, t, n) {
	let r = new Uint8Array(e.byteLength);
	r.set(e);
	let i = t.writable.getWriter(), a = null, o = !1, s = i.write(r).then(() => i.close()).catch((e) => {
		a = e, o = !0;
	}).finally(() => {
		i.releaseLock();
	}), c;
	try {
		c = await F(t.readable, n);
	} catch (e) {
		try {
			await i.abort(e);
		} catch {}
		throw await s, e;
	}
	if (await s, o) throw a;
	return c;
}
async function L(e, t = G.MAX_DECODED_BYTES) {
	if (e.byteLength > t) throw new i("STREAM_LIMIT_EXCEEDED", `Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);
	let n = performance.now();
	return {
		bytes: await I(e, new CompressionStream("gzip"), t),
		timeMs: performance.now() - n
	};
}
async function R(e, t = G.MAX_DECODED_BYTES) {
	if (e.byteLength > t) throw new i("STREAM_LIMIT_EXCEEDED", `Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);
	let n = performance.now();
	return {
		bytes: await I(e, new DecompressionStream("gzip"), t),
		timeMs: performance.now() - n
	};
}
// src/core/hash.ts
async function z(e) {
	if (typeof globalThis.crypto?.subtle?.digest != "function") throw new i("CRYPTO_UNAVAILABLE", "Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.");
	let t = new Uint8Array(e.byteLength);
	t.set(e);
	let n = await globalThis.crypto.subtle.digest("SHA-256", t.buffer), r = new Uint8Array(n), a = "";
	for (let e = 0; e < r.length; e++) a += r[e].toString(16).padStart(2, "0");
	return a;
}
function B(e, t) {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
	return !0;
}
function V(e, t) {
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
// src/core/cld1v3.ts
var H = new Uint8Array([
	67,
	76,
	68,
	49
]), t = 3, n = 1, r = 1, ne = 2, re = 0, ie = 20, K = 32, q = 52, J = G.MAX_DECODED_BYTES + 1048576, Y = Object.freeze({
	rapido: 3,
	forte: 19
}), X = "rapido", ae = 0, oe = 1, se = 5, ce = 65536, le = "auto-cutoff";
function ue(e, t = {}) {
	if (t.dictId !== void 0) return t.dictId;
	if (t.usarDicionario === !1) return 0;
	let n = t.dictIdPadrao ?? 1;
	if (t.usarDicionario === !0) return n;
	let r = t.corteBytes ?? 65536;
	return (t.dicionarioDisponivel ?? !0) && e > 0 && e <= r ? n : 0;
}
var de = new TextEncoder(), et = new TextDecoder("utf-8", { fatal: !0 }), tt = null, Z = /* @__PURE__ */ new Map();
function nt(e) {
	tt = e;
}
function rt() {
	return tt;
}
function it(e) {
	if (!Number.isInteger(e.id) || e.id <= 0 || e.id > 0xffffffff) throw new i("INVALID_DICT_ID", `ID de dicionário v3 inválido: ${String(e.id)}. Use inteiro entre 1 e 4294967295.`);
	if (!(e.bytes instanceof Uint8Array) || e.bytes.byteLength === 0) throw new i("MISSING_DICTIONARY", `Bytes do dicionário v3 (dictId=${e.id}) ausentes ou vazios.`);
	let t = function(e) {
		let t = "";
		for (let n = 0; n < e.byteLength; n++) t += e[n].toString(16).padStart(2, "0");
		return t;
	}(W(e.bytes));
	if (e.sha256 && e.sha256.toLowerCase() !== t) throw new i("DICTIONARY_HASH_MISMATCH", `SHA-256 do dicionário dictId=${e.id} diverge do esperado (obtido ${t}).`);
	Z.set(e.id, {
		id: e.id,
		bytes: e.bytes.slice(),
		sha256: t,
		nome: e.nome
	});
}
function at(e) {
	typeof e == "number" ? Z.delete(e) : Z.clear();
}
function ot(e) {
	return Z.get(e) ?? null;
}
function st() {
	return Array.from(Z.keys()).sort((e, t) => e - t);
}
function ct(e, t, n) {
	if (e === 0) return null;
	if (t) {
		if (t.byteLength === 0) throw new i("MISSING_DICTIONARY", `Dicionário explícito vazio para dictId=${e}.`);
		return t;
	}
	if (n && n[e]) {
		let t = n[e];
		if (t.byteLength === 0) throw new i("MISSING_DICTIONARY", `Dicionário vazio fornecido em opcoes.dicionarios[${e}].`);
		return t;
	}
	let r = Z.get(e);
	if (r) return r.bytes;
	throw new i("MISSING_DICTIONARY", `Dicionário zstd ausente ou desconhecido para dictId=${e}. Carregue e registre o dicionário correspondente antes de descomprimir ou comprimir.`);
}
function lt(e) {
	let t = e ?? tt;
	if (!t) throw new i("WASM_UNAVAILABLE", "Motor Rust/WASM (zstd) indisponível para CLD1 v3. Carregue e registre o módulo WASM antes de comprimir ou descomprimir v3 (sem fallback silencioso).");
	return t;
}
function ut(e) {
	if (e.byteLength < H.byteLength) return !1;
	for (let t = 0; t < H.byteLength; t++) if (e[t] !== H[t]) return !1;
	return !0;
}
function dt(e) {
	if (e.byteLength === 0) return !0;
	if (e.byteLength >= H.byteLength) return !1;
	for (let t = 0; t < e.byteLength; t++) if (e[t] !== H[t]) return !1;
	return !0;
}
function en(e) {
	return ut(e) && e.byteLength >= 5 && e[4] === 3;
}
function Q(e, t) {
	return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}
function tn(e, t, n) {
	let r = n >>> 0;
	e[t] = r & 255, e[t + 1] = r >>> 8 & 255, e[t + 2] = r >>> 16 & 255, e[t + 3] = r >>> 24 & 255;
}
function nn(e) {
	if (dt(e)) throw new i("TRUNCATED_INPUT", `Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`);
	if (!ut(e)) throw new i("INVALID_MAGIC", "Formato inválido: assinatura mágica CLD1 não encontrada.");
	if (e.byteLength < 5) throw new i("TRUNCATED_INPUT", "Contêiner CLD1 v3 truncado no cabeçalho.");
	let t = e[4];
	if (t !== 3) throw new i("UNSUPPORTED_VERSION", `Versão CLD1 não suportada pelo decoder v3: ${t}.`);
	if (e.byteLength < 52) throw new i("TRUNCATED_INPUT", `Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`);
	let n = e[5];
	if (n !== 1) throw new i("INVALID_CODEC", `Codec CLD1 v3 inválido ou não suportado: 0x${n.toString(16).padStart(2, "0")}.`);
	let { modo: r, nivelZstd: a } = function(e) {
		if (e === 1) return {
			modo: "rapido",
			nivelZstd: Y.rapido
		};
		if (e === 2) return {
			modo: "forte",
			nivelZstd: Y.forte
		};
		throw new i("INVALID_MODE", `Byte de modo v3 inválido: 0x${e.toString(16).padStart(2, "0")}.`);
	}(e[6]), o = e[7];
	if (o !== 0) throw new i("INVALID_FLAGS", `Flags reservadas inválidas no cabeçalho CLD1 v3: 0x${o.toString(16).padStart(2, "0")}.`);
	let s = Q(e, 8);
	if (s > G.MAX_DECODED_BYTES) throw new i("OUTPUT_LIMIT_EXCEEDED", `originalSize (${s} B) excede o limite de ${G.MAX_DECODED_BYTES} B.`);
	let c = Q(e, 12);
	if (c === 0) throw new i("TRUNCATED_INPUT", "Contêiner CLD1 v3 inválido: payloadSize igual a zero.");
	if (c > J) throw new i("OUTPUT_LIMIT_EXCEEDED", `payloadSize (${c} B) excede o teto permitido de ${J} B.`);
	let l = Q(e, 16), u = 20 + c + 32;
	if (e.byteLength < u) throw new i("TRUNCATED_INPUT", `Contêiner CLD1 v3 truncado (${e.byteLength} B < esperado ${u} B).`);
	if (e.byteLength > u) throw new i("TRAILING_BYTES", `Bytes excedentes detectados no contêiner CLD1 v3 (${e.byteLength} B > esperado ${u} B).`);
	return {
		version: 3,
		codec: "zstd",
		modo: r,
		nivelZstd: a,
		originalSize: s,
		payloadSize: c,
		dictId: l,
		payload: e.subarray(20, 20 + c),
		expectedChecksum: e.subarray(20 + c, u)
	};
}
function rn(e, t = {}) {
	if (e.byteLength > G.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `Entrada (${e.byteLength} B) excede o limite de ${G.MAX_DECODED_BYTES} B.`);
	let n = t.modo ?? "rapido", { modoByte: r, nivelZstd: a } = function(e) {
		if (e === "rapido") return {
			modoByte: 1,
			nivelZstd: Y.rapido
		};
		if (e === "forte") return {
			modoByte: 2,
			nivelZstd: Y.forte
		};
		throw new i("INVALID_MODE", `Modo v3 inválido: "${String(e)}". Use "rapido" (nível 3) ou "forte" (nível 19).`);
	}(n), o = !!t.dicionario || Z.has(1), s = ue(e.byteLength, {
		dictId: t.dictId,
		usarDicionario: t.usarDicionario,
		corteBytes: t.corteDicionarioBytes,
		dictIdPadrao: 1,
		dicionarioDisponivel: o
	});
	if (!Number.isInteger(s) || s < 0 || s > 0xffffffff) throw new i("INVALID_DICT_ID", `dictId inválido: ${String(s)}. Use 0 (sem dicionário) ou inteiro entre 1 e 4294967295.`);
	let c = ct(s, t.dicionario), l = lt(t.motor), u = performance.now(), d;
	try {
		if (s !== 0 && c) {
			if (typeof l.compressWithDict != "function") throw new i("UNSUPPORTED_DICT_ID", `O motor zstd carregado não suporta compressão com dicionário (dictId=${s}).`);
			d = l.compressWithDict(e, a, c);
		} else d = l.compress(e, a);
	} catch (e) {
		throw e instanceof i ? e : new i("ZSTD_ENCODE_ERROR", e instanceof Error ? e.message : "Falha ao comprimir com motor zstd WASM.");
	}
	if (d.byteLength === 0) throw new i("ZSTD_ENCODE_ERROR", "Motor zstd devolveu payload vazio.");
	if (d.byteLength > J) throw new i("OUTPUT_LIMIT_EXCEEDED", `Payload comprimido (${d.byteLength} B) excede o teto de ${J} B.`);
	let f = W(e), p = 20 + d.byteLength + 32, m = new Uint8Array(p);
	return m.set(H, 0), m[4] = 3, m[5] = 1, m[6] = r, m[7] = 0, tn(m, 8, e.byteLength), tn(m, 12, d.byteLength), tn(m, 16, s), m.set(d, 20), m.set(f, 20 + d.byteLength), {
		bytes: m,
		version: 3,
		codec: "zstd",
		modo: n,
		nivelZstd: a,
		dictId: s,
		originalBytes: e.byteLength,
		payloadBytes: d.byteLength,
		headerBytes: 20,
		footerBytes: 32,
		overheadBytes: 52,
		timeMs: performance.now() - u
	};
}
function $(e, t = {}) {
	let n = performance.now(), r = nn(e), a = ct(r.dictId, t.dicionario, t.dicionarios), o = lt(t.motor), s;
	try {
		if (r.dictId !== 0 && a) {
			if (typeof o.decompressWithDict != "function") throw new i("UNSUPPORTED_DICT_ID", `O motor zstd carregado não suporta descompressão com dicionário (dictId=${r.dictId}).`);
			s = o.decompressWithDict(r.payload, a);
		} else s = o.decompress(r.payload);
	} catch (e) {
		throw e instanceof i ? e : new i("ZSTD_DECODE_ERROR", e instanceof Error ? e.message : "Falha ao descomprimir payload zstd WASM.");
	}
	if (s.byteLength > G.MAX_DECODED_BYTES) throw new i("OUTPUT_LIMIT_EXCEEDED", `Saída descomprimida (${s.byteLength} B) excede o limite de ${G.MAX_DECODED_BYTES} B.`);
	if (s.byteLength !== r.originalSize) throw new i("LENGTH_MISMATCH", `Tamanho restaurado (${s.byteLength} B) diverge do originalSize declarado (${r.originalSize} B).`);
	if (!function(e, t) {
		if (e.byteLength !== 32 || t.byteLength !== 32) return !1;
		let n = 0;
		for (let r = 0; r < 32; r++) n |= e[r] ^ t[r];
		return n === 0;
	}(W(s), r.expectedChecksum)) throw new i("CHECKSUM_MISMATCH", "Checksum SHA-256 embutido no rodapé CLD1 v3 não confere com os bytes restaurados.");
	return {
		bytes: s,
		version: 3,
		codec: r.codec,
		modo: r.modo,
		nivelZstd: r.nivelZstd,
		dictId: r.dictId,
		originalBytes: r.originalSize,
		payloadBytes: r.payloadSize,
		checksumVerified: !0,
		timeMs: performance.now() - n
	};
}
async function an(e, t = {}) {
	let n = function(e) {
		if (typeof e == "string") {
			if (V(e, G.MAX_DECODED_BYTES).exceeded) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada excede o limite máximo permitido de ${G.MAX_DECODED_BYTES} bytes em UTF-8.`);
			return de.encode(e);
		}
		if (e.byteLength > G.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada (${e.byteLength} B) excede o limite de ${G.MAX_DECODED_BYTES} B.`);
		return e;
	}(e), r = rn(n, t), a = $(r.bytes, {
		motor: t.motor,
		dicionario: t.dicionario
	}), [o, s] = await Promise.all([z(n), z(a.bytes)]);
	if (o !== s || !B(n, a.bytes)) throw new i("ROUND_TRIP_MISMATCH", "Falha na verificação round-trip bit a bit do contêiner CLD1 v3.");
	let c = n.byteLength === 0 ? 0 : n.byteLength / r.bytes.byteLength, l = n.byteLength === 0 ? 0 : (n.byteLength - r.bytes.byteLength) / n.byteLength * 100;
	return {
		bytes: r.bytes,
		tamanhoOriginal: n.byteLength,
		tamanhoComprimido: r.bytes.byteLength,
		taxa: c,
		economiaPercentual: l,
		versao: 3,
		codec: "zstd",
		modo: r.modo,
		nivelZstd: r.nivelZstd,
		dictId: r.dictId,
		overheadBytes: 52,
		checksumVerificado: !0,
		sha256: o,
		sha256Restaurado: s,
		roundTripOk: !0,
		tempoCompressaoMs: r.timeMs,
		tempoDescompressaoMs: a.timeMs
	};
}
async function on(e, t = {}) {
	let n = $(e, t), r = await z(n.bytes), i = null;
	try {
		i = et.decode(n.bytes);
	} catch {
		i = null;
	}
	return {
		bytes: n.bytes,
		texto: i,
		tamanhoComprimido: e.byteLength,
		tamanhoOriginal: n.originalBytes,
		versao: 3,
		codec: n.codec,
		modo: n.modo,
		nivelZstd: n.nivelZstd,
		dictId: n.dictId,
		checksumVerificado: !0,
		sha256: r,
		tempoDescompressaoMs: n.timeMs
	};
}
async function sn(e, t = {}) {
	let n = performance.now();
	if (dt(e)) return {
		valido: !1,
		estruturaValida: !1,
		checksumVerificado: !1,
		formato: e.byteLength === 0 ? "desconhecido" : "CLD1",
		tamanhoComprimido: e.byteLength,
		tempoVerificacaoMs: performance.now() - n,
		codigoErro: "TRUNCATED_INPUT",
		erro: `Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`
	};
	if (!ut(e)) return {
		valido: !1,
		estruturaValida: !1,
		checksumVerificado: !1,
		formato: "desconhecido",
		tamanhoComprimido: e.byteLength,
		tempoVerificacaoMs: performance.now() - n,
		codigoErro: "INVALID_MAGIC",
		erro: "Formato inválido: assinatura CLD1 não encontrada."
	};
	let r = e.byteLength >= 5 ? e[4] : void 0, a = {};
	try {
		a = nn(e);
		let r = $(e, t), i = await z(r.bytes);
		return {
			valido: !0,
			estruturaValida: !0,
			checksumVerificado: !0,
			formato: "CLD1",
			versao: 3,
			codec: r.codec,
			modo: r.modo,
			nivelZstd: r.nivelZstd,
			dictId: r.dictId,
			tamanhoComprimido: e.byteLength,
			tamanhoOriginal: r.originalBytes,
			payloadBytes: r.payloadBytes,
			sha256: i,
			tempoVerificacaoMs: performance.now() - n
		};
	} catch (t) {
		return {
			valido: !1,
			estruturaValida: !1,
			checksumVerificado: !1,
			formato: "CLD1",
			versao: r,
			codec: a.codec,
			modo: a.modo,
			nivelZstd: a.nivelZstd,
			dictId: a.dictId,
			tamanhoComprimido: e.byteLength,
			tamanhoOriginal: a.originalSize,
			payloadBytes: a.payloadSize,
			tempoVerificacaoMs: performance.now() - n,
			codigoErro: t instanceof i ? t.code : "DECODE_ERROR",
			erro: t instanceof Error ? t.message : "Falha desconhecida ao verificar CLD1 v3."
		};
	}
}
// src/core/index.ts
var cn = new TextEncoder(), ln = new TextDecoder("utf-8", { fatal: !0 });
function un(e, t) {
	return e === 0 || t === 0 ? 0 : e / t;
}
function dn(e, t) {
	return e === 0 ? 0 : (e - t) / e * 100;
}
async function er(e, t = {}) {
	let n = function(e) {
		if (typeof e == "string") {
			if (V(e, G.MAX_DECODED_BYTES).exceeded) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada excede o limite máximo permitido de ${G.MAX_DECODED_BYTES} bytes em UTF-8.`);
			return cn.encode(e);
		}
		if (e.byteLength > G.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada (${e.byteLength} bytes) excede o limite máximo permitido de ${G.MAX_DECODED_BYTES} bytes.`);
		return e;
	}(e), r = M(n), a = N(r.bytes), [o, s] = await Promise.all([z(n), z(a.bytes)]), c = o === s && B(n, a.bytes), l;
	if (!c) throw new i("ROUND_TRIP_MISMATCH", "Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.");
	if (t.compararGzip) {
		if (!P()) l = {
			suportado: !1,
			erro: "Este ambiente não disponibiliza CompressionStream/DecompressionStream."
		};
		else try {
			let e = await L(n), t = await R(e.bytes), r = await z(t.bytes);
			l = r === o && B(n, t.bytes) ? {
				suportado: !0,
				bytes: e.bytes,
				tamanhoComprimido: e.bytes.byteLength,
				taxa: un(n.byteLength, e.bytes.byteLength),
				economiaPercentual: dn(n.byteLength, e.bytes.byteLength),
				tempoCompressaoMs: e.timeMs,
				tempoDescompressaoMs: t.timeMs,
				sha256Restaurado: r,
				roundTripOk: !0
			} : {
				suportado: !1,
				erro: "Falha na verificação round-trip bit a bit do gzip."
			};
		} catch (e) {
			l = {
				suportado: !1,
				erro: e instanceof Error ? e.message : "Falha ao executar gzip no ambiente."
			};
		}
	}
	return {
		bytes: r.bytes,
		tamanhoOriginal: n.byteLength,
		tamanhoComprimido: r.bytes.byteLength,
		taxa: un(n.byteLength, r.bytes.byteLength),
		economiaPercentual: dn(n.byteLength, r.bytes.byteLength),
		modo: r.stats.mode,
		versao: a.version,
		checksumVerificado: a.checksumVerified,
		sha256: o,
		sha256Restaurado: s,
		roundTripOk: c,
		tempoCompressaoMs: r.stats.timeMs,
		tempoDescompressaoMs: a.timeMs,
		stats: r.stats,
		gzip: l
	};
}
async function tr(e) {
	let t = N(e), n = await z(t.bytes), r = null;
	try {
		r = ln.decode(t.bytes);
	} catch {
		r = null;
	}
	return {
		bytes: t.bytes,
		texto: r,
		tamanhoComprimido: e.byteLength,
		tamanhoOriginal: t.bytes.byteLength,
		modo: t.mode,
		versao: t.version,
		checksumVerificado: t.checksumVerified,
		sha256: n,
		tempoDescompressaoMs: t.timeMs,
		dicionarioEntradas: t.dictionaryCount,
		refDicionario: t.dictRefCount,
		refSequencia: t.seqRefCount,
		literais: t.literalCount
	};
}
async function nr(e) {
	let t = performance.now();
	if (!j(e)) return {
		valido: !1,
		estruturaValida: !1,
		checksumVerificado: !1,
		formato: "desconhecido",
		tamanhoComprimido: e.byteLength,
		tempoVerificacaoMs: performance.now() - t,
		codigoErro: "INVALID_MAGIC",
		erro: "Formato inválido: cabeçalho CLD1 não encontrado."
	};
	let n = e.byteLength >= 5 ? e[4] : void 0, r = n === 1 || n === 2 ? n : void 0;
	try {
		let n = N(e), r = await z(n.bytes);
		return {
			valido: n.version !== 2 || n.checksumVerified,
			estruturaValida: !0,
			checksumVerificado: n.checksumVerified,
			formato: "CLD1",
			versao: n.version,
			modo: n.mode,
			tamanhoComprimido: e.byteLength,
			tamanhoOriginal: n.bytes.byteLength,
			sha256: r,
			tempoVerificacaoMs: performance.now() - t
		};
	} catch (n) {
		return {
			valido: !1,
			estruturaValida: !1,
			checksumVerificado: !1,
			formato: "CLD1",
			versao: r,
			tamanhoComprimido: e.byteLength,
			tempoVerificacaoMs: performance.now() - t,
			codigoErro: n instanceof i ? n.code : "DECODE_ERROR",
			erro: n instanceof Error ? n.message : "Falha desconhecida ao verificar arquivo CLD1."
		};
	}
}
export { e as CLD1_CHECKSUM_BYTES, n as CLD1_V3_CODEC_ZSTD, oe as CLD1_V3_DICIONARIO_NICHO_ID, ce as CLD1_V3_DICT_CUTOFF_BYTES, le as CLD1_V3_DICT_DEFAULT_POLICY, ae as CLD1_V3_DICT_ID_SEM_DICIONARIO, re as CLD1_V3_FLAGS_NONE, K as CLD1_V3_FOOTER_BYTES, se as CLD1_V3_GANHO_MINIMO_PADRAO_PCT, ie as CLD1_V3_HEADER_BYTES, J as CLD1_V3_MAX_PAYLOAD_BYTES, ne as CLD1_V3_MODO_FORTE, X as CLD1_V3_MODO_PADRAO, r as CLD1_V3_MODO_RAPIDO, Y as CLD1_V3_NIVEIS, q as CLD1_V3_OVERHEAD_BYTES, t as CLD1_V3_VERSION, G as CODEC_LIMITS, i as CodecSecurityError, B as bytesEqual, L as compressGzip, er as comprimir, an as comprimirV3, N as decodeLossless, $ as decodeV3Container, R as decompressGzip, tr as descomprimir, on as descomprimirV3, M as encodeLossless, rn as encodeV3Container, j as isCljsonFormat, en as isCljsonV3Format, st as listarDicionariosZstdV3, V as measureUtf8Bytes, ot as obterDicionarioZstdV3, rt as obterMotorZstdV3, F as readAllStreamBytes, it as registrarDicionarioZstdV3, nt as registrarMotorZstdV3, at as removerDicionarioZstdV3, ue as resolverDictIdV3, z as sha256Hex, P as supportsGzipStream, nr as verificar, sn as verificarV3 };
