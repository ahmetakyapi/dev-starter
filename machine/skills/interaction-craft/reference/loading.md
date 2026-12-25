# Bekleme — Sunucu Hızlanmadan Ürün Hızlı Hissettirir

Sahibi: iskelet, bölge spinner'ı, iyimser güncelleme, ilerleme çubuğu, rota
geçişi, görsel yükleme, yer ayırma (CLS), akış SSR sınırları. Butonun kendi
yükleniyor durumu `states.md`.

## Bant Tablosu

| Bekleme | Gösterilen |
|---|---|
| < 100 ms | Yalnız sonuç, gösterge yok; iyimser güncelleme burada yaşar |
| 100 ms - 1 sn | İçerik kalır, hemen "beklemede" işaretlenir (`aria-busy`, tekrar tıklama yok sayılır); bölge spinner'ı 300 ms'den önce yok; rota 300 ms sonra soluklaşır |
| 1 - 10 sn | İlk yükleme: birebir son düzende iskelet. Yenileme: yerinde spinner 300 ms sonra, en az 500 ms. Bilinen iş: ilerleme çizgisi |
| > 10 sn | Belirli ilerleme + ne olduğu ("12 Dosyadan 3'ü") + kalan süre kelimeyle + iptal + gezinmede sürer |

## Tablo

| Parça | Davranış | Sayı |
|---|---|---|
| İskelet parıltısı | Bütün çubuklar **tek** ekran genişliğinde parıltının birer penceresi (`background-attachment: fixed; background-size: 200vw`); bant ~%30 açık; içerik gelince durur | tur 1,6 sn `(.4,0,.6,1)` |
| İskelet → içerik | Her satır: opaklık + `blur(4px)` → 0 + 3 px yükselme; kendi çubuğu bulanıp solar; medya bir adım önde | satır 420 ms `(.2,0,0,1)`, çubuk 280 ms, satır başına 40 ms, toplam en çok 240 ms |
| İskelet geometrisi | Metin satırı başına bir çubuk, kutusu `height: 1lh`, görünen çubuk ~.6em ortada; iki satır kırpılan metin = 2 çubuk, ikincisi ~%60; ilk sayfanın satır sayısı | önbellekteki verinin üstüne iskelet yok; yalnız ~300 ms'yi geçen ilk yüklemede |
| Spinner | 300 ms gecikme, 500 ms alt sınır; opaklık + .9 → 1 girişi | giriş 200 ms; tur 1,8 sn doğrusal; yay boyu %6 → %44 → %6, 1,4 sn |
| İyimser pop | 1 → .9 → 1.12 → 1 | 350 ms |
| Geri alma (sunucu hayır dedi) | .88'e iniş ve dönüş; sallanma yok, kırmızı yok; dolgu solar; sayı geri döner; tek nazik cümle | 420 ms `(.4,0,.2,1)` |
| Rota | Eski sayfa kalır; 300 ms sonra .6'ya soluklaşır; yeni sayfa görselleri ve yazı tipleri hazır olunca (en çok 1 sn) gelir | soluklaşma 200 ms, giriş 160 ms |
| Görsel | Kutu genişlik/yükseklik ya da `aspect-ratio` ile ayrılmış; ≤ 32 px küçük önizleme genişliğin %3,5'i kadar bulanık, doygunluk ×1,25; önbellekteki görsel hiç solmaz | açılış 700 ms (aşağıda "Karar") |
| İlerleme | Kritik sönümlü yay (ω = 14/sn); hedefi geçmez, **asla geri gitmez**; 800 ms boşta kalırsa %90'a doğru her 100 ms'de kalan yolun %3'ü; bitince %100, 200 ms tutulur, 320 ms'de kapanır, yeri ayrılı kalır | çok evreli işte sabit aralıklar (yükleme 0-70, işleme 70-95, bitiş 95-100); gerçek değilse yüzde metni yok |

## Kurallar

- **Sonuç alt sınırı bekler.** Spinner çıktıysa sonuç 500 ms dolmadan
  gösterilmez; yoksa gösterge bir an görünüp kaybolur.
- **Bir bekleme, bir iskelet.** İskelet yerini başka bir iskelete bırakmaz
  (sayfa iskeleti → kart iskeleti → içerik); iç içe bekleyen parçalar tek
  sınırda toplanır. "Kayıt yok" yalnız cevap boş gelince yazılır, veri
  beklenirken bir an bile görünmez.
