(() => {
  const gonder = self.postMessage.bind(self), saat = performance.now.bind(performance), Islev = Function, KAPALI = ['fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'EventSource', 'WebTransport', 'importScripts', 'indexedDB', 'caches', 'BroadcastChannel', 'MessageChannel', 'Worker', 'SharedWorker', 'postMessage', 'close', 'navigator', 'location', 'Request', 'RTCPeerConnection', 'WebAssembly', 'setTimeout', 'setInterval', 'queueMicrotask', 'requestAnimationFrame', 'performance'];
  let rast = () => 0.5; Math.random = () => rast();
  for (const ad of KAPALI) for (let o = self; o; o = Object.getPrototypeOf(o)) if (Object.prototype.hasOwnProperty.call(o, ad)) try { Object.defineProperty(o, ad, { value: undefined, writable: false, configurable: false }); } catch { try { o[ad] = undefined; } catch { } }
  const YERLI = [Math, JSON, Object, Array, Array.prototype, Object.getPrototypeOf([][Symbol.iterator]()), Number, Number.prototype, String, String.prototype, Function.prototype, RegExp.prototype, Set.prototype, Map.prototype]; for (const o of YERLI) Object.freeze(o); Object.preventExtensions(Object.prototype);

  const EN_COK = 45000;
  const CIKIS = /^[ \t]*export\s+default\b/m, hazirla = (kod) => kod.replace(CIKIS.test(kod) ? CIKIS : /export\s+default/, '__T =').replace(/^[ \t]*export\s+(?=(?:const|let|var|function|class|async)\b)/gm, '');
  function kur(kod) {
    if (/\bimport\s*[({'"*]|^\s*import\s|\brequire\s*\(/m.test(kod.replace(/\/\/.*$/gm, ''))) throw new Error('Kod dışarıdan bir şey yüklüyor. Hepsi tek parça olmalı.'); if (!/export\s+default/.test(kod)) throw new Error('Kodda "export default" yok. Yapay zekânın verdiği kodun tamamını yapıştır.');
    let f; try { f = new Islev(...KAPALI.filter((a) => a !== 'WebAssembly'), 'self', 'globalThis', '"use strict"; let __T; ' + hazirla(kod) + '\n; return __T;'); } catch (e) { throw new Error('Kod yarım ya da bozuk, cevabın tamamını yapıştır. (' + String(e?.message || e).slice(0, 120) + ')'); } const T = f(); if (typeof T?.oyna !== 'function') throw new Error('Takımda "oyna" işlevi yok.'); return T;
  }
  const kimlik = (T) => ({ ad: String(T.ad || 'Adsız Takım').slice(0, 40), tezahurat: String(T.tezahurat || '').slice(0, 160), taktik: String(T.taktik || '').slice(0, 400) });
  function sar(T, tohum, olc) {
    const r = zar(tohum), hafiza = {}; return { ...kimlik(T), oyna(d) { const { hafiza: _, ...q } = d, g = JSON.parse(JSON.stringify(q)); g.hafiza = hafiza; rast = r; const b = olc ? saat() : 0, s = T.oyna(g); if (olc) olc(saat() - b, s); const m = JSON.stringify(s); return m === undefined ? null : JSON.parse(m); } };
  }
  function oynat(m, nabiz) { let n = 0; const b = saat(); while (m.adim() && n++ < 42000) if (n % 60 === 0) { nabiz(m); if (saat() - b > EN_COK) throw new Error('Maç çok uzun sürdü, kod çok yavaş.'); } return m.ozet(); }

  const IS = {
    mac({ kodlar, tohum }) {
      const T = kodlar.map(kur), m = new Mac([sar(T[0], tohum * 10), sar(T[1], tohum * 10 + 1)], { tohum, kayit: true }); let son = saat(); const s = oynat(m, (q) => { if (saat() - son > 120) { son = saat(); gonder({ tur: 'nabiz', oran: Math.min(0.98, 1 - Math.max(0, q.kalan) / q.sure) }); } }), iz = new Float32Array(m.iz), k = T.map(kimlik);
      gonder({ tur: 'bitti', sonuc: { adlar: k.map((x) => x.ad), tezahurat: k.map((x) => x.tezahurat), taktik: k.map((x) => x.taktik), tohum, en: IZ_EN, hz: 60, tik: iz.length / IZ_EN, sure: iz.length / IZ_EN / 60, ozet: s, olaylar: m.olay, iz } }, [iz.buffer]);
    },
    cok({ kodlar, bas, son }) {
      const T = kodlar.map(kur), t = { kac: 0, galip: 0, berabere: 0, attigi: 0, yedigi: 0, hata: 0 };
      for (let i = bas; i < son; i++) { const ters = i % 2, c = ters ? [T[1], T[0]] : T, tohum = 9000 + i, s = oynat(new Mac([sar(c[0], tohum * 10), sar(c[1], tohum * 10 + 1)], { tohum }), () => gonder({ tur: 'nabiz' })), k = ters ? 1 : 0; t.kac++; if (s.kazanan === k) t.galip++; else if (s.kazanan === null) t.berabere++; t.attigi += s.skor[k]; t.yedigi += s.skor[1 - k]; t.hata += s.hata[k]; gonder({ tur: 'nabiz', ara: { ...t } }); }
      gonder({ tur: 'bitti', sonuc: t });
    },
    denetle({ kodlar }) {
      const T = kodlar.map(kur), ms = [], bozuk = new Set(), olay = []; let hata = 0; const N = 4;
      const olc = (u, r) => { ms.push(u); if (!Array.isArray(r)) { bozuk.add('oyna bir dizi döndürmeli'); return; } for (const e of r) { if (!e) { bozuk.add('listede boş emir var'); continue; } if (![e.x, e.y].every(Number.isFinite)) bozuk.add('x ya da y sayı değil'); if (e.vur && ![e.vur.x, e.vur.y, e.vur.guc].every(Number.isFinite)) bozuk.add('vur içindeki değerlerden biri sayı değil'); } };
      for (let t = 1; t <= N; t++) { const m = new Mac([sar(T[0], t, olc), sar(T[1], t)], { tohum: 5000 + t }), s = oynat(m, () => gonder({ tur: 'nabiz' })); hata += s.hata[0]; const h = m.olay.find((o) => o.tur === 'hata' && o.k === 0); if (h) olay.push(h.mesaj); gonder({ tur: 'nabiz', oran: t / N }); }
      const s = ms.slice(Math.min(200, ms.length >> 2)).sort((a, b) => a - b), q = (x) => s[Math.floor(x * (s.length - 1))] ?? 0; gonder({ tur: 'bitti', sonuc: { ...kimlik(T[0]), hata, mesaj: olay[0] || '', bozuk: [...bozuk], ortanca: q(0.5), yuksek: q(0.99), asan: s.length ? s.filter((x) => x > 5).length / s.length : 0 } });
    },
  };
  const acikla = (m) => (/read[- ]only property|not extensible|redefine property/i.test(m) ? 'Kod, Math ve JSON gibi yerleşik işlevleri değiştirmeye çalışıyor. Sahaya böyle çıkamaz.' : m);
  self.onmessage = ({ data, isTrusted }) => { if (!isTrusted) return; self.onmessage = null; try { IS[data.is](data); } catch (e) { const s = /<anonymous>:(\d+):(\d+)/.exec(String(e?.stack || '')); gonder({ tur: 'hata', mesaj: acikla(String(e?.message || e)).slice(0, 300), satir: s && !/yapıştır|parça/.test(e?.message) ? Math.max(1, +s[1] - 2) : null }); } };
})();
