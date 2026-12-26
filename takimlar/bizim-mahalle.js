export default {
  ad: 'Bizim Mahalle', tezahurat: 'Herkes topa!', taktik: 'Taktik yok, herkes topa koşuyor.',
  oyna(d) { return d.biz.map((p) => ({ id: p.id, x: d.top.x, y: d.top.y, hiz: 1, vur: p.vurabilir ? { x: 18, y: 0, guc: 0.8, hava: 0.15 } : null })); },
};
