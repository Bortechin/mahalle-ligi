const { hypot, abs, min, max } = Math;
const KX = 18, KALEM = { x: -18, y: 0 };
const sik = (v, a, b) => max(a, min(b, v));
const uz = (a, b) => hypot(a.x - b.x, a.y - b.y);
const yon = v => (v < 0 ? -1 : 1);
const kayip = x => .02 + .25 * Math.exp(-(x + KX) / 8);
const enAz = (l, f) => l.reduce((a, b) => (f(b) < f(a) ? b : a));
const emir = (p, n, hiz, c) => ({
  id: p.id, x: sik(n.x, -17.8, 17.8), y: sik(n.y, -6.7, 6.7), hiz,
  vur: c && c.guc != null ? { x: c.x, y: c.y, guc: sik(c.guc, 0, 1), hava: c.hava } : null,
});

function deger(x, y) {
  const dx = max(.2, KX - x), D = hypot(dx, y);
  return .04 + .34 * Math.exp(-D / 7) * (.35 + .65 * dx / D);
}

function sureYol(s, v, k) {
  const o = k * s / v;
  return o > .93 ? 9 : -Math.log(1 - o) / k;
}

function topYolu(b, k) {
  let { x, y, z, vx, vy, vz } = b;
  const yol = [];
  for (let i = 0; i <= 30; i++) {
    yol.push({ x, y, z, t: i / 10 });
    x += vx / 10; y += vy / 10; z += vz / 10;
    if (z > .25 || abs(vz) > .6) vz -= .98;
    else { vz = 0; vx *= 1 - k / 10; vy *= 1 - k / 10; }
    if (z < 0) { z = 0; vz = vz < -1.5 ? -vz / 2 : 0; }
    if (abs(y) > 6.85 && z < 1.25) { y = yon(y) * 6.85; vy = -.6 * yon(y) * abs(vy); }
    if (abs(x) > KX) { x = yon(x) * KX; vx = vy = 0; }
  }
  return yol;
}

function yakala(p, yol) {
  const v = 3.9 + 1.7 * p.nefes, q = { x: p.x + p.vx * .12, y: p.y + p.vy * .12 };
  for (const n of yol) if (n.z < .9 && uz(q, n) - .5 <= v * n.t) return n;
  const n = yol[30];
  return { x: n.x, y: n.y, t: max(3, uz(q, n) / v) };
}

function pay(a, b, v, k, rakip, kos) {
  const L = uz(a, b) || .01, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L;
  let en = 5;
  for (const o of rakip) {
    const s = (o.x - a.x) * ux + (o.y - a.y) * uy;
    if (s < -.3) continue;
    const m = sik(s, 0, L), t = sureYol(m, v, k), g = min(t, .3);
    const u = hypot(o.x + o.vx * g - a.x - ux * m, o.y + o.vy * g - a.y - uy * m);
    en = min(en, u - (o.kaleci ? .8 : .5) - kos * max(0, t - .2));
  }
  return en;
}

