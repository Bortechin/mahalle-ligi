import { THREE, TAU, karis, sinirla, yumusak, aciFark, gurultu, boya, parca, resimDoku, tuvalDoku } from './stil.js';
import { Cocuk } from './cocuk.js';
import { Top, Araba, Teyze, Anne } from './esya.js';

const HZ = 60, DT = 1 / HZ, G = 9.81, YER = 0.17, EK = 10 * HZ;
const ARA = { gol: 3.4, korner: 1.2, aut: 1, penalti: 1.6, teyze: 2.6, kesti: 4 }, BEKLE = { gol: 1.1, korner: 0.8, aut: 0.6, penalti: 1.8, teyze: 0.7, kesti: 0.7 };
const DONUS = { aut: [0.62, 0.18], korner: [0.75, 0.2], penalti: [1.0, 0.85], gol: [1.5, 0.22] };
const VURUSLAR = new Set(['vurus', 'sut', 'penaltiVurus']);
const HAVUZ = new Map();
const ortak = (ad, f) => { if (!HAVUZ.has(ad)) HAVUZ.set(ad, f()); return HAVUZ.get(ad); }, cocukAl = (takim, no, k) => ortak(`${takim}-${no}-${k}`, () => new Cocuk({ takim, no, kaleci: no === 0 }));

function gauss(d, s) {
  const r = Math.ceil(s * 3), k = new Float32Array(r + 1), n = d.length, c = new Float32Array(n); let u = 0;
  for (let i = 0; i <= r; i++) { k[i] = Math.exp(-0.5 * (i / s) ** 2); u += i ? 2 * k[i] : k[i]; } for (let i = 0; i <= r; i++) k[i] /= u;
  for (let i = 0; i < n; i++) { let v = d[i] * k[0]; for (let j = 1; j <= r; j++) v += k[j] * (d[i - j < 0 ? 0 : i - j] + d[i + j >= n ? n - 1 : i + j]); c[i] = v; }
  return c;
}
const oku = (d, f) => { const n = d.length - 1, i = f <= 0 ? 0 : f >= n ? n - 1 : Math.floor(f), u = sinirla(f - i); return d[i] + (d[i + 1] - d[i]) * u; };
const ESIK = 0.035;
const kivrik = (d, f) => {
  const n = d.length - 1, i = f <= 0 ? 0 : f >= n ? n - 1 : Math.floor(f), u = sinirla(f - i), a = d[i > 0 ? i - 1 : 0], b = d[i], c = d[i + 1], e = d[i + 2 > n ? n : i + 2], o = c - b;
  const p = Math.abs(o - (b - a)) > ESIK ? o : (c - a) / 2, q = Math.abs(e - c - o) > ESIK ? o : (e - b) / 2, u2 = u * u, u3 = u2 * u;
  return b * (2 * u3 - 3 * u2 + 1) + p * (u3 - 2 * u2 + u) + c * (3 * u2 - 2 * u3) + q * (u3 - u2);
};
const yumKis = (x, s, y) => { const a = Math.abs(x), b = s - y; return a <= b ? x : Math.sign(x) * (b + y * Math.tanh((a - b) / y)); }, yumArti = (x, y) => (x >= y ? x : x <= -y ? 0 : (x + y) ** 2 / (4 * y));
const an = (i) => (i + 1) * DT, sira = (t) => t * HZ - 1;
const kapi = (t, a, b, gir = 0.3, cik = 0.4) => yumusak(a, a + gir, t) * (1 - yumusak(b, b + cik, t));

export async function macYukle(adres) {
  const k = adres.replace(/\.(json|bin)$/, ''), [j, b] = await Promise.all([fetch(k + '.json').then((r) => r.json()), fetch(k + '.bin').then((r) => r.arrayBuffer())]);
  return { ...j, takimlar: j.takimlar.map((a) => (a === 'bizim-mahalle' ? 'mahalle' : a)), iz: new Float32Array(b), sure: j.tik / j.hz };
}

class Kapi extends THREE.Group {
  static async kur(yer) {
    const o = new Kapi(), g = 1.574, b = 2.70, d = await resimDoku('v02-2a-cephe-teyze.webp'), k = new THREE.BoxGeometry(g, b, 0.05).translate(g / 2, b / 2, 0), u = k.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, karis(662 / 1536, 874 / 1536, u.getX(i)), karis(0, 364 / 1024, u.getY(i)));
    const ic = tuvalDoku(128, 220, (c, G, B) => { const q = c.createLinearGradient(0, 0, 0, B); q.addColorStop(0, '#7a3a1e'); q.addColorStop(0.45, '#ffb257'); q.addColorStop(1, '#8f4a26'); c.fillStyle = q; c.fillRect(0, 0, G, B); const r = c.createRadialGradient(64, 78, 4, 64, 78, 92); r.addColorStop(0, 'rgba(255,244,205,.95)'); r.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = r; c.fillRect(0, 0, G, B); c.fillStyle = 'rgba(70,24,24,.55)'; c.fillRect(0, 0, 12, B); c.fillRect(G - 12, 0, 12, B); c.fillStyle = '#5a2a22'; c.fillRect(0, B - 26, G, 26); c.fillStyle = 'rgba(255,205,130,.35)'; c.fillRect(30, B - 26, 68, 26); });
    o.ic = new THREE.Mesh(new THREE.PlaneGeometry(g, b), new THREE.MeshBasicMaterial({ map: ic })); o.ic.position.set(0, b / 2, 0.012); o.kanat = parca(k, boya({ doku: d, kenar: 0.3 }), { cizgi: 1.6 }); o.kanat.position.set(-g / 2, 0, 0.045); o.add(o.ic, o.kanat); o.position.set(yer.x, 0, yer.z - 0.198); o.ac(0); return o;
  }
  ac(a) { this.visible = a > 0.002; this.kanat.rotation.y = -1.85 * yumusak(0, 1, a); this.ic.material.color.setScalar(karis(0.5, 1.5, a)); }
}

export class MacIzle extends THREE.Group {
  static async kur(mac, { mahalle = null, ayna = false } = {}) {
    const o = new MacIzle(mac, mahalle, ayna); [o.teyze, o.kapi, ...o.anne] = await Promise.all([ortak('teyze', () => Teyze.kur()), ortak('kapi', () => Kapi.kur(o.nokta.kapilar[0])), ortak('anne0', () => Anne.kur(0)), ortak('anne1', () => Anne.kur(1))]); o.esya.push(o.teyze, o.kapi, ...o.anne);
    o.anne.forEach((a, i) => { const p = o.nokta.pencereler[i]; a.position.set(p.konum.x, p.konum.y - (p.b || 1.6) / 2 - (a.alt || 0) + 0.02, p.konum.z); a.visible = false; }); o.anneYer = o.anne.map((a) => a.position.clone()); return o;
  }
  constructor(mac, mahalle, ayna) {
    super(); this.mac = mac; this.mahalle = mahalle; this.ayna = ayna; this.s = ayna ? 1 : -1; this.n = mac.tik + EK;
    this.nokta = mahalle?.noktalar || { balkon: { x0: 3, x1: 13, yer: 3.05, korkuluk: 3.95, z: -9.45 }, pencereler: [{ konum: new THREE.Vector3(-6.4, 5.2, -10.1) }, { konum: new THREE.Vector3(17, 5.2, -10.1) }], kapilar: [new THREE.Vector3(8, 0.12, -10.2), new THREE.Vector3(-8.2, 0.12, -10.2)] };
    this.olaylar = mac.olaylar.map((o) => ({ ...o, i: Math.round(o.t * HZ) - 1, an: {} })); this.toplar = { mesin: ortak('mesin', () => new Top('mesin')), plastik: ortak('plastik', () => new Top('plastik')) }; this.yarim = ortak('yarim', () => new Top('mesin')); this.yarim.kesik(1); this.yarim.visible = false; this.topKonum = new THREE.Vector3(); this.esya = [this.toplar.mesin, this.toplar.plastik, this.yarim];
    this.arabalar = this.olaylar.filter((o) => o.tur === 'araba').map((o, i) => { const a = ortak(`araba-${o.arac}-${i}`, () => new Araba({ tur: o.arac, renk: ['#d8cdb2', '#7fa7b8', '#c4574a'][(o.arac + i) % 3] })); a.visible = false; this.esya.push(a); return { o, a }; });
    this.#oku(); this.cocuklar = this.p.map((p) => cocukAl(mac.takimlar[p.k], p.id, mac.takimlar[0] === mac.takimlar[1] ? p.k : 0)); this.#topYolu(); this.#oyuncuYolu(); this.#temaslar(); this.#yonler(); this.#elden(); this.#yuvarla(); this.#kameraYolu(); this.#teyzeYolu();
    this.kesen = this.olaylar.find((o) => o.tur === 'kesti' && o.an.keser);
  }

