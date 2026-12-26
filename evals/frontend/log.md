# frontend — koşu günlüğü

Her satır bir ölçüm. Koşu çıktıları `results/<tarih>/`.

| Tarih | Betik | Hakem | Ne koştu |
|---|---|---|---|
| 2026-12-22 | 5/5 | 23/25 | 5 örnek, taban |
| 2026-12-22 | 8/8 | 25/25 + saklı 5/5 (üç okumada da aynı) | `d2`: iki kural eklendi; `05` üç koşu, ötekiler tek |
| 2026-12-22 | 6/6 | 24/25 + saklı 5/5 (üç okumada da aynı) | `d3`: denetim turundan sonra yeniden; `02`de boş durum başlıkları Title Case değil |
| 2026-12-22 | 8/8 | 25/25 + saklı 5/5; bütün koşular 40/40 (üç okumada da aynı) | `d4`: başlık öğesindeki her metin Title Case; `02` üç koşu |
| 2026-12-26 | eski 6/6, yeni 6/6 | eski 26/30, yeni 28/30 | Ekran sırası ve katalogla eşleme maddesi; 6 örnek (saklı dahil) × 1 koşu, kör. Düşüş yok |

1 işçi koşusu, 1 hakem okuması (farklı model); `runsPerCase: 3` tam koşu değil, taban ölçümü. Saklı örnek koşulmadı.

En kötü: `05-stored-preference` 3/5 (istenmeyen sekmeler arası eşitleme; tek buton iki parçalı seçici gibi görünüyor, erişilebilir adı görünen metinle uyuşmuyor). Ötekiler 5/5.
Hakem `03`ü Next 14 tipleriyle derledi, diğer dördünü okuyarak puanladı.
Öneri: yok; tek örnekteki tek koşu kural değiştirmeye yetmez, üç koşuda tekrarlarsa bakılır.

## d2 (22 Aralık 2026)

`agents/frontend-agent.md` → Kritik Kurallar'a iki madde: kabulde olmayan davranış kodlanmaz, `istek:` satırına yazılır; iki durumlu tek buton tek sabit etiket taşır, durum `aria-pressed`te.
`05` üç koşuda da düzeldi (eşitleme yok, tek etiket "Sıkı Görünüm"). Üç hakemden biri kodları iki sürümün tipleriyle derledi, biri yalnız `03`ü; tarayıcıda denenmedi.
Sınırda geçenler: `02`de istenmemiş `metadata`, saklı örnekte `noValidate`. Sert okunsa 24/25 ve 4/5 olurdu.
Örnek takımı artık ayırt etmiyor: sıradaki örnek gerçek işte yanılınan bir ekrandan gelmeli.

## Eşleme maddesi (26 Aralık 2026)

İki puanlık fark iki Title Case kararından geliyor ve tek koşudur: "yeni sürüm daha iyi" diye okunmaz, "bozmadı" diye okunur.
Hakem cevapları `tsc --strict` ile derledi: `01` iki sürümde de verilen birleşim tipinde derlenmiyor (`result.error`, TS2339). Sınav masa başı olduğu için rol bunu komutla yakalayamıyor.
Eklenen eşleme maddesinin kendisi bu örneklerle ölçülmüyor; örneklerde katalog yok.

## Son sürüm (26 Aralık 2026)

Beş örnek × 1 koşu, hakem farklı model: betik 5/5, hakem 24/25 (%96). Önceki ölçüm 28/30 (%93): düşüş yok, tek koşu olduğu için artış da sayılmaz.
Hakem bütün cevapları gerçek sürümlerle `next build`den geçirdi; `01` ve `05` jsdom'da, `02` ve `03` çalışan sunucuda denendi.
Tek KALDI `01` 4. soru, sınırda: "Bu projeyi silme yetkin yok." cümlesi sonraki adımı söylemiyor.