function karar(p, d, h, surYok) {
  const a = d.top, k = h.k, ky = kayip(a.x);
  let bas = 0;
  for (const o of d.onlar) {
    const u = uz(o, a);
    bas = max(bas, sik((2.1 - u) / 1.5, 0, .9) * (o.x < p.x - .3 && u > .9 ? .5 : 1));
  }
  if (a.kimde === 'onlar') bas = .95;
  let iyi = { s: surYok ? -9 : (1 - bas) * deger(a.x + 1.2, a.y) * 1.05 - bas * ky };
  const dene = (s, x, y, guc, hava) => { if (s > iyi.s) iyi = { s, x, y, guc, hava }; };
  const ac = (n, v, l, kos, e) => sik(.5 + e * pay(a, n, v, k, l, kos), 0, .93);
  if (d.durum !== 'tac' && d.durum !== 'aut') {
    const sahada = d.onlar.filter(o => !o.kaleci), guc = KX - a.x > 7 ? .95 : .85, v = 4 + 13.5 * guc;
    for (let i = -5; i <= 5; i++) {
      const n = { x: KX, y: i / 4 }, D = uz(a, n), c = (KX - a.x) / D;
      if (c < .2) continue;
      const isabet = sik((1.5 - abs(n.y)) * c / (D * (a.tur === 'plastik' ? .11 : .055) + .08), 0, 1);
      const q = D < 12 ? .05 * ac(n, v, sahada, 2.2, 1) : 0;
      dene(isabet * (q + .9 * ac(n, v, d.onlar, 2.2, .55)) - .02, KX, n.y, guc, D > 8 ? .22 : .12);
    }
  }
  for (const m of d.biz) {
    if (m === p || (m.id === h.kl && (bas < .4 || abs(a.x + 6) > 6))) continue;
    for (const il of [0, 2, 4]) {
      const n = { x: sik(m.x + m.vx * .35 + il, -16, 16.3), y: sik(m.y + m.vy * .35, -5.8, 5.8) };
      const L = uz(a, n), v = sik(4.2 + k * L, 5.5, 15);
      if (L < 2.5 || L > 18) continue;
      const gec = uz(m, n) / 5 > sureYol(L, v, k) + .3;
      const pp = ac(n, v, d.onlar, 3.2, .4) * (gec ? .5 : 1) * (L > 11 ? .85 : 1);
      dene(pp * deger(n.x, n.y) - (1 - pp) * kayip((a.x + n.x) / 2), n.x, n.y, (v - 4) / 13.5, 0);
    }
  }
  if (surYok || (a.x < 2 && bas > .3)) {
    const kor = d.durum === 'korner', guc = kor ? .55 : .8;
    for (const y of [-4, -2, 0, 2, 4]) {
      const n = { x: kor ? 14.5 : min(a.x + 12, 15), y };
      const q = ac(n, 4 + 13.5 * guc, d.onlar, 2, .4);
      dene(q * .035 - (1 - q) * ky * .6, n.x, y, guc, .3);
    }
  }
  return iyi;
}

function surYonu(p, d) {
  const ana = Math.atan2(-p.y, max(1, 16.5 - p.x)), hz = hypot(p.vx, p.vy) + .5;
  let iyi = p, en = -99;
  for (let j = -4; j <= 4; j++) {
    const c = Math.cos(ana + j * .35), s = Math.sin(ana + j * .35);
    let r = 2.2;
    for (const o of d.onlar) for (const m of [1.6, 3.2])
      r = min(r, hypot(p.x + c * m - o.x - o.vx * .3, p.y + s * m - o.y - o.vy * .3) + m / 5);
    const puan = r * .7 - abs(j) * .16 + (c * p.vx + s * p.vy) / hz / 4 - (abs(p.y + s * 3) > 6.2 ? .8 : 0);
    if (puan > en) { en = puan; iyi = { x: p.x + c * 3, y: p.y + s * 3 }; }
  }
  return iyi;
}

function bosYer(p, b, d, k) {
  let iyi = b, en = -99;
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    const n = { x: sik(b.x + i * 1.6, -15, 15.5), y: sik(b.y + j * 1.2, -5.6, 5.6) }, L = uz(d.top, n);
    const r = min(3, ...d.onlar.map(o => uz(o, n)));
    const puan = .6 * sik(pay(d.top, n, 6 + k * L, k, d.onlar, 2), -1.5, 1.5) + r / 4
      + deger(n.x, n.y) * 4 - uz(p, n) * .08 - max(0, 4 - L) / 2;
    if (puan > en) { en = puan; iyi = n; }
  }
  return iyi;
}

function yerler(d, h, biziz) {
  const t = d.top, on = (h.yan = t.y > 1 ? -1 : t.y < -1 ? 1 : h.yan);
  if (biziz && d.durum === 'korner') return [[14, on, 1], [10.5, -on, 1], [4, 0]];
  if (biziz && t.x < -12) return [[-5, on * 3, 1], [-10, -on * 4.5, 1], [0, -on, 1]];
  if (biziz) return [[sik(t.x + 6, -5, 14), on * 3, 1], [sik(t.x - 5, -12, 8), t.y * .3], [sik(t.x + 3, -6, 12), -on * 4.5, 1]];
  const D = uz(t, KALEM) || 1, f = sik(D * .4, 1.5, 4.5) / D;
  const r = d.onlar.filter(o => !o.kaleci).sort((a, b) => uz(a, t) - uz(b, t)).slice(1);
  r.sort((a, b) => uz(a, KALEM) - uz(b, KALEM));
  return [[t.x - (t.x + KX) * f, t.y * (1 - f)], ...r.map(o => [sik(o.x - 1.2, -15, 4), o.y * .85]),
    [sik(t.x - 8, -13, 2), on * 2], [-9, -on * 2]];
}

