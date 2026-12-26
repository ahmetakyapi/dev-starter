---
name: verify
description: Değişikliği commit'lemeden önce uygulamayı gerçekten çalıştırıp değişen yeri denemek için kullan — kurulum, başlatma, test verisi, değişen akışı tıklama, düşmesi gereken bir şeyi deneme ve çıktıyı/görüntüyü rapora koyma. "Doğrula", "çalışıyor mu", "bitti mi", commit ve PR öncesi.
---

# Verify — Değişeni Çalıştır, Kanıtı Göster

Birim testlerinin hepsi geçerken özellik kırık olabilir; bu skill değişikliği
kullanıcının göreceği yoldan dener.

## Taze Klondan

```bash
npm ci
cp .env.example .env.local   # yalnız test değerleri; gerçek anahtar ağ sırrı olarak gelir
# Üretim derlemesi bu değerler olmadan durur
sed -i.bak -e 's|^NEXT_PUBLIC_SITE_URL=$|NEXT_PUBLIC_SITE_URL=http://localhost:3100|' \
  -e "s|^AUTH_SECRET=\$|AUTH_SECRET=$(openssl rand -base64 32)|" .env.local && rm -f .env.local.bak
npm run build && npm run start -- -p 3100 &   # ya da: npm run dev -- -p 3100
bash scripts/check.sh
```

Ekransız çalışır: tarayıcı adımları Playwright ile (`require('playwright')`,
`chromium.launch()`), 390, 834 ve 1440 genişlikte, iki temada.

## Her Değişiklikte

1. Değişen yeri çalıştır: ilgili rotayı aç, formu doldur, butona bas; yanıt
   kodunu ve ekranda çıkan metni yaz.
2. Düşmesi gereken bir şeyi dene: geçersiz girdi, oturumsuz istek, başkasının
   kaydı. Beklenen ret gerçekten geliyor mu.
3. Tarayıcı konsolunu dinle: Playwright'ta `page.on('console')` (`error`) ve
   `page.on('pageerror')`, sayfa açılmadan önce bağlanır. Hidrasyon uyuşmazlığı
   ekranda görünmez, yalnız burada çıkar. 2. adımda bilerek alınan ret sayılmaz.
4. Sorun çıktıysa düzelt ve etkilenen akışı 1. adımdan yeniden dene; düzeltme
   öncesi kanıt geçersizdir. Aynı sorun üçüncü denemede de sürüyorsa dur,
   denenenleri rapora yaz.
5. Kanıtı rapora koy: komut çıktısı ya da ekran görüntüsünün yolu. "Çalışıyor
   gibi" doğrulama değildir.
6. Yalnız test verisi; canlı veritabanına yazan komut koşmaz.

## Bitti

- [ ] `scripts/check.sh` geçti (çıktının son satırı raporda).
- [ ] Değişen akış bir kez başarılı, bir kez beklenen hatayla denendi.
- [ ] Konsolda beklenmeyen hata 0; son düzeltmeden sonra akış yeniden denendi.
- [ ] Görsel değişiklikte 390, 834 ve 1440 görüntüsü alındı, yatay taşma 0.
