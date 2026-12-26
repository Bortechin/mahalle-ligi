import { THREE, TAU, karis, sinirla, yumusak, gurultu, dalga, boya, torna, silindir, duzYon, tuvalDoku, ORTAM, TAKIM } from './stil.js';

const PI = Math.PI, YON = [1, -1], V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), us = (c, p) => Math.sign(c) * Math.abs(c) ** p, M4 = () => new THREE.Matrix4();
const KEMIK = [], UST = {}, YER = {}, kemik = (ad, ust, x, y, z) => { KEMIK.push(ad); UST[ad] = ust; YER[ad] = V(x, y, z); };
const OMUZ = [0, 0.885, 0.158], KOL1 = 0.155, KOL2 = 0.145, KALCA = 0.565, BUT = 0.205, BALDIR = 0.245, BILEK = 0.115, ONTABAN = 0.095, TOPUK = -0.085;
kemik('kalca', null, 0, KALCA, 0); kemik('govde', 'kalca', 0, 0.62, 0); kemik('bas', 'govde', 0, 0.985, 0); kemik('anten', 'bas', 0, 1.475, 0);
YON.forEach((s, i) => {
  kemik('ust' + i, 'govde', 0, OMUZ[1], s * OMUZ[2]); kemik('alt' + i, 'ust' + i, 0, OMUZ[1] - KOL1, s * OMUZ[2]); kemik('el' + i, 'alt' + i, 0, OMUZ[1] - KOL1 - KOL2, s * OMUZ[2]); kemik('parmak' + i, 'el' + i, 0, OMUZ[1] - KOL1 - KOL2 - 0.078, s * (OMUZ[2] + 0.010));
  kemik('but' + i, 'kalca', 0, KALCA, s * 0.105); kemik('baldir' + i, 'but' + i, 0, KALCA - BUT, s * 0.105); kemik('ayak' + i, 'baldir' + i, 0, BILEK, s * 0.105); kemik('burun' + i, 'ayak' + i, ONTABAN, 0.03, s * 0.105);
});
const SIRA = Object.fromEntries(KEMIK.map((a, i) => [a, i])), TERS = KEMIK.map((a) => M4().makeTranslation(-YER[a].x, -YER[a].y, -YER[a].z));

const GIYSI = {
  senin: { forma: '#7443c2', koyu: '#4a2784', serit: '#ffcf7a', govde: '#efe1f2', govdeK: '#c6b2d2', kulak: '#d79a4a', kulakK: '#8f5f2e', eklem: '#83618f', diz: '#dcc6e2', anten: '#c58d45', ampul: '#ffe6a8' },
  claude: { forma: '#d6582b', koyu: '#a03a19', serit: '#f8e6d2', govde: '#f0dcc6', govdeK: '#d3b596', kulak: '#c08a46', kulakK: '#8f5f2e', eklem: '#8f623c', diz: '#d8b997', anten: '#bd8743', ampul: '#ffe2ae' },
  chatgpt: { forma: '#386348', koyu: '#22432f', serit: '#f3ead9', govde: '#efe3d8', govdeK: '#cdbcb0', kulak: '#d6c9c0', kulakK: '#9d8f8a', eklem: '#8c6a4c', diz: '#dccabc', anten: '#b98f5c', ampul: '#fff0dc' },
  gemini: { forma: '#2b59cf', koyu: '#1b3a92', serit: '#f3e8dc', govde: '#d9d6e2', govdeK: '#aeabc0', kulak: '#c3bfd0', kulakK: '#86829a', eklem: '#85685a', diz: '#c9c4d4', anten: '#c18a45', ampul: '#ffe0a0' },
  grok: { forma: '#352b37', koyu: '#1c151f', serit: '#efdccb', govde: '#846b6b', govdeK: '#5d4b4e', kulak: '#7d6769', kulakK: '#4f4145', eklem: '#574642', diz: '#8c7371', anten: '#8d7f80', ampul: '#f3e6dc' },
};
const MAHALLE = [
  { forma: '#cf9a35', koyu: '#8f6520', serit: '#f2e2c4', sort: '#5a6b86', yama: '#7f4a35' }, { forma: '#a94f42', koyu: '#74302a', serit: '#efdcc0', sort: '#6d6a4a', yama: '#d2a14a' },
  { forma: '#5f8f8b', koyu: '#3c625f', serit: '#efe2c8', sort: '#7d5a44', yama: '#c96f47' }, { forma: '#7d6799', koyu: '#54436c', serit: '#eadcc8', sort: '#4d5a52', yama: '#8fae6a' },
].map((m) => ({ govde: '#e7d3bb', govdeK: '#c0a486', kulak: '#a96f49', kulakK: '#754627', eklem: '#7c5638', diz: '#cdb091', anten: '#a87648', ampul: '#ffdf9c', ...m }));
const BOT = '#603726', BOTK = '#43251a', TABAN = '#935a3a', BAG = '#efd9bd', MUREKKEP = '#1d0d16';

class Yigin {
  constructor() { Object.assign(this, { p: [], n: [], d: [], c: [], t: [], k: [], si: [], sw: [], i: [] }); }
  ekle(geo, kem, renk, { tur = 0, parlak = 0, kalem = 1, golge = null, M = null, agirlik = null } = {}) {
    const g = geo.clone(); for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    if (M) g.applyMatrix4(M); if (g.index) g.setAttribute('aDuz', g.attributes.normal); else duzYon(g); const P = g.attributes.position, N = g.attributes.normal, D = g.attributes.aDuz, n = g.index ? g.index.count : P.count, al = (j) => (g.index ? g.index.getX(j) : j), ters = M && M.determinant() < 0, H = new Map(), C = new Map(), islev = typeof renk === 'function';
    const kose = (v, h) => {
      const a = v + h; let q = H.get(a); if (q !== undefined) return q; q = this.p.length / 3; H.set(a, q); if (!C.has(h)) C.set(h, new THREE.Color(h));
      const r = C.get(h), x = P.getX(v), y = P.getY(v), z = P.getZ(v), o = golge ? golge(x, y, z, N.getX(v), N.getY(v), N.getZ(v)) : 1, w = agirlik ? agirlik(x, y, z) : [[kem, 1]];
      this.p.push(x, y, z); this.n.push(N.getX(v), N.getY(v), N.getZ(v)); this.d.push(D.getX(v), D.getY(v), D.getZ(v)); this.c.push(r.r * o, r.g * o, r.b * o); this.t.push(...(h === MUREKKEP ? [7, 0] : [tur, parlak])); this.k.push(kalem);
      for (let j = 0; j < 4; j++) { this.si.push(w[j] ? SIRA[w[j][0]] : 0); this.sw.push(w[j] ? w[j][1] : 0); } return q;
    };
    for (let j = 0; j < n; j += 3) {
      const a = al(j), b = al(j + (ters ? 2 : 1)), c = al(j + (ters ? 1 : 2)); let h = renk;
      if (islev) h = renk((P.getX(a) + P.getX(b) + P.getX(c)) / 3, (P.getY(a) + P.getY(b) + P.getY(c)) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3, (N.getY(a) + N.getY(b) + N.getY(c)) / 3);
      if (h) this.i.push(kose(a, h), kose(b, h), kose(c, h));
    }
    return this;
  }
  bitir() {
    const g = new THREE.BufferGeometry(), f = (ad, d, k) => g.setAttribute(ad, new THREE.BufferAttribute(new Float32Array(d), k));
    f('position', this.p, 3); f('normal', this.n, 3); f('aDuz', this.d, 3); f('color', this.c, 3); f('aTur', this.t, 2); f('aKalem', this.k, 1); f('skinWeight', this.sw, 4);
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.si), 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1)); g.boundingSphere = new THREE.Sphere(V(0, 0.8, 0), 2.4); return g;
  }
}

function duzelt(P, I) {
  let h = 0; for (let j = 0; j < I.length; j += 3) { const a = I[j] * 3, b = I[j + 1] * 3, c = I[j + 2] * 3; h += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); }
  if (h < 0) for (let j = 0; j < I.length; j += 3) [I[j + 1], I[j + 2]] = [I[j + 2], I[j + 1]];
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function yuzey(U, nv, f, alt = true, ust = true) {
  const n = U.length, P = [], I = [], uc = (j) => { let x = 0, y = 0, z = 0; for (let i = 0; i < n; i++) { x += P[(j * n + i) * 3]; y += P[(j * n + i) * 3 + 1]; z += P[(j * n + i) * 3 + 2]; } return [x / n, y / n, z / n]; };
  for (let j = 0; j <= nv; j++) for (const u of U) P.push(...f(u, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n), c = a + n, d = b + n; I.push(a, c, b, b, c, d); }
  if (alt) { const k = P.length / 3; P.push(...uc(0)); for (let i = 0; i < n; i++) I.push(k, i, (i + 1) % n); }
  if (ust) { const k = P.length / 3; P.push(...uc(nv)); for (let i = 0; i < n; i++) I.push(k, nv * n + ((i + 1) % n), nv * n + i); }
  return duzelt(P, I);
}
const cember = (n, ek = []) => [...new Set([...Array.from({ length: n }, (_, i) => i / n), ...ek.map((x) => ((x % 1) + 1) % 1)])].sort((a, b) => a - b);
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function halka(H, v) { const n = H.length - 1, k = sinirla(v) * n, i = Math.min(n - 1, Math.floor(k)), t = k - i, al = (j, m) => H[sinirla(j, 0, n)][m] ?? (m === 5 ? 2 : 0); return [0, 1, 2, 3, 4, 5].map((m) => cr(al(i - 1, m), al(i, m), al(i + 1, m), al(i + 2, m), t)); }
function halkaY(H, y) { let a = 0, b = 1; const art = H.at(-1)[0] > H[0][0]; for (let i = 0; i < 26; i++) { const o = (a + b) / 2; if (halka(H, o)[0] < y === art) a = o; else b = o; } return halka(H, a); }
const halkaNokta = (h, a, k = 0) => [h[3] + (h[1] + k) * us(Math.cos(a), 2 / h[5]), h[0], h[4] + (h[2] + k) * us(Math.sin(a), 2 / h[5])];
const tulum = (H, { n = 32, m = 4, boz = null, ek = [], alt = true, ust = true } = {}) => yuzey(cember(n, ek), (H.length - 1) * m, (u, v) => { const h = halka(H, v), a = u * TAU, k = boz ? boz(a, h[0], v) : 0; const p = halkaNokta(h, a, k); if (boz?.dik) p[1] += boz.dik(a, h[0], v); return p; }, alt, ust);
const boru = (nokta, r, { n = 6, kapali = false, adim = 0 } = {}) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nokta.map((p) => V(...p)), kapali), adim || nokta.length * 3, r, n, kapali);
const kure = (x, y, z, rx, ry = rx, rz = rx, n = 16) => new THREE.SphereGeometry(1, n, Math.round(n * 0.7)).applyMatrix4(M4().makeScale(rx, ry, rz)).translate(x, y, z);
function kapsul(a, b, r, n = 10) { const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(); return new THREE.CapsuleGeometry(r, L, 4, n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }
function bant(nokta, gen, kal, { kapali = false, k = 10, kay = 0 } = {}) {
  const n = nokta.length, T = nokta.map((_, i) => { const a = nokta[kapali ? (i + n - 1) % n : Math.max(0, i - 1)][0], b = nokta[kapali ? (i + 1) % n : Math.min(n - 1, i + 1)][0]; return V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); }), P = [], I = [];
  nokta.forEach(([c, nn, g = 1], i) => { const N = V(...nn).normalize(); N.addScaledVector(T[i], -N.dot(T[i])).normalize(); const Y = N.clone().cross(T[i]); for (let j = 0; j < k; j++) { const a = (j / k) * TAU + PI / k, x = kay + us(Math.cos(a), 0.55) * gen * 0.5 * g, y = us(Math.sin(a), 0.55) * kal * 0.5; P.push(c[0] + Y.x * x + N.x * y, c[1] + Y.y * x + N.y * y, c[2] + Y.z * x + N.z * y); } });
  for (let i = 0; i < (kapali ? n : n - 1); i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + ((j + 1) % k), c = ((i + 1) % n) * k + j, d = ((i + 1) % n) * k + ((j + 1) % k); I.push(a, b, c, b, d, c); }
  if (!kapali) for (let j = 1; j < k - 1; j++) { I.push(0, j + 1, j); const q = (n - 1) * k; I.push(q, q + j, q + j + 1); }
  return duzelt(P, I);
}

const KASK = { y: 1.2185, a: 0.250, b: 0.2315, w: 0.262 }, CAM = { y: 1.203, g: 0.227, b: 0.1405, p: 2.5 };
const kaskP = (dy, q) => karis(2.55, 2.10, yumusak(-0.6, 0.5, dy / (q || 1))), kaskF = (x, y, z) => { const d = y - KASK.y, p = kaskP(d, Math.hypot(x, d, z)); return Math.abs(x / KASK.a) ** p + Math.abs(d / KASK.b) ** p + Math.abs(z / KASK.w) ** p; };
const kaskYon = (x, y, z) => { const q = Math.hypot(x, y, z), p = kaskP(y, q), r = (Math.abs(x / KASK.a) ** p + Math.abs(y / KASK.b) ** p + Math.abs(z / KASK.w) ** p) ** (-1 / p); return [x * r, KASK.y + y * r, z * r]; };
const kaskDik = (x, y, z) => { const e = 1e-4; return V(kaskF(x + e, y, z) - kaskF(x - e, y, z), kaskF(x, y + e, z) - kaskF(x, y - e, z), kaskF(x, y, z + e) - kaskF(x, y, z - e)).normalize(); };
function kaskOn(z, y, k = 0) { let a = 0, b = 0.3; for (let i = 0; i < 30; i++) { const o = (a + b) / 2; if (kaskF(o, y, z) < 1) a = o; else b = o; } const n = kaskDik(a, y, z); return [[a + n.x * k, y + n.y * k, z + n.z * k], [n.x, n.y, n.z]]; }
const camKenar = (a, r) => [CAM.g * us(Math.cos(a), 2 / CAM.p) * r, CAM.y + CAM.b * us(Math.sin(a), 2 / CAM.p) * r], camOlcu = (z, y) => (Math.abs(z / CAM.g) ** CAM.p + Math.abs((y - CAM.y) / CAM.b) ** CAM.p) ** (1 / CAM.p);