function kaleciEmri(p, d, h, yol, rakT) {
  const t = d.top, v = hypot(t.vx, t.vy);
  if (t.elde && t.kimde === 'biz') {
    const c = karar(p, d, h, true);
    return { aldi: 1, e: emir(p, p, .3, ++h.el > 12 || (h.el > 4 && c.s > .035) ? c : null) };
  }
  h.el = 0;
  if (d.durum === 'penalti' && v < 2) return { e: emir(p, { x: -17.8, y: 0 }, 1) };
  h.ayak = p.vurabilir && enAz(d.biz, q => uz(q, t)) === p ? h.ayak + 1 : 0;
  const sikisik = h.ayak > 4 || uz(p, KALEM) > 3.9 || d.onlar.some(o => uz(o, t) < 2.2);
  const c = h.ayak && v < 7 && sikisik ? karar(p, d, h, true) : null;
  const son = yol.find(q => q.x < -17.6), n = yakala(p, yol), acik = !t.elde && !t.kimde;
  const sut = acik && t.vx < -2 && son && abs(son.y) < 2.4;
  if (sut && v > 6) {
    const ux = t.vx / v, uy = t.vy / v;
    const s = max(0, min((p.x - t.x) * ux + (p.y - t.y) * uy, (-17.7 - t.x) / ux));
    return { e: emir(p, { x: t.x + ux * s, y: t.y + uy * s }, 1, c) };
  }
  if (acik && uz(n, KALEM) < 5 && (sut || n.t < rakT - .1)) return { aldi: 1, e: emir(p, n, 1, c) };
  const D = uz(t, KALEM) || 1, r = sik(D < 9 ? D * .3 : .7 + D * .06, .9, 2.3);
  const y = { x: max(-17.5, (t.x + KX) / D * r - KX), y: sik(t.y / D * r, -1.4, 1.4) };
  return { e: emir(p, y, sik(uz(p, y) / 1.2, .3, 1), c) };
}

function vurucu(p, d, h) {
  const t = d.top, b = p.vurabilir || uz(p, t) < 1 ? ++h.bekle : 0;
  let c = null;
  if (d.durum === 'penalti') {
    const k = enAz(d.onlar, o => -o.x), y = k.y + k.vy / 4;
    if (b > 12 || (b > 3 && abs(y) > .35)) c = { x: KX, y: -1.05 * yon(y), guc: .92, hava: .2 };
  } else if (b > 3) {
    c = karar(p, d, h, true);
    if (b < 14 && c.s < deger(t.x, t.y) * .75) c = null;
  }
  return emir(p, t, .7, c);
}

function kosanEmri(p, d, h, yol) {
  const t = d.top, u = uz(p, t), s = surYonu(p, d), n = yakala(p, yol);
  const c = p.vurabilir ? karar(p, d, h, false) : null;
  const onde = (t.x - p.x) * (s.x - p.x) + (t.y - p.y) * (s.y - p.y) > 0;
  if (t.kimde === 'biz' ? u < .75 || (u < 1.2 && onde) : !t.kimde && u < .6) return emir(p, s, 1, c);
  return emir(p, t.kimde === 'onlar' ? { x: n.x - .3, y: n.y } : n, 1, c);
}

