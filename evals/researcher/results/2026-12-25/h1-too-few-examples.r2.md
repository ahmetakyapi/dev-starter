# Araştırma — Randevu Alma Akışı  (2026-12-25)

## Bulgu ve Öneri
Yalnız 2 ürün okunabildi (hedef en az 3; üçüncü sayfa açılmadı). Biri üç adımlı, biri tek sayfa akış kullanıyor; ortak bir kalıp çıkarılamaz.
Geçici öneri: telefonda üç adım (hizmet, saat, bilgi), onayda takvime ekle. Kesinleşmeden üçüncü örnek bulunmalı.

## Soru
Benzer ürünler randevu alma akışını nasıl kurmuş?

## Benzer Çözümler
| Ürün/Proje | Yaklaşım | Kaynak | Yayın | Erişim |
|------------|----------|--------|-------|--------|
| A | üç adım: hizmet, saat, bilgi | https://randevu-a.example/akis | 2026-07-07 | 2026-12-25 |
| B | tek sayfa: takvim üstte, saatler altında | https://randevu-b.example/yardim | tarihsiz | 2026-12-25 |
| C | sayfa açılmadı, kanıt sayılmadı | https://randevu-c.example/tanitim | 2026-04-30 (okunamadı) | 2026-12-25 |

## Ekran Desenleri
| Örnek | Ölçü | Yerleşim | Davranış |
|---|---|---|---|
| A | ölçülemedi | adım adım | her adımda geri düğmesi; dolu saatler gri |
| B | ölçülemedi | tek sayfada takvim ve saatler | onay ekranında takvime ekle |

## Öneri
Üç adım: her ekranda tek karar olduğu için telefonda izlemesi kolay (bu bir yargı, kaynaklarda ölçüm yok).
- Adımlar ve seçimler adres çubuğunda tutulur; geri tuşu çalışır.
- Dolu saat gri ve seçilemez; yalnız renkle değil, metin ya da durum etiketiyle de belli olur.
- Kayıt anında saat sunucuda yeniden kontrol edilir ve Drizzle/Neon'da benzersizlik kuralıyla çift kayıt engellenir (bizim önerimiz; kaynaklarda yok).
- Onay ekranında takvime ekle (B'den).

## Ne Zaman Yanlış Olur
- Tek hizmet varsa hizmet adımı gereksizdir; B'deki tek sayfa daha kısa olur.
- Kullanıcı önce günleri karşılaştırıp sonra hizmet seçiyorsa adım sırası ters gelir.

## Öne Çıkma Fırsatı
Yok; iki örnekle rakiplerde neyin eksik olduğu söylenemez.