const GOMLEK = [[0.580, 0.128, 0.180], [0.590, 0.150, 0.206], [0.606, 0.160, 0.217], [0.630, 0.156, 0.210], [0.670, 0.145, 0.192], [0.730, 0.136, 0.172], [0.790, 0.131, 0.160], [0.845, 0.126, 0.158], [0.885, 0.118, 0.168], [0.913, 0.104, 0.159], [0.938, 0.083, 0.122], [0.958, 0.062, 0.073]];
const BELLIK = [[0.462, 0.04, 0.05], [0.478, 0.080, 0.105], [0.505, 0.122, 0.168], [0.545, 0.144, 0.198], [0.585, 0.146, 0.200], [0.625, 0.134, 0.186]];
const vYaka = (f) => 0.082 * Math.max(0, 1 - Math.abs(f) / 1.02) ** 1.22;
const PACA = (s) => [[0.592, 0.084, 0.082, 0, s * 0.092], [0.550, 0.112, 0.106, 0, s * 0.098], [0.500, 0.122, 0.114, 0, s * 0.106], [0.445, 0.126, 0.116, 0, s * 0.112], [0.402, 0.129, 0.119, 0, s * 0.117], [0.386, 0.128, 0.118, 0, s * 0.118], [0.382, 0.117, 0.108, 0, s * 0.118]];
const KONC = (s) => [[0.044, 0.118, 0.078, 0.022, s * 0.105, 2.2], [0.078, 0.118, 0.079, 0.021, s * 0.105, 2.2], [0.112, 0.112, 0.077, 0.014, s * 0.105, 2.2], [0.145, 0.099, 0.075, 0.002, s * 0.105, 2.1], [0.185, 0.086, 0.076, -0.009, s * 0.105], [0.232, 0.085, 0.082, -0.013, s * 0.105], [0.243, 0.079, 0.076, -0.013, s * 0.105]];

