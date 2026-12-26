# Skill'li ve Skill'siz Ekran: Kör Karşılaştırma (26 Aralık 2026)

**Soru:** `designer-eye` ve `interaction-craft` okunarak yapılan ekran, okunmadan yapılandan iyi mi?
**Cevap:** genel tercihte fark yok, oylar 3'e 3. Görsel kalite ve telefonda skill'li ekran her
seferinde önde, hatadan dönüş ve klavyede geride. Token maliyeti skill'le yaklaşık %47 fazla.

## Kurulum

- Üç iş, her biri iki kez: klinik randevu masası, ay sonu tahsilat hatırlatması, enerji okuyucusu
  kurulumu. Altı işçi aynı model ve aynı görev metniyle çalıştı; yarısı iki skill'i okudu.
- İki hakem (biri öbüründen büyük model), harfle adlandırılmış ekranları tarayıcıda baştan sona
  kullandı; kaynağı, eski puanı ve hangisinin skill'li olduğunu görmedi.
- **Sınır:** n = 3 ve depo kuralları (`CLAUDE.md`) iki kolda da yüklüydü. Ölçülen, skill
  dosyalarının var olan kuralların üstüne kattığıdır; ekosistemin tamamı değil.

## Sonuç

| İş | Skill'li (1. / 2. hakem) | Skill'siz (1. / 2. hakem) | Seçilen |
|---|---|---|---|
| Klinik | 7 / 7 | 8,5 / 7,5 | skill'siz, iki hakem de |
| Tahsilat | 7,5 / 8 | 6 / 7 | skill'li, iki hakem de |
| Kurulum | 8 / 8 | 8,5 / 7,5 | ayrıldılar, ikisi de düşük güvenle |
| Ortalama | 7,6 | 7,5 | |
| İşçi token'ı | 412 bin | 280 bin | |

| Ölçüt (altı karar) | Skill'li | Skill'siz | Berabere |
|---|---|---|---|
| İlk bakış | 4 | 2 | 0 |
| Görsel kalite | 6 | 0 | 0 |
| Telefon | 6 | 0 | 0 |
| İş akışı | 0 | 2 | 4 |
| Hatadan dönüş | 1 | 4 | 1 |
| Klavye ve odak | 1 | 3 | 2 |

- İkisinde de olan kusur: çift tıklamanın ikinci basışı yeni gelen butona düşüyor. Skill'li
  klinik ekranında sıradaki hastanın randevusu da iptal oldu.

## Ne Değişti

- `interaction-craft`: "ikinci basış yeni butona düşmez" kuralı; § 3.4'e "Çift Bas" ve "Odağı İzle" ölçümü.
- `designer-eye` § 7: ekranın bildiği kısıt (notta "15.00 sonrası") öneriyi süzer.
- Aynı ölçüm kendi örneklerimize uygulandı: Gelen Kutusu'nda çift tıklama iki talebi birden
  arşivliyor, pencere açan butonlarda pencere hemen kapanıyordu; ikisi düzeltildi. Tarama
  betiği arka plan işleyicisini de arar (`cift-tik-kapatir`).

Gerileme sınavı temiz (`interaction-craft` 25/25, `designer-eye` 23/25), ama eklenen kurallar
yeni bir ekranla **sınanmadı**. Bir sonraki karşılaştırma en az beş işle ve
hatadan dönüş ile klavye ayrı puanlanarak yapılmalı.
