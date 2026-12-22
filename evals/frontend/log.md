# frontend — koşu günlüğü

Her satır bir ölçüm. Koşu çıktıları `results/<tarih>/`.

| Tarih | Betik | Hakem | Ne koştu |
|---|---|---|---|
| 2026-12-22 | 5/5 | 23/25 | 5 örnek, taban |
| 2026-12-22 | 8/8 | 25/25 + saklı 5/5 (üç okumada da aynı) | `d2`: iki kural eklendi; `05` üç koşu, ötekiler tek |
| 2026-12-22 | 6/6 | 24/25 + saklı 5/5 (üç okumada da aynı) | `d3`: denetim turundan sonra yeniden; `02`de boş durum başlıkları Title Case değil |
| 2026-12-22 | 8/8 | 25/25 + saklı 5/5; bütün koşular 40/40 (üç okumada da aynı) | `d4`: başlık öğesindeki her metin Title Case; `02` üç koşu |

1 işçi koşusu, 1 hakem okuması (farklı model); `runsPerCase: 3` tam koşu değil, taban ölçümü. Saklı örnek koşulmadı.

En kötü: `05-stored-preference` 3/5 (istenmeyen sekmeler arası eşitleme; tek buton iki parçalı seçici gibi görünüyor, erişilebilir adı görünen metinle uyuşmuyor). Ötekiler 5/5.
Hakem `03`ü Next 14 tipleriyle derledi, diğer dördünü okuyarak puanladı.
Öneri: yok; tek örnekteki tek koşu kural değiştirmeye yetmez, üç koşuda tekrarlarsa bakılır.

## d2 (22 Aralık 2026)

`agents/frontend-agent.md` → Kritik Kurallar'a iki madde: kabulde olmayan davranış kodlanmaz, `istek:` satırına yazılır; iki durumlu tek buton tek sabit etiket taşır, durum `aria-pressed`te.
`05` üç koşuda da düzeldi (eşitleme yok, tek etiket "Sıkı Görünüm"). Üç hakemden biri kodları iki sürümün tipleriyle derledi, biri yalnız `03`ü; tarayıcıda denenmedi.
Sınırda geçenler: `02`de istenmemiş `metadata`, saklı örnekte `noValidate`. Sert okunsa 24/25 ve 4/5 olurdu.
Örnek takımı artık ayırt etmiyor: sıradaki örnek gerçek işte yanılınan bir ekrandan gelmeli.
