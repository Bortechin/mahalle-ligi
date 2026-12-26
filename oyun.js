import * as THREE from 'three';
import { TAKIM, kaynak, karis, sinirla, yumusak } from './sahne/stil.js';
import { Mahalle } from './sahne/mahalle.js';
import { MacIzle, koy, gecir, yayin, kus, omuz, balkon, kale, yakin, yan } from './sahne/izleyici.js';
import { Cizici, Olcer, KALITE } from './sayfa/cizici.js';
import { anlat, simge, saat } from './sayfa/anlatim.js';
import { Sesler, OLAY_SESI } from './sayfa/ses.js';

kaynak.adres = (ad) => 'resim/' + ad;
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)], DEPO = 'https://github.com/Bortechin/mahalle-ligi', SINIR = 12000, sayi = (n, b = 0) => n.toLocaleString('tr-TR', { minimumFractionDigits: b, maximumFractionDigits: b });
const KADRO = {
  chatgpt: { dosya: 'chatgpt', ad: 'İki Taşspor', yz: 'ChatGPT', soz: 'İki taş, bir kale, gazozlar mahalleye!' },
  claude: { dosya: 'claude', ad: 'Salçalı Ekmekspor', yz: 'Claude', soz: 'Salçayı sürdük ekmeğe, geldik gazozu içmeye!' },
  gemini: { dosya: 'gemini', ad: 'Duvar Pası FC', yz: 'Gemini', soz: 'Balkona atma teyze keser, duvarı kullan gazozu iç!' },
  grok: { dosya: 'grok', ad: 'Sokak Çocukları', yz: 'Grok', soz: 'Hadi beyler, topu kapın, golü yiyin!' },
  mahalle: { dosya: 'bizim-mahalle', ad: 'Bizim Mahalle', yz: 'Mahalle', soz: 'Herkes topa!' },
  senin: { ad: 'Senin Takımın', yz: 'Sen', soz: 'Kodunu yapıştır, sahaya çıksın.' },
};
const ORNEK = `export default {
  ad: 'Yokuş Aşağı FC',
  tezahurat: 'Top kaçarsa sen getir!',
  taktik: 'Kaleci bekler, en yakın olan topa koşar, kalanlar önde pas bekler.',
  oyna(d) {
    const uzak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const kaleci = d.biz.reduce((a, b) => (b.x < a.x ? b : a));
    const saha = d.biz.filter((p) => p !== kaleci || d.biz.length === 1);
    const kosan = saha.reduce((a, b) => (uzak(b, d.top) < uzak(a, d.top) ? b : a));
    return d.biz.map((p) => {
      const bosluk = d.onlar.every((r) => Math.abs(r.y) > 1.2 || r.x < p.x || r.x > 17);
      const vur = p.vurabilir
        ? { x: 18, y: bosluk ? 0 : (d.top.y > 0 ? -1.2 : 1.2), guc: 0.85, hava: 0.1 }
        : null;
      if (p === kaleci && d.biz.length > 1) {
        return { id: p.id, x: -17, y: Math.max(-1.3, Math.min(1.3, d.top.y * 0.4)), hiz: 1, vur };
      }
      if (p === kosan) return { id: p.id, x: d.top.x + d.top.vx * 0.25, y: d.top.y + d.top.vy * 0.25, hiz: 1, vur };
      const yan = p.id % 2 ? 1 : -1;
      return { id: p.id, x: Math.min(13, d.top.x + 6), y: 3.6 * yan, hiz: 0.8, vur };
    });
  },
};
`;

const YUZ = {}, yuzCiz = (t) => { const r = new Image(); r.alt = ''; r.src = YUZ[t] ??= yuzTuval(t).toDataURL('image/png'); return r; };
function yuzTuval(takim) {
  const T = TAKIM[takim], tuval = document.createElement('canvas'); tuval.width = tuval.height = 128; const c = tuval.getContext('2d'); c.translate(64, 64); c.scale(1.18, 1.18); c.lineJoin = c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = '#2a141b';
  for (const q of [-1, 1]) { c.beginPath(); c.roundRect(q * 44 - 8, -14, 16, 34, 8); c.fillStyle = T.koyu; c.fill(); c.stroke(); } c.beginPath(); c.roundRect(-43, -42, 86, 84, 36); c.fillStyle = T.govde; c.fill(); c.stroke();
  c.beginPath(); c.roundRect(-34, -20, 68, 46, 20); c.fillStyle = '#1d0f3a'; c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = c.strokeStyle = '#ffe9a8'; c.shadowColor = '#ffb04a'; c.shadowBlur = 10;
  for (const q of [-1, 1]) {
    c.save(); c.translate(q * 16, 3); c.beginPath();
    if (T.goz === 'yay') { c.lineWidth = 6.5; c.arc(0, 5, 8.5, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); } else if (T.goz === 'yildiz') { for (let i = 0; i < 8; i++) { const r = i % 2 ? 3.4 : 12, a = (i * Math.PI) / 4 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); } else if (T.goz === 'kizgin') { c.moveTo(-10, q * 6 - 2); c.lineTo(10, -q * 6 - 2); c.quadraticCurveTo(7, 10, 0, 10); c.quadraticCurveTo(-8, 9, -10, q * 6 - 2); c.fill(); } else { c.ellipse(0, 0, T.goz === 'nokta' ? 5.5 : 7.5, T.goz === 'nokta' ? 5.5 : 10, 0, 0, 7); c.fill(); }
    c.restore();
  }
  return tuval;
}

