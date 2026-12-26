export default {
  ad: 'Sokak Çocukları',
  tezahurat: 'Hadi beyler, topu kapın, golü yiyin!',
  taktik: 'Kaleci kalesini tutar, diğer üçü topa koşar. Top bizdeyse ileriye pas veya şut, karşıdaysa geri çekilip araya gireriz.',
  oyna(d) {
    const ball = d.top || { x: 0, y: 0, vx: 0, vy: 0, kimde: null, elde: false };
    const biz = d.biz || [];
    const onlar = d.onlar || [];
    const durum = d.durum || 'oyun';
    const kullanan = d.kullanan;

    function dist(a, b) {
      const dx = (a.x || 0) - (b.x || 0);
      const dy = (a.y || 0) - (b.y || 0);
      return Math.sqrt(dx * dx + dy * dy);
    }

    function clamp(v, a, b) {
      return Math.max(a, Math.min(b, v));
    }

    const gk = biz.find(p => p.kaleci) || biz.reduce((a, b) => (a.x < b.x ? a : b), biz[0]);

    function enYakinTop(oyuncular) {
      if (!oyuncular.length) return null;
      return oyuncular.reduce((best, p) =>
        dist(p, ball) < dist(best, ball) ? p : best
      , oyuncular[0]);
    }

    const enYakinBiz = enYakinTop(biz);
    const enYakinOnlar = enYakinTop(onlar);
    const bizYakin = !enYakinOnlar || dist(enYakinBiz, ball) <= dist(enYakinOnlar, ball);

    const topBizde = ball.kimde === 'biz' || (ball.kimde === null && bizYakin);

    return biz.map(p => {
      let tx = p.x || 0;
      let ty = p.y || 0;
      let hiz = 0.7;
      let vur = null;

      // Kaleci
      if (p.kaleci || p.id === gk.id) {
        tx = -16;
        ty = clamp(ball.y * 0.4, -1.4, 1.4);
        hiz = 0.5;
        if (ball.elde && ball.kimde === 'biz' && p.vurabilir) {
          vur = { x: 8, y: clamp(ball.y * 0.3, -3, 3), guc: 0.65, hava: 0.25 };
        }
        return { id: p.id, x: tx, y: ty, hiz, vur };
      }

      // Duran top / penaltı / araba
      if (durum !== 'oyun') {
        if (kullanan === 'biz' && p.vurabilir && dist(p, ball) < 1.2) {
          const golX = 18;
          const golY = clamp(-ball.y * 0.2, -1.2, 1.2);
          vur = { x: golX, y: golY, guc: 0.85, hava: 0.15 };
        } else if (durum === 'penalti') {
          tx = p.x;
          ty = p.y;
          hiz = 0;
        } else if (durum === 'araba' && d.araba) {
          const ar = d.araba;
          if (Math.abs(p.y - ar.y) < 1.5 && p.x > ar.x - 2 && p.x < ar.x + 4) {
            ty = ar.y + (p.y > ar.y ? 2 : -2);
          }
          tx = clamp(p.x, -16, 16);
        } else {
          tx = ball.x + (p.id % 2 === 0 ? 3 : -2);
          ty = clamp(ball.y + (p.id - 1.5) * 1.5, -6, 6);
        }
        return { id: p.id, x: tx, y: ty, hiz: hiz * 0.8, vur };
      }

      // Normal oyun – vuruş kararı
      if (p.vurabilir && dist(p, ball) < 0.9) {
        const golMes = 18 - ball.x;
        const acikSut = golMes < 18 && Math.abs(ball.y) < 3.5 && ball.x > 0;
        if (acikSut || (golMes < 10 && Math.abs(ball.y) < 2.5)) {
          vur = {
            x: 18,
            y: clamp(-ball.y * 0.15, -1.3, 1.3),
            guc: golMes < 12 ? 0.95 : 0.75,
            hava: golMes > 14 ? 0.2 : 0.05
          };
        } else {
          // ileri pas
          let hedef = null;
          let enIleri = -99;
          for (const t of biz) {
            if (t.id !== p.id && t.x > p.x + 1 && t.x > enIleri) {
              enIleri = t.x;
              hedef = t;
            }
          }
          if (hedef) {
            vur = {
              x: Math.min(hedef.x + 3, 16),
              y: clamp(hedef.y, -5, 5),
              guc: 0.55,
              hava: 0.1
            };
          } else {
            vur = { x: Math.min(ball.x + 8, 15), y: clamp(ball.y * 0.5, -4, 4), guc: 0.6, hava: 0.15 };
          }
        }
      }

      // Konumlanma
      if (topBizde) {
        if (p.id === enYakinBiz.id) {
          tx = ball.x;
          ty = ball.y;
          hiz = 1;
        } else {
          tx = clamp(ball.x + 4 + (p.id * 0.8), -8, 15);
          ty = clamp(ball.y * 0.6 + (p.id - 1.5) * 1.2, -5.5, 5.5);
          hiz = 0.85;
        }
      } else {
        // savunma
        const savunmaX = Math.min(ball.x - 2, -4);
        tx = clamp(savunmaX + (p.id * 0.5), -15, 4);
        ty = clamp(ball.y * 0.7, -5, 5);
        hiz = ball.x < 0 ? 0.9 : 0.7;
      }

      return { id: p.id, x: tx, y: ty, hiz, vur };
    });
  }
};
