import { Mac, zar } from '../cekirdek/mac.js';
import { yukle } from './yukle.mjs';
const [adlar = 'claude,chatgpt,gemini,grok', n = '1', bas = '20261226', kip = process.argv[2] ? '' : 'yaz'] = process.argv.slice(2), L = adlar.split(','), T = Object.fromEntries(L.map((x) => [x, yukle(x)]));
const oyna = (a, b, tohum) => { for (let e = 0; ; e++) { const t = tohum + e * 7, m = new Mac([T[a](t * 10), T[b](t * 10 + 1)], { tohum: t }), s = m.oynat(); if (s.kazanan !== null) return { a, b, tohum: t, tekrar: e, kazanan: s.kazanan ? b : a, skor: s.skor.join('-'), altin: s.altin, penalti: s.penalti, teyze: s.teyze, korner: s.korner.join('-'), sut: s.sut.join('-') }; } };
const say = { kupa: {}, final: {} };
for (let i = 0; i < +n; i++) {
  const k = +bas + i, r = zar(k), s = [...L]; for (let j = s.length - 1; j > 0; j--) { const q = Math.floor(r() * (j + 1)); [s[j], s[q]] = [s[q], s[j]]; }
  const y1 = oyna(s[0], s[1], k * 10 + 1), y2 = oyna(s[2], s[3], k * 10 + 2), f = oyna(y1.kazanan, y2.kazanan, k * 10 + 3);
  for (const x of [y1.kazanan, y2.kazanan]) say.final[x] = (say.final[x] || 0) + 1; say.kupa[f.kazanan] = (say.kupa[f.kazanan] || 0) + 1;
  if (kip === 'yaz') console.log('Yarı final 1', y1, '\nYarı final 2', y2, '\nFinal', f);
}
console.log(JSON.stringify({ kac: +n, ...say }));