function govdeKur(takim, no) {
  const R = takim === 'mahalle' ? MAHALLE[no % 4] : GIYSI[takim], y = new Yigin(), eski = takim === 'mahalle', EM = { tur: 1, parlak: 0.46 }, PR = { tur: 2, parlak: 0.95 }, KU = { tur: 0 }, sort = R.sort || R.forma, sortK = R.sort ? '#' + new THREE.Color(R.sort).multiplyScalar(0.42).getHexString() : R.koyu, INCE = { kalem: 0 }, tel = (H, h, kem, ek = {}, k = 0.0015, r = 0.0030, n = 40, b = () => 0) => y.ekle(boru(Array.from({ length: n }, (_, j) => { const a = (j / n) * TAU, q = halkaY(H, h); return halkaNokta(q, a, k + b(a, h)); }), r, { n: 4, adim: n, kapali: true }), kem, MUREKKEP, { ...INCE, ...ek });
  const gw = (x, h) => { const k = 0.7 * (1 - yumusak(0.585, 0.72, h)); return [['govde', 1 - k], ['kalca', k]]; };
  const kv = (a, h) => { const e = 1 - yumusak(0.60, 0.72, h), g = Math.abs(Math.sin(a)); return 0.0055 * Math.sin(a * 9 + 0.6 * Math.sin(a * 3) + 1.2) * e + 0.0050 * Math.sin(h * 62 + a * 2.6 + 1) * g ** 3 * yumusak(0.64, 0.74, h) * (1 - yumusak(0.84, 0.90, h)) + 0.004 * Math.sin(a * 5 + h * 34) * (1 - e) * (1 - yumusak(0.80, 0.90, h)); };
  const sacak = (H, h, adet, kem, renk, ag, k0) => { for (let i = 0; i < adet; i++) { const g = gurultu(i, k0 + no), a = ((i + 0.3 * g) / adet) * TAU, L = 0.012 + 0.024 * gurultu(i, k0 + 5) ** 1.5, p = halkaNokta(halkaY(H, h), a, -0.001); y.ekle(new THREE.ConeGeometry(0.0062 + 0.004 * g, L, 4).rotateX(PI).rotateZ((g - 0.5) * 0.7).translate(p[0], p[1] - L * 0.42, p[2]), kem, renk, { ...KU, agirlik: ag, kalem: 0.45 }); } };
  const yama = (H, a0, h0, b, renk, kem, ag, eg = 0.2) => { const nk = (u, v, k) => { const a = a0 + ((u * Math.cos(eg) - v * Math.sin(eg)) * b) / 0.14, h = h0 + (u * Math.sin(eg) + v * Math.cos(eg)) * b, q = halkaY(H, h); return [halkaNokta(q, a, k), [Math.cos(a), 0, Math.sin(a)]]; }; y.ekle(bant(Array.from({ length: 6 }, (_, i) => nk(0, i / 5 - 0.5, 0.0045)), b, 0.006), kem, renk, { ...KU, agirlik: ag, kalem: 0.5 }); for (let i = 0; i < 12; i++) { const e = i / 3, k = Math.floor(e), u = e - k + 0.17 - 0.5, [x, z] = [[u, -0.5], [0.5, u], [-u, 0.5], [-0.5, -u]][k], q = (o) => nk(x * o, z * o, 0.0080)[0]; y.ekle(boru([q(0.80), q(1.0), q(1.18)], 0.0019, { n: 4, adim: 3 }), kem, MUREKKEP, { ...KU, agirlik: ag, kalem: 0 }); } };
  y.ekle(tulum(GOMLEK, { n: 72, m: 3, boz: kv }), 'govde', (x, h, z, ny) => (ny < -0.75 ? R.koyu : h > 0.946 - vYaka(Math.atan2(z, x)) ? R.govdeK : R.forma), { ...KU, agirlik: gw, golge: (x, h) => 1 - 0.32 * yumusak(0.86, 0.95, h) - 0.16 * (1 - yumusak(0.58, 0.61, h)) });
  if (eski) { sacak(GOMLEK, 0.590, 30, 'govde', R.forma, gw, 11); yama(GOMLEK, 0.46, 0.715, 0.066, R.yama, 'govde', gw, 0.18); if (no % 2) yama(GOMLEK, PI + 0.55, 0.665, 0.058, R.serit, 'govde', gw, -0.25); }
  const yaka = Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * TAU, f = Math.min(a, TAU - a), h = halkaY(GOMLEK, 0.948 - vYaka(f)); return [halkaNokta(h, a, 0.003), [Math.cos(a), 0.75, Math.sin(a)], 1 + 1.4 * vYaka(f)]; });
  y.ekle(bant(yaka, 0.033, 0.012, { kapali: true }), 'govde', R.serit, { ...KU, kalem: 0.85 }); for (const e of YON) y.ekle(bant(yaka, e > 0 ? 0.0046 : 0.0066, 0.0150, { kapali: true, k: 4, kay: e * (e > 0 ? 0.0176 : 0.0184) }), 'govde', MUREKKEP, INCE); tel(GOMLEK, 0.589, 'govde', { agirlik: gw }, 0.0015, 0.0034, 56, kv);
  for (const s of YON) { const l = Array.from({ length: 9 }, (_, i) => { const h = halkaY(GOMLEK, karis(0.594, 0.80, i / 8)); return [halkaNokta(h, s * 1.62, 0.0035 + kv(s * 1.62, h[0])), [0, 0.05, s]]; }); y.ekle(bant(l, 0.030, 0.007), 'govde', R.serit, { ...KU, agirlik: gw, kalem: 0.6 }); }
  const kiv = (a0, h0, a1, h1, g, e = 0.12) => { const l = Array.from({ length: 9 }, (_, i) => { const u = i / 8, a = karis(a0, a1, u) + e * Math.sin(u * PI), h = halkaY(GOMLEK, karis(h0, h1, u)); return [halkaNokta(h, a, 0.0012 + kv(a, h[0])), [Math.cos(a), 0, Math.sin(a)], Math.sin((0.12 + 0.88 * u) * PI) ** 0.8 + 0.06]; }); y.ekle(bant(l, g, 0.0022, { k: 6 }), 'govde', R.koyu, { ...KU, agirlik: gw, kalem: 0 }); };
  for (const [a0, h0, a1, h1, g, e] of [[-0.62, 0.652, 0.46, 0.634, 0.021, 0], [1.10, 0.862, 0.62, 0.765, 0.018, 0.10], [1.22, 0.830, 0.98, 0.735, 0.012, 0.08], [-1.10, 0.858, -0.64, 0.770, 0.018, -0.10], [-1.24, 0.822, -0.94, 0.742, 0.010, -0.08], [0.62, 0.618, 1.05, 0.672, 0.011, -0.08], [-0.42, 0.616, -0.98, 0.660, 0.012, 0.10], [0.22, 0.622, -0.18, 0.640, 0.008, 0], [2.10, 0.860, 2.52, 0.765, 0.013, -0.08], [-2.10, 0.856, -2.56, 0.775, 0.012, 0.08], [2.75, 0.618, 2.25, 0.668, 0.012, 0.10], [-2.60, 0.616, -2.16, 0.662, 0.011, -0.08]]) kiv(a0, h0, a1, h1, g, e);
  y.ekle(torna([[0, 0.925], [0.047, 0.925], [0.047, 0.957], [0.053, 0.960], [0.053, 0.976], [0.045, 0.979], [0.045, 1.02], [0, 1.02]], 20), 'govde', (x, h) => (h > 0.957 && h < 0.978 ? R.kulak : R.eklem), PR);

  y.ekle(tulum(BELLIK, { n: 36, m: 3 }), 'kalca', sort, { ...KU, golge: (x, h) => 1 - 0.52 * yumusak(0.540, 0.590, h) }); y.ekle(boru(Array.from({ length: 7 }, (_, i) => { const h = karis(0.586, 0.486, i / 6), q = halkaY(BELLIK, h); return halkaNokta(q, 0.03 * Math.sin(i * 0.5), 0.0012); }), 0.0026, { n: 4, adim: 12 }), 'kalca', MUREKKEP, INCE);
  YON.forEach((s, i) => {
    const P = PACA(s), pw = (x, h) => { const k = yumusak(0.60, 0.475, h); return [['but' + i, k], ['kalca', 1 - k]]; }, ka = (a, h) => { const e = yumusak(0.55, 0.40, h); return e * (0.0055 * Math.sin(a * 5 + s * 1.3) + 0.0035 * Math.sin(a * 8 + h * 25)); };
    if (eski) { sacak(P, 0.394, 22, 'but' + i, sort, pw, 23 + i * 7); if ((no + i) % 2) yama(P, s * 0.30, 0.470, 0.062, R.yama, 'but' + i, pw, s * 0.15); }
    y.ekle(tulum(P, { n: 36, m: 2, boz: ka }), 'but' + i, (x, h, z, ny) => (ny < -0.6 ? sortK : sort), { ...KU, agirlik: pw, golge: (x, h) => 1 - 0.45 * yumusak(0.528, 0.588, h) }); tel(P, 0.3845, 'but' + i, { agirlik: pw }, 0.0008, 0.0032, 36, ka);
    for (const [a0, h0, a1, h1, g] of [[-0.42, 0.572, -0.02, 0.482, 0.017], [0.50, 0.574, 0.36, 0.500, 0.012], [-0.95, 0.500, -0.40, 0.440, 0.013]]) y.ekle(bant(Array.from({ length: 7 }, (_, j) => { const u = j / 6, a = s * karis(a0, a1, u), h = halkaY(P, karis(h0, h1, u)); return [halkaNokta(h, a, 0.0010 + ka(a, h[0])), [Math.cos(a), 0, Math.sin(a)], Math.sin((0.92 - 0.86 * u) * PI) ** 0.8 + 0.05]; }), g, 0.0022, { k: 6 }), 'but' + i, sortK, { ...KU, agirlik: pw, kalem: 0 });
    const l = Array.from({ length: 10 }, (_, j) => { const h = halkaY(P, karis(0.585, 0.389, j / 9)); return [halkaNokta(h, s * 0.98, 0.0035 + ka(s * 0.98, h[0])), [0.56, 0, s * 0.83]]; }); y.ekle(bant(l, 0.033, 0.007), 'but' + i, R.serit, { ...KU, agirlik: pw, kalem: 0.6 });
    if (takim === 'grok') y.ekle(bant(Array.from({ length: 40 }, (_, j) => { const a = (j / 40) * TAU; return [halkaNokta(halkaY(P, 0.401), a, 0.0030 + ka(a, 0.401)), [Math.cos(a), 0, Math.sin(a)]]; }), 0.028, 0.007, { kapali: true }), 'but' + i, R.serit, { ...KU, agirlik: pw, kalem: 0.6 }); else
    y.ekle(boru(Array.from({ length: 25 }, (_, j) => halkaNokta(halkaY(P, 0.410), (j / 24) * TAU, 0.0005 + ka((j / 24) * TAU, 0.41))), 0.0016, { n: 4, adim: 60 }), 'but' + i, sortK, { ...KU, agirlik: pw, kalem: 0 });

    y.ekle(silindir(0.050, 0.050, 0.15, 18).translate(0, 0.45, s * 0.105), 'but' + i, R.govdeK, EM);
    y.ekle(kure(0, 0.36, s * 0.105, 0.060, 0.058, 0.060), 'baldir' + i, R.diz, { ...EM, parlak: 0.6 });
    y.ekle(silindir(0.033, 0.033, 0.142, 18, 0.006).rotateX(PI / 2).translate(-0.004, 0.36, s * 0.105), 'baldir' + i, R.eklem, PR);
    y.ekle(tulum([[0.180, 0.055, 0.055, 0, s * 0.105], [0.225, 0.069, 0.067, 0, s * 0.105], [0.265, 0.071, 0.069, 0, s * 0.105], [0.300, 0.066, 0.064, 0, s * 0.105], [0.322, 0.056, 0.055, 0, s * 0.105], [0.328, 0.045, 0.045, 0, s * 0.105]], { n: 24, m: 3 }), 'baldir' + i, R.govde, { ...EM, golge: (x, h) => 1 - 0.28 * (1 - yumusak(0.235, 0.275, h)) });
    y.ekle(silindir(0.050, 0.050, 0.022, 18, 0.005).translate(0, 0.323, s * 0.105), 'baldir' + i, R.eklem, PR);

    const K = KONC(s), bw = (x) => { const k = yumusak(0.075, 0.115, x); return [['ayak' + i, 1 - k], ['burun' + i, k]]; }, kalk = (x) => 0.020 * yumusak(0.12, 0.21, x) ** 1.5;
    const taban = (a, o) => { const c = us(Math.cos(a), 0.80), n = us(Math.sin(a), 0.80), x = 0.050 + 0.150 * o * c; return [x, s * 0.105 + s * 0.006 * yumusak(0.02, 0.12, x) + (0.071 + 0.021 * yumusak(-0.02, 0.12, x)) * o * n]; };
    y.ekle(yuzey(cember(44), 5, (u, v) => { const h = [0, 0.006, 0.026, 0.044, 0.052, 0.054][Math.round(v * 5)], o = [0.955, 0.985, 1, 1, 0.985, 0.95][Math.round(v * 5)], [x, z] = taban(u * TAU, o); return [x, h + kalk(x), z]; }), 'ayak' + i, TABAN, { tur: 4, parlak: 0.12, agirlik: bw });
    y.ekle(tulum(K, { n: 28, m: 3 }), 'ayak' + i, (x, h, z, ny) => (h > 0.243 && ny > 0.6 ? MUREKKEP : x < -0.035 && h < 0.128 ? BOTK : BOT), { tur: 3, parlak: 0.35, agirlik: bw });
    y.ekle(yuzey(cember(28), 7, (u, v) => { const a = u * TAU, f = v * PI * 0.5, r = Math.cos(f), x = 0.098 + 0.098 * r * us(Math.cos(a), 0.90); return [x + 0.010, 0.044 + 0.082 * Math.sin(f) ** 0.84 + kalk(x) * 0.7, s * 0.110 + 0.091 * r * us(Math.sin(a), 0.90)]; }), 'burun' + i, '#6e4230', { tur: 3, parlak: 0.50, agirlik: bw }); y.ekle(boru(Array.from({ length: 13 }, (_, j) => { const f = (j / 12) * PI; return [0.086 + 0.012 * Math.sin(f), 0.050 + 0.0815 * Math.sin(f) ** 0.84, s * 0.110 + 0.0925 * Math.cos(f)]; }), 0.0030, { n: 4, adim: 26 }), 'ayak' + i, MUREKKEP, { ...INCE, agirlik: bw }); y.ekle(boru(Array.from({ length: 13 }, (_, j) => { const f = (j / 12) * PI; return [0.074 + 0.012 * Math.sin(f), 0.050 + 0.0800 * Math.sin(f) ** 0.84, s * 0.110 + 0.0910 * Math.cos(f)]; }), 0.0050, { n: 5, adim: 26 }), 'ayak' + i, '#87553a', { tur: 3, parlak: 0.3, agirlik: bw, kalem: 0 });
    y.ekle(bant(Array.from({ length: 30 }, (_, j) => { const a = (j / 30) * TAU; return [halkaNokta(halkaY(K, 0.236), a, 0.003), [Math.cos(a), 0, Math.sin(a)]]; }), 0.028, 0.020, { kapali: true }), 'ayak' + i, BOTK, { tur: 3, parlak: 0.3 });
    y.ekle(tulum([[0.155, 0.012, 0.030, 0.066, s * 0.105], [0.21, 0.014, 0.040, 0.068, s * 0.105], [0.258, 0.013, 0.043, 0.073, s * 0.105], [0.276, 0.010, 0.032, 0.076, s * 0.105], [0.281, 0.004, 0.015, 0.077, s * 0.105]], { n: 18, m: 3 }), 'ayak' + i, '#5b3323', { tur: 3, parlak: 0.25 });
    const on = (h, z) => { const q = halkaY(K, h), o = z / q[2]; return [q[3] + (q[1] + 0.006) * Math.sqrt(1 - o * o), h, s * 0.105 + z]; };
    for (let j = 0; j < 4; j++) { const h = 0.134 + j * 0.024; for (const e of YON) { y.ekle(boru([on(h, -0.044 * e), on(h + 0.008, 0), on(h + 0.019, 0.044 * e)], 0.0062, { n: 5, adim: 6 }), 'ayak' + i, BAG, { tur: 0, kalem: 0.5 }); y.ekle(kure(...on(h, 0.047 * e), 0.0078, 0.0078, 0.0078, 8), 'ayak' + i, '#c49a5a', { ...PR, kalem: 0.5 }); } }
    const f = on(0.232, 0); for (const e of YON) { y.ekle(boru([f, [f[0] + 0.020, f[1] + 0.022, f[2] + e * 0.030], [f[0] + 0.022, f[1] + 0.010, f[2] + e * 0.058], [f[0] + 0.012, f[1] - 0.008, f[2] + e * 0.040], f], 0.0058, { n: 5, adim: 14 }), 'ayak' + i, BAG, { tur: 0, kalem: 0.5 }); y.ekle(boru([f, [f[0] + 0.020, f[1] - 0.018, f[2] + e * 0.018], [f[0] + 0.022, f[1] - 0.046, f[2] + e * 0.030]], 0.0052, { n: 5, adim: 6 }), 'ayak' + i, BAG, { tur: 0, kalem: 0.5 }); }
    y.ekle(kure(f[0] + 0.006, f[1], f[2], 0.011, 0.009, 0.011, 8), 'ayak' + i, BAG, { tur: 0, kalem: 0.5 });

    const ox = 0, oy = OMUZ[1], oz = s * OMUZ[2], kd = (h, r, q = r) => [oy + h, r, q, ox, oz];
    y.ekle(tulum([kd(0.030, 0.014), kd(0.025, 0.031), kd(0.006, 0.049), kd(-0.030, 0.062), kd(-0.080, 0.074), kd(-0.112, 0.080), kd(-0.116, 0.074)], { n: 28, m: 3, boz: (a, h) => 0.0035 * Math.sin(a * 3 + h * 70) * yumusak(oy + 0.02, oy - 0.05, h) }), 'ust' + i, (x, h, z, ny) => (ny < -0.7 ? R.koyu : R.forma), KU);
    y.ekle(tulum([kd(-0.088, 0.076), kd(-0.090, 0.0835), kd(-0.104, 0.0855), kd(-0.120, 0.0855), kd(-0.124, 0.078), kd(-0.118, 0.05)], { n: 28, m: 2 }), 'ust' + i, (x, h, z, ny) => (ny < -0.6 || h > oy - 0.1165 && Math.hypot(x, z - oz) < 0.07 ? R.koyu : R.serit), KU); for (const [h, r] of [[-0.0885, 0.0845], [-0.1215, 0.0850]]) y.ekle(boru(Array.from({ length: 28 }, (_, j) => { const a = (j / 28) * TAU; return [ox + r * Math.cos(a), oy + h, oz + r * Math.sin(a)]; }), 0.0027, { n: 4, adim: 28, kapali: true }), 'ust' + i, MUREKKEP, INCE);
    if (takim === 'claude' && no === 0 && s < 0) y.ekle(tulum([kd(-0.026, 0.060), kd(-0.028, 0.0675), kd(-0.050, 0.0730), kd(-0.074, 0.0775), kd(-0.076, 0.070)], { n: 28, m: 2 }), 'ust' + i, '#ffcf1a', KU);
    y.ekle(silindir(0.043, 0.043, 0.13, 16).translate(ox, oy - 0.085, oz), 'ust' + i, R.govdeK, EM);
    y.ekle(kure(ox, oy - KOL1, oz, 0.050, 0.050, 0.050, 18), 'ust' + i, R.eklem, PR);
    y.ekle(tulum([kd(-KOL1 - 0.014, 0.042), kd(-KOL1 - 0.020, 0.053), kd(-KOL1 - 0.050, 0.0625), kd(-KOL1 - 0.090, 0.064), kd(-KOL1 - 0.122, 0.058), kd(-KOL1 - 0.130, 0.046)], { n: 24, m: 3 }), 'alt' + i, R.govde, EM);
    y.ekle(silindir(0.046, 0.044, 0.024, 18, 0.005).translate(ox, oy - KOL1 - KOL2 + 0.002, oz), 'alt' + i, R.eklem, PR);
    const by = oy - KOL1 - KOL2; y.ekle(kure(ox - 0.004, by - 0.052, oz + s * 0.006, 0.064, 0.060, 0.056, 20), 'el' + i, R.govde, EM);
    for (const e of [-1, 0, 1]) y.ekle(kapsul([ox + e * 0.0425 + 0.002, by - 0.084, oz + s * 0.008], [ox + e * 0.041 + 0.002, by - 0.134, oz + s * 0.006], 0.0268, 12), 'parmak' + i, R.govde, { ...EM, kalem: 0.8, golge: (x) => { const u = Math.max(e > -1 ? (ox + e * 0.0418 + 0.002 - x) / 0.0268 : 0, e < 1 ? (x - ox - e * 0.0418 - 0.002) / 0.0268 : 0); return 1 - 0.72 * yumusak(0.50, 0.86, u); } });
    y.ekle(kapsul([ox + 0.052, by - 0.034, oz + s * 0.002], [ox + 0.058, by - 0.080, oz - s * 0.036], 0.0250, 12), 'el' + i, R.govde, { ...EM, kalem: 0.9 });

    y.ekle(torna([[0, 0], [0.090, 0], [0.095, 0.006], [0.095, 0.024], [0.088, 0.030], [0, 0.030]], 32).rotateX(s * PI / 2).translate(-0.004, 1.205, s * 0.236), 'bas', R.kulakK, PR);
    y.ekle(torna([[0, 0], [0.104, 0], [0.110, 0.007], [0.110, 0.026], [0.103, 0.034], [0, 0.034]], 32).rotateX(s * PI / 2).translate(-0.004, 1.205, s * 0.262), 'bas', R.kulak, PR);
    y.ekle(torna([[0, 0], [0.090, 0], [0.090, 0.014], [0.082, 0.030], [0.064, 0.042], [0.036, 0.049], [0, 0.051]], 32).rotateX(s * PI / 2).translate(-0.004, 1.205, s * 0.292), 'bas', R.kulak, PR);
  });

  const kask = new THREE.SphereGeometry(1, 60, 40), kp = kask.attributes.position; for (let i = 0; i < kp.count; i++) { let [x, h, z] = kaskYon(kp.getX(i), kp.getY(i), kp.getZ(i)); if (x > 0) x -= 0.045 * yumusak(1.060, 0.985, camOlcu(z, h)); kp.setXYZ(i, x, h, z); } kask.deleteAttribute('uv'); kask.computeVertexNormals();
  y.ekle(kask, 'bas', (x, h, z) => (x > 0 && camOlcu(z, h) < 1.035 ? MUREKKEP : R.govde), { ...EM, parlak: 0.62, golge: (x, h) => 1 - 0.14 * (1 - yumusak(1.0, 1.10, h)) });
  const cev = (o, k, n = 96, f = (i) => (i / n) * TAU) => Array.from({ length: n }, (_, i) => { const [z, h] = camKenar(f(i), 1), a = Math.sign(z) * Math.abs(z / CAM.g) ** (CAM.p - 1) / CAM.g, b = Math.sign(h - CAM.y) * Math.abs((h - CAM.y) / CAM.b) ** (CAM.p - 1) / CAM.b, u = Math.hypot(a, b) || 1; return kaskOn(z + (a / u) * o, h + (b / u) * o, k); });
  y.ekle(bant(cev(0.0125, 0.0008), 0.021, 0.0150, { kapali: true }), 'bas', R.govde, { ...EM, parlak: 0.25, kalem: 0 }); y.ekle(bant(cev(0.0008, -0.0040), 0.0088, 0.0190, { kapali: true, k: 8 }), 'bas', MUREKKEP, { kalem: 0 });
  y.ekle(boru(cev(0.0275, 0.0008, 31, (i) => karis(0.07, 0.93, i / 30) * PI).map((p) => p[0]), 0.0036, { n: 5, adim: 80 }), 'bas', MUREKKEP, { kalem: 0 });
  const arka = (z, h, k = 0) => { const [p, n] = kaskOn(z, h, k); return [[-p[0], p[1], p[2]], [-n[0], n[1], n[2]]]; };
  y.ekle(boru(Array.from({ length: 23 }, (_, i) => { const z = karis(-0.232, 0.232, i / 22); return arka(z, 1.285 - 0.02 * (z / 0.24) ** 2, 0.0004)[0]; }), 0.0030, { n: 5, adim: 60 }), 'bas', MUREKKEP, { kalem: 0 });
  y.ekle(boru(Array.from({ length: 9 }, (_, i) => arka(0, karis(1.287, 1.425, i / 8), 0.0004)[0]), 0.0026, { n: 5, adim: 24 }), 'bas', MUREKKEP, { kalem: 0 });
  if (takim !== 'grok') { const sr = (g, k, r, e) => y.ekle(bant(Array.from({ length: 18 }, (_, i) => { const f = karis(0.115, 1.0, (i / 17) ** 0.8) * 2.12, p = kaskYon(-Math.sin(f), Math.cos(f), 0), q = kaskDik(p[0], p[1], 0); return [[p[0] + q.x * k, p[1] + q.y * k, 0], [q.x, q.y, 0], i % 17 ? 1 : 0.8]; }), g, 0.0052), 'bas', r, { ...EM, parlak: 0.4, kalem: e }); sr(0.104, 0.0006, R.serit, 0.55); sr(0.080, 0.0022, R.forma, 0); }
  y.ekle(bant(Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * TAU; return arka(0.088 * us(Math.cos(a), 0.55), 1.165 + 0.058 * us(Math.sin(a), 0.55), 0.005); }), 0.015, 0.012, { kapali: true }), 'bas', R.govdeK, { ...EM, kalem: 0.8 });
  for (const j of [-1, 0, 1]) y.ekle(bant(Array.from({ length: 7 }, (_, i) => { const u = i / 6; return [...arka(karis(-0.056, 0.056, u), 1.165 + j * 0.026, 0.0052), i % 6 ? 1 : 0.55]; }), 0.012, 0.004), 'bas', MUREKKEP, { kalem: 0 });
  for (const [z, h] of [[-0.10, 1.31], [0.10, 1.31], [-0.17, 1.26], [0.17, 1.26], [-0.13, 1.09], [0.13, 1.09]]) y.ekle(kure(...arka(z, h, 0.001)[0], 0.0075, 0.0075, 0.0075, 8), 'bas', R.govdeK, { ...PR, kalem: 0.45 });
  for (const [z, h] of [[-0.19, 1.345], [0.19, 1.345], [0.05, 1.045], [-0.12, 1.06], [-0.21, 1.10], [0.21, 1.10]]) y.ekle(kure(...kaskOn(z, h, 0.001)[0], 0.0075, 0.0075, 0.0075, 8), 'bas', R.govdeK, { ...PR, kalem: 0.45 });
  y.ekle(torna([[0, 1.430], [0.078, 1.430], [0.080, 1.446], [0.074, 1.460], [0.052, 1.464], [0.050, 1.482], [0.043, 1.491], [0.018, 1.493], [0, 1.493]], 28), 'bas', R.anten, PR);
  y.ekle(torna([[0, 1.485], [0.0135, 1.485], [0.0125, 1.560], [0.021, 1.562], [0.021, 1.574], [0, 1.576]], 14), 'anten', R.anten, PR); y.ekle(kure(0, 1.613, 0, 0.052, 0.052, 0.052, 22), 'anten', R.ampul, { tur: 5, parlak: 0.9 });

  if (takim === 'chatgpt') {
    const kq = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(0.030, -0.137, 0.310).normalize()), kal = (g) => g.scale(1.32, 1.42, 1.32).applyQuaternion(kq).translate(0.082, 1.494, -0.062), A = { kalem: 0.8 };
    y.ekle(kal(new THREE.CylinderGeometry(0.0145, 0.0145, 0.165, 6).toNonIndexed()), 'bas', '#f0a020', { tur: 6, parlak: 0.3, ...A }); y.ekle(kal(new THREE.ConeGeometry(0.0145, 0.034, 6).toNonIndexed().translate(0, 0.0995, 0)), 'bas', (x) => '#f1cfa4', { ...A }); y.ekle(kal(new THREE.ConeGeometry(0.0056, 0.013, 6).toNonIndexed().translate(0, 0.1105, 0)), 'bas', MUREKKEP, { kalem: 0.3 });
    y.ekle(kal(new THREE.CylinderGeometry(0.0155, 0.0155, 0.024, 12).toNonIndexed().translate(0, -0.0935, 0)), 'bas', '#c9b8a4', { ...PR, ...A }); y.ekle(kal(new THREE.CylinderGeometry(0.0145, 0.0135, 0.024, 12).toNonIndexed().translate(0, -0.1165, 0)), 'bas', '#e2606e', A);
  }
  if (takim === 'gemini') { const l = Array.from({ length: 9 }, (_, i) => { const u = (i / 8 - 0.5) * 1.75, a = 0.10 + u, h = 0.352 + u * 0.024; return [[0.0655 * Math.cos(a), h, 0.105 + 0.0665 * Math.sin(a)], [Math.cos(a), 0, Math.sin(a)], i % 8 ? 1 : 0.72]; }); y.ekle(bant(l, 0.040, 0.009), 'baldir0', (x, h, z) => (Math.abs(Math.atan2(z - 0.105, x) - 0.10) < 0.24 ? '#f3c79a' : '#e39a5e'), { tur: 0, kalem: 0.8 }); }
  if (takim === 'grok') sapka(y);
  return y.bitir();
}

