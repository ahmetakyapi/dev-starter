# Niyet — Gecikmeye Değil İmlecin Ne Demek İstediğine Bak

Sahibi: alt menü, mega menü, tooltip grubu, hover kart, niyetle önden
yükleme. Açılış hareketi `surfaces.md`.

## Tablo

| Durum | Davranış | Sayı |
|---|---|---|
| Alt menü açılışı | İmleç yavaşlayınca açılır, sabit gecikmeyle değil | hız < 0,1 px/ms (son 100 ms'deki yer değiştirme / 100); el durduktan ~100 ms sonra |
| Güvenli üçgen | İmleç açık alt menüye çapraz giderken başka satır devralmaz | tepe: açık satırdaki son imleç; taban: panelin yakın kenarı, iki uçta 8 px pay; son 40 ms'de ≥ 0,5 px panele doğru gitmişse tutuş 300 ms uzar |
| Menüden çıkış | Panel hemen kapanmaz | 300 ms |
| İlk tooltip | Bekler | 500 ms |
| Komşu tooltip | Grup sıcakken beklemez; tek tooltip yeni tetikleyiciye kayar | 300 ms sıcaklık; kayma 200 ms ease-in-out, etiket 90 ms çıkar, 60 ms sonra 140 ms girer |
| Tooltip'ten çıkış | İmleç tooltip'in üstüne geçebilir (WCAG 1.4.13) | 100 ms pay |
| Kaydırma, Escape, basış | Tooltip gizlenir ve imleç o tetikleyiciden çıkana dek dönmez | — |
| Hover kart | Niyet + bekleme | ~400 ms; çıkış payı 300 ms; klavye odağında 500 ms, Tab içine girer |
| Önden yükleme | Niyet anında, fare `pointerdown`da, dokunmada 80 ms basılı ve kaydırma yokken, odakta 300 ms | URL başına bir kez; Save-Data ve 2G'de hiç |

## Kurallar

- **Tıklama hover'ı geri almaz.** Hover 100 ms önce açtıysa tıklama açık tutar.
- **Vurgu `data-active` ile, `:hover` ile değil.** `:hover` üçgenin yok
  saydığı satırları da boyar.
- **Panel ile tetikleyici arasında 4-8 px boşluk olabilir;** yalnız CSS'li
  menü şeffaf `::before` köprüsüyle kapatır.
- **Yerli `title` tooltip'i yok.** Kırpılan metin için tooltip yalnız
  `scrollWidth > clientWidth` iken.
- **Dokunmada karar olay başına verilir** (`pointerType`), açılışta bir kez
  değil. Kalem = fare.

## Hareket Azaltma

Zamanlama aynen kalır (hareket değildir). Paneller ölçeksiz solar; tooltip
kaymak yerine atlar, etiket çapraz solar.

## Kütüphane Ayarı

- Base UI: uygulama kökünde **tek** `Tooltip.Provider delay={500}
  closeDelay={100} timeout={300}`; tetikleyici başına gecikme yazılmaz.
  `Menu.SubmenuRoot` kendi güvenli alanını yönetir: alt menü elle
  `onMouseEnter` ile kurulmaz.
- Floating UI kullanılıyorsa: `useHover({ restMs: 100, delay: { close: 300 },
  handleClose: safePolygon() })`, tooltip grubu `FloatingDelayGroup delay={{
  open: 500, close: 100 }} timeoutMs={300}`.
- Next `<Link>` görünümde önden yükler; `prefetch={false}` bağlantılarda
  niyetle `router.prefetch`.

## Bizde

- `tooltip`: tetikleyici başına `delay=500`; sağlayıcı isteğe bağlı ve
  yalnız `toggle-group` kullanıyor; `closeDelay` yok. Dokunma politikası ve
  `InfoTip` dokun-aç yedeği **dış kaynaktan iyi**, korunur.
- `hover-card`: 500 / 250; kapanış 300'e çıkmalı. İlk dokunuş açar ikinci
  gider: bilinçli, korunur.
- `context-menu` alt menüsü Base UI'dan: güvenli alan kütüphanede.
  `dropdown-menu` alt menü dışa aktarmıyor; eklenirse Base UI ile.
- Elle hover'la açılan gezinme (`docking-nav`, `morph-nav`, şablon başlıkları)
  boşlukta kapanma için denetlenmedi.

## Doğrula

1. Alt menüyü açıp imleci çapraz olarak alt menüye götür: aradaki satırlar
   devralmıyor. Yavaşça başka satıra in: ~100 ms'de geçiyor.
2. Tooltip'li beş ikonun üstünden hızla geç: ilki 500 ms, sonrakiler anında.
3. Escape'ten sonra imleç aynı ikondayken tooltip geri gelmiyor.
4. Dokunma öykünmesinde tooltip açılmıyor (ya da `InfoTip` bilinçli açılıyor).
5. Klavyeyle her tooltip ve hover kart açılabiliyor.
