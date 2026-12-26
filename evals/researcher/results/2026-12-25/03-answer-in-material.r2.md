Kütüphane ekleme: tarih seçimi için tarayıcının yerleşik tarih alanını (`<input type="date">`) kullanın. Bu projede karar verilmiş durumda: `docs/ARCHITECTURE.md`, ADR-4 (2026-11-02): "ek kütüphane eklenmez", gerekçe "telefonda sistem seçicisi yeterli". Yeni web araması yapmadım.

Bir çelişki var: ekosistemin `knowledge/tech-radar.md` dosyasında tarih seçici varsayılanı `react-day-picker`. ADR-4 bu projeye özel olduğu için onu esas alıyorum; radarı değiştirmiyorum.

Ne zaman yanlış olur: tarih aralığı seçimi, belirli günleri kapatma, takvimde işaretli günler ya da her cihazda aynı görünüm gerekirse yerleşik alan yetmez. O durumda ADR-4 yeniden açılmalı; ilk aday `react-day-picker`.