function sapka(y) {
  const B = '#cfb1a0', K = '#a98f84', KU = { tur: 0 }, alt = (a) => 0.15 + 0.225 * Math.max(0, Math.cos(a)) ** 1.6 - 0.13 * Math.max(0, -Math.cos(a)), kub = (a, f, k = 0) => { const n = V(Math.cos(f) * Math.cos(a) / 0.268, Math.sin(f) / 0.272, Math.cos(f) * Math.sin(a) / 0.280).normalize(); return [[0.268 * Math.cos(f) ** 0.92 * Math.cos(a) + n.x * k, 1.250 + 0.272 * Math.sin(f) + n.y * k, 0.280 * Math.cos(f) ** 0.92 * Math.sin(a) + n.z * k], [n.x, n.y, n.z]]; };
  y.ekle(yuzey(cember(60), 14, (u, v) => { const a = u * TAU; return kub(a, karis(alt(a), PI / 2, v), 0.002 * Math.abs(Math.cos(a * 3)) ** 0.3)[0]; }), 'bas', B, { ...KU, golge: (x, h) => 1 - 0.12 * (1 - yumusak(1.30, 1.38, h)) });
  y.ekle(bant(Array.from({ length: 52 }, (_, i) => { const a = (i / 52) * TAU; return kub(a, alt(a) + 0.045, 0.002); }), 0.026, 0.010, { kapali: true }), 'bas', B, { ...KU, kalem: 0.8 }); y.ekle(boru(Array.from({ length: 52 }, (_, i) => { const a = (i / 52) * TAU; return kub(a, alt(a) - 0.008, 0.004)[0]; }), 0.0036, { n: 4, adim: 80, kapali: true }), 'bas', MUREKKEP, { kalem: 0 });
  for (let j = 0; j < 3; j++) { const a = (j / 3) * PI + PI / 6; for (const e of [0, PI]) y.ekle(boru(Array.from({ length: 9 }, (_, i) => kub(a + e, karis(alt(a + e) + 0.12, PI / 2 - 0.12, i / 8), 0.0022)[0]), 0.0022, { n: 4, adim: 20 }), 'bas', '#6d5750', { kalem: 0 }); }
  const g0 = 0.46, tf = alt(0) + 0.10, kem = (u) => 0.46 * Math.sin(u * PI) ** 0.50, P = [], I = [], nu = 24, nv = 8; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu; P.push(...kub(karis(-g0, g0, u), tf + (j / nv) * kem(u), 0.0035)[0]); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
  const d = new THREE.BufferGeometry(); d.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); d.setIndex(I); d.computeVertexNormals(); y.ekle(d, 'bas', '#37232a', { tur: 0, kalem: 0 });
  const kenar = Array.from({ length: 27 }, (_, i) => { const u = i / 26; return kub(karis(-g0, g0, u), tf + kem(u), 0.004); }); y.ekle(bant(kenar, 0.016, 0.008), 'bas', K, { ...KU, kalem: 0.8 });
  for (let i = 0; i < 17; i++) { const u = (i + 0.5) / 17, u2 = u + 0.026, q = (x) => kub(karis(-g0, g0, x) * 1.17, tf + kem(x) + 0.075, 0.0028)[0]; y.ekle(boru([q(u), q((u + u2) / 2), q(u2)], 0.0019, { n: 4, adim: 3 }), 'bas', '#6d5750', { kalem: 0 }); }
  const ser = Array.from({ length: 15 }, (_, i) => { const a = karis(-0.54, 0.54, i / 14); return kub(a, alt(a) + 0.135, 0.008); }); y.ekle(bant(ser, 0.036, 0.009), 'bas', '#bda698', { ...KU, kalem: 0.8 });
  for (const i of [3.2, 4.9, 6.6, 8.3]) { const a = karis(0.54, -0.54, i / 14), [p] = kub(a, alt(a) + 0.135, 0.0125); y.ekle(kure(...p, 0.0058, 0.0058, 0.0058, 8), 'bas', MUREKKEP, { kalem: 0 }); }
  const sp = (u, v) => { const a = PI + karis(-0.98, 0.98, u), [p] = kub(a, alt(a) + 0.03), c = Math.sin(u * PI) ** 0.62 * 0.185 * v; return [p[0] - c * 0.98, p[1] - 0.12 * c - 1.3 * c * c - 0.10 * (p[2] * p[2]) * v, p[2] * (1 - 0.10 * v)]; };
  const S = [], J = [], n = 24, m = 8, w = n + 1, T = w * (m + 1); for (const e of [0, 1]) for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const q = sp(i / n, j / m); S.push(q[0], q[1] + (e ? -0.007 : 0.006), q[2]); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * w + i; J.push(a, a + 1, a + w, a + 1, a + w + 1, a + w, T + a, T + a + w, T + a + 1, T + a + 1, T + a + w, T + a + w + 1); }
  for (let i = 0; i < n; i++) for (const [j, y0] of [[m, 1], [0, 0]]) { const a = j * w + i; if (y0) J.push(a, a + 1, T + a, a + 1, T + a + 1, T + a); else J.push(a, T + a, a + 1, a + 1, T + a, T + a + 1); } y.ekle(duzelt(S, J), 'bas', '#b39c90', KU);
}

const TENE = `float Tr = vTur.x; vec3 e = vNes;
if (Tr < .5) { float b = g3(e * vec3(7., 4., 7.)), c = g3(e * vec3(30., 9., 30.)); k *= .93 + .10 * b; k *= 1. - .10 * smoothstep(.62, .74, g3(e * vec3(11., 15., 11.) + 4.)); k *= .985 + .03 * g3(e * 260.); }
else if (Tr < 1.5) { k *= .95 + .09 * g3(e * 9.); float a = g3(e * 34. + 2.), b = g3(e * 15. + 7.); float l = smoothstep(.79, .83, a) * smoothstep(.45, .6, b); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .14, .055), l * .75); float l2 = smoothstep(.70, .79, g3(e * 21. + 11.)) * .28; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.94, .74, .56), l2); }
else if (Tr < 2.5) { k *= .86 + .22 * g3(e * vec3(8., 24., 24.)); k *= 1. - .22 * smoothstep(.70, .80, g3(e * 40.)); }
else if (Tr < 3.5) { float a = g3(e * 17.), b = g3(e * 48. + 3.); k *= .84 + .24 * a; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.40, .15, .05), .42 * smoothstep(.66, .80, b * .5 + a * .5)); }
else if (Tr < 4.5) { k *= .88 + .18 * g3(e * 30.); k *= 1. - .40 * step(.60, fract(e.x * 34.)) * step(e.y, .020); }`;
let ANA = null; const CIZGI = new Map();
function anaMalzeme() {
  if (ANA) return ANA; const m = boya({ koseRenk: true, kenar: 0.60, parlak: 1 }), eski = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    eski(s); s.vertexShader = s.vertexShader.replace('varying vec3 vNes, vDunN, vDunP;', 'attribute vec2 aTur; varying vec2 vTur; varying vec3 vNes; centroid varying vec3 vDunN, vDunP;').replace('vNes = position;', 'vNes = position; vTur = aTur;');
    s.fragmentShader = s.fragmentShader.replace('varying vec3 vNes, vDunN, vDunP;', 'varying vec2 vTur; varying vec3 vNes; centroid varying vec3 vDunN, vDunP;').replace('diffuseColor.rgb *= k; }', TENE + ' diffuseColor.rgb *= k; }').replace('outgoingLight += uParlak * p', 'if (vTur.x > .5 && vTur.x < 1.5) p = smoothstep(.950, .975, dot(Y, normalize(uKenarYon + vec3(.10, .32, .10)))); outgoingLight += uParlak * vTur.y * p')
      .replace('float pz = (1.', 'if (vTur.x > 4.5 && vTur.x < 5.5) { float n = max(dot(N, B), 0.); outgoingLight = mix(vec3(1.35, .56, .16), diffuseColor.rgb * 1.02, smoothstep(.22, .80, n)) * (1. + .08 * sin(uZaman * 3.1)) + vec3(.45) * smoothstep(.90, .97, dot(N, normalize(B + vec3(-.35, .55, .15)))); } { vec3 yk = normalize(uKenarYon * .62 + vec3(0., .55, -.10)); float ke = pow(1. - max(dot(N, B), 0.), 1.55) * smoothstep(-.30, .60, dot(N, yk)); float fw = min(.30, fwidth(ke) * .8), kz = smoothstep(.44 - fw, .53 + fw, ke) * (1. - .55 * smoothstep(.10, .34, fw)); outgoingLight = mix(outgoingLight, uKenarRenk * vec3(1.14, 1.04, .82) * (.55 + 1.05 * diffuseColor.rgb), kz * .82 * (1. - .45 * uAksam)); } if (vTur.x > .5 && vTur.x < 1.5) outgoingLight += diffuseColor.rgb * vec3(.235, .150, .195) * (1. - smoothstep(-.20, .40, dot(N, uKenarYon))) * (1. - .55 * uAksam); if (vTur.x > 6.5) outgoingLight = diffuseColor.rgb * .9; float pz = (1.');
  };
  m.customProgramCacheKey = () => 'mahalle-cocuk'; return (ANA = m);
}
function cizgi(kalin = 3.0, renk = '#26121c') {
  const a = kalin + renk; if (CIZGI.has(a)) return CIZGI.get(a);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uK: { value: kalin }, uR: { value: new THREE.Color(renk) }, uEkran: ORTAM.uEkran, uCizgi: ORTAM.uCizgi, uPus: ORTAM.uPus, uPusBas: ORTAM.uPusBas, uPusRenk: ORTAM.uPusRenk },
    vertexShader: `#include <common>
      #include <skinning_pars_vertex>
      attribute vec3 aDuz; attribute float aKalem; uniform float uK, uCizgi; uniform vec2 uEkran; varying float vU;
      void main() { vec3 transformed = position, objectNormal = aDuz;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      vec4 d = modelViewMatrix * vec4(transformed, 1.); vU = -d.z; vec3 g = normalize(normalMatrix * objectNormal); vec4 k = projectionMatrix * d; vec2 e = normalize((projectionMatrix * vec4(g, 0.)).xy * uEkran + 1e-6) / uEkran;
      float i = uK * uCizgi * max(mix(1., .38, smoothstep(9., 46., vU)), min(2.7, 7.6 / vU)) * aKalem; k.xy += e * i * 2. * k.w; k.z += .00004 * k.w; gl_Position = k; }`,
    fragmentShader: 'uniform vec3 uR, uPusRenk; uniform float uPus, uPusBas; varying float vU; void main() { float p = 1. - exp(-uPus * max(0., vU - uPusBas)); gl_FragColor = vec4(mix(uR, uPusRenk, clamp(p, 0., .92)), 1.); }' });
  CIZGI.set(a, m); return m;
}