const metinAl = async (y) => { const r = await fetch(y); if (!r.ok) throw new Error(y + ' alınamadı'); return r.text(); }, KOD = new Map(), kodAl = async (t) => { if (t === 'senin') return D.kod; if (!KOD.has(t)) KOD.set(t, metinAl(`takimlar/${KADRO[t].dosya}.js`)); return KOD.get(t); };
const isciAdres = (() => { let a = null; return () => (a ??= Promise.all(['sayfa/hesap.js', 'cekirdek/mac.js', 'sayfa/isci.js'].map(metinAl)).then(([h, m, i]) => URL.createObjectURL(new Blob(["(() => { 'use strict';\n", h, '\n', m.replace(/^export\s+/gm, ''), '\n', i, '\n})();'], { type: 'text/javascript' })))); })();
async function calistir(is, ilerle = () => {}, sinir = 7000) {
  const isci = new Worker(await isciAdres());
  return new Promise((ver, at) => {
    let son = performance.now(); const bek = setInterval(() => { if (performance.now() - son > sinir) dur(() => at(new Error('Kod kilitlendi: bir karar yedi saniyede bitmedi, maç durduruldu.'))); }, 250), dur = (f) => { clearInterval(bek); isci.terminate(); f(); };
    isci.onmessage = ({ data: d }) => { son = performance.now(); if (d.tur === 'nabiz') ilerle(d); else if (d.tur === 'bitti') dur(() => ver(d.sonuc)); else if (d.tur === 'hata') dur(() => at(Object.assign(new Error(d.mesaj), { satir: d.satir }))); }; isci.onerror = (e) => { e.preventDefault(); dur(() => at(new Error(e.message || 'Kod çalışmadı.'))); }; isci.postMessage(is);
  });
}

const D = { sec: ['chatgpt', 'claude'], kod: '', izle: null, mac: null, tau: 0, son: 1, hiz: 1, oynuyor: false, acilis: true, kam: 'oto', duzey: null, kendi: null, is: 0 }, V = () => new THREE.Vector3(), A = V(), B = V();
const tuval = $('#saha'), ses = new Sesler(), sahne = new THREE.Scene(), kam = new THREE.PerspectiveCamera(34, 1.78, 0.1, 400); let cizici, mahalle, olcer, sn = 0, kay = 0;

const ipucu = (() => { let z = 0; return (m) => { const e = $('#ipucu'); e.textContent = m; e.classList.add('var'); clearTimeout(z); z = setTimeout(() => e.classList.remove('var'), 2600); }; })();
async function kopyala(m, soz) { try { await navigator.clipboard.writeText(m); } catch { const e = document.createElement('textarea'); e.value = m; document.body.append(e); e.select(); document.execCommand('copy'); e.remove(); } ipucu(soz); }

