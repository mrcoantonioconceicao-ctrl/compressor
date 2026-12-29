// src/core/sha256Sync.ts
var e = new Uint32Array([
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
function t(e, t) {
	return e >>> t | e << 32 - t;
}
function n(n) {
	let r = 0x6a09e667, i = 0xbb67ae85, a = 0x3c6ef372, o = 0xa54ff53a, s = 0x510e527f, c = 0x9b05688c, l = 528734635, u = 0x5be0cd19, d = /* @__PURE__ */ new Uint32Array(64), f = /* @__PURE__ */ new Uint8Array(64), p = n.byteLength, m = p - p % 64, h = (n, f) => {
		for (let e = 0; e < 16; e++) {
			let t = f + e * 4;
			d[e] = (n[t] << 24 | n[t + 1] << 16 | n[t + 2] << 8 | n[t + 3]) >>> 0;
		}
		for (let e = 16; e < 64; e++) {
			let n = (t(d[e - 15], 7) ^ t(d[e - 15], 18) ^ d[e - 15] >>> 3) >>> 0, r = (t(d[e - 2], 17) ^ t(d[e - 2], 19) ^ d[e - 2] >>> 10) >>> 0;
			d[e] = d[e - 16] + n + d[e - 7] + r >>> 0;
		}
		let p = r, m = i, h = a, g = o, _ = s, v = c, y = l, b = u;
		for (let n = 0; n < 64; n++) {
			let r = (t(_, 6) ^ t(_, 11) ^ t(_, 25)) >>> 0, i = (_ & v ^ ~_ & y) >>> 0, a = b + r + i + e[n] + d[n] >>> 0, o = ((t(p, 2) ^ t(p, 13) ^ t(p, 22)) >>> 0) + ((p & m ^ p & h ^ m & h) >>> 0) >>> 0;
			b = y, y = v, v = _, _ = g + a >>> 0, g = h, h = m, m = p, p = a + o >>> 0;
		}
		r = r + p >>> 0, i = i + m >>> 0, a = a + h >>> 0, o = o + g >>> 0, s = s + _ >>> 0, c = c + v >>> 0, l = l + y >>> 0, u = u + b >>> 0;
	};
	for (let e = 0; e < m; e += 64) h(n, e);
	let g = p - m;
	f.fill(0), g > 0 && f.set(n.subarray(m), 0), f[g] = 128, g >= 56 && (h(f, 0), f.fill(0));
	let _ = Math.floor(p * 8 / 4294967296) >>> 0, v = p * 8 >>> 0;
	f[56] = _ >>> 24 & 255, f[57] = _ >>> 16 & 255, f[58] = _ >>> 8 & 255, f[59] = _ & 255, f[60] = v >>> 24 & 255, f[61] = v >>> 16 & 255, f[62] = v >>> 8 & 255, f[63] = v & 255, h(f, 0);
	let y = /* @__PURE__ */ new Uint8Array(32), b = [
		r,
		i,
		a,
		o,
		s,
		c,
		l,
		u
	];
	for (let e = 0; e < 8; e++) y[e * 4] = b[e] >>> 24 & 255, y[e * 4 + 1] = b[e] >>> 16 & 255, y[e * 4 + 2] = b[e] >>> 8 & 255, y[e * 4 + 3] = b[e] & 255;
	return y;
}
// src/core/cld1.ts
var r = Object.freeze({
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
]), o = 1, s = 2, c = 0, l = 1, u = 2, d = 127, f = 16511, p = 32, m = 224, h = 225, g = 226, _ = r.MAX_SEQ_WINDOW, v = 12, y = 3, b = new TextEncoder(), x = new TextDecoder("utf-8", { fatal: !0 }), S = class {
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
		for (this.ensure(r.MAX_VARINT_BYTES); t >= 128;) this.buf[this.len++] = t & 127 | 128, t >>>= 7;
		this.buf[this.len++] = t;
	}
	toUint8Array() {
		return this.buf.slice(0, this.len);
	}
}, C = class {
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
		for (let n = 0; n < r.MAX_VARINT_BYTES; n++) {
			let a = this.readByte();
			if (n === r.MAX_VARINT_BYTES - 1) {
				if (a & 128) throw new i("VARINT_OVERFLOW", "Varint excede o limite de 5 bytes.");
				if (a & 240) throw new i("VARINT_OVERFLOW", "Varint excede o limite de 32 bits sem sinal.");
			}
			if (!(a & 128) && n > 0 && a === 0) throw new i("VARINT_NON_CANONICAL", "Varint não-canônico detectado (zeros à esquerda).");
			if (e |= (a & 127) << t, !(a & 128)) return e >>> 0;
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
	return e <= d ? 1 : e <= f ? 2 : 1 + w(e);
}
function E(e) {
	return e >= 1 && e <= p ? 1 + e : 1 + w(e) + e;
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
function M(e, t) {
	if (b.encode(e).length <= t) return [e];
	let n = [], r = 0, i = 0, a = 0;
	for (; a < e.length;) {
		let o = e.codePointAt(a), s = o > 65535 ? 2 : 1, c = o <= 127 ? 1 : o <= 2047 ? 2 : o <= 65535 ? 3 : 4;
		i + c > t && a > r && (n.push(e.slice(r, a)), r = a, i = 0), i += c, a += s;
	}
	return r < e.length && n.push(e.slice(r)), n;
}
function N(e) {
	if (e.byteLength > r.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `Entrada excede o limite máximo permitido (${r.MAX_DECODED_BYTES} bytes).`);
	let t = performance.now(), o = null;
	try {
		let t = x.decode(e), n = b.encode(t);
		if (n.length === e.length) {
			let r = !0;
			for (let t = 0; t < e.length; t++) if (e[t] !== n[t]) {
				r = !1;
				break;
			}
			r && (o = t);
		}
	} catch {
		o = null;
	}
	let C = n(e), j = () => {
		let n = new S(6 + e.length + 32);
		n.writeBytes(a), n.writeByte(s), n.writeByte(c), n.writeVarint(e.length), n.writeBytes(e), n.writeBytes(C);
		let r = n.toUint8Array();
		return {
			bytes: r,
			stats: {
				mode: "raw",
				version: 2,
				originalBytes: e.length,
				compressedBytes: r.length,
				headerBytes: r.length - e.length - 32,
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
	if (o === null) return j();
	let N = function(e) {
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
	}(o), P = N === "json" ? function(e) {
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
	}(o) : function(e) {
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
	}(o), F = [];
	for (let e = 0; e < P.length; e++) {
		let t = P[e];
		if (t.length !== 0) {
			if (t.length * 3 <= r.MAX_TOKEN_BYTES) F.push(t);
			else {
				let e = M(t, r.MAX_TOKEN_BYTES);
				for (let t = 0; t < e.length; t++) F.push(e[t]);
			}
		}
	}
	if (F.length > r.MAX_TOTAL_TOKENS) return j();
	let I = /* @__PURE__ */ new Map();
	for (let e = 0; e < F.length; e++) {
		let t = F[e], n = I.get(t);
		n ? n.count++ : I.set(t, {
			count: 1,
			bytes: b.encode(t)
		});
	}
	let L = [];
	for (let [e, t] of I) {
		if (t.count < 2 || t.bytes.length === 0 || t.bytes.length > r.MAX_TOKEN_BYTES) continue;
		let n = t.count * E(t.bytes.length), i = w(t.bytes.length) + t.bytes.length + t.count * 1;
		n > i && L.push({
			token: e,
			bytes: t.bytes,
			count: t.count,
			optimisticSavings: n - i
		});
	}
	L.sort((e, t) => t.count === e.count ? t.optimisticSavings - e.optimisticSavings : t.count - e.count);
	let R = [];
	for (let e = 0; e < L.length && R.length < r.MAX_DICT_ENTRIES; e++) {
		let t = L[e], n = T(R.length);
		t.count * E(t.bytes.length) > w(t.bytes.length) + t.bytes.length + t.count * n && R.push(t);
	}
	let z = /* @__PURE__ */ new Map(), B = [];
	for (let e = 0; e < R.length; e++) {
		let t = R[e];
		z.set(t.token, e);
		let n = T(e), r = t.count * E(t.bytes.length), i = w(t.bytes.length) + t.bytes.length + t.count * n;
		B.push({
			id: e,
			token: t.token,
			byteLength: t.bytes.length,
			count: t.count,
			savedBytes: r - i,
			refBytes: n
		});
	}
	B.sort((e, t) => t.savedBytes - e.savedBytes);
	let V = /* @__PURE__ */ new Map(), H = 0, U = new Int32Array(F.length), W = new Uint32Array(F.length);
	for (let e = 0; e < F.length; e++) {
		let t = F[e], n = V.get(t);
		n === void 0 && (n = H++, V.set(t, n)), U[e] = n;
		let r = z.get(t);
		if (r !== void 0) W[e] = T(r);
		else {
			let n = I.get(t);
			W[e] = E(n.bytes.length);
		}
	}
	let G = new S(Math.max(256, e.length) + 32);
	G.writeBytes(a), G.writeByte(s), G.writeByte(N === "json" ? l : u), G.writeVarint(e.length);
	let K = G.length;
	G.writeVarint(R.length);
	for (let e = 0; e < R.length; e++) {
		let t = R[e].bytes;
		G.writeVarint(t.length), G.writeBytes(t);
	}
	let q = G.length - K, J = G.length;
	G.writeVarint(F.length);
	let Y = 0, X = 0, Z = 0, ee = 0, Q = /* @__PURE__ */ new Map(), te = (e) => {
		if (e + 2 >= F.length) return;
		let t = `${U[e]}:${U[e + 1]}:${U[e + 2]}`, n = Q.get(t);
		n ? (n.push(e), n.length > v && n.shift()) : (n = [e], Q.set(t, n));
	}, $ = 0;
	for (; $ < F.length;) {
		let e = 0, t = 0, n = 0;
		if ($ + y <= F.length) {
			let i = `${U[$]}:${U[$ + 1]}:${U[$ + 2]}`, a = Q.get(i);
			if (a) for (let i = a.length - 1; i >= 0; i--) {
				let o = a[i], s = $ - o;
				if (s <= 0 || s > _) continue;
				let c = 0, l = 0, u = Math.min(F.length - $, r.MAX_SEQ_LEN);
				for (; c < u && U[o + c] === U[$ + c];) l += W[$ + c], c++;
				if (c >= y) {
					let r = 1 + w(s) + w(c), i = l - r;
					i > n && (n = i, e = c, t = s);
				}
			}
		}
		if (n > 0 && e >= y) {
			G.writeByte(h), G.writeVarint(t), G.writeVarint(e), X++, Z += e;
			let n = Math.min($ + e, $ + 64);
			for (let e = $; e < n; e++) te(e);
			$ += e;
			continue;
		}
		let i = F[$], a = z.get(i);
		if (a !== void 0) {
			if (a <= d) G.writeByte(a);
			else if (a <= f) {
				let e = a - 128;
				G.writeByte(128 | e >> 8 & 63), G.writeByte(e & 255);
			} else G.writeByte(g), G.writeVarint(a);
			Y++;
		} else {
			let e = I.get(i).bytes;
			e.length >= 1 && e.length <= p ? G.writeByte(192 | e.length - 1) : (G.writeByte(m), G.writeVarint(e.length)), G.writeBytes(e), ee++;
		}
		te($), $++;
	}
	let ne = G.length - J;
	G.writeBytes(C);
	let re = G.toUint8Array();
	return {
		bytes: re,
		stats: {
			mode: N,
			version: 2,
			originalBytes: e.length,
			compressedBytes: re.length,
			headerBytes: K,
			dictionaryBytes: q,
			streamBytes: ne,
			checksumBytes: 32,
			totalTokens: F.length,
			dictionaryCount: R.length,
			dictRefCount: Y,
			seqRefCount: X,
			seqTokensCovered: Z,
			literalCount: ee,
			topEntries: B.slice(0, 40),
			timeMs: performance.now() - t
		}
	};
}
function P(e) {
	let t = performance.now();
	if (!j(e)) throw new i("INVALID_MAGIC", "Formato inválido: cabeçalho CLD1 não encontrado.");
	let a = e[4];
	if (a !== o && a !== s) throw new i("UNSUPPORTED_VERSION", `Versão não suportada: ${a}.`);
	let p = a === s ? 2 : 1, _ = null, v = e;
	if (p === 2) {
		if (e.byteLength < 38) throw new i("TRUNCATED_INPUT", "Arquivo CLD1 v2 truncado: rodapé SHA-256 de 32 bytes ausente.");
		let t = e.byteLength - 32;
		_ = e.subarray(t), v = e.subarray(0, t);
	}
	let y = (e) => {
		if (!_) return !1;
		let t = n(e), r = 0;
		for (let e = 0; e < 32; e++) r |= t[e] ^ _[e];
		if (r !== 0) throw new i("CHECKSUM_MISMATCH", "Checksum SHA-256 embutido não corresponde ao conteúdo descomprimido.");
		return !0;
	}, b = new C(v);
	b.readSlice(4), b.readByte();
	let x = b.readByte();
	if (x !== c && x !== l && x !== u) throw new i("INVALID_MODE", `Modo de compressão inválido: 0x${x.toString(16).padStart(2, "0")}.`);
	let S = b.readVarint();
	if (S > r.MAX_DECODED_BYTES) throw new i("OUTPUT_LIMIT_EXCEEDED", `Tamanho declarado (${S} bytes) excede o limite máximo permitido (${r.MAX_DECODED_BYTES} bytes).`);
	if (x === c) {
		if (S !== b.remaining) throw new i(S > b.remaining ? "TRUNCATED_INPUT" : "TRAILING_BYTES", "Tamanho declarado em modo bruto não corresponde ao restante do arquivo.");
		let e = b.readSlice(S).slice();
		if (b.remaining !== 0) throw new i("TRAILING_BYTES", "Bytes excedentes inesperados ao final do arquivo.");
		return {
			bytes: e,
			mode: "raw",
			version: p,
			checksumVerified: y(e),
			dictionaryCount: 0,
			dictRefCount: 0,
			seqRefCount: 0,
			literalCount: 0,
			timeMs: performance.now() - t
		};
	}
	let w = x === l ? "json" : "text", T = b.readVarint();
	if (T > r.MAX_DICT_ENTRIES) throw new i("DICT_LIMIT_EXCEEDED", `Quantidade de entradas no dicionário (${T}) excede o limite máximo permitido (${r.MAX_DICT_ENTRIES}).`);
	if (T > b.remaining) throw new i("TRUNCATED_INPUT", "Dicionário truncado: número de entradas excede os bytes disponíveis.");
	let E = Array(T);
	for (let e = 0; e < T; e++) {
		let t = b.readVarint();
		if (t === 0 || t > r.MAX_TOKEN_BYTES) throw new i("INVALID_DICT_ENTRY", `Tamanho de entrada do dicionário fora dos limites permitidos (${t} bytes).`);
		E[e] = b.readSlice(t);
	}
	let D = b.readVarint();
	if (D > r.MAX_TOTAL_TOKENS) throw new i("TOKEN_LIMIT_EXCEEDED", `Quantidade de tokens declarada (${D}) excede o limite máximo permitido (${r.MAX_TOTAL_TOKENS}).`);
	if (D > S) throw new i("INVALID_TOKEN_COUNT", "Quantidade de tokens declarada é inconsistente com o tamanho original esperado.");
	let O = [], k = 0, A = 0, M = 0, N = 0;
	for (; O.length < D;) {
		let e = b.readByte();
		if (e <= d) {
			if (e >= E.length) throw new i("INVALID_DICT_REF", `Referência de dicionário inválida: ${e}.`);
			let t = E[e];
			if (k + t.length > S) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			O.push(t), k += t.length, A++;
		} else if (e <= 191) {
			let t = b.readByte(), n = 128 + ((e & 63) << 8 | t);
			if (n >= E.length) throw new i("INVALID_DICT_REF", `Referência estendida inválida: ${n}.`);
			let r = E[n];
			if (k + r.length > S) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			O.push(r), k += r.length, A++;
		} else if (e <= 223) {
			let t = (e & 31) + 1;
			if (k + t > S) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			let n = b.readSlice(t);
			O.push(n), k += n.length, N++;
		} else if (e === m) {
			let e = b.readVarint();
			if (e === 0 || e > r.MAX_TOKEN_BYTES) throw new i("INVALID_LITERAL_LEN", `Tamanho de literal longo fora dos limites permitidos (${e} bytes).`);
			if (k + e > S) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			let t = b.readSlice(e);
			O.push(t), k += t.length, N++;
		} else if (e === h) {
			let e = b.readVarint(), t = b.readVarint();
			if (e === 0 || e > O.length || e > r.MAX_SEQ_WINDOW) throw new i("INVALID_SEQUENCE_REF", `Distância de referência de sequência inválida: ${e}.`);
			if (t === 0 || t > r.MAX_SEQ_LEN) throw new i("INVALID_SEQUENCE_LEN", `Comprimento de referência de sequência fora dos limites permitidos: ${t}.`);
			if (O.length + t > D) throw new i("TOKEN_LIMIT_EXCEEDED", "Referência de sequência excede a quantidade total de tokens declarada.");
			let n = O.length - e;
			for (let e = 0; e < t; e++) {
				let t = O[n + e];
				if (!t) throw new i("INVALID_SEQUENCE_REF", "Índice fora dos limites na cópia de sequência.");
				if (k + t.length > S) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado durante cópia de sequência.");
				O.push(t), k += t.length;
			}
			M++;
		} else if (e === g) {
			let e = b.readVarint();
			if (e <= f || e >= E.length) throw new i("INVALID_DICT_REF", `Referência grande inválida: ${e}.`);
			let t = E[e];
			if (k + t.length > S) throw new i("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			O.push(t), k += t.length, A++;
		} else throw new i("UNKNOWN_OPCODE", `Opcode desconhecido: 0x${e.toString(16)}.`);
	}
	if (b.remaining !== 0) throw new i("TRAILING_BYTES", "Bytes excedentes inesperados ao final do arquivo.");
	if (k !== S) throw new i("LENGTH_MISMATCH", `Tamanho descomprimido (${k} bytes) diverge do tamanho declarado (${S} bytes).`);
	let P = new Uint8Array(k), F = 0;
	for (let e = 0; e < O.length; e++) {
		let t = O[e];
		P.set(t, F), F += t.length;
	}
	return {
		bytes: P,
		mode: w,
		version: p,
		checksumVerified: y(P),
		dictionaryCount: T,
		dictRefCount: A,
		seqRefCount: M,
		literalCount: N,
		timeMs: performance.now() - t
	};
}
// src/core/gzip.ts
function F() {
	return typeof CompressionStream < "u" && typeof DecompressionStream < "u";
}
async function I(e, t = r.MAX_DECODED_BYTES) {
	let n = e.getReader(), a = [], o = 0;
	try {
		for (;;) {
			let { done: e, value: r } = await n.read();
			if (e) break;
			if (r) {
				if (o + r.byteLength > t) {
					try {
						await n.cancel("Limite máximo de bytes excedido.");
					} catch {}
					throw new i("STREAM_LIMIT_EXCEEDED", `Saída do stream gzip excedeu o limite máximo permitido (${t} bytes).`);
				}
				a.push(r), o += r.byteLength;
			}
		}
	} finally {
		n.releaseLock();
	}
	let s = new Uint8Array(o), c = 0;
	for (let e = 0; e < a.length; e++) s.set(a[e], c), c += a[e].byteLength;
	return s;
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
async function R(e, t = r.MAX_DECODED_BYTES) {
	if (e.byteLength > t) throw new i("STREAM_LIMIT_EXCEEDED", `Entrada gzip excedeu o limite máximo permitido (${t} bytes).`);
	let n = performance.now();
	return {
		bytes: await L(e, new CompressionStream("gzip"), t),
		timeMs: performance.now() - n
	};
}
async function z(e, t = r.MAX_DECODED_BYTES) {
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
// src/core/index.ts
var U = new TextEncoder(), W = new TextDecoder("utf-8", { fatal: !0 });
function G(e, t) {
	return e === 0 || t === 0 ? 0 : e / t;
}
function K(e, t) {
	return e === 0 ? 0 : (e - t) / e * 100;
}
async function q(e, t = {}) {
	let n = function(e) {
		if (typeof e == "string") {
			if (H(e, r.MAX_DECODED_BYTES).exceeded) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes em UTF-8.`);
			return U.encode(e);
		}
		if (e.byteLength > r.MAX_DECODED_BYTES) throw new i("INPUT_LIMIT_EXCEEDED", `A entrada (${e.byteLength} bytes) excede o limite máximo permitido de ${r.MAX_DECODED_BYTES} bytes.`);
		return e;
	}(e), a = N(n), o = P(a.bytes), [s, c] = await Promise.all([B(n), B(o.bytes)]), l = s === c && V(n, o.bytes), u;
	if (!l) throw new i("ROUND_TRIP_MISMATCH", "Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.");
	if (t.compararGzip) {
		if (!F()) u = {
			suportado: !1,
			erro: "Este ambiente não disponibiliza CompressionStream/DecompressionStream."
		};
		else try {
			let e = await R(n), t = await z(e.bytes), r = await B(t.bytes);
			u = r === s && V(n, t.bytes) ? {
				suportado: !0,
				bytes: e.bytes,
				tamanhoComprimido: e.bytes.byteLength,
				taxa: G(n.byteLength, e.bytes.byteLength),
				economiaPercentual: K(n.byteLength, e.bytes.byteLength),
				tempoCompressaoMs: e.timeMs,
				tempoDescompressaoMs: t.timeMs,
				sha256Restaurado: r,
				roundTripOk: !0
			} : {
				suportado: !1,
				erro: "Falha na verificação round-trip bit a bit do gzip."
			};
		} catch (e) {
			u = {
				suportado: !1,
				erro: e instanceof Error ? e.message : "Falha ao executar gzip no ambiente."
			};
		}
	}
	return {
		bytes: a.bytes,
		tamanhoOriginal: n.byteLength,
		tamanhoComprimido: a.bytes.byteLength,
		taxa: G(n.byteLength, a.bytes.byteLength),
		economiaPercentual: K(n.byteLength, a.bytes.byteLength),
		modo: a.stats.mode,
		versao: o.version,
		checksumVerificado: o.checksumVerified,
		sha256: s,
		sha256Restaurado: c,
		roundTripOk: l,
		tempoCompressaoMs: a.stats.timeMs,
		tempoDescompressaoMs: o.timeMs,
		stats: a.stats,
		gzip: u
	};
}
async function J(e) {
	let t = P(e), n = await B(t.bytes), r = null;
	try {
		r = W.decode(t.bytes);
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
async function Y(e) {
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
export { r as CODEC_LIMITS, i as CodecSecurityError, V as bytesEqual, R as compressGzip, q as comprimir, P as decodeLossless, z as decompressGzip, J as descomprimir, N as encodeLossless, j as isCljsonFormat, H as measureUtf8Bytes, I as readAllStreamBytes, B as sha256Hex, F as supportsGzipStream, Y as verificar };