const GOZ_TIP = { yay: 0, yuvarlak: 1, yildiz: 2, kizgin: 3, nokta: 4 };
const GOZ_FS = `uniform float uTip, uKirp, uDamla, uZaman, uAksam, uPus, uPusBas, uYildiz; uniform vec4 uIfade; uniform vec2 uBak; uniform vec3 uPusRenk, uKenarYon, uKenarRenk; varying vec2 vU; varying vec3 vN, vP;
  float yay(vec2 e, float b) { b *= .88; e /= b; vec2 a = vec2(abs(e.x), e.y); float k = max(length(e - vec2(0., -.050)) - .0735, .1132 - length(e - vec2(0., -.1171))); vec2 uc = vec2(.0702, -.0283); if (a.y < uc.y + (a.x - uc.x) * .35) k = max(k, length(a - uc)); return (k - .0088) * b; }
  float elips(vec2 e, vec2 r) { float k = length(e / r); return (k - 1.) * min(r.x, r.y); }
  float yildiz(vec2 e, float a, float d) { float c = cos(d), s = sin(d); e = mat2(c, -s, s, c) * e; e = abs(e); if (e.y > e.x) e = e.yx; float r = .085 * a; vec2 T = vec2(a - r, 0.), C = vec2(.262 * a), n = normalize(vec2(C.y, T.x - C.x)), f = e - T; return (dot(f, vec2(n.y, -n.x)) > 0. ? length(f) : dot(f, n)) - r; }
  float kizgin(vec2 e, float r, float eg) { return max(length(e - vec2(0., .004)) - r, dot(e - vec2(0., .006), normalize(vec2(-eg, 1.)))); }
  float asil(vec2 e, float sg) { if (uTip < .5) return yay(e, 1.); if (uTip < 1.5) return elips(e, vec2(.051, .057)); if (uTip < 2.5) return yildiz(e, .069, .16 * sg + .05 * sin(uZaman * 1.3)); if (uTip < 3.5) return kizgin(e, .059, .24); return elips(e, vec2(.034, .038)); }
  float gozler(vec2 u) {
    float sg = u.x < 0. ? -1. : 1.; vec2 e = vec2(abs(u.x) - .111, u.y - .004); e.y /= max(.05, 1. - uKirp); float d = asil(e, sg);
    float sv = uYildiz > .5 ? yildiz(e, .088, .16 * sg + uZaman * 1.2 * sg) : yay(e - vec2(0., .006 + .004 * sin(uZaman * 9.)), 1.12), uz = max(elips(e + vec2(0., .012), vec2(.050, .046)), dot(e - vec2(0., -.004), normalize(vec2(.52, 1.)))), sa = elips(e - vec2(0., .006), vec2(.062, .070)), od = max(elips(e, vec2(.054, .050)), max(dot(e - vec2(0., .014), normalize(vec2(-.20, 1.))), -e.y - .026));
    d = mix(d, sv, uIfade.x); d = mix(d, uz, uIfade.y); d = mix(d, sa, uIfade.z); d = mix(d, od, uIfade.w); return d * max(.12, 1. - .8 * uKirp); }
  void main() { vec3 N = normalize(vN), B = cameraPosition - vP; float uz = length(B); B /= uz; vec2 u = vU - uBak; float d = gozler(u), w = max(fwidth(d), .0006);
    float gg = clamp(vU.y / .14 * .5 + .5, 0., 1.), fr = pow(1. - max(dot(N, B), 0.), 2.); vec3 c = mix(vec3(.013, .005, .034), vec3(.040, .013, .092), smoothstep(.1, .95, gg)); c += vec3(.10, .03, .19) * smoothstep(.35, .85, fr) * .8;
    vec2 q = vec2(vU.x / .227, vU.y / .1405); float m = pow(pow(abs(q.x), 2.5) + pow(abs(q.y), 2.5), .4), an = atan(q.y, q.x);
    vec3 Y = reflect(-B, N); float ks = dot(Y, vec3(0., 1., 0.)), kay = clamp(dot(Y, vec3(.0, .0, 1.)), -1., 1.) * .25;
    float s1 = smoothstep(.80, .83, m) * (1. - smoothstep(.90, .93, m)) * smoothstep(.36, .30, abs(an - 2.15 - kay)), s2 = smoothstep(.80, .83, m) * (1. - smoothstep(.90, .93, m)) * smoothstep(.09, .06, abs(an - 1.62 - kay)); c += vec3(.23, .075, .42) * (s1 + s2 * .8);
    float s3 = smoothstep(.86, .89, m) * (1. - smoothstep(.95, .97, m)) * smoothstep(.34, .10, abs(an - .92 - kay)); c += uKenarRenk * s3 * .55 * (1. - .6 * uAksam);
    float ic = 1. - smoothstep(-w, w, d), kn = smoothstep(-.0095, .001, d); vec3 g = mix(vec3(1.22, .95, .40), vec3(1.18, .60, .12), kn * kn); c += vec3(1.0, .27, .03) * (.62 * exp(-max(d, 0.) * 170.) + .030 * exp(-max(d, 0.) * 30.)) * (1. - ic); c = mix(c, g, ic); if (uDamla > .01) { float sg = u.x < 0. ? -1. : 1., tt = fract(uZaman * .46 + (sg > 0. ? .1 : .58)); vec2 q2 = vec2(abs(u.x) - .131, u.y + .040 + .072 * tt * tt); if (q2.y > 0.) q2.y *= .52; float dm = length(q2) - .0125 * smoothstep(0., .18, tt), a = (1. - smoothstep(-w, w, dm)) * uDamla * (1. - smoothstep(.82, .98, tt)); c = mix(c, mix(vec3(.10, .42, .95), vec3(.75, 1.05, 1.25), smoothstep(.004, .0, length(q2 - vec2(-.004, .004)))), a); }
    float pz = 1. - exp(-uPus * max(0., uz - uPusBas)); c = mix(c, uPusRenk, clamp(pz, 0., .92)); gl_FragColor = vec4(c, 1.); }`;
let CAMGEO = null;
function camGeo() {
  if (CAMGEO) return CAMGEO; const nr = 12, na = 64, P = [], N = [], U = [], I = [], o = YER.bas; for (let j = 0; j <= nr; j++) for (let i = 0; i < na; i++) { const r = j / nr, [z, h] = camKenar((i / na) * TAU, r), [p, n] = kaskOn(z, h, -0.004 - 0.004 * r ** 6); P.push(p[0] - o.x, p[1] - o.y, p[2] - o.z); N.push(...n); U.push(-z, h - CAM.y); }
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = j * na + i, b = j * na + ((i + 1) % na); I.push(a, b, a + na, b, b + na, a + na); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); const a = V(P[na * 3], P[na * 3 + 1], P[na * 3 + 2]), b = V(P[na * 3 + 3], P[na * 3 + 4], P[na * 3 + 5]), c = V(P[na * 6], P[na * 6 + 1], P[na * 6 + 2]); if (b.sub(a).cross(c.sub(a)).x < 0) { const t = g.index.array; for (let i = 0; i < t.length; i += 3) { const x = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = x; } } return (CAMGEO = g);
}
const camMalzeme = (tip) => new THREE.ShaderMaterial({ uniforms: { uTip: { value: tip }, uYildiz: { value: tip === 2 ? 1 : 0 }, uKirp: { value: 0 }, uDamla: { value: 0 }, uIfade: { value: new THREE.Vector4() }, uBak: { value: new THREE.Vector2() }, uZaman: { value: 0 }, uAksam: ORTAM.uAksam, uPus: ORTAM.uPus, uPusBas: ORTAM.uPusBas, uPusRenk: ORTAM.uPusRenk, uKenarYon: ORTAM.uKenarYon, uKenarRenk: ORTAM.uKenarRenk },
  vertexShader: 'varying vec2 vU; varying vec3 vN, vP; void main() { vU = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: GOZ_FS });

const RAKAM = { 0: [[[0.5, 0.5, 0.30, 0.38]]], 1: [[0.30, 0.74, 0.54, 0.90], [0.54, 0.90, 0.54, 0.10]], 7: [[0.20, 0.88, 0.80, 0.88], [0.80, 0.88, 0.42, 0.10]] };
const sayiDoku = new Map();
function numara(no) {
  if (!sayiDoku.has(no)) sayiDoku.set(no, tuvalDoku(256, 256, (c, g, b) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, g, b); c.strokeStyle = '#fff'; c.lineWidth = 34; c.lineCap = 'round'; c.lineJoin = 'round'; const s = String(no), en = s.length > 1 ? 104 : 128, bas = 128 - (en * s.length) / 2 - (s.length > 1 ? 4 : 0);
    [...s].forEach((h, i) => { const X = (u) => bas + (i + u) * en, Y = (v) => 226 - v * 196; c.beginPath(); if (h === '0') c.ellipse(X(0.52), Y(0.5), en * 0.30, 78, 0, 0, TAU); else if (h === '9') { c.ellipse(X(0.5), Y(0.68), en * 0.28, 42, 0, 0, TAU); c.moveTo(X(0.78), Y(0.68)); c.quadraticCurveTo(X(0.80), Y(0.28), X(0.40), Y(0.10)); } else RAKAM[h].forEach(([x0, y0, x1, y1], j) => { if (!j) c.moveTo(X(x0), Y(y0)); c.lineTo(X(x1), Y(y1)); }); c.stroke(); });
  }, { renk: false }));
  return sayiDoku.get(no);
}
let SAYIGEO = null; const SAYIMAL = new Map();
function sayiGeo() {
  if (SAYIGEO) return SAYIGEO; const g = new THREE.PlaneGeometry(1, 1, 12, 10), p = g.attributes.position, o = YER.govde; for (let i = 0; i < p.count; i++) { const h = halkaY(GOMLEK, 0.785 + p.getY(i) * 0.172), a = PI + p.getX(i) * 1.24, q = halkaNokta(h, a, 0.0072); p.setXYZ(i, q[0] - o.x, q[1] - o.y, q[2] - o.z); } g.computeVertexNormals(); const n = g.attributes.normal; if (n.getX(60) > 0) { const t = g.index.array; for (let i = 0; i < t.length; i += 3) { const x = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = x; } g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); } return (SAYIGEO = g);
}
function sayiMal(no) { if (!SAYIMAL.has(no)) { const m = boya({ renk: '#fff2e0', tur: 'kumas', kenar: 0.4 }); m.alphaMap = numara(no); m.alphaTest = 0.5; m.alphaToCoverage = true; SAYIMAL.set(no, m); } return SAYIMAL.get(no); }

const GOLGEGEO = new THREE.PlaneGeometry(2.2, 2.2).rotateX(-PI / 2);
const golgeMalzeme = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uG: { value: new THREE.Vector4() }, uK: { value: new THREE.Vector2(1, 0) } },
  vertexShader: 'varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: 'varying vec2 vP; uniform vec4 uA, uB, uG; uniform vec2 uK; float l(vec4 a, vec2 r) { vec2 d = (vP - a.xy) / (r * a.z); return a.w * exp(-dot(d, d) * 1.6); } void main() { float s = l(uA, vec2(.165, .115)) + l(uB, vec2(.165, .115)); s = 1. - (1. - clamp(s, 0., .78)) * (1. - l(uG, vec2(.34, .30))); if (s < .004) discard; gl_FragColor = vec4(.045, .016, .050, s); }' });

const GEO = new Map(), geoAl = (takim, no) => { const a = takim === 'mahalle' ? 'm' + (no % 4) : takim === 'claude' ? 'claude' + (no === 0 ? 0 : 1) : takim; if (!GEO.has(a)) GEO.set(a, govdeKur(takim, no)); return GEO.get(a); };

