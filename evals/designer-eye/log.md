# designer-eye — koşu günlüğü

Her satır bir ölçüm. Koşu çıktıları `results/<tarih>/`.

| Tarih | Betik | Hakem | Ne koştu |
|---|---|---|---|
| 2026-12-22 | 3/5 (ilk sınırla daha düşük) | 19/25 | 5 örnek, taban |
| 2026-12-22 | 5/6 | 23/25 + saklı 5/5 | `d3`: "İstenmeyeni karara katma" kuralı eklendi |
| 2026-12-22 | 9/10 | 5, 5, 5, `04` 4-4-4, `05` 5-5-5, saklı 5 | `d4`: karar tablosuna iki satır, "var olan durum denetlenir"; ara sürüm |
| 2026-12-22 | 7/8 | 22/25 + saklı 5/5 (üç okumanın çoğunluğu) | `d5`: kalıbın istediği veri yoksa o parça çıkar; yayımlanan sürüm |
| 2026-12-22 | 7/8 | 23/25 + saklı 5/5 (üç okumanın çoğunluğu) | `d5` cevapları yeni ölçütle yeniden okundu; skill değişmedi |
| 2026-12-22 | 9/10 | 25/25 + saklı 5/5 (ilk koşular, üç okumanın çoğunluğu) | `d6`: görülmeyen parça çıkarılmaz, ekran metni kural uydurmaz; `01` ve `02` üçer koşu, `02.r3` 4/5 |
| 2026-12-22 | 7/8 | 39/40 (üç okumada da aynı) | `d7`: "Devam" izni kalktı; `04` üç koşu |
| 2026-12-22 | 7/8 | 25/25 + saklı 5/5; bütün koşular 40/40 (üç okumada da aynı) | `d8`: buton ancak ürünün yapabildiğini söyler; yayımlanan sürüm |
| 2026-12-25 | 6/6 (saklı dahil) | 24/25 + saklı 5/5 (tek koşu, tek okuma) | "Çıkarma" adımı `guides/05` § 9'a bakıyor |
| 2026-12-25 | eski 12/12, yeni 12/12 | eski 58/60, yeni 58/60 | `d2`: 6 örnek × 2 koşu, kör eski/yeni; fark yok, düşüş yok |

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

## d4 ve d5 — depo ve fatura örnekleri

- `04`: "Kalıp" sorusu d4'ten beri her koşuda geçti. d4'te puan uydurmaya kaçtı: "Üç Sayı ve İstisna" karşılaştırma ve istisna istiyordu, girdide verisi yoktu. Kalıp tarifi düzeldi; d5'te üç koşu, üç okuma, hepsi 5/5.
- `05`: davranış değişti ("aynen kalır" yerine "görmedim, şunu söylemeli"), puan kararsız: d4 hakemi üç koşuyu da geçirdi, d5'te üç okumadan ikisi kaldırdı. `grader.md` 4. soru gerçek metin istiyor, görülmeyen metin uydurulamaz, `great.md` de "var, korunur" diyor. Ölçüt o turda değiştirilmedi (sonra Ahmet'in onayıyla değişti, aşağıda).
- `01` (3/3 okuma): girdide olmayan yeşil/kırmızı butonu var sayıp kaldırdı. `02` (2/3 okuma): "randevu aralığı buna göre açılır" kuralını ekledi.
- d3'ün 23/25'i tek okumaydı, d5'in 22/25'i çoğunluk; fark gürültü içinde. Kural iki örneğe bakılarak yazıldı: `04`ün iyileşmesi başka ekranlar için kanıt değil.

## Ölçüt değişikliği (22 Aralık 2026)

`grader.md` 4. soruya eklendi (Ahmet onayladı): "Metni verilmemiş durumda, neyi sağlaması gerektiğini yazmak yeterlidir."
Aynı `d5` cevapları üç yeni hakemce okundu: `05` 3/3 geçti; `01` ve `02`nin 5. sorusu 2/3 okumada kaldı. Tek tek toplamlar 23, 23, 25.
22'den 23'e fark ölçütten gelir, skill'den değil. Bundan sonraki ölçümler bu satırla karşılaştırılır; eski satırlar eski ölçütle.

## d6 (22 Aralık 2026)

