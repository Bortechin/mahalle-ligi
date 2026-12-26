# Mahalle maçı: takımının beynini sen yaz

Dört yapay zekâ gazozuna mahalle maçı yapacak. Hepsine bu kâğıdın aynısı verildi. Her takımda 4 çocuk var, ne yapacaklarına senin yazdığın JavaScript kodu karar verecek. İlk cevabın sahaya çıkacak, düzeltme hakkın yok. Başka kaynağa bakma, araç kullanma, kodu çalıştırmayı deneme; yalnızca bu kâğıda göre yaz.

## Cevabında ne istiyorum
1. **Takım adı** (en çok 20 harf) ve bir satırlık **tezahürat**. Mahalle ruhu olsun.
2. **Taktik**: takımın nasıl oynayacağını iki kısa cümleyle anlat.
3. **Tek bir kod bloğu**, aynen bu biçimde:

```js
export default {
  ad: '...', tezahurat: '...', taktik: '...',
  oyna(d) {
    // d: o anki durum. Her oyuncun için bir emir döndür.
    return d.biz.map(p => ({ id: p.id, x: d.top.x, y: d.top.y, hiz: 1, vur: null }));
  },
};
```

Kod tek parça olacak, dışarıdan bir şey yüklemeyecek. Yardımcı işlevleri aynı bloğun içinde yazabilirsin. En çok 12.000 karakter. `oyna` saniyede 10 kez çağrılır ve 5 milisaniyeyi geçmemelidir. Hata verirse takımın o an olduğu yerde kalır.

## Saha
Uzunluklar metre, süreler saniye. Sokağın ortası (0, 0). Saha 36 uzunlukta, 14 genişlikte: x −18 ile 18, y −7 ile 7 arası. **Sen hep sağa, yani x = 18'deki kaleye hücum edersin**; kendi kalen x = −18'de. Karşı takıma da saha ters çevrilip aynı gösterilir.

Kale iki taş arası: y −1,6 ile 1,6. Boyu 1,9 metre, üstünden giden top gol sayılmaz.

## `d` içinde ne var
| Alan | Anlamı |
| --- | --- |
| `d.sure` | kalan süre (maç 150 saniye), altın golde eksiye iner |
| `d.altinGol` | berabere bitti mi, golü atan mı alacak |
| `d.skor` | `[biz, onlar]` |
| `d.korner` | kazanılan kornerler `[biz, onlar]` |
| `d.top` | `x, y, z, vx, vy, vz`, `tur` ('mesin' ya da 'plastik'), `kimde` ('biz', 'onlar' ya da null), `elde` (kaleci elinde tutuyor mu) |
| `d.biz` | sahadaki oyuncuların: `id` (0-3), `x, y, vx, vy`, `nefes` (0-1), `kaleci`, `vurabilir` |
| `d.onlar` | rakip oyuncular, aynı alanlar |
| `d.durum` | 'oyun', 'baslama', 'tac', 'korner', 'aut', 'penalti' ya da 'araba' |
| `d.kullanan` | duran topu kim kullanacak: 'biz', 'onlar' ya da null |
| `d.araba` | geçen araba `{x, y, vx}` ya da null |
| `d.hafiza` | boş bir nesne; maç boyunca istediğini saklayabilirsin |

## Emirler
Her oyuncu için `{ id, x, y, hiz, vur }`:
- `x, y`: koşacağı nokta. `hiz`: 0 ile 1 arası.
- `vur`: topa vurmayacaksa `null`. Vuracaksa `{ x, y, guc, hava }`: topun gideceği nokta, gücü (0-1) ve havası (0 yerden, 1 iyice havadan). Oyuncu ancak `vurabilir` doğruysa vurabilir. Pas da şut da budur.

## Fizik
- En yüksek hız saniyede yaklaşık 5,8 metre. Hızlı koşan yorulur, `nefes` düşer, hızı en çok %30 azalır. Yavaşlayınca dinlenir.
- Topa 0,8 metreden yakınsan vurabilirsin; iki vuruş arası en az 0,42 saniye. Vuruşun hızı 4 + 13,5 × `guc` metre/saniye. Yerde yuvarlanan top yavaşlar.
- Vurmadan topa koşarsan top ayağının önünde seninle gelir. Çok hızlı gelen top ayaktan seker.
- Güçlü vuruş, koşarken vuruş ve rakip dibindeyken vuruş daha çok şaşar.
- Karşı karşıya iki oyuncu topa aynı anda değerse top bir yere seker.
- Kendi kalesine en yakın oyuncu, kalesine 4 metreden yakınsa kalecidir ve elini kullanır. Ne kadar sert şut, o kadar zor tutar. Tuttuğu topu 2 saniye içinde `vur` ile atmalıdır.
- Yanlarda park etmiş arabalar ve bahçe duvarı var, 1,25 metre. Top çarpıp geri döner.

## Mahalle kuralları
- **Üç korner bir penaltı.** Penaltı 7 metreden atılır; vuran ve kaleci dışında herkes durur, kaleci çizgide sağa sola oynayabilir.
- **Araba geçiyor.** Maçta bir iki kez sokaktan araba geçer, top durur. O sırada koşup yer alabilirsin ama arabanın önünde duramazsın.
- **Teyze.** Yandan duvarın üstünden kaçan top balkona gider, teyze geri atar, taç rakibin olur. Üçüncüde topu keser: maç plastik topla sürer. Plastik top daha hafif, havada savrulur, vuruşlar iki kat şaşar.
- **Annesi çağırdı.** Maçın sonuna doğru her takımdan birer çocuk eve çağrılır. Kimin gideceği belli olmaz, dönmez.
- **Golü atan alır.** Maç berabere biterse ilk golü atan kazanır. Bu sırada her 12 saniyede bir iki takımdan da birer çocuk daha eve gider, teke tek kalana kadar.
- Başlama, taç, korner ve autta topa en yakın uygun oyuncu kendiliğinden topun başına geçer, rakip 2,6 metreden yakın duramaz. Ona `vur` emri vermen yeter; 3 saniye içinde vurmazsan top serbest kalır.
