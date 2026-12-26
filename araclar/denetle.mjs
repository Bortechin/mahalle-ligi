import fs from 'node:fs'; import path from 'node:path';
import { Mac } from '../cekirdek/mac.js';
import { yukle, KOK } from './yukle.mjs';
const rakip = yukle('bizim-mahalle');
const adlar = process.argv.slice(2); for (const ad of adlar.length ? adlar : ['chatgpt', 'claude', 'gemini', 'grok']) {
  const T = yukle(ad), kod = fs.readFileSync(path.join(KOK, 'takimlar', ad + '.js'), 'utf8').trimEnd(), ms = [], bozuk = new Set(); let hata = 0;
  for (let t = 1; t <= 12; t++) {
    const o = T(t), asil = o.oyna.bind(o);
    o.oyna = (d) => { const b = performance.now(), r = asil(d); ms.push(performance.now() - b); if (!Array.isArray(r)) bozuk.add('dizi değil'); else for (const e of r) { if (!e) { bozuk.add('boş emir'); continue; } if (![e.x, e.y].every(Number.isFinite)) bozuk.add('x/y sayı değil'); if (e.vur && ![e.vur.x, e.vur.y, e.vur.guc].every(Number.isFinite)) bozuk.add('vur sayı değil'); } return r; };
    hata += new Mac([o, rakip(t)], { tohum: 5000 + t }).oynat().hata[0];
  }
  const isinma = ms.slice(300).sort((a, b) => a - b), q = (x) => isinma[Math.floor(x * (isinma.length - 1))].toFixed(2), o = T(1);
  console.log(`${ad}: ${kod.length} karakter ${kod.length <= 12000 ? 'uygun' : 'SINIRI ' + (kod.length - 12000) + ' AŞTI'} | ad ${[...o.ad].length} harf | hata ${hata} | ${[...bozuk].join(', ') || 'emirler düzgün'} | süre ortanca ${q(0.5)} ms, %99 ${q(0.99)} ms, 5 ms üstü ${isinma.filter((x) => x > 5).length}/${isinma.length}`);
}
