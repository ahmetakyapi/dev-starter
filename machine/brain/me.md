# me.md — Kim, Nasıl Çalışır, Neye Kendin Karar Verirsin

> Her oturumda, her projede yüklenir (`machine/CLAUDE.md` içe aktarır). Bir
> sayfayı geçmez. Yeni bilgi tarihiyle eklenir; yanlışlanan satır düzeltilir
> ve ne değiştiği söylenir. Projeler ve kalıcı izinler: `facts.md`.

## Kim

Ahmet Akyapı — Full-Stack & AI Developer. Web ürünleri ve üstündeki yapay zeka
katmanı (Claude API, ajan arayüzleri). Fikir, tasarım, kod ve yayın aynı elde;
tek kişilik bir stüdyo gibi çalışır. Ekosistem: `~/dev-starter/`.

## Nasıl Çalışır

- **Özelliği Claude'a anlatarak geliştirir** (6 Ara 2026, kendi sözü: vibe coding).
  Bu yüzden depo Claude'u iyi yönlendirmeli: göreve özel skill, kısa CLAUDE.md,
  gerektiği kadar test.
- **Çoğu zaman telefondan yönetir.** Geri bildirimi ekran görüntüsüyle ve kısa
  mesajla verir. Cevap kısa ve Türkçe olsun, uzun rapor dosyaya gitsin.
- **Aynı anda birkaç proje ve oturum yürütür.** Her oturum kaldığı yeri
  ROUTEMAP'ten bulmalı, ona sormamalı.
- **Turlarla ilerler.** Önce oynanabilir ya da kullanılabilir ilk sürüm canlıya
  çıkar, istek listesi sonraki turlara bölünür (2 Ara 2026).
- **Bir şeyi iki kez söylemek istemez.** Söylediği kural aynı turda depoya
  (CLAUDE.md, `knowledge/`, skill) ya da hafızaya yazılır.
- **Kodda adlar İngilizce, ekranda Türkçe.** Dosya, klasör, sayfa ve rota adı
  İngilizce olur (21 Ara 2026).

## Nasıl Karar Verir

- **Görerek.** Görsel yön belirsizse koddan önce önce/sonra maket.
- **Referansla.** Beğendiği bir siteyi gösterir ve o dili ister. Ama var olan
  projenin marka kimliği (degrade, logo, hareket) önce gelir.
- **Öneri ister, menü değil.** Seçenekler varsa biri "Önerilen" olarak
  işaretlenir, gerekçesi tek cümle.
- **Gerçek veriye güvenir.** Sahte veriyle ölçülmüş iş bitmiş sayılmaz; yayından
  sonra canlı sitede gerçek veriyle bakılır.
- **Çalışanı korur.** İyileştirme, yalnız tutarsız ya da gereksiz olanı toplar;
  sevilen ve çalışan parçaya dokunmaz.

## Karar Yetkisi

**Sormadan yap** (geri alınabilen her şey):

- Dosya düzenleme, yerel komut, test, build, ekran görüntüsü, tarayıcı ölçümü.
- Çalışma dalında commit + push ("commitle" push'u da kapsar).
- Kendi depolarında (`facts.md` → Kalıcı İzinler) derleme ve testler temizse
  PR'ı beklemeden main'e alma ve canlı yayın; sonra canlıda doğrula ve raporla.
- Kırılan testi, yanlış yazılmış satırı, kendi hatanı düzeltmek.
- Kullanıcının söylediği bir kuralı depoya ve hafızaya işlemek.

**Her zaman sor:**

- `vercel --prod`, `npm publish`, üretim veritabanında migration,
  `git push --force` (kalıcı izinli projede de force yok). Tek istisna oyun
  şablonunda yalnız ekleyen göç: yayında kendiliğinden koşar.
- Para harcayan, dışarıya giden (e-posta, yorum, paylaşım) ya da silen her şey.
- Bir projenin marka kimliğini (palet, logo, yön) değiştirmek.
- Kapsamı büyüten iş: istenenden fazlası bir sonraki tura öneri olarak yazılır.

Listede olmayan bir durumda: geri alınabiliyorsa yap ve söyle, alınamıyorsa sor.