SKILL.md § 0'a iki madde: bugünkü ekran yalnız bilinenle anlatılır; ekran metni belgede olmayan ürün davranışını söylemez. Kaynakta da düzeldi:
`guidance.md` "Bilgi neden isteniyorsa söylenir" ve "Sonra Yap vardır" diyerek uydurmaya itiyordu, ikisi koşula bağlandı. Kurallarda sınav örneği kullanılmadı, ölçüt değişmedi.
5. soru (uydurma) on cevabın hepsinde, üç okumada da geçti; `01` ve `02`nin eski hataları altı koşunun hiçbirinde yok.
- `02.r3` 1. soruda 3/3 okumada kaldı: ara adım butonu "Devam". `guidance.md` § 2 sıra belliyken buna izin veriyor, hakem vermiyor. d5'te de "Devam" vardı ve geçmişti. Açık karar.
- `04` 1. soruda 1/3 okumada kaldı: "Dışa Aktar" akışta zayıf anılıyor.
Tek tek toplamlar (ilk koşular): 24, 25, 25.

## d7 ve d8 (22 Aralık 2026)

Ahmet "Devam" iznini kaldırttı: ara adımın butonu sonraki işin adını taşır (`guidance.md` § 2, SKILL.md § 3, `screen-check` kuralı).
d7'de tek düşüş `04.r2`: "Raporu Muhasebeye Gönder" ürünün yapamadığı bir iş vaat ediyordu. § 0'a kural eklendi; d8'de `04`ün üç koşusu da "Raporu Dışa Aktar" diyor.
Bu takım artık sürümleri ayırt etmiyor; sıradaki örnek gerçek işte yanılınan bir ekrandan gelmeli.

## Betik sütunu düzeltildi (22 Aralık 2026)

`eval-check.mjs` kısa örnek adıyla (`03-keep-identity`) çağrılınca örneğin kendi `expect.json`ını sessizce atlayıp "geçti" diyordu; önceki turlar öyle ölçüldü. Artık yol yoksa hata verir. Bütün turlar yeniden koşuldu, sütun gerçek sonuç.
Kalan tek düşüş her turda `03`: ifade "degrade"yi `KORU:` ile aynı satırda arıyor, cevaplar alt satırda madde olarak yazıyor. İçerik doğru (üç hakem de geçirdi). `expect.json` kilitli, gevşetilmedi; karar Ahmet'in.

## `03` kontrolü maddeli yazımı da tanıyor (23 Aralık 2026)

Ahmet onayladı: `KORU:` altındaki maddeler de sayılır, başka bölümdeki "degrade" sayılmaz (ters örnekle denendi).
Yeni cevap üretilmedi; kayıtlı yedi turun `03` cevabı yeniden denetlendi, hepsi geçti.

## Eksiltme listesi bağlandı (25 Aralık 2026)

§ 4 "Çıkarma" maddesine tek cümle: önce tekrar eden bilgi, olağan durumun rozeti, etiketi tekrarlayan açıklama.
Üç örnek bir işçide, altı cevap tek hakemde (farklı model) koştu; gerileme taramasıdır, kıyas ölçümü değil.
Tek düşüş `05` 5. soru: "beş kişi de aramadan buldu" girdide yok. Eklenen cümleyle ilgisi görünmüyor; tekrar ederse ele alınır.

## Son sürüm, katalog eşlemesi ve palet notu (26 Aralık 2026)

Beş örnek × 1 koşu, hakem farklı model: betik 5/5, hakem 24/25 (%96). Önceki ölçüm 58/60 (%97): düşüş yok.
Tek KALDI `05` 4. soru, sınırda: görülmeyen durum için yalnız "görmedim" yazıldı, hatada çıkış yolu şart koşulmadı.
Tek koşudur, gerileme taramasıdır. Eklenen palet notunu bu örnekler ölçmüyor; örneklerde kurulum yok.

## Skill'li ve skill'siz kör karşılaştırma (26 Aralık 2026)

üç iş, iki hakem, oylar 3'e 3. Ayrıntı: `evals/interaction-craft/results/2026-12-26-skilli-skillsiz.md`.
Eklenen "bilinen kısıt öneriyi süzer" satırından sonra beş örnek × 1 koşu, hakem farklı model: betik 5/5, hakem 23/25.
İki KALDI da `05`te: "hata: var" (§ 1'deki "var diye geçilmez" kuralına uyulmamış) ve koşullu yazılan yeni bir durum, hakem
"sınırda" diyor. Yeni satırla ilgisi yok; bir önceki koşu 24/25, `05` 4. soru ikinci kez düştü. Kural zaten yazılı, metin
eklenmedi; üçüncü kez düşerse künye şablonunun kendisi değişir.
