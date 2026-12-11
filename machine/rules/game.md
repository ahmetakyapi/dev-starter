---
paths:
  - "**/game/**"
  - "**/sim.ts"
  - "**/sim/**"
  - "capacitor.config.ts"
---

# Oyun Kodu (global, yol kapsamlı)

> Kaynak: `~/dev-starter/machine/rules/game.md` → `~/.claude/rules/dev-starter/`.
> Ayrıntı: `game-dev` skill'i (`~/dev-starter/machine/skills/game-dev/SKILL.md`).

- **Simülasyon DOM'suz ve belirlenimci.** `game/` altındaki sim React,
  `window`, `document` görmez. `Math.random` yok (tohumlu RNG:
  `~/dev-starter/snippets/game/seeded.ts`); `Date.now`/`performance.now` yok
  (zaman sabit adımın `dt`si). Aynı girdi + aynı tohum = aynı sonuç; tekrar
  oynatma, hayalet ve sunucu doğrulaması buna dayanır.
- **Sabit adım, ara değerli çizim.** Fizik sabit `dt` ile
  (`~/dev-starter/snippets/game/fixed-step.ts`); kare hızı oyunu değiştirmez.
  Kare başına sabit (`x += 5`, `cur += (t - cur) * 0.1`) yazılmaz; `dt`li
  karşılığı `~/dev-starter/snippets/game/feel.ts`de.
- **Sim olay üretir, sunum tüketir.** Ses, parçacık, titreşim, sarsıntı
  `events` listesinden beslenir; sim bir sesi ya da bileşeni çağırmaz.
- **Tek seferlik girdi kilitlenir.** Zıplama/atılma karenin ilk adımında
  okunur; tuşlar `e.code` ile (klavye düzeninden bağımsız).
- **Sıcak döngüde ayırma yok.** Kare başına yeni dizi/nesne, `map`/`filter`
  zinciri, React state güncellemesi yok; HUD ~12 Hz mağazadan okur.
- **Sabitler tek yerde ve adlı.** Fizik ve denge sayıları bir `PHYS`/`TUNING`
  nesnesinde; değişen sayı `docs/GAME.md`ye işlenir.
- **İstemci skoruna güvenilmez.** Skor sunucuda yeniden hesaplanır ya da
  fizik alt sınırıyla elenir; aynı köken + hız sınırı.
- **Mobil:** sunucu dosyaları `*.web.ts`; Capacitor eklentisi yalnız
  `lib/platform.ts` üstünden, dinamik içe aktarımla.
