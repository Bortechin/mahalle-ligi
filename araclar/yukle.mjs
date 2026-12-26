import vm from 'node:vm'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { zar } from '../cekirdek/mac.js';
export const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function yukle(ad) {
  const f = path.join(KOK, 'takimlar', ad + '.js'); if (!fs.existsSync(f)) { console.error(`takimlar/${ad}.js bulunamadı. Olan takımlar: ${fs.readdirSync(path.join(KOK, 'takimlar')).filter((x) => x.endsWith('.js')).map((x) => x.slice(0, -3)).join(', ')}`); process.exit(1); } const kod = fs.readFileSync(f, 'utf8'); if (/\bimport\s*[({'"*]|\brequire\s*\(/.test(kod.replace(/\/\/.*$/gm, ''))) throw new Error(ad + ': dışarıdan bir şey yüklüyor');
  const oda = vm.createContext({ console: { log() {} } }, { codeGeneration: { strings: false, wasm: false } }); vm.runInContext('"use strict"; delete globalThis.WebAssembly;', oda);
  vm.runInContext(kod.replace(/export\s+default/, 'globalThis.__T ='), oda, { timeout: 500, filename: ad + '.js' }); const T = oda.__T; if (typeof T?.oyna !== 'function') throw new Error(ad + ': oyna işlevi yok');
  const sar = vm.runInContext('(j) => { try { return JSON.stringify(globalThis.__T.oyna(globalThis.__al(j))) } catch (e) { return JSON.stringify({ __hata: String(e && e.message || e) }) } }', oda);
  return (tohum) => {
    const r = zar(tohum); oda.__rastgele = () => r(); vm.runInContext('Math.random = () => __rastgele(); globalThis.__hafiza = {}; globalThis.__al = (j) => { const d = JSON.parse(j); d.hafiza = globalThis.__hafiza; return d; };', oda);
    const o = { dosya: ad, ad: String(T.ad || ad), tezahurat: String(T.tezahurat || ''), taktik: String(T.taktik || ''), enUzun: 0, toplam: 0, kac: 0, oyna(d) { const b = performance.now(), { hafiza, ...q } = d; void hafiza; const s = sar(JSON.stringify(q)), g = performance.now() - b; o.enUzun = Math.max(o.enUzun, g); o.toplam += g; o.kac++; const c = s === undefined ? null : JSON.parse(s); if (c && c.__hata) throw new Error(c.__hata); return c; } }; return o;
  };
}
