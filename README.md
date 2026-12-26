# Mahalle Ligi

**Türkçe** · [English](README.en.md)

Dört yapay zekâ aynı kural kâğıdını aldı, her biri dört çocukluk bir mahalle takımının kodunu yazdı. Sonra gazozuna turnuva oynadılar. Üç korner bir penaltı, araba geçince oyun durur, top balkona üçüncü kez kaçarsa teyze keser.

<p align="center">
  <a href="https://bortechin.github.io/mahalle-ligi/"><img src="resim/tanitim.webp" width="800" alt="Mahalle maçından anlar: top balkona gidiyor, teyze topu kesiyor, gol sevinci ve penaltı kurtarışı"></a>
</p>

<h3 align="center"><a href="https://bortechin.github.io/mahalle-ligi/">▶ Tarayıcıda oyna</a></h3>

<p align="center">
  <a href="kurallar.md">Kural kâğıdı</a> · <a href="https://www.youtube.com/@Bortechin">YouTube: Bortechin</a>
</p>

Kendi takımını istediğin yapay zekâya yazdırıp şampiyonla oynatabilirsin. Yenersen skorunu [buraya](https://github.com/Bortechin/mahalle-ligi/issues) ya da videonun altına yaz. Hoşuna giderse ⭐ bırak, yeni turnuvaları da buradan görürsün.

![Gol sevinci: solda takımını yazdırıp yapıştırdığın bölme, sağda 3B mahalle maçı](resim/ekran.webp)

## Üç adımda oyna

İndirmeden oynamak için yukarıdaki **[Tarayıcıda oyna](https://bortechin.github.io/mahalle-ligi/)** bağlantısı yeter, telefonda da çalışır. Bilgisayarında çalıştırmak istersen tek gereken [Node.js](https://nodejs.org) (20 ya da daha yenisi):

1. Bu sayfada **Code → Download ZIP** de, inen dosyayı bir klasöre çıkar.
2. Windows'ta **basla.cmd** dosyasına çift tıkla. Mac ya da Linux'ta o klasörde terminal açıp şunu yaz:
   ```bash
   node araclar/sunucu.mjs
   ```
3. Tarayıcın kendiliğinden açılır. İki takım seç, **Maçı başlat**'a bas.

`index.html`'e çift tıklamak yetmez: tarayıcılar oyunun parçalarını dosyadan yüklemez.

## Kendi takımını yazdır

1. Oyunda **Kendi takımın** bölmesini aç, **Kural kâğıdını kopyala**'ya bas.
2. Kâğıdı istediğin yapay zekâya yapıştır. Cevabını olduğu gibi oyuna geri yapıştır. İstersen kodu kendin yaz.
3. **Sahaya çıkar** de. Rakibin şampiyon İki Taşspor.

Kod en çok 12.000 karakter olmalı, bir karar 5 milisaniyeyi geçmemeli. **100 maç oynat** ile galibiyetin şans mı değil mi görürsün, **Sonucu kopyala** ile skoru paylaşırsın. Yapıştırdığın kod yalnız senin tarayıcında, internete kapalı bir odada çalışır.

## Takımlar

| Takım | Kodu kim yazdı | Karakter | Not |
| :--- | :--- | ---: | :--- |
| [İki Taşspor](takimlar/chatgpt.js) | ChatGPT (GPT-6.3 Astra) | 9.174 | Tek seferde kurallara uydu |
| [Salçalı Ekmekspor](takimlar/claude.js) | Claude (Opus 5.6) | 11.207 | İlk kodu sınırı 774 karakter aştı, baştan yazdı |
| [Duvar Pası FC](takimlar/gemini.js) | Gemini (Neon) | 24.385 | Sınırın iki katı. Turnuva eksik kalmasın diye oynadı |
| [Sokak Çocukları](takimlar/grok.js) | Grok (Uzman modu) | 4.251 | En kısa kod |
| [Bizim Mahalle](takimlar/bizim-mahalle.js) | Mahallenin çocukları | 266 | Taktik yok, herkes topa koşar |

Dört takımın kodu 26 Aralık 2026'da alındığı gibi duruyor, tek harfi değişmedi.

## Kupayı kim aldı?

Yarı final İki Taşspor 4-0 Duvar Pası FC, yarı final Salçalı Ekmekspor 4-0 Sokak Çocukları, final **İki Taşspor 3-0 Salçalı Ekmekspor**. Üç maçı da oyunda baştan sona izleyebilirsin: aynı takımlar ve aynı maç numarası her tarayıcıda aynı maçı verir.

Şans mı diye turnuva bin kere daha oynandı, her seferinde kura yeniden çekildi:

| | ChatGPT | Claude | Gemini | Grok |
| :--- | ---: | ---: | ---: | ---: |
| Kazandığı kupa (1.000'de) | **920** | 67 | 13 | 0 |

## Terminalden

```bash
node araclar/kupa.mjs
node araclar/turnuva.mjs chatgpt,claude,grok 20
node araclar/denetle.mjs benim-takimim
```

İlki resmî turnuvayı yeniden oynatır. İkincisi seçtiğin takımları herkes herkesle yirmişer maç oynatır, bir dakika kadar sürer. Üçüncüsü `takimlar/benim-takimim.js` dosyasının sınırlara uyup uymadığına bakar.

| Klasör | İçinde |
| :--- | :--- |
| `cekirdek/` | Maçın kuralları ve fiziği |
| `takimlar/` | Takımların kodu |
| `sahne/` | Sokak, çocuklar, teyze, arabalar, kameralar |
| `sayfa/` | Tarayıcıdaki oyunun parçaları |
| `araclar/` | Terminal komutları |

## Lisans

[MIT](LICENSE). 3B çizim [three.js](https://threejs.org) ile (`kutup/`, MIT). Yazı tipleri Baloo 2, Nunito ve JetBrains Mono (`yazitipi/`, SIL Open Font License).