const genis = () => window.innerWidth > 860 || window.innerHeight <= 560;
function yerlestir() { const g = tuval.clientWidth, b = tuval.clientHeight; if (g && b) { cizici.boyutla(g, b, D.duzey ?? cizici.duzey); kam.aspect = g / b; if (mahalle) cizici.golgeBoyu(mahalle.isik); } panelKay(); }
function panelKay() { const p = $('#panel'), acik = genis() && !document.body.classList.contains('kapali'); D.kay = acik ? p.offsetWidth + 18 : 0; document.body.style.setProperty('--kay', D.kay + 'px'); }
function panel(ac) { document.body.classList.toggle('kapali', !ac); $('#ac').hidden = ac; panelKay(); }
function sekme(ad) { $$('nav [role=tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.sekme === ad)); $$('.sekme').forEach((s) => { s.hidden = s.dataset.sekme !== ad; }); $('.kagit').scrollTop = 0; }

const omuzSec = { o: null, once: null, t: -9, aday: null, adayT: 0 };
function omuzdan(k) {
  const m = D.izle, S = omuzSec, top = m.yumusakTop(D.tau, A); let en = 1e9, e = null; for (const p of m.p) { if (sinirla(D.tau * 60, 0, 1e9) >= p.eve) continue; const u = m.yolda(p.k, p.id, D.tau, B).distanceTo(top) + (p.id === 0 ? 3 : 0) + (S.o === p ? -1.4 : 0); if (u < en) { en = u; e = p; } }
  if (e && e !== S.o) { if (S.aday !== e) { S.aday = e; S.adayT = sn; } if (!S.o || sn - S.adayT > 0.45 / D.hiz) { S.once = S.o; S.o = e; S.t = sn; } } else S.aday = null; const u = yumusak(0, 0.7, sn - S.t), f = (p) => (q) => omuz(q, m, D.tau, p.k, p.id, { uzak: 3.3, yuksek: 1.95, yana: 0.8, fov: 44 }); if (!S.o) return yayin(k, m, D.tau); return u < 1 && S.once ? gecir(k, f(S.once), f(S.o), u) : f(S.o)(k);
}
const genisBak = (tau) => (k) => yayin(k, D.izle, tau, { yaklas: 0.30 + 0.45 * yumusak(7, 15, Math.abs(D.izle.agirTop(tau, A).x)) }), genisKam = (k) => { const t = D.tau, o = D.bahce?.find((q) => t > q.a && t < q.b + 1); return o ? gecir(k, genisBak(o.a), genisBak(t), yumusak(o.b, o.b + 1, t)) : genisBak(t)(k); };
function bahceYeri(m, n) {
  const a = n.firlar - 0.35, b = n.iner + 0.1, C = m.topYolda(n.konar, V()).x, T = V(), Y = V(), H = V(), anlar = [], YARIM = 0.72;
  for (let t = a; t <= b; t += 0.12) anlar.push({ t, top: m.yumusakTop(t, T).x, p: m.p.filter((q) => t * 60 < q.son).map((q) => { const w = m.yolda(q.k, q.id, t, T); return [w.x, w.z]; }) });
  const yer = (t, [yana, geri, kay]) => { const u = yumusak(a, n.iner, t); H.set(C + kay, 1.4, 7.6); return Y.set(H.x + yana * karis(1.2, 0.8, u), karis(1.3, 1.6, u), 7.6 - geri - karis(0.35, -0.35, u)); };
  const ceza = (s) => {
    let c = 0.3 * Math.abs(Math.abs(s[0]) - 1.6) + 0.2 * Math.abs(s[1] - 6.2) + 0.15 * Math.abs(s[2]);
    for (const { t, top, p } of anlar) {
      yer(t, s); const fx = H.x - Y.x, fz = H.z - Y.z, L = Math.hypot(fx, fz), yatay = (x, z) => { const d = ((x - Y.x) * fx + (z - Y.z) * fz) / L; return d > 1.2 ? ((z - Y.z) * fx - (x - Y.x) * fz) / (L * d * YARIM) : 9; }; let konu = false;
      for (const [x, z] of p) { const e = yatay(x, z); c += 3 * Math.max(0, 2.7 - Math.hypot(x - Y.x, z - Y.z)); if (e > -0.78 && e < 0.42) konu = true; } if (!konu) c += 0.8; if (Math.abs(yatay(top, 8)) > 0.88) c += 0.5;
    }
    return c;
  };
  let en = 1e9, sec = null; for (const yana of [-4.2, -3.2, -2.2, -1.4, 1.4, 2.2, 3.2, 4.2]) for (const geri of [4.6, 5.4, 6.2, 7.0, 7.8, 8.6]) for (const kay of [-4, -2.5, -1.2, 0, 1.2, 2.5, 4]) { const s = [yana, geri, kay], c = ceza(s); if (c < en) { en = c; sec = s; } }
  return { a, b, bak: (t) => { yer(t, sec); H.y = karis(1.4, 1.0 + 0.45 * m.yumusakTop(t, T).y, 0.6); return [Y, H]; } };
}
function yonet(m) {
  const l = [], ek = (a, b, f, o) => { if (b - a > 0.5) l.push({ a, b, f, o }); }, P = m.nokta.pencereler;
  for (const o of m.olaylar) {
    const n = o.an || {};
    if (o.tur === 'gol') { const s = Math.sign(m.topYolda(o.t, V()).x) || 1, p = o.atan; ek(o.t - 0.9, o.t + 0.75, (k) => kale(k, m, D.tau, s, { uzak: 3.6, yuksek: 1.0, yana: 1.5, fov: 46 }), 3); if (p) ek(o.t + 0.75, o.t + 3.1, (k) => yakin(k, m, D.tau, p.k, p.id, { uzak: 3.4, yuksek: 1.0, aci: 0.35, fov: 36, bas: 0.95 }), 3); }
    if ((o.tur === 'teyze' || o.tur === 'kesti') && o.balkonda && n.alir) { const x = karis(m.topYolda(n.konar, V()).x, 8, 0.15), kes = o.tur === 'kesti', yan0 = x > 8 ? -1 : 1; ek(n.konar - 0.25, (kes ? n.duser + 0.9 : n.atar + 0.25), (k) => { const u = yumusak(n.konar - 0.25, (kes ? n.keser : n.atar), D.tau); return koy(k, A.set(x + yan0 * karis(2.4, 1.1, u), karis(3.0, 3.35, u), karis(-3.0, kes ? -5.4 : -4.4, u)), B.set(x, 4.08, -9.3), 34); }, kes ? 4 : 2); }
    if ((o.tur === 'teyze' || o.tur === 'kesti') && !o.balkonda && n.konar) { const c = bahceYeri(m, n); ek(c.a, c.b, (k) => { const [y, h] = c.bak(D.tau); return koy(k, y, h, 46); }, 2); }
    if (o.tur === 'penalti') { const v = m.olaylar.find((q) => q.tur === 'penaltiVurus' && q.t > o.t); if (v && o.iD) ek(o.iD / 60 + 0.35, v.t + 0.35, (k) => omuz(k, m, D.tau, v.k, v.id, { uzak: 3.0, yuksek: 1.35, yana: 0.95, fov: 40 }), 3); }
    if (o.tur === 'anne' && n.acar) { const w = P[o.pencere]?.konum; if (w) ek(n.acar, n.durur + 0.95, (k) => koy(k, A.set(w.x * 0.86 + 1.4, w.y - 1.3, -3.4), B.set(w.x, w.y + 0.45, w.z), 32), 2); ek(n.durur + 0.95, n.yurur + 2.2, (k) => yakin(k, m, D.tau, o.k, o.id, { uzak: 3.1, yuksek: 1.05, aci: 0.4, fov: 36, bas: 0.9 }), 2); }
    if (o.tur === 'araba') ek(o.t + 1.5, o.t + 6.4, (k) => { const x = o.yon * (-30 + 8.5 * (D.tau - o.t - 1.1)); return koy(k, A.set(o.yon * 7.5, 1.15, 6.1), B.set(sinirla(x, -16, 16), 0.85, m.s * o.serit), 44); }, 1);
  }
  l.sort((a, b) => b.o - a.o || a.a - b.a); const s = []; for (const q of l) if (!s.some((r) => q.a < r.b + 0.4 && q.b > r.a - 0.4 && !(Math.abs(q.a - r.b) < 0.01 || Math.abs(q.b - r.a) < 0.01))) s.push(q); return s.sort((a, b) => a.a - b.a);
}
const KAM = { yayin: genisKam, kus: (k) => kus(k, D.izle, D.tau, { yuksek: 24, fov: 38, izle: 0.45, egik: 5 }), omuz: omuzdan, balkon: (k) => balkon(k, D.izle, D.tau, { x: 8, yuksek: 5.35, z: -8.1, fov: 50 }), oto: (k) => { const q = D.hiz < 4 && D.kesit?.find((r) => D.tau >= r.a && D.tau < r.b); return (q ? q.f : genisKam)(k); } };
const VITRIN = [
  (k, u) => koy(k, A.set(karis(-13.5, -10.5, u), karis(1.5, 1.9, u), 5.6), B.set(3, 1.6, -4.6), 42), (k) => yan(k, D.izle, D.tau, { uzak: 5.4, yuksek: 1.2, fov: 40, kay: -1.6 }), (k, u) => koy(k, A.set(karis(12.4, 9.6, u), karis(5.4, 5.1, u), -7.9), B.set(karis(-3, -1, u), 0.4, 2.2), 50), genisKam,
];
const gecis = { simdi: 'oto', once: null, t: -9 };
function kamera(dt) {
  let karart = 0;
  if (D.acilis) { const T = 8.5, i = Math.floor(sn / T), u = (sn % T) / T; VITRIN[i % VITRIN.length](kam, u); karart = Math.max(sn < T ? 0 : 1 - sinirla((sn % T) / 0.3), sinirla((sn % T - T + 0.25) / 0.25)); }
  else { if (gecis.simdi !== D.kam) { gecis.once = gecis.simdi; gecis.simdi = D.kam; gecis.t = sn; } const u = yumusak(0, 0.9, sn - gecis.t); if (u < 1 && gecis.once) gecir(kam, KAM[gecis.once], KAM[D.kam], u); else KAM[D.kam](kam); }
  const a = tuval.clientWidth / Math.max(1, tuval.clientHeight), w = Math.max(1, tuval.clientWidth - kay), dar = sinirla(1.6 / (w / Math.max(1, tuval.clientHeight)), 1, 1.75); kam.aspect = a; if (dar > 1) kam.fov = (2 * Math.atan(Math.tan((kam.fov * Math.PI) / 360) * dar) * 180) / Math.PI;
  kay += (D.kay - kay) * (1 - Math.exp(-dt * 9)); if (Math.abs(D.kay - kay) < 0.5) kay = D.kay; if (kay > 0.5) kam.setViewOffset(tuval.clientWidth, tuval.clientHeight, -kay / 2, 0, tuval.clientWidth, tuval.clientHeight); else if (kam.view) kam.clearViewOffset(); kam.updateProjectionMatrix(); kam.updateMatrixWorld(true); if (mahalle.guney) mahalle.guney.visible = kam.position.z < 7; return karart;
}

function duyur(m) { const b = document.createElement('b'); b.textContent = m; if (m.length > 8) b.className = 'uzun'; $('#duyuru').replaceChildren(b); }
function tabelaKur() {
  const m = D.mac; $('#tabela').hidden = false; ['.sol', '.sag'].forEach((s, i) => { const t = m.takimlar[i], e = $('#tabela ' + s), T = TAKIM[t]; e.style.setProperty('--renk', T.renk); e.style.setProperty('--koyu', T.koyu); $('.yuz', e).replaceChildren(yuzCiz(t)); $('b', e).textContent = m.adlar[i]; $('small', e).textContent = KADRO[t].yz; });
  D.anlat = D.izle.olaylar.map((o) => { const a = anlat(o, m); return a && { ...a, t: o.tur === 'kesti' && o.an?.keser ? o.an.keser : o.t, kalan: Math.ceil(o.kalan - 1e-3), tur: o.tur }; }).filter(Boolean).sort((a, b) => a.t - b.t); D.akisN = -1; D.skorY = []; const k = $('.isaretler'); k.replaceChildren(...D.anlat.filter((a) => a.buyuk === 2 && a.tur !== 'bitti' || a.tur === 'penalti' || a.tur === 'anne').map((a) => { const i = document.createElement('i'); i.style.left = (100 * a.t) / D.son + '%'; i.style.setProperty('--renk', a.tur === 'gol' ? TAKIM[m.takimlar[a.k]].renk : a.tur === 'kesti' ? '#fff1da' : '#a98cd4'); if (a.tur !== 'gol') i.style.scale = 0.72; i.title = a.yazi; return i; }));
}
function arayuz() {
  const m = D.izle; if (!m || $('#tabela').hidden) return; const s = m.skor(D.tau), k = m.korner(D.tau); $$('#tabela .hane').forEach((h, i) => { if (D.skorY[i] === s[i]) return; $('b', h).textContent = s[i]; if (D.skorY[i] !== undefined && s[i] > D.skorY[i]) { h.classList.remove('don'); void h.offsetWidth; h.classList.add('don'); } D.skorY[i] = s[i]; }); $$('#tabela .korner').forEach((e, i) => $$('i', e).forEach((q, j) => q.classList.toggle('dolu', j < k[i])));
  const al = m.olay('altin'), kl = m.kalan(D.tau), e = $('.saat'), y = al && D.tau >= al.t ? 'GOLÜ ATAN ALIR' : saat(Math.ceil(kl - 1e-3)); if (e.textContent !== y) { e.textContent = y; e.classList.toggle('az', kl <= 10 || y.length > 5); } const o = sinirla(D.tau / D.son) * 100; $('#cubuk .dolu').style.width = o + '%'; $('#cubuk .topuz').style.left = o + '%'; $('#cubuk').setAttribute('aria-valuenow', Math.round(o));
  let n = 0; while (n < D.anlat.length && D.anlat[n].t <= D.tau) n++; if (n === D.akisN) return; const ileri = D.akisN >= 0 && n > D.akisN && n - D.akisN < 4 && D.oynuyor, l = $('#akis'), koyul = (a) => { const e = document.createElement('li'); if (a.k !== undefined) e.style.setProperty('--renk', TAKIM[D.mac.takimlar[a.k]].renk); if (a.buyuk === 2) e.className = 'iri'; const y = document.createElement('span'), z = document.createElement('time'); y.textContent = a.yazi; z.textContent = saat(a.kalan); e.innerHTML = simge(a.simge); e.append(y, z); e.onclick = () => git(a.t - 1.6); return e; };
  if (ileri) { for (const a of D.anlat.slice(D.akisN, n)) { l.append(koyul(a)); if (a.dev) duyur(a.dev); } while (l.children.length > 4) l.firstChild.remove(); } else l.replaceChildren(...D.anlat.slice(Math.max(0, n - 3), n).map(koyul)); D.akisN = n;
}
function sesler(a, b) { if (!ses.acik || b <= a || b - a > 0.6) return; for (const o of D.izle.olaylar) if (o.t > a && o.t <= b && OLAY_SESI[o.tur]) ses.cal(OLAY_SESI[o.tur], o.guc ?? 0.7); const k = D.izle.olay('kesti'); if (k?.an?.keser > a && k.an.keser <= b) ses.cal('makas'); if (a < 1.1 && b >= 1.1) ses.cal('duduk'); }
function git(t) { D.tau = sinirla(t, 0, D.son); D.akisN = -1; }
function oynat(v) { D.oynuyor = v; $('#oynat').classList.toggle('durdu', !v); $('#oynat').setAttribute('aria-label', v ? 'Duraklat' : 'Oynat'); }

async function sahneyeKoy(mac) {
  const say = [0, 0]; let kes = 0; for (const o of mac.olaylar) { if (o.tur === 'teyze' || o.tur === 'kesti') say[o.s > 0 ? 1 : 0]++; if (o.tur === 'kesti') kes = o.s; } const ilk = mac.olaylar.find((o) => o.tur === 'teyze' || o.tur === 'kesti'), ayna = kes ? kes < 0 : say[0] === say[1] ? ilk?.s < 0 : say[0] > say[1], yeni = await MacIzle.kur(mac, { mahalle, ayna }), eski = D.izle; D.izle = yeni; D.mac = mac; D.son = mac.sure + 7; D.kesit = yonet(yeni); D.bahce = yeni.olaylar.filter((o) => (o.tur === 'teyze' || o.tur === 'kesti') && !o.balkonda && o.an.konar).map((o) => ({ a: o.an.firlar + 0.15, b: o.an.iner - 0.2 })); omuzSec.o = omuzSec.once = null; sahne.add(yeni);
  if (eski) { sahne.remove(eski); const c = new Set(eski.cocuklar); eski.traverse((o) => { for (let q = o; q; q = q.parent) if (c.has(q)) return; o.geometry?.dispose(); }); } olcer?.sifirla(70); return yeni;
}
const kilit = (v) => { D.mesgul = v; $$('#oyna, #yuzMac, #sahaya, #denetle, .resmi button').forEach((b) => { b.disabled = v; }); };
async function macOyna(takimlar, tohum, { an = 0, dugme = $('#oyna'), basla = true } = {}) {
  if (D.mesgul) return; kilit(true); const yazi = dugme.textContent; try {
    const kodlar = await Promise.all(takimlar.map(kodAl)), s = await calistir({ is: 'mac', kodlar, tohum }, (d) => { if (d.oran) dugme.textContent = `Hazırlanıyor %${Math.round(d.oran * 100)}`; }); dugme.textContent = 'Sahaya çıkıyorlar'; await new Promise((r) => setTimeout(r, 30)); await sahneyeKoy({ ...s, takimlar }); if (!basla) return s; D.acilis = false; D.tau = 0; document.body.classList.remove('acilis'); tabelaKur(); git(an); $('#kumanda').hidden = false; oynat(true); D.bittiMi = false; if (genis()) panel(false); if (!takimlar.includes('senin')) history.replaceState(null, '', `#${takimlar.join('-')}-${tohum}`); else history.replaceState(null, '', location.pathname + location.search); D.kendi = takimlar[0] === 'senin' ? { ...D.kendi, sonuc: s, rakip: takimlar[1] } : D.kendi; return s;
  } catch (e) { ipucu(e.message); throw e; } finally { dugme.textContent = yazi; kilit(false); }
}
async function cokOyna(takimlar, kac, goster) {
  const kodlar = await Promise.all(takimlar.map(kodAl)), n = sinirla((navigator.hardwareConcurrency || 4) - 1, 1, 4), p = Array.from({ length: n }, () => null), topla = () => p.reduce((a, b) => { if (b) for (const k in a) a[k] += b[k]; return a; }, { kac: 0, galip: 0, berabere: 0, attigi: 0, yedigi: 0, hata: 0 });
  await Promise.all(p.map((_, i) => calistir({ is: 'cok', kodlar, bas: Math.round((kac * i) / n), son: Math.round((kac * (i + 1)) / n) }, (d) => { if (d.ara) { p[i] = d.ara; goster(topla(), false); } }, 9000).then((s) => { p[i] = s; }))); const t = topla(); goster(t, true); return t;
}
function oranYaz(kutu, takimlar, t, kac, bitti, ek = '') {
  const [a, b] = takimlar, y = (100 * t.galip) / t.kac, m = t.kac - t.galip - t.berabere, w = (x) => (100 * x) / kac; kutu.hidden = false;
  kutu.innerHTML = `<h3></h3><div class="oran" style="background:#d9c3a4"><i style="width:${w(t.galip)}%;background:${TAKIM[a].renk}"></i><i style="width:${w(t.berabere)}%;background:#fff1da"></i><i style="width:${w(m)}%;background:${TAKIM[b].renk}"></i></div><div class="iki"><span class="s"></span><span class="r"></span></div><div class="g"></div>${ek}`; $('h3', kutu).textContent = bitti ? (t.galip ? `${t.kac} maçın ${t.galip} tanesini ${adi(a)} kazandı` : `${adi(a)} ${t.kac} maçın hiçbirini kazanamadı`) : `${t.kac} / ${kac} maç oynandı`; $('.s', kutu).textContent = `${adi(a)} %${sayi(y)}`; $('.r', kutu).textContent = `${adi(b)} %${sayi((100 * m) / t.kac)}`; $('.g', kutu).textContent = `Maç başına gol: ${sayi(t.attigi / t.kac, 1)} – ${sayi(t.yedigi / t.kac, 1)}${t.berabere ? `, ${t.berabere} berabere` : ''}`;
}
const adi = (t) => (t === 'senin' ? D.kendi?.ad || KADRO.senin.ad : KADRO[t].ad);

function secimKur() {
  $$('.secim').forEach((k, i) => { const bilgi = document.createElement('div'); bilgi.className = 'secim-ad'; bilgi.append(document.createElement('b'), document.createElement('span')); k.replaceChildren(...Object.keys(KADRO).map((t) => { const b = document.createElement('button'), y = document.createElement('span'); y.className = 'yuz'; y.append(yuzCiz(t)); b.append(y, KADRO[t].yz); b.setAttribute('role', 'radio'); b.dataset.takim = t; b.title = KADRO[t].ad; b.style.setProperty('--renk', TAKIM[t].renk); b.style.setProperty('--koyu', TAKIM[t].koyu); b.onclick = () => sec(i, t); return b; }), bilgi); }); secimYaz();
}
function sec(i, t) { if (t === 'senin' && !D.kendi) { sekme('kendi'); ipucu('Önce kodunu yapıştır'); return; } if (D.sec[1 - i] === t) D.sec[1 - i] = D.sec[i]; D.sec[i] = t; $('#yuzSonuc').hidden = true; secimYaz(); }
function secimYaz() { $$('.secim').forEach((k, i) => { $$('button', k).forEach((b) => b.setAttribute('aria-checked', b.dataset.takim === D.sec[i])); $('.secim-ad b', k).textContent = adi(D.sec[i]); $('.secim-ad span', k).textContent = D.sec[i] === 'senin' ? D.kendi?.tezahurat || '' : KADRO[D.sec[i]].soz; }); }

const kodCoz = (m) => { const p = [...m.matchAll(/```[a-z]*[ \t]*\r?\n([\s\S]*?)```/gi)].map((x) => x[1]).find((k) => /export\s+default/.test(k)); return (p || m).replace(/\r\n/g, '\n').trim(); };
function kodOku() { const k = kodCoz($('#kod').value), e = $('#boy'); D.kod = k; e.textContent = `${sayi(k.length)} / ${sayi(SINIR)} karakter`; e.classList.toggle('cok', k.length > SINIR); try { localStorage.setItem('mahalle-kod', $('#kod').value); } catch { } return k; }
function kendiYaz(baslik, l, ek = '') { const k = $('#kendiSonuc'); k.hidden = false; k.replaceChildren(); const h = document.createElement('h3'), u = document.createElement('ul'); h.textContent = baslik; for (const [tur, m] of l) { const s = document.createElement('li'); s.className = tur; s.textContent = m; u.append(s); } k.append(h, u); if (ek) k.append(ek); k.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
async function denetle() {
  if (!kodOku()) { ipucu('Önce kodu yapıştır'); return null; } const uz = ['iyi', `${sayi(D.kod.length)} karakter, sınırın altında`]; if (D.kod.length > SINIR) Object.assign(uz, ['kotu', `Sınırı ${sayi(D.kod.length - SINIR)} karakter aştı. Oynatabilirsin ama kâğıda göre sayılmaz.`]);
  try { const s = await calistir({ is: 'denetle', kodlar: [D.kod, await kodAl('mahalle')] }, (d) => { if (d.oran) $('#denetle').textContent = `Denetleniyor %${Math.round(d.oran * 100)}`; }); D.kendi = { ad: s.ad, tezahurat: s.tezahurat }; secimYaz(); kendiYaz(s.ad, [uz, s.hata ? ['kotu', `Maç içinde ${s.hata} kez hata verdi: ${s.mesaj}`] : ['iyi', 'Kod çalışıyor, hata yok'], s.bozuk.length ? ['kotu', 'Bozuk emir: ' + s.bozuk.join(', ')] : ['iyi', 'Emirler düzgün'], s.asan > 0.02 ? ['kotu', `Kararların %${sayi(100 * s.asan)} kadarı 5 milisaniyeyi geçti`] : ['iyi', s.yuksek < 0.05 ? 'Kararlar çok hızlı, sınırın çok altında' : `Bir karar en fazla ${sayi(s.yuksek, 1)} ms (sınır 5)`]]); return s; }
  catch (e) { kendiYaz('Bu kod sahaya çıkamaz', [uz, ['kotu', e.message + (e.satir ? ` (satır ${e.satir})` : '')]]); return null; } finally { $('#denetle').textContent = 'Denetle'; }
}
function paylasMetni() { const k = D.kendi, [a, b] = k.sonuc.ozet.skor, r = KADRO[k.rakip].ad, unlu = [...r.toLocaleLowerCase('tr')].filter((h) => 'aeıioöuü'.includes(h)).at(-1), ince = 'eiöü'.includes(unlu), son = 'aeıioöuü'.includes(r.at(-1).toLocaleLowerCase('tr')), e = (son ? 'y' : '') + (ince ? 'e' : 'a'), i = (son ? 'y' : '') + ({ a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' })[unlu]; return `Takımım ${k.ad}, Mahalle Ligi'nde ${r}'${a > b ? `${i} ${a}-${b} yendi!` : a < b ? `${e} ${a}-${b} yenildi.` : `${ince ? 'le' : 'la'} ${a}-${b} berabere kaldı.`}${k.yuzde !== undefined ? ` 100 maçta galibiyet %${k.yuzde}.` : ''}\nKendi takımını yazdır, şampiyona karşı oynat: ${DEPO}`; }
function kendiSkor() {
  const k = D.kendi, [a, b] = k.sonuc.ozet.skor, s = k.sonuc.ozet, kutu = document.createElement('div'), p = document.createElement('button'), y = document.createElement('button'), o = document.createElement('div'); p.className = y.className = 'ikinci'; p.textContent = 'Sonucu kopyala'; y.textContent = '100 maç oynat'; o.className = 'yuzde';
  p.onclick = () => kopyala(paylasMetni(), 'Sonuç kopyalandı'); y.onclick = async () => { if (D.mesgul) return; kilit(true); y.disabled = true; try { const t = await cokOyna(['senin', k.rakip], 100, (t, bitti) => oranYaz(o, ['senin', k.rakip], t, 100, bitti)); k.yuzde = Math.round((100 * t.galip) / t.kac); } catch (e) { ipucu(e.message); } finally { kilit(false); y.disabled = false; } }; kutu.append(p, y, o); kendiYaz(`${k.ad} ${a} – ${b} ${KADRO[k.rakip].ad}`, [[a > b ? 'iyi' : a < b ? 'kotu' : 'orta', a > b ? 'Şampiyonu yendin! Skoru yorumlara yaz.' : a < b ? 'Bu sefer olmadı. Kodu düzelttir, bir daha çık.' : 'Berabere, az kaldı.'], ['orta', `Şut ${s.sut[0]} – ${s.sut[1]}, korner ${s.korner[0]} – ${s.korner[1]}, balkon ${s.teyze}`], ...(s.hata[0] ? [['kotu', `Kodun maçta ${s.hata[0]} kez hata verdi`]] : [])], kutu);
}

function baglan() {
  $$('nav [role=tab]').forEach((b) => { b.onclick = () => sekme(b.dataset.sekme); }); $('#kapat').onclick = () => panel(false); $('#ac').onclick = () => panel(true); const uyan = () => ses.uyan(); addEventListener('pointerdown', uyan, { passive: true }); addEventListener('keydown', uyan);
  $('#oyna').onclick = () => macOyna([...D.sec], 1 + Math.floor(Math.random() * 999999)).catch(() => {}); $$('.resmi button').forEach((b) => { b.onclick = () => { const [x, y, t] = b.dataset.mac.split(','); macOyna([x, y], +t).catch(() => {}); }; });
  $('#yuzMac').onclick = async () => { if (D.mesgul) return; kilit(true); const s = [...D.sec]; try { await cokOyna(s, 100, (t, bitti) => oranYaz($('#yuzSonuc'), s, t, 100, bitti)); } catch (e) { ipucu(e.message); } finally { kilit(false); } };
  $('#kagitKopya').onclick = async () => kopyala(await metinAl('kurallar.md'), 'Kural kâğıdı kopyalandı, yapay zekâya yapıştır'); $('#kod').oninput = kodOku; $('#ornek').onclick = () => { $('#kod').value = ORNEK; kodOku(); }; $('#denetle').onclick = async () => { if (D.mesgul) return; kilit(true); try { await denetle(); } finally { kilit(false); } };
  $('#sahaya').onclick = async () => { if (D.mesgul) return; kilit(true); let s; try { s = await denetle(); } finally { kilit(false); } if (s) { sec(0, 'senin'); if (D.sec[1] !== 'chatgpt') sec(1, 'chatgpt'); macOyna(['senin', 'chatgpt'], 1 + Math.floor(Math.random() * 999999), { dugme: $('#sahaya') }).catch(() => {}); } };
  $('#oynat').onclick = () => { if (D.tau >= D.son - 0.05) git(0); oynat(!D.oynuyor || D.tau === 0); }; const tek = (k, ad, f) => $$(`${k} button`).forEach((b) => { b.onclick = () => { $$(`${k} button`).forEach((q) => q.setAttribute('aria-checked', q === b)); f(b.dataset[ad]); }; }); tek('#hizlar', 'hiz', (v) => { D.hiz = +v; }); tek('#kameralar', 'kam', (v) => { D.kam = v; });
  $('#sesBtn').onclick = (e) => { ses.acik = !ses.acik; e.currentTarget.setAttribute('aria-pressed', ses.acik); e.currentTarget.setAttribute('aria-label', ses.acik ? 'Sesi kapat' : 'Sesi aç'); }; $('#tam').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()); $('#kaliteBtn').onclick = () => { D.duzey = D.duzey === null ? 0 : D.duzey === 2 ? null : D.duzey + 1; if (D.duzey !== null) cizici.duzey = D.duzey; yerlestir(); ipucu(D.duzey === null ? 'Görüntü: kendiliğinden' : 'Görüntü: ' + KALITE[D.duzey].ad); };
  const c = $('#cubuk'), cek = (e) => { const r = c.getBoundingClientRect(); git(sinirla((e.clientX - r.left) / r.width) * D.son); }; c.onpointerdown = (e) => { cek(e); c.onpointermove = cek; try { c.setPointerCapture(e.pointerId); } catch { } }; c.onpointerup = c.onpointercancel = () => { c.onpointermove = null; };
  addEventListener('keydown', (e) => { if (/TEXTAREA|INPUT/.test(e.target.tagName) || D.acilis || e.ctrlKey || e.metaKey) return; const t = e.key; if (t === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('#oynat').click(); } else if (t === 'ArrowRight') git(D.tau + 5); else if (t === 'ArrowLeft') git(D.tau - 5); else if ('123'.includes(t)) $$('#hizlar button')[+t - 1]?.click(); else if (t === 'k' || t === 'K') { const l = $$('#kameralar button'); l[(l.findIndex((b) => b.dataset.kam === D.kam) + 1) % l.length].click(); } });
  addEventListener('hashchange', adrese); new ResizeObserver(yerlestir).observe(tuval); addEventListener('resize', yerlestir); try { $('#kod').value = localStorage.getItem('mahalle-kod') || ''; } catch { } kodOku();
}
function adrese() { const a = adres(); if (!a || D.mesgul) return; if (D.mac && !D.acilis && D.mac.tohum === a.no && D.mac.takimlar.join() === a.t.join()) { git(a.an); oynat(true); } else { D.sec = [...a.t]; secimYaz(); macOyna(a.t, a.no, { an: a.an }).catch(() => {}); } }
function adres() { const m = /^#([a-z]+)-([a-z]+)-(\d{1,12})(?:@([\d.]+))?$/.exec(location.hash); return m && KADRO[m[1]]?.dosya && KADRO[m[2]]?.dosya && m[1] !== m[2] ? { t: [m[1], m[2]], no: +m[3], an: +(m[4] || 0) } : null; }

let sonTs = 0;
function kare(ts) {
  requestAnimationFrame(kare); const ms = ts - sonTs, dt = Math.min(Math.max(ms, 0), 100) / 1000; sonTs = ts; sn += dt; if (!D.izle) return;
  const once = D.tau; if (D.oynuyor || D.acilis) { D.tau += dt * (D.acilis ? 1 : D.hiz); if (D.tau >= D.son) { if (D.acilis) D.tau = 0; else { D.tau = D.son; oynat(false); } } if (!D.acilis) { sesler(once, D.tau); if (!D.bittiMi && D.tau >= D.mac.sure + 2.4) { D.bittiMi = true; if (D.kendi?.sonuc && D.mac.takimlar[0] === 'senin') { sekme('kendi'); kendiSkor(); panel(true); } } } }
  const o = sinirla(D.tau / D.mac.sure), aksam = 0.86 * yumusak(0.42, 1, o); mahalle.guncelle(sn, { aksam, ruzgar: 1 }); D.izle.guncelle(D.tau, sn); const karart = kamera(dt); sahne.updateMatrixWorld(true); cizici.ciz(sahne, kam, { karart, bulanik: 0 }); arayuz(); if (D.duzey === null && !document.hidden) olcer.kare(ms, cizici.duzey);
}

(async () => {
  const yaz = (m, o) => { $('#perdeYazi').textContent = m; $('.yol i').style.width = o + '%'; };
  try {
    cizici = new Cizici(tuval); const dokunma = matchMedia('(pointer: coarse)').matches, yavas = /intel|swiftshader|llvmpipe|basic render/i.test(cizici.kart); cizici.duzey = yavas ? 0 : 1; olcer = new Olcer((d) => { cizici.duzey = dokunma ? Math.min(d, 1) : d; yerlestir(); });
    baglan(); secimKur(); await Promise.all([['800 40px Baloo', 'İşğ 0'], ['600 40px Baloo', 'İşğ'], ['700 20px Nunito', 'İşğ'], ['800 20px Nunito', 'İşğ'], ['600 20px Nunito', 'İşğ'], ['400 14px Kod', 'İşğ']].map(([f, m]) => document.fonts.load(f, m))); secimKur(); yaz('Sokak süpürülüyor', 18);
    mahalle = await Mahalle.kur({ ayrinti: KALITE[cizici.duzey].ayrinti }); sahne.add(mahalle); yaz('Çocuklar ayakkabısını bağlıyor', 58); const a = adres(), t = a ? a.t : ['chatgpt', 'claude'], s = await calistir({ is: 'mac', kodlar: await Promise.all(t.map(kodAl)), tohum: a ? a.no : 202612263 }); yaz('Teyze balkona çıkıyor', 84); await sahneyeKoy({ ...s, takimlar: t }); yerlestir(); sahne.updateMatrixWorld(true); yaz('Tebeşirle çizgiler çekiliyor', 93); if (cizici.r.compileAsync) await Promise.race([cizici.r.compileAsync(sahne, kam).catch(() => {}), new Promise((v) => setTimeout(v, 25000))]);
    if (a) { D.sec = [...t]; secimYaz(); D.acilis = false; document.body.classList.remove('acilis'); tabelaKur(); git(a.an); $('#kumanda').hidden = false; oynat(true); panel(false); } else { D.tau = 6; panelKay(); } kay = D.kay; requestAnimationFrame((ts) => { sonTs = ts; kare(ts); $('#perde').classList.add('gitti'); setTimeout(() => { $('#perde').hidden = true; olcer.sifirla(30); }, 700); });
  } catch (e) { console.error(e); yaz(/WebGL/i.test(String(e)) ? 'Tarayıcın 3B çizemiyor. Başka bir tarayıcıda ya da bilgisayarda dene.' : 'Açılırken bir sorun oldu, sayfayı yenile.', 100); }
})();
