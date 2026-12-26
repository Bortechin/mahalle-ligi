const CL = (v, a, b) => (Number.isFinite(v) ? (v < a ? a : v > b ? b : v) : a);
const DIST = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

function predBall(top) {
  const pts = [{ x: top.x, y: top.y, vx: top.vx || 0, vy: top.vy || 0, t: 0 }];
  let x = top.x, y = top.y, vx = top.vx || 0, vy = top.vy || 0;
  const drag = (top.z || 0) > 0.15 ? 0.98 : 0.935;
  for (let i = 1; i <= 14; i++) {
    x += vx * 0.1;
    y += vy * 0.1;
    if (y > 6.85) { y = 13.7 - y; vy = -vy * 0.78; }
    else if (y < -6.85) { y = -13.7 - y; vy = -vy * 0.78; }
    vx *= drag;
    vy *= drag;
    pts.push({ x: CL(x, -18, 18), y: CL(y, -6.9, 6.9), vx, vy, t: i * 0.1 });
  }
  return pts;
}

function minOppDist(x, y, opps, skipId) {
  let m = 99;
  for (let i = 0; i < opps.length; i++) {
    const o = opps[i];
    if (o.id === skipId) continue;
    const d = DIST(x, y, o.x + (o.vx || 0) * 0.15, o.y + (o.vy || 0) * 0.15);
    if (d < m) m = d;
  }
  return m;
}

function segClear(ax, ay, bx, by, opps, skipId) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  if (l2 < 1e-4) return 99;
  let m = 99;
  for (let i = 0; i < opps.length; i++) {
    const o = opps[i];
    if (o.id === skipId) continue;
    const ox = o.x + (o.vx || 0) * 0.2, oy = o.y + (o.vy || 0) * 0.2;
    const s = ((ox - ax) * dx + (oy - ay) * dy) / l2;
    if (s < 0.05 || s > 0.98) continue;
    const d = DIST(ox, oy, ax + s * dx, ay + s * dy);
    if (d < m) m = d;
  }
  return m;
}

function findOppGK(opps) {
  let gk = null, best = 5.5;
  for (let i = 0; i < opps.length; i++) {
    const d = DIST(opps[i].x, opps[i].y, 18, 0);
    if (d < best) { best = d; gk = opps[i]; }
  }
  return gk;
}

function bestShot(p, opps, oppGK, plastik, cornerBonus) {
  const ys = plastik ? [-1.0, -0.5, 0, 0.5, 1.0] : [-1.32, -0.88, -0.44, 0, 0.44, 0.88, 1.32];
  let best = { score: -99, vur: null };
  for (let i = 0; i < ys.length; i++) {
    const ty = ys[i], dist = DIST(p.x, p.y, 18, ty);
    if (dist > 22 && oppGK) continue;
    const clr = segClear(p.x, p.y, 18, ty, opps, oppGK ? oppGK.id : -1);
    if (clr < 0.58) continue;
    const guc = plastik ? CL(0.72 + dist * 0.009, 0.74, 0.85) : CL(0.84 + dist * 0.009, 0.86, 0.98);
    const tF = dist / ((4 + 13.5 * guc) * 0.88);
    let sc = 15.5 - dist * 0.82 - Math.abs(p.y) * 0.32 + cornerBonus + Math.min(clr, 2.4) * 1.05;
    if (!oppGK) {
      sc += 11;
    } else {
      const gy = CL(oppGK.y + (oppGK.vy || 0) * Math.min(0.25, tF), -1.6, 1.6);
      if (oppGK.x < 14.3) sc += 5.5;
      sc += (Math.abs(ty - gy) - (0.72 + tF * 3.0)) * 4.2;
    }
    if (plastik) sc -= dist * 0.24;
    if ((18 - p.x) / Math.max(0.5, Math.abs(p.y)) < 0.72) sc -= 3.2;
    if (sc > best.score) best = { score: sc, vur: { x: 18, y: ty, guc, hava: plastik ? 0 : 0.05 } };
  }
  return best;
}