  #oku() {
    const { mac, n, s } = this, E = mac.en, iz = mac.iz, son = mac.tik - 1, d = () => new Float32Array(n), X = (this.X = d()), Y = (this.Y = d()), Z = (this.Z = d()); this.tut = new Int8Array(n).fill(-1);
    this.ham = (i, k) => iz[(i < 0 ? 0 : i > son ? son : i) * E + k];
    for (let i = 0; i < n; i++) { X[i] = this.ham(i, 0); const h = this.ham(i, 2); Y[i] = (h < -5 ? 0.11 : h) + 0.06; Z[i] = s * this.ham(i, 1); }
    this.p = Array.from({ length: 8 }, (_, o) => { const x = d(), z = d(), b = 4 + o * 5; for (let i = 0; i < n; i++) { x[i] = this.ham(i, b); z[i] = s * this.ham(i, b + 1); if (i <= son && this.ham(i, b + 4) === 3) this.tut[i] = o; } return { o, k: o >> 2, id: o & 3, x, z, eve: Infinity, son: Infinity, vur: [], dal: [], duygu: [], bakis: [], kafa: [] }; });
    this.elde = this.p.map(() => []); for (let i = 1; i <= son; i++) { const a = this.tut[i - 1], b = this.tut[i]; if (a !== b) { if (a >= 0) this.elde[a].at(-1)[1] = i - 1; if (b >= 0) this.elde[b].push([i, son]); } }
  }
  #yaz(i, x, y, z) { if (i >= 0 && i < this.n) { this.X[i] = x; this.Y[i] = y; this.Z[i] = z; } }
  #ucur(i0, i1, a, b, us = 1) { const T = Math.max(1, i1 - i0) * DT, vy = (b[1] - a[1]) / T + 0.5 * G * T; for (let i = i0; i <= i1; i++) { const q = (i - i0) * DT, u = q / T; this.#yaz(i, karis(a[0], b[0], u), a[1] + vy * q - 0.5 * G * q * q, karis(a[2], b[2], u ** us)); } return i1; }
  #dursun(i0, i1, p) { for (let i = i0; i <= i1; i++) this.#yaz(i, ...p); }
  #serbest(i0, i1, p, v, { yer = YER, yol = 6, sek = 0.5 } = {}) {
    const q = [...p], w = [...v], f = Math.exp(-DT / Math.max(0.12, yol / Math.max(Math.hypot(w[0], w[2]), 0.5)));
    for (let i = i0; i <= i1; i++) { this.#yaz(i, ...q); w[1] -= G * DT; w[0] *= f; w[2] *= f; q[0] += w[0] * DT; q[1] += w[1] * DT; q[2] += w[2] * DT; if (q[1] < yer) { q[1] = yer; w[1] = w[1] < -0.8 ? -w[1] * sek : 0; } } return q;
  }
  #yer(i) { return [this.X[i], this.Y[i], this.Z[i]]; }

  #topYolu() {
    const { n, s, mac, X, Y, Z } = this, B = this.nokta.balkon, son = mac.tik - 1; this.isler = []; this.gizli = []; this.plastik = Infinity;
    for (const [o, l] of this.elde.entries()) for (const [a] of l) { const p = this.#yer(a - 1), x = this.p[o].x, z = this.p[o].z; for (let i = a; i < Math.min(a + 9, n); i++) { const u = yumusak(a - 1, a + 9, i); this.#yaz(i, karis(p[0], X[i], u), karis(p[1], Y[i], u), karis(p[2], Z[i], u)); } }
    this.birak = this.elde.map((l) => l.map(([, b]) => { const e = this.olaylar.find((o) => VURUSLAR.has(o.tur) && o.i >= b && o.i <= b + 2); if (!e) return b; const q = this.#yer(b - 13), r = [e.x, 0.44, s * e.y]; for (let i = b - 13; i < e.i; i++) { const u = (i - b + 13) / (e.i - b + 13), k = u * u; this.#yaz(i, karis(q[0], r[0], u), karis(q[1], r[1], k), karis(q[2], r[2], u)); } for (let i = e.i; i < e.i + 20; i++) Y[i] -= 0.50 * (1 - yumusak(e.i - 1, e.i + 20, i)); return b - 16; }));
    for (const o of this.olaylar) if (o.tur === 'sekti' && !this.olaylar.some((e) => (e.tur === 'teyze' || e.tur === 'kesti') && e.s === o.s && e.i >= o.i && e.i - o.i < 80)) { const a = o.i - 3, y = Y[a]; for (let i = a; i < o.i + 7; i++) Y[i] = karis(y, Y[i], yumusak(a, o.i + 7, i)); }
    for (const o of this.olaylar) {
      if (o.tur === 'araba') {
        const a = o.i - 9, b = o.i + 18, T = b - a, p = this.#yer(a), q = this.#yer(b), h = (d, i) => d[i] - d[i - 1], m = [h(X, a), 0, h(Z, a)], w = [h(X, b), 0, h(Z, b)]; let y = p[1], v = h(Y, a);
        for (let i = a; i <= o.i + 70; i++) { const u = (i - a) / T, u2 = u * u, u3 = u2 * u, e = (k) => p[k] * (2 * u3 - 3 * u2 + 1) + m[k] * T * (u3 - 2 * u2 + u) + q[k] * (3 * u2 - 2 * u3) + w[k] * T * (u3 - u2); this.#yaz(i, i <= b ? e(0) : X[i], y, i <= b ? e(2) : Z[i]); v -= G * DT * DT; y += v; if (y < YER) { y = YER; v = v < -0.014 ? -v * 0.5 : 0; } } continue;
      }
      if (!ARA[o.tur]) continue; const i0 = o.i; let iD = i0 + Math.round(ARA[o.tur] * HZ); for (let i = iD - 5; i <= iD + 8; i++) if (i > i0 + 5 && i <= son && Math.hypot(this.ham(i, 0) - this.ham(i - 1, 0), this.ham(i, 1) - this.ham(i - 1, 1)) > 0.2) { iD = i; break; }
      const iC = Math.min(n - 1, iD + Math.round(BEKLE[o.tur] * HZ)), bitti = iD > son, h = [this.ham(iD, 0), YER, s * this.ham(iD, 1)], yitik = this.ham(i0, 2) < -5, j0 = yitik ? i0 - 1 : i0, v = [(X[j0] - X[j0 - 1]) * HZ, (Y[j0] - Y[j0 - 1]) * HZ, (Z[j0] - Z[j0 - 1]) * HZ], p = this.#yer(j0).map((q, j) => (yitik ? Math.max(j === 1 ? YER : -99, q + v[j] * DT) : q)); Object.assign(o, { iD, iC }); o.an.oyun = an(iC);
      const geri = (iF, T, pay, a) => { const iN = iC - Math.round(pay * HZ), iH = iN - 13, L = Math.hypot(h[0] - a[0], h[2] - a[2]) || 1, e = Math.min(0.35, L * 0.1), y = [h[0] - ((h[0] - a[0]) / L) * e, YER, h[2] - ((h[2] - a[2]) / L) * e]; this.#ucur(iH - Math.round(T * HZ), iH, a, y); this.#ucur(iH, iN, y, h); this.#dursun(iN, iC, h); o.an.iner = an(iH); };
      if (o.tur === 'teyze' || o.tur === 'kesti') {
        const kuzey = o.s * s < 0, q = this.olaylar.findLast((e) => e.tur === 'sekti' && e.s === o.s && e.i <= i0 && i0 - e.i < 80); let iL = q ? q.i - 1 : i0; if (!q) while (iL > 1 && Math.abs(Z[iL]) > 6.85) iL--;
        const a = this.#yer(iL), bx = sinirla(a[0] + sinirla(p[0] - a[0], -2.4, 2.4), B.x0 + 0.8, B.x1 - 0.8), balkonda = kuzey && Math.abs(bx - a[0]) < 6, kes = o.tur === 'kesti';
        const b = balkonda ? [bx, B.yer + YER, B.z + 0.18] : [a[0] + sinirla(p[0] - a[0], -2.4, 2.4), kuzey ? 0.29 : YER, kuzey ? -9.6 : 9.4], tepe = balkonda ? 4.9 : 3.0, T = Math.sqrt((2 * (tepe - a[1])) / G) + Math.sqrt((2 * (tepe - b[1])) / G), iK = iL + Math.round(T * HZ);
        this.#ucur(iL, iK, a, b, balkonda ? 1 : 1.18); const c = [b[0] + 0.12, b[1], b[2] + (balkonda ? 0.09 : 0.3)], d = [c[0] + 0.05, b[1], c[2] + 0.03]; this.#ucur(iK, iK + 16, b, c); this.#ucur(iK + 16, iK + 26, c, d); this.#dursun(iK + 26, iC, d);
        o.balkonda = balkonda; Object.assign(o.an, { firlar: an(iL), konar: an(iK) }); const iH = iC - 18;
        if (balkonda) {
          const iA = iK + 22, iF = iH - 54, x = b[0] + (b[0] < 8 ? 0.34 : -0.34), el = kes ? [x, B.yer + 1.36, B.z + 0.3] : [x + 0.013, B.yer + 1.54, B.z + 0.16]; o.an.alir = an(iA); o.an.atar = an(iF); this.gizli.push([an(iA), an(kes ? iF - 20 : iF)]); const a0 = kes ? iF - 20 : iA; for (let i = iA; i < iF; i++) { const u = yumusak(a0, kes ? iF : iA + 22, i), w = kes ? [x, B.yer + YER, B.z + 0.4] : d; this.#yaz(i, karis(w[0], el[0], u), karis(w[1], el[1], u), karis(w[2], el[2], u)); } geri(iF, 54 / HZ, 5 / HZ, el); const is = { o, x, t0: o.an.firlar, t1: an(iC) };
          if (kes) { const iY = iA + Math.round((iF - iA) * 0.42), iU = iF - 44; Object.assign(o.an, { keser: an(iY), duser: an(iU) }); this.plastik = an(iA); is.y0 = [x, B.yer + 1.28, B.z + 0.36]; is.y1 = [x - 0.42, 0.12, -6.70]; } this.isler.push(is);
        } else { const T = 1.25; this.#dursun(iK + 26, iH - 75, d); geri(iH - 75, T, 5 / HZ, [d[0], d[1] + 0.25, d[2]]); if (kes) this.plastik = an(iK + 26); }
        continue;
      }
      const [T, pay] = DONUS[o.tur], iF = iC - Math.round((T + pay) * HZ) - 13, u = Math.hypot(v[0], v[2]), e = this.#serbest(i0, bitti ? n - 1 : iF, p, v, { yol: sinirla(u * 0.42, 1.6, o.tur === 'gol' ? 6.6 : 5.2) }); if (bitti) continue;
      o.dur = this.#yer(iF); o.an.donus = an(iF); o.iF = iF; geri(iF, T, pay, o.dur);
    }
    this.#dik();
  }

  #dik() {
    const { n, X, Y, Z, gizli } = this, W = 9; for (let i = 2; i < n; i++) {
      const f = [X, Y, Z].map((d) => d[i] - d[i - 1]); if (Math.hypot(...f) < 0.33 || gizli.some(([a, b]) => an(i) >= a && an(i) <= b + 0.05)) continue; [X, Y, Z].forEach((d, k) => { const J = f[k] - (d[i - 1] - d[i - 2] + d[Math.min(n - 1, i + 1)] - d[i]) / 2; for (let j = 0; j < W; j++) { const w = 0.5 * J * (1 - yumusak(0, W, j + 0.5)); if (i - 1 - j >= 0) d[i - 1 - j] += w; if (i + j < n) d[i + j] -= w; } });
    } for (let i = 0; i < n; i++) if (Y[i] < YER) Y[i] = YER;
  }

  #yolla(p, i0, i1, ara, son = null) {
    const { x, z } = p, n = this.n, h = (d, i) => (d[Math.min(n - 1, i + 2)] - d[Math.max(0, i - 2)]) / 4, K = [[i0, x[i0], z[i0], h(x, i0), h(z, i0)], ...ara.map((q) => [Math.round(q[0]), q[1], q[2], 0, 0]), son ? [i1, son[0], son[1], 0, 0] : [i1, x[i1], z[i1], h(x, i1), h(z, i1)]].filter((q, j, l) => !j || q[0] > l[j - 1][0]);
    for (let j = 1; j + 1 < K.length; j++) { const [a, b, c] = [K[j - 1], K[j], K[j + 1]], u = Math.hypot(b[1] - a[1], b[2] - a[2]), v = Math.hypot(c[1] - b[1], c[2] - b[2]); if (u < 0.2 || v < 0.2) continue; for (const e of [1, 2]) b[e + 2] = 0.5 * ((b[e] - a[e]) / (b[0] - a[0]) + (c[e] - b[e]) / (c[0] - b[0])); }
    const X = x.slice(i0, i1 + 1), Q = z.slice(i0, i1 + 1); for (let j = 0; j + 1 < K.length; j++) { const a = K[j], b = K[j + 1], T = b[0] - a[0]; for (let i = Math.max(a[0], i0); i <= Math.min(b[0], i1); i++) { const u = (i - a[0]) / T, u2 = u * u, u3 = u2 * u, A = 2 * u3 - 3 * u2 + 1, M = (u3 - 2 * u2 + u) * T, C = 3 * u2 - 2 * u3, N = (u3 - u2) * T; X[i - i0] = A * a[1] + M * a[3] + C * b[1] + N * b[3]; Q[i - i0] = A * a[2] + M * a[4] + C * b[2] + N * b[4]; } }
    x.set(X, i0); z.set(Q, i0); if (son) for (let i = i1 + 1; i < n; i++) { x[i] = son[0]; z[i] = son[1]; }
  }
  #eveYol(p, i0) { const [vx, vz] = this.#hizi(p, i0), x = p.x[i0] + vx * 0.3, z = p.z[i0] + vz * 0.3, kp = this.nokta.kapilar, j = Math.abs(x - 8) < Math.abs(x + 8.2) ? 0 : 1, gx = j ? -8.2 : 8, D = kp[j], N = [[x, z], [gx, -6.2], [gx, -8.9], [D.x, D.z + 0.1], [D.x, D.z - (j ? 2.2 : 0.75)]], u = N.map((q, i) => (i ? Math.hypot(q[0] - N[i - 1][0], q[1] - N[i - 1][1]) : 0)); return { x, z, j, N, u, L: u.reduce((a, b) => a + b, 0) }; }
  #hizi(p, i) { const a = Math.max(0, i - 2), b = Math.min(this.n - 1, i + 2); return [((p.x[b] - p.x[a]) / (b - a)) * HZ, ((p.z[b] - p.z[a]) / (b - a)) * HZ]; }

  #oyuncuYolu() {
    const { n, mac, p: P } = this, son = mac.tik - 1;
    for (const p of P) { const j = 84, [vx, vz] = this.#hizi(p, j), x = p.x[j], z = p.z[j]; for (let i = 0; i < j; i++) { const u = (j - i) * DT, g = 0.38 * (1 - Math.exp(-u / 0.38)); p.x[i] = x - vx * g; p.z[i] = z - vz * g; } }
    for (const p of P) { const [vx, vz] = this.#hizi(p, son - 2), x = p.x[son], z = p.z[son]; for (let i = son + 1; i < n; i++) { const g = 0.3 * (1 - Math.exp(-((i - son) * DT) / 0.3)); p.x[i] = x + vx * g; p.z[i] = z + vz * g; } }
    for (const o of this.olaylar) {
      const i0 = o.i, uygun = (p) => p.eve > i0;
      if (o.tur === 'gol' && o.iC < n - 1 && o.dur) {
        const g = o.k, sx = Math.sign(this.X[i0]), i1 = o.iC + 14, T = P.filter((p) => p.k === g && uygun(p)), at = T.find((p) => p.id === o.id) || T.find((p) => p.id), C = [sx * 12.4, 4.0]; o.atan = at;
        const kos = (p, h, gecik) => {
          const E = [p.x[i1], p.z[i1]], q = [p.x[i0], p.z[i0]], sure = (k) => { const y = [karis(q[0], h[0], k), karis(q[1], h[1], k)]; return [y, (Math.hypot(y[0] - q[0], y[1] - q[1]) / 4.9) * HZ, Math.max(56, (Math.hypot(E[0] - y[0], E[1] - y[1]) / 4.8) * HZ)]; }; let k = 1, r = sure(1); while (k > 0 && gecik + r[1] + r[2] + 30 > i1 - i0) r = sure((k -= 0.05));
          p.duygu.push({ tur: 'sevinc', a: an(i0) + 0.12, b: an(k > 0 ? i1 - r[2] : o.iD) - 0.1 }); if (k <= 0) return h; const v = i0 + gecik + r[1], don = i1 - r[2]; this.#yolla(p, i0 + 2, i1, [[v, ...r[0]], [don, ...r[0]]]); p.bakis.push({ a: v - 14, b: don, aci: -Math.PI / 2 + (gurultu(p.o, i0) - 0.5) * 0.7 }); return r[0];
        };
        const m = kos(at, C, 6); T.filter((p) => p !== at && p.id).forEach((p, j) => { const a = 0.5 + j * 2.4 + Math.PI * (sx > 0 ? 0.9 : 0); kos(p, [m[0] + Math.cos(a) * 1.0, m[1] + Math.sin(a) * 0.62], 14 + j * 8); }); const kl = T.find((p) => !p.id); if (kl && kl !== at) kl.duygu.push({ tur: 'sevinc', a: an(i0) + 0.35, b: an(o.iD) - 0.4 });
        const Y = P.filter((p) => p.k !== g && uygun(p)), getiren = Y.reduce((a, p) => (!a || Math.hypot(p.x[i0] - o.dur[0], p.z[i0] - o.dur[2]) < Math.hypot(a.x[i0] - o.dur[0], a.z[i0] - o.dur[2]) ? p : a), null); o.getiren = getiren;
        for (const p of Y) {
          const [vx, vz] = this.#hizi(p, i0), x = p.x[i0] + vx * 0.26, z = p.z[i0] + vz * 0.26, w = 26 + gurultu(p.o, i0) * 22; p.duygu.push({ tur: 'uzgun', a: an(i0) + 0.3, b: an(o.iD) + 0.1 });
          if (p === getiren) { const R = [o.dur[0] + sx * 0.46, o.dur[2]], ky = z >= o.dur[2] ? 1 : -1, W = [o.dur[0] - sx * 0.05, o.dur[2] + ky * 0.8], iV = o.iF, bek = sinirla(iV - 24 - (Math.hypot(W[0] - x, W[1] - z) / 3.8) * HZ, i0 + 30, i0 + 74); this.#yolla(p, i0 + 2, i1, [[i0 + 26, x, z], [bek, x, z], [iV - 22, ...W], [iV - 5, ...R], [iV + 18, R[0] - sx * 0.75, R[1]]]); p.vur.push({ t: an(iV + 1), guc: 0.85, hava: 0.7, x: o.dur[0], z: o.dur[2] }); } else this.#yolla(p, i0 + 2, i1, [[i0 + w, x, z], [i0 + w + 62, x, z]]);
        }
      }
      if (o.tur === 'anne') {
        const p = P[o.k * 4 + o.id]; if (!uygun(p) || p.eve < Infinity) continue; p.eve = i0; const { x, z, j, N, u, L } = this.#eveYol(p, i0), pn = this.nokta.pencereler, once = this.olaylar.filter((e) => e.tur === 'anne' && e.i < i0 && i0 - e.i < 500).map((e) => e.pencere); let w = Math.abs(pn[0].konum.x - x) < Math.abs(pn[1].konum.x - x) ? 0 : 1; if (once.includes(w)) w = 1 - w; o.pencere = w;
        const dur = 98, es = this.olaylar.find((e) => e.tur === 'anne' && e !== o && Math.abs(e.i - i0) < 420 && P[e.k * 4 + e.id] !== p), eL = es ? this.#eveYol(P[es.k * 4 + es.id], es.i) : null; let sure = sinirla(L / 1.2, 2.6, 7.3) * HZ, c = 0; if (eL && eL.j === j && (eL.L > L || (eL.L === L && es.i > i0))) sure = Math.min(sure, es.i + dur + sinirla(eL.L / 1.2, 2.6, 7.3) * HZ - 105 - i0 - dur); const i1 = Math.round(i0 + dur + sure);
        this.#yolla(p, i0, i1, [[i0 + 36, x, z], [i0 + dur, x, z], ...N.slice(1, -1).map((q, i) => { c += u[i + 1]; return [i0 + dur + (c / L) * sure, ...q]; })], N[4]); p.son = i1; const e = pn[w].konum; p.bakis.push({ a: i0 + 18, b: i0 + dur + 6, nokta: [e.x, e.y, e.z] }); p.pencere = e; o.kapi = j; Object.assign(o.an, { acar: an(i0) - 0.35, durur: an(i0 + 36), yurur: an(i0 + dur), girer: an(i1) });
      }
      if (o.tur === 'bitti') {
        const T = P.filter((p) => uygun(p)), K = o.kazanan, W = T.filter((p) => p.k === K && p.id), cx = sinirla(W.reduce((a, p) => a + p.x[son], 0) / (W.length || 1), -8, 8);
        W.forEach((p, j) => { const a = 0.4 + (j * TAU) / W.length, h = [cx + Math.cos(a) * 0.95, 2.6 + Math.sin(a) * 0.7], d = Math.hypot(h[0] - p.x[son], h[1] - p.z[son]), v = Math.min(son + 14 + (d / 4.6) * HZ, n - 60); this.#yolla(p, son - 1, n - 1, [[v, ...h]], h); p.bakis.push({ a: v - 12, b: n, aci: -Math.PI / 2 + (gurultu(j, 5) - 0.5) * 0.9 }); });
        for (const p of T) p.duygu.push({ tur: p.k === K ? 'sevinc' : 'uzgun', a: an(son) + 0.15 + 0.3 * gurultu(p.o, 9), b: 1e9 });
      }
      if (o.id !== undefined && o.id !== null && o.k !== undefined) {
        const p = P[o.k * 4 + o.id]; if (VURUSLAR.has(o.tur)) p.vur.push({ t: o.t, guc: o.guc, hava: o.hava, x: o.x, z: this.s * o.y, tutan: this.tut[Math.max(0, i0 - 1)] === p.o }); if (o.tur === 'kafa') p.kafa.push(o.t);
        if (o.tur === 'kurtaris' || o.tur === 'celdi') p.dal.push({ i: Math.max(1, i0 - 1), cel: o.tur === 'celdi' }); if (o.tur === 'aut' || o.tur === 'ustten') p.duygu.push({ tur: 'uzgun', a: o.t + 0.25, b: o.t + 1.2, guc: 0.6 });
      }
    }
    for (const p of P) { p.x = gauss(p.x, 2.6); p.z = gauss(p.z, 2.6); p.vur.sort((a, b) => a.t - b.t); }
  }

  #dalisAni(d, tau) { const g = tau - d.tc; return g < 0.1 ? g + d.g : d.g + 0.1 + ((g - 0.1) / (d.son - 0.1)) * (1.35 - d.g); }
  #temaslar() {
    const { n, p: P, X, Y, Z } = this, D = new Float32Array(n), A = new THREE.Vector3(), olcu = new Map(), poz = (ad, f) => { if (!olcu.has(ad)) { const c = this.cocuklar[0]; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.oyna({ t: 0, ...f[0] }); c.updateMatrixWorld(true); f[1](c); olcu.set(ad, [A.x, A.y, A.z]); } return olcu.get(ad); };
    const ayakta = (v) => { const h = Math.round(v.hava * 10) / 10; return poz(`a${v.ayak}|${h}`, [{ vurus: { gecen: 0, guc: 0.7, ayak: v.ayak, hava: h } }, (c) => c.ayak(A, v.ayak)]); }, elde = (yer, yon, g) => { const y = Math.round(yer * 10) / 10; return poz(`e${y}|${yon}|${g}`, [{ dalis: { gecen: g, yon, yer: y } }, (c) => c.el(A)]); };
    const cek = (p, dx, dz, a, b, c, e, en) => { const u = Math.hypot(dx, dz), k = u > en ? en / u : 1; for (let i = Math.max(0, Math.round(a)); i < Math.min(n, e); i++) { const w = yumusak(a, b, i) * (1 - yumusak(c, e, i)) * k; p.x[i] += dx * w; p.z[i] += dz * w; } };
    for (const p of P) { for (const v of p.vur) { const i = (v.i = sinirla(Math.round(sira(v.t)) - 1, 1, n - 5)), h = Y[i], e = h > 0.24 ? 0.24 + 0.2 * (1 - Math.exp(-(h - 0.24) / 0.45)) : h; v.tur = 'vur'; v.tc = an(i); v.hava ||= 0; v.zip = Math.max(0, e - 0.18); if (e < h) for (let j = Math.max(0, i - 15); j < Math.min(n, i + 22); j++) D[j] = Math.min(D[j], (e - h) * (j <= i ? yumusak(i - 15, i, j) : 1 - yumusak(i, i + 22, j))); } p.dal.sort((a, b) => a.i - b.i); p.dal.forEach((e, j) => { e.tur = 'dal'; e.tc = an(e.i); const o = p.dal[j - 1], r = o && (o.kok || o); if (r && e.tc - r.tc < 0.8 && !p.vur.some((v) => v.i > r.i && v.i < e.i)) e.kok = r; }); p.is = [...p.vur, ...p.dal, ...this.elde[p.o].filter(([a]) => a > 3 && !p.dal.some((e) => Math.abs(e.i - a) < 6)).map(([a]) => ({ tur: 'al', i: a - 1 }))].sort((a, b) => a.i - b.i); }
    for (let i = 0; i < n; i++) if (D[i] < 0) Y[i] = Math.max(YER, Y[i] + D[i]);
    const durak = this.olaylar.filter((o) => o.tur !== 'celdi' && o.tur !== 'anne' && o.tur !== 'gitti').map((o) => o.i - 1).concat(...P.map((p) => p.is.map((e) => e.i))); for (const p of P) for (const e of p.dal) if (e.cel) { const N = Math.min(24, durak.reduce((a, i) => (i > e.i + 1 ? Math.min(a, i) : a), 1e9) - e.i); if (N > 6) for (let j = 1; j < N; j++) { const u = j / N; Y[e.i + j] += 0.40 * (N / 24) * 4 * u * (1 - u); } }
    const hedef = (p, e, j) => {
      const i = e.i, bx = X[i], bz = Z[i]; if (e.tur === 'vur') {
        if (e.aci === undefined) { const u = Math.hypot(X[i + 3] - bx, Z[i + 3] - bz), dx = bx - p.x[i], dz = bz - p.z[i], y = u > 0.05 ? Math.atan2(bz - Z[i + 3], X[i + 3] - bx) : Math.atan2(-dz, dx); e.aci = y + sinirla(aciFark(y, Math.atan2(-dz, dx)), -0.8, 0.8) * yumusak(0.1, 0.4, Math.hypot(dx, dz)); const yan = dx * Math.sin(e.aci) + dz * Math.cos(e.aci), f = aciFark(e.aci, y); e.ayak = Math.abs(yan) > 0.08 ? Math.sign(yan) : f < -0.12 ? -1 : 1; }
        const [fx, fy, fz] = ayakta(e), c = Math.cos(e.aci), q = -Math.sin(e.aci), g = fx + Math.sqrt(Math.max(0.0025, 0.0361 - (Y[i] - fy - e.zip) ** 2)); return [bx - c * g + q * fz, bz - q * g - c * fz];
      }
      if (e.tur === 'al') { const o = Math.max(0, i - 8), dx = X[o] - p.x[i], dz = Z[o] - p.z[i], u = Math.hypot(dx, dz) || 1; return [bx - (dx / u) * 0.3, bz - (dz / u) * 0.3]; }
      if (e.kok) { const r = e.kok, g = Math.round(100 * this.#dalisAni(r, e.tc)) / 100, [x, , z] = elde(r.yer, r.yon, g), c = Math.cos(r.aci), q = -Math.sin(r.aci); return [bx - c * x + q * z, bz - q * x - c * z]; }
      if (e.aci === undefined) {
        const o = Math.max(0, i - 11), sx = Math.sign(p.x[i]) || 1, once = j ? (i - p.is[j - 1].i) * DT : 9; let dx = X[o] - p.x[i], dz = Z[o] - p.z[i]; const u = Math.hypot(dx, dz) || 1; e.aci = Math.atan2(-(dz / u) * 0.7, dx / u - sx * 0.7); const h = Y[i], yan = (bx - p.x[i]) * Math.sin(e.aci) + (bz - p.z[i]) * Math.cos(e.aci), sv = p.vur.find((v) => v.i > e.i + 3), bos = sv ? sv.tc - e.tc - 0.2 : 9;
        e.yer = Math.round(sinirla(1 - (h - 0.57) * 1.63, 0.25, 1) * sinirla(0.55 + bos * 0.7, 0.75, 1) * 10) / 10; e.yon = yan >= 0 ? -1 : 1; let en = 1e9; for (const g of [0.24, 0.27, 0.30, 0.33, 0.36, 0.40, 0.44, 0.50, 0.56]) { if (g > 0.3 && g > once - 0.12) continue; const [, y, z] = elde(e.yer, e.yon, g), m = Math.abs(y - h - 0.03) + 0.3 * Math.abs(yan - z) + 0.25 * Math.max(0, g - 0.4); if (m < en) { en = m; e.g = g; } } e.son = sinirla(bos, 0.42, 1.35 - e.g); for (const f of p.dal) if (f.kok === e) e.son = Math.max(e.son, Math.min(f.tc - e.tc + 0.34, sv ? Math.max(0.42, sv.tc - e.tc - 0.12) : 9));
      }
      const [x, , z] = elde(e.yer, e.yon, e.g), c = Math.cos(e.aci), q = -Math.sin(e.aci); return [bx - c * x + q * z, bz - q * x - c * z];
    };
    const topla = (ikinci) => { for (const p of P) p.is.forEach((e, j) => { const i = e.i, [hx, hz] = hedef(p, e, j), dx = hx - p.x[i], dz = hz - p.z[i], u = Math.hypot(dx, dz), k = ikinci ? 0.62 : 1 + 0.6 * yumusak(0.35, 1.1, u), alt = j ? p.is[j - 1].i + 2 : 0, [a, b, c, d, en] = { vur: [18, 1, 2, 26, 1.05], dal: [30, 3, 14, 66, 1.5], al: [20, 1, 6, 34, 0.5] }[e.tur]; const bas = Math.min(i - b - 1, Math.max(alt, i - a * k)); cek(p, dx, dz, bas, i - b, i + c, i + d * k, Math.min(ikinci ? 0.45 : en, 0.10 + 2.9 * (i - b - bas) * DT)); }); };
    topla(false);
    for (let tur = 0; tur < 2; tur++) { const ix = P.map(() => new Float32Array(n)), iz = P.map(() => new Float32Array(n)); for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const A = P[a], B = P[b], m = Math.min(n, A.son, B.son); for (let i = 0; i < m; i++) { const dx = B.x[i] - A.x[i], dz = B.z[i] - A.z[i], u = Math.hypot(dx, dz); if (u < 0.68 && u > 1e-5) { const f = (0.68 - u) * 0.55 / u; ix[a][i] -= dx * f; iz[a][i] -= dz * f; ix[b][i] += dx * f; iz[b][i] += dz * f; } } } P.forEach((p, a) => { const gx = gauss(ix[a], 5), gz = gauss(iz[a], 5); for (let i = 0; i < n; i++) { p.x[i] += gx[i]; p.z[i] += gz[i]; } }); }
    topla(true); this.elYeri = poz('tut', [{ elde: 1 }, (c) => c.el(A)]);
  }

  #yonler() {
    const { n, p: P, X, Z } = this;
    for (const p of P) {
      const { x, z } = p, C = new Float32Array(n), S = new Float32Array(n), hiz = new Float32Array(n), faz = new Float32Array(n); let f = 0;
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2), vx = ((x[b] - x[a]) / (b - a)) * HZ, vz = ((z[b] - z[a]) / (b - a)) * HZ, v = (hiz[i] = Math.hypot(vx, vz)); f += v * DT; faz[i] = f; let tx = X[i] - x[i], tz = Z[i] - z[i]; const u = Math.hypot(tx, tz) || 1; tx /= u; tz /= u;
        for (const q of p.bakis) if (i >= q.a && i <= q.b) { if (q.nokta) { tx = q.nokta[0] - x[i]; tz = q.nokta[2] - z[i]; const w = Math.hypot(tx, tz) || 1; tx /= w; tz /= w; } else { tx = Math.cos(q.aci); tz = -Math.sin(q.aci); } }
        const w = yumusak(0.45, 1.25, v), k = v || 1; C[i] = karis(tx, vx / k, w); S[i] = karis(tz, vz / k, w);
      }
      for (const e of p.dal) { if (e.kok) continue; const o = p.is.find((q) => q.i > e.i && q.kok !== e), k = o && o.i - e.i < 100 ? Math.max(e.i + 8, o.i - (o.tur === 'dal' ? 26 : 6)) : e.i + Math.round(e.son * 60) + 16; for (let i = Math.max(0, e.i - 26); i < Math.min(n, k + 14); i++) { const w = yumusak(e.i - 26, e.i - 12, i) * (1 - yumusak(k, k + 14, i)); C[i] = karis(C[i], Math.cos(e.aci), w); S[i] = karis(S[i], -Math.sin(e.aci), w); } }
      for (const v of p.vur) { const i0 = v.i; for (let i = Math.max(0, i0 - 16); i < Math.min(n, i0 + 14); i++) { const w = yumusak(i0 - 16, i0 - 5, i) * (1 - yumusak(i0 + 4, i0 + 14, i)) * 0.94; C[i] = karis(C[i], Math.cos(v.aci), w); S[i] = karis(S[i], -Math.sin(v.aci), w); } }
      const c = gauss(C, 2.5), q = gauss(S, 2.5), hd = new Float32Array(n), aci = new Float32Array(n), W = 17, ILERI = 7; let o = Math.atan2(-q[0], c[0]); for (let i = 0; i < n; i++) { if (Math.hypot(c[i], q[i]) > 0.12) o += aciFark(o, Math.atan2(-q[i], c[i])); hd[i] = o; } let y = hd[0], yv = 0; for (let i = 0; i < n; i++) { const g = hd[Math.min(n - 1, i + ILERI)]; for (let j = 0; j < 2; j++) { yv += (W * W * (g - y) - 2 * W * yv) * DT * 0.5; y += yv * DT * 0.5; } aci[i] = y; }
      const don = new Float32Array(n); for (let i = 1; i + 1 < n; i++) don[i] = ((aci[i + 1] - aci[i - 1]) / 2) * HZ; const hz = gauss(hiz, 3), iv = new Float32Array(n); for (let i = 3; i + 3 < n; i++) iv[i] = ((hz[i + 3] - hz[i - 3]) / 6) * HZ; Object.assign(p, { hiz: hz, faz, aci, don: gauss(don, 5), ivme: gauss(iv, 5), kx: gauss(x, 13), kz: gauss(z, 13), ka: gauss(aci, 38) });
    }
  }

  #elden() {
    const [ex, ey, ez] = this.elYeri, { X, Y, Z, n } = this; this.elde.forEach((l, o) => l.forEach(([a, b], j) => {
      const p = this.p[o], r = this.birak[o][j], v = r < b ? p.vur.find((q) => Math.abs(q.i - b) <= 3) : null, el = (i) => { const c = Math.cos(p.aci[i]), q = -Math.sin(p.aci[i]); return [p.x[i] + c * ex - q * ez, ey, p.z[i] + q * ex + c * ez]; }, son = v ? r : b;
      for (let i = Math.max(1, a); i <= son; i++) { const w = yumusak(a - 1, a + 9, i) * (v ? 1 : 1 - yumusak(b - 14, b, i)), h = el(i); this.#yaz(i, karis(X[i], h[0], w), karis(Y[i], h[1], w), karis(Z[i], h[2], w)); }
      if (!v) return; const s = this.#yer(r), t = this.#yer(v.i), L = v.i - r; for (let i = r + 1; i < v.i; i++) { const u = (i - r) / L; this.#yaz(i, karis(s[0], t[0], u), karis(s[1], t[1], u * u) + 0.10 * u * (1 - u), karis(s[2], t[2], u)); }
    }));
  }
  #yuvarla() {
    const { n, X, Y, Z } = this, Q = (this.Q = new Float32Array(n * 4)), q = new THREE.Quaternion(), d = new THREE.Quaternion(), w = new THREE.Vector3(), h = new THREE.Vector3(), e = new THREE.Vector3();
    for (let i = 0; i < n; i++) { if (i) { h.set((X[i] - X[i - 1]) * HZ, 0, (Z[i] - Z[i - 1]) * HZ); e.set(h.z, 0, -h.x).multiplyScalar(1 / YER); if (e.length() > 48) e.setLength(48); w.lerp(e, Y[i] < YER + 0.04 ? 0.42 : 0.03); const a = w.length() * DT; if (a > 1e-6) { d.setFromAxisAngle(e.copy(w).normalize(), a); q.premultiply(d).normalize(); } } q.toArray(Q, i * 4); }
  }
  #kameraYolu() {
    const { n, X, Y, Z, p: P } = this, ax = new Float32Array(n), az = new Float32Array(n), y = Y.map((v) => Math.min(v, 5)); for (let i = 0; i < n; i++) { let u = 0; for (const p of P) if (p.id && i < p.son) { ax[i] += p.x[i]; az[i] += p.z[i]; u++; } ax[i] /= u || 1; az[i] /= u || 1; }
    this.yum = { x: gauss(X, 22), y: gauss(y, 22), z: gauss(Z, 22) }; this.cevik = { x: gauss(X, 16), y: gauss(y, 16), z: gauss(Z, 16) }; this.agir = { x: gauss(X, 52), y: gauss(y, 60), z: gauss(Z, 52) }; this.merkez = { x: gauss(ax, 45), z: gauss(az, 45) };
  }
  #teyzeYolu() {
    const { n, agir } = this, B = this.nokta.balkon, g = gauss(agir.x, 105), x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = 6.9 + yumKis(0.6 * (g[i] - 6.9), 2.6, 1.3);
    for (const q of this.isler) { const k = sira(q.o.an.konar) - 14, b = sira(q.t1) - 6; for (let i = 0; i < n; i++) { const u = i < k ? ((k - i) * DT) * 2.1 : i > b ? (i - b) * DT * 1.25 : 0; x[i] = sinirla(x[i], q.x - u, q.x + u); } }
    this.tx = gauss(x, 14); const K = (this.tPoz = [[-1e9, 'bakar']]); for (const { o } of this.isler) { const a = o.an; if (o.tur === 'kesti') K.push([a.alir, 'makas'], [a.keser, 'kesti'], [a.duser, 'atar'], [a.duser + 0.5, 'bakar'], [a.atar - 0.04, 'atar'], [a.atar + 1.1, 'bakar']); else K.push([a.alir, 'kaldirir'], [a.atar, 'atar'], [a.atar + 1.0, 'bakar']); }
  }

  get top() { return this.toplar[(this.tau ?? 0) >= this.plastik ? 'plastik' : 'mesin']; }
  cocuk(k, id) { return this.cocuklar[k * 4 + id]; }
  konum(k, id, v = new THREE.Vector3()) { return v.copy(this.cocuklar[k * 4 + id].position); }
  yolda(k, id, tau, v = new THREE.Vector3()) { const p = this.p[k * 4 + id], f = sira(tau); return v.set(kivrik(p.x, f), 0, kivrik(p.z, f)); }
  kamYol(k, id, tau, v = new THREE.Vector3()) { const p = this.p[k * 4 + id], f = sira(tau); return v.set(oku(p.kx, f), 0, oku(p.kz, f)); }
  kamYon(k, id, tau) { return oku(this.p[k * 4 + id].ka, sira(tau)); }
  yonu(k, id, tau, genis = 0.5) { const p = this.p[k * 4 + id]; let a = 0, u = 0; for (let j = -4; j <= 4; j++) { const w = 1 - Math.abs(j) / 5; a += oku(p.aci, sira(tau + (j / 4) * genis)) * w; u += w; } return a / u; }
  topYolda(tau, v = new THREE.Vector3()) { const f = sira(tau); return v.set(kivrik(this.X, f), kivrik(this.Y, f), kivrik(this.Z, f)); }
  yumusakTop(tau, v = new THREE.Vector3()) { const f = sira(tau), { x, y, z } = this.yum; return v.set(oku(x, f), oku(y, f), oku(z, f)); }
  agirTop(tau, v = new THREE.Vector3()) { const f = sira(tau), { x, y, z } = this.agir; return v.set(oku(x, f), oku(y, f), oku(z, f)); }
  agirlik(tau, v = new THREE.Vector3()) { const f = sira(tau); return v.set(oku(this.merkez.x, f), 0, oku(this.merkez.z, f)); }
  olay(tur, n = 0, k = null) { return this.olaylar.filter((o) => o.tur === tur && (k === null || o.k === k))[n]; }
  skor(tau) { const s = [0, 0]; for (const o of this.olaylar) if (o.tur === 'gol' && o.t <= tau) s[o.k]++; return s; }
  sut(tau) { const s = [0, 0]; for (const o of this.olaylar) if ((o.tur === 'sut' || o.tur === 'penaltiVurus') && o.t <= tau) s[o.k]++; return s; }
  korner(tau) { const s = [0, 0]; for (const o of this.olaylar) if (o.t <= tau) { if (o.tur === 'korner') s[o.k] = o.kac; else if (o.tur === 'penalti') s[o.k] = tau - o.t < 3.4 ? 3 : 0; } return s; }
  balkona(tau) { return this.olaylar.filter((o) => (o.tur === 'teyze' || o.tur === 'kesti') && o.t <= tau).length; }
  kalan(tau) { return Math.max(0, this.ham(Math.round(sira(tau)), 44)); }

  guncelle(tau, t = tau) {
    const f = sira(tau), v = VT; this.tau = tau; for (const e of [...this.esya, ...this.cocuklar]) { if (e.parent !== this) this.add(e); e.visible = true; e.scale.set(1, 1, 1); e.rotation.set(0, 0, 0); } this.anneYer?.forEach((y, i) => this.anne[i].position.copy(y)); const T = this.topYolda(tau, this.topKonum), i = sinirla(Math.floor(f), 0, this.n - 2), u = sinirla(f - i); QA.fromArray(this.Q, i * 4); QB.fromArray(this.Q, i * 4 + 4); const top = this.top; this.toplar.mesin.visible = this.toplar.plastik.visible = false; top.dondur(QA.slerp(QB, u)); top.visible = !this.gizli.some(([a, b]) => tau >= a && tau < b); top.position.copy(T);
    const KL = [0, 1].map((k) => { let e = -1, en = 1e9; this.p.forEach((p, o) => { if (p.k !== k || f >= p.eve) return; const u = Math.hypot(oku(p.x, f) + (k ? -18 : 18), oku(p.z, f)); if (u < en) { en = u; e = o; } }); return e; });
    this.p.forEach((p, o) => {
      const c = this.cocuklar[o]; c.visible = f < p.son; if (!c.visible) return; c.position.set(kivrik(p.x, f), 0, kivrik(p.z, f)); c.rotation.y = oku(p.aci, f); const hiz = oku(p.hiz, f), eve = f >= p.eve ? yumusak(p.eve + 84, p.eve + 112, f) : 0; if (f >= p.eve) c.position.y = 0.12 * yumusak(-8.6, -8.95, c.position.z);
      const w = p.vur.reduce((a, q) => { const g = tau - q.tc; return g >= -0.22 && g <= 0.5 && (!a || Math.abs(g) < Math.abs(tau - a.tc) || (g < 0 && g > -0.2)) ? q : a; }, null), d = p.dal.find((q) => !q.kok && tau - q.tc >= -q.g && tau - q.tc < q.son), k = p.kafa.find((q) => Math.abs(tau - q) < 0.28); if (k !== undefined) c.position.y += 0.34 * (1 - ((tau - k) / 0.28) ** 2); if (w && !d) c.position.y += w.zip * Math.max(0, 1 - ((tau - w.tc) / 0.19) ** 2);
      let elde = 0; this.elde[o].forEach(([a], j) => { elde = Math.max(elde, kapi(f, a - 6, this.birak[o][j], 9, 8)); }); const D = { sevinc: 0, uzgun: 0, saskin: 0 }; for (const q of p.duygu) if (tau > q.a - 0.1 && tau < q.b + 0.6) D[q.tur] = Math.max(D[q.tur], kapi(tau, q.a, q.b, 0.35, 0.5) * (q.guc ?? 1)); if (this.kesen && f < p.eve) D.saskin = Math.max(D.saskin, kapi(tau, this.kesen.an.keser + 0.05, this.kesen.an.keser + 1.5, 0.2, 0.6));
      const ut = Math.hypot(T.x - c.position.x, T.z - c.position.z), kal = KL[p.k] === o ? yumusak(16, 9, ut) * yumusak(12.6, 14.4, Math.abs(c.position.x)) : 0, hazir = f >= p.eve ? 0 : Math.max(kal, this.#duranTop(f)) * (1 - yumusak(1.2, 2.8, hiz)) * (1 - elde) * (1 - D.sevinc) * (1 - D.uzgun);
      const bak = f >= p.eve ? (f < p.eve + 104 ? p.pencere : null) : D.uzgun > 0.75 ? null : T;
      c.oyna({ t, hiz, faz: oku(p.faz, f), don: sinirla(oku(p.don, f), -9, 9), ivme: oku(p.ivme, f), vurus: w ? { gecen: tau - w.tc, guc: w.guc, ayak: w.ayak, hava: w.hava } : null, dalis: d ? { gecen: this.#dalisAni(d, tau), yon: d.yon, yer: d.yer } : null, elde, ...D, hazir, bak, goz: f >= p.eve + 14 ? (f < p.eve + 88 ? 'saskin' : 'uzgun') : kal > 0.75 && !D.uzgun && !D.sevinc ? 'odak' : null, eve });
      if (elde > 0.01) { c.updateMatrixWorld(true); c.el(v); top.position.lerp(v, elde); }
    }); T.copy(top.position);
    for (const { o, a } of this.arabalar) { const g = tau - o.t - 1.1, x = o.yon * (-30 + 8.5 * g); a.visible = Math.abs(x) < 66; if (a.visible) { a.position.set(x, 0, this.s * o.serit); a.rotation.y = o.yon > 0 ? 0 : Math.PI; a.guncelle(t, { yol: 8.5 * g + 100, far: 1, korna: kapi(tau, o.t + 0.1, o.t + 0.75, 0.08, 0.12) }); } }
    this.#teyzeOyna(tau, t, f); this.#anneOyna(tau, t); return this;
  }
  #duranTop(f) { let h = 0; for (const o of this.olaylar) if (o.iC && f > o.iD - 20 && f < o.iC + 40) h = Math.max(h, kapi(f, o.iD, o.iC, 24, 30) * (o.tur === 'penalti' ? 1 : 0.55)); return h; }
  #teyzeOyna(tau, t, f) {
    const B = this.nokta.balkon, K = this.tPoz; let j = 0; while (j + 1 < K.length && tau >= K[j + 1][0]) j++; const x = oku(this.tx, f), gec = sinirla((tau - K[j][0]) / 0.16), poz = K[j][1], hz = (oku(this.tx, f + 3) - oku(this.tx, f - 3)) * 10; this.teyze.position.set(x, B.yer, B.z);
    this.teyze.oyna(t, { poz, onceki: j ? K[j - 1][1] : null, gec, zip: poz === 'kaldirir' ? 0.32 * Math.abs(Math.sin((tau - K[j][0]) * 8.5)) : 0, ez: this.isler.reduce((a, { o }) => Math.max(a, 0.9 * Math.exp(-(((tau - o.an.alir + 0.1) / 0.13) ** 2)), o.an.keser ? 0.9 * Math.exp(-(((tau - o.an.atar + 0.3) / 0.13) ** 2)) : 0), 0), yatik: sinirla(-hz * 0.05, -0.08, 0.08), yuru: poz === 'bakar' ? yumusak(0.12, 0.7, Math.abs(hz)) : 0 });
    const q = this.isler.find((e) => e.y0); this.yarim.visible = !!q && tau >= q.o.an.duser + 0.06; if (this.yarim.visible) { const g = tau - q.o.an.duser - 0.06, T = 0.86, u = sinirla(g / T), vy = (q.y1[1] - q.y0[1]) / T + 0.5 * G * T, h = u < 1 ? q.y0[1] + vy * g - 0.5 * G * g * g : q.y1[1] + 0.09 * Math.exp(-(g - T) * 7) * Math.abs(Math.sin((g - T) * 14)); this.yarim.position.set(karis(q.y0[0], q.y1[0], u), h, karis(q.y0[2], q.y1[2], u)); this.yarim.rotation.set(2.2 * u * (1 - u), 0.6 + 3 * u, 0); }
  }
  #anneOyna(tau, t) {
    const a = [0, 0], s = [0, 0]; for (const o of this.olaylar) if (o.tur === 'anne' && o.an.acar) { const k = kapi(tau, o.an.acar, o.an.yurur + 2.4, 0.4, 0.6); if (k > a[o.pencere]) { a[o.pencere] = k; s[o.pencere] = kapi(tau, o.an.acar + 0.3, o.an.yurur + 0.2, 0.2, 0.4); } }
    this.anne.forEach((n, i) => { n.visible = a[i] > 0.001; if (n.visible) n.oyna(t, { cik: a[i], seslen: s[i] }); this.mahalle?.pencereAc?.(i, a[i]); });
    let kp = 0; for (const o of this.olaylar) if (o.tur === 'anne' && o.kapi === 0) kp = Math.max(kp, kapi(tau, o.an.girer - 2.15, o.an.girer + 0.05, 0.7, 0.8)); this.kapi.ac(kp);
  }
}

const VT = new THREE.Vector3(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), KA = new THREE.Vector3(), KB = new THREE.Vector3(), KC = new THREE.Vector3();
export function koy(kam, p, h, fov = 34, don = 0) {
  kam.position.copy(p); kam.up.set(0, 1, 0); kam.lookAt(h.x, h.y, h.z); if (don) kam.rotateZ(don); if (kam.fov !== fov) { kam.fov = fov; kam.updateProjectionMatrix(); } kam.updateMatrixWorld(true); (kam.userData.hedef ??= new THREE.Vector3()).copy(h); kam.userData.don = don; return kam;
}
export function gecir(kam, a, b, u) {
  if (u <= 0) return a(kam); if (u >= 1) return b(kam); a(kam); const p = kam.position.clone(), h = kam.userData.hedef.clone(), f = kam.fov, d = kam.userData.don || 0; b(kam); return koy(kam, p.lerp(kam.position, u), h.lerp(kam.userData.hedef, u), karis(f, kam.fov, u), karis(d, kam.userData.don || 0, u));
}
export function yayin(kam, mac, tau, { yaklas = 0.25, yuksek = 7.2, uzak = 18.5, fov = 31, izle = 1, sinir = 14, olayli = 1 } = {}) {
  const f = sira(tau), a = mac.agirTop(tau, KA), m = mac.agirlik(tau, KB), x = yumKis(karis(m.x, a.x, 0.72), sinir, 5) * izle, P = [x * 0.84, yuksek - 1.6 * yaklas, uzak - 3 * yaklas], H = [x * 0.92, 0.85 + 0.42 * yumArti(a.y - 0.6, 0.35), -0.7 + 0.32 * a.z]; let F = fov - 9 * yaklas, tut = 1; const git = (k, p, h, g) => { for (let i = 0; i < 3; i++) { P[i] = karis(P[i], p[i], k); H[i] = karis(H[i], h[i], k); } F = karis(F, g, k); tut *= 1 - k; };
  if (olayli) {
    for (const o of mac.olaylar) if (o.tur === 'gol' && o.iC && o.dur && tau > o.t && f < o.iC + 60) { const y = Math.sign(o.dur[0]), k = kapi(tau, o.t + 0.55, an(o.iD) - 0.5, 1.0, 1.2) * olayli; if (k > 0) git(k, [y * 9.6, 4.6, 15.6], [y * 12.7, 1.0, 2.6], F * 0.80); }
    for (const { o } of mac.isler) { const k = kapi(tau, o.an.firlar - 0.1, o.an.iner - 0.5, 1.1, 1.1) * olayli; if (k > 0) { const t = oku(mac.tx, f); git(k, [karis(P[0], t, 0.55), 5.7, 15.4], [t + 0.25, 3.05, -8.9], F * 0.62); } }
  }
  koy(kam, KC.fromArray(P), KA.fromArray(H), F); const { x: cx, y: cy, z: cz } = mac.cevik, n = KB.set(oku(cx, f), oku(cy, f), oku(cz, f)).project(kam), tas = (v) => { const u = Math.abs(v) - 0.62; return u > 0 ? (Math.sign(v) * tut * u * u) / (u + 0.24) : 0; }, ex = tas(n.x), ey = tas(n.y); if (!ex && !ey) return kam;
  const L = KC.distanceTo(KA) * Math.tan((F * Math.PI) / 360); KA.addScaledVector(KB.setFromMatrixColumn(kam.matrixWorld, 0), ex * L * kam.aspect).addScaledVector(KB.setFromMatrixColumn(kam.matrixWorld, 1), ey * L); return koy(kam, KC, KA, F);
}
export function ray(kam, p0, p1, h0, h1, u, f0 = 34, f1 = f0) { return koy(kam, KA.fromArray(p0.toArray?.() || p0).lerp(KB.fromArray(p1.toArray?.() || p1), u), KB.fromArray(h0.toArray?.() || h0).lerp(KC.fromArray(h1.toArray?.() || h1), u), karis(f0, f1, u)); }
const icerde = (v) => { if (v.y < 2.3) v.z = yumKis(v.z, 6.55, 0.9); return v; };
export function yan(kam, mac, tau, { uzak = 5.6, yuksek = 1.15, fov = 36, kay = 0, taraf = 1 } = {}) { const az = yumKis(mac.agirTop(tau, KC).z, 6.7, 1.2), a = mac.yumusakTop(tau, KA), az1 = (a.z = yumKis(a.z, 6.7, 1.2)), oda = Math.max(0.6, uzak - yumArti(uzak - 6.4 + taraf * az, 1)), kac = yuksek < 2.3 ? -Math.tanh(a.x / 2.5) * (Math.sqrt(Math.max(0, uzak * uzak - oda * oda) + 2.6) - 1.612) : 0, y = KB.set(a.x + kay + kac, yuksek, az1 + taraf * uzak); icerde(y); return koy(kam, y, KC.set(a.x + kay * 0.2, 0.62 + 0.5 * Math.max(0, a.y - 0.5), a.z), fov); }
export function omuz(kam, mac, tau, k, id, { uzak = 2.7, yuksek = 1.75, yana = 0.62, fov = 42 } = {}) {
  const p = mac.kamYol(k, id, tau, KA), a = mac.kamYon(k, id, tau), c = Math.cos(a), s = -Math.sin(a), t = mac.agirTop(tau, KC).lerp(mac.yumusakTop(tau, KB), 0.4), uk = Math.hypot(t.x - p.x, t.z - p.z), kis = 6 * Math.tanh(uk / 6) / (uk || 1), w = 0.66 * yumusak(-0.05, 0.85, ((t.x - p.x) * c + (t.z - p.z) * s) / (uk + 2)); t.x = p.x + (t.x - p.x) * kis; t.z = p.z + (t.z - p.z) * kis; KB.set(p.x - c * uzak - s * yana, yuksek, p.z - s * uzak + c * yana); icerde(KB); return koy(kam, KB, KC.set(karis(p.x + c * 4, t.x, w), karis(0.95, 0.7, w), karis(p.z + s * 4, t.z, w)), fov);
}
export function kale(kam, mac, tau, taraf = 1, { uzak = 4.2, yuksek = 0.75, yana = 1.1, fov = 42 } = {}) { const t = mac.yumusakTop(tau, KC); return koy(kam, KA.set(taraf * (18 + uzak), yuksek, yana), KB.set(karis(taraf * 12, t.x, 0.45), 0.75 + 0.35 * Math.max(0, t.y - 0.5), t.z * 0.75), fov); }
export function balkon(kam, mac, tau, { x = 8, yuksek = 5.1, z = -8.4, fov = 46 } = {}) { const t = mac.yumusakTop(tau, KC); return koy(kam, KA.set(x + t.x * 0.05, yuksek, z), KB.set(karis(x, t.x, 0.75), 0.4, t.z * 0.6 + 0.6), fov); }
export function teras(kam, mac, tau, { uzak = 5.2, yuksek = 3.6, yana = -1.4, fov = 34, bas = 0.95 } = {}) { const B = mac.nokta.balkon, x = oku(mac.tx, sira(tau)); return koy(kam, KA.set(x + yana, yuksek, B.z + 0.8 + uzak), KB.set(x + 0.1, B.yer + bas, B.z), fov); }
export function kus(kam, mac, tau, { yuksek = 25, fov = 36, izle = 0.5, egik = 4 } = {}) { const t = mac.agirTop(tau, KC), x = t.x * izle; return koy(kam, KA.set(x, yuksek, egik), KB.set(x, 0, 0), fov); }
export function yakin(kam, mac, tau, k, id, { uzak = 2.3, yuksek = 1.18, aci = 0.42, fov = 30, bas = 1.12 } = {}) { const p = mac.kamYol(k, id, tau, KA), a = mac.kamYon(k, id, tau) + aci; KB.set(p.x + Math.cos(a) * uzak, yuksek, p.z - Math.sin(a) * uzak); icerde(KB); return koy(kam, KB, KC.set(p.x, bas, p.z), fov); }
