(() => {
  const F = new Float64Array(1), U = new Uint32Array(F.buffer), ust = (x) => { F[0] = x; return U[1] | 0; }, kur = (h) => { U[1] = h; U[0] = 0; return F[0]; }, yerli = { sin: Math.sin, cos: Math.cos, exp: Math.exp }, mutlak = Math.abs, kok = Math.sqrt, KATLAR = Array.from({ length: 32 }, (_, i) => ust((i + 1) * 1.5707963267948966));
  const P1 = 1.57079632673412561417, P1T = 6.07710050650619224932e-11, P2 = 6.07710050630396597660e-11, P2T = 2.02226624879595063154e-21, P3 = 2.02226624871116645580e-21, P3T = 8.47842766036889956997e-32; let y0 = 0, y1 = 0;
  const sinus = (x, y, iy) => { if ((ust(x) & 0x7fffffff) < 0x3e400000) return x; const z = x * x, v = z * x, r = 8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))); return iy ? x - ((z * (0.5 * y - v * r) - y) - v * -1.66666666666666324348e-01) : x + v * (-1.66666666666666324348e-01 + z * r); };
  const kosinus = (x, y) => { const ix = ust(x) & 0x7fffffff; if (ix < 0x3e400000) return 1; const z = x * x, r = z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11))))); if (ix < 0x3fd33333) return 1 - (0.5 * z - (z * r - x * y)); const q = ix > 0x3fe90000 ? 0.28125 : kur(ix - 0x00200000), iz = 0.5 * z - q; return (1 - q) - (iz - (z * r - x * y)); };
  function indir(x) {
    const hx = ust(x), ix = hx & 0x7fffffff;
    if (ix < 0x4002d97c) { const s = hx > 0 ? 1 : -1; let z = x - s * P1; if (ix !== 0x3ff921fb) { y0 = z - s * P1T; y1 = (z - y0) - s * P1T; } else { z -= s * P2; y0 = z - s * P2T; y1 = (z - y0) - s * P2T; } return s; }
    let t = mutlak(x); const n = Math.trunc(t * 6.36619772367581382433e-01 + 0.5); let r = t - n * P1, w = n * P1T; y0 = r - w;
    if (!(n < 32 && ix !== KATLAR[n - 1])) { const j = ix >> 20; if (j - ((ust(y0) >> 20) & 0x7ff) > 16) { t = r; w = n * P2; r = t - w; w = n * P2T - ((t - r) - w); y0 = r - w; if (j - ((ust(y0) >> 20) & 0x7ff) > 49) { t = r; w = n * P3; r = t - w; w = n * P3T - ((t - r) - w); y0 = r - w; } } }
    y1 = (r - y0) - w; if (hx < 0) { y0 = -y0; y1 = -y1; return -n; } return n;
  }
  function sin(x) { x = +x; const ix = ust(x) & 0x7fffffff; if (ix <= 0x3fe921fb) return sinus(x, 0, 0); if (ix > 0x413921fb) return yerli.sin(x); const n = indir(x) & 3; return n === 0 ? sinus(y0, y1, 1) : n === 1 ? kosinus(y0, y1) : n === 2 ? -sinus(y0, y1, 1) : -kosinus(y0, y1); }
  function cos(x) { x = +x; const ix = ust(x) & 0x7fffffff; if (ix <= 0x3fe921fb) return kosinus(x, 0); if (ix > 0x413921fb) return yerli.cos(x); const n = indir(x) & 3; return n === 0 ? kosinus(y0, y1) : n === 1 ? -sinus(y0, y1, 1) : n === 2 ? -kosinus(y0, y1) : sinus(y0, y1, 1); }
  function exp(x) {
    x = +x; const h = ust(x), eksi = h < 0 ? 1 : 0, hx = h & 0x7fffffff; if (hx >= 0x40862e42) return yerli.exp(x); let k = 0, hi = 0, lo = 0;
    if (hx > 0x3fd62e42) { if (hx < 0x3ff0a2b2) { if (x === 1) return 2.718281828459045; hi = x - (eksi ? -1 : 1) * 6.93147180369123816490e-01; lo = (eksi ? -1 : 1) * 1.90821492927058770002e-10; k = 1 - eksi - eksi; } else { k = Math.trunc(1.44269504088896338700 * x + (eksi ? -0.5 : 0.5)); hi = x - k * 6.93147180369123816490e-01; lo = k * 1.90821492927058770002e-10; } x = hi - lo; } else if (hx < 0x3e300000) return 1 + x;
    const t = x * x, c = x - t * (1.66666666666666019037e-01 + t * (-2.77777777770155933842e-03 + t * (6.61375632143793436117e-05 + t * (-1.65339022054652515390e-06 + t * 4.13813679705723846039e-08)))); if (k === 0) return 1 - ((x * c) / (c - 2) - x); const y = 1 - ((lo - (x * c) / (2 - c)) - hi); return k >= -1021 ? y * kur(0x3ff00000 + (k << 20)) : y * kur(0x3ff00000 + ((k + 1000) << 20)) * 9.33263618503218878990e-302;
  }
  const HI = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800], LO = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17], A = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02, 6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02];
  function atan(x) {
    x = +x; if (x !== x) return x; const hx = ust(x), ix = hx & 0x7fffffff; let i = -1; if (ix >= 0x44100000) return hx > 0 ? HI[3] + LO[3] : -HI[3] - LO[3];
    if (ix < 0x3fdc0000) { if (ix < 0x3e400000) return x; } else { x = mutlak(x); if (ix < 0x3fe60000) { i = 0; x = (2 * x - 1) / (2 + x); } else if (ix < 0x3ff30000) { i = 1; x = (x - 1) / (x + 1); } else if (ix < 0x40038000) { i = 2; x = (x - 1.5) / (1 + 1.5 * x); } else { i = 3; x = -1 / x; } }
    const z = x * x, w = z * z, s1 = z * (A[0] + w * (A[2] + w * (A[4] + w * (A[6] + w * (A[8] + w * A[10]))))), s2 = w * (A[1] + w * (A[3] + w * (A[5] + w * (A[7] + w * A[9])))); if (i < 0) return x - x * (s1 + s2); const s = HI[i] - ((x * (s1 + s2) - LO[i]) - x); return hx < 0 ? -s : s;
  }
  function atan2(y, x) {
    y = +y; x = +x; if (x !== x || y !== y) return NaN; if (x === 1) return atan(y); const PI = Math.PI, hx = ust(x), hy = ust(y), ix = hx & 0x7fffffff, iy = hy & 0x7fffffff; if (y === 0) return hx < 0 ? (hy < 0 ? -PI : PI) : y; if (x === 0) return hy < 0 ? -PI / 2 : PI / 2; if (ix === 0x7ff00000 || iy === 0x7ff00000) { const a = ix === iy ? (hx < 0 ? 0.75 * PI : 0.25 * PI) : ix === 0x7ff00000 ? (hx < 0 ? PI : 0) : PI / 2; return hy < 0 ? -a : a; }
    const k = (iy - ix) >> 20; let z, arti = hx >= 0; if (k > 60) { z = PI / 2 + 0.5 * 1.2246467991473531772e-16; arti = true; } else z = hx < 0 && k < -60 ? 0 : atan(mutlak(y / x)); return arti ? (hy < 0 ? -z : z) : hy < 0 ? (z - 1.2246467991473531772e-16) - PI : PI - (z - 1.2246467991473531772e-16);
  }
  function hypot(...l) { let en = 0, bos = false; for (let i = 0; i < l.length; i++) { const a = mutlak(+l[i]); l[i] = a; if (a !== a) bos = true; else if (a > en) en = a; } if (en === Infinity) return Infinity; if (bos) return NaN; if (en === 0) return 0; let t = 0, f = 0; for (const a of l) { const n = a / en, s = n * n - f, o = t + s; f = (o - t) - s; t = o; } return kok(t) * en; }
  function log(x) {
    x = +x; let h = ust(x), k = 0; if (x === 0) return -Infinity; if (h < 0 || x !== x) return NaN; if (h >= 0x7ff00000) return x; if (h < 0x00100000) { k = -54; x *= 18014398509481984; h = ust(x); } k += (h >> 20) - 1023; h &= 0x000fffff; let i = (h + 0x95f64) & 0x100000; F[0] = x; U[1] = h | (i ^ 0x3ff00000); x = F[0]; k += i >> 20; const f = x - 1, L = 6.93147180369123816490e-01, l = 1.90821492927058770002e-10;
    if ((0x000fffff & (2 + h)) < 3) { if (f === 0) return k === 0 ? 0 : k * L + k * l; const R = f * f * (0.5 - 0.33333333333333333 * f); return k === 0 ? f - R : k * L - ((R - k * l) - f); }
    const s = f / (2 + f), z = s * s, w = z * z, R = z * (6.666666666666735130e-01 + w * (2.857142874366239149e-01 + w * (1.818357216161805012e-01 + w * 1.479819860511658591e-01))) + w * (3.999999999940941908e-01 + w * (2.222219843214978396e-01 + w * 1.531383769920937332e-01)); i = (h - 0x6147a) | (0x6b851 - h);
    if (i > 0) { const q = 0.5 * f * f; return k === 0 ? f - (q - s * (q + R)) : k * L - ((q - (s * (q + R) + k * l)) - f); } return k === 0 ? f - s * (f - R) : k * L - ((s * (f - R) - k * l) - f);
  }
  Object.assign(Math, { sin, cos, exp, log, atan, atan2, hypot });
})();