function bestPass(p, biz, opps, oppGK, plastik, gkId) {
  let best = { score: -99, vur: null, tm: null };
  for (let i = 0; i < biz.length; i++) {
    const tm = biz[i];
    if (tm.id === p.id) continue;
    const tx = CL(tm.x + (tm.vx || 0) * 0.28 + (tm.x > p.x ? 0.55 : 0), -16.2, 16.5);
    const ty = CL(tm.y + (tm.vy || 0) * 0.28, -6.1, 6.1);
    const dP = DIST(p.x, p.y, tx, ty);
    if (dP < 2.2 || dP > 23) continue;
    const sp = minOppDist(tx, ty, opps, -1);
    if (tx < -10 && Math.abs(ty) < 3.2 && sp < 4.2) continue;
    if (tm.id === gkId && (p.x > -4 || sp < 4.0)) continue;

    let val = (tx - p.x) * 0.62 + Math.min(sp, 5) * 1.45 - (tm.id === gkId ? 6.5 : 0);
    if (dP > 15) val -= (dP - 15) * 0.45;
    if (tx > 5.5) val += Math.max(0, bestShot(tm, opps, oppGK, plastik, 0).score) * 0.58;

    const clr = segClear(p.x, p.y, tx, ty, opps, -1);
    if (clr >= 1.05) {
      const sc = val + Math.min(clr, 3) * 1.25;
      if (sc > best.score) {
        const guc = CL(0.18 + dP * 0.043, 0.24, plastik ? 0.78 : 0.86);
        best = { score: sc, vur: { x: tx, y: ty, guc, hava: 0 }, tm };
      }
    } else if (dP < 15.5) {
      const wy = (p.y + ty >= 0) ? 7 : -7;
      const ry = 2 * wy - ty;
      const denom = ry - p.y;
      if (Math.abs(denom) > 0.5) {
        const tW = (wy - p.y) / denom;
        if (tW > 0.14 && tW < 0.86) {
          const wx = p.x + (tx - p.x) * tW;
          if (wx > -15.5 && wx < 16.5) {
            const c1 = segClear(p.x, p.y, wx, wy, opps, -1);
            const c2 = segClear(wx, wy, tx, ty, opps, -1);
            const bD = DIST(p.x, p.y, wx, wy) + DIST(wx, wy, tx, ty);
            if (c1 >= 1.05 && c2 >= 1.05 && bD < 17.5) {
              const sc = val + Math.min(c1, c2, 2.5) * 0.95 - 0.5;
              if (sc > best.score) {
                const guc = CL(0.22 + bD * 0.047, 0.3, plastik ? 0.8 : 0.88);
                best = { score: sc, vur: { x: wx, y: wy, guc, hava: 0 }, tm };
              }
            }
          }
        }
      }
    }
  }
  return best;
}

function safeCarY(y, ay) {
  const up = ay + 2.75, dn = ay - 2.75;
  if (up > 6.35) return dn;
  if (dn < -6.35) return up;
  return Math.abs(y - up) <= Math.abs(y - dn) ? up : dn;
}

function avoidCar(p, tx, ty, hiz, araba) {
  if (!araba) return { x: tx, y: ty, hiz };
  const ay = araba.y, dir = (araba.vx || 0) >= 0 ? 1 : -1;
  const rel = (p.x - araba.x) * dir;
  const near = rel > -4.8 && rel < 26;
  if (near && Math.abs(p.y - ay) < 2.55) {
    return { x: CL(p.x, -17.6, 17.6), y: CL(safeCarY(p.y, ay), -6.6, 6.6), hiz: 1 };
  }
  let ny = ty;
  if (Math.abs(ny - ay) < 2.55) ny = safeCarY(ny, ay);
  if (near && (p.y - ay) * (ny - ay) < 0) ny = safeCarY(p.y, ay);
  return { x: tx, y: CL(ny, -6.6, 6.6), hiz };
}