const Eq = new THREE.Quaternion(), Eq2 = new THREE.Quaternion(), Em = new THREE.Matrix4(), Ev = V(), Ew = V(), Ex = V(), Ey = V(), Ez = V(), En = V(), Eu = new THREE.Euler();
const cevir = (q, rx, ry, rz, sira = 'YZX') => q.setFromEuler(Eu.set(rx, ry, rz, sira));
function yonelt(q, uzun, s) { Ey.copy(uzun).normalize(); Ez.copy(En).multiplyScalar(s); Ex.crossVectors(Ey, Ez).normalize(); Ez.crossVectors(Ex, Ey); return q.setFromRotationMatrix(Em.makeBasis(Ex, Ey, Ez)); }
function eklem(A, C, l1, l2, kutup, B) {
  const d = Ev.copy(C).sub(A); let u = d.length(); const en = (l1 + l2) * 0.9985; if (u > en) { d.multiplyScalar(en / u); C.copy(A).add(d); u = en; } if (u < 0.05) { u = 0.05; } d.multiplyScalar(1 / u);
  const k = (l1 * l1 - l2 * l2 + u * u) / (2 * u), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)); Ew.copy(kutup).addScaledVector(d, -kutup.dot(d)); if (Ew.lengthSq() < 1e-8) Ew.set(0, 0, 1); Ew.normalize(); En.crossVectors(d, Ew); return B.copy(A).addScaledVector(d, k).addScaledVector(Ew, h);
}
const kat = (P, R, w) => { if (w > 0) for (const k in R) P[k] += (R[k] - P[k]) * w; return P; };
function yol(t, A) {
  const n = A.length; if (t <= A[0][0]) return A[0][1]; if (t >= A[n - 1][0]) return A[n - 1][1]; let i = 0; while (t > A[i + 1][0]) i++;
  const e = (j) => (j <= 0 || j >= n - 1 ? 0 : (A[j][1] - A[j - 1][1]) * (A[j + 1][1] - A[j][1]) <= 0 ? 0 : (A[j + 1][1] - A[j - 1][1]) / (A[j + 1][0] - A[j - 1][0])), h = A[i + 1][0] - A[i][0], x = (t - A[i][0]) / h, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * A[i][1] + (x3 - 2 * x2 + x) * h * e(i) + (3 * x2 - 2 * x3) * A[i + 1][1] + (x3 - x2) * h * e(i + 1);
}
const kes = (x) => x - Math.floor(x);
const ustte = (y, ap, ab) => { const s = Math.sin(ap), c = Math.cos(ap), p = y + ONTABAN * s - (BILEK - 0.03) * c; return Math.min(y + TOPUK * s - BILEK * c, p - 0.03, p + 0.100 * Math.sin(ap + ab) - 0.0143 * Math.cos(ap + ab)); };
const kaldir = (d, m = 0.006) => (d <= -m ? 0 : d >= m ? d : (d + m) ** 2 / (4 * m));
function basan(q, g, bx) {
  const th = g.topuk * (1 - yumusak(0, 0.22, q)), tt = g.itis * yumusak(0.45, 1.05, q) ** 1.25;
  if (tt > 1e-4) { const c = Math.cos(tt), s = Math.sin(tt); return [bx - ONTABAN * c + (BILEK - 0.03) * s, 0.03 + ONTABAN * s + (BILEK - 0.03) * c, th - tt, tt]; }
  const c = Math.cos(th), s = Math.sin(th); return [bx - ONTABAN + TOPUK - TOPUK * c - BILEK * s, -TOPUK * s + BILEK * c, th, 0];
}
function adim(p, S, D, g) {
  if (p < D) return basan(p / D, g, g.on - S * p); const q = (p - D) / (1 - D), a = basan(1, g, g.on - S * D), b = basan(0, g, g.on), q2 = q * q, q3 = q2 * q, m = -S * (1 - D);
  const x = (2 * q3 - 3 * q2 + 1) * a[0] + (q3 - 2 * q2 + q) * m * g.k0 + (3 * q2 - 2 * q3) * b[0] + (q3 - q2) * m * g.k1, y = karis(a[1], b[1], yumusak(0, 1, q)) + g.kal * Math.sin(PI * q ** g.erken) ** 1.2;
  const ap = yol(q, [[0, a[2]], [0.26, a[2] - g.geri], [0.74, g.topuk * 0.6 - 0.05], [0.90, g.topuk + 0.06], [1, b[2]]]), ab = a[3] * (1 - yumusak(0, 0.22, q)); return [x, y + kaldir(g.acik * Math.sin(PI * q) - ustte(y, ap, ab)), ap, ab];
}
const donuk = (x, z, u, v, w) => { if (Math.abs(w) < 1e-3) return [x, z, 0]; const d = (w * u) / (1 + Math.abs((w * u) / 0.85) ** 4) ** 0.25, c = Math.cos(d), s = Math.sin(d), X = x + (v * (d - s)) / w, Z = z + (v * (1 - c)) / w; return [X * c - Z * s, X * s + Z * c, -d]; };
const basanUst = (q, D, T) => { if (q < D) return (q - D / 2) * T; const e = (D / 2) * T, m = T * (1 - D) * 0.6, u = (q - D) / (1 - D), u2 = u * u, u3 = u2 * u; return (4 * u3 - 6 * u2 + 1) * e + (2 * u3 - 3 * u2 + u) * m; };
const SY = 0.72, SK = SY * 3, adimBoyu = (v) => 0.42 + 0.34 * Math.min(v, 6.4), basYolu = (v) => 0.36 + 0.18 * yumusak(0, 3, v);
function yuru(p, S, T, k, hk, sur, v = 1, don = 0) {
  const W = {}, on = 0.262 - 0.5 * Math.max(0, 0.432 - T), D = T / S, g = { on, kal: karis(karis(0.030, 0.055, sur), karis(0.10, 0.235, hk) * karis(0.55, 1, sur), k), topuk: karis(0.30 * sur + 0.04, 0.10, k), itis: karis(0.62, karis(0.75, 0.95, hk), k), geri: karis(-0.10, karis(0.35, 0.62, hk), k), k0: 0.43, k1: karis(0.35, 0.55, k), acik: karis(0.006, 0.020, sur), erken: karis(0.8, 0.72, k) }, f = TAU * p, orta = Math.cos(f - PI * D), iki = Math.cos(2 * (f - PI * D));
  YON.forEach((s, i) => {
    const q = kes(p + i * 0.5), a = adim(q, S, D, g), yz = s * karis(0.098, 0.082, k), [fx, fz, fw] = donuk(a[0], yz, basanUst(q, D, S / Math.max(v, 0.3)), v, don); Object.assign(W, { ['ox' + i]: fx - a[0], ['oz' + i]: fz - yz, ['ax' + i]: fx, ['ay' + i]: a[1], ['ap' + i]: a[2], ['ab' + i]: a[3], ['az' + i]: fz, ['aw' + i]: -s * 0.08 + fw, ['dx' + i]: 1, ['dz' + i]: s * 0.06 });
    const kd = yumusak(0.95, 2.1, v) * sur, sy = -Math.cos(f + i * PI + 0.25), al = karis(0.05 + 0.42 * sy * karis(0.4, 1, sur), -0.04 + karis(0.60, 0.98, hk) * sy, Math.max(k, kd)), dr = karis(0.30 + 0.22 * Math.max(0, sy), karis(1.78, 1.68, hk) + 0.26 * sy, Math.max(k, kd)) * karis(0.45, 1, sur), ac = karis(0.20, 0.26, k), de = al + dr;
    const k1 = [Math.sin(al), -Math.cos(al) * Math.cos(ac), s * Math.sin(ac)], k2 = [Math.sin(de), -Math.cos(de), s * (0.10 - 0.34 * k * Math.max(0, Math.sin(de)))], kb = Math.hypot(...k2);
    Object.assign(W, { ['ex' + i]: k1[0] * KOL1 + (k2[0] / kb) * KOL2, ['ey' + i]: k1[1] * KOL1 + (k2[1] / kb) * KOL2, ['ez' + i]: k1[2] * KOL1 + (k2[2] / kb) * KOL2, ['px' + i]: -Math.cos(al), ['py' + i]: -Math.sin(al), ['pz' + i]: s * 0.30, ['bu' + i]: 0.15, ['yu' + i]: karis(0.85, 1, k), ['uz' + i]: 0, ['ek' + i]: 1 });
  });
  const c = Math.cos(f + karis(0.3, 0.72, k)), sek = karis(0.009, 0.029, yumusak(0.04, 0.26, 0.5 - D)); return Object.assign(W, { kx: 0, ky: karis(-0.022 + 0.011 * iki, -0.056 - 0.008 * (1 - hk) - sek * iki, k), kz: karis(-0.014, -0.008, k) * orta, rx: karis(0.035, 0.055, k) * orta, ry: karis(0.12, 0.24, k) * c, rz: karis(-0.02, -0.10 - 0.06 * hk, k), gx: 0, gy: -karis(0.22, 0.52, k) * c, gz: karis(-0.03, -0.10 - 0.12 * hk, k), bx: 0, by: 0, bz: karis(0, 0.05, k), om: 0.006 * k, an: karis(0.07 * Math.cos(2 * f - 1), 0.20 * Math.cos(2 * f - 1.1) - 0.10 * hk, k) });
}