- **Aynı varlık için son istek kazanır.** Eski istek yeni başarıdan sonra
  hata verirse geri alma yapılmaz.
- **İyimser güncelleme yok:** ödeme, geri alınamaz silme (yap ve geri al
  ver), sunucunun hesapladığı değer (fiyat, randevu saati).
- Aynı hata metni ikinci kez okunsun diye canlı bölge önce boşaltılır,
  sonraki karede yazılır.
- **Yer ayır:** `font-display: swap` + metrik düzeltmeleri (`size-adjust`,
  `ascent-override`); `content-visibility: auto` her zaman
  `contain-intrinsic-size: auto <tahmin>` ile; `scrollbar-gutter: stable`;
  geç gelen bant sabit konumda ya da toast; "Kaydedildi" ve hata satırı
  ayrılmış ya da üstte. LCP görseli tembel değil, `fetchpriority="high"`.
- **Akış SSR:** önce iskelet kabuk; her anlamlı bölüme bir `Suspense`, her
  karta değil; ilk parçada çözülen kısma yedek yazılmaz. `loading.tsx` boş ya
  da spinner döndürmez, iskelet döndürür.

## Hareket Azaltma

Parıltı durur; satır geçişi yalnız opaklık; spinner dönmez, opaklığı 1,6
sn'de nefes alır (donmuş yay "takıldı" diye okunur).

## Kütüphane Ayarı

React 19 `useTransition` / Next `useLinkStatus` → `aria-busy` + gecikmeli
çizgi; TanStack Query `placeholderData: keepPreviousData`; Next `<Image
placeholder="blur">`.

## Bizde

- Gecikme + alt sınır yardımcısı: `snippets/ui/use-delayed-flag.tsx`
  (kaynak `assets/use-delayed-flag.ts`; 19 Ara 2026). Kullananlar:
  `route-progress`, `search-field` (300 / 500), `auth-card`,
  `feedback-widget`, `approval-card` (buton içi 100 / 500).
  `stateful-button` bilerek dokunulmadı (etiket kararı: `states.md` → Karar).
- `skeleton`: ekran boyunca TEK parıltı (sabit ek + kökte `@property`
  ile tek saat; 19 Ara 2026). Eksik: çubuk boyları sabit rem, `1lh` değil;
  içeriğe geçiş tek karede. `snippets/skeleton.tsx` hâlâ `animate-pulse`.
- `spinner`: giriş yok; 0,75 sn tur (bizim "1 sn üstü ağır" notumuzla
  çelişen bir zevk farkı, hata değil); hareket azaltmada donmuş yay.
- `route-progress`: çubuk 300 ms sonra çıkar, en az 500 ms kalır, 200 ms
  bitişle (sona dolar, söner) kalkar; hızlı gezinmede hiç yanmaz (19 Ara
  2026). Eksik: sonsuz kayan döngü yerine sürünen belirli dolgu; eski
  sayfanın sönmesi ve `aria-busy`.
- `progress`: geri gidebiliyor; yay yok; bitince kapanmıyor.
- `like-button`: geri alma görsel olarak sessiz.
- `infinite-scroll` örneği: anında spinner, ayrılmış yükseklik yok.

## Karar (Ahmet'in)

`guides/04` kontrol listesi fotoğrafta `filter` animasyonunu yasaklıyor; dış
kaynak 700 ms'lik bulanıklıktan netleşmeyi öneriyor. Bizim kural kalır
(büyük fotoğrafta `filter` pahalı); yalnız küçük kartta istisna önerilir.

## Doğrula

1. 50 ms / 400 ms / 3 sn gecikme: 50'de gösterge yok, 400'de spinner yok ya da
   en az 500 ms, 3 sn'de iskelet ya da ne olduğu yazıyor.
2. İskelet ile içeriğin `getBoundingClientRect().height` değeri masaüstü ve
   390 px'te eşit; iki ekran görüntüsünü %50 bindir.
3. CLS ≤ 0,1 (hedef 0), mobilde yavaşlatılmış LCP ≤ 2,5 sn
   (`npm run scan:responsive` ya da Playwright `PerformanceObserver`).
4. İyimser beğeniyi sunucu hatasıyla dene: sakin geri dönüş, tek cümle.
