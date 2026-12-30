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
function W(e, t) {
	return e >>> t | e << 32 - t;
}
function G(e) {
	let t = 0x6a09e667, n = 0xbb67ae85, r = 0x3c6ef372, i = 0xa54ff53a, a = 0x510e527f, o = 0x9b05688c, s = 528734635, l = 0x5be0cd19, u = /* @__PURE__ */ new Uint32Array(64), d = /* @__PURE__ */ new Uint8Array(64), f = e.byteLength, p = f - f % 64, m = (e, d) => {
		for (let t = 0; t < 16; t++) {
			let n = d + t * 4;
			u[t] = (e[n] << 24 | e[n + 1] << 16 | e[n + 2] << 8 | e[n + 3]) >>> 0;
		}
		for (let e = 16; e < 64; e++) {
			let t = (W(u[e - 15], 7) ^ W(u[e - 15], 18) ^ u[e - 15] >>> 3) >>> 0, n = (W(u[e - 2], 17) ^ W(u[e - 2], 19) ^ u[e - 2] >>> 10) >>> 0;
			u[e] = u[e - 16] + t + u[e - 7] + n >>> 0;
		}
		let f = t, p = n, m = r, h = i, g = a, _ = o, v = s, y = l;
		for (let e = 0; e < 64; e++) {
			let t = (W(g, 6) ^ W(g, 11) ^ W(g, 25)) >>> 0, n = (g & _ ^ ~g & v) >>> 0, r = y + t + n + c[e] + u[e] >>> 0, i = ((W(f, 2) ^ W(f, 13) ^ W(f, 22)) >>> 0) + ((f & p ^ f & m ^ p & m) >>> 0) >>> 0;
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
var K = Object.freeze({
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
]), o = 1, s = 2, e = 32, l = 0, u = 1, d = 2, f = 127, p = 16511, m = 32, h = 224, g = 225, _ = 226, v = K.MAX_SEQ_WINDOW, y = 12, b = 3, x = new TextEncoder(), S = new TextDecoder("utf-8", { fatal: !0 }), C = class {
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
		for (this.ensure(K.MAX_VARINT_BYTES); t >= 128;) this.buf[this.len++] = t & 127 | 128, t >>>= 7;
		this.buf[this.len++] = t;
	}
	toUint8Array() {
		return this.buf.slice(0, this.len);
	}
}, w = class {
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
		for (let n = 0; n < K.MAX_VARINT_BYTES; n++) {
			let r = this.readByte();
			if (n === K.MAX_VARINT_BYTES - 1) {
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
function T(e) {
	let t = e >>> 0, n = 1;
	for (; t >= 128;) t >>>= 7, n++;
	return n;
}
function E(e) {
	return e <= f ? 1 : e <= p ? 2 : 1 + T(e);
}
function D(e) {
	return e >= 1 && e <= m ? 1 + e : 1 + T(e) + e;
}
function O(e) {
	return e === 32 || e === 9 || e === 10 || e === 13;
}
function k(e) {
	return e >= 48 && e <= 57 || e === 45;
}
function A(e) {
	return e >= 48 && e <= 57 || e === 45 || e === 43 || e === 46 || e === 101 || e === 69;
}
function j(e) {
	return e >= 48 && e <= 57 || e >= 65 && e <= 90 || e >= 97 && e <= 122 || e === 95 || e >= 192;
}
function M(e) {
	return e.length < 6 ? !1 : e[0] === a[0] && e[1] === a[1] && e[2] === a[2] && e[3] === a[3];
}
function ee(e, t) {
	if (x.encode(e).length <= t) return [e];
	let n = [], r = 0, i = 0, a = 0;
	for (; a < e.length;) {
		let o = e.codePointAt(a), s = o > 65535 ? 2 : 1, c = o <= 127 ? 1 : o <= 2047 ? 2 : o <= 65535 ? 3 : 4;
		i + c > t && a > r && (n.push(e.slice(r, a)), r = a, i = 0), i += c, a += s;
	}
	return r < e.length && n.push(e.slice(r)), n;
}
function N(e) {
	if (e.byteLength > K.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `Entrada excede o limite máximo permitido (${K.MAX_DECODED_BYTES} bytes).`);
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
	let r = G(e), o = () => {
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
	}(n), w = c === "json" ? function(e) {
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
			} else if (O(i) || i === 44 || i === 123 || i === 125 || i === 91 || i === 93 || i === 58) {
				let i = r;
				for (r++; r < n;) {
					let t = e.charCodeAt(r);
					if (O(t) || t === 44 || t === 123 || t === 125 || t === 91 || t === 93 || t === 58) r++;
					else break;
				}
				let a = e.slice(i, r);
				if (a.length <= 24) t.push(a);
				else for (let e = 0; e < a.length; e += 16) t.push(a.slice(e, e + 16));
			} else if (k(i)) {
				let i = r;
				for (r++; r < n && A(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
			} else if (j(i)) {
				let i = r;
				for (r++; r < n && j(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
			} else t.push(e[r]), r++;
		}
		return t;
	}(n) : function(e) {
		let t = [], n = e.length, r = 0;
		for (; r < n;) {
			let i = e.charCodeAt(r);
			if (O(i)) {
				let i = r;
				for (r++; r < n && O(e.charCodeAt(r));) r++;
				let a = e.slice(i, r);
				for (let e = 0; e < a.length; e += 24) t.push(a.slice(e, e + 24));
				continue;
			}
			if (j(i)) {
				let i = r;
				for (r++; r < n && j(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
				continue;
			}
			let a = r;
			for (r++; r < n;) {
				let t = e.charCodeAt(r);
				if (!O(t) && !j(t)) {
					if (r - a >= 8) break;
					r++;
				} else break;
			}
			t.push(e.slice(a, r));
		}
		return t;
	}(n), M = [];
	for (let e = 0; e < w.length; e++) {
		let t = w[e];
		if (t.length !== 0) {
			if (t.length * 3 <= K.MAX_TOKEN_BYTES) M.push(t);
			else {
				let e = ee(t, K.MAX_TOKEN_BYTES);
				for (let t = 0; t < e.length; t++) M.push(e[t]);
			}
		}
	}
	if (M.length > K.MAX_TOTAL_TOKENS) return o();
	let N = /* @__PURE__ */ new Map();
	for (let e = 0; e < M.length; e++) {
		let t = M[e], n = N.get(t);
		n ? n.count++ : N.set(t, {
			count: 1,
			bytes: x.encode(t)
		});
	}
	let P = [];
	for (let [e, t] of N) {
		if (t.count < 2 || t.bytes.length === 0 || t.bytes.length > K.MAX_TOKEN_BYTES) continue;
		let n = t.count * D(t.bytes.length), r = T(t.bytes.length) + t.bytes.length + t.count * 1;
		n > r && P.push({
			token: e,
			bytes: t.bytes,
			count: t.count,
			optimisticSavings: n - r
		});
	}
	P.sort((e, t) => t.count === e.count ? t.optimisticSavings - e.optimisticSavings : t.count - e.count);
	let F = [];
	for (let e = 0; e < P.length && F.length < K.MAX_DICT_ENTRIES; e++) {
		let t = P[e], n = E(F.length);
		t.count * D(t.bytes.length) > T(t.bytes.length) + t.bytes.length + t.count * n && F.push(t);
	}
	let I = /* @__PURE__ */ new Map(), L = [];
	for (let e = 0; e < F.length; e++) {
		let t = F[e];
		I.set(t.token, e);
		let n = E(e), r = t.count * D(t.bytes.length), i = T(t.bytes.length) + t.bytes.length + t.count * n;
		L.push({
			id: e,
			token: t.token,
			byteLength: t.bytes.length,
			count: t.count,
			savedBytes: r - i,
			refBytes: n
		});
	}
	L.sort((e, t) => t.savedBytes - e.savedBytes);
	let R = /* @__PURE__ */ new Map(), z = 0, B = new Int32Array(M.length), V = new Uint32Array(M.length);
	for (let e = 0; e < M.length; e++) {
		let t = M[e], n = R.get(t);
		n === void 0 && (n = z++, R.set(t, n)), B[e] = n;
		let r = I.get(t);
		if (r !== void 0) V[e] = E(r);
		else {
			let n = N.get(t);
			V[e] = D(n.bytes.length);
		}
	}
	let H = new C(Math.max(256, e.length) + 32);
	H.writeBytes(a), H.writeByte(s), H.writeByte(c === "json" ? u : d), H.writeVarint(e.length);
	let U = H.length;
	H.writeVarint(F.length);
	for (let e = 0; e < F.length; e++) {
		let t = F[e].bytes;
		H.writeVarint(t.length), H.writeBytes(t);
	}
	let W = H.length - U, te = H.length;
	H.writeVarint(M.length);
	let ne = 0, re = 0, q = 0, J = 0, Y = /* @__PURE__ */ new Map(), X = (e) => {
		if (e + 2 >= M.length) return;
		let t = `${B[e]}:${B[e + 1]}:${B[e + 2]}`, n = Y.get(t);
		n ? (n.push(e), n.length > y && n.shift()) : (n = [e], Y.set(t, n));
	}, Z = 0;
	for (; Z < M.length;) {
		let e = 0, t = 0, n = 0;
		if (Z + b <= M.length) {
			let r = `${B[Z]}:${B[Z + 1]}:${B[Z + 2]}`, i = Y.get(r);
			if (i) for (let r = i.length - 1; r >= 0; r--) {
				let a = i[r], o = Z - a;
				if (o <= 0 || o > v) continue;
				let s = 0, c = 0, l = Math.min(M.length - Z, K.MAX_SEQ_LEN);
				for (; s < l && B[a + s] === B[Z + s];) c += V[Z + s], s++;
				if (s >= b) {
					let r = 1 + T(o) + T(s), i = c - r;
					i > n && (n = i, e = s, t = o);
				}
			}
		}
		if (n > 0 && e >= b) {
			H.writeByte(g), H.writeVarint(t), H.writeVarint(e), re++, q += e;
			let n = Math.min(Z + e, Z + 64);
			for (let e = Z; e < n; e++) X(e);
			Z += e;
			continue;
		}
		let r = M[Z], i = I.get(r);
		if (i !== void 0) {
			if (i <= f) H.writeByte(i);
			else if (i <= p) {
				let e = i - 128;
				H.writeByte(128 | e >> 8 & 63), H.writeByte(e & 255);
			} else H.writeByte(_), H.writeVarint(i);
			ne++;
		} else {
			let e = N.get(r).bytes;
			e.length >= 1 && e.length <= m ? H.writeByte(192 | e.length - 1) : (H.writeByte(h), H.writeVarint(e.length)), H.writeBytes(e), J++;
		}
		X(Z), Z++;
	}
	let ie = H.length - te;
	H.writeBytes(r);
	let ae = H.toUint8Array();
	return {
		bytes: ae,
		stats: {
			mode: c,
			version: 2,
			originalBytes: e.length,
			compressedBytes: ae.length,
			headerBytes: U,
			dictionaryBytes: W,
			streamBytes: ie,
			checksumBytes: 32,
			totalTokens: M.length,
			dictionaryCount: F.length,
			dictRefCount: ne,
			seqRefCount: re,
			seqTokensCovered: q,
			literalCount: J,
			topEntries: L.slice(0, 40),
			timeMs: performance.now() - t
		}
	};
}
function P(e) {
	let t = performance.now();
	if (!M(e)) throw new i("INVALID_MAGIC", "Formato inválido: cabeçalho CLD1 não encontrado.");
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
		let t = G(e), n = 0;
		for (let e = 0; e < 32; e++) n |= t[e] ^ a[e];
		if (n !== 0) throw new i("CHECKSUM_MISMATCH", "Checksum SHA-256 embutido não corresponde ao conteúdo descomprimido.");
		return !0;
	}, v = new w(c);
	v.readSlice(4), v.readByte();
	let y = v.readByte();
	if (y !== l && y !== u && y !== d) throw new i("INVALID_MODE", `Modo de compressão inválido: 0x${y.toString(16).padStart(2, "0")}.`);
	let b = v.readVarint();
	if (b > K.MAX_DECODED_BYTES) throw new i("OUTPUT_LIMIT_EXCEEDED", `Tamanho declarado (${b} bytes) excede o limite máximo permitido (${K.MAX_DECODED_BYTES} bytes).`);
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
	if (S > K.MAX_DICT_ENTRIES) throw new i("DICT_LIMIT_EXCEEDED", `Quantidade de entradas no dicionário (${S}) excede o limite máximo permitido (${K.MAX_DICT_ENTRIES}).`);
	if (S > v.remaining) throw new i("TRUNCATED_INPUT", "Dicionário truncado: número de entradas excede os bytes disponíveis.");
	let C = Array(S);
	for (let e = 0; e < S; e++) {
		let t = v.readVarint();
		if (t === 0 || t > K.MAX_TOKEN_BYTES) throw new i("INVALID_DICT_ENTRY", `Tamanho de entrada do dicionário fora dos limites permitidos (${t} bytes).`);
		C[e] = v.readSlice(t);
	}
	let T = v.readVarint();
	if (T > K.MAX_TOTAL_TOKENS) throw new i("TOKEN_LIMIT_EXCEEDED", `Quantidade de tokens declarada (${T}) excede o limite máximo permitido (${K.MAX_TOTAL_TOKENS}).`);
	if (T > b) throw new i("INVALID_TOKEN_COUNT", "Quantidade de tokens declarada é inconsistente com o tamanho original esperado.");
	let E = [], D = 0, O = 0, k = 0, A = 0;
	for (; E.length < T;) {
		let e = v.readByte();
		if (e <= f) {
			if (e >= C.length) throw new i("INVALID_DICT_REF", `Referência de dicionário inválida: ${e}.`);
			let t = C[e];
			if (D + t.length > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			E.push(t), D += t.length, O++;
		} else if (e <= 191) {
			let t = v.readByte(), n = 128 + ((e & 63) << 8 | t);
			if (n >= C.length) throw new i("INVALID_DICT_REF", `Referência estendida inválida: ${n}.`);
			let r = C[n];
			if (D + r.length > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			E.push(r), D += r.length, O++;
		} else if (e <= 223) {
			let t = (e & 31) + 1;
			if (D + t > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			let n = v.readSlice(t);
			E.push(n), D += n.length, A++;
		} else if (e === h) {
			let e = v.readVarint();
			if (e === 0 || e > K.MAX_TOKEN_BYTES) throw new i("INVALID_LITERAL_LEN", `Tamanho de literal longo fora dos limites permitidos (${e} bytes).`);
			if (D + e > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			let t = v.readSlice(e);
			E.push(t), D += t.length, A++;
		} else if (e === g) {
			let e = v.readVarint(), t = v.readVarint();
			if (e === 0 || e > E.length || e > K.MAX_SEQ_WINDOW) throw new i("INVALID_SEQUENCE_REF", `Distância de referência de sequência inválida: ${e}.`);
			if (t === 0 || t > K.MAX_SEQ_LEN) throw new i("INVALID_SEQUENCE_LEN", `Comprimento de referência de sequência fora dos limites permitidos: ${t}.`);
			if (E.length + t > T) throw new i("TOKEN_LIMIT_EXCEEDED", "Referência de sequência excede a quantidade total de tokens declarada.");
			let n = E.length - e;
			for (let e = 0; e < t; e++) {
				let t = E[n + e];
				if (!t) throw new i("INVALID_SEQUENCE_REF", "Índice fora dos limites na cópia de sequência.");
				if (D + t.length > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado durante cópia de sequência.");
				E.push(t), D += t.length;
			}
			k++;
		} else if (e === _) {
			let e = v.readVarint();
			if (e <= p || e >= C.length) throw new i("INVALID_DICT_REF", `Referência grande inválida: ${e}.`);
			let t = C[e];
			if (D + t.length > b) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			E.push(t), D += t.length, O++;
		} else throw new i("UNKNOWN_OPCODE", `Opcode desconhecido: 0x${e.toString(16)}.`);
	}
	if (v.remaining !== 0) throw new i("TRAILING_BYTES", "Bytes excedentes inesperados ao final do arquivo.");
	if (D !== b) throw new i("LENGTH_MISMATCH", `Tamanho descomprimido (${D} bytes) diverge do tamanho declarado (${b} bytes).`);
	let j = new Uint8Array(D), ee = 0;
	for (let e = 0; e < E.length; e++) {
		let t = E[e];
		j.set(t, ee), ee += t.length;
	}
	return {
		bytes: j,
		mode: x,
		version: r,
		checksumVerified: m(j),
		dictionaryCount: S,
		dictRefCount: O,
		seqRefCount: k,
		literalCount: A,
		timeMs: performance.now() - t
	};
}
// src/core/gzip.ts
function F() {
	return typeof CompressionStream < "u" && typeof DecompressionStream < "u";
}
async function I(e, t = K.MAX_DECODED_BYTES) {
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
async function L(e, t, n) {
	let r = new Uint8Array(e.byteLength);
	r.set(e);
	let i = t.writable.getWriter(), a = null, o = !1, s = i.write(r).then(() => i.close()).catch((e) => {
		a = e, o = !0;
	}).finally(() => {
		i.releaseLock();
	}), c;
	try {
		c = await I(t.readable, n);
	} catch (e) {
		try {
			await i.abort(e);
		} catch {}
		throw await s, e;
	}
	if (await s, o) throw a;
	return c;
}
async function R(e, t = K.MAX_DECODED_BYTES) {
	if (e.byteLength > t) throw new i("STREAM_LIMIT_EXCEEDED", `Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);
	let n = performance.now();
	return {
		bytes: await L(e, new CompressionStream("gzip"), t),
		timeMs: performance.now() - n
	};
}
async function z(e, t = K.MAX_DECODED_BYTES) {
	if (e.byteLength > t) throw new i("STREAM_LIMIT_EXCEEDED", `Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);
	let n = performance.now();
	return {
		bytes: await L(e, new DecompressionStream("gzip"), t),
		timeMs: performance.now() - n
	};
}
// src/core/hash.ts
async function B(e) {
	if (typeof globalThis.crypto?.subtle?.digest != "function") throw new i("CRYPTO_UNAVAILABLE", "Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.");
	let t = new Uint8Array(e.byteLength);
	t.set(e);
	let n = await globalThis.crypto.subtle.digest("SHA-256", t.buffer), r = new Uint8Array(n), a = "";
	for (let e = 0; e < r.length; e++) a += r[e].toString(16).padStart(2, "0");
	return a;
}
function V(e, t) {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
	return !0;
}
function H(e, t) {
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
var U = new Uint8Array([
	67,
	76,
	68,
	49
]), t = 3, n = 1, r = 1, te = 2, ne = 0, re = 20, q = 32, J = 52, Y = K.MAX_DECODED_BYTES + 1048576, X = Object.freeze({
	rapido: 3,
	forte: 19
}), Z = "rapido", ie = 0, ae = 1, oe = 5, se = new TextEncoder(), ce = new TextDecoder("utf-8", { fatal: !0 }), le = null, Q = /* @__PURE__ */ new Map();
function ue(e) {
	le = e;
}
function de() {
	return le;
}
function et(e) {
	if (!Number.isInteger(e.id) || e.id <= 0 || e.id > 0xffffffff) throw new i("INVALID_DICT_ID", `ID de dicionário v3 inválido: ${String(e.id)}. Use inteiro entre 1 e 4294967295.`);
	if (!(e.bytes instanceof Uint8Array) || e.bytes.byteLength === 0) throw new i("MISSING_DICTIONARY", `Bytes do dicionário v3 (dictId=${e.id}) ausentes ou vazios.`);
	let t = function(e) {
		let t = "";
		for (let n = 0; n < e.byteLength; n++) t += e[n].toString(16).padStart(2, "0");
		return t;
	}(G(e.bytes));
	if (e.sha256 && e.sha256.toLowerCase() !== t) throw new i("DICTIONARY_HASH_MISMATCH", `SHA-256 do dicionário dictId=${e.id} diverge do esperado (obtido ${t}).`);
	Q.set(e.id, {
		id: e.id,
		bytes: e.bytes.slice(),
		sha256: t,
		nome: e.nome
	});
}
function tt(e) {
	typeof e == "number" ? Q.delete(e) : Q.clear();
}
function nt(e) {
	return Q.get(e) ?? null;
}
function rt() {
	return Array.from(Q.keys()).sort((e, t) => e - t);
}
function it(e, t, n) {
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
	let r = Q.get(e);
	if (r) return r.bytes;
	throw new i("MISSING_DICTIONARY", `Dicionário zstd ausente ou desconhecido para dictId=${e}. Carregue e registre o dicionário correspondente antes de descomprimir ou comprimir.`);
}
function at(e) {
	let t = e ?? le;
	if (!t) throw new i("WASM_UNAVAILABLE", "Motor Rust/WASM (zstd) indisponível para CLD1 v3. Carregue e registre o módulo WASM antes de comprimir ou descomprimir v3 (sem fallback silencioso).");
	return t;
}
function ot(e) {
	if (e.byteLength < U.byteLength) return !1;
	for (let t = 0; t < U.byteLength; t++) if (e[t] !== U[t]) return !1;
	return !0;
}
function st(e) {
	if (e.byteLength === 0) return !0;
	if (e.byteLength >= U.byteLength) return !1;
	for (let t = 0; t < e.byteLength; t++) if (e[t] !== U[t]) return !1;
	return !0;
}
function ct(e) {
	return ot(e) && e.byteLength >= 5 && e[4] === 3;
}
function lt(e, t) {
	return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}
function ut(e, t, n) {
	let r = n >>> 0;
	e[t] = r & 255, e[t + 1] = r >>> 8 & 255, e[t + 2] = r >>> 16 & 255, e[t + 3] = r >>> 24 & 255;
}
function dt(e) {
	if (st(e)) throw new i("TRUNCATED_INPUT", `Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`);
	if (!ot(e)) throw new i("INVALID_MAGIC", "Formato inválido: assinatura mágica CLD1 não encontrada.");
	if (e.byteLength < 5) throw new i("TRUNCATED_INPUT", "Contêiner CLD1 v3 truncado no cabeçalho.");
	let t = e[4];
	if (t !== 3) throw new i("UNSUPPORTED_VERSION", `Versão CLD1 não suportada pelo decoder v3: ${t}.`);
	if (e.byteLength < 52) throw new i("TRUNCATED_INPUT", `Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`);
	let n = e[5];
	if (n !== 1) throw new i("INVALID_CODEC", `Codec CLD1 v3 inválido ou não suportado: 0x${n.toString(16).padStart(2, "0")}.`);
	let { modo: r, nivelZstd: a } = function(e) {
		if (e === 1) return {
			modo: "rapido",
			nivelZstd: X.rapido
		};
		if (e === 2) return {
			modo: "forte",
			nivelZstd: X.forte
		};
		throw new i("INVALID_MODE", `Byte de modo v3 inválido: 0x${e.toString(16).padStart(2, "0")}.`);
	}(e[6]), o = e[7];
	if (o !== 0) throw new i("INVALID_FLAGS", `Flags reservadas inválidas no cabeçalho CLD1 v3: 0x${o.toString(16).padStart(2, "0")}.`);
	let s = lt(e, 8);
	if (s > K.MAX_DECODED_BYTES) throw new i("OUTPUT_LIMIT_EXCEEDED", `originalSize (${s} B) excede o limite de ${K.MAX_DECODED_BYTES} B.`);
	let c = lt(e, 12);
	if (c === 0) throw new i("TRUNCATED_INPUT", "Contêiner CLD1 v3 inválido: payloadSize igual a zero.");
	if (c > Y) throw new i("OUTPUT_LIMIT_EXCEEDED", `payloadSize (${c} B) excede o teto permitido de ${Y} B.`);
	let l = lt(e, 16), u = 20 + c + 32;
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
function en(e, t = {}) {
	if (e.byteLength > K.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `Entrada (${e.byteLength} B) excede o limite de ${K.MAX_DECODED_BYTES} B.`);
	let n = t.modo ?? "rapido", { modoByte: r, nivelZstd: a } = function(e) {
		if (e === "rapido") return {
			modoByte: 1,
			nivelZstd: X.rapido
		};
		if (e === "forte") return {
			modoByte: 2,
			nivelZstd: X.forte
		};
		throw new i("INVALID_MODE", `Modo v3 inválido: "${String(e)}". Use "rapido" (nível 3) ou "forte" (nível 19).`);
	}(n), o = t.dictId ?? 0;
	if (!Number.isInteger(o) || o < 0 || o > 0xffffffff) throw new i("INVALID_DICT_ID", `dictId inválido: ${String(o)}. Use 0 (sem dicionário) ou inteiro entre 1 e 4294967295.`);
	let s = it(o, t.dicionario), c = at(t.motor), l = performance.now(), u;
	try {
		if (o !== 0 && s) {
			if (typeof c.compressWithDict != "function") throw new i("UNSUPPORTED_DICT_ID", `O motor zstd carregado não suporta compressão com dicionário (dictId=${o}).`);
			u = c.compressWithDict(e, a, s);
		} else u = c.compress(e, a);
	} catch (e) {
		throw e instanceof i ? e : new i("ZSTD_ENCODE_ERROR", e instanceof Error ? e.message : "Falha ao comprimir com motor zstd WASM.");
	}
	if (u.byteLength === 0) throw new i("ZSTD_ENCODE_ERROR", "Motor zstd devolveu payload vazio.");
	if (u.byteLength > Y) throw new i("OUTPUT_LIMIT_EXCEEDED", `Payload comprimido (${u.byteLength} B) excede o teto de ${Y} B.`);
	let d = G(e), f = 20 + u.byteLength + 32, p = new Uint8Array(f);
	return p.set(U, 0), p[4] = 3, p[5] = 1, p[6] = r, p[7] = 0, ut(p, 8, e.byteLength), ut(p, 12, u.byteLength), ut(p, 16, o), p.set(u, 20), p.set(d, 20 + u.byteLength), {
		bytes: p,
		version: 3,
		codec: "zstd",
		modo: n,
		nivelZstd: a,
		dictId: o,
		originalBytes: e.byteLength,
		payloadBytes: u.byteLength,
		headerBytes: 20,
		footerBytes: 32,
		overheadBytes: 52,
		timeMs: performance.now() - l
	};
}
function $(e, t = {}) {
	let n = performance.now(), r = dt(e), a = it(r.dictId, t.dicionario, t.dicionarios), o = at(t.motor), s;
	try {
		if (r.dictId !== 0 && a) {
			if (typeof o.decompressWithDict != "function") throw new i("UNSUPPORTED_DICT_ID", `O motor zstd carregado não suporta descompressão com dicionário (dictId=${r.dictId}).`);
			s = o.decompressWithDict(r.payload, a);
		} else s = o.decompress(r.payload);
	} catch (e) {
		throw e instanceof i ? e : new i("ZSTD_DECODE_ERROR", e instanceof Error ? e.message : "Falha ao descomprimir payload zstd WASM.");
	}
	if (s.byteLength > K.MAX_DECODED_BYTES) throw new i("OUTPUT_LIMIT_EXCEEDED", `Saída descomprimida (${s.byteLength} B) excede o limite de ${K.MAX_DECODED_BYTES} B.`);
	if (s.byteLength !== r.originalSize) throw new i("LENGTH_MISMATCH", `Tamanho restaurado (${s.byteLength} B) diverge do originalSize declarado (${r.originalSize} B).`);
	if (!function(e, t) {
		if (e.byteLength !== 32 || t.byteLength !== 32) return !1;
		let n = 0;
		for (let r = 0; r < 32; r++) n |= e[r] ^ t[r];
		return n === 0;
	}(G(s), r.expectedChecksum)) throw new i("CHECKSUM_MISMATCH", "Checksum SHA-256 embutido no rodapé CLD1 v3 não confere com os bytes restaurados.");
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
async function tn(e, t = {}) {
	let n = function(e) {
		if (typeof e == "string") {
			if (H(e, K.MAX_DECODED_BYTES).exceeded) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada excede o limite máximo permitido de ${K.MAX_DECODED_BYTES} bytes em UTF-8.`);
			return se.encode(e);
		}
		if (e.byteLength > K.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada (${e.byteLength} B) excede o limite de ${K.MAX_DECODED_BYTES} B.`);
		return e;
	}(e), r = en(n, t), a = $(r.bytes, {
		motor: t.motor,
		dicionario: t.dicionario
	}), [o, s] = await Promise.all([B(n), B(a.bytes)]);
	if (o !== s || !V(n, a.bytes)) throw new i("ROUND_TRIP_MISMATCH", "Falha na verificação round-trip bit a bit do contêiner CLD1 v3.");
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
async function nn(e, t = {}) {
	let n = $(e, t), r = await B(n.bytes), i = null;
	try {
		i = ce.decode(n.bytes);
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
async function rn(e, t = {}) {
	let n = performance.now();
	if (st(e)) return {
		valido: !1,
		estruturaValida: !1,
		checksumVerificado: !1,
		formato: e.byteLength === 0 ? "desconhecido" : "CLD1",
		tamanhoComprimido: e.byteLength,
		tempoVerificacaoMs: performance.now() - n,
		codigoErro: "TRUNCATED_INPUT",
		erro: `Contêiner CLD1 v3 truncado (${e.byteLength} B < mínimo de 52 B).`
	};
	if (!ot(e)) return {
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
		a = dt(e);
		let r = $(e, t), i = await B(r.bytes);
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
var an = new TextEncoder(), on = new TextDecoder("utf-8", { fatal: !0 });
function sn(e, t) {
	return e === 0 || t === 0 ? 0 : e / t;
}
function cn(e, t) {
	return e === 0 ? 0 : (e - t) / e * 100;
}
async function ln(e, t = {}) {
	let n = function(e) {
		if (typeof e == "string") {
			if (H(e, K.MAX_DECODED_BYTES).exceeded) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada excede o limite máximo permitido de ${K.MAX_DECODED_BYTES} bytes em UTF-8.`);
			return an.encode(e);
		}
		if (e.byteLength > K.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada (${e.byteLength} bytes) excede o limite máximo permitido de ${K.MAX_DECODED_BYTES} bytes.`);
		return e;
	}(e), r = N(n), a = P(r.bytes), [o, s] = await Promise.all([B(n), B(a.bytes)]), c = o === s && V(n, a.bytes), l;
	if (!c) throw new i("ROUND_TRIP_MISMATCH", "Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.");
	if (t.compararGzip) {
		if (!F()) l = {
			suportado: !1,
			erro: "Este ambiente não disponibiliza CompressionStream/DecompressionStream."
		};
		else try {
			let e = await R(n), t = await z(e.bytes), r = await B(t.bytes);
			l = r === o && V(n, t.bytes) ? {
				suportado: !0,
				bytes: e.bytes,
				tamanhoComprimido: e.bytes.byteLength,
				taxa: sn(n.byteLength, e.bytes.byteLength),
				economiaPercentual: cn(n.byteLength, e.bytes.byteLength),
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
		taxa: sn(n.byteLength, r.bytes.byteLength),
		economiaPercentual: cn(n.byteLength, r.bytes.byteLength),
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
async function un(e) {
	let t = P(e), n = await B(t.bytes), r = null;
	try {
		r = on.decode(t.bytes);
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
async function dn(e) {
	let t = performance.now();
	if (!M(e)) return {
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
		let n = P(e), r = await B(n.bytes);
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
export { e as CLD1_CHECKSUM_BYTES, n as CLD1_V3_CODEC_ZSTD, ae as CLD1_V3_DICIONARIO_NICHO_ID, ie as CLD1_V3_DICT_ID_SEM_DICIONARIO, ne as CLD1_V3_FLAGS_NONE, q as CLD1_V3_FOOTER_BYTES, oe as CLD1_V3_GANHO_MINIMO_PADRAO_PCT, re as CLD1_V3_HEADER_BYTES, Y as CLD1_V3_MAX_PAYLOAD_BYTES, te as CLD1_V3_MODO_FORTE, Z as CLD1_V3_MODO_PADRAO, r as CLD1_V3_MODO_RAPIDO, X as CLD1_V3_NIVEIS, J as CLD1_V3_OVERHEAD_BYTES, t as CLD1_V3_VERSION, K as CODEC_LIMITS, i as CodecSecurityError, V as bytesEqual, R as compressGzip, ln as comprimir, tn as comprimirV3, P as decodeLossless, $ as decodeV3Container, z as decompressGzip, un as descomprimir, nn as descomprimirV3, N as encodeLossless, en as encodeV3Container, M as isCljsonFormat, ct as isCljsonV3Format, rt as listarDicionariosZstdV3, H as measureUtf8Bytes, nt as obterDicionarioZstdV3, de as obterMotorZstdV3, I as readAllStreamBytes, et as registrarDicionarioZstdV3, ue as registrarMotorZstdV3, tt as removerDicionarioZstdV3, B as sha256Hex, F as supportsGzipStream, dn as verificar, rn as verificarV3 };