export class Cocuk extends THREE.Group {
  static ISIM_YUK = 1.95;
  static SAYI = [1, 7, 9, 10];
  static yuruyus(hiz, dt = 1 / 60) {
    const n = hiz.length, r = Math.ceil(0.26 / dt), w = Array.from({ length: r + 1 }, (_, i) => Math.exp(-0.5 * ((i * dt) / 0.105) ** 2)), top = w.reduce((a, x, i) => a + (i ? 2 * x : x), 0), kip = new Float32Array(n), adim = new Float32Array(n); let f = 0;
    for (let i = 0; i < n; i++) { let v = hiz[i] * w[0]; for (let j = 1; j <= r; j++) v += w[j] * (hiz[Math.max(0, i - j)] + hiz[Math.min(n - 1, i + j)]); kip[i] = v / top; f += (hiz[i] * dt) / adimBoyu(kip[i]); adim[i] = f; } return { adim, kip };
  }
  constructor({ takim = 'mahalle', no = 0, kaleci = false } = {}) {
    super(); this.takim = takim; this.no = no; this.kaleci = kaleci; this.tohum = (['claude', 'chatgpt', 'gemini', 'grok', 'mahalle'].indexOf(takim) + 1) * 7 + no * 3.7; this.kok = new THREE.Group(); this.add(this.kok); const K = (this.kemik = {});
    for (const a of KEMIK) { const b = (K[a] = new THREE.Bone()); b.name = a; b.position.copy(YER[a]); if (UST[a]) { b.position.sub(YER[UST[a]]); K[UST[a]].add(b); } else this.kok.add(b); }
    const iskelet = new THREE.Skeleton(KEMIK.map((a) => K[a]), TERS), geo = geoAl(takim, no), I = M4(); this.ag = new THREE.SkinnedMesh(geo, anaMalzeme()); this.ag.castShadow = this.ag.receiveShadow = true; this.cizgi = new THREE.SkinnedMesh(geo, cizgi()); this.cizgi.userData.cizgi = true; this.cizgi.raycast = () => {};
    for (const a of [this.ag, this.cizgi]) { a.bind(iskelet, I); a.boundingSphere = new THREE.Sphere(V(0, 0.8, 0), 2.4); this.add(a); }
    this.cam = new THREE.Mesh(camGeo(), camMalzeme(GOZ_TIP[TAKIM[takim].goz])); K.bas.add(this.cam); this.sayi = new THREE.Mesh(sayiGeo(), sayiMal(Cocuk.SAYI[no % 4])); this.sayi.receiveShadow = true; K.govde.add(this.sayi);
    this.golge = new THREE.Mesh(GOLGEGEO, golgeMalzeme()); this.golge.position.y = 0.012; this.golge.renderOrder = 1; this.golge.userData.golge = true; this.add(this.golge); this.vurAyak = 0; this.oyna({ t: 0 });
  }
  #durus(ad, P, w, t) {
    const n = this.tohum;
    if (ad === 'bel') YON.forEach((s, i) => kat(P, { ['ex' + i]: 0.035, ['ey' + i]: -0.225, ['ez' + i]: s * 0.105, ['px' + i]: -0.55, ['py' + i]: 0.05, ['pz' + i]: s, ['bu' + i]: 0.4, ['yu' + i]: 1 }, w));
    if (ad === 'kavusuk') { const e = 0.004 * Math.sin(t * 1.9 + n); YON.forEach((s, i) => kat(P, { ['ex' + i]: i ? 0.132 : 0.196, ['ey' + i]: (i ? -0.118 : -0.066) + e, ['ez' + i]: -s * (i ? 0.225 : 0.268), ['px' + i]: 0.10, ['py' + i]: -1, ['pz' + i]: s * 0.55, ['bu' + i]: 0.3, ['yu' + i]: 1, ['uz' + i]: i ? 0.52 : 0.62, ['ek' + i]: i ? 0.50 : 0.42 }, w)); }
    if (ad === 'kol') { kat(P, { ex0: 0.035, ey0: -0.225, ez0: 0.105, px0: -0.55, py0: 0.05, pz0: 1, bu0: 0.4, yu0: 1 }, w); kat(P, { rx: P.rx + 0.05, kz: P.kz - 0.022, gx: P.gx - 0.07 }, w); }
    if (ad === 'tut') kat(P, { ex0: 0.150, ey0: 0.045, ez0: 0.060, px0: -0.3, py0: -1, pz0: 0.5, bu0: -0.6, yu0: 0.55 }, w);
  }
  oyna({ t = 0, hiz = 0, faz = 0, adim = null, kip = null, don = 0, ivme = 0, vurus = null, dalis = null, elde = 0, sevinc = 0, uzgun = 0, saskin = 0, hazir = 0, bak = null, goz = null, eve = 0, durus = null } = {}) {
    const n = this.tohum, K = this.kemik, h = Math.max(0, kip ?? hiz), yur = yumusak(0.05, 0.75, h), kos = yumusak(1.25, 2.75, h), hk = yumusak(1.6, 5.6, h), nf = Math.sin(t * 1.9 + n), sal = dalga(t * 0.55, n), P = {};
    Object.assign(P, { kx: 0, ky: -0.010 + 0.0025 * nf, kz: 0.016 * sal, rx: -0.030 * sal, ry: 0.05 * dalga(t * 0.4, n + 3), rz: 0, gx: 0.035 * sal, gy: -0.04 * dalga(t * 0.4, n + 3), gz: -0.015 + 0.012 * nf, bx: ({ claude: -0.075, gemini: 0.080, grok: 0.085, chatgpt: -0.020 }[this.takim] ?? 0.05 * (gurultu(this.no, 8) - 0.5)) + 0.03 * dalga(t * 0.5, n + 9), by: 0.12 * dalga(t * 0.37, n + 5), bz: 0.03 * dalga(t * 0.6, n + 7), om: 0.003 * nf, diz: 0, zip: 0, an: 0, uz0: 0, uz1: 0 });
    YON.forEach((s, i) => Object.assign(P, { ['ax' + i]: s * 0.012, ['ay' + i]: BILEK, ['az' + i]: s * 0.158, ['ap' + i]: 0, ['aw' + i]: -s * 0.70, ['ab' + i]: 0, ['ox' + i]: 0, ['oz' + i]: 0, ['ek' + i]: 1, ['ex' + i]: 0.030 + 0.012 * dalga(t * 0.6, n + i * 2), ['ey' + i]: -0.272 + 0.003 * nf, ['ez' + i]: s * (0.082 + 0.008 * nf), ['px' + i]: -1, ['py' + i]: 0, ['pz' + i]: s * 0.35, ['bu' + i]: 0.25, ['yu' + i]: 0.86, ['dx' + i]: 1, ['dz' + i]: s * 0.22 }));
    const D0 = durus || (this.takim === 'grok' ? 'kavusuk' : this.takim === 'claude' && this.no === 0 ? 'bel' : null); const dw = 1 - yumusak(0.03, 0.8, h); if (D0) this.#durus(D0, P, dw, t); else if (!durus && dw > 0) { const a = t / 5.5 + gurultu(this.no, n), i = Math.floor(a), u = a - i, q = [null, 'bel', null, 'kol'], g = (j) => q[Math.floor(gurultu(j, n + 2) * 4)], w = yumusak(0, 0.12, u); this.#durus(g(i - 1), P, dw * (1 - w), t); this.#durus(g(i), P, dw * w, t); }
    if (dw > 0 && this.takim === 'grok' && !durus) { const u = yumusak(0.2, 0.5, Math.sin(t * 0.9 + n)) * dw, k = Math.max(0, Math.sin(t * 8.5)) ** 0.7 * u, a = basan(0, { topuk: 0.30 * k, itis: 0 }, ONTABAN + 0.012); kat(P, { ax0: a[0], ay0: a[1], ap0: a[2] }, k > 0 ? 1 : 0); }
    const ds = yumusak(0.35, 1.5, Math.abs(don)) * (1 - yur); if (ds > 0) YON.forEach((s, i) => { const q = kes(t / 0.40 + n + i * 0.5), [x, z, w] = donuk(P['ax' + i], P['az' + i], basanUst(q, 0.5, 0.40), 0, don); kat(P, { ['ax' + i]: x, ['ay' + i]: P['ay' + i] + (q > 0.5 ? 0.055 * Math.sin(TAU * (q - 0.5)) : 0), ['az' + i]: z, ['aw' + i]: P['aw' + i] * 0.6 + w, ['ap' + i]: P['ap' + i] - (q > 0.5 ? 0.22 * Math.sin(TAU * (q - 0.5)) : 0) }, ds); });
    if (yur > 0) {
      const sur = 1 - eve; if (adim !== null) kat(P, yuru(kes(adim), adimBoyu(h), basYolu(h), yumusak(1.1, 3.2, h), hk, sur, h, don), yur);
      else { const W = yuru(kes(faz / SY), SY, 0.432, 0, 0, sur, h, don); if (kos > 0) kat(W, yuru(kes(faz / SK), SK, 0.540, 1, hk, sur, h, don), kos); kat(P, W, yur); }
    }
    const yat = -Math.sign(don) * 0.36 * Math.tanh(Math.atan((h * Math.abs(don)) / 9.81) * 0.9), fren = sinirla(ivme / 14, -1, 1);
    P.rx += yat * 0.8; P.gx += yat * 0.25; P.bx += -yat * 0.35; P.kz += Math.sin(yat) * 0.13; P.az0 -= Math.sin(yat) * 0.15; P.az1 -= Math.sin(yat) * 0.15; P.rz += -fren * (fren < 0 ? 0.26 : 0.16); P.kx += fren * 0.05; if (fren < 0) P.ky += 0.03 * fren;
    if (eve > 0) { kat(P, { bz: -0.52, bx: 0.05 * Math.sin((faz / SY) * TAU), by: 0.06 * dalga(t * 0.5, n), om: -0.022, gz: -0.30, rz: 0.03 }, eve); YON.forEach((s, i) => { P['ex' + i] += 0.03 * eve; P['yu' + i] = karis(P['yu' + i], 0.55, eve); P['ay' + i] -= 0; }); }
    if (hazir > 0) { const b = Math.sin(t * 6.4 + n), w = hazir * (1 - 0.75 * yumusak(1.2, 3, h)); kat(P, { kx: -0.035, ky: -0.100 + 0.008 * b, kz: 0.022 * Math.sin(t * 2.3 + n), rx: 0, ry: 0, rz: -0.20, gx: 0, gy: 0, gz: -0.30, bx: 0, by: 0, bz: 0.06, om: 0.006 }, w); YON.forEach((s, i) => { kat(P, { ['az' + i]: s * 0.205, ['aw' + i]: -s * 0.34, ['ax' + i]: 0.015, ['ay' + i]: BILEK + 0.006, ['ap' + i]: -0.06, ['ab' + i]: 0.06, ['dz' + i]: s * 0.55, ['dx' + i]: 1 }, w * (1 - yur)); kat(P, { ['ex' + i]: 0.200, ['ey' + i]: -0.088 + 0.008 * Math.sin(t * 6.4 + n + 0.7), ['ez' + i]: s * 0.105, ['px' + i]: -0.35, ['py' + i]: -0.7, ['pz' + i]: s * 0.8, ['bu' + i]: 0.9, ['yu' + i]: 0.12 }, w); }); }
    if (uzgun > 0) { const w = uzgun * (1 - yur), el = this.no % 2 === 0; if (el) { kat(P, { kx: -0.075, ky: -0.105 + 0.004 * Math.sin(t * 2.6 + n), kz: 0.01 * sal, rx: 0, ry: 0, rz: -0.36, gx: 0, gy: 0, gz: -0.56 + 0.03 * Math.sin(t * 2.6 + n), bx: 0.04 * Math.sin(t * 0.8 + n), by: 0.05 * Math.sin(t * 0.7 + n), bz: -0.55, om: -0.006, diz: 1 }, w); YON.forEach((s, i) => kat(P, { ['az' + i]: s * 0.165, ['aw' + i]: -s * 0.24, ['dz' + i]: s * 0.30, ['yu' + i]: 0.45, ['px' + i]: -0.5, ['py' + i]: 0.1, ['pz' + i]: s }, w)); } else { kat(P, { rz: -0.04, gz: -0.30 + 0.02 * nf, bz: -0.60, bx: 0.12 * Math.sin(t * 0.9 + n), by: 0.10 * Math.sin(t * 1.3 + n), om: -0.026, ky: -0.028 }, w); YON.forEach((s, i) => kat(P, { ['ex' + i]: 0.075, ['ey' + i]: -0.272, ['ez' + i]: s * 0.022, ['yu' + i]: 0.5 }, w)); } kat(P, { bz: -0.42, om: -0.020 }, uzgun * yur); }
    if (saskin > 0) { const a = Math.sin(t * 11 + n) * 0.012; kat(P, { ky: -0.035, rz: 0.05, gz: 0.09, gy: 0.05 * Math.sin(t * 2.1 + n), bz: 0.07, bx: 0.05 * Math.sin(t * 2.6 + n), by: a * 2, om: 0.022 }, saskin * (1 - 0.7 * kos)); YON.forEach((s, i) => kat(P, { ['ex' + i]: 0.085, ['ey' + i]: 0.205 + a * 0.4, ['ez' + i]: s * 0.140, ['px' + i]: -0.30, ['py' + i]: -0.35, ['pz' + i]: s, ['bu' + i]: 1.25, ['yu' + i]: 0.10 }, saskin)); }
    if (sevinc > 0) this.#sevin(P, t, sevinc, h, n);
    if (elde > 0) { kat(P, { gz: P.gz + 0.08, om: 0.004 }, elde); YON.forEach((s, i) => kat(P, { ['ex' + i]: 0.252, ['ey' + i]: -0.062, ['ez' + i]: s * 0.022, ['px' + i]: -0.15, ['py' + i]: -1, ['pz' + i]: s * 0.75, ['bu' + i]: 0.0, ['yu' + i]: 0.18 }, elde)); }
    this.vurAyak = 0; const vl = (vurus ? [vurus].flat() : []).filter((v) => v.gecen > -0.23 && v.gecen < 0.52).sort((a, b) => b.gecen - a.gecen); for (const v of vl) this.#vur(P, v, h, don);
    const kk = this.kok; kk.position.set(0, P.zip, 0); kk.quaternion.identity(); const dl = (dalis ? [dalis].flat() : []).sort((a, b) => b.gecen - a.gecen); for (const q of dl) this.#dal(P, q, t);
    if (!dl.length) YON.forEach((s, i) => { P['ay' + i] += kaldir(-ustte(P['ay' + i], P['ap' + i], P['ab' + i]) - Math.max(0, P.zip)); });
    if (dl.length) { const e = kk.quaternion, yt = Math.min(1, Math.abs(2 * e.x * e.w)), y = 0.014; Eq2.copy(e).invert(); YON.forEach((s, i) => { const u = Math.max(0, -P['ap' + i]), f = (BILEK * Math.cos(u) + 0.17 * Math.sin(u)) * Math.sqrt(1 - yt * yt) + 0.094 * yt - Ev.set(P['ax' + i], P['ay' + i], P['az' + i]).applyQuaternion(e).add(kk.position).y, d = f <= -y ? 0 : f >= y ? f : (f + y) ** 2 / (4 * y); Ew.set(0, d, 0).applyQuaternion(Eq2); P['ax' + i] += Ew.x; P['ay' + i] += Ew.y; P['az' + i] += Ew.z; }); }
    this.#coz(P, t, bak, elde); this.#yuz(P, t, { goz, sevinc, uzgun: Math.max(uzgun, eve * 0.9), saskin, hazir, vurus: vl.at(-1), elde, dalis: dl.at(-1) });
    return this;
  }
  #sevin(P, t, w, h, n) {
    const g = this.no % 4, ucak = yumusak(0.6, 2.4, h) * w, dur = w * (1 - yumusak(0.6, 2.4, h));
    if (dur > 0) {
      const T = 0.70 + 0.05 * (g % 3), f = kes(t / T + n * 0.37), hv = f > 0.30 && f < 0.84 ? (f - 0.30) / 0.54 : -1, zp = hv >= 0 ? 4 * hv * (1 - hv) : 0, co = hv >= 0 ? 0 : Math.sin(PI * ((f < 0.30 ? f + 0.16 : f - 0.84) / 0.46)), pump = Math.sin(TAU * f + 0.6);
      kat(P, { ky: -0.012 - 0.105 * co, kx: -0.02 * co, rz: -0.10 * co, gz: 0.10 * zp - 0.10 * co + 0.02, gx: 0.06 * Math.sin((TAU * t) / (2 * T) + n), gy: 0.12 * Math.sin((TAU * t) / (2 * T) + n), ry: 0, rx: 0, bz: 0.10 + 0.08 * zp, bx: 0.10 * Math.sin((TAU * t) / (2 * T) + n), by: 0, om: 0.020 }, dur); P.zip += (0.215 + 0.03 * gurultu(g, 4)) * zp * dur;
      YON.forEach((s, i) => {
        const tek = g === 1 && i === 1, ac = g === 2, yk = 0.300 + 0.040 * pump * (g === 3 ? s : 1); kat(P, tek ? { ex1: 0.035, ey1: -0.225, ez1: s * 0.105, px1: -0.55, py1: 0.05, pz1: s, bu1: 0.4, yu1: 1 } : { ['ex' + i]: 0.045 + 0.03 * pump, ['ey' + i]: ac ? 0.215 + 0.03 * pump : yk, ['ez' + i]: s * (ac ? 0.285 : 0.205), ['px' + i]: -0.30, ['py' + i]: -0.6, ['pz' + i]: s * 0.8, ['bu' + i]: 0.3, ['yu' + i]: ac ? 0.1 : 1, ['uz' + i]: 0.55 }, dur);
        const kv = zp * (i === (Math.floor(t / T + n * 0.37) & 1) ? 1 : 0.55); kat(P, { ['ax' + i]: -0.02 - 0.12 * kv, ['ay' + i]: BILEK + 0.13 * kv, ['az' + i]: s * (0.150 + 0.01 * zp), ['ap' + i]: -0.75 * kv - 0.35 * (zp > 0 ? 1 - Math.abs(2 * hv - 1) : 0), ['ab' + i]: 0, ['aw' + i]: -s * 0.25, ['dz' + i]: s * 0.4 }, dur);
      });
    }
    if (ucak > 0) { const y = 0.30 * Math.sin(t * 3.1 + n); P.rx += y * 0.35 * ucak; P.gx += y * 0.65 * ucak; P.bz += 0.12 * ucak; YON.forEach((s, i) => kat(P, { ['ex' + i]: -0.045, ['ey' + i]: 0.050, ['ez' + i]: s * 0.345, ['px' + i]: -0.6, ['py' + i]: -0.5, ['pz' + i]: 0, ['bu' + i]: -0.2, ['yu' + i]: 0.05, ['uz' + i]: 0.42 }, ucak)); }
  }
  #vur(P, { gecen: g, guc = 0.7, ayak = 1, hava = 0 }, h, don) {
    const hf = yumusak(0.10, 0.60, guc), kv = yumusak(1.2, 4.2, h), w = yumusak(-karis(0.17, 0.22, hf), -karis(0.075, 0.12, hf), g) * (1 - yumusak(karis(0.09, 0.28, hf) - 0.06 * kv, karis(0.30, 0.51, hf) - 0.07 * kv, g)), k = ayak < 0 ? 1 : 0, d = 1 - k, s = YON[k], e = YON[d], q = karis(0.45, 1, hf), yk = 0.10 * hava; if (w <= 0) return; this.vurAyak = s;
    const ax = yol(g, [[-0.22, -0.10], [-0.115, -0.30 * q], [-0.045, -0.12], [0, 0.185], [0.05, 0.335], [0.13, 0.36 + 0.02 * q], [0.24, 0.26], [0.42, 0.06]]), ay = yol(g, [[-0.22, 0.16], [-0.115, 0.17 + 0.19 * q], [-0.045, 0.175], [0, 0.135 + 0.3 * yk], [0.05, 0.21 + 0.09 * q + yk], [0.13, 0.27 + 0.34 * q + yk], [0.24, 0.26 + 0.16 * q], [0.42, BILEK]]), ap = yol(g, [[-0.22, -0.5], [-0.115, -1.30], [-0.045, -0.95], [0, -0.42 + 0.3 * hava], [0.05, 0.0 + 0.3 * hava], [0.13, 0.55 * q], [0.24, 0.30], [0.42, 0]]);
    kat(P, { ['ax' + k]: ax, ['ay' + k]: ay, ['az' + k]: s * yol(g, [[-0.22, 0.09], [-0.11, 0.13], [0, 0.030], [0.13, -0.02], [0.42, 0.09]]), ['ap' + k]: ap, ['ab' + k]: 0, ['ox' + k]: 0, ['oz' + k]: 0, ['aw' + k]: s * 0.10, ['dx' + k]: 1, ['dz' + k]: s * 0.25 }, w);
    const hz = Math.max(h, 0.05), g0 = -0.10 / hz, g1 = 0.40 / hz, bs = sinirla((g - g0) / (g1 - g0)), on = Math.max(0, g0 - g), so = Math.max(0, g - g1), a = basan(bs, { topuk: 0.10 * kv, itis: 0.80 }, 0.15 + ONTABAN - hz * sinirla(g, g0, g1)), kt = yumusak(0, 0.13, so), [fx, fz, fw] = donuk(a[0] - 0.9 * on - 0.10 * kt + 0.55 * Math.max(0, so - 0.10), e * 0.125, sinirla(g, g0, g1), hz, don);
    kat(P, { ['ax' + d]: fx, ['ay' + d]: a[1] + 0.075 * yumusak(0, 0.09, on) + 0.150 * kt, ['az' + d]: fz, ['ox' + d]: 0, ['oz' + d]: 0, ['ap' + d]: a[2] - 0.50 * kt - 0.15 * yumusak(0, 0.09, on), ['ab' + d]: a[3] * (1 - kt), ['aw' + d]: -e * 0.06 + fw, ['dx' + d]: 1, ['dz' + d]: e * 0.1 }, w); P['ay' + d] += 0.20 * w * (1 - w) * (1 - yumusak(0.3, 1.5, h)); P.zip += 0.045 * w * Math.sin(PI * sinirla(so / 0.26)) * kv;
    const ge = yol(g, [[-0.22, 0], [-0.10, -1], [0, 0.15], [0.12, 1], [0.32, 0.35], [0.5, 0]]) * q, yt = yol(g, [[-0.22, 0], [-0.10, -0.02], [0, 0.6], [0.13, 1], [0.4, 0]]);
    kat(P, { kx: 0.02 + 0.03 * yt, ky: -0.060 + 0.022 * yt, kz: e * 0.055, rx: e * 0.10, ry: s * 0.42 * ge, rz: -0.06 + 0.20 * yt * (0.6 + 0.7 * hava), gx: e * 0.10, gy: -s * 0.72 * ge, gz: -0.24 + 0.22 * yt * (0.4 + hava), bx: -e * 0.08, by: 0, bz: -0.16 + 0.14 * yt, om: 0.004 }, w);
    const u = sinirla(ge * 0.5 + 0.5); kat(P, { ['ex' + d]: karis(-0.06, 0.235, u), ['ey' + d]: karis(0.02, -0.06, u), ['ez' + d]: e * karis(0.275, 0.035, u), ['px' + d]: -0.6, ['py' + d]: -0.5, ['pz' + d]: e * 0.8, ['yu' + d]: 0.35, ['bu' + d]: 0.2, ['ex' + k]: karis(0.17, -0.17, u), ['ey' + k]: karis(-0.13, -0.10, u), ['ez' + k]: s * karis(0.06, 0.205, u), ['px' + k]: -0.8, ['py' + k]: -0.4, ['pz' + k]: s * 0.6, ['yu' + k]: 0.45, ['bu' + k]: 0.2 }, w);
  }
  #dal(P, { gecen: g, yon = 1, yer = 1 }, t) {
    if (g < 0 || g > 1.35) return; const s = -Math.sign(yon) || 1, w = yumusak(0, 0.17, g) * (1 - yumusak(1.0, 1.35, g)), y = sinirla(yer), i0 = s > 0 ? 0 : 1, i1 = 1 - i0;
    const yat = yol(g, [[0, 0], [0.10, 0.22], [0.26, 1.02], [0.42, 1], [0.85, 1], [1.10, 0.45], [1.35, 0]]) * 1.46 * y, yan = yol(g, [[0, 0], [0.10, 0.07], [0.28, 0.36], [0.44, 0.50], [0.85, 0.50], [1.35, 0]]) * karis(0.5, 1, y), yk = yol(g, [[0, 0], [0.09, -0.12], [0.24, 0.10 * y - 0.03], [0.42, karis(-0.10, -0.294, y)], [0.50, karis(-0.10, -0.297, y)], [0.85, karis(-0.08, -0.292, y)], [1.12, -0.13], [1.35, 0]]);
    const uz = yol(g, [[0, 0], [0.16, 0.5], [0.27, 1], [0.44, 0.85], [0.60, 0.15], [1.2, 0]]);
    kat(P, { kx: 0, ky: 0, kz: 0, rx: 0, ry: s * 0.12, rz: -0.05 - 0.25 * (1 - uz), gx: s * 0.16 * uz, gy: s * 0.10, gz: -0.10 - 0.20 * (1 - uz), bx: -s * 0.28 * uz - s * 0.10, by: 0, bz: 0.05, om: 0.016, diz: 0 }, w);
    kat(P, { ['ax' + i0]: 0.02, ['ay' + i0]: karis(0.20, 0.135, uz), ['az' + i0]: s * 0.10, ['ap' + i0]: -0.55 * uz, ['ab' + i0]: 0, ['aw' + i0]: 0, ['dx' + i0]: 1, ['dz' + i0]: s * 0.2, ['ax' + i1]: karis(0.05, 0.10, uz), ['ay' + i1]: karis(0.27, 0.30, uz), ['az' + i1]: -s * 0.12, ['ap' + i1]: -0.30, ['ab' + i1]: 0, ['aw' + i1]: 0, ['dx' + i1]: 1, ['dz' + i1]: -s * 0.35 }, w * yumusak(0.06, 0.2, g));
    kat(P, { ['ex' + i0]: karis(0.215, 0.150, uz), ['ey' + i0]: karis(-0.02, 0.255, uz), ['ez' + i0]: s * karis(0.02, 0.02, uz), ['px' + i0]: -0.4, ['py' + i0]: -0.5, ['pz' + i0]: s * 0.9, ['yu' + i0]: 0.12, ['bu' + i0]: 0.5, ['ex' + i1]: karis(0.215, 0.205, uz), ['ey' + i1]: karis(-0.02, 0.200, uz), ['ez' + i1]: -s * karis(0.02, -0.055, uz), ['px' + i1]: -0.4, ['py' + i1]: -0.5, ['pz' + i1]: -s * 0.9, ['yu' + i1]: 0.12, ['bu' + i1]: 0.5 }, w);
    const kk = this.kok; Eq.setFromAxisAngle(Ev.set(1, 0, 0), s * yat); Ew.set(0, KALCA, 0).applyQuaternion(Eq); kk.quaternion.slerp(Eq, w); kk.position.lerp(Ev.set(0, KALCA - Ew.y + yk, -Ew.z + s * yan), w);
  }
  #coz(P, t, bak, elde) {
    const K = this.kemik, A = (this._a ??= Array.from({ length: 12 }, () => V())), q = (this._q ??= Array.from({ length: 12 }, () => new THREE.Quaternion())), [kq, gq, bq, ku, ka, ters] = q, [kp, gp, omz, hdf, orta, kut, uz, dz0, dz1] = A;
    kp.set(P.kx, KALCA + P.ky, P.kz); cevir(kq, P.rx, P.ry, P.rz);
    const L = BUT + BALDIR; let en = 0; YON.forEach((s, i) => { Ev.set(0, 0, s * 0.105).applyQuaternion(kq).add(kp); const dx = P['ax' + i] - P['ox' + i] - Ev.x, dz = P['az' + i] - P['oz' + i] - Ev.z, dik = Math.sqrt(Math.max(0.02, (L * 0.992) ** 2 - dx * dx - dz * dz)), f = Math.max(0, Ev.y - (P['ay' + i] + dik)) * (1 - yumusak(-0.01, 0.10, P['ay' + i] - BILEK)); en = Math.max(en, f); }); kp.y -= 0.17 * (1 - Math.exp(-en / 0.17));
    K.kalca.position.copy(kp); K.kalca.quaternion.copy(kq);
    YON.forEach((s, i) => {
      omz.set(0, 0, s * 0.105).applyQuaternion(kq).add(kp); hdf.set(P['ax' + i], P['ay' + i], P['az' + i]); cevir(Eq2, 0, P['aw' + i], 0); kut.set(P['dx' + i], 0.12, P['dz' + i]); eklem(omz, hdf, BUT, BALDIR, kut, orta); (i ? dz1 : dz0).copy(orta);
      yonelt(ku, uz.copy(omz).sub(orta), 1); ters.copy(kq).invert(); K['but' + i].quaternion.copy(ters).multiply(ku); yonelt(ka, uz.copy(orta).sub(hdf), 1); ters.copy(ku).invert(); K['baldir' + i].quaternion.copy(ters).multiply(ka);
      cevir(Eq, 0, P['aw' + i], P['ap' + i], 'YZX'); ters.copy(ka).invert(); K['ayak' + i].quaternion.copy(ters).multiply(Eq); K['burun' + i].quaternion.setFromAxisAngle(Ev.set(0, 0, 1), P['ab' + i]);
    });
    cevir(Eq, P.gx, P.gy, P.gz); gq.copy(kq).multiply(Eq); K.govde.quaternion.copy(Eq); gp.set(0, YER.govde.y - KALCA, 0).applyQuaternion(kq).add(kp); K.govde.scale.set(1 + 0.006 * Math.sin(t * 1.9 + this.tohum), 1, 1 + 0.004 * Math.sin(t * 1.9 + this.tohum));
    let by = P.by, bz = P.bz, ey = 0, ez = 0; if (bak) { this.updateWorldMatrix(true, false); this.worldToLocal(Ev.copy(bak)); const uy = Math.hypot(Ev.x, Ev.z), ya = Math.atan2(-Ev.z, Ev.x), yk = Math.atan2(Ev.y - 1.18, Math.max(0.6, uy)), bw = yumusak(2.85, 1.7, Math.abs(ya)) * yumusak(0.10, 0.75, uy); by = karis(P.by, 1.15 * Math.tanh((ya * 0.82) / 1.15), bw); bz = karis(P.bz, P.bz * 0.45 + 0.52 * Math.tanh((yk * 0.75) / 0.52), bw); ey = sinirla(ya - by, -0.5, 0.5) * bw; ez = sinirla(yk - bz, -0.5, 0.5) * bw; } this.bakis = [ey, ez];
    cevir(bq, P.bx, by, bz); cevir(Eq2, 0, 0, 0); Eq2.slerp(gq, 0.22); bq.premultiply(Eq2); ters.copy(gq).invert(); K.bas.quaternion.copy(ters).multiply(bq); const ant = 0.05 * Math.sin(t * 5.2 + this.tohum) + P.zip * 0.5 * Math.sin(t * 19) + P.an; K.anten.rotation.set(0.04 * Math.sin(t * 4.1 + this.tohum), 0, ant * 0.6);
    YON.forEach((s, i) => {
      const u = K['ust' + i]; omz.set(0, OMUZ[1] - YER.govde.y + P.om, s * OMUZ[2]); u.position.copy(omz); hdf.set(P['ex' + i], P['ey' + i], P['ez' + i]).add(omz); kut.set(P['px' + i], P['py' + i], P['pz' + i]);
      if (P.diz > 0) { Ew.copy(i ? dz1 : dz0); Ew.x += 0.055; Ew.y += 0.055; Ew.z += s * 0.012; Ew.sub(gp).applyQuaternion(ters.copy(gq).invert()); hdf.lerp(Ew, P.diz); }
      const uk = 1 + P['uz' + i]; eklem(omz, hdf, KOL1, KOL2 * uk, kut, orta); K['alt' + i].scale.y = uk; const ek = P['ek' + i]; K['el' + i].scale.set(ek, ek / uk, ek); yonelt(ku, uz.copy(omz).sub(orta), -1); u.quaternion.copy(ku); yonelt(ka, uz.copy(orta).sub(hdf), -1); ters.copy(ku).invert(); K['alt' + i].quaternion.copy(ters).multiply(ka);
      K['el' + i].quaternion.setFromAxisAngle(Ev.set(0, 1, 0), s * P['bu' + i]); const kv = P['yu' + i]; K['parmak' + i].quaternion.setFromAxisAngle(Ev.set(1, 0, 0), s * karis(0.12, 2.05, kv));
    });
    const zm = this.kok.position.y; YON.forEach((s, i) => { const y = P['ay' + i] - BILEK + Math.max(0, zm), k = 1 / (1 + y * 7), u = i ? this.golge.material.uniforms.uB.value : this.golge.material.uniforms.uA.value; Ev.set(P['ax' + i] + 0.045 * Math.cos(P['aw' + i]), P['ay' + i], P['az' + i]).applyQuaternion(this.kok.quaternion).add(this.kok.position); u.set(Ev.x, Ev.z, 1 + y * 1.4, 0.72 * k * k); });
    Ev.copy(kp).applyQuaternion(this.kok.quaternion).add(this.kok.position); this.golge.material.uniforms.uG.value.set(Ev.x, Ev.z, 1, 0.34 / (1 + Math.max(0, Ev.y - 0.25) * 0.9) * karis(1.5, 1, yumusak(0.15, 0.45, Ev.y)));
  }
  #yuz(P, t, { goz, sevinc, uzgun, saskin, hazir, vurus, elde, dalis }) {
    const u = this.cam.material.uniforms, n = this.tohum, i0 = Math.floor((t + n * 1.7) / 3.3), kb = i0 * 3.3 - n * 1.7 + 0.5 + 2.2 * gurultu(i0, n), k = Math.exp(-(((t - kb) / 0.070) ** 2)), w = u.uIfade.value; let a = [sevinc, uzgun, saskin, Math.max(hazir * 0.9, vurus ? yumusak(-0.22, -0.1, vurus.gecen) * (1 - yumusak(0.2, 0.5, vurus.gecen)) : 0, dalis ? 1 : 0)];
    if (goz) a = ['sevinc', 'uzgun', 'saskin', 'odak'].map((x) => (x === goz ? 1 : 0)); w.set(...a.map((x) => sinirla(x))); u.uDamla.value = this.no % 2 === 0 ? yumusak(0.6, 1, w.y) : 0; u.uKirp.value = sinirla(k * (1 - w.x) * (1 - 0.8 * w.z)); u.uZaman.value = t; const [ey, ez] = this.bakis || [0, 0]; u.uBak.value.set(sinirla(ey * 0.09 + 0.006 * dalga(t * 0.7, n + 2), -0.035, 0.035), sinirla(ez * 0.07, -0.028, 0.028) - 0.012 * w.y);
  }
  #yer(ad, v, x = 0, y = 0, z = 0) { this.updateWorldMatrix(true, true); return v.set(x, y, z).applyMatrix4(this.kemik[ad].matrixWorld); }
  bas(v = V()) { return this.#yer('bas', v, 0, KASK.y - YER.bas.y, 0); }
  el(v = V(), yan = 0) { if (yan) return this.#yer(yan > 0 ? 'el0' : 'el1', v, 0, -0.06, 0); this.#yer('el0', v, 0, -0.062, 0); return v.add(this.#yer('el1', V(), 0, -0.062, 0)).multiplyScalar(0.5); }
  ayak(v = V(), yan = this.vurAyak || 1) { return this.#yer(yan > 0 ? 'ayak0' : 'ayak1', v, 0.17, -0.055, 0); }
}
