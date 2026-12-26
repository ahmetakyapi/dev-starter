---
name: interaction-craft
description: Arayüzün ekran görüntüsünde değil kullanımda görünen kusurlarını bulur ve düzeltir — açılan katmanın kökü, basış ve odak, yükleniyor/başarı/hata durumu, alt menü ve tooltip niyeti, sürükleme ve fırlatma, liste ve ızgara değişimi, değişen sayı ve akan yapay zekâ metni, iskelet ve bekleme, bildirim yığını, veri tablosu, adımlar arası geçiş ve başarı anı, kaybolan odak ve klavye kısayolu, sayfa geçişi, boyutlanan panel, grafik geçişi, tarih, sayı ve hata cümlesi biçimi, telefonda klavye ve çentik. Her an için tek süre tablosu, kütüphane ayarı önce, kendi snippet'imiz sonra, sonunda ölçülen doğrulama. "Zıplıyor", "titriyor", "yanıp sönüyor", "spinner bir an görünüp kayboluyor", "alt menü kapanıyor", "hover telefonda takılı kalıyor", "fırlatınca kapanmıyor", "liste atlıyor", "sayı titriyor", "yazı geri kayıyor", "bildirim okuyamadan gidiyor", "tablo kolonları kayıyor", "buton genişliği değişiyor", "ucuz hissettiriyor", "premium hissettirmiyor", "etkileşimi cilala", "adımlar arası geçiş sert", "kopyalayınca bir şey olsun", "Tab başa dönüyor", "kısayol ekle", "sayfa geçişi sert", "menü kapanınca zıplıyor", "grafik baştan çiziliyor", "tarih bir gün kayıyor", "sayılar ham duruyor", "telefonda buton klavyenin altında" dendiğinde ve yeni bir etkileşimli bileşen, form, menü, liste, tablo ya da bildirim yazılırken kullan.
---

# Davranış Zanaatı — Ekran Görüntüsünde Görünmeyen Kalite

Bir ürün ekran görüntüsünde kusursuz durup kullanımda ucuz hissettirebilir:
menü ortasından büyür, alt menü imleç ona giderken kapanır, kaydet düğmesi
"Kaydediliyor" yazınca genişler ve yanındakileri iter, spinner 80 ms görünüp
kaybolur, liste filtrelenince satırlar ışınlanır, fiyat değişince bütün rakamlar
titrer, akan yanıtta yarım kelime alt satıra atlar, bildirim okunmadan gider.
Hiçbiri tek başına hata değildir; toplamı "ucuz" diye okunur.

**İlke: yalnız değişeni hareket ettir, hareketten önce yerini ayır, hareketi
geldiği yere bağla, kararı mesafe değil niyet versin, sonucu yardımcı teknolojiye
bir kez söyle.**

Bu skill görsel kimliği değil davranışı yönetir. Renk, tipografi ve yön
`design-directions.md` ve `/review-ui`nin, ekranda neyin olacağı ve kullanıcının
nereye yönlendirileceği `designer-eye`nün işidir; hareketin
duygusu ve koreografisi `motion-design`, film ve kayıt `motion-film`.

## 0. Değiştirilemez Çerçeve

- **Projenin kayıtlı kararı kazanır.** `docs/DESIGN.md`, `guides/04-motion.md`
  ve seçili yönün tablosu (ör. `sakin-akis` § 16) bu skill'deki sayıyla
  çelişirse proje kalır; fark raporda "karar Ahmet'in" diye durur.
- **Kütüphane ayarı önce, kendi kodumuz sonra.** Base UI, `motion/react`,
  TanStack aynı davranışı ayarla veriyorsa ayar değişir; elle yazılmış ikinci
  bir mekanizma eklenmez.
- **Yalnız şikayet edilen kusur düzelir.** Yanında gördüğün başka eksik koda
  girmez, raporda tek satırla önerilir. Kötü: okunmadan giden bildirimin
  süresini uzatırken yanına "Geri Al" da eklemek. İyi: süreyi uzatmak, geri
  almayı önermek.
- **Hareket azaltma hareketi kaldırır, kararı ve durumu değil.** Sheet yine
  fırlatmayla kapanır, buton yine "bitti" der, liste yine sıralanır; yalnız
  yol kısalır ya da opaklığa iner. CSS `prefers-reduced-motion` sorgusu
  `el.animate()`, `setInterval` ve motion değerlerini durdurmaz; JS tarafında
  `useReducedMotion()` ayrıca okunur.
- **Yalnız `transform`, `opacity`, `clip-path`, `filter` (küçük öğede).**
  `width`, `height`, `top`, `left`, `margin` animasyonu yok; yükseklik bir kez
  ve kapsayıcıda (`grid-template-rows: 0fr → 1fr` ya da `interpolate-size`).
- **Metne, satıra ve katmana yay aşımı yok.** Aşan rakam başka rakam gibi
  okunur, aşan satır karışmış gibi durur. Aşım yalnız beğeni gibi tek seferlik
  vurguda.

## 1. Yönlendirme — Durum → Dosya

