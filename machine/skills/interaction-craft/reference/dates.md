# Tarih — Yanlış Güne Düşmeyen

Sahibi: tarih yazma, takvim, aralık seçimi, "3 dk önce", saat dilimi. Genel sayı
ve metin biçimi `formatting.md`.

**İlke: kullanıcının yazdığını kabul et, anladığını yazıyla geri söyle, günü
kullanıcının saat diliminde say.**

## Kurallar

- **Düz gün ile an ayrıdır.** Son tarih, doğum günü: `"2026-12-24"` metni, `date`
  sütunu. Toplantı, kayıt: UTC an, dilimle gösterilir.
- `new Date("2026-12-24")` UTC gece yarısıdır; batıdaki kullanıcıda bir gün
  geriye düşer. "Bugün" `toISOString()`den alınmaz: Türkiye'de 00.00–03.00 arası
  dünü verir.
- Güne `86_400_000` eklenmez; takvimle eklenir. 31 Ocak + 1 ay = 28 Şubat.
- Ay yazıyla: "24 Ara". Yalnız rakamlı tarih arayüzde yok. Yıl bu yıl değilse.
- Aralık ortak parçayı bir kez yazar: "14 – 20 Ara" (`formatRange`).
- Metin alanı "yarın 15.00", "cuma", "2 hafta sonra", "24 aralık" kabul ediyorsa
  anlaşılan hemen yanında yazar: "Cum 25 Ara, 15.00 · 4 gün sonra". Yarım
  kelimede hata gösterilmez, son cevap soluk kalır; ipucu 700 ms durunca.
- "Gelecek cuma" herkeste farklı anlaşılır; sessizce uygulanmaz, yazılır.
- Başkasının okuyacağı saat dilimini taşır: "15.00 (İstanbul)".

## Aralık Takvimi

| An | Davranış | Sayı |
|---|---|---|
| İlk gün | Dolar; bant imleci ya da odağı açık tonda izler | 120 ms |
| İkinci gün | Bant koyulaşır; özet "21 Ara – 8 Oca · 19 gün" | 200 ms |
| Ay değişimi | Tek ay kayar, uzak ay 24 px yönlü belirir | 360 ms |
| Hazır aralık | "Son 7 Gün" bugünü içerir ve bugünde biter | - |

Takvim her ay altı satırdır: beş ve altı haftalık aylarda alttaki içerik
zıplamaz. Hafta pazartesi başlar. Ters seçim düzeltilir, Esc eskiye döner.

## Göreli Zaman

"şimdi" < 45 sn, dakika < 45 dk, saat < 22 sa, sonra takvim günü ("dün"), bir
hafta sonra tam tarih. `<time dateTime>`; tam hâli Tooltip'te (yerli `title` klavyede ve dokunmada açılmaz). Etiket açık
sayfada bayatlamaz: tek paylaşılan zamanlayıcı, sekme gizliyken durur.
Sunucudaki `now` ile basılır; değilse hidrasyonda metin değişir.

## Bizde

`date-picker`, `date-calendar`, `date-range-presets`, `week-calendar`, `time-field`.
Yazıyla tarih okuma yok; gerekirse küçük, testli bir ayrıştırıcı.

## Doğrula

Cihaz dilimini America/New_York yap, saati 00.30 İstanbul'a getir: "bugün"
doğru mu, kaydedilen gün yeniden açılınca aynı mı, aralık takvimi klavyeyle
kurulabiliyor mu.