function mkCmd(p, tx, ty, hiz, araba, vur) {
  const a = avoidCar(p, CL(tx, -17.7, 17.7), CL(ty, -6.7, 6.7), hiz, araba);
  const d = DIST(p.x, p.y, a.x, a.y);
  let sp = a.hiz;
  if (d < 0.35 && (!araba || Math.abs(p.y - araba.y) >= 2.55)) sp = Math.min(sp, 0.12);
  const v = vur ? { x: CL(vur.x, -18, 18), y: CL(vur.y, -7, 7), guc: CL(vur.guc, 0.05, 1), hava: CL(vur.hava, 0, 1) } : null;
  return { id: p.id, x: a.x, y: a.y, hiz: CL(sp, 0, 1), vur: v };
}

function pace(p, tx, ty, urgent) {
  const d = DIST(p.x, p.y, tx, ty);
  if (urgent) return d < 0.4 ? 0.3 : 1;
  if (d > 5.0) return p.nefes > 0.35 ? 0.92 : 0.72;
  if (d > 1.8) return p.nefes > 0.45 ? 0.72 : 0.52;
  return d > 0.45 ? 0.4 : 0.08;
}

function gkPos(gk, top, pred, araba) {
  if ((top.vx || 0) < -1.2) {
    for (let i = 1; i < pred.length; i++) {
      const a = pred[i - 1], b = pred[i];
      if (b.x <= -17.0 && a.x > -17.3) {
        const f = CL((-17.3 - a.x) / (b.x - a.x || -1e-4), 0, 1);
        const hy = a.y + (b.y - a.y) * f;
        if (Math.abs(hy) < 2.6) return mkCmd(gk, -17.35, CL(hy, -1.55, 1.55), 1, araba, null);
      }
    }
  }
  const dG = Math.max(0.4, DIST(top.x, top.y, -18, 0));
  if (dG < 3.45 && !top.elde && Math.hypot(top.vx || 0, top.vy || 0) < 3.5) {
    return mkCmd(gk, top.x, top.y, 1, araba, null);
  }
  const r = dG < 9 ? CL(dG * 0.36, 1.3, 3.25) : (dG < 18 ? 2.45 : 2.1);
  const gx = CL(-18 + ((top.x + 18) / dG) * r, -17.5, -14.6);
  const gy = CL((top.y / dG) * r, -1.45, 1.45);
  return mkCmd(gk, gx, gy, pace(gk, gx, gy, dG < 11), araba, null);
}

function interceptOf(p, pred) {
  const vmax = 5.8 * (0.7 + 0.3 * (p.nefes || 0.5));
  for (let i = 0; i < pred.length; i++) {
    const pt = pred[i];
    if (DIST(p.x, p.y, pt.x, pt.y) <= vmax * pt.t + 0.5) return pt;
  }
  return pred[pred.length - 1];
}

function dribbleTarget(p, top, opps) {
  let gx = 16.6, gy = CL(p.y * 0.35, -2.2, 2.2);
  let dx = gx - p.x, dy = gy - p.y;
  const gl = Math.hypot(dx, dy) || 1;
  dx /= gl; dy /= gl;

  for (let i = 0; i < opps.length; i++) {
    const o = opps[i], od = DIST(p.x, p.y, o.x, o.y);
    if (od > 5.0 || o.x < p.x - 1.4) continue;
    const rx = p.x - o.x, ry = p.y - o.y;
    const w = (5.0 - od) / 5.0;
    const side = Math.abs(ry) > 0.35 ? Math.sign(ry) : (p.y > 0 ? -1 : 1);
    dx += (rx / (od || 1)) * w * 0.55;
    dy += side * w * 1.45;
  }
  if (p.y > 5.4) dy -= (p.y - 5.4) * 0.8;
  if (p.y < -5.4) dy += (-5.4 - p.y) * 0.8;
  const dl = Math.hypot(dx, dy) || 1;
  dx /= dl; dy /= dl;

  if (p.x < -10.5 && top.x < p.x - 0.15 && Math.abs(top.y) < 3.5) {
    return { x: top.x - 0.8, y: top.y + (top.y >= 0 ? 0.65 : -0.65) };
  }
  if (DIST(p.x, p.y, top.x, top.y) > 0.72) {
    return { x: top.x - dx * 0.25, y: top.y - dy * 0.25 };
  }
  return { x: top.x + dx * 1.5, y: top.y + dy * 1.5 };
}

