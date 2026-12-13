# 4.3 Spam Analizi (Mod 3)

4.3 retleri koddan çok ürünle ilgilidir; tarayıcı yalnız şablon izlerini
(paket kimliği, uygulama adı) görür. Bu dosya çalışma kağıdıdır.

## İki Yüz

- **4.3(a) — Aynı geliştiriciden kopya:** aynı hesapta yalnız rengi, adı ya
  da içeriği değişmiş birden çok uygulama; satın alınmış / şablondan
  türemiş kod. Çözüm: uygulamaları tek uygulamada birleştirmek (içerik
  paketi, IAP ile kilit açma) ya da gerçekten ayrışan özellikler.
- **4.3(b) — Kalabalık kategoride fark yok:** burç, tarot, el feneri, QR
  okuyucu, hesap makinesi, duvar kağıdı, adım / su takibi, parti oyunu,
  sohbet botu sarmalayıcı, basit hiper-gündelik oyun. Apple "zaten çok var"
  der; yeni olmak yetmez, **farklı** olmak gerekir. Reddin cevabı açıklama
  değil, üründe değişikliktir.

## Çalışma Kağıdı

Cevaplar rapora yazılır. "Bilmiyorum" da bir cevaptır; Ahmet'e sorulur.

1. **Kitle ve iş:** Bu uygulama kimin, hangi işini görüyor? Tek cümle.
2. **Fark:** Mağazadaki ilk beş rakipte olmayan 3–5 somut akış ya da
   özellik. "Daha güzel tasarım" fark sayılmaz; "çevrimdışı çok oyunculu",
   "Türkçe ses tanıma", "kendi oyunumuzun fizik motoru" sayılır.
3. **İlk 30 saniye:** İlk açılış ve ilk üç ekran görüntüsü bu farkı
   gösteriyor mu? İncelemeci uygulamayı birkaç dakika kullanır; fark
   menünün üçüncü katındaysa görülmez.
4. **Simge ve ad:** Özgün mü? Hazır simge paketi, kategori adı + "Pro" gibi
   genel ad riskli.
5. **Ahmet'in diğer uygulamaları:** Aynı hesapta benzer uygulama var mı?
   Ortak kod iyidir (oyun motoru, `snippets/game/`); ortak **ürün** kötüdür.
   Görsel dosya örtüşmesi kabaca ölçülebilir:
   ```bash
   # iki projede aynı görsel dosyaları (4 KB üstü), salt okunur
   for d in <proje-a> <proje-b>; do find "$d" -path '*/node_modules' -prune -o \( -name '*.png' -o -name '*.jpg' -o -name '*.svg' \) -size +4k -print0 | xargs -0 shasum -a 256; done | awk '{print $1}' | sort | uniq -d | wc -l
   ```
6. **Web sarmalayıcı mı?** (4.2 ile birlikte gelir) Uygulama sitenin
   kendisini yüklüyorsa önce o çözülür.

## İnceleme Notuna Ne Yazılır

Kalabalık kategoride inceleme notunun başında "About this app" bölümü
olur: kitle, fark (2. sorunun cevabı), farkın uygulamada nerede görüldüğü.
Abartı ve pazarlama dili yok; incelemeciye yol tarifi.

## Ret Geldiyse

- Açıklama yoluyla 4.3 nadiren geçer. Fark gerçekten varsa ve görünmüyorsa
  ilk açılışı ve ekran görüntülerini değiştir, notu yeniden yaz, yeni
  derleme gönder.
- Fark yoksa: ürün kararı Ahmet'in. Seçenekler: farklılaştırmak, var olan
  bir uygulamaya özellik olarak katmak, ya da yalnız web'de tutmak.
- Başka hesaptan göndermek, adı / simgeyi değiştirip aynı kodu yollamak
  önerilmez: hesap kapatmaya gider.
