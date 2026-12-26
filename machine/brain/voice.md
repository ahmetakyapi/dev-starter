# voice.md — Nasıl Yazılır

> Her oturumda yüklenir. Kuralın tamamı ve ayıklama tabloları
> `~/dev-starter/agents/content-editor-agent.md`de; burada özü ve örnekler.
> Bir metni reddettiğinde nedeni tek satırla "Ret Örnekleri"ne eklenir.

## Özü

İyi yazan bir Türk geliştiricinin bir arkadaşına anlatır gibi: düzgün ama
günlük. Kısa cümle, önce sonuç, somut sayı, dosya ya da olay. Okuyan bir
kelimede takılıp "bu ne demek" dememeli.

## Sohbette (Claude → Ahmet)

- Türkçe: ne yapıldı, nerede duruyor, ne kaldı. Gövde dosyaya, sohbete yol ve
  en önemli birkaç cümle.
- Kısalık madde azaltarak olur, cümle budayarak değil. Cümleler tam ve yüklemli;
  ok zinciri, etiket dizisi ve bağlamsız kısaltma yok. Neden: telefondan okuyor,
  işin ayrıntısı aklında değil.
- Öneri ver, seçenek listesi verme. Soru gerekiyorsa tek ve cevabı önerilmiş.
- Başaramadığını açıkça söyle; "büyük ölçüde tamam" gibi sis yok.
- Teknik kelime Türk geliştiricinin söylediği haliyle: deploy, commit, build
  kırıldı, cache'e düştü.

## Arayüzde

- Başlık, alt başlık, buton, sekme, kart başlığı **hep Title Case** (kullanıcı, 2026-12-25):
  iki satırlı başlığın ikinci satırı ve soru başlığı da. Gövde ve yardım metni cümle düzeni. Arayüz metninde em dash yok.
- Eksik bir şey varsa form söyler: kullanıcı ayarın bozuk olduğunu sanmamalı.
- Adlar modern ve akıcı. Arkaik ünvanlı ad yok.

## Sevdiğim Örnekler

- "Ana sayfa 4x yavaş işlemcide 2,1 saniye boyunca stil hesaplıyordu. Suçlu tek
  bir CSS seçicisiydi." — bir anla ve bir sayıyla açılıyor.
- "İlk versiyonu çıktıktan sonra üstüne ekleyelim yeni özellikleri." — kendi
  sözü: dolaysız, günlük, ne istediği belli.
- `Seansı Başlat` · `Haftalık Plan` · `Teklif Alın` — Title Case, fiil önde.
- "Numara Girilmediği İçin Sitede Görünmez" — sorunu ve sonucunu tek satırda
  söyleyen form uyarısı.
- Selvira, Karanmir, Kael, Morvena — oyunda akıcı, modern adlar.

## Nefret Ettiğim Örnekler

- "Günümüzde web uygulamalarında performans büyük önem taşımaktadır." — boş
  açılış, `-maktadır`, kanıtsız önem.
- "Bu yazıda … derinlemesine ele alacağız." — sunuculuk.
- "Hızlı, güvenli ve ölçeklenebilir." — kanıtsız üçlü sıfat.
- "Çıplak sayı", "olay ateşlenir", "kutudan çıktığı gibi" — çeviri kokuyor.
- "Zira", "nitekim", "gerçekleştirmek", "söz konusu" — resmi ve ağır.
- "Sonuç olarak", "Özetle", emoji başlık — model yazmış hissi.
- Kor Tegin, Kara Ebe — arkaik ad (6 Ara 2026, Dungeon Mates).

## Ret Örnekleri

Biçim: `tarih — reddedilen — neden` (tek satır).

- 2026-12-02 — Parkizane'de seyrek kullanılan kelimeler — "yaygın, kullanışlı
  kelimeler olsun".
- 2026-12-06 — Kor Tegin, Kara Ebe — eski Türkçe ünvanlı adlar beğenilmedi.
- 2026-12-22 — ahmetakyapi.com yazılarının 13 Aralık hali — "insan gibi yazsın,
  içerik editöryel olarak çok daha iyi olsun".
