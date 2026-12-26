# Yüzey — Geldiği Yerden Açılır, Oraya Kapanır

Sahibi: popover, menü, açılır liste, tooltip, hover kart, diyalog, sheet,
karttan ayrıntıya geçiş, yerinde büyüyen yazma alanı. Basış ve odak halkası
`states.md`, ne zaman açılacağı (niyet, gecikme) `intent.md`, sheet'in
sürüklenmesi `dragging.md`.

## Tablo

| Yüzey | Açılış | Kapanış | Not |
|---|---|---|---|
| Menü, popover | 200 ms kritik sönümlü yay, ölçek .96 → 1 | 140 ms ease-in-out, ölçek → .96 | Opaklık ilk 120 ms'de tamamlanır: yüzey hareketin %60'ında zaten tam görünür |
| Tooltip | 140 ms, ölçek .98 | ~100 ms | Grup sıcakken (son kapanıştan 300 ms içinde) süre 0 |
| Butonun açtığı diyalog | `durationFor(buton, diyalog)`; kutu butonun dikdörtgeninden kendi boyuna, tek ölçek + `clip-path` | 0,7 × açılış; son %40'a kadar opak kalır | Arka perde yalnız solar, bütün hareket boyunca |
| Kendiliğinden açılan diyalog | merkezde .96 → 1, 200 ms | 140 ms | Bizim varsayılanımız (aşağıda "Karar") |
| Kart → ayrıntı | `durationFor(kart, ayrıntı)` paylaşılan öğe; kart ilk %30'da 4 px bulanıp solar | ayrıntı ilk %35'te çekilir, kart son %45'te döner | İç öğeler `data-reveal`: %25'te başlar, ~25 ms arayla, .3em yükselir, bulanıklık yok |
| Yerinde büyüyen alan | tek satırlık yazma alanı kendi yerinde çok satıra | 0,7 × | Kökü kendisi; komşular itilmez, katman üstüne açılır |

`durationFor(a, b) = clamp(240, 160 + 7·√d, 520)` ms; `d` = merkezlerin
kaydığı mesafe + boyut farkının yarısı.

## Kurallar

- **Kök = tetikleyicinin merkezi, yüzeyin kutusuna kıstırılmış.** Yerleşim
  hesaplandıktan *sonra* ölçülür; yerleşim ters döndüyse kök de döner. Base UI
  bunu `--transform-origin` değişkeniyle verir: `origin-(--transform-origin)`.
- **Metin gerilmez.** Tek tip ölçek + `clip-path`; metin taşıyan kapta
  `scale(sx, sy)` yok. Kırpma dış gölgeyi keser: çerçeve gerekiyorsa
  `box-shadow: inset 0 0 0 1px`.
- **Kırpma kutusuna %99,5'te oturur.** Kırpmayı kaldırmak son karede hiçbir
  şeyi değiştirmez; son karede "tık" yok.
- **Kapanırken tetikleyicinin *şimdiki* yeri yeniden ölçülür.** Sayfa
  kaydıysa yüzey eski yere değil yeni yere kapanır. Tetikleyici yoksa yerinde
  .96'ya küçülüp solar.
- **Yarıda kesilen hareket o anki halinden geri döner** (`SKILL.md` § 2).
- **Diyalog üstüne diyalog açılmaz.** İkinci soru gerekiyorsa aynı pencerede
  adım olur, ayrıntı sayfaya ya da panele taşınır, silme yerinde sorulur
  (`inline-confirm`). Menü, takvim ve seçim listesi diyalog sayılmaz.
- **Açan çift tık kapatmaz.** Butona iki kez basılınca ikinci basış yeni gelen arka plana
  düşer; arka plan işleyicisi `event.detail < 2` ister. Kendi diyaloglarımızın hepsinde
  vardı (2026-12-26).
- **Katmanda yay aşımı yok.** Zıplayan menü oyuncak gibi durur.

## Odak ve Ekran Okuyucu

- Odak açılışın *başında* içeri girer: `el.focus({ preventScroll: true })`.
- Kapanınca odak **tetikleyicinin kendisine** döner. `document.activeElement`
  açılışta okunursa macOS Safari'de tıklanan buton odak almadığı için odak
  `<body>`ye düşer: tetikleyiciyi `ref` ile ya da `onPointerDown`daki
  `event.currentTarget` ile sakla.
- Modal = sayfanın geri kalanına `inert`. Yalnız `aria-modal` Tab'ın dışarı
  kaçmasını engellemez.
- `aria-expanded` kapanışın *başında* `false` olur. Kapalı yüzey `hidden`dır,
  `opacity: 0` değil. Escape yalnız en üstteki yüzeyi kapatır.

## Hareket Azaltma

Açılış 150 ms, kapanış 100 ms, yalnız opaklık; kök, ölçek ve kırpma yok. Odak
ve `inert` aynen çalışır.

## Kütüphane Ayarı

- Base UI `Popover/Menu/Select/Tooltip`: `data-starting-style:scale-96
  data-starting-style:opacity-0 data-ending-style:…` + `origin-(--transform-origin)`;
  çıkış süresini `data-ending-style:duration-[140ms]` ile ayrı yaz.
- `motion/react`: `AnimatePresence` + `exit={{ … transition: exitOf(0.2) }}`;
  paylaşılan öğe için `layoutId`, `layout="position"` metin kabında.
- View Transitions varsa kart → ayrıntı `document.startViewTransition`;
  yoksa `layoutId` yedeği.

## Bizde

- `popover`, `dropdown-menu`, `hover-card`: ölçek .96 + kök doğru. Eksik:
  çıkış `--ease-brand` (ease-out) kullanıyor; proje kuralı ease-in (`exitOf`).
- `tooltip`: ölçek .98; çıkış girişle aynı 150 ms.
  `TooltipProvider` uygulama kökünde değil (bkz. `intent.md`).
- `dialog`, `sheet`: açılış ve kapanış aynı süre (200 / 300 ms). Açan
  artık `openerOf()`: odak varsa o, yoksa (Safari tıklanan butona odak
  vermez) yakalama evresinde saklanan son basılan öğe; `command-palette`,
  `media-lightbox`, `product-tour` ve `use-scroll-lock` da aynı (19 Ara 2026).
- `expandable-card`: odak `setTimeout(30)` ile ve `preventScroll`suz
  giriyor; sayfaya `inert` yok; açılış ve kapanış aynı yay.
- Kayan bütün yüzeylerde `scale(0)` yok (slop-scan #11 yakalıyor).

## Karar (Ahmet'in)

Diyalog bizde ekranın ortasında doğar (`guides/04` § 15). Dış kaynak
butonun açtığı diyaloğun butondan büyümesini savunur. Değişiklik yalnız
`expandable-card` gibi karttan açılan yüzeylerde önerilir; onay diyalogları
merkezde kalır.

## Doğrula

1. Açılışı %0 / 25 / 50 / 100'de dondur: tetikleyiciye en yakın kenar
   kaymıyor, metin gerilmiyor.
2. Sayfanın dört köşesinde aç: kök her seferinde tetikleyiciye bakıyor
   (ters dönen yerleşim dahil).
3. 50 ms arayla on kez aç-kapa: kuyruk yok, son durum doğru.
4. Klavyeyle aç, Escape'le kapat: odak tetikleyicide; Safari'de fareyle
   açıp kapatınca da odak tetikleyicide.
5. Ekran okuyucuyla modal açıkken arka plan okunmuyor.
