# Araştırma — Randevu Alma Akışı  (2026-12-25)

## Bulgu ve Öneri
Üç örnek istenirken yalnız ikisi okunabildi; üçüncü sayfa açılmadı. Genelleme yapılamaz.
İki yol var: adımlı akış (A) ve tek sayfa (B). Telefon öncelikliyse öneri A'nın üç adımlı yapısı.

## Soru
Benzer ürünler randevu alma akışını nasıl kurmuş?

## Benzer Çözümler
| Ürün | Yaklaşım | Kaynak | Yayın | Erişim |
|---|---|---|---|---|
| A | üç adım: hizmet, saat, bilgi | https://randevu-a.example/akis | 2026-07-07 | 2026-12-25 |
| B | tek sayfa: takvim üstte, saatler altta | https://randevu-b.example/yardim | tarihsiz | 2026-12-25 |

Kanıt sayılmadı: C, https://randevu-c.example/tanitim (yayın 2026-04-30, açılmadı).

## Ekran Desenleri
| Örnek | Ölçü | Yerleşim | Davranış |
|---|---|---|---|
| A | ölçülemedi | adım başına bir karar | her adımda geri düğmesi; dolu saatler gri |
| B | ölçülemedi | takvim ve saatler aynı sayfada | onay ekranında takvime ekle |

## Öneri
- Üç adım (hizmet, saat, bilgi), her adımda geri; seçim adreste (`searchParams`) durur.
- Dolu saat gri ve seçilemez; renk tek işaret olmasın.
- Onay ekranında "Takvime Ekle" (B'den).
- Saat çakışması sunucuda da engellenir (Drizzle/Neon'da benzersizlik kısıtı); bu bizim önerimiz, kaynaklarda yok.

İkinci seçenek: hizmet tekse B gibi tek sayfa, daha az dokunuş.

## Ne Zaman Yanlış Olur
- Tek hizmet varsa ilk adım gereksizdir.
- Kullanıcılar birkaç günü karşılaştırarak seçiyorsa tek sayfa daha rahat olabilir.
- İki örnek azdır; karar kritikse en az bir ürün daha açılıp incelenmeli.

## Öne Çıkma Fırsatı
Yok (bu kaynaklardan çıkarılamaz).
