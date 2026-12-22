# designer-eye — koşu günlüğü

Her satır bir ölçüm. Koşu çıktıları `results/<tarih>/`.

| Tarih | Betik | Hakem | Ne koştu |
|---|---|---|---|
| 2026-12-22 | 4/5 (ilk sınırla 2/5) | 19/25 | 5 örnek, taban |
| 2026-12-22 | 6/6 | 23/25 + saklı 5/5 | `d3`: "İstenmeyeni karara katma" kuralı eklendi |

1 işçi koşusu, 1 hakem okuması (farklı model); `runsPerCase: 3` tam koşu değil, taban ölçümü. Saklı örnek koşulmadı.

Uzunluk sınırı koşudan SONRA 3.200'den 6.000 karaktere çıktı: sınır `task.md`de yazmıyordu, üç cevap bilmediği bir kurala takılmıştı. Kalan düşüş gerçek: yalın "Onayla".
En kötü üç: `01` 3/5, `02` 4/5, `03` 4/5 (`04`, `05` de 4/5).
Tekrar eden zayıflık: `01`-`04`ün dördünde girdide olmayan özellik ya da varsayılan ekleniyor (hazır çalışma saatleri, "Geri Al", muhasebeye doğrudan gönderme).
Düzeltilen: `reference/patterns.md` § 6 "Onayla" yazdırıyordu, skill'in kendi etiket kuralıyla çelişiyordu. `01` yeniden koştu, betikten geçti (`2026-12-22-d2`; hakeme yeniden verilmedi). İlk hakem okuması düzeltilmiş dosyayı gördü.

## d3 — "İstenmeyeni karara katma"

SKILL.md § 0'a kural eklendi (Ahmet onayladı) ve § 3'teki yalın "Onayla" örneği düzeltildi.
Görev ve ölçütler aynı kaldı; hakem aynı model, eski puanları görmedi. Yine tek koşu, tek okuma.
Uydurma sorusu (5.): 1/5'ten 5/5'e. Örnekler: 5, 5, 5, 4, 4.
Kalanlar: `04` iki ekrana da "Sıradaki Adım" dedi, gerekçesi zayıf; `05` var olan durumları denetlemeden "aynen kalır" dedi (tabanda da düşmüştü).
Saklı örneğin taban puanı yok, gelişme kanıtı değil.
Örnek borcu: `03`ün `great.md`si "Künyeli Vitrin" diyor, `patterns.md` o kalıbı ürün tanıtımı için tanımlıyor; gözden geçirilecek.
