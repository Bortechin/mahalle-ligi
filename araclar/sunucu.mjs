import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), KAPI = +(process.env.PORT || 4177), SON = KAPI + 20, TUR = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.md': 'text/plain', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
let kapi = KAPI; const sunucu = http.createServer((s, c) => {
  let y; try { y = decodeURIComponent(new URL(s.url, 'http://yerel').pathname); } catch { c.writeHead(400).end(); return; } const f = path.join(KOK, y === '/' ? 'index.html' : y);
  if (!f.startsWith(KOK + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { c.writeHead(404).end('yok'); return; } const t = TUR[path.extname(f)] || 'application/octet-stream'; c.writeHead(200, { 'content-type': /^text|json/.test(t) ? t + '; charset=utf-8' : t, 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(c);
});
sunucu.on('error', (e) => { if (e.code !== 'EADDRINUSE' || kapi >= SON) { console.error(`Sunucu açılamadı: ${e.message}`); process.exit(1); } sunucu.listen(++kapi, '127.0.0.1'); });
sunucu.on('listening', () => {
  const a = `http://127.0.0.1:${kapi}`; console.log(`Mahalle Ligi hazır: ${a}\nKapatmak için Ctrl+C`); if (process.argv.includes('--acma')) return;
  const [k, ...x] = process.platform === 'win32' ? ['cmd', '/c', 'start', '', a] : process.platform === 'darwin' ? ['open', a] : ['xdg-open', a]; spawn(k, x, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
});
sunucu.listen(kapi, '127.0.0.1');
