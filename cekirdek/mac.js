export const SAHA = {
  boy: 36, en: 14,
  kale: 3.2, kaleBoy: 1.9,
  duvar: 1.25,
  kutuX: 4, kutuY: 3.6,
};
export const KURAL = { sure: 150, kisi: 4, kornerPenalti: 3, teyzeKeser: 3, anneBasi: 0.62, altinAra: 12, altinEnCok: 100 };
const HZ = 60, DT = 1 / HZ, KARAR = 6;
const OR = 0.35, TR = 0.11;
const HIZ = 5.8, IVME = 14, EL = 0.95, AYAK = 0.8;
const TOP = { mesin: { surtun: 1.5, hava: 0.10, sek: 0.60, sapma: 1 }, plastik: { surtun: 1.1, hava: 0.34, sek: 0.76, sapma: 2.1 } };

export function zar(tohum) { let a = (tohum >>> 0) || 1; const f = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.ara = (x, y) => x + (y - x) * f(); f.can = () => { let u = 0; for (let i = 0; i < 6; i++) u += f(); return (u - 3) / 0.7071; }; return f; }
const sin = Math.sin, cos = Math.cos, hip = Math.hypot, sinirla = (x, a, b) => Math.max(a, Math.min(b, x));
const say = (x, y = 0) => (Number.isFinite(+x) ? +x : y);

export class Mac {
  constructor(takimlar, { tohum = 1, sure = KURAL.sure, kayit = false } = {}) {
    this.T = takimlar; this.z = zar(tohum * 7919 + 17); this.sure = sure; this.kalan = sure; this.tik = 0; this.t = 0; this.skor = [0, 0]; this.korner = [0, 0]; this.teyze = 0; this.olay = []; this.hafiza = [{}, {}]; this.hata = [0, 0]; this.bitti = false; this.altin = false;
    this.o = []; for (const k of [0, 1]) for (let i = 0; i < KURAL.kisi; i++) this.o.push({ k, id: i, x: 0, y: 0, vx: 0, vy: 0, yon: k ? Math.PI : 0, nefes: 1, bek: 0, sahada: true, cikis: 0, el: 0, dalis: 0 });
    this.top = { x: 0, y: 0, z: TR, vx: 0, vy: 0, vz: 0, tur: 'mesin', don: 0 }; this.son = null; this.sonT = -9; this.vuran = null; this.vuranT = -9; this.tutan = null; this.emir = this.o.map(() => null);
    const z = this.z; this.arabalar = [z.ara(0.16, 0.34) * sure, z.ara(0.52, 0.8) * sure].map((an) => ({ an, yon: z() < 0.5 ? 1 : -1, serit: z.ara(-1.1, 1.1), tur: Math.floor(z() * 3) }));
    this.anneler = [0, 1].map((k) => ({ an: z.ara(KURAL.anneBasi, 0.86) * sure, k })).sort((a, b) => a.an - b.an); this.araba = null;
    this.iz = kayit ? [] : null; this.duran('baslama', z() < 0.5 ? 0 : 1, 0, 0, 1.2);
  }
  yaz(tur, o = {}) { this.olay.push({ t: +this.t.toFixed(3), kalan: +this.kalan.toFixed(2), tur, ...o }); }
  takim(k) { return this.o.filter((p) => p.k === k && p.sahada); }

