# İnceleme Notu Şablonu (App Store Connect → App Review Information → Notes)

İngilizce yazılır, kısa tutulur (incelemeci dakikalarla çalışır). Koddan ya
da cihazdan doğrulanamayan cümle silinir. Yer tutucular `<…>`.

```text
<Önceki ret varsa EN ÜSTE:>
For Guideline <madde> we changed: <tek cümle, ekran yolu>.

ABOUT THIS APP
<Uygulama adı> is <kime, hangi işi gören> app. What makes it different: <2-3 somut fark>.

HOW TO REVIEW
- Sign in: <demo hesap e-posta / şifre> (or: no account needed; guest mode on first launch).
- Main flow: <ilk açılıştan ana özelliğe 2-3 adım>.
- In-app purchases: <ürünler; nereden açılır>. Restore Purchases: <ekran yolu>. Terms of Use and Privacy Policy links are on the paywall.
- Account deletion: Settings → Account → Delete Account (deletes all server data).

PERMISSIONS
- <Kamera>: used only when <ne zaman>, to <ne için>.

NOTES
- <Uzaktan yapılandırma varsa: "Remote config only controls <ne>; no features are hidden or enabled after review.">
- <Canlı güncelleme varsa: "Over-the-air updates are limited to bug fixes in the web layer.">
- <Donanım / konum / zaman kısıtı varsa>
- Contact: <destek e-postası>
```

Doldurma notları:

- Demo hesap gerçekten çalışmalı ve süresi dolmamalı; iki adımlı doğrulama
  kapalı ya da kod nottan alınabilir olmalı.
- "Restore Purchases" ve "Delete Account" yollarını yazmadan önce ekranda
  bul. Yazılıp bulunamayan özellik "Açıkla" yerine "Düzelt" reddi getirir.
- Bu not herkese açık değildir ama gizli bilgi (gerçek kullanıcı şifresi,
  API anahtarı) yazılmaz; yalnız inceleme için açılmış hesap.