export default {
  ad: 'Duvar Pası FC',
  tezahurat: 'Balkona atma teyze keser, duvarı kullan gazozu iç!',
  taktik: 'Kaleyi sağlama alıp topu yerden kısa ve duvar paslarıyla döndürür, boş köşeyi yakaladığı an sert ve alçaktan bitirir. Araba geçerken önceden yerleşir, nefesini idareli kullanır ve oyuncu sayısı azalsa da oyun disiplinini bozmaz.',

  oyna(d) {
    try {
      const biz = (d && d.biz) || [];
      if (!biz.length) return [];
      const opps = (d && d.onlar) || [];
      const top = d.top || { x: 0, y: 0, vx: 0, vy: 0, z: 0, tur: 'mesin', kimde: null, elde: false };
      const h = d.hafiza || {};
      const durum = d.durum || 'oyun';
      const plastik = top.tur === 'plastik';
      const araba = d.araba || null;
      const oppGK = findOppGK(opps);
      const pred = predBall(top);
      const n = biz.length;
      const winning = d.skor && d.skor[0] > d.skor[1];
      const losing = d.skor && d.skor[0] < d.skor[1];
      const cornerBonus = (d.korner && d.korner[0] % 3 === 2) ? 1.4 : 0;

      h.gkHold = (top.elde && top.kimde === 'biz') ? (h.gkHold || 0) + 1 : 0;
      h.setTick = (durum !== 'oyun' && h.lastDurum === durum) ? (h.setTick || 0) + 1 : 1;
      if (durum === 'penalti' && h.lastDurum !== 'penalti') h.penCount = (h.penCount || 0) + 1;
      h.lastDurum = durum;

      // Kaleci seçimi (n === 1 iken serbest oynar)
      let gk = null;
      if (n >= 2) {
        const prev = biz.find(p => p.id === h.gkId);
        let closest = biz[0], cDist = DIST(biz[0].x, biz[0].y, -18, 0);
        for (let i = 1; i < n; i++) {
          const dd = DIST(biz[i].x, biz[i].y, -18, 0);
          if (dd < cDist) { cDist = dd; closest = biz[i]; }
        }
        if (prev && (DIST(prev.x, prev.y, -18, 0) < 7.5 || DIST(prev.x, prev.y, -18, 0) < cDist + 3.8)) {
          gk = prev;
        } else {
          gk = closest;
        }
        h.gkId = gk.id;
      } else {
        h.gkId = null;
      }

      // PENALTI
      if (durum === 'penalti') {
        const taker = d.kullanan === 'biz' ? (biz.find(p => p.vurabilir) || biz.reduce((a, b) => DIST(a.x, a.y, top.x, top.y) < DIST(b.x, b.y, top.x, top.y) ? a : b)) : null;
        return biz.map(p => {
          if (d.kullanan === 'biz') {
            if (p.id === taker.id) {
              const gky = oppGK ? oppGK.y + (oppGK.vy || 0) * 0.25 : 0;
              const wait = h.setTick < 3 && Math.abs(gky) < 0.28 && Math.abs((oppGK && oppGK.vy) || 0) < 0.5;
              if (wait) return mkCmd(p, p.x, p.y, 0, araba, null);
              const side = Math.abs(gky) > 0.12 ? (gky >= 0 ? -1 : 1) : ((h.penCount || 0) % 2 ? 1 : -1);
              return mkCmd(p, p.x, p.y, 0, araba, { x: 18, y: side * (plastik ? 1.05 : 1.32), guc: plastik ? 0.82 : 0.95, hava: plastik ? 0 : 0.05 });
            }
            return mkCmd(p, p.x, p.y, 0, araba, null);
          }
          const myGK = biz.find(q => q.kaleci) || gk || biz[0];
          if (p.id === myGK.id) {
            if ((top.vx || 0) < -1.0) {
              const py = CL(top.y + ((top.vy || 0) / top.vx) * (-17.5 - top.x), -1.55, 1.55);
              return mkCmd(p, -17.5, py, 1, araba, null);
            }
            const gy = Math.sin(h.setTick * 0.65) * 0.36;
            return mkCmd(p, -17.5, gy, 0.72, araba, null);
          }
          return mkCmd(p, p.x, p.y, 0, araba, null);
        });
      }

      // ARABA GEÇİYOR: Güvenli şeritte erken yerleş
      if (durum === 'araba') {
        const ay = araba ? araba.y : 0;
        const out = biz.filter(p => !gk || p.id !== gk.id).sort((a, b) => DIST(a.x, a.y, top.x, top.y) - DIST(b.x, b.y, top.x, top.y));
        const cmds = [];
        if (gk) cmds.push(mkCmd(gk, -16.6, safeCarY(0, ay), 0.7, araba, null));
        for (let i = 0; i < out.length; i++) {
          const p = out[i];
          if (i === 0) cmds.push(mkCmd(p, CL(top.x - 1.1, -15, 15), safeCarY(top.y, ay), 0.8, araba, null));
          else if (i === 1) cmds.push(mkCmd(p, CL(top.x + 5.5, -6, 13.5), safeCarY(top.y >= 0 ? -3.5 : 3.5, ay), 0.68, araba, null));
          else cmds.push(mkCmd(p, CL(top.x - 5.5, -13, 6), safeCarY(-top.y * 0.3, ay), 0.65, araba, null));
        }
        return cmds;
      }

      // DURAN TOPLAR (baslama, tac, korner, aut)
      if (durum !== 'oyun') {
        if (d.kullanan === 'biz') {
          const taker = biz.find(p => p.vurabilir) || biz.reduce((a, b) => DIST(a.x, a.y, top.x, top.y) < DIST(b.x, b.y, top.x, top.y) ? a : b);
          const others = biz.filter(p => p.id !== taker.id && (!gk || p.id !== gk.id));
          const sgn = top.y >= 0 ? 1 : -1;
          const cmds = [];
          if (gk && gk.id !== taker.id) cmds.push(mkCmd(gk, -16.6, CL(top.y * 0.15, -1.2, 1.2), 0.6, araba, null));

          for (let i = 0; i < others.length; i++) {
            const p = others[i];
            let tx = CL(top.x + (i === 0 ? 5.5 : -4), -13, 14.5), ty = i === 0 ? -sgn * 3.2 : sgn * 2.5;
            if (durum === 'korner') {
              tx = i === 0 ? 13.2 : 9.8;
              ty = i === 0 ? -sgn * 1.5 : sgn * 2.3;
            } else if (durum === 'baslama') {
              tx = i === 0 ? -4.5 : -1.5;
              ty = i === 0 ? 3.0 : -3.8;
            } else if (durum === 'aut') {
              tx = i === 0 ? -6.5 : (i === 1 ? -6.0 : 2.5);
              ty = i === 0 ? 4.6 : (i === 1 ? -4.6 : 0);
            } else if (durum === 'tac') {
              tx = i === 0 ? CL(top.x + 2.5, -14, 15) : CL(top.x + 7.5, -10, 15.5);
              ty = i === 0 ? CL(top.y * 0.3, -2.5, 2.5) : -sgn * 3.0;
            }
            cmds.push(mkCmd(p, tx, ty, pace(p, tx, ty, false), araba, null));
          }

          let vur = null;
          if (n === 1) {
            vur = { x: CL(top.x + 4, -15, 16), y: CL(top.y * 0.5, -4, 4), guc: 0.22, hava: 0 };
          } else {
            const pass = bestPass(taker, biz, opps, oppGK, plastik, gk ? gk.id : -1);
            if (pass.vur && (pass.score > 1.5 || h.setTick >= 4)) {
              vur = pass.vur;
            } else if (h.setTick >= 9) {
              vur = { x: CL(top.x + 8, -10, 16), y: CL(-top.y * 0.35, -3.5, 3.5), guc: 0.55, hava: 0 };
            }
          }
          cmds.push(mkCmd(taker, top.x, top.y, 0.2, araba, vur));
          return cmds;
        }

        // Rakip duran top kullanıyor
        const out = biz.filter(p => !gk || p.id !== gk.id);
        const danger = opps.filter(o => DIST(o.x, o.y, top.x, top.y) > 1.2).sort((a, b) => a.x - b.x);
        const cmds = [];
        if (gk) cmds.push(gkPos(gk, top, pred, araba));
        for (let i = 0; i < out.length; i++) {
          const p = out[i];
          let tx, ty;
          if (i === 0) {
            const dx = -18 - top.x, dy = -top.y, dl = Math.hypot(dx, dy) || 1;
            tx = top.x + (dx / dl) * 3.1;
            ty = top.y + (dy / dl) * 3.1;
          } else if (danger[i - 1]) {
            const o = danger[i - 1];
            tx = CL(o.x - 1.4, -14.5, 14);
            ty = CL(o.y * 0.9, -5.8, 5.8);
          } else {
            tx = CL(top.x - 5, -13.5, 6);
            ty = CL(top.y * 0.35, -3.2, 3.2);
          }
          const db = DIST(tx, ty, top.x, top.y);
          if (db < 2.95) {
            const dx = tx - top.x || -1, dy = ty - top.y, dl = Math.hypot(dx, dy) || 1;
            tx = top.x + (dx / dl) * 3.05;
            ty = top.y + (dy / dl) * 3.05;
          }
          cmds.push(mkCmd(p, tx, ty, pace(p, tx, ty, false), araba, null));
        }
        return cmds;
      }

      // AÇIK OYUN
      const cmds = [];

      // Kalecimiz topu elinde tutuyor -> 2 sn dolmadan temiz dağıtım
      if (top.elde && top.kimde === 'biz' && gk) {
        const out = biz.filter(p => p.id !== gk.id);
        for (let i = 0; i < out.length; i++) {
          const p = out[i];
          const tx = i === 0 ? -5.5 : (i === 1 ? -5.5 : 3.5);
          const ty = i === 0 ? 4.8 : (i === 1 ? -4.8 : 0);
          cmds.push(mkCmd(p, tx, ty, 0.85, araba, null));
        }
        let vur = null;
        if (gk.vurabilir) {
          const pass = bestPass(gk, biz, opps, oppGK, plastik, gk.id);
          if (pass.vur && (pass.score > 2.5 || h.gkHold >= 3)) {
            vur = pass.vur;
          } else if (h.gkHold >= 7) {
            const topCnt = opps.filter(o => o.y > 0).length;
            const side = topCnt <= opps.length - topCnt ? 1 : -1;
            vur = { x: 2, y: side * 4.5, guc: plastik ? 0.78 : 0.86, hava: plastik ? 0 : 0.08 };
          }
        }
        cmds.push(mkCmd(gk, gk.x, gk.y, 0.1, araba, vur));
        return cmds;
      }

      // Oyuncu rolleri: Chaser (topa giden), Support, Defender
      const out = biz.filter(p => !gk || p.id !== gk.id);
      let chaser = out[0] || gk;
      let bestT = 99;
      for (let i = 0; i < out.length; i++) {
        const p = out[i], ic = interceptOf(p, pred);
        let t = DIST(p.x, p.y, ic.x, ic.y) / (5.8 * (0.7 + 0.3 * (p.nefes || 0.5)));
        if (p.id === h.chaserId) t -= 0.16;
        if (t < bestT) { bestT = t; chaser = p; }
      }
      h.chaserId = chaser.id;

      // Kaleci komutu
      if (gk) {
        let gkVur = null;
        if (gk.vurabilir) {
          const pass = bestPass(gk, biz, opps, oppGK, plastik, gk.id);
          if (pass.vur && pass.score > 1.0) gkVur = pass.vur;
          else {
            const side = opps.filter(o => o.y > 0).length <= opps.length / 2 ? 1 : -1;
            gkVur = { x: -2, y: side * 4.8, guc: plastik ? 0.76 : 0.85, hava: plastik ? 0 : 0.06 };
          }
        }
        const gcmd = gkPos(gk, top, pred, araba);
        gcmd.vur = gkVur ? { x: CL(gkVur.x, -18, 18), y: CL(gkVur.y, -7, 7), guc: CL(gkVur.guc, 0.05, 1), hava: CL(gkVur.hava, 0, 1) } : null;
        cmds.push(gcmd);
      }

      const weHave = top.kimde === 'biz' || (top.kimde === null && DIST(chaser.x, chaser.y, top.x, top.y) < minOppDist(top.x, top.y, opps, -1) + 0.6);

      // Chaser / Top taşıyıcı kararı
      {
        const p = chaser;
        let vur = null, tx = top.x, ty = top.y, sp = 1;
        const oppNear = minOppDist(p.x, p.y, opps, -1);

        if (n === 1 && top.kimde === 'onlar' && top.x < -3.5 && p.x < top.x + 1.2) {
          // 1v1 altın golde kendi kalemize dönük savunmada kalecilik avantajı
          const dG = Math.max(0.5, DIST(top.x, top.y, -18, 0));
          const r = CL(dG * 0.34, 1.4, 3.3);
          tx = CL(-18 + ((top.x + 18) / dG) * r, -17.4, -14.7);
          ty = CL((top.y / dG) * r, -1.4, 1.4);
          if (dG < 5.5 && DIST(p.x, p.y, top.x, top.y) < 2.2) { tx = top.x; ty = top.y; }
        } else if (p.vurabilir) {
          const shot = bestShot(p, opps, oppGK, plastik, cornerBonus);
          const pass = bestPass(p, biz, opps, oppGK, plastik, gk ? gk.id : -1);
          const shotThresh = (p.x > 10.5 && oppNear < 2.2) ? 2.2 : (losing && d.sure < 35 ? 4.2 : 5.2);

          if (shot.vur && shot.score >= shotThresh && (!pass.vur || shot.score >= pass.score + 1.2)) {
            vur = shot.vur;
          } else if (pass.vur && (pass.score > 5.0 || (oppNear < 2.3 && pass.score > 1.2) || (p.x < -9 && pass.score > 0.5))) {
            vur = pass.vur;
          } else if (p.x < -11.5 && oppNear < 2.5) {
            const side = opps.filter(o => o.y > 0).length <= opps.length / 2 ? 1 : -1;
            vur = { x: p.x + 13, y: side * 4.8, guc: 0.78, hava: plastik ? 0 : 0.05 };
          } else {
            // Önünde rakip kilitleniyorsa yan boşluğa açılma dokunuşu
            const frontOpp = opps.find(o => o.x > p.x - 0.2 && o.x < p.x + 1.6 && Math.abs(o.y - p.y) < 1.15);
            if (frontOpp) {
              const side = frontOpp.y >= p.y ? -1 : 1;
              const nx = CL(p.x + 3.4, -14, 16), ny = CL(p.y + side * 2.4, -5.6, 5.6);
              if (minOppDist(nx, ny, opps, -1) > 1.9) {
                vur = { x: nx, y: ny, guc: 0.25, hava: 0 };
              } else if (shot.vur && p.x > 8 && shot.score > 1.5) {
                vur = shot.vur;
              }
            }
          }
          const dr = dribbleTarget(p, top, opps);
          tx = dr.x; ty = dr.y;
          sp = oppNear < 4.2 ? 1 : (p.nefes < 0.3 ? 0.76 : 0.94);
        } else if (weHave) {
          const dr = dribbleTarget(p, top, opps);
          tx = dr.x; ty = dr.y;
          sp = oppNear < 4.5 ? 1 : (p.nefes < 0.3 ? 0.78 : 0.95);
        } else {
          // Savunmada topu kes: kale tarafından bas
          const ic = interceptOf(p, pred);
          if (top.kimde === 'onlar') {
            const dx = -18 - top.x, dy = -top.y, dl = Math.hypot(dx, dy) || 1;
            tx = top.x + (dx / dl) * 0.45;
            ty = top.y + (dy / dl) * 0.45;
          } else {
            tx = ic.x; ty = ic.y;
          }
          sp = 1;
        }
        cmds.push(mkCmd(p, tx, ty, sp, araba, p.vurabilir ? vur : null));
      }

      // Diğer saha oyuncuları (Destek & Savunma)
      const rest = out.filter(p => p.id !== chaser.id);
      if (rest.length) {
        // En gerideki defansif pivot, diğeri hücum desteği
        rest.sort((a, b) => b.x - a.x);
        const dangerOpps = opps.filter(o => (!oppGK || o.id !== oppGK.id) && DIST(o.x, o.y, top.x, top.y) > 1.8).sort((a, b) => a.x - b.x);
        const targets = [];

        for (let i = 0; i < rest.length; i++) {
          const p = rest[i], isSup = i === 0 && (rest.length >= 2 || weHave);
          let tx, ty, urgent = false;

          if (weHave) {
            if (isSup) {
              // Hücum desteği: ters kanatta veya arka direkte boş cep
              const crossZone = chaser.x > 11.5 && Math.abs(chaser.y) > 2.8;
              tx = crossZone ? 13.6 : CL(chaser.x + 6.2, -1, 14.5);
              ty = crossZone ? -Math.sign(chaser.y) * 1.45 : (chaser.y >= 0 ? -3.6 : 3.6);
              // Rakipten hafifçe sıyrıl
              for (let j = 0; j < opps.length; j++) {
                const o = opps[j], od = DIST(tx, ty, o.x, o.y);
                if (od < 2.8 && od > 0.1) {
                  tx += ((tx - o.x) / od) * 1.2;
                  ty += ((ty - o.y) / od) * 1.2;
                }
              }
            } else {
              // Pivot / Sigorta: pas istasyonu ve kontra emniyeti
              const maxX = (winning && d.sure < 35 && !d.altinGol) ? 2.0 : (losing && d.sure < 35 ? 10.5 : 7.5);
              tx = CL(chaser.x - 5.8, -12.5, maxX);
              ty = CL(-chaser.y * 0.35, -3.4, 3.4);
            }
          } else {
            // Savunma: kale tarafında adam markajı + merkez kapatma
            const mark = dangerOpps[i];
            if (!isSup) {
              if (mark && mark.x < 4) {
                tx = CL(mark.x - 1.5, -14.2, 3);
                ty = CL(mark.y * 0.85, -5.2, 5.2);
              } else {
                tx = CL(top.x - 5.5, -13.8, 3);
                ty = CL(top.y * 0.42, -3.2, 3.2);
              }
              urgent = top.x < -5;
            } else {
              if (mark && mark.x < top.x + 3 && mark.x < 2) {
                tx = CL(mark.x - 1.4, -13.5, 5);
                ty = CL(mark.y * 0.88, -5.5, 5.5);
              } else {
                tx = CL(top.x + 4.5, -6, 7);
                ty = top.y >= 0 ? -3.6 : 3.6;
              }
              urgent = top.x < -9;
            }
          }

          // Takım arkadaşıyla üst üste binmeyi önle
          for (let k = 0; k < targets.length; k++) {
            const dT = DIST(tx, ty, targets[k].x, targets[k].y);
            if (dT < 2.8 && dT > 0.05) {
              tx += ((tx - targets[k].x) / dT) * 1.4;
              ty += ((ty - targets[k].y) / dT) * 1.4;
            }
          }
          targets.push({ x: tx, y: ty });
          cmds.push(mkCmd(p, tx, ty, pace(p, tx, ty, urgent), araba, null));
        }
      }

      return cmds;
    } catch (_) {
      return ((d && d.biz) || []).map(p => ({
        id: p.id,
        x: CL((d && d.top && d.top.x) || 0, -17.5, 17.5),
        y: CL((d && d.top && d.top.y) || 0, -6.5, 6.5),
        hiz: 0.75,
        vur: null,
      }));
    }
  },
};