function dusun(d0) {
  const h = d0.hafiza, t = { ...d0.top }, d = { ...d0, top: t }, v = hypot(t.vx, t.vy);
  if (!t.elde && v > 7) t.kimde = null;
  if (!h.k) Object.assign(h, { k: .45, ov: 0, yan: 1, el: 0, ayak: 0, bekle: 0 });
  const serbest = !t.kimde && !t.elde && t.z < .2 && abs(t.y) < 6.3 && ![...d.biz, ...d.onlar].some(p => uz(p, t) < 1.3);
  const yavas = 10 * (1 - v / h.ov);
  if (serbest && h.ov > 2 && yavas > .05 && yavas < 2) h.k += .15 * (yavas - h.k);
  h.ov = serbest ? v : 0;
  const duran = d.kullanan && d.durum !== 'oyun' && d.durum !== 'araba', bizim = duran && d.kullanan === 'biz';
  if (h.once !== d.durum) { h.once = d.durum; h.bekle = 0; }
  const yol = topYolu(t, t.kimde === 'onlar' ? .12 : h.k), tek = d.biz.length === 1;
  const kl = tek ? null : enAz(d.biz, p => (t.elde && t.kimde === 'biz' ? uz(p, t) : uz(p, KALEM) - (p.id === h.kl ? 3 : 0)));
  h.kl = kl && kl.id;
  const saha = d.biz.filter(p => p !== kl);
  const rakT = t.kimde === 'onlar' ? 0 : min(...d.onlar.map(o => yakala(o, yol).t));
  let kosan = bizim ? enAz(d.biz, p => uz(p, t) - (p.vurabilir ? 5 : 0))
    : enAz(saha, p => yakala(p, yol).t - (p.vurabilir ? .3 : 0) - (p.id === h.kos ? .15 : 0));
  h.kos = kosan.id;
  const biziz = duran ? bizim : t.kimde === 'biz' || (!t.kimde && yakala(kosan, yol).t <= rakT + .05);
  const cik = [];
  let bos = saha.filter(p => p !== kosan);
  if (kl && kl !== kosan) {
    const r = kaleciEmri(kl, d, h, yol, rakT);
    cik.push(r.e);
    if (r.aldi && !duran) { bos = saha; kosan = null; }
  }
  const D = uz(t, KALEM) || 1, m = min(D * .6, d.durum === 'aut' || t.elde ? 6 : 3.2) / D;
  if (bizim) cik.push(vurucu(kosan, d, h));
  else if (kosan && tek && (t.elde || (!biziz && !kosan.vurabilir))) cik.push(kaleciEmri(kosan, d, h, yol, rakT).e);
  else if (kosan && (duran || t.elde)) cik.push(emir(kosan, { x: t.x - (t.x + KX) * m, y: t.y * (1 - m) }, 1));
  else if (kosan) cik.push(kosanEmri(kosan, d, h, yol));
  for (const [x, y, ara] of yerler(d, h, biziz)) {
    if (!bos.length) break;
    const b = { x, y }, p = enAz(bos, q => uz(q, b)), n = ara ? bosYer(p, b, d, h.k) : b;
    const g = max(1, 3.3 / (uz(n, KALEM) || 1)), yer = { x: (n.x + KX) * g - KX, y: n.y * g };
    bos = bos.filter(q => q !== p);
    cik.push(emir(p, yer, sik(uz(p, yer) / (biziz ? 3 : 1.8), .25, 1)));
  }
  for (const e of cik) {
    const p = d.biz.find(q => q.id === e.id), a = d.araba;
    if (d.durum === 'baslama' && !(bizim && p === kosan)) e.x = min(e.x, -.6);
    if (d.durum === 'araba') e.vur = null;
    if (!a || (p.x - a.x) * a.vx < -3 * abs(a.vx)) continue;
    const s = yon(p.y - a.y) * (abs(a.y + yon(p.y - a.y) * 2.2) > 6.6 ? -1 : 1);
    if ((e.y - a.y) * s < 2.2) { e.y = a.y + s * 2.2; e.hiz = 1; }
  }
  return cik;
}

export default {
  ad: 'Salçalı Ekmekspor',
  tezahurat: 'Salçayı sürdük ekmeğe, geldik gazozu içmeye!',
  taktik: 'Biri topa basar, biri arkasını kollar, biri boşa kaçar. Kaleyi gördüğümüz yerden vururuz; gol olmazsa korner, üç korner bir penaltı.',
  oyna(d) {
    try { return dusun(d); }
    catch (e) { return d.biz.map(p => ({ id: p.id, x: d.top.x, y: d.top.y, hiz: 1, vur: null })); }
  },
};