Önce kullanıcının anlattığı belirtiyi ya da yazılan bileşeni aşağıda bul,
yalnız o satırın dosyasını aç. Bir dosya bir işin sahibidir; sınır dışını
kardeşine bırakır.

| Belirti ya da bileşen | Dosya |
|---|---|
| Popover, menü, tooltip ortadan büyüyor; diyalog sönükçe beliriyor; kart ayrıntıya açılıyor | `reference/surfaces.md` |
| Basış, odak halkası, devre dışı, yükleniyor/başarı/hata, kopyala, iki adımlı silme, alan hatası | `reference/states.md` |
| Alt menü kapanıyor, mega menü, tooltip grubu, hover kart, niyetle önden yükleme | `reference/intent.md` |
| Sheet, kaydırıp kapatma, satır eylemleri, çekip yenile, fırlatılan yüzen video | `reference/dragging.md` |
| Ekle/sil/sırala/filtrele, sürükleyip sıralama, akışa üstten yeni öğe ("3 yeni") | `reference/lists.md` |
| Değişen sayı, dönen kahraman kelimesi, akan yapay zekâ metni, kimlik çözülmesi | `reference/text.md` |
| İskelet, spinner, iyimser güncelleme, ilerleme çubuğu, rota geçişi, görsel yükleme, CLS | `reference/loading.md` |
| Toast, bildirim yığını, geri al, promise toast, tekrar eden mesaj | `reference/notifications.md` |
| Veri tablosu: yapışkan başlık, sıralama, kolon genişliği, seçim, satır tıklama, yeniden yükleme | `reference/tables.md` |
| Kurulum sihirbazı, adım geçişi, sağda canlı önizleme, kendi ilerleyen "öğreniyor" adımı, kopyalandı/başarı dalgası | `reference/flow.md` |
| Odak kayboluyor, Tab başa dönüyor, kısayol, silince yerini kaybetme, "İçeriğe Geç" | `reference/focus.md` |
| Sayfalar arası geçiş, Geri'nin yönü, üst çubuk sayfayla kayıyor, geçişte donma | `reference/page-transitions.md` |
| Gizlenen menü, sürüklenen ayraç, iki-üç bölme, genişliği hatırlama | `reference/panel.md` |
| Grafikte aralık değişimi, eksen atlaması, titreyen ipucu, canlı veri | `reference/charts.md` |
| Tarih alanı, takvim, aralık, "3 dk önce", saat dilimi, bir gün kayma | `reference/dates.md` |
| Sayı, para, yüzde, dosya adı kesme; düğme, onay, hata ve boş durum cümlesi | `reference/formatting.md` |
| Kırılma noktası, kap sorgusu, `100vh`, telefon klavyesi, çentik, dokunmada hover | `reference/responsive.md` |

## 2. Ortak Sayılar

Her dosyanın kendi tablosu var; aşağıdakiler hepsinde aynıdır, tekrar
yazılmaz.

| Konu | Değer | Neden |
|---|---|---|
| Çıkış süresi | girişin %55-70'i | Kapanan şey beklenmez. Proje kuralı `exitOf` (%55, ease-in) |
| Taşıma eğrisi | `--ease-move` ease-in-out | A'dan B'ye yer değiştiren öğe (satır, rakam, harf) ortada hızlanır, iki uçta yumuşar; ease-out küçük mesafede ilk karede sıçrar |
| Varış eğrisi | `--ease-brand` | Gelen ve beliren şey |
| Mesafeye göre süre | `clamp(240, 160 + 7·√d, 520)` ms | Uzağa giden yüzey daha uzun sürer ama asla yavaş okunmaz (`durationFor`) |
| Yarıda kesme | o anki konumdan geri dön, süre = kat edilen kesir × süre, en az %20 | Hızlı aç-kapa kuyruğa girmez, zıplamaz |
| Spinner gecikmesi / alt sınırı | 300 ms sonra çık, çıktıysa en az 500 ms kal | 0,1 sn altı sonuç kendini gösterir; çıkan gösterge bir an görünüp kaybolmaz |
| Buton içi spinner | 100 ms sonra, en az 500 ms | Buton zaten basılı görünüyor; bekleme daha kısa hissedilir |
| Basış ölçeği | yuvarlak ikon .92, normal .97, geniş (> 240 px) ve kart .98 | 40 px'te .97 bir piksel eder, görünmez |
| Basış zamanı | inişte 100 ms, dönüşte ~220 ms yay | Basış anında, bırakış yumuşak |
| Katman başlangıç ölçeği | popover/menü .96, tooltip .98, asla .9 altı ya da 0 | `scale(0)` "yoktan var oldu" der |
| Dokunma hedefi | fare 24×24, parmak 44×44 (dolgu ya da `::before`, margin değil) | WCAG 2.5.8 + kendi kuralımız |
| Kademe | toplam en çok 240 ms; yer değiştirmede kademe yok | Uzun kademe bekletir; kademeli sıralama karıştırma gibi görünür |
| Hareket azaltma yedeği | 150 ms giriş, 100 ms çıkış, yalnız opaklık | Durum değişimi yine görünür |
| Adım geçişi | çıkış 180 ms `blur(8px)` + opaklık; giriş öğe 320 ms, kademe 50 ms, en çok 6 kademe | Sayfa düzeyi bağlam değişimi; liste tavanını aşar ama 300 ms'yi geçmez (`flow.md`) |

