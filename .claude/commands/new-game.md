---
description: Yeni web oyunu kurar (sonradan App Store / Google Play'e çıkacak şekilde). Önce kendi canlı oyunlarımızdan ve sektörden araştırır, oyuna göre motor, fizik, ağ, veri ve mobil kararını verip docs/GAME.md'ye yazar; nextjs-fullstack şablonu üstüne oyun iskeletini, CLAUDE.md'yi ve ilk oynanabilir sahneyi kurar.
argument-hint: "[oyun adı] [tek cümle fikir] — ör. 'drift-sehir üstten bakışlı drift parkuru'"
---

# /new-game — Yeni Oyun

Oyun ve fikir: **$ARGUMENTS**

Bütün kurallar ve başvuru dosyaları `game-dev` skill'inde:
`~/dev-starter/machine/skills/game-dev/SKILL.md`. Bu komut onu baştan sona
yürütür; adım atlanmaz, kararlar sorulmadan önce araştırılır.

## 1. Fikri Netleştir

Tek paragraf yaz: tür, kamera, tek oturum süresi, oyuncuyu geri getiren şey,
platform (web + iOS/Android varsayılan). Eksik olan ve kararı değiştirecek
bir şey varsa **tek soru** sor (ör. "tek kişilik mi, arkadaşla mı?"); geri
kalanını varsayılanla doldur ve varsayımı yaz.

## 2. Araştır

- **Bizde:** `~/dev-starter/machine/skills/game-dev/reference/reuse-map.md`
  → ihtiyaç başına depo ve dosya. Gereken depoyu salt okunur klonla, ilgili
  dosyayı oku, alınacak fikri ve sabiti not et.
- **Sektörde:** güncel motor, fizik ve tür pratiği (en az üç kaynak, tarihli).
  Mobil hedefte mağaza kuralları:
  `~/dev-starter/machine/skills/game-dev/reference/mobile-stores.md`.
- Çıktı: `docs/research/<konu>.md` (kaynak bağlantılarıyla).

## 3. Karar Ver

`~/dev-starter/machine/skills/game-dev/reference/discovery-and-decisions.md`
tablosuyla altı kararı ver: çekirdek döngü, görüntü (Canvas 2D / Pixi /
Phaser / R3F), fizik, ağ, veri, mobil. Her birini gerekçe ve kaynakla
`docs/GAME.md`ye yaz. Kullanıcıya üç satırlık özet ver; itiraz gelmezse sür.

## 4. Projeyi Kur

1. `/new-project <ad>` → şablon `nextjs-fullstack`.
2. İskeleti uygula:
   `~/dev-starter/machine/skills/game-dev/assets/scaffold/README.md`
   (web/mobil `next.config.ts`, Capacitor, `lib/platform.ts`, göç betiği,
   `vercel.json`, sunucu dosyalarını `.web.ts` yapma).
3. Çekirdek parçaları kopyala: `~/dev-starter/snippets/game/` →
   `game/core/` (testlerini `node:test`e çevirip import yolunu düzelterek `tests/`e).
4. `CLAUDE.md`yi şablondan yaz:
   `~/dev-starter/machine/skills/game-dev/assets/CLAUDE.game.md`
   (yer tutucuları doldur, uymayan satırı sil).

## 5. İlk Oynanabilir Sahne

Skill'in § 3 kurma sırası: DOM'suz sim + sabit adım → girdi (klavye,
gamepad, dokunmatik) → his turu → menü ve HUD. İlk teslim: oynanabilir tek
bölüm, iki boyutta (masaüstü + telefon) ekran görüntüsüyle.

## 6. Doğrula ve Teslim Et

- `typecheck`, test, `build`, `CAPACITOR_BUILD=1 next build` geçer.
- Skill'in § 8 bitti listesi tamam.
- Tek anlamlı commit; Vercel'e bağlamak `/deploy` ile.
- Kullanıcıya: oyunun bağlantısı ya da yerel adresi, verilen kararlar,
  kendi oyunlarımızdan alınanlar, sıradaki üç iş.
