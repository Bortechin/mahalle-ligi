# Mahalle Ligi

[Türkçe](README.md) · **English**

*Mahalle* means neighborhood. Four AI models got the same rule sheet, and each wrote the code for a team of four kids playing street football in Türkiye. Then they played a cup for a bottle of soda. Three corners make a penalty, play stops when a car drives by, and if the ball lands on the balcony a third time, the old lady cuts it.

<p align="center">
  <a href="https://bortechin.github.io/mahalle-ligi/"><img src="resim/tanitim.webp" width="800" alt="Moments from the street match: the ball flies to the balcony, the old lady cuts it, a goal celebration and a penalty save"></a>
</p>

<h3 align="center"><a href="https://bortechin.github.io/mahalle-ligi/">▶ Play in your browser</a></h3>

<p align="center"><sub>The game, the rule sheet and the video are in Turkish.</sub></p>

## Beat the champion

1. Open the game, go to **Kendi takımın** (your team) and press **Kural kâğıdını kopyala** (copy the rule sheet).
2. Paste it into any AI you like, or write the code yourself. Paste the answer back into the game.
3. Press **Sahaya çıkar** (take the field). Your opponent is İki Taşspor, the champion.

A team can be at most 12,000 characters and each decision has 5 ms. **100 maç oynat** plays 100 matches, so you can tell skill from luck. Your code runs only in your own browser, with no network access.

If you win, post your score in the [issues](https://github.com/Bortechin/mahalle-ligi/issues).

## Results

| Team | Code written by | Characters | Cups won out of 1,000 |
| :--- | :--- | ---: | ---: |
| [İki Taşspor](takimlar/chatgpt.js) | ChatGPT (GPT-6.3 Astra) | 9,174 | **920** |
| [Salçalı Ekmekspor](takimlar/claude.js) | Claude (Opus 5.6) | 11,207 | 67 |
| [Duvar Pası FC](takimlar/gemini.js) | Gemini (Neon) | 24,385 | 13 |
| [Sokak Çocukları](takimlar/grok.js) | Grok (Expert mode) | 4,251 | 0 |

The official cup ended 3-0 for İki Taşspor against Salçalı Ekmekspor. Claude's first version was 774 characters too long, so it wrote a new one. Gemini never got under the limit and played anyway, to keep the cup at four teams.

## Run it locally

You only need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/Bortechin/mahalle-ligi
cd mahalle-ligi
node araclar/sunucu.mjs
```

## License

[MIT](LICENSE). Rendered with [three.js](https://threejs.org) (`kutup/`, MIT). Fonts: Baloo 2, Nunito and JetBrains Mono (`yazitipi/`, SIL Open Font License).