Kapsayıcı gösterim boyunda (≥ 120 px rakam, kahraman kelimesi) süreler üçte
bir uzar; gecikmeler, alt sınırlar ve tavanlar değişmez.

## 3. İş Akışı

### 3.1 Tara

```bash
node ~/dev-starter/machine/skills/interaction-craft/scripts/behavior-scan.mjs <kaynak-dizin>
# yalnız bir aile:   --only yuzey,durum
# CI'da:             --check   (✗ bulgusu varsa exit 1; ? bulgusu düşürmez)
# makine okuması:    --json
```

`✗` neredeyse kesin hatadır; `?` bağlama bakmak ister. Betik Base UI, Radix,
vaul, dnd-kit gibi işi zaten çözen kütüphaneyi tanır ve onları raporlamaz.
Bulgu yoksa da bitmiş sayılmaz: betik kalıp arar, davranışı ölçmez (§ 3.4).

### 3.2 Davranış Föyü

Kod yazmadan önce her etkileşimli parça için birkaç satır yaz: hangi anlar
var (dinlenme, hover, basış, odak, devre dışı, yükleniyor, başarı, hata,
seçili; ya da açılış, kapanış, yarıda kesme), her anın süresi ve eğrisi hangi
tablodan, klavye yolu ne, hareket azaltmada ne kalıyor. Boş bırakılan satır
kullanıcının fark edeceği varsayılandır. Tablo bileşeni için föy
`reference/tables.md` § 1'de hazır.

### 3.3 Uygula

1. Kütüphanenin ayarı (her dosyanın "Kütüphane Ayarı" bölümü).
2. Ekosistemde karşılığı varsa snippet (`snippets/ui/…`); dosyadaki "Bizde"
   satırı snippet'in hangi kuralı henüz karşılamadığını da söyler.
3. İkisi de yoksa küçük, test edilebilir yardımcı: matematik (`durationFor`,
   `project`, `rubber`) saf fonksiyon olarak `lib/` altında, saat
   enjekte edilebilir.

### 3.4 Doğrula

Her dosyanın "Doğrula" bölümü ölçülen adımlar verir. Hepsinde ortak olanlar:

- **Karelere böl:** animasyonu `0 / 25 / 50 / 75 / 100 %` anlarında dondur
  (`Animation.currentTime`, motion'da `animate(...).time`), kökün kenarı
  kaymıyor, metin gerilmiyor, son kare ile durgun kare aynı.
- **Yarıda kes:** aç-kapa'yı 50 ms arayla on kez yap; zıplama, kuyruk, takılı
  kalan durum yok.
- **Gecikme taklidi:** 50 ms, 400 ms, 3 sn ağ gecikmesiyle akışı tekrarla;
  50'de gösterge yok, 400'de yer tutucu sakin, 3 sn'de ne olduğu yazıyor.
- **Çift bas:** her birincil butona fareyle ve dokunarak iki kez hızlı bas; tek iş
  olur, sıradaki kayda ya da "Geri Al"a düşmez (`reference/states.md`).
- **Odağı izle:** işi yalnız klavyeyle bitir; beklerken, kayıttan ve Esc'ten sonra
  `document.activeElement` hiç `<body>` değildir (`reference/focus.md`).
- **Genişlik:** durumlar arasında `getBoundingClientRect().width` aynı.
- **Dokunmatik:** 390 px ve dokunma öykünmesinde hover takılmıyor, tooltip
  açılmıyor ya da bilinçli dokun-aç yolu çalışıyor.
- **Hareket azaltma** açık ve kapalı ayrı ayrı.
- Bitti raporu **"Doğrulayamadıklarım"** satırıyla biter: gerçek cihaz, ekran
  okuyucu, yavaş CPU gibi bakılamayan her şey adıyla yazılır. Görmediğini
  geçti sayma, çünkü rapor Ahmet'in "bitti" kararına girdi oluyor.

## 4. Kaçınılacak Hatalar

Her düzeltme tarihli tek satırla girer.

- 2026-12-26: kör karşılaştırmada bu skill'le yapılan iki ekran çift tıklamada yanlış iş
  yaptı, biri beklerken odağı kaybetti; ikisi § 3.4'te artık ayrı ölçülür.
- 2026-12-19: kod ile rehber çelişiyordu (rehber çıkışı %55 ease-in diyor,
  snippet'ler %75 ease-out kullanıyordu); önce projenin kayıtlı kuralına bak,
  sonra snippet'i ona çek, rehberi snippet'e göre yeniden yazma.
- 2026-12-19: Türkçe Title Case'te son kelime küçük kalabilir ("Hazır mı",
  "Sen de"); İngilizce "son kelime büyük" kuralı Türkçeye taşınmaz.
- 2026-12-19: hata toast'ı kendiliğinden kapanmaz (WCAG 2.2.1, kendi
  kuralımız); dış kaynaklardaki "hata ×1,5 süre" önerisi uygulanmaz.
