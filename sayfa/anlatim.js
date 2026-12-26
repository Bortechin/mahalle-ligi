const NO = [1, 7, 9, 10], SKOR = (s) => s.join('\u2060-\u2060');
const sec = (o, l) => l[Math.floor(Math.abs(Math.sin(o.t * 91.7 + (o.id || 0) * 7.3)) * 997) % l.length];
export const saat = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

export function anlat(o, mac) {
  const T = (k) => mac.adlar[k], B = (k) => (k === undefined || k === null ? '' : T(k)), n = o.id === undefined || o.id === null ? '' : `${NO[o.id]} numara`;
  switch (o.tur) {
    case 'gol': return { simge: 'top', k: o.k, buyuk: 2, yazi: o.kendi ? `Kendi kalesine attılar! Skor ${SKOR(o.skor)}.` : sec(o, [`GOL! ${n} vurdu, ${SKOR(o.skor)}.`, `GOOOL! ${n} affetmedi: ${SKOR(o.skor)}.`, `Gol! ${n} yazdı, skor ${SKOR(o.skor)}.`]), dev: 'GOL!' };
    case 'teyze': return { simge: 'balkon', k: o.k, buyuk: 1, yazi: `${o.balkonda === false ? 'Top bahçeye kaçtı, geri attılar.' : 'Top balkona kaçtı, teyze geri attı.'}${o.kac < 3 ? ` (${o.kac}/3)` : ''}` };
    case 'kesti': return { simge: 'makas', k: o.k, buyuk: 2, yazi: 'Üçüncü oldu, teyze topu kesti! Maç plastik topla sürüyor.', dev: 'TEYZE KESTİ!' };
    case 'alarm': return { simge: 'araba', k: o.k, buyuk: 0, yazi: 'Top arabaya çarptı, alarm öttü.' };
    case 'araba': return { simge: 'araba', buyuk: 1, yazi: 'Araba geçiyor, oyun durdu.', dev: 'ARABA!' };
    case 'devam': return { simge: 'duduk', buyuk: 0, yazi: 'Araba geçti, devam.' };
    case 'anne': return { simge: 'anne', k: o.k, buyuk: 1, yazi: o.id === 0 ? 'Annesi kaleciyi çağırdı!' : `Annesi ${n}yı çağırdı.` };
    case 'gitti': return { simge: 'ev', k: o.k, buyuk: 0, yazi: `${T(o.k)} bir kişi eksik.` };
    case 'korner': return { simge: 'korner', k: o.k, buyuk: 0, yazi: `Korner: ${T(o.k)} (${o.kac}/3)` };
    case 'penalti': return { simge: 'duduk', k: o.k, buyuk: 1, yazi: 'Üç korner bir penaltı!', dev: 'PENALTI!' };
    case 'penaltiVurus': return { simge: 'top', k: o.k, buyuk: 0, yazi: `${n} penaltıyı kullandı.` };
    case 'kurtaris': return { simge: 'el', k: o.k, buyuk: 0, yazi: sec(o, ['Kaleci topu kucakladı.', 'Kaleci uzandı, tuttu.', `${B(o.k)} kalecisi kurtardı.`]) };
    case 'celdi': return { simge: 'el', k: o.k, buyuk: 0, yazi: sec(o, ['Kaleci parmağının ucuyla çeldi.', 'Kaleci çeldi, top oyunda.', 'Kaleci uzandı, çeldi.']) };
    case 'tas': return { simge: 'tas', buyuk: 0, yazi: 'Taştan döndü!' };
    case 'ustten': return { simge: 'tas', buyuk: 0, yazi: 'Adam boyunu aştı, sayılmaz.' };
    case 'altin': return { simge: 'duduk', buyuk: 1, yazi: 'Berabere bitti. Golü atan alır!', dev: 'GOLÜ ATAN ALIR' };
    case 'hata': return { simge: 'uyari', k: o.k, buyuk: 1, yazi: `${T(o.k)} kodu hata verdi: ${o.mesaj}` };
    case 'bitti': return { simge: 'duduk', k: o.kazanan ?? undefined, buyuk: 2, yazi: o.kazanan === null ? `Maç bitti, ${SKOR(o.skor)} berabere.` : `Maç bitti! ${T(o.kazanan)} ${SKOR([Math.max(...o.skor), Math.min(...o.skor)])} kazandı.` };
    default: return null;
  }
}

const S = {
  top: '<circle cx="12" cy="12" r="9"/><path d="M12 7.6l4 2.9-1.5 4.7h-5L8 10.5z" fill="currentColor"/><path d="M12 3v4.6M20.6 9.4L16 10.5M17.4 19.4l-2.9-4.2M6.6 19.4l2.9-4.2M3.4 9.4L8 10.5"/>',
  balkon: '<path d="M3 13h18M4 13v7M8 13v7M12 13v7M16 13v7M20 13v7M3 20h18M7 13V6a5 5 0 0 1 10 0v7"/>',
  makas: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 15.8L17 3M16 15.8L7 3"/>',
  araba: '<path d="M3 16v-4l2.4-1L8 6h7l3.4 5 2.6 1v4zM8 6v5M3 12h18"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
  duduk: '<path d="M3 9h11l7-2v4l-4 .6A5.6 5.6 0 1 1 7 13.5V12H3z"/><circle cx="12" cy="14.6" r="1.6"/>',
  anne: '<circle cx="9" cy="8" r="4"/><path d="M3 20c0-4 2.6-6.4 6-6.4s6 2.4 6 6.4M17 6l4-2M17.5 9.5H22M17 13l4 2"/>',
  ev: '<path d="M3 11l9-7 9 7M5.5 9.6V20h13V9.6M10 20v-6h4v6"/>',
  korner: '<path d="M6 21V3l11 4-11 4M3 21h8"/>',
  el: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11V4a1.5 1.5 0 0 1 3 0v7V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.4 7-6 7s-5-2-6.6-5L3 13.4a1.5 1.5 0 0 1 2.5-1.6z"/>',
  tas: '<path d="M4 18l2-7 5-4 6 2 3 6-2 4H6z"/>', uyari: '<path d="M12 4l9 16H3zM12 10v4.5M12 17.2v.3"/>',
};
export const simge = (ad) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${S[ad] || S.top}</svg>`;
