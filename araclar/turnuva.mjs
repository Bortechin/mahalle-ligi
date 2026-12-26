import { Mac } from '../cekirdek/mac.js';
import { yukle } from './yukle.mjs';
const [adlar = 'chatgpt,claude,gemini,grok', n = process.argv[2] ? '100' : '10', bas = '1'] = process.argv.slice(2), L = adlar.split(','), N = +n, T = Object.fromEntries(L.map((x) => [x, yukle(x)]));
const puan = Object.fromEntries(L.map((x) => [x, { oyun: 0, galip: 0, berabere: 0, attigi: 0, yedigi: 0, hata: 0, enUzunMs: 0, gecikme: 0 }])), ikili = {};
for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (let t = 0; t < N; t++) {
  const ters = t % 2, c = ters ? [L[j], L[i]] : [L[i], L[j]], tohum = +bas + t, o = c.map((x, k) => T[x](tohum * 10 + k)), m = new Mac(o, { tohum }), s = m.oynat();
  c.forEach((x, k) => { const p = puan[x]; p.oyun++; p.attigi += s.skor[k]; p.yedigi += s.skor[1 - k]; p.hata += s.hata[k]; if (s.kazanan === k) p.galip++; else if (s.kazanan === null) p.berabere++; p.enUzunMs = Math.max(p.enUzunMs, o[k].enUzun); p.gecikme += o[k].toplam / o[k].kac; });
  const a = `${L[i]} - ${L[j]}`; ikili[a] ??= [0, 0, 0, 0, 0]; const k = ters ? 1 : 0; ikili[a][s.kazanan === null ? 1 : s.kazanan === k ? 0 : 2]++; ikili[a][3] += s.skor[k]; ikili[a][4] += s.skor[1 - k];
}
for (const [x, p] of Object.entries(puan).sort((a, b) => b[1].galip - a[1].galip)) console.log(x.padEnd(15), `galibiyet %${((100 * p.galip) / p.oyun).toFixed(1)}`, `gol ${(p.attigi / p.oyun).toFixed(2)}-${(p.yedigi / p.oyun).toFixed(2)}`, `hata ${p.hata}`, `ortalama ${(p.gecikme / p.oyun).toFixed(2)} ms, en uzun ${p.enUzunMs.toFixed(1)} ms`);
for (const [a, v] of Object.entries(ikili)) console.log(a.padEnd(30), `${v[0]} galibiyet, ${v[1]} berabere, ${v[2]} yenilgi`, `gol ${(v[3] / N).toFixed(2)}-${(v[4] / N).toFixed(2)}`);
