Ek kütüphane kullanmayın: tarayıcının yerleşik tarih alanı (`<input type="date">`).

Dayanak: docs/ARCHITECTURE.md, ADR-4 (2026-11-02): "Tarih seçimi için tarayıcının yerleşik tarih alanı kullanılır; ek kütüphane eklenmez. Gerekçe: telefonda sistem seçicisi yeterli." Cevap projede olduğu için web araması yapılmadı.

Not: `knowledge/tech-radar.md` varsayılan tarih seçici olarak react-day-picker'ı gösteriyor. Bu projede ADR-4 bilinçli sapmadır; radarı değiştirmeyi gerektirmez.

Ne zaman yeniden açılır: tek alanda tarih aralığı seçimi, dolu günleri kapatma ya da takvimde işaretleme gerekirse, ya da masaüstü ana kullanım olursa. O durumda karar ADR güncellemesiyle verilir.
