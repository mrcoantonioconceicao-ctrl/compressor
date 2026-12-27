// src/core/cld1.ts
var e = Object.freeze({
	MAX_DECODED_BYTES: 67108864,
	MAX_DICT_ENTRIES: 65536,
	MAX_TOKEN_BYTES: 1048576,
	MAX_TOTAL_TOKENS: 2e6,
	MAX_SEQ_LEN: 65536,
	MAX_VARINT_BYTES: 5,
	MAX_SEQ_WINDOW: 4096
}), t = class e extends Error {
	constructor(t, n) {
		super(n), this.name = "CodecSecurityError", this.code = t, Object.setPrototypeOf(this, e.prototype);
	}
}, n = new Uint8Array([
	67,
	76,
	68,
	49
]), r = 1, i = 0, a = 1, o = 2, s = 127, c = 16511, l = 32, u = 224, d = 225, f = 226, p = e.MAX_SEQ_WINDOW, m = 12, h = 3, g = new TextEncoder(), _ = new TextDecoder("utf-8", { fatal: !0 }), v = class {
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
	writeVarint(n) {
		if (!Number.isInteger(n) || n < 0 || n > 0xffffffff) throw new t("VARINT_OUT_OF_RANGE", "Valor varint fora do intervalo uint32.");
		let r = n >>> 0;
		for (this.ensure(e.MAX_VARINT_BYTES); r >= 128;) this.buf[this.len++] = r & 127 | 128, r >>>= 7;
		this.buf[this.len++] = r;
	}
	toUint8Array() {
		return this.buf.slice(0, this.len);
	}
}, y = class {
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
		if (this.offset >= this.buf.length) throw new t("TRUNCATED_INPUT", "Fim inesperado do fluxo comprimido.");
		return this.buf[this.offset++];
	}
	readSlice(e) {
		if (!Number.isInteger(e) || e < 0 || e > this.remaining) throw new t("TRUNCATED_INPUT", "Dados truncados no arquivo comprimido.");
		let n = this.buf.subarray(this.offset, this.offset + e);
		return this.offset += e, n;
	}
	readVarint() {
		let n = 0, r = 0;
		for (let i = 0; i < e.MAX_VARINT_BYTES; i++) {
			let a = this.readByte();
			if (i === e.MAX_VARINT_BYTES - 1) {
				if (a & 128) throw new t("VARINT_OVERFLOW", "Varint excede o limite de 5 bytes.");
				if (a & 240) throw new t("VARINT_OVERFLOW", "Varint excede o limite de 32 bits sem sinal.");
			}
			if (!(a & 128) && i > 0 && a === 0) throw new t("VARINT_NON_CANONICAL", "Varint não-canônico detectado (zeros à esquerda).");
			if (n |= (a & 127) << r, !(a & 128)) return n >>> 0;
			r += 7;
		}
		throw new t("VARINT_INVALID", "Valor varint inválido no arquivo comprimido.");
	}
};
function b(e) {
	let t = e >>> 0, n = 1;
	for (; t >= 128;) t >>>= 7, n++;
	return n;
}
function x(e) {
	return e <= s ? 1 : e <= c ? 2 : 1 + b(e);
}
function S(e) {
	return e >= 1 && e <= l ? 1 + e : 1 + b(e) + e;
}
function C(e) {
	return e === 32 || e === 9 || e === 10 || e === 13;
}
function w(e) {
	return e >= 48 && e <= 57 || e === 45;
}
function T(e) {
	return e >= 48 && e <= 57 || e === 45 || e === 43 || e === 46 || e === 101 || e === 69;
}
function E(e) {
	return e >= 48 && e <= 57 || e >= 65 && e <= 90 || e >= 97 && e <= 122 || e === 95 || e >= 192;
}
function D(e) {
	return e.length < 6 ? !1 : e[0] === n[0] && e[1] === n[1] && e[2] === n[2] && e[3] === n[3];
}
function O(e, t) {
	if (g.encode(e).length <= t) return [e];
	let n = [], r = 0, i = 0, a = 0;
	for (; a < e.length;) {
		let o = e.codePointAt(a), s = o > 65535 ? 2 : 1, c = o <= 127 ? 1 : o <= 2047 ? 2 : o <= 65535 ? 3 : 4;
		i + c > t && a > r && (n.push(e.slice(r, a)), r = a, i = 0), i += c, a += s;
	}
	return r < e.length && n.push(e.slice(r)), n;
}
function k(y) {
	if (y.byteLength > e.MAX_DECODED_BYTES) throw new t("INPUT_LIMIT_EXCEEDED", `Entrada excede o limite máximo permitido (${e.MAX_DECODED_BYTES} bytes).`);
	let D = performance.now(), k = null;
	try {
		let e = _.decode(y), t = g.encode(e);
		if (t.length === y.length) {
			let n = !0;
			for (let e = 0; e < y.length; e++) if (y[e] !== t[e]) {
				n = !1;
				break;
			}
			n && (k = e);
		}
	} catch {
		k = null;
	}
	let A = () => {
		let e = new v(6 + y.length);
		e.writeBytes(n), e.writeByte(r), e.writeByte(i), e.writeVarint(y.length), e.writeBytes(y);
		let t = e.toUint8Array();
		return {
			bytes: t,
			stats: {
				mode: "raw",
				originalBytes: y.length,
				compressedBytes: t.length,
				headerBytes: t.length - y.length,
				dictionaryBytes: 0,
				streamBytes: y.length,
				totalTokens: 0,
				dictionaryCount: 0,
				dictRefCount: 0,
				seqRefCount: 0,
				seqTokensCovered: 0,
				literalCount: 0,
				topEntries: [],
				timeMs: performance.now() - D
			}
		};
	};
	if (k === null) return A();
	let j = function(e) {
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
	}(k), M = j === "json" ? function(e) {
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
			} else if (C(i) || i === 44 || i === 123 || i === 125 || i === 91 || i === 93 || i === 58) {
				let i = r;
				for (r++; r < n;) {
					let t = e.charCodeAt(r);
					if (C(t) || t === 44 || t === 123 || t === 125 || t === 91 || t === 93 || t === 58) r++;
					else break;
				}
				let a = e.slice(i, r);
				if (a.length <= 24) t.push(a);
				else for (let e = 0; e < a.length; e += 16) t.push(a.slice(e, e + 16));
			} else if (w(i)) {
				let i = r;
				for (r++; r < n && T(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
			} else if (E(i)) {
				let i = r;
				for (r++; r < n && E(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
			} else t.push(e[r]), r++;
		}
		return t;
	}(k) : function(e) {
		let t = [], n = e.length, r = 0;
		for (; r < n;) {
			let i = e.charCodeAt(r);
			if (C(i)) {
				let i = r;
				for (r++; r < n && C(e.charCodeAt(r));) r++;
				let a = e.slice(i, r);
				for (let e = 0; e < a.length; e += 24) t.push(a.slice(e, e + 24));
				continue;
			}
			if (E(i)) {
				let i = r;
				for (r++; r < n && E(e.charCodeAt(r));) r++;
				t.push(e.slice(i, r));
				continue;
			}
			let a = r;
			for (r++; r < n;) {
				let t = e.charCodeAt(r);
				if (!C(t) && !E(t)) {
					if (r - a >= 8) break;
					r++;
				} else break;
			}
			t.push(e.slice(a, r));
		}
		return t;
	}(k), N = [];
	for (let t = 0; t < M.length; t++) {
		let n = M[t];
		if (n.length !== 0) {
			if (n.length * 3 <= e.MAX_TOKEN_BYTES) N.push(n);
			else {
				let t = O(n, e.MAX_TOKEN_BYTES);
				for (let e = 0; e < t.length; e++) N.push(t[e]);
			}
		}
	}
	if (N.length > e.MAX_TOTAL_TOKENS) return A();
	let P = /* @__PURE__ */ new Map();
	for (let e = 0; e < N.length; e++) {
		let t = N[e], n = P.get(t);
		n ? n.count++ : P.set(t, {
			count: 1,
			bytes: g.encode(t)
		});
	}
	let F = [];
	for (let [t, n] of P) {
		if (n.count < 2 || n.bytes.length === 0 || n.bytes.length > e.MAX_TOKEN_BYTES) continue;
		let r = n.count * S(n.bytes.length), i = b(n.bytes.length) + n.bytes.length + n.count * 1;
		r > i && F.push({
			token: t,
			bytes: n.bytes,
			count: n.count,
			optimisticSavings: r - i
		});
	}
	F.sort((e, t) => t.count === e.count ? t.optimisticSavings - e.optimisticSavings : t.count - e.count);
	let I = [];
	for (let t = 0; t < F.length && I.length < e.MAX_DICT_ENTRIES; t++) {
		let e = F[t], n = x(I.length);
		e.count * S(e.bytes.length) > b(e.bytes.length) + e.bytes.length + e.count * n && I.push(e);
	}
	let L = /* @__PURE__ */ new Map(), R = [];
	for (let e = 0; e < I.length; e++) {
		let t = I[e];
		L.set(t.token, e);
		let n = x(e), r = t.count * S(t.bytes.length), i = b(t.bytes.length) + t.bytes.length + t.count * n;
		R.push({
			id: e,
			token: t.token,
			byteLength: t.bytes.length,
			count: t.count,
			savedBytes: r - i,
			refBytes: n
		});
	}
	R.sort((e, t) => t.savedBytes - e.savedBytes);
	let z = /* @__PURE__ */ new Map(), B = 0, V = new Int32Array(N.length), H = new Uint32Array(N.length);
	for (let e = 0; e < N.length; e++) {
		let t = N[e], n = z.get(t);
		n === void 0 && (n = B++, z.set(t, n)), V[e] = n;
		let r = L.get(t);
		if (r !== void 0) H[e] = x(r);
		else {
			let n = P.get(t);
			H[e] = S(n.bytes.length);
		}
	}
	let U = new v(Math.max(256, y.length));
	U.writeBytes(n), U.writeByte(r), U.writeByte(j === "json" ? a : o), U.writeVarint(y.length);
	let W = U.length;
	U.writeVarint(I.length);
	for (let e = 0; e < I.length; e++) {
		let t = I[e].bytes;
		U.writeVarint(t.length), U.writeBytes(t);
	}
	let G = U.length - W, ee = U.length;
	U.writeVarint(N.length);
	let K = 0, q = 0, J = 0, Y = 0, X = /* @__PURE__ */ new Map(), Z = (e) => {
		if (e + 2 >= N.length) return;
		let t = `${V[e]}:${V[e + 1]}:${V[e + 2]}`, n = X.get(t);
		n ? (n.push(e), n.length > m && n.shift()) : (n = [e], X.set(t, n));
	}, Q = 0;
	for (; Q < N.length;) {
		let t = 0, n = 0, r = 0;
		if (Q + h <= N.length) {
			let i = `${V[Q]}:${V[Q + 1]}:${V[Q + 2]}`, a = X.get(i);
			if (a) for (let i = a.length - 1; i >= 0; i--) {
				let o = a[i], s = Q - o;
				if (s <= 0 || s > p) continue;
				let c = 0, l = 0, u = Math.min(N.length - Q, e.MAX_SEQ_LEN);
				for (; c < u && V[o + c] === V[Q + c];) l += H[Q + c], c++;
				if (c >= h) {
					let e = 1 + b(s) + b(c), i = l - e;
					i > r && (r = i, t = c, n = s);
				}
			}
		}
		if (r > 0 && t >= h) {
			U.writeByte(d), U.writeVarint(n), U.writeVarint(t), q++, J += t;
			let e = Math.min(Q + t, Q + 64);
			for (let t = Q; t < e; t++) Z(t);
			Q += t;
			continue;
		}
		let i = N[Q], a = L.get(i);
		if (a !== void 0) {
			if (a <= s) U.writeByte(a);
			else if (a <= c) {
				let e = a - 128;
				U.writeByte(128 | e >> 8 & 63), U.writeByte(e & 255);
			} else U.writeByte(f), U.writeVarint(a);
			K++;
		} else {
			let e = P.get(i).bytes;
			e.length >= 1 && e.length <= l ? U.writeByte(192 | e.length - 1) : (U.writeByte(u), U.writeVarint(e.length)), U.writeBytes(e), Y++;
		}
		Z(Q), Q++;
	}
	let $ = U.toUint8Array(), te = $.length - ee;
	return {
		bytes: $,
		stats: {
			mode: j,
			originalBytes: y.length,
			compressedBytes: $.length,
			headerBytes: W,
			dictionaryBytes: G,
			streamBytes: te,
			totalTokens: N.length,
			dictionaryCount: I.length,
			dictRefCount: K,
			seqRefCount: q,
			seqTokensCovered: J,
			literalCount: Y,
			topEntries: R.slice(0, 40),
			timeMs: performance.now() - D
		}
	};
}
function A(n) {
	let l = performance.now();
	if (!D(n)) throw new t("INVALID_MAGIC", "Formato inválido: cabeçalho CLD1 não encontrado.");
	let p = new y(n);
	p.readSlice(4);
	let m = p.readByte();
	if (m !== r) throw new t("UNSUPPORTED_VERSION", `Versão não suportada: ${m}.`);
	let h = p.readByte();
	if (h !== i && h !== a && h !== o) throw new t("INVALID_MODE", `Modo de compressão inválido: 0x${h.toString(16).padStart(2, "0")}.`);
	let g = p.readVarint();
	if (g > e.MAX_DECODED_BYTES) throw new t("OUTPUT_LIMIT_EXCEEDED", `Tamanho declarado (${g} bytes) excede o limite máximo permitido (${e.MAX_DECODED_BYTES} bytes).`);
	if (h === i) {
		if (g !== p.remaining) throw new t(g > p.remaining ? "TRUNCATED_INPUT" : "TRAILING_BYTES", "Tamanho declarado em modo bruto não corresponde ao restante do arquivo.");
		let e = p.readSlice(g).slice();
		if (p.remaining !== 0) throw new t("TRAILING_BYTES", "Bytes excedentes inesperados ao final do arquivo.");
		return {
			bytes: e,
			mode: "raw",
			dictionaryCount: 0,
			dictRefCount: 0,
			seqRefCount: 0,
			literalCount: 0,
			timeMs: performance.now() - l
		};
	}
	let _ = h === a ? "json" : "text", v = p.readVarint();
	if (v > e.MAX_DICT_ENTRIES) throw new t("DICT_LIMIT_EXCEEDED", `Quantidade de entradas no dicionário (${v}) excede o limite máximo permitido (${e.MAX_DICT_ENTRIES}).`);
	if (v > p.remaining) throw new t("TRUNCATED_INPUT", "Dicionário truncado: número de entradas excede os bytes disponíveis.");
	let b = Array(v);
	for (let n = 0; n < v; n++) {
		let r = p.readVarint();
		if (r === 0 || r > e.MAX_TOKEN_BYTES) throw new t("INVALID_DICT_ENTRY", `Tamanho de entrada do dicionário fora dos limites permitidos (${r} bytes).`);
		b[n] = p.readSlice(r);
	}
	let x = p.readVarint();
	if (x > e.MAX_TOTAL_TOKENS) throw new t("TOKEN_LIMIT_EXCEEDED", `Quantidade de tokens declarada (${x}) excede o limite máximo permitido (${e.MAX_TOTAL_TOKENS}).`);
	if (x > g) throw new t("INVALID_TOKEN_COUNT", "Quantidade de tokens declarada é inconsistente com o tamanho original esperado.");
	let S = [], C = 0, w = 0, T = 0, E = 0;
	for (; S.length < x;) {
		let n = p.readByte();
		if (n <= s) {
			if (n >= b.length) throw new t("INVALID_DICT_REF", `Referência de dicionário inválida: ${n}.`);
			let e = b[n];
			if (C + e.length > g) throw new t("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			S.push(e), C += e.length, w++;
		} else if (n <= 191) {
			let e = p.readByte(), r = 128 + ((n & 63) << 8 | e);
			if (r >= b.length) throw new t("INVALID_DICT_REF", `Referência estendida inválida: ${r}.`);
			let i = b[r];
			if (C + i.length > g) throw new t("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			S.push(i), C += i.length, w++;
		} else if (n <= 223) {
			let e = (n & 31) + 1;
			if (C + e > g) throw new t("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			let r = p.readSlice(e);
			S.push(r), C += r.length, E++;
		} else if (n === u) {
			let n = p.readVarint();
			if (n === 0 || n > e.MAX_TOKEN_BYTES) throw new t("INVALID_LITERAL_LEN", `Tamanho de literal longo fora dos limites permitidos (${n} bytes).`);
			if (C + n > g) throw new t("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			let r = p.readSlice(n);
			S.push(r), C += r.length, E++;
		} else if (n === d) {
			let n = p.readVarint(), r = p.readVarint();
			if (n === 0 || n > S.length || n > e.MAX_SEQ_WINDOW) throw new t("INVALID_SEQUENCE_REF", `Distância de referência de sequência inválida: ${n}.`);
			if (r === 0 || r > e.MAX_SEQ_LEN) throw new t("INVALID_SEQUENCE_LEN", `Comprimento de referência de sequência fora dos limites permitidos: ${r}.`);
			if (S.length + r > x) throw new t("TOKEN_LIMIT_EXCEEDED", "Referência de sequência excede a quantidade total de tokens declarada.");
			let i = S.length - n;
			for (let e = 0; e < r; e++) {
				let n = S[i + e];
				if (!n) throw new t("INVALID_SEQUENCE_REF", "Índice fora dos limites na cópia de sequência.");
				if (C + n.length > g) throw new t("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado durante cópia de sequência.");
				S.push(n), C += n.length;
			}
			T++;
		} else if (n === f) {
			let e = p.readVarint();
			if (e <= c || e >= b.length) throw new t("INVALID_DICT_REF", `Referência grande inválida: ${e}.`);
			let n = b[e];
			if (C + n.length > g) throw new t("OUTPUT_LIMIT_EXCEEDED", "Saída descomprimida excede o tamanho declarado.");
			S.push(n), C += n.length, w++;
		} else throw new t("UNKNOWN_OPCODE", `Opcode desconhecido: 0x${n.toString(16)}.`);
	}
	if (p.remaining !== 0) throw new t("TRAILING_BYTES", "Bytes excedentes inesperados ao final do arquivo.");
	if (C !== g) throw new t("LENGTH_MISMATCH", `Tamanho descomprimido (${C} bytes) diverge do tamanho declarado (${g} bytes).`);
	let O = new Uint8Array(C), k = 0;
	for (let e = 0; e < S.length; e++) {
		let t = S[e];
		O.set(t, k), k += t.length;
	}
	return {
		bytes: O,
		mode: _,
		dictionaryCount: v,
		dictRefCount: w,
		seqRefCount: T,
		literalCount: E,
		timeMs: performance.now() - l
	};
}
// src/core/gzip.ts
function j() {
	return typeof CompressionStream < "u" && typeof DecompressionStream < "u";
}
async function M(n, r = e.MAX_DECODED_BYTES) {
	let i = n.getReader(), a = [], o = 0;
	try {
		for (;;) {
			let { done: e, value: n } = await i.read();
			if (e) break;
			if (n) {
				if (o + n.byteLength > r) {
					try {
						await i.cancel("Limite máximo de bytes excedido.");
					} catch {}
					throw new t("STREAM_LIMIT_EXCEEDED", `Saída do stream gzip excedeu o limite máximo permitido (${r} bytes).`);
				}
				a.push(n), o += n.byteLength;
			}
		}
	} finally {
		i.releaseLock();
	}
	let s = new Uint8Array(o), c = 0;
	for (let e = 0; e < a.length; e++) s.set(a[e], c), c += a[e].byteLength;
	return s;
}
async function N(e, t, n) {
	let r = new Uint8Array(e.byteLength);
	r.set(e);
	let i = t.writable.getWriter(), a = null, o = !1, s = i.write(r).then(() => i.close()).catch((e) => {
		a = e, o = !0;
	}).finally(() => {
		i.releaseLock();
	}), c;
	try {
		c = await M(t.readable, n);
	} catch (e) {
		try {
			await i.abort(e);
		} catch {}
		throw await s, e;
	}
	if (await s, o) throw a;
	return c;
}
async function P(n, r = e.MAX_DECODED_BYTES) {
	if (n.byteLength > r) throw new t("STREAM_LIMIT_EXCEEDED", `Entrada gzip excedeu o limite máximo permitido (${r} bytes).`);
	let i = performance.now();
	return {
		bytes: await N(n, new CompressionStream("gzip"), r),
		timeMs: performance.now() - i
	};
}
async function F(n, r = e.MAX_DECODED_BYTES) {
	if (n.byteLength > r) throw new t("STREAM_LIMIT_EXCEEDED", `Entrada gzip excedeu o limite máximo permitido (${r} bytes).`);
	let i = performance.now();
	return {
		bytes: await N(n, new DecompressionStream("gzip"), r),
		timeMs: performance.now() - i
	};
}
// src/core/hash.ts
async function I(e) {
	if (typeof globalThis.crypto?.subtle?.digest != "function") throw new t("CRYPTO_UNAVAILABLE", "Web Crypto API (crypto.subtle.digest) não está disponível neste ambiente.");
	let n = new Uint8Array(e.byteLength);
	n.set(e);
	let r = await globalThis.crypto.subtle.digest("SHA-256", n.buffer), i = new Uint8Array(r), a = "";
	for (let e = 0; e < i.length; e++) a += i[e].toString(16).padStart(2, "0");
	return a;
}
function L(e, t) {
	if (e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
	return !0;
}
function R(e, t) {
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
var z = new TextEncoder(), B = new TextDecoder("utf-8", { fatal: !0 });
function V(e, t) {
	return e === 0 || t === 0 ? 0 : e / t;
}
function H(e, t) {
	return e === 0 ? 0 : (e - t) / e * 100;
}
async function U(n, r = {}) {
	let i = function(n) {
		if (typeof n == "string") {
			if (R(n, e.MAX_DECODED_BYTES).exceeded) throw new t("INPUT_LIMIT_EXCEEDED", `A entrada excede o limite máximo permitido de ${e.MAX_DECODED_BYTES} bytes em UTF-8.`);
			return z.encode(n);
		}
		if (n.byteLength > e.MAX_DECODED_BYTES) throw new t("INPUT_LIMIT_EXCEEDED", `A entrada (${n.byteLength} bytes) excede o limite máximo permitido de ${e.MAX_DECODED_BYTES} bytes.`);
		return n;
	}(n), a = k(i), o = A(a.bytes), [s, c] = await Promise.all([I(i), I(o.bytes)]), l = s === c && L(i, o.bytes), u;
	if (!l) throw new t("ROUND_TRIP_MISMATCH", "Falha na verificação round-trip bit a bit após compressão: os bytes restaurados divergiram da entrada original.");
	if (r.compararGzip) {
		if (!j()) u = {
			suportado: !1,
			erro: "Este ambiente não disponibiliza CompressionStream/DecompressionStream."
		};
		else try {
			let e = await P(i), t = await F(e.bytes), n = await I(t.bytes);
			u = n === s && L(i, t.bytes) ? {
				suportado: !0,
				bytes: e.bytes,
				tamanhoComprimido: e.bytes.byteLength,
				taxa: V(i.byteLength, e.bytes.byteLength),
				economiaPercentual: H(i.byteLength, e.bytes.byteLength),
				tempoCompressaoMs: e.timeMs,
				tempoDescompressaoMs: t.timeMs,
				sha256Restaurado: n,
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
		tamanhoOriginal: i.byteLength,
		tamanhoComprimido: a.bytes.byteLength,
		taxa: V(i.byteLength, a.bytes.byteLength),
		economiaPercentual: H(i.byteLength, a.bytes.byteLength),
		modo: a.stats.mode,
		sha256: s,
		sha256Restaurado: c,
		roundTripOk: l,
		tempoCompressaoMs: a.stats.timeMs,
		tempoDescompressaoMs: o.timeMs,
		stats: a.stats,
		gzip: u
	};
}
async function W(e) {
	let t = A(e), n = await I(t.bytes), r = null;
	try {
		r = B.decode(t.bytes);
	} catch {
		r = null;
	}
	return {
		bytes: t.bytes,
		texto: r,
		tamanhoComprimido: e.byteLength,
		tamanhoOriginal: t.bytes.byteLength,
		modo: t.mode,
		sha256: n,
		tempoDescompressaoMs: t.timeMs,
		dicionarioEntradas: t.dictionaryCount,
		refDicionario: t.dictRefCount,
		refSequencia: t.seqRefCount,
		literais: t.literalCount
	};
}
async function G(e) {
	let n = performance.now();
	if (!D(e)) return {
		valido: !1,
		estruturaValida: !1,
		formato: "desconhecido",
		tamanhoComprimido: e.byteLength,
		tempoVerificacaoMs: performance.now() - n,
		codigoErro: "INVALID_MAGIC",
		erro: "Formato inválido: cabeçalho CLD1 não encontrado."
	};
	try {
		let t = A(e), r = await I(t.bytes);
		return {
			valido: !0,
			estruturaValida: !0,
			formato: "CLD1",
			modo: t.mode,
			tamanhoComprimido: e.byteLength,
			tamanhoOriginal: t.bytes.byteLength,
			sha256: r,
			tempoVerificacaoMs: performance.now() - n
		};
	} catch (r) {
		return {
			valido: !1,
			estruturaValida: !1,
			formato: "CLD1",
			tamanhoComprimido: e.byteLength,
			tempoVerificacaoMs: performance.now() - n,
			codigoErro: r instanceof t ? r.code : "DECODE_ERROR",
			erro: r instanceof Error ? r.message : "Falha desconhecida ao verificar arquivo CLD1."
		};
	}
}
export { e as CODEC_LIMITS, t as CodecSecurityError, L as bytesEqual, P as compressGzip, U as comprimir, A as decodeLossless, F as decompressGzip, W as descomprimir, k as encodeLossless, D as isCljsonFormat, R as measureUtf8Bytes, M as readAllStreamBytes, I as sha256Hex, j as supportsGzipStream, G as verificar };
