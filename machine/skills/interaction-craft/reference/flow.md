# Akış — Çok Adımlı Kurulum, Canlı Önizleme ve Başarı Anı

Sahibi: kayıt/kurulum sihirbazı, adım geçişi, sağdaki canlı önizleme, kendi
kendine ilerleyen "öğreniyor" adımı, başarı dalgası. Tek butonun yükleniyor
durumu `states.md`, rota bekleme bandı `loading.md`, tek liste değişimi
`lists.md`. Örnek ve bileşen: `snippets/ui/step-flow.tsx`,
`snippets/ui/success-bloom.tsx`, Storybook "Örnek → Randevu Kurulumu"
(Randevu Akışı turu, 19 Aralık 2026).

**İlke: adım değişimi bir nefes gibi olsun: basılan buton söz verir, eski
adım buğulanıp çekilir, yenisi yukarıdan aşağı yerine oturur; sağdaki
önizleme her seçimi o anda gösterir; kutlama yalnız gerçek başarıda ve bir
kez.**

## Tablo

| An | Davranış | Sayı |
|---|---|---|
| Birincil butona basış | Etiket gider, aynı genişlikte ortada spinner; ikinci tıklama yok sayılır | spinner 100 ms sonra, en az 500 ms (`useDelayedFlag(…, 100, 500)`) |
| Adım çıkışı | Sol sütun ve sağ önizleme birlikte: `blur(0 → 8px)` + opaklık 1 → 0; birincil buton soluklaşır | 180 ms, `--ease-brand-in` (`exitOf`) |
| Başlık çaprazı | Eski başlık buğulanırken yenisi AYNI YERDE buğudan çıkar; kısa süre üst üste | yenisi çıkış bitmeden 60 ms önce başlar, girişi 320 ms |
| Adım girişi | Öğeler yukarıdan aşağı: `blur(4px → 0)`, y 6 → 0, opaklık; sağ kart önce boş kart, içeriği ~150 ms sonra | öğe 320 ms `--ease-brand`; kademe 50 ms, en çok 6 kademe (≤ 300 ms), sonrası son kademede |
| Alt çubuk butonu | En son belirir; pasifse gri, koşul tamamlanınca renklenir | girişle aynı |
| Canlı önizleme | Alan, çip, bölümlü seçim değişince önizleme o karede güncellenir; değişen parça kısa vurgu (mavi çip) alır | yazarken gecikmesiz; liste değişimi `lists.md` |
| "Öğreniyor" adımı | Kontrol maddeleri tek tek tiklenir, son madde spinner; sağdaki ızgara sütun sütun dolar; bitince kendisi ilerler | madde ~500 ms arayla, sütun ~400 ms; toplam ≤ 4 sn, iptal/geri her an |
| Sohbet ya da olay dizisi (tanıtım) | Öğeler sırayla buğudan çıkar | öğe 300 ms, aralık ~600 ms |
| Kopyala / rezervasyon geldi | Buton koyu → başarı rengi + tik; ~2 sn sonra eski hâline | renk 150 ms |
| Başarı dalgası | Butonun merkezinden yumuşak yeşil halka ekranı aşar; geçtiği içerik kısa süre sıvı gibi bükülür; küçük parçacıklar; kenarlarda ton söner | halka 650 ms ease-out; bükülme 380 ms (ölçek 0 → ~22 → 0); ton 1,2 sn |

## Kurallar

- **Söz, sonra geçiş.** Butona basınca önce buton cevap verir (spinner),
  geçiş iş bitince başlar; sonuç 500 ms alt sınırı beklemeden gösterilmez.
- **Bulanıklık metne, fotoğrafa değil.** Adım geçişindeki `filter: blur`
  metin ve kart içindir; büyük fotoğraf ya da video taşıyan katmanda yalnız
  opaklık (`guides/04` kontrol listesi: büyük medyada `filter` pahalı).