  duran(tur, k, x, y, bekle = 0.8) {
    Object.assign(this.top, { x, y, z: TR, vx: 0, vy: 0, vz: 0 }); this.tutan = null; this.d = { tur, k, x, y, bekle, sure: 3.2 }; const s = k ? -1 : 1;
    if (tur === 'baslama') for (const p of this.o) if (p.sahada) { const q = p.k ? -1 : 1, d = [[-15.5, 0], [-7, -3.2], [-7, 3.2], [-3.6, 0]][p.id]; p.hx = d[0] * q; p.hy = d[1]; }
    const l = this.takim(k).sort((a, b) => hip(a.x - x, a.y - y) - hip(b.x - x, b.y - y)); let v = l.find((p) => !(l.length > 1 && p === this.#kaleci(k))) || l[0]; if (tur === 'aut') v = this.#kaleci(k) || l[0];
    this.d.vuran = v; v.hx = x - 0.55 * s; v.hy = y; v.bek = 0;
    if (tur === 'penalti') { const r = 1 - k, kal = this.#kaleci(r) || this.takim(r)[0], ks = r ? 1 : -1; kal.hx = 18 * ks * (1 - 0.01); kal.hy = 0; this.d.kaleci = kal; for (const p of this.o) if (p !== v && p !== kal && p.sahada) { p.hx = x - s * (3.4 + 1.1 * p.id); p.hy = (p.k ? 1 : -1) * (1.6 + 1.2 * p.id); } }
  }
  #kaleci(k) { const s = k ? 1 : -1; let e = null, en = 1e9; for (const p of this.o) if (p.k === k && p.sahada) { const u = hip(p.x - 18 * s, p.y); if (u < en) { en = u; e = p; } } return e; }
  #kutuda(p) { const s = p.k ? 1 : -1; return p.x * s > 18 - SAHA.kutuX && Math.abs(p.y) < SAHA.kutuY; }

  #gor(k) {
    const s = k ? -1 : 1, T = this.top, D = this.d, kal = [this.#kaleci(0), this.#kaleci(1)], oy = (p) => ({ id: p.id, x: p.x * s, y: p.y * s, vx: p.vx * s, vy: p.vy * s, nefes: p.nefes, kaleci: p === kal[p.k] && this.#kutuda(p), vurabilir: p.bek <= 0 && (this.tutan === p || (!this.tutan && T.z < 2 && hip(p.x - T.x, p.y - T.y) < AYAK && (!D || D.vuran === p))) });
    const kim = this.tutan ? this.tutan.k : this.son && this.t - this.sonT < 0.6 ? this.son.k : null, ad = (q) => (q === null || q === undefined ? null : q === k ? 'biz' : 'onlar');
    return { sure: this.kalan, altinGol: this.altin, skor: [this.skor[k], this.skor[1 - k]], korner: [this.korner[k], this.korner[1 - k]], top: { x: T.x * s, y: T.y * s, z: T.z, vx: T.vx * s, vy: T.vy * s, vz: T.vz, tur: T.tur, kimde: ad(kim), elde: !!this.tutan }, biz: this.takim(k).map(oy), onlar: this.takim(1 - k).map(oy), durum: this.araba ? 'araba' : D ? D.tur : 'oyun', kullanan: D ? ad(D.k) : null, araba: this.araba ? { x: this.araba.x * s, y: this.araba.serit * s, vx: this.araba.vx * s } : null, hafiza: this.hafiza[k] };
  }
  #sor(k) {
    const s = k ? -1 : 1; let r = null; try { r = this.T[k].oyna(this.#gor(k)); } catch (e) { if (!this.hata[k]++) this.yaz('hata', { k, mesaj: String(e?.message || e).slice(0, 200) }); }
    const l = Array.isArray(r) ? r : []; for (const p of this.o) if (p.k === k) { const e = l.find((q) => q && +q.id === p.id); this.emir[this.o.indexOf(p)] = e ? { x: sinirla(say(e.x, p.x * s), -18.5, 18.5) * s, y: sinirla(say(e.y, p.y * s), -7, 7) * s, hiz: sinirla(say(e.hiz, 1), 0, 1), vur: e.vur && typeof e.vur === 'object' ? { x: say(e.vur.x) * s, y: say(e.vur.y) * s, guc: sinirla(say(e.vur.guc, 0.6), 0, 1), hava: sinirla(say(e.vur.hava), 0, 1) } : null } : null; }
  }

  adim() {
    if (this.bitti) return false; const z = this.z, T = this.top, D = this.d; this.tik++; this.t += DT;
    if ((this.tik - 1) % KARAR === 0) { this.#sor(0); this.#sor(1); }
    const bekle = (D && D.bekle > 0) || this.ara > 0; if (this.ara > 0) { this.ara -= DT; if (this.ara <= 0) { const f = this.sonra; this.sonra = null; f?.(); } }
    if (D) { if (D.bekle > 0) { D.bekle -= DT; } else { D.sure -= DT; if (D.sure <= 0) { if (D.tur === 'penalti') this.#vur(D.vuran, { x: 18 * (D.k ? -1 : 1), y: z.ara(-1.4, 1.4), guc: 0.8, hava: 0.1 }); else this.d = null; } } }
    if (!bekle && !this.araba) {
      this.kalan -= DT; const g = this.sure - this.kalan;
      if (!this.d && this.arabalar.length && g >= this.arabalar[0].an && !this.altin) { const a = this.arabalar.shift(); this.araba = { ...a, x: -30 * a.yon, vx: 8.5 * a.yon, bas: this.t, uyari: 1.1 }; this.tutan = null; T.vx = T.vy = T.vz = 0; T.z = TR; this.yaz('araba', { yon: a.yon, serit: a.serit, arac: a.tur }); }
      if (this.anneler.length && g >= this.anneler[0].an) this.#anne(this.anneler.shift().k);
      if (this.altin) { const h = Math.floor(-this.kalan / KURAL.altinAra); if (h > this.altinN) { this.altinN = h; for (const k of [0, 1]) if (this.takim(k).filter((p) => !p.cikis).length > 1) this.#anne(k); } if (-this.kalan > KURAL.altinEnCok) this.#son('berabere'); }
      else if (this.kalan <= 0) { if (this.skor[0] !== this.skor[1]) this.#son('sure'); else { this.altin = true; this.altinN = 0; this.yaz('altin'); } }
    }
    if (this.araba) { const a = this.araba; if (a.uyari > 0) a.uyari -= DT; else a.x += a.vx * DT; if (Math.abs(T.y - a.serit) < 1.35) T.y += (T.y >= a.serit ? 1 : -1) * 2.4 * DT; if (a.x * a.yon > 30) { this.araba = null; this.yaz('devam'); } }

    this.o.forEach((p, i) => {
      if (!p.sahada) return; if (p.bek > 0) p.bek -= DT; if (p.dalis > 0) p.dalis -= DT; let hx = p.x, hy = p.y, h = 0; const e = this.emir[i];
      if (p.cikis > 0) { p.cikis -= DT; hx = p.x; hy = 9.5 * p.kenar; h = 0.62; if (p.cikis <= 0 || Math.abs(p.y) > 7.6) { p.sahada = false; p.cikis = 0; this.yaz('gitti', { k: p.k, id: p.id }); return; } }
      else if (D && D.bekle > 0 && p.hx !== undefined) { hx = p.hx; hy = p.hy; h = 1; } else if (e) { hx = e.x; hy = e.y; h = e.hiz; if (this.d) { const q = this.d; if (p === q.vuran) { if (hip(p.x - T.x, p.y - T.y) > 0.75) { hx = T.x; hy = T.y; h = 0.8; } else if (!e.vur) { hx = p.x; hy = p.y; h = 0; } } else if (q.tur === 'penalti') { if (p === q.kaleci) { hx = p.x; hy = sinirla(e.y, -1.4, 1.4); h = Math.min(h, 0.45); } else h = 0; } } }
      const mx = HIZ * (0.70 + 0.30 * p.nefes) * (this.tutan === p ? 0.45 : 1), dx = hx - p.x, dy = hy - p.y, u = hip(dx, dy), v = u < 0.06 ? 0 : Math.min(mx * h, u * 5), ax = (u ? (dx / u) * v : 0) - p.vx, ay = (u ? (dy / u) * v : 0) - p.vy, a = hip(ax, ay), en = IVME * DT; const c = a > en ? en / a : 1; p.vx += ax * c; p.vy += ay * c;
      const hz = hip(p.vx, p.vy); p.nefes = sinirla(p.nefes + (hz > 4.2 ? -0.055 * (hz / HIZ) ** 2 : 0.05 * (1 - hz / 5)) * DT, 0, 1); p.x += p.vx * DT; p.y += p.vy * DT;
      if (p.cikis <= 0) { p.x = sinirla(p.x, -18.6, 18.6); p.y = sinirla(p.y, -6.75, 6.75); if (this.araba && this.araba.uyari < 0.35) { const q = this.araba, f = p.y - q.serit; if (Math.abs(f) < 1.55 && Math.abs(p.x - q.x) < 9) p.y += (f >= 0 ? 1 : -1) * 4.2 * DT; } if (this.d && p !== this.d.vuran && p !== this.d.kaleci && p.k !== this.d.k) { const fx = p.x - T.x, fy = p.y - T.y, f = hip(fx, fy); if (f < 2.6) { p.x += (fx / (f || 1)) * 3.4 * DT; p.y += (fy / (f || 1) || 0.1) * 3.4 * DT; } } }
      const by = hz > 0.5 ? Math.atan2(p.vy, p.vx) : Math.atan2(T.y - p.y, T.x - p.x); let f = by - p.yon; f = Math.atan2(sin(f), cos(f)); p.yon += f * Math.min(1, DT * (hz > 0.5 ? 13 : 6));
    });
    const S = this.o.filter((p) => p.sahada && p.cikis <= 0); for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j], dx = b.x - a.x, dy = b.y - a.y, u = hip(dx, dy); if (u < OR * 2 && u > 1e-6) { const f = (OR * 2 - u) / 2, nx = dx / u, ny = dy / u; a.x -= nx * f; a.y -= ny * f; b.x += nx * f; b.y += ny * f; const g = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (g < 0) { a.vx += nx * g * 0.45; a.vy += ny * g * 0.45; b.vx -= nx * g * 0.45; b.vy -= ny * g * 0.45; } } }

    if (!bekle && !this.araba) { this.#dokun(S); this.#yuru(); }
    if (this.iz) this.#kaydet(); return !this.bitti;
  }

  #vur(p, v) {
    const T = this.top, z = this.z, dx = v.x - T.x, dy = v.y - T.y, u = hip(dx, dy) || 1, kafa = !this.tutan && T.z > 1.15, guc = v.guc * (kafa ? 0.5 : 1) * (0.82 + 0.18 * p.nefes), yakin = this.o.some((q) => q.sahada && q.k !== p.k && hip(q.x - p.x, q.y - p.y) < 0.95), pen = this.d?.tur === 'penalti';
    const sap = (z.can() * (0.018 + 0.075 * guc * guc + 0.045 * (hip(p.vx, p.vy) / HIZ) + (yakin ? 0.055 : 0)) * TOP[T.tur].sapma) / (pen ? 1.3 : 1), a = Math.atan2(dy, dx) + sap, s = 4 + 13.5 * guc; Object.assign(T, { vx: cos(a) * s, vy: sin(a) * s, vz: v.hava * (3 + 5.5 * guc) + Math.max(0, z.can() * 0.5 * guc * guc) });
    if (this.tutan === p) { T.x = p.x + cos(a) * 0.6; T.y = p.y + sin(a) * 0.6; T.z = 0.9; } this.tutan = null; p.bek = 0.42; p.yon = a; const once = this.son; this.son = this.vuran = p; this.sonT = this.vuranT = this.t; this.d = null;
    const s1 = p.k ? -1 : 1, sut = (18 * s1 - T.x) * s1 < 17 && Math.abs(T.y + (dy / (Math.abs(dx) || 1e-6)) * Math.abs(18 * s1 - T.x) * (dx * s1 > 0 ? 1 : 99)) < 2.4 && guc > 0.42; this.yaz(kafa ? 'kafa' : pen ? 'penaltiVurus' : sut ? 'sut' : 'vurus', { k: p.k, id: p.id, x: +T.x.toFixed(2), y: +T.y.toFixed(2), guc: +guc.toFixed(2), hava: +v.hava.toFixed(2), once: once ? [once.k, once.id] : null });
  }

  #dokun(S) {
    const T = this.top, z = this.z, D = this.d;
    if (this.tutan) { const p = this.tutan; p.el -= DT; T.x = p.x + cos(p.yon) * 0.38; T.y = p.y + sin(p.yon) * 0.38; T.z = 0.95; T.vx = p.vx; T.vy = p.vy; T.vz = 0; this.sonT = this.t; const e = this.emir[this.o.indexOf(p)]; if (e?.vur && p.el < 1.5) this.#vur(p, e.vur); else if (p.el <= 0) this.#vur(p, { x: p.x + 14 * (p.k ? -1 : 1), y: z.ara(-5, 5), guc: 0.75, hava: 0.5 }); return; }
    if (D) { if (D.bekle > 0) return; const p = D.vuran, e = this.emir[this.o.indexOf(p)]; if (e?.vur && hip(p.x - T.x, p.y - T.y) < AYAK) this.#vur(p, e.vur); return; }
    for (const k of [0, 1]) { const p = this.#kaleci(k); if (!p || p.cikis > 0 || p.bek > 0 || !this.#kutuda(p) || (this.son?.k === k && this.t - this.sonT < 0.5)) continue; const u = hip(p.x - T.x, p.y - T.y), hz = hip(T.vx, T.vy); if (u < EL + Math.min(0.35, hz * 0.02) && T.z < 1.95) { p.bek = 0.3; if (z() < sinirla(1.14 - hz / 23 - (u > 0.7 ? 0.12 : 0), 0.12, 0.97)) { this.tutan = p; p.el = 2.1; if (hz > 7) { p.dalis = 0.6; this.yaz('kurtaris', { k, id: p.id, hiz: +hz.toFixed(1) }); } else this.yaz('tuttu', { k, id: p.id }); this.son = p; this.sonT = this.t; return; } if (hz > 7) { const a = Math.atan2(T.vy, T.vx) + z.ara(0.5, 1.2) * (z() < 0.5 ? -1 : 1); T.vx = cos(a) * hz * 0.5; T.vy = sin(a) * hz * 0.5; T.vz = z.ara(1.5, 5); p.dalis = 0.6; this.son = p; this.sonT = this.t; this.yaz('celdi', { k, id: p.id, hiz: +hz.toFixed(1) }); return; } } }
    const yakin = S.map((p) => ({ p, u: hip(p.x - T.x, p.y - T.y) })).filter((q) => q.u < AYAK).sort((a, b) => a.u - b.u); if (!yakin.length || T.z > 2) return;
    for (const { p } of yakin) { const e = this.emir[this.o.indexOf(p)]; if (e?.vur && p.bek <= 0) { this.#vur(p, e.vur); return; } }
    if (T.z > 0.75) return; const i = yakin.filter((q) => q.u < 0.62); if (!i.length) return; const a = i[0].p, r = i.find((q) => q.p.k !== a.k);
    if (r && z() < 2.4 * DT) { const y = z.ara(0, 6.283), h = z.ara(2.5, 5); const hava = z() < 0.22; T.vx = cos(y) * h; T.vy = sin(y) * h; T.vz = hava ? z.ara(3.5, 6) : z.ara(0, 1.2); this.son = z() < 0.5 ? a : r.p; this.sonT = this.t; this.yaz('mucadele', { a: [a.k, a.id], b: [r.p.k, r.p.id] }); a.bek = r.p.bek = 0.12; return; }
    const gx = T.vx - a.vx, gy = T.vy - a.vy, g = hip(gx, gy); if (g > 10 && a.bek <= 0) { const nx = (T.x - a.x) / (i[0].u || 1), ny = (T.y - a.y) / (i[0].u || 1), q = gx * nx + gy * ny; if (q < 0) { T.vx = a.vx + (gx - 1.3 * q * nx) * 0.42; T.vy = a.vy + (gy - 1.3 * q * ny) * 0.42; T.vz = z.ara(0.2, 1.6); } this.son = a; this.sonT = this.t; return; }
    if (a.bek > 0.2) return; const hz = hip(a.vx, a.vy), yx = hz > 0.6 ? a.vx / hz : cos(a.yon), yy = hz > 0.6 ? a.vy / hz : sin(a.yon), kx = a.x + yx * 0.46 - T.x, ky = a.y + yy * 0.46 - T.y, c = 1 - Math.exp(-(r ? 7 : 13) * DT); T.vx += (a.vx * 1.02 + kx * 7 - T.vx) * c; T.vy += (a.vy * 1.02 + ky * 7 - T.vy) * c; this.son = a; this.sonT = this.t;
  }

  #yuru() {
    const T = this.top, z = this.z, B = TOP[T.tur]; if (this.tutan) return; const ex = T.x, hz = hip(T.vx, T.vy);
    if (T.z > TR + 0.01 || T.vz > 0) { T.vz -= 9.81 * DT; const f = Math.exp(-B.hava * DT); T.vx *= f; T.vy *= f; if (T.tur === 'plastik' && T.z > 0.6) T.vy += sin(this.t * 2.3) * 2.2 * DT; } else if (hz > 0) { const h = Math.max(0, hz - (B.surtun + 0.22 * hz) * DT); T.vx *= h / hz; T.vy *= h / hz; }
    T.x += T.vx * DT; T.y += T.vy * DT; T.z += T.vz * DT; T.don += hz * DT / TR; if (T.z < TR) { T.z = TR; if (T.vz < -0.9) { T.vz *= -B.sek; T.vx *= 0.88; T.vy *= 0.88; } else T.vz = 0; }
    const k = this.son?.k ?? 0;
    if (Math.abs(T.y) > 7 - TR) { const s = Math.sign(T.y); if (T.z < SAHA.duvar) { T.y = s * (7 - TR); const h = Math.abs(T.vy); T.vy *= -0.55; T.vx *= 0.9; if (h > 3.4 && z() < 0.5) { T.vy = s * z.ara(1.6, 3.2); T.vz = z.ara(3.4, 5.6); T.z = Math.max(T.z, SAHA.duvar + 0.05); T.y = s * 7.05; this.yaz('sekti', { x: +T.x.toFixed(2), s }); } else if (h > 6.5) this.yaz('alarm', { x: +T.x.toFixed(2), s, hiz: +h.toFixed(1), k }); else if (h > 2.5) this.yaz('yan', { x: +T.x.toFixed(2), s }); } else if (Math.abs(T.y) > 8.2) { this.teyze++; const x = sinirla(T.x, -15, 15), kes = this.teyze >= KURAL.teyzeKeser && T.tur === 'mesin'; this.yaz(kes ? 'kesti' : 'teyze', { x: +T.x.toFixed(2), z: +T.z.toFixed(2), s, k, id: this.son?.id, kac: this.teyze }); if (kes) T.tur = 'plastik'; this.#dur(kes ? 4 : 2.6, () => this.duran('tac', 1 - k, x, 6.2 * s, 0.7)); return; } }
    const s = Math.sign(T.x), sv = s > 0 ? 1 : 0; if (Math.abs(T.x) > 18) {
      const f = (18 - Math.abs(ex)) / (Math.abs(T.x) - Math.abs(ex) || 1), y = T.y - T.vy * DT * (1 - sinirla(f, 0, 1)), a = Math.abs(y);
      if (T.z < 0.34 && Math.abs(a - SAHA.kale / 2 - 0.12) < 0.2) { T.x = s * 17.98; T.vx *= -0.6; T.vy += z.ara(-2, 2); this.yaz('tas', { s, k, id: this.son?.id }); return; }
      if (a < SAHA.kale / 2 && T.z < SAHA.kaleBoy) { const g = 1 - sv, sahip = this.son?.k === g ? this.son : this.vuran?.k === g && this.t - this.vuranT < 3 ? this.vuran : null; this.skor[g]++; this.yaz('gol', { k: g, id: sahip ? sahip.id : null, kendi: sahip ? null : [this.son?.k, this.son?.id], y: +y.toFixed(2), z: +T.z.toFixed(2), hiz: +hz.toFixed(1), skor: [...this.skor] }); if (this.altin) return this.#son('altin'); this.#dur(3.4, () => this.duran('baslama', sv, 0, 0, 1.1)); return; }
      if (a < SAHA.kale / 2 && T.z < 2.7) this.yaz('ustten', { k, id: this.son?.id, z: +T.z.toFixed(2) });
      if (k === sv) { const g = 1 - sv; this.korner[g]++; if (this.korner[g] % KURAL.kornerPenalti === 0) { this.yaz('penalti', { k: g }); this.#dur(1.6, () => this.duran('penalti', g, s * (18 - 7), 0, 1.8)); } else { this.yaz('korner', { k: g, kac: this.korner[g] % KURAL.kornerPenalti }); const yy = Math.sign(T.y || 1) * 6.3; this.#dur(1.2, () => this.duran('korner', g, s * 17.4, yy, 0.8)); } }
      else { this.yaz('aut', { k, id: this.son?.id }); this.#dur(1, () => this.duran('aut', sv, s * 16, 0, 0.6)); }
    }
  }
  #dur(sn, f) { this.ara = sn; this.sonra = f; this.d = null; }
  #anne(k) { const l = this.takim(k).filter((p) => !p.cikis); if (l.length < 2) return; const p = l[Math.floor(this.z() * l.length)]; if (this.tutan === p) this.tutan = null; if (this.d?.vuran === p) this.d.vuran = l.find((q) => q !== p); p.cikis = 4.5; p.kenar = 1; this.yaz('anne', { k, id: p.id, kenar: p.kenar }); }
  #son(neden) { this.bitti = true; this.neden = neden; this.kazanan = this.skor[0] === this.skor[1] ? null : this.skor[0] > this.skor[1] ? 0 : 1; this.yaz('bitti', { neden, skor: [...this.skor], kazanan: this.kazanan }); }

  #kaydet() { const T = this.top; this.iz.push(T.x, T.y, this.ara > 0 && this.olay.at(-1)?.tur !== 'gol' && Math.abs(T.y) > 8 ? -9 : T.z, T.don); for (const p of this.o) this.iz.push(p.x, p.y, p.yon, hip(p.vx, p.vy), !p.sahada ? 0 : p.cikis > 0 ? 2 : this.tutan === p ? 3 : p.dalis > 0 ? 4 : 1); this.iz.push(this.kalan, this.araba ? this.araba.x : 99, this.araba ? this.araba.serit : 0); }
  oynat(enCok = 60 * 700) { let n = 0; while (this.adim() && n++ < enCok); return this.ozet(); }
  ozet() { const say2 = (t, k) => this.olay.filter((o) => o.tur === t && (k === undefined || o.k === k)).length; return { skor: [...this.skor], kazanan: this.kazanan, neden: this.neden, sure: +this.t.toFixed(1), hata: [...this.hata], sut: [0, 1].map((k) => say2('sut', k) + say2('penaltiVurus', k)), kurtaris: [0, 1].map((k) => say2('kurtaris', k)), korner: [...this.korner], teyze: this.teyze, alarm: say2('alarm'), penalti: say2('penalti'), kendi: this.olay.filter((o) => o.tur === 'gol' && o.kendi).length, altin: this.altin }; }
}
export const IZ_EN = 4 + 8 * 5 + 3;
