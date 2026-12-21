# Biçim — Sayı, Para, Ad ve Arayüz Cümlesi

Sahibi: verinin ekranda nasıl yazıldığı ve düğme, hata, bildirim cümlesinin
kuruluşu. Türkçe ses ve Title Case `machine/CLAUDE.md` ve `brain/voice.md`;
punto ve `tabular-nums` `~/dev-starter/guides/09-typography.md`; tarih `dates.md`.

**İlke: veri tam değerini saklar, ekran bulunduğu yere uygun en kısa DOĞRU hâlini
gösterir; ayraç, sıra ve birim `Intl`den gelir, metin birleştirmeden değil.**

## Tür → Yazım (`tr-TR`)

| Tür | Yazım | Kural |
|---|---|---|
| Sayı | 12.480 | `Intl.NumberFormat("tr-TR")`; sunucuda da aynı dil verilir, yoksa hidrasyonda değişir |
| Kısa sayı | 48,2 B · 1,2 Mn | Yalnız kutu, rozet ve eksende; tam değer ipucunda. "B" bin demektir, İngilizce ekranla karışıyorsa "48,2 bin" yaz |
| Para | ₺1.234,50 | Para birimi VERİDEN gelir, dilden değil; kuruş sayısı birimden. `toFixed(2) + " ₺"` yok |
| Yüzde | %12,3 | İşaret başta; girdi oran (0,123). Binde birin altı "%0,1'den az", 99,96 "%100" değil |
| Değişim | +%8,2 · −%3,1 · %0 | İşaret + renk + ok birlikte; "-0" yok. Eksi gerçek eksi (−), tire değil |
| Boyut | 4,4 MB | 1000 tabanı; işletim sistemi de öyle sayar |
| Süre | 1 dk 24 sn · 2 sa 3 dk | En büyük iki birim |
| Aralık | 10–20 | Uzun olmayan tire, boşluksuz; ekler gerekiyorsa "10 ile 20 arası" |
| Liste | Ada, Deniz ve 3 kişi daha | En çok iki ad; geriye bir kişi kalıyorsa adını yaz |
| Dosya, kimlik | q4-gelir…onayli.csv | ORTADAN kesilir: uzantı ve son parça ayırt eder. İnsan adı ve cümle sondan |
| Bilinmeyen | — | Sıfır değildir. `?? 0` "bilmiyoruz"u "yok"a çevirir |

- Bir sütunda tek birim ve tek ondalık sayısı; birim başlıkta, sayı sağa yaslı.
- Sayı ile birimi, gün ile ayı bölünmez boşlukla (`\u00a0`) birbirine tutun.
- Ek alan değişken ("Ayşe'nin", "3'ü") elle birleştirilmez; cümleyi eksiz kur:
  "Sahibi: Ayşe Demir". Sayıdan sonra çoğul eki yok: "3 dosya".
- `Intl` nesnesi bir kez kurulur, satır başına değil. Makine değeri
  `<data value>` / `<time dateTime>` içinde kalır.

## Arayüz Cümlesi

| An | Kuruluş | Örnek |
|---|---|---|
| Düğme | Ne + yap, 1–4 kelime | "Projeyi Sil", "Daveti Gönder"; "Tamam", "Evet", "Gönder" değil |
| Yıkıcı onay | Başlık eylemi ve nesneyi adıyla sorar; gövde birlikte gideni; düğme aynı fiil | "Q4 Planı Silinsin mi?" · "12 sayfa ve 38 yorum herkes için silinir. Geri alınamaz." · "Projeyi Sil" |
| Geri alınabilir | Onay yok; yap, bildir, "Geri Al" | "Q4 Planı arşivlendi" |
| Hata | Ne oldu + ne yapmalı, en çok iki cümle; kod ikinci ve soluk satırda | "Kart reddedildi. Başka kart dene ya da bankanı ara." |
| Alan hatası | Ne gerektiği, örnekle; "geçersiz" yok | "Tam adresi yaz: ad@firma.com" |
| Bitti | Nesne + olan; "Başarılı!" yok | "Ada Lin ekipten çıkarıldı" |
| Boş | Buraya ne gelir + ilkini yapan düğme | "Henüz proje yok. Görev ve dosyalar burada toplanır." |
| Sonuç yok | Neyin eşleşmediği + çıkış | "“zoom” ile eşleşen proje yok" · "Süzgeci Temizle" |

- "Emin misiniz?" hiç yok: kişiye kendinden şüphe ettirir, neyin gideceğini söylemez.
- Bir şeyin tek adı var. **Sil** geri gelmez, **çıkar** kaptan alır, **arşivle**
  saklar; üçü birbirinin yerine kullanılmaz.
- Sunucunun hata metni ekrana basılmaz; bilinen kod bizim cümleye eşlenir.
- Yer tutucu örnek gösterir, talimat vermez, etiketin yerini tutmaz.

## Doğrula

Her sayacı 0, 1, 2 ve 12.480 ile çiz. Her biçimleyiciye `null`, `NaN`, 0, −0,0001
ver. Düğmeleri tek başına oku: her biri "… istiyorum" cümlesini tamamlıyor mu?