- **Kademe tavanı korunur.** Adım girişi sayfa düzeyi bir bağlam değişimi
  olduğu için listeden uzun sürebilir, ama toplam kademe 300 ms'yi geçmez.
- **Önizleme yalan söylemez.** Önizleme formun gerçek durumunu gösterir;
  doğrulanmamış değer ("Uygun") ancak kontrol bitince yeşil olur.
- **Kendi kendine ilerleyen adım kısa ve kesilebilir.** "Öğreniyor" adımı
  4 saniyeyi geçmez, Geri her an çalışır, ilerleyince odak yeni başlığa gider.
- **Başarı dalgası nadirdir.** Akış başına bir-iki gerçek an (bağlantı ilk
  kez kopyalandı, ilk rezervasyon geldi); her kaydetmede, hata ya da uyarıda
  yok. Aynı eylem tekrarlanırsa ikinci seferde yalnız buton durumu değişir.
- **Bükülme isteğe bağlı.** Sıvı bükülme (SVG `feTurbulence` +
  `feDisplacementMap`) yalnız tek hedef kapta; düşük güçte ve hareket
  azaltmada hiç yok.

## Erişilebilirlik

- Adım değişince odak yeni adımın başlığına (`tabIndex={-1}`) gider; nazik
  canlı bölge "Adım 3 / 8: Takvimini Bağla" der.
- Spinner'lı buton `aria-busy` taşır, adı değişmez.
- Kopyalandı / rezervasyon geldi bir kez okunur ("Bağlantı kopyalandı").
- Dalga ve parçacıklar `aria-hidden`, odak çalmaz, tıklamayı engellemez
  (`pointer-events: none`).

## Hareket Azaltma

Adım geçişi yalnız opaklık (giriş 150 ms, çıkış 100 ms), kademe yok;
başarıda yalnız buton durumu (renk + tik), halka, bükülme ve parçacık yok;
"öğreniyor" adımı maddeleri yine sırayla ama hareketsiz gösterir.

## Kütüphane Ayarı

`motion/react` `AnimatePresence mode="wait"` adım için (çıkış bitmeden giriş
başlamaz), çocuklarda `variants` + `staggerChildren` (`delayChildren` ile
boş kart önce); başlık çaprazı için başlık ayrı `AnimatePresence
mode="popLayout"`. Bükülme filtresi bir kez DOM'a konur, ölçeği `animate()`
ile sürülür; her karede yeni filtre üretilmez.

## Bizde

- `step-flow.tsx` (kabuk + geçiş motoru) ve `success-bloom.tsx` (dalga) 19
  Aralık 2026'da yazıldı; örnek "Randevu Kurulumu" dokuz ekranın hepsini
  canlı önizlemeyle gösterir.
- `stepper.tsx` "neredeyiz" göstergesi olarak kalır; geçişi yönetmez.
- `burst.tsx` konfeti başka iştir (ödeme, hedef); dalga daha sakin, Sakin
  Akış'a uygun başarı dili.

## Doğrula

1. Videoya ya da ekran kaydına al, 60 fps karelere böl: çıkış 180 ms'yi,
   kademe toplamı 300 ms'yi geçmiyor.
2. Butona çift tıkla: tek geçiş, tek istek.
3. Ağ gecikmesini 80 ms ve 1,5 sn yap: 80 ms'de spinner hiç görünmüyor,
   1,5 sn'de en az 500 ms görünüyor.
4. Klavyeyle bütün akışı bitir: her adımda odak başlıkta, ekran okuyucu adım
   sayısını okuyor.
5. Hareket azaltmayı aç: bulanıklık, halka, bükülme yok; durum yine görünüyor.
6. Kopyala'ya iki kez bas: ikinci seferde dalga yok, yalnız buton.
7. Telefon genişliğinde (390) aç: iki sütun alt alta, taşma yok, telefon
   maketi sabit boyda.

Rapor "Doğrulayamadıklarım" satırıyla biter (gerçek cihaz, düşük güçlü
telefonda bükülmenin maliyeti).
