# İmza Sahne — Sade ile Boş Arasındaki Fark

Ekran temiz, hizalı, tek butonlu ve yine de "çok sade" bulunuyorsa eksik olan
süs değil fikirdir. Sadelik çevreyi susturur; ortada konuşan bir şey yoksa
geriye boşluk kalır. Bu dosya o tek şeyi bulmak ve ölçülü kurmak içindir.

## 1. Ne Zaman

- Tanıtım sayfası, panonun başı, sonuç, giriş ve 404: bir sahne taşıyabilir.
- Liste, form, ayar, tablo: taşımaz. Orada kalite `interaction-craft`tır.
- Marka kimliği varsa sahne ona uyar; kimliği değiştirmek sorulur.

## 2. Fikri Bul

Kod yazmadan üç soruya birer satır cevap ver:

1. **Malzeme:** Bu ürünün elinde, başka kimsede olmayan ne var? (fiyat geçmişi,
   rota, tarif adımları, oyuncu hamleleri, ses)
2. **Benzerlik:** O malzemenin biçimi zaten neye benziyor? Zorlama: fiyat eğrisi
   sırt çizgisidir, metro hattı düğümlü iptir.
3. **Okunuş:** Sahneye bakan kişi neyi ÖLÇER? (iki sırtın arası = kaçan para)

Üç aday yaz, her birini şu dört soruyla ele:

| Soru | Elenir |
|---|---|
| Rakibin sitesine koysam da durur mu? | Duruyorsa süstür |
| Veri değişince sahne değişir mi? | Değişmiyorsa resimdir; yalnız resim gerekiyorsa `wallpaper` yeter |
| Telefonda, 390 px'te hâlâ aynı şey mi? | Tanınmıyorsa fikir geniş ekrana bağlı |
| Kahraman, pano ve 404 aynı fikirle kurulabilir mi? | Kurulamıyorsa tek bölümlük numaradır |

Birini seç, nedenini tek cümleyle söyle. İkinci fikri aynı siteye ekleme.

## 3. Kur

- **Bir büyük, gerisi küçük.** Sahne ekranın yarısından çoğunu alır; çevresindeki
  metin, buton ve menü en sakin halindedir.
- **Net.** Buğu, sis, kum dokusu, yumuşak gölge yok. Derinliği düz tonlu
  katmanlarla ver. Tuvalde çiziyorsan hareket bitince ekranın gerçek pikselinde
  bir kez daha çiz (`devicePixelRatio`, üst sınırla).
- **Yazı okunur.** Başlık sahnenin boş yerine (göğe) oturur. Hareketli ya da
  dokulu yere düşen rakam kendi zeminini alır. Kontrastı sahnenin en kötü
  noktasında ölç, zemin token'ında değil.
- **Renk sahneden.** Sayfa nötr kalır; marka rengi butonda ve anlam taşıyan
  çizgide. Tek rengin bütün ekrana yayılması fikrin yerine geçmez.
- **Gece ayrı kurulur.** Koyu tema aynı yerin gecesidir, ters çevrilmiş hali değil.
- **Tek saat.** Değişim ekrandaki halden başlar, bütün parçalar aynı sürede gider.
  Boşta dönen döngü yok; görünmeyen sahne çizilmez.
- **Yedeği var.** WebGL yoksa, hareket kapalıysa, veri gelmediyse sahne yine bir
  şey gösterir ve sayılar okunur.

Hazır parça: `snippets/ui/data-landscape.tsx` (seriler sırt olur).

## 4. Eleştir

1. Ekranı bir saniye göster, kapat: ne kaldı akılda? Cevap ürünün işi olmalı.
2. Sahneyi sil. Sayfa bilgi kaybetmediyse sahne ölçmüyor demektir.
3. Gözünü kıs: tek büyük biçim mi, eşit güçte beş parça mı?
4. İki kat yoğun ekranda (`deviceScaleFactor: 2`) kenarlara yakından bak.
5. 390, 768, 1024 ve 1440: etiket kesiliyor mu, güneş yazının arkasına mı düştü?

## 5. Geri Dönüşü Okumak

| Söylenen | Kastedilen | Yanlış tepki | Doğru tepki |
|---|---|---|---|
| "Çok sade" | Akılda kalan bir şey yok | Kart, renk, rozet eklemek | Tek fikir bul |
| "Çok karmaşık" | Her şey aynı güçte | Hepsini silmek | Birini büyüt, gerisini sustur |
| "Çok mavi" | Renk fikrin yerine geçmiş | Mavinin tonunu açmak | Zemini nötrle, rengi işe bağla |
| "Buğulu, net değil" | Kenar ve ton yumuşak | Kontrastı biraz artırmak | Buğuyu tümden kaldır, katmanı düzleştir |
