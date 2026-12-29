# Changelog

Tum onemli degisiklikler bu dosyada belgelenir.
Format: [Keep a Changelog](https://keepachangelog.com/) + [Semantic Versioning](https://semver.org/)

---

## [Yayınlanmamış] — orkestrasyon: uçtan uca otonom geliştirme

### Vitrin turu: gerçek dağ, gerçek lamba, cihaz çerçeveleri — 2026-12-29

- `hero-vista`: dağ artık çizim değil, gerçek arazi verisinden üretilmiş ve dört saatin ışığıyla ayrı ayrı aydınlatılmış bir görsel. Görseller `templates/landing/public/vista` altında (saat başına en çok 104 KB, telefonda 51 KB); shadcn ile kuran projede katalogdan okunur, kendi kopyan için dosyanın başındaki not yeter.
- Tanıtım sayfası: örnekler tarayıcı penceresi ve telefon gövdesi içinde durur. Geçiş çubuğunda her örneğin küçük resmi var; alttaki örnek duvarı elle kaydırılan iki sıralı bir şerit. Telefonda sahne yerine kaydırılan telefon maketleri gelir.
- Bileşenlerin Mobil görünümü: ekranın üçte ikisini doldurmayan örnek boş telefonda durmaz, içeriği kadar yüksek bir parça olarak çizilir. Pencere açılınca telefon geri gelir.
- Portal: sayı şeridi yeniden kuruldu. İlk ölçü iki satır boyunca uzayıp altını boş bırakmaz; bütün hücreler eşit, destek ölçüleri altta kısa satırlar. Arıza sayfasında abone sayısı iki kez yazmaz.
- Tek Ürün Satış Sayfası ve Ödeme: lamba üç renkte gerçekçi görsellerle; kısma sürgüsü odanın gerçek ışığını açıp kapatır. Satın alma sütununda pil, ışık ve dayanım bilgisi, kargo, iade ve garanti var.
- Örnek markalar yenilendi: Lumen Ev, Masa Otuz Dört, Paketim, Akışta, Sırça Stüdyo.
- Parıltı ikonu yalnız yapay zeka işlerinde kaldı; "Hemen Başla", "Dene" ve benzerleri kendi ikonunu taşır.

### Akıcılık turu: tek yükleme ekranı, dinlenen sayfalar — 2026-12-29

- Yükleme ekranı baştan yazıldı: açılacak sayfanın biçiminde bir taslak (belge, galeri, kapak, uygulama), üstünden geçen ışık ve ilerleyen çizgi. Yalnız `transform` ve `opacity` oynar, işlemci doluyken de akar. Kabuk, çerçeve ve belge aynı ekranı paylaşır; arada boş sayfa ya da dönen çember görünmez.
- Taslak artık stil dosyası ve yazı tipi inmeden çizilir.
- "Her Şey Bir Arada": bölümler yaklaşınca bağlanır, uzaklaşınca dinlenir. Kimse dokunmazken saniyede 1018 ms olan ana iş parçacığı yükü 4 ms; kaydırırken görülen en uzun donma 5,8 saniyeden 0,7 saniyenin altına indi (4 kat yavaşlatılmış işlemcide).
- Belge sayfaları: örnekler teker teker bağlanır, ekrandan uzaktakiler çizilmez ve animasyonu durur. Hero belgesi aynı koşulda 16 yerine 61 kare.

### 14. kör tur: ayrıntıdan dönüş, durum örnekleri, sekme tuşu — 2026-12-27

- Portal: listeden açılan kayıt sayfanın başından başlar, geri dönünce liste bırakıldığı yerde durur. Okuma ayrıntısında "Endeks Farkı" geri sayan sayaçta eksi yazılır.
- Hata, boş ve bitti durumunu gösteren dokuz örnek artık o durumda kalır; açılınca kendiliğinden "Tekrar Dene"ye ya da "Filtreleri Temizle"ye basmıyorlar.
- `multi-select`: çok seçim yapılınca açılır ok tek başına alt satıra düşmez. `metric-tabs`: sıfıra yuvarlanan değişim artı ya da eksi işareti taşımaz. `chat-thread`: konuşmanın altında boş kaydırma alanı kalmaz.
- Gelen Kutusu: yanıt taslağı talep başına saklanır, başka talebe geçince silinmez.
- Tablette açık menüde sekme tuşu menünün içinde kalır, Escape kapatır. "Menüyü Gizle"den sonra odak geri açan butona gider. Kenar çubuğunun üzerine gelme rengi seçili paleti izler.
- Arama sayfaları da adıyla bulur: "kurulum", "yazı tipi", "renkler". Kurulum komutu telefonda satır sonunda kesilmez.
- Çizgili Özellikler: iş bitince fiyat o müşteride kalır, sıradaki kendi teklifini açar. Odak Yığını'nın takvimi gerçekten ilk boş saati gösterir. Gece Stüdyosu'nun teklifi geçmişte kalacak bir tarih yazmaz.
- `ember` ("Bakır") koyu temada artık sarı değil bakır: `#d98a5f` (eskisi `#fbbf24`). Bu paleti koyu temada kullanan projede ana renk değişir; açık tema aynı. npm'deki `@ahmetakyapi/theme` 3.4.0 henüz eski tonu taşır.
- `@ahmetakyapi/ui` 3.7.1: `multi-select`, `metric-tabs`, `chat-thread`, `week-calendar`, `file-dropzone` ve `liquid-glass` düzeltmeleri. Yeni bileşen ya da değişen prop yok.
- Mülk Yönetimi telefonda seçilen kaydı görünür yere getirir; Tahmin aynı adla ikinci senaryo kabul etmez; Takvim'de bütün türler kapanınca "Hepsini Göster" çıkar.

### 13. kör tur: yatay telefon, sayfa içi bağlantı, takvim — 2026-12-26

- Telefon yatay tutulunca örnek sahnesi kullanılabilir boyda kalır ve kayar; eskiden önizleme 14 piksele iniyordu.
- Sayfa içi bağlantılar (`#kurulum`) katalogdan çıkarmaz, o bölüme iner. Başlangıç'taki Bileşenler, Grafikler, Bloklar ve Ekranlar kartları artık bağlantı.
- Örneğin kendi tema butonuna basınca katalog da döner; araç çubuğu "Açık" derken örnek koyu kalmıyor. Klavyeyle "Önizlemeyi Atla" var.
- `data-table`: yapışkan ilk sütun ancak tablo kayınca zemin alır, durağanken farklı renkte bir blok gibi durmaz. Kopyalanan ilk örnek artık gerçekten sıralar.
- `week-calendar`: üstüne binilen etkinliğin saati yarım kesilmez, üzerine gelince öne çıkar; 15 dakikalık etkinliğin adı okunur. `file-dropzone` küçük dosyayı "0 MB" değil KB yazar.
- Kurulum adımları koyu temanın `data-theme="dark"` ile açıldığını söyler.
- "Bütün Bileşenler": adı eşleşen önce gelir, canlı kartta açılan liste kartın kenarında kesilmez, "Canlı" etiketi içeriği örtmez. Arama "akordeon", "drag and drop", "kayan yazı" ve "kırıntı"yı tanır.
- Pusula: takvimde etkinlik açılır, iptal edilir ve geri alınır; yeni randevu da geri alınır. Yanıt adresi denetlenir, "Tümünü Okundu Say" geri alınabilir.
- Hero'lar: tablette dağılan kartlar panelin içinde kalır, bakiye eksiye düşmez, gezi örneği yazılan gün sayısını izler, "Üç Rapor"un koyu temada dört rengi ayırt edilir.
- `liquid-glass`: cam kenarı artık çiziliyor; tanımsız bir token yüzünden iki temada da hiç görünmüyordu. Kullanılan her CSS değişkeninin tanımını arayan bir test eklendi.
- Barındırma: içeriği değişmeyen dosyalar tarayıcıda saklanır; tekrar gelen ziyaretçi yüzlerce dosyayı yeniden sormaz.

### 12. kör tur: palet, telefon, arama — 2026-12-26

- `verdant` ("Çam Yeşili") artık gerçekten çam yeşili: açıkta `#2f6b45`, koyuda `#8ccf9f`. Eskiden koyu temada "Yeşil" (`jade`) ile aynı renkti. Bu paleti kullanan projede ana renk değişir; eski ton istenirse `jade`.
- `@ahmetakyapi/theme` 3.4.0: yeni çam yeşili paketle gelir. `verdant` kullanan projede sürüm yükselince ana renk değişir; öteki paletler aynı.
- Telefonda geri tuşu açık aramayı ya da menüyü kapatır; eskiden siteden çıkarıyordu.
- Örnek sahnesinde odak önizlemenin içindeyken de ⌘K aramayı açar. "Favoriler" ile tür süzgeçleri birbirini kapatır, yanlarındaki sayı basınca görülecek sayıdır.
- Bilinmeyen `?example=` adresi haber verir. Aramada yalnız birkaç harfi benzeyen öneri çıkmaz; "indirim" ve "kupon" fiyat örneklerini bulur.
- Örneklerdeki sayfa içi bağlantılı butonlar hedefe iner; Etkinlik sayfasında "Biletini Seç" hiçbir şey yapmıyordu. `check:dead` artık bunu da yakalar.
- "Bütün Bileşenler"de klavye: canlı karttan Tab ile çıkınca sıradaki öğeye geçilir, odak kaybolmaz; Komut Paleti kartına da girilir. "/" o sayfanın kendi arama alanına gider. Kart açıklaması tırnağın ortasında kesilmez.
- Kurulum metni yazı tiplerini ve hareketi tek satırla açtırır (`<BlockRoot contents>`); hareketli örneğin kopyalanan kodu bunu en üstte söyler. Parçacık sahnesi kullanmayan 12 hero artık `three` kurdurmaz.
- `auth-card` hatalı gönderimden sonra odağı ilk hatalı alana verir. `compare-slider` tutamağı iki uçta kesilmez. `prompt-bar` telefonda ipucunu tam gösterir. Oda tablosu telefonda baş harf yerine ilk adı yazar. "Ücretsiz Dene" giriş yerine kayıt ekranını açar.
- Örnek uygulamada tarayıcının geri tuşu bir önceki ekrana döner. Başlangıç sayfasındaki huninin Gün, Hafta ve Ay seçimi sayıları gerçekten değiştirir. Portalda yeni açılan arıza yalnız gerçekten atılmış adımları gösterir. Boş bırakılan şifre "hatalı" değil "Şifreni yaz." der.
- Skill'li ve skill'siz ekranın ilk kör karşılaştırması: görsel ve telefonda skill'li, hatadan dönüş ve klavyede skill'siz önde, toplamda berabere (`evals/interaction-craft/results/2026-12-26-skilli-skillsiz.md`). Ders skill'e girdi: `interaction-craft` artık çift basışı ve odağın kaybolmasını ayrı ölçtürür.
- Gelen Kutusu örneğinde "Ertele" ya da "Arşivle"ye çift tıklamak sıradaki talebi de kapatmaz; bildirim listeyi aşağı itmez, altta durur.
- `dialog`, `sheet`, `command-palette`, `media-lightbox`, `modal`, `drawer`, `confirm` ve katalog araması: açan butona çift tıklanınca pencere açık kalır; eskiden ikinci basış arka plana düşüp hemen kapatıyordu.
- `@ahmetakyapi/ui` 3.7.0: 3.6.0'dan sonra eklenen 11 bileşen (`api-key-list`, `budget-bars`, `delivery-log`, `inline-confirm`, `mention-textarea`, `metric-tabs`, `money-field`, `phone-field`, `session-list`, `waffle-chart`, `waterfall-chart`) ve o günden beri yapılan düzeltmeler. Kaldırılan dışa aktarım ya da prop yok.

### Bileşen kartlarının resimleri — 2026-12-26

- "Bütün Bileşenler"de kartı boydan boya kesen ince çizgi gitti (170 resim), sayfanın iki yanındaki kartların kenarı kesilmiyor, kısa örnek kartın üstüne yapışmak yerine ortada duruyor.
- Koyu temada kısa bir örneğin altında kalan daha açık şerit kalktı.
- Resim çeken betik metinsiz ve ikonsuz çizimi de görür: yükleniyor noktaları ve iskelet kartı artık kırpılmıyor.

### Etki, nabız ve Hayır defteri — 2026-12-26

- `npm run impact -- <bileşen|dosya|--token>`: değiştirmeden önce hangi bileşen, örnek, şablon ve paketin etkilendiğini, hangi hikaye testlerinin yettiğini söyler. `--changed` çalışma ağacına, `--projects` verilen projelere bakar.
- `npm run pulse -- <proje...>`: bir projedeki kopyaların güncel mi, eski mi, değiştirilmiş mi olduğunu ve kütüphanede karşılığı varken elle yazılanları listeler; iki projede aynı sapma varsa ayrıca gösterir. Yalnız okur.
- Hayır defteri: `knowledge/declined.md` ve projeler için `docs/DECLINED.md` şablonu. Reddedilen fikir nedeni ve yeniden bakılma koşuluyla yazılır; `/kickoff`, `/roadmap`, `/evolve` ve `/harvest` öneriden önce okur.

### Tek fikir, tek etkileşim: örnekler baştan — 2026-12-26

- 28 hero'nun her biri kendi ürününü oynatır: çalınan piyano (Sade), gece açık kalan hattı bulunan bina (Bento), sorunları giderilen sokak (Tek Cümle), kandilli sofra (Atmosfer), rölöveden onarılmış eve dönen yapı (Köşe Etiketi), para taşıyan vapur (Daralan Bant), ay boyunca boşalan kavanozlar (Bej Finans), sır rengi seçilen kupa (Boya Katmanı), rota, oda takvimi, randevu günü, kargo rafı. Beşi galeriye yeni girdi: Tarla (sulanan parseller), Günün Yükü (akşam göğünde elektrik yükü), Üç Rapor, Tek Satış, Reklam Duvarı. Hepsi fare, dokunma ve klavyeyle çalışır; hareketi azaltan okuyucu bitmiş hali görür. `scene` verilmezse düzen eskisi gibi kalır.
- Bölümler: dağınık işleri tek listeye toplayan kapanış, çizilmiş portreler (`Portrait`), "Önce / Sonra" görüşleri, tek günü izleyen özellik panosu, konusuna göre yanıtlayanı değişen iletişim.
- Sayfalar: saati sürüklenen etkinlik afişi, ışığı kısılan lamba, hizmet seçtikçe kurulan telefon, yazı başına çizim, 404'te eve götürülen nokta.
- Uygulama ekranları: üstünde uyuşmazlık işaretlenen fatura, iş emrini yerinde gösteren bina kesiti, yasal süre takvimi, hedefe köprü, yenileme ufku, yazdıkça dolan ödeme kartı, tercihe göre değişen oda, oynayan akış şablonları, veri haritası, taşınma yolu.
- 45 kadar bileşen kartında gerçek bir kullanım anı. `corner-mascot` `greetOnMount` alır.
- Her örnek kendi renginde açılır ("Örneğin Kendi Rengi"); araç çubuğundan seçilen palet hepsini boyar.
- "Bütün Bileşenler"de kart, üzerine gelince canlıya döner ve orada denenir. Resimler bileşenin en anlatan halini gösterir (`poses.ts`).
- Klavyeyle gelinen kart da canlanır: Boşluk içine girer, Escape karta döner. Bileşen örnekleri dinlenik halde açılır; eskiden bazıları kendi denemesinin ortasında duruyordu.
- Örnek sahnesi bir örneği giriş hareketinin sonunu beklemeden gösterir: 5,6 ile 8,6 saniyeden 1,3 ile 2,5 saniyeye.
- Telefonda alt çubukta "Ara" butonu. Galeride "Restoran, Otel ve Gezi" sektörü; hero özetleri ekranda görünen ürünü anlatır, "restoran", "sigorta", "otel" aramaları onları bulur.
- Kopyalanan kodun başında eksik parçaları tek seferde kuran komut yazar; 892 örneğin içe aktarmalarının tamamı karşılanır (eskiden 515'i eksikti) ve `check:copies` bunu denetler. "Projeye Ekle" örneğin paletini de verir, örnek adreslerin örnek olduğunu söyler.
- `route-progress` `<Suspense>`i kendi içinde taşır, sayfa derlemesini düşürmez. Sayı ve tarih yazan bileşenler sunucuda ve tarayıcıda aynı metni basar; `profile-intro` ve `phase-checklist` başka saat diliminde yanlış gün göstermez.
- `docking-nav` `yieldTo` alır: sayfanın altındaki alana gelince çekilir. `funnel-chart` dar kartta etiketini kesmez.
- `stat-strip` pencereye değil kendi genişliğine göre dizilir; dar kutuda sayı bölünmez. Başlıklarda "İ" harfinin noktası kesilmez.
- `session-list`: "Bu Cihaz" ve "Yeni Konum" etiketleri satırdan satıra aynı sütunda başlar.
- Örnek uygulama: uzun tanıtım sayfasında sol kenar cetveli; telefonda Raporlar'ın dönemi ve dışa aktarması başparmağın altında, aşağı okurken gizlenir.

### Yeni README ve Manzara hero'su — 2026-12-26

- README baştan: kapakta katalogdaki gerçek ekranlardan bir duvar, altında hareketli bir tur, "60 Saniyede Başla" ve tıklanınca canlı açılan dokuz örnek. Uzun tablolar açılır bölümlerde.
- Görseller çalışan katalogdan üretilir: `npm run og` ve `npm run tour` (storybook). Kapak, bileşen panosu ve paylaşım görseli iki temada; hareketi azaltan okuyucu turun durağan karesini görür.
- `vista` (Manzara) hero'su yeniden çizildi: tek zirve, orman ve ön planda çekim ekibi. Başlık gökte, butonlar koyu zeminde; ziyaretçi saati seçer (Şafak, Gündüz, Akşam, Gece).
- Kapak sahnesinde canlı örnek, küçük görselin arkasında hazır olunca açılır; geçişte boş kare görünmez.

### Canlı kapak, favoriler ve çalışan örnekler — 2026-12-26

- Kapak baştan: başlıktaki renge basınca palet, temaya basınca tema sayfaya yayılır; sahnede altı örnek canlı döner, cihazı değişir, içinde gezilir. Altında 88 örneklik duvar, sekiz çalışan bileşen, on palet şeridi ve kurulum komutu.
- Favoriler: örnek kartında, örnek sahnesinde ve bileşen sayfasında yıldız. Kenar çubuğunda ve aramada "Favoriler", galeride süzgeç. "Son Bakılanlar" ikonlu, üstündeki boşluk kapandı.
- Koyu temadan açığa geçince kenar çubuğunun alt şeridi koyu kalmıyor.
- Hero renkleri zeminiyle uyumlu: sahne üstünde nötr eylem ve saydam başlık çubuğu, krem ve kum zeminde mürekkep, grafikler palete uyar. Ölçümü `npm run check:ground`: 83 bulgudan 0'a.
- Örnek ekranların denetimleri çalışır: menü sayfa açar, süzgeç süzer, buton sonucunu gösterir. Örnek dinlenik halde açılır; projede başka sayfaya gidecek bağlantı bunu not olarak söyler. Taraması `npm run check:dead`.
- `/components` araması büyük aramayla aynı: yazım hatası, eş anlam ve raf adı da bulur. Başka palet seçiliyken araç çubuğu da o renkte.
- `stacked-bar-chart`: dar yerde gün adları üst üste binmez, balon ok tuşlarını izler. `copy-button`: dolgulu butonda "Kopyalandı" okunur.
- "Kodu Kopyala" kataloğun oynatma parçalarını vermez: buton örneği 63 değil 10 satır. Komut paletinin sayfasında ⌘K örneği açar.
- `popover`, `date-picker`, `tooltip` ve `hover-card` diyalog içinde açılır; eskiden diyaloğun arkasında kalıyordu.
- `toast`: açık çekmecenin ya da diyaloğun alt butonlarını örtmez. `app-shell`: menü kayıyorsa alt kenarı yumuşak söner. `sparkline`: `w-full` ile esneyince uç noktası yuvarlak kalır.
- `week-calendar`: çakışan günün sütunu genişler, başlıklar okunur. `date-calendar`: dolu günün üstü iki temada da çizili. `integration-card`: anahtarın "Eşitleme" etiketi ve "Duraklatıldı" durumu var.
- `command-palette`: tarayıcı pencereyi kendisi kapatınca (ikinci Escape) bir daha açılmıyordu; aynı sayfada iki palet varsa yalnız biri açılır.
- `@ahmetakyapi/theme` 3.3.0: `rounded-sm` ile `rounded-2xl` arası köşeler ve `text-muted` paketten gelir, elle blok eklemek gerekmez.

### Örnek galerisi, sahne ve tek komutla ekleme — 2026-12-26

- Katalogda beş örnek galerisi: `/heroes`, `/landings`, `/sections`, `/screens`, `/projects`. Tür, sektör, ton ve hareket süzgeci ile seçim adreste durur; eski adresler çalışır.
- Örnek sahnesi: önceki ve sonraki örneğe yerinde geçiş, gerçek genişlikte Telefon 390, Tablet 834, Masaüstü 1440; cihaz, tema ve palet korunur. Yanında "Kod" ve "Projeye Ekle".
- Örnekler shadcn kaydına girdi: her birinin tek komutu, dosya yolu, bağımlılığı ve agent'a verilecek metni var.
- Arama yeniden yazıldı: Türkçe ve İngilizce eş anlam, harf hatası, türe göre gruplama, küçük önizleme; beklenen sonuç testi `search-queries.ts`.
- Kenar çubuğu niyete göre gruplu, son bakılanlar var, tablette daralır. Telefonda çekmeceden açılan aramaya artık yazılabiliyor.
- Yeni örnekler: Yazılar, Sürüm Notları, İletişim, Ekip. Kart ızgaraları bulunduğu alana göre dağılır (`StoryGrid`, `BentoGrid`, `category-card`, `integration-card`).
- `/kickoff`, `strategist`, `researcher`: önce kaynağı açar, sonra kısa bulgu ve en çok dört karar sorusu. Ekran kurarken önce katalogdaki bileşen eşlenir. Dört eval ile ölçüldü, puan düşmedi.
- Title Case istisnasız: başlık, alt başlık, soru başlığı, bildirim başlığı ve buton; örnek ekranlar, skill, agent ve komut dosyaları. `npm run check:casing` (storybook) çalışan ekranı okur, prop ve veriden gelen başlığı da yakalar.
- "Kodu Kopyala" projede çalışan kod verir: `import` satırı var, kataloğa ait sarmalayıcı yok; tek başına anlamsız kalan örneklerde bileşenin kendi kullanım örneği gelir.
- Kopyalanan her kod tip denetiminden geçer: `npm run verify:usages` (267 kullanım örneği) ve `npm run check:copies` (storybook, sayfadaki düğmeden okunan metin). İkisi de CI'da.
- Şablon parçaları da tek komutla kurulur: `button`, `field`, `page-header`, `panel`, `theme-toggle` kayıtta (`templateItems`).
- Hero'larda birincil eylem her zaman ilk ve dolgulu; her sahnenin kendi metni ve ürünü var. `bar-list` değeri ayrı sütunda, `rolling-number` sayfayı uzatmaz, ₺ işareti başlık yazı tipiyle aynı ağırlıkta.
- Katalog sistemin koyu temasıyla açılır, tema ve palet seçimini hatırlar. Kenar çubuğunda klavye odağı görünür satırdadır; tablet şeridinde ikonların adı yazar.
- Belgelerdeki sayılar kaynaktan yazılır (`npm run readme:assets`), kapaktaki tarih bu dosyadan okunur.
- Katalog açılışta boş beyaz sayfa göstermez: kabuğun iskeleti ilk yarım saniyede çizilir (`first-paint.html`). Ana sayfada "geri" ilk basışta çalışır; örnek sayfalarında boş açılan ayar paneli düğmesi yok; "Son Bakılanlar" kenar çubuğu kullanılırken satırları kaydırmaz.
- `code-block` tek sekmeyle de komutunu gösterir ve kopyalar. Uzun içerikli `popover` ekrana sığar, içinde kayar; `date-picker` telefonda kesilmez.
- Yeni ekranlar: Analitik Panosu, Satış Özeti, Rezervasyon Talebi (eskiden kurulumu olmayan bileşen sayfalarıydı). Boş Durum tek sayfa: şablonların `EmptyState`'i kütüphanedekiyle aynı dosya, health-check karşılaştırır.
- `week-calendar` çakışan saatleri basamaklı dizer, `tree-table` kenarda kaydığını belli eder, `tick-meter` uzun metni sarar. Logo şeridinin düğmesi yaptığı işi yazar ("Şeridi Durdur", "Şeridi Sürdür").
- "Bütün Bileşenler" (`/components`): 262 bileşen on dört rafta, küçük önizlemeyle; raf ve arama adreste durur. Aramadaki bileşen satırları da önizleme gösterir.
- Örnek kodu örneğin kendisidir: `npm run story:code` her hikayeyi çalışan koda çevirir (kurgu, sahne ve test parçaları çıkar, sabitler ve içe aktarmalar gelir) ve tip denetiminden geçirir. 1048 örneğin 1007'si kendi kodunu verir, 41'i bileşenin kullanım örneğini.
- "Projeye Ekle" komutun yazdığı bütün dosyaları listeler; bir uygulamanın sayfası olan ekranda bunu açıkça söyler. Kurulum var olan dosyanın üstüne yazmayan hedef adlar kullanır.
- Özellikler tablosu izin verilen değerleri yazar ("primary, secondary…"), `unknown` ve `union` yok.
- Olmayan adres sessizce kapağa gitmez: "Sayfa Bulunamadı" bildirimi çıkar.
- Katalog kabuğu küçültülerek yayınlanır (`scripts/minify-shell.mjs`): Storybook kendi kabuğunu 3,3 MB'lık küçültülmemiş dosyayla veriyordu.
- `app-shell`: içerik kaydırıcısı konumlu; ekran okuyucu metinleri sayfayı boşluğa kaydırmaz. `treemap-chart` sığmayan sayıyı kesmez, yazmaz.
- Telefonda tek üst çubuk (Pusula, Portal), ayrıntı sayfasında tek geri bağlantısı.
- `week-calendar` ekrana değil kendi enine bakar: dar panelde gün listesine geçer; saat penceresine girmeyen etkinlik ince şeride ezilmez, altta gün gün sayılır.
- `dropdown-menu` listesi `container` alır (kendi teması olan bölümde o temayla açılır), `hold-button` `primary` tonu, `chart-card` lejantında tek kalan karo satırı kaplar.
- Kurulum temiz projede denendi: `node scripts/verify-install.mjs <ad>` bileşeni de örneği de sıfırdan açılan Next projesine kurar, derler ve ekran görüntüsünü alır (`--shots`). "Projeye Ekle" renkleri `tokens.json` kaydıyla kurar, `MotionProvider`ın layout'taki yerini gösterir; köşe yarıçapları bileşenle birlikte gelir.
- `/components`: arama metni adreste durur, "geri" açılan karta döner. Kabukta içeriğe atlama bağlantısı var; bileşen sayfası adresle açılınca arama kutusu kenar çubuğunun üstünde sabit kalır.
- Klavye odağı: `saved-views`, `swipe-row`, `feedback-widget` ve üç örnek ekranda odak çizgisi hiç görünmüyordu (`outline-none`, Tailwind v4'te `focus-visible:outline-2`yi de siler). `behavior-scan` bunu artık yakalar.
- `command-palette` dar listede adı kesmez: dokunmada ikinci eylem adın altına iner. Onay kuyruğunda çift tık ikinci talebi onaylamaz.
- Örnek sayfaların başlığı telefonda bağlantılarını kaybetmez: hepsi tek menü butonunda. `landing`: sıradaki adım soluk değil okunur tonda, SSS odak halkası yanıtın üstüne binmez.
- Şablon sekme başlığı `Proje - Sayfa`; `screen-check --changed` yalnız değişen ekranlara bakar.
- Örnek sahnesi yirmi saniyeden uzun açık kalınca önizlemenin üstüne "Örnek Açılamadı" yazıyordu; düzeldi. `npm run check:stage` derlenmiş katalogda saati ileri alarak denetler (CI'da).
- Kenar çubuklu ekranlar 1024 pikselde sıkışmıyor: pano, raporlar, ayarlar, entegrasyonlar, şablonlar, giriş, ödemeler ve portal panosu kendi enine bakar (`@container`). `npm run check:tight` kesilen metni, bölünen butonu ve üst üste binen denetimi listeler.
- `attention-list` satırları hep aynı düzende kırılır, `arc-carousel` kenarda yumuşak söner, `activity-rings` uzun adı kesmez, `record-list` ve `sheet` 320 pikselde sığar. Hero başlıkları telefonda küçülmez: `showcase`, `minimal`, `live-data`, `scroll-stage`, `editorial-split`.
- "Projeye Ekle": yalnız kullanım örneğinin istediği parçalar ayrı bir komutla yazılır, agent metnine de girer.
- `screen-check --changed`: yalnız bu değişikliğin künyelerine bakar (satırı değişenler ve yeni sayfanınki). Eski künyenin eksiği Gate'i düşürmez, künyesiz yeni sayfa adıyla söylenir.
- Dar telefonda (320 ve 360) Pusula giriş ekranı sağdan kırpılmıyor. Örnek ekranlardaki kart, alan ve olay adları da Title Case. `/start` kendi kendine tıklayıp ortadan açılmıyor.
- `/story`: işin boyu ve hangi yoldan gideceği tek tabloda; yeni ekran, bölüm ve API en az ORTA sayılır.
- `/story`: bilinmeyen kimlikte ne yapılacağı, ilk ana ekranda onay ve push koşulu yazılı. Dalga sırası her belgede aynı: önce `qa` ile ekran kararı, sonra `backend` ve `frontend`.

### Eksiltme turu: ekrandan ne çıkar — 2026-12-25

- `guides/05` § 9 "Eksiltme": bilgi bir kez, rozet yalnız istisnada, etiketi tekrarlayan açıklama yok, ilk ekranda asıl iş, süzgeç adreste. `/review-ui` 4a ve `designer-eye` aynı listeye bakar.
- `interaction-craft`: seçili sekme kalınlaşmaz, diyalog üstüne diyalog açılmaz, bir beklemede tek iskelet.
- `area-chart`, `line-chart`: iki boşluk arasında tek kalan ölçüm artık nokta olarak görünür (eskiden hiç çizilmiyordu). `insight-callout` varsayılan ikonu ampul.

### Boşluk turu: on iki yeni bileşen — 2026-12-24

- Form: `phone-field` (E.164, imleci koruyan gruplama), `money-field` (binlik ayraç, hazır tutarlar), `mention-textarea` ("@" ile kişi).
- `inline-confirm` (buton yerinde soruya döner), `comment-thread` (tek kat yanıt, "Çözüldü"), `api-key-list` (bir kez görünen anahtar, unutulan anahtar uyarısı).
- `session-list` (açık oturumlar, yeni konum uyarısı), `delivery-log` (webhook teslimatı, yeniden gönder).
- Grafik: `waterfall-chart` (köprü; telefonda satır, genişte sütun), `waffle-chart` (100 kare), `metric-tabs` (basılan göstergenin grafiği), `budget-bars` (bütçe çizgisi). Hepsi Pusula'da ve "Her Şey Bir Arada"da; Storybook `set-y`.
- `/reference`: ölçüler kurmadan önce sayıyla yazılır, bitince iki tur yan yana karşılaştırma.

### Konsol denetimi, ölçü sınırları, main öncesi inceleme — 2026-12-24

- Şablonların `verify` skill'i: tarayıcı konsolundaki hatayı dinler; sorun düzelince akış baştan denenir, üçüncü denemede durup rapor yazar.
- `DESIGN.template.md` → "Ölçü Sınırları": buton, satır, metin ve pencere için sayı ve üst sınır, tek vurgu rengi, onaylanan ekran görüntüsü. `uiux` rolü boy ve renk düzeltmesini önce bu tabloya yazar.
- `rules/dev-cycle.md` ve şablon `REVIEW.md`: orta ve büyük işte main'den önce bir kez `/code-review medium`.

### Tek buton rengi, onay listesi — 2026-12-23

- Koyu temada bütün dolgulu butonlar tek ton: `bg-cta` artık `bg-primary` ile aynı yüzü ve metni taşır (`--cta-face`, `--on-cta`; `@ahmetakyapi/theme` ve iki şablon). Açık tema aynı. Buton olmayan marka yüzeyi için yeni `bg-cta-deep`.
- `permissions.ask`: `npx vercel deploy --prod` ve `db:migrate` / `drizzle-kit migrate` de onay ister (bu depo ve iki şablon).
- `designer-eye` sınavında `03`ün "kimliği koru" kontrolü maddeli yazımı da tanır.

### Yeni model geçişi: eskiyen talimat ayıklama — 2026-12-22

- `content-editor`: "Tatsızlık Da Hatadır" bölümü. Yazı olayla açılır, yanılgı ve bedel silinmez, kaynakta olay yoksa uydurulmaz; konu seçiminde Türkçede az bulunan ve kanıtı olan öne geçer. Ret örneği `voice.md`de, sınama `evals/content-editor/log.md`de.
- `machine/CLAUDE.md` → "Çalışma Biçimi": ölçülebilir bitti tanımı, ara adımda yalnız değişen yerin testi, istenenin dışına çıkmama, başka ajanın sözünü doğrulama. Özü kök ve şablon `CLAUDE.md`lerinde. Main öncesi `ci:local` kuralı aynı.
- `voice.md`: kısalık madde azaltarak olur, cümleler tam kalır. Skill ve agent yazımına ("Modele uyum") kapsamsız üslup kuralı, kontrol miktarı ve efor maddeleri; `setup-audit`, `/evolve` ve `evals/` model değişimini kapsar.
- Çelişkiler: `drizzle-kit push` öneren dört belge `generate` + `migrate`e döndü; şablon `AGENTS.md` sırası build → typecheck → lint → test; `/eval iyilestir` yasak `git checkout --` kullanmıyor; `/harvest`, `/new-project`, `/snippet`, `/retro`, `/evolve` içindeki bayat yol, sayı ve kurallar düzeldi.
- Haftalık tur 2026-12-22 işlendi (`knowledge/proposed/`).
- `eslint-disable`, `@ts-ignore` ve `@ts-expect-error` tamamen yasak; mimari kuraldaki tek satırlık ve geçici istisna kalktı. Yeni eklenen yorum commit'i bloklar, kök ve şablon lint'inde etkisizdir, health-check bütün depoyu tarar. 14 eski yorum kökten düzeltildi (`app-shell`, `code-block`, `product-tour`, `scramble-text`, `CustomCursor`, örnek ekranlar).
- `product-tour`: hedefi sayfada olmayan adımlar tek seferde atlanır, geç çizilen hedef bir kare beklenir.
- `evals/`: `gate`, `frontend` ve `designer-eye` için 5'er örnek + 1'er saklı örnek; `eval-check.mjs` cevap türü çıktıyı (`mode: "answer"`) denetler.
- `designer-eye`: istekte olmayan özellik ve varsayılan karara girmez, ayrı "Öneri:" satırı olur. Tekrarlanan kısa iş ve arada bir çıktı almak için kalıp seçimi eklendi; kalıbın istediği veri yoksa o parça çıkar. Görülmeyen parça "çıkarılan" sayılmaz, ekran metni belgede olmayan ürün kuralını söylemez. Sınama geçmişi: `evals/designer-eye/log.md`.
- `frontend` subagent: kabulde olmayan davranış kodlanmaz, `istek:` satırına yazılır; iki durumlu tek buton tek sabit etiket taşır. Sınama geçmişi: `evals/frontend/log.md`.
- Kapsamlı denetim turu (agent, skill, bileşen, şablon, örnek ekran). Hook: commit yalnız kendi kapattığı story'nin Gate satırına bakar. "Devam" izni kalktı, ara adımın butonu sonraki işin adını taşır (`guidance.md` § 2, `screen-check`). `designer-eye`: buton ancak ürünün yapabildiğini söyler. `frontend`: başlık öğesindeki her metin Title Case. `content-editor`: aynı ek üst üste dizilmez, kişi uydurulmaz, terim tanımı cümleyi bölmez, boş durum ilk adımı söyler.
- `eval-check.mjs`: örnek yolu yoksa hata verir (kısa adla çağrılınca örneğin kendi ölçütünü atlayıp "geçti" diyordu). Eski `designer-eye` betik puanları düzeltildi.
- Bileşen düzeltmeleri, 40 kadar bileşen: `dialog`/`sheet` içteki dosya seçicinin iptaliyle kapanmaz; `kanban-board` kartı fare, dokunma ve ekran okuyucuyla aynı yoldan açılır, odak gidince bırakılır; `time-field` gerçek sayı girişi (telefon klavyesi); `signature-pad` sekme değişince çizimi korur; `sortable-list` "Geri Al" güncel listeye uygulanır; `wheel-picker`, `swipe-row`, `arc-carousel` tuş basılı değilken sürüklenmez; `multi-select`, `phase-checklist`, `approval-card` odağı kaybetmez; `use-live-draft` kayıt sürerken yazılan metni yeniden gönderir (`markSaved(sent)`). Her biri önce düşen testle.
- Kök lint React kurallarını (`refs`, `immutability`, `preserve-manual-memoization`, `exhaustive-deps`) hata sayar; bütün bileşenler şablonun kendi lint'inden de geçer.
- Storybook hikaye çerçevesi `lang="tr"` (`uppercase` "BİLGİ" yazar).
- Storybook bağımlılıkları güncellendi (Next 16.5.3; çalışma zamanı bağımlılıklarında bilinen açık 0). Örnek ekranlarda genel "Onayla" butonları işin adını söylüyor, 20 kadar buton ve başlık Title Case. `patterns.md`deki eski proje desenleri `archive/patterns-legacy.md`ye taşındı.
- Örnek ekranların bağımsız puanlaması ve onarımı (Pusula, Portal, tanıtım, portfolyo): ekranlar arasında çelişen sayılar tek kaynağa bağlandı, telefonda taşan içerik ve 44 px altı dokunma alanları giderildi, uygulamada birincil buton her ekranda vurgu rengi, gecikme kartı sakinleşti.
- Grafikler: kısa sayı ekseni "400 B" yerine "400 bin" yazar, `₺` öne gelir; `area-chart` serisinde `dashed` (önceki dönem), `combo-chart` oran ekseni %100'de biter, `heatmap` `cell="lg"`, `impact-bar` `goal`.
- `week-calendar` saati noktayla yazar (11.30); `record-list` alt satırı tam eni kullanır; etiketsiz `checkbox` dokunmatikte 44 px alan tutar; `date-calendar` tıklamada ay atlamaz.
- İkinci bağımsız puanlama turunun bulguları işlendi (Pusula 27, Portal 43). Hesap: hedef halkası aynı birimi böler, tahsilat ve mutabakat sayıları ekranlar arasında tutar. Akış: tek birincil karar, planlı çalışma ve tedarikçi geçişi kendi penceresinde açılır, ham veride "Tümünü Yeniden İste" bir kez durur.
- `area-chart` ve `line-chart`: ölçülmeyen nokta `null` verilir, çizgi kopar ve tablo "Veri Yok" yazar; eksen etiketleri eşit aralıklı. Yeni özellikler: `integration-card` `action`, `toc-nav` `numbered` ve `align`, `factor-list` `severityLabel`, `app-shell` `railSearch`.
- `approval-card` kararları ikonlu, onay butonu birincil renk; `channel-matrix` üç kanala kadar telefona sığar; `notification-center` rozeti zili örtmez.
- Tanıtım, portfolyo ve vitrin puanlamasının bulguları işlendi: "Ücretsiz Dene" girişe götürür, vitrinin telefonda bölüm menüsü var, köşedeki öğeler yapışkan menünün üstüne binmez, telefonda kartlar kaydırırken çakışmaz.
- `tabs` seçili sekmeyi şeridin içinde görünür tutar; `tool-policy-list` açıklaması telefonda kesilmez; `status-icon` ve `path-graph` "Engelli" yerine "Engel Var" yazar; `prompt-bar` yayı yalnız odakta çizilir.
- Beşinci bağımsız puanlama turunun bulguları işlendi. Portal: kesme emri planlı gününden önce sahaya çıkmaz; ihtar, itiraz, bağlama ve denetim kayıtları birbirini tutar. Pusula: onaylanan taslak Gelen Kutusu ve Asistan'da tek kayıt; paylaşılan bağlantı bütün filtreleri taşır; randevu, yapılacak iş ve ayarlar sayfadan çıkınca kaybolmaz; Raporlar'a Teslimat sekmesi geldi; yanıtlanmamış talep hiçbir yoldan kapanmaz. Vitrin kendi kendine kaymaz.
- Altıncı turun bulguları: `combobox` listesi diyaloğun içinde açılıyor (arkada kalıp fareyle seçilemiyordu); `toast` açık diyalog ve çekmecenin üstünde görünüyor; `activity-rings` tamamlanmamış işi %100 yazmıyor; `record-list` uzun adı kesmek yerine iki satıra indiriyor. Portal'da iş emri formu kesme kurallarından ve ikinci göz onayından geçiyor, geciken abonelerin hepsine ulaşılıyor, kaçak vakası imzalı tutanak olmadan ilerlemiyor. Pusula'da çözülen talep Pano, Raporlar ve Asistan'dan da düşüyor; takvim hafta sonu ve mesai dışına randevu vermiyor.
- `kanban-board` sürüklenen kartı ürünün paletinde çizer; `auth-card` `initialState` alır ("bağlantı gönderildi" haliyle açılabilir).
- Dördüncü bağımsız puanlama turunun bulguları işlendi (Portal 63, Pusula ve vitrin 16). Portal: ekip atamak iş emrini tek adım ilerletir, süren kesme emri ikinciyi engeller, mutabakat banka dosyası yüklenmeden satır göstermez, ortalama tüketim ve kaçak düşüşü her ekranda aynı hesaptan gelir, denetim günlüğü mesai saatlerine ve yetkilere uyar. Pusula: "Günün Önerisi" geride kalan kanalı da görür.
- `notification-center` `now`, `filter-sheet` `side` özellikleri; `area-chart` tam sayılı veride kesirli eksen çizmez; `path-graph` düğümü üç satıra yeter; `step-tabs` telefonda kenarda solar.
- Üçüncü bağımsız puanlama turunun bulguları (Portal 62, Pusula ve vitrin 14) ile denetçinin açmadığı görünümler işlendi. Portal: kesme emri, ödeme planı, şüpheli okuma ve denetim günlüğü kendi kurallarıyla tutar, tarih geleceğe düşmez, iş takvimi iş haftasıyla açılır, fatura kalemleri telefonda kesilmez. Pusula: günün önerisi yandaki grafikle aynı sayıdan çıkar.
- `tree-table` `hideOnPhone` sütunu; `tabs`, `segmented-control` seçili seçeneği dar şeritte görünür tutar; `ask-ai-row` harf yerine asistanın adını yazar; `switch` kapalıyken yalnız rayı soluklaştırır; `approval-card` satırı dar yerde butonları alta alır; `stage-flow` etiketi kesmez.
- Hook: belge dışı fark yoksa Gate kanıtı yeniden istenmez, birleştirme ve squash commit'i takılmaz. `test-hooks.sh` boru hatası yüzünden arada yanlış "düştü" demiyor.

### Rehber turu: tasarımcı gözü, ekran künyesi, İngilizce adlar — 2026-12-21

- `designer-eye` skill'i: ekranın tek işi, dokuz ekran kalıbı, sıradaki adımı söyleyen yönlendirme, kendi ekranını eleştirme. `calm-palette.mjs` marka renginden iki temalı, kontrastı ölçülmüş sakin palet üretir.
- Ekran künyesi (`docs/SCREENS.md`): Kim, Tek İş, Kalıp, Birincil Eylem, Sıradaki Adım, Durumlar. `screen-check.mjs` künyeyi ve kodu denetler (genel buton adı, çıkışsız hata, birden çok birincil eylem); `/plan`, `/story`, `/review-ui`, `gate` Pass 6 ve `design-reviewer` kullanır.
- `interaction-craft`: odak, sayfa geçişi, panel, grafik, tarih, biçim ve telefon referansları.
- Dosya, klasör, rota ve belge adları İngilizce; ekran metni Türkçe. Depoda 700'den fazla dosya taşındı, `scripts/scan-names.mjs` (`npm run scan:names`) health-check ve Gate içinde koşar. Skill'ler: `ci-kirmizi→ci-failure`, `davranis-zanaati→interaction-craft`, `kalem-cizim→pen-illustration`, `kurulum-denetimi→setup-audit`, `magaza-incelemesi→store-review`, `minyatur-ikon→miniature-icons`, `piyasa-sinyali→market-signals`. `bootstrap.sh` kopuk eski bağlantıları temizler.
- Şablon rotaları `/akis→/feed`, `/hesap→/account`; hata sayfaları ne olduğunu ve ne yapılacağını söyler.
- `uiux`, `frontend`, `gate`, `design-reviewer` rolleri künyeyle çalışır; skill ve agent metinleri için "Modele uyum" kuralları.
- Örnek sayfa "Taşınma Rehberi": sıradaki adım kartı, sakin görev listesi, tek soruluk akış, kontrol ekranı.
- Grafik serileri `--chart-1…6` sakinleşti (adaçayı, mavi, leylak, gül, kum, deniz); koyu tema kendi değerlerini taşır, komşu seriler renk körlüğünde ayrılır.
- Dolu buton düz okunur: `--cta-gradient` tek basamak, `--shadow-button` ince kenar ışığı ve kısa, renksiz gölge (dört ana palette). **Yükseltme notu:** token'ları kopyalayan projelerde görünüş ancak eşitlenince değişir.
- Örnek ekranlar aynı dile çekildi: Onay Kuyruğu tek kararlı panele indi (satırda buton ve sayaç yok), tablolardaki renkli haplar `StatusText` oldu, birincil eylem her örnekte aynı renk. `choice-chips` seçili hali vurgu zemini, `track-bar-chart` eşik aşımı kum tonu.

### Randevu Akışı turu: adım geçişi ve başarı dalgası — 2026-12-19

- `step-flow` bileşeni: iki sütunlu kurulum kabuğu (solda form, sağda canlı önizleme, alt çubuk); buton söz verir, eski adım 180 ms buğulanıp çekilir, başlık yerinde çapraz geçer, yeni adım 320 ms'lik kademeli girişle oturur; odak yeni başlığa (kullanıcı yeni adımda bir alana geçtiyse çekilmez), adım sayısı canlı bölgede; ilk açılış girişsiz, ekran boyu kabukta `animateFirst`.
- `success-bloom` bileşeni: kopyalandı / rezervasyon geldi gibi gerçek başarı anında yumuşak yeşil halka, isteğe bağlı sıvı bükülme ve parçacık; hareket azaltmada yalnız buton durumu. `copy-button`a geriye uyumlu `tone`, `copiedFill`, `onCopied`, `resetAfter` prop'ları (genişlik sabit).
- Örnek sayfa "Randevu Kurulumu": dokuz ekran (giriş, bağlantı seçimi, takvim bağlama, haftayı öğrenme, açık saatler, ilk görüşme türü, sayfa yayında, ilk rezervasyon, ana sayfa), seçimlere canlı tepki veren önizlemeler, "Otomatik Oynat" hikayesi.
- `interaction-craft` → `reference/flow.md` (adım geçişi ve başarı anı tablosu); `motion-design` tarifleri; `guides/04` § 18.

### Davranış zanaatı skill'i ve taraması — 2026-12-19

- `interaction-craft` skill'i: ekran görüntüsünde değil kullanımda görünen kalite. Tek giriş, dokuz referans (yüzey, durum, niyet, sürükleme, liste, metin, bekleme, bildirim, tablo), ortak sayılar tablosu, föy, ölçülen doğrulama ve "Doğrulayamadıklarım". `assets/use-delayed-flag.ts` (spinner 300/500).
- `behavior-scan.mjs`: 26 kurallı ✗/? taraması (`--check`, `--json`, `--only`, `--self-test`); health-check öz-sınamayı koşar.
- `frontend`, `design-reviewer` ve `/review-ui` taramayı ve "Doğrulayamadıklarım"ı kullanır; skill yazım kuralına davranış skill'i biçimi eklendi; `guides/04` § 17.
- Snippet: `data-table` sayısal sıralama, boş hücre "—", `border-separate`; `stream-text` yarım sözcüğü bekletir; `selection-bar` sayıyı durulunca okur; `toast` metne göre okuma süresi ve en az 600 ms yükleniyor; `notice-deck` gizli sekmede dönmez; `pagination` çift tooltip kalktı.
- Davranış düzeltmeleri, ikinci tur: `toast` aynı mesajı tek karoda "×N" toplar (saat baştan) ve `undo(..., { commit })` ile geç işler (geri alınmadan kapanınca, `pagehide`, ⌘Z); `sheet` ve `swipe-row` bırakışı konum + hız izdüşümüyle verir, sınırlarda lastik (.55), süre bırakış hızından; `arc-carousel` kısa fiskeyi tanır; `digit-roll` değişimin yönünde döner (600 ms, 30 ms kademe, yay yok); `skeleton` ekran boyunca tek parıltı (sabit ek, kökte tek saat); `route-progress` çubuğu 300 ms sonra çıkar, en az 500 ms kalır, 200 ms'de biter; yeni `use-delayed-flag` kancası (`search-field`, `auth-card`, `feedback-widget`, `approval-card` spinner'ları geciktirir); `channel-matrix` `border-separate`; `dialog`, `sheet`, `command-palette`, `media-lightbox`, `product-tour`, `use-scroll-lock` açanı Safari'de de bulur. Tarama `?` bulguları ayıklandı, bilinçli olanlar `davranis-ok` ile işaretli.
- `pen-illustration` skill'i: plan JSON'undan 2:1 izometrik, `currentColor` + üç tonlu SVG üreten `draw.mjs` (`--check`, `--animate`, `--sheet`, `--tsx`, `--sync`, `--self-test`); yeni `spot-art` bileşeni (7 hazır çizim, `draw` ile kendini çizer); `empty-state` sahnesi ve Pusula gelen kutusunun boş filtresi onu kullanır; health-check çizim verisinin planlarla güncel olduğunu denetler.
- `miniature-icons` skill'i: onaylı çapa ikonla tutarlı boyutlu ikon seti; `cut-icons.mjs` (köşeden zemin, halesiz kenar, eşit görsel ağırlık, @1x/@2x) ve `check-icons.mjs` (manifest + dosya denetimi), yalnız node yerleşikleri.
- Eğri ailesi koda girdi (açık karar 6): `--ease-brand-in`, `--ease-loop`, `--ease-move` tema paketinde ve iki şablonun `globals.css`inde; `EASE_IN`, `EASE_LOOP`, `EASE_MOVE` ve `exitOf(giriş)` (süre %55, ease-in) `@ahmetakyapi/ui` `variants`ında ve şablonların `lib/motion.ts`inde; `motion.easeIn/easeLoop/easeMove` tema tokenında. Paketin `slideDown`, `modalBackdrop`, `modalPanel` çıkışları `exitOf` kullanır; eşitliği sözleşme testi korur. Bağlı katmanların hepsi tetikleyiciden açılıyor (karar 1, doğrulandı); `tooltip` başlangıç ölçeği .96 → .98. `guides/04` § 2 ve § 17 güncellendi.
- Açık kararlar kapandı (`decisions.md` → "açık kararlar kapandı"): devre dışı imleç `cursor-default`, kontrolü kapatan `pointer-events-none` kalktı (hover/basış yalnız etkin kontrolde, `aria-disabled` tıklamayı işleyici yutar; `FormSubmit` ikinci gönderimi artık engeller); `stateful-button` etiketi değişir, genişliği değişmez (yüzler tek hücrede üst üste); beğeni pop'u yalnız açarken 1 → 1.15 → 1; basış ölçeği boya bağlı (.92 / .97 / .98, şablon ve paket `Button` dahil); `site-preview` ve `icon-button`da yerli `title` kalktı (`showTitle` isteğe bağlı); kontrolü adlandıran `aria-label` Title Case; `kadar`/`göre`/`sonra`/`önce` başlıkta büyük, `için` küçük (`slide-confirm` ve hikayelerdeki başlık ortası "İçin" düzeldi). `behavior-scan` `cursor-not-allowed`ı da yakalar.
- `scripts/scan-casing.mjs` (`npm run scan:casing`): rol bazlı Title Case taraması, küçük sözcükler `snippets/tr-text.ts`ten; `agent-feed` başlığı "Senin için de" düzeldi.

### Uzun oturum kurulumu ve iki yeni skill — 2026-12-19

- `setup-audit` skill'i: bir depoyu uzun, gözetimsiz oturuma hazırlar. CLAUDE.md'yi yalnız koddan görünmeyene indirir, sert kuralları deny / hook / CI / yargı diye ayırır, geri alınmayan komutlara deny, koruyucu dosyalara `ask` koyar, `./scripts/check.sh` + Stop hook'u, önce yazılan kabul testleri, `REVIEW.md` ve koordinatör kuralları.
- Stop hook'u (`on-stop.sh`): yalnız bulutta, boş turda ve aynı ağaçta koşmaz, 3 düşüşte vazgeçer; `test-hooks.sh`e yedi davranış testi (124/124).
- Şablonlar: `.claude/hooks/on-stop.sh`, `scripts/check.sh`, `REVIEW.md`, `verify` skill'i, deny ve `ask` kuralları; dört dosya `SHARED_TEMPLATE_FILES`e girdi.
- Bu depo: `scripts/check.sh`, kök `REVIEW.md`, Stop hook'u, deny kuralları; `rules/dev-cycle.md`de önce kabul testi ve taze bağlamlı inceleme; `AGENT_PROTOCOL.md` → Koordinatör Kuralları; kök CLAUDE.md klasör turu `docs/ECOSYSTEM.md`ye bırakıldı.
- `market-signals` skill'i: yapay zekâ ile işlem sinyali kurmanın on altı ilkesi (puanlama, başabaş isabet, kesim sonrası test, etkin görüş sayısı, kalibrasyon, frenler model dışında, dört basamaklı yükseliş).

### Telefon görünümü ve yükleyiciler — 2026-12-18

- Mobil görünümde telefonlar yan yana değil: her örnek bir satır, solda telefon, sağda adı, açıklaması ve telefonda ölçülen üç şey (yatay taşma, en küçük dokunma alanı ve hangi öğeler, en küçük yazı). Sayfa künyesi (bileşen, kategori, dosya, cihaz, görünüm) başta bir kez. "Tam Ekran Aç" ve "Web'de Gör" her satırda.
- Yükleme: belge sayfası iskeleti ("Sayfa Hazırlanıyor"), telefon ekranında telefon oranında iskelet ve yumuşak geçiş, belge içeriği kısa yükselişle girer; hareket azaltılmışsa durur.
- Telefon gerçek cihaz gibi sabit boyda (390 × 844): uzun içerik telefonun İÇİNDE kayar (kaydırma çubuğu gizli, sona gelince sayfa devam eder), altta "Kaydır" ipucu. Telefon ekranda gerçek cihaz ölçüsünde (~0,66 oran, ~7 × 14,7 cm), pencereye göre değişmez; sol hücrede üstten ve alttan eşit payla ortalı, sütun 360 px. Sağdaki künye telefonla aynı dikey eksende ortalı ve sabit (yapışkan değil); "Tam Ekran Aç" / "Web'de Gör" 36 px, sayfanın yazı tipinde (önceki geçersiz `font: … inherit` kısaltması butonları sistem yazı tipine düşürüyordu). Künye artık telefona yapışık yarım panel değil, sahnenin içinde ~55 px açıkta duran kendi kartı (en çok 640 px); üç ölçüm geniş kartta yan yana karo, darda alt alta satır. Tüm Kütüphane'de her bileşenin adı (alt yazının bütünü) ve grafik kartlarındaki dosya etiketi o bileşenin sayfasını açar; eşleme elle yazılmaz, hikaye dosyalarının `id` ve `component` alanlarından çıkar (`_coverage.ts` → `PAGE_OF`). Aynı gün denenen "telefon içerik kadar uzar" sahibinin itirazıyla geri alındı. `DeviceFrame` yuvası da kırpmak yerine içinde kayar.
- `npm run scan:touch` (storybook): bütün hikayeleri 390 px'te tarar (taşma, hata, 24 px dokunma hedefi). İlk koşuda 63 bulgu; aralık istisnası ve modal arkası ayıklanınca kalan gerçekler düzeldi: yarım yıldızlı `Rating` her yarı 24 px, Karo Haritası "Veri Değişimi" %1 altını Diğer'de toplar. Sonuç: 1008 hikaye, 0 bulgu.
- Ölçümün bulduğu iki gerçek sorun düzeldi: `AttentionList` eylem bağlantısının dokunma alanı görünmez `::before` ile ~42 px (satır boyu aynı); Pusula satış dağılımında %4 altı kalemler Diğer'de (telefonda 20 px'lik karo kalmıyor).

### Katalog dördüncü tur: kısa adres, eşit bitiş, görsel araçlar — 2026-12-17

- Adresler tek biçimde ve kısa: `/start`, `/tooltip`, `/tooltip/default`, `/demo-app/inbox`. Eski yönlendirmeler (`/demo`, `/pusula`, `/theme`, `/c/…`, `/s/…`) kaldırıldı; kapak, Her Şey Bir Arada, tema sayfaları, telefon önizlemesi ve `llms.txt` bağlantıları kısa adres üretir (`stories/_lib/href.ts`).
- Yan yana kartlar aynı çizgide biter: Başlangıç bileşimi, Örnek Form (takvim kartının altında seçim özeti), Onaylar, Mülkler, İstisna, Ajan Harcaması, Uyum Raporu, Arıza, Bildirimler, Gelen Kutusu, Grafik Renkleri, Yüzeyler; grafik ve görev galerilerinde hücreler satır boyuna uzar, vitrin galerilerinde kuyular ve açıklamalar alt ızgarayla hizalı. `scan:responsive` `BOY-FARKI` artık alt çizgiyi ölçer (8 px).
- Araç çubuğunda "Tema · Açık" ve "● Renk · Signature": palet butonu rengini gösterir, açılır listede her paletin rengi var.
- "Tümünü Daralt" ve "Menüyü Gizle" kenar çubuğunun altında ikonlu iki karo.
- Palet adları herkesin bildiği renk adları: Mavi, Saks Mavisi, Mor, Pembe, Kırmızı, Turuncu, Yeşil, Çam Yeşili, Bakır, İndigo (kod adları aynı). Araç çubuğu listesinde her adın yanında paletin renk dairesi.
- Telefon çekmecesinde de Tümünü Daralt / Menüyü Gizle kutucukları (çekmecenin altında). Kanban sütunları satır sonuna kadar uzar; Örnek Form'da misafir sayısı ve giriş saati sol karta taşındı, iki kart aynı çizgide biter. Grafik ve Ufuk Degradesi galerilerinde alt yazılar subgrid ile hizalı; ShotCard satırı doldurur. Sütun Grafiği dar kartta (< 13rem) gün adlarını baş harfe kısaltır, etiketler çakışmaz.

### Katalog üçüncü tur: Türkçe adlar, her satırda ikon, Web / Mobil önizleme — 2026-12-17

- Bileşen adları yaygın Türkçe kelimelerle; terim İngilizcesiyle bilinen yerde parantez içinde ("Aramalı Liste (Combobox)", "İpucu (Tooltip)", "Anlık Bildirim (Toast)", "Konfeti"). 117 ad değişti, adresler (`id`) aynı kaldı; aynı adı taşıyan iki sayfa ayrıştı ("Sahneli Boş Durum").
- Kenar çubuğunda her alt satır ikonlu: 344 satır, 265 lucide ikon. Üreten `storybook/scripts/sidebar-icons.mjs` (maske olarak `manager-head.html`e yazar; yeni bileşen için tek satır). Alt köşedeki İngilizce "Run tests" kutusu kaldırıldı.
- Bileşen ve ekran belgelerinde **Görünüm: Web | Mobil**. Mobilde her örnek 390 px'lik kendi çerçevesinde açılır, sayfanın medya sorguları gerçekten telefon genişliğini görür; seçim tarayıcıda kalır. Tek hikaye görünümünde genişlik seçici Türkçe: Mobil (390), Tablet (834), Masaüstü (1440).
- Şablonların 404 ve hata sayfaları sayfanın tamamını kullanıyor: büyük başlık, hafif marka ışığı, tek eylem, 404'te üç yardımcı ipucu; kök hata sayfası da aynı ölçekte.
- Referans kaynak adları kod yorumlarından ve bilgi tabanından çıkarıldı (tur adıyla anılır).
- Mobil önizleme ikinci tur: telefonlar gerçek gövdeli (durum çubuğu, ada, ev çizgisi), sahne zemininde yan yana; ekran örnekleri tam telefon boyunda ve içinde kayar, her telefonun altında "Tam Ekran Aç". Sekmeler ve Web | Mobil anahtarı kaydırırken üstte kalır (yapışık şerit). Telefondan açılan belgede anahtar yok, sayfa zaten mobil.
- 390 ve 1440 px taraması (1.129 hikaye): 24 taşma düzeldi, yeniden taramada 0. Ortalanmış hikaye kökü ekranı aşmaz; `share-panel` dar ekranda adı kesmez (etiket alta, iki yüz + sayı); imleç katmanı taşmaz (`area`, `line`, `forecast`, `candlestick`); `card-fan`, `heatmap` ipucu, `palette-switcher` (kenar solması), `flank-showcase` ışığı, Ürün Turu ve Görsel Büyütücü örnekleri telefona uydu. Ders: `knowledge/mistakes.md` #138.
- Kayıtlar: `knowledge/decisions.md` → "Katalog Bilgi Mimarisi ve Arama" → "Değişti (2026-12-17, üçüncü tur)".

### Katalog ikinci tur: düz ağaç, ikonlu menü, sekmeli belge — 2026-12-17

- Kenar çubuğu: küçük iç içe kırılımlar birleşti (`Ekranlar/Uygulama/…`, `Ekranlar/Örnek Sayfalar/…`, `Grafikler/Pano/…` tek seviye); 12 bileşen rafı ve Tema sayfaları çizgi ikonlu, seçili satır nötr dolgu, araç satırı sessiz.
- Bileşen belgesi sekmeli: açılışta **Örnekler**, sonra **Özellikler** (Türkçe prop tablosu) ve **Projeye Ekle** (eski adı "Projeye Al"; shadcn / dev-starter / Claude Code). Storybook butonları Türkçe ("Kodu Göster", "Kodu Kopyala").
- Kapak → Harita: renkli ikon karolu kartlar; 12 bileşen rafı ikonu, bileşen sayısı ve ilk üç parçasıyla.
- Ekranlar: 25 sayfanın uzun giriş paragrafı tek cümle + bileşen listesi. Gömülü iframe'deki odak ve `scrollIntoView` belgeyi aşağı kaydırıyordu (sohbet, ayarlar, gelen kutusu 1.300–2.100 px); düzeldi. `feedback-widget` `defaultOpen`la ilk çizimde odak çalmaz.
- Belgede birebir kopya örnek (51 sayfada 79): telefon hikayeleri 390 px iframe'de, yalnız testte farklılaşan ve koyu tema kopyaları belgeden çıktı (`!autodocs`, testte duruyor).
- Title Case: örnek ekranlardaki kahraman ve bölüm başlıkları, butonlar ("Onay Merkezini Aç", "Tam Hikayeyi Oku"…), rozetler; şapkalı yazımlar sadeleşti.
- Landing şablonu: `HeroMedia` görsel yoksa boş gri kutu yerine canlı ürün panosu (`fallback`); `HeroBoard` düzeni kap genişliğine göre (`@container`), yarım sütunda da sığar.
- `llms.txt`: bileşenler kenar çubuğundaki raflara göre gruplu, sonda 25 örnek ekranın bağlantılı listesi.
- Kayıtlar: `knowledge/decisions.md` → "Katalog Bilgi Mimarisi ve Arama" → "Değişti (2026-12-17, ikinci tur)".

### Katalog: bileşen başına tek sayfa, ⌘K arama, sade kenar menüsü — 2026-12-17

- Storybook kenar çubuğunda her bileşen tek satır; tıklayınca bütün örnekleri tek belgede. Bileşen grupları 13'ten 12 anlamlı gruba (Tanıtım üçe bölündü; Form, Durum ve Geri Bildirim, Veri ve Listeler birleşti); Vitrin Her Şey Bir Arada'da, Desenler Bloklar'da.
- Yeni ⌘K / Ctrl K / "/" araması (`.storybook/search-ui.ts`): Türkçe ve İngilizce ad, kod adı, eş anlam, örnek adı, açıklama; harf hatası affeder, son açılanlar ve sık arananlar, "şunu mu demek istedin". Çekirdek ve 25 test `search-core.ts` / `search-core.test.ts`.
- Ekran belgeleri tam genişlikte (sıkışık telefon düzeni masaüstünde açılmıyor).
- `app-shell`: aktif satır gölgesiz yumuşak dolgu, sayılar sade gri rakam, bölüm başlıkları sakin; telefonda içerik çift çerçevesiz, tam genişlik.
- Kayıtlar: `knowledge/decisions.md` → "Katalog Bilgi Mimarisi ve Arama", `knowledge/patterns.md`.

### Ajan Panosu turu: ajan ekranının parçaları — 2026-12-15

- Dört yeni bileşen (kit 207 → 211, `@ahmetakyapi/ui` 3.6.0): `search-trail` (ajanın arama kaydı: sorgu, nerede, sonuç sayısı, site işaretleri, süren arama ve süre), `usage-limits` (planın kayan pencereli limitleri, sıfırlanma zamanı, %80/%100 eşik), `attachment-tray` (yazma kutusu üstünde yüklenen ek karoları, kenarda çizilen ilerleme halkası), `generation-frame` (nokta ızgarasında dalga ve geri sayım, görsel ortadan açılır).
- `chat-composer`: `busy` (ajan çalışırken çerçevede ışık, `border-beam`) ve `attachments` yuvası.
- Pusula: Asistan'da arama izi, ek şeridi ve "kapak görseli üret" önerisiyle üretim çerçevesi; Ayarlar'da "Asistan Kullanımı". Her Şey Bir Arada → Yapay Zeka'da dört kuyu; hikayeler `yeni-w/` play testleriyle.
- Kayıtlar: `knowledge/decisions.md` → "Ajan Panosu Turu", `knowledge/references.md`, `knowledge/patterns.md`, `guides/10`.

### App Store gönderim kapısı — 2026-12-13

- Yeni skill `machine/skills/store-review/`: iOS uygulamasını (Capacitor, Swift, React Native, Expo) göndermeden önce salt okunur denetler. Üç mod var: denetim, ret kurtarma (Düzelt / Açıkla / İtiraz / Yorum sor + Resolution Center cevabı) ve 4.3 spam analizi. Bulgular ENGEL / UYARI / ELLE seviyelerinde, dosya:satır ve çözümüyle geliyor.
- `scripts/scan.mjs`: bağımlılıksız Node tarayıcısı. Şunları yakalar: izin metni eksik ya da belirsiz (5.1.1), hesap silme yok (5.1.1(v)), Apple ile Giriş yok (4.8), Geri Yükle / Kullanım Koşulları / Gizlilik bağlantısı olmayan ödeme ekranı (3.1.1, 3.1.2), dış ödeme (3.1.3), uzak adres yükleyen Capacitor kabuğu (4.2), uzaktan bayrak ve kapalı özellik (2.5.19), canlı güncelleme ve `eval` (2.5.2), ATT'siz izleme SDK'sı (5.1.2), `PrivacyInfo.xcprivacy` eksik, ilk açılışta puan isteği (5.6.1), açılış ekranı tanımı yok, web çıktısına sızan sır dosyası, şablon paket kimliği ve adı. ENGEL varsa çıkış kodu 1. Hatalı ve temiz iki sahte projeyle `tara.test.mjs` (vitest).
- `reference/rules.md`: Apple'ın 16 Ekim 2026 metnine göre madde → ne ister → nasıl bakılır (2.5.19 yeni, 3.1.1(a) ABD istisnası). `rejection-recovery.md`, `spam-4-3.md`, `assets/review-note.md` şablonu da eklendi.
- `hooks/session-brief.sh`: haftalık tur hatırlatması `git log --since=<tarih>` ile sayıyordu; git yalın tarihi günün o anki saatiyle okuduğu için test sabah 09:00'dan önce kırılıyordu. Sınır artık tur gününün sonu (`<tarih> 23:59:59`).
- `game-dev`: mağaza satırı bu skill'e bağlandı; `mobile-stores.md`deki 4.7 açıklaması güncel metne göre düzeltildi (4.7 artık dışarıdan yüklenen mini oyunları kapsıyor, paket içi kuralı 4.2'den geliyor), 2.5.19 satırı eklendi.

### CI dakikası tasarrufu — 2026-12-12

- GitHub Actions dakikasının %90'ı gitmişti (2.000'de 1.805). Testler azaltılmadı; boşa koşu azaltıldı.
- `ci.yml`: taslak PR'da koşmaz ("Ready for review" ile koşar), aynı dalda yeni push eski koşuyu iptal eder, her işte `timeout-minutes`. Önce Ecosystem Health koşar; `scripts/ci-changes.sh` değişen dosyalara bakıp Storybook, Agentic, Anatomy ve Quality işlerinden yalnız etkilenenleri açar (yalnız belge değişince hiçbiri; iş akışı, kilit ya da `.nvmrc` değişince hepsi).
- Şablon CI'ları (`nextjs-fullstack`, `landing`): taslak PR atlanır, belge değişikliğinde koşmaz (`paths-ignore`), `timeout-minutes: 15`.
- Yeni kural `machine/rules/ci.md` (`.github/workflows/**`): depo başına tek iş akışı ve tek şekil, yeni test mevcut işe girer, tutumluluk ayarları, push düzeni.
- Global CLAUDE.md, şablon `AGENTS.md` ve oyun CLAUDE.md şablonu: kontroller push'tan önce yerelde, iş bitince tek push (PR başına tek koşu), az ve büyük PR.

### Kırmızı CI e-postaları: tarama ve önleme — 2026-12-11

- `release.yml`: yayın yalnız `main`deki commit'ten; elle tetikleme başka daldan, etiket `main`de olmayan commit'ten ilk adımda durur (mistakes.md #136).
- Yeni skill `machine/skills/ci-failure/`: kırmızı GitHub Actions / Vercel koşusunun günlüğünü `gh api` ile okur, altı sınıftan birine koyar, düzeltir ve önleyici kuralı projeye yazar.
- Global CLAUDE.md → Commit ve Push: "Kırmızı CI e-postası gelmesin" kuralı (CI'ın yerel aynası, yarım iş push'u yok, ajan dallarında Vercel önizlemesi kapalı). mistakes.md #137.

### Oyun geliştirme sistemi — 2026-12-11

- Yeni skill `machine/skills/game-dev/`: oyuna göre altı karar (çekirdek, görüntü, fizik, ağ, veri, mobil), kurma sırası, premium his çıtası, bitti listesi. On üç başvuru dosyası: keşif ve karar, oyun döngüsü, his ve cila (platformer sabitleri, kamera, ses, titreşim), araç fiziği, girdi ve dokunmatik, menü ve HUD, veri ve skor, çok oyunculu, mobil mağaza (Capacitor 8, App Store ve Google Play kuralları), Vercel yayını, test ve ajan QA, proje CLAUDE.md'si, çalma haritası (ihtiyaç → kendi oyunumuzda depo ve dosya).
- Yeni komut `/new-game`: araştır → karar ver (`docs/GAME.md`) → `nextjs-fullstack` + oyun iskeleti → CLAUDE.md → ilk oynanabilir sahne.
- Web + mobil iskelet (`game-dev/assets/scaffold/`): `CAPACITOR_BUILD` dallı `next.config.ts` (`*.web.ts` mobil derlemeye girmez), `capacitor.config.ts`, `lib/platform.ts` (titreşim, kayıt, geri tuşu, duraklatma), izlemeli göç betiği, `vercel.json`. Oyun projesi CLAUDE.md şablonu `assets/CLAUDE.game.md`.
- Yeni parçalar `snippets/game/`: `fixed-step.ts`, `feel.ts`, `seeded.ts` (testli).
- Yeni kural `machine/rules/game.md` (`game/**`, `sim.ts`): DOM'suz belirlenimci sim, sabit adım, olay akışı, sıcak döngüde ayırma yok.
- Karar kaydı `knowledge/decisions.md` → "Oyun Geliştirme Sistemi"; kaynaklar `knowledge/references.md`.

### Görsel revizyon: degrade kartları ve katalog sayfaları — 2026-12-11

- Işıltı degradeleri yeniden çizildi: ipek kıvrımlı yüzey (tepe ve çukur), ikinci kıvrım ve üçüncü şerit, ışık ve derin köşe; yeni `sheen-grain` yardımcısı (SVG gren, `::after`, üç CSS dosyasında aynı, `contract.test.ts` denetler).
- `PalettePoster`: iki bölgeli mürekkep (üst satır `inkTop`, alt `ink`), mono sıra numarası, büyük başlık, `portrait` ve `landscape` biçimi, gren varsayılan açık. "Tema/Işıltı Degradeleri" iki yatay + üç dikey afiş ve "Kullanımda" bölümüyle (kapak görseli, boş durum, etkinlik bileti).
- Ölçülü tasarım denetiminin (64 ekran) düzeltmeleri: Degrade ve Ufuk paletleri Işıltı kart diliyle, Vitrin kartlarında canlı önizleme, giriş sayfalarında tek başlık ölçeği ve tek birincil eylem görünümü, Landing hikayelerinde yer tutucu yerine uydurma marka, Tanıtım akışında okunur altyazı ve telefonda içeriği örtmeyen bölüm çipi, Pusula gecikme panelinde gerilen satırlar yerine üstte özet bandı, Gece Stüdyosu'nda kahraman altındaki dikiş, örnek sayfalarda Title Case. Örnek sayfa açıklamalarında referans site adı geçmiyor.
- `rounded-3xl` ölçekte yok (köşeler kare çiziliyordu): dört dosyada `rounded-2xl`.

### Işıltı turu: degrade afişleri ve gece stüdyosu — 2026-12-10

- Yeni degrade ailesi `bg-sheen-*` (`@ahmetakyapi/theme` 3.2.0): `ember`, `mist`, `lagoon`, `mint`, `dawn`. Köşeden yayılan ışık, kenarda ince kıvrım çizgisi, karşı köşe koyu; dört duraklı, yazı rengi ve kontrastı `tokens.ts` → `sheens` aynasında, `tests/contract.test.ts` üç CSS dosyasının eşliğini ve kontrastı denetler. Rehber `knowledge/gradient-palettes.md`, Storybook "Tema/Işıltı Degradeleri".
- Altı yeni bileşen (kit 201 → 207, `@ahmetakyapi/ui` 3.5.0): `eclipse-horizon` (ufka eğilen tutulma halkası, yıldızlı koyu bant), `flank-showcase` (ortada cihaz, iki yanda üçer hizmet kartı), `case-study-card` (sonuç başlıklı vaka kartı, ölçü şeridi, yelpaze ekranlar), `iso-grid` (eşölçülü karo ağı, merkez düğüm ve akış çizgileri), `showcase-strip` (degrade panellerle yatay vitrin), `swatch-list` (kopyalanan renk hapları ve `PalettePoster`). Pusula ve Her Şey Bir Arada'da.
- Yeni tasarım yönü `gece-studyo` (`knowledge/design-directions.md`) ve örnek sayfa "Ekranlar/Örnek Sayfalar/Gece Stüdyosu" (uydurma marka, bütün sayılar ÖRNEK rozetli).
- `ThemeScope` düzeltmesi: iç içe kuraldan sonra bildirilen kök değişkenler (`--overlay`) koyu kapsamda kopyalanmıyordu, karolar beyaz kalıyordu.
- `/theme`, `/new-project`, `/harvest` (boş yakalamada yeniden dene, görsel referanstan token ailesi), `frontend-agent`, `motion-design` skill'i, `guides/02`, `guides/10`, `rules/design-tokens.md` yeni aileyi ve bileşenleri anar; karar kaydı `knowledge/decisions.md`.

### Marka özü — 2026-12-09

- `guides/00` § 6 "Marka Özü": çizimden önce tek marka cümlesi (yalnız olgularla), sesli söylenebilen simge (16 px'te seçilir), rakiplerin sahip olmadığı renk, dört hazır marka kalıbı (zanaatkâr, girişim, monogram, lüks; üç özellik örtüşürse cümleye dön), işi bilmeyen oturumla kör test.
- `KICKOFF.template.md` → "Marka Cümlesi"; `strategist` § 3a ve rakip renkleri tablosu; `/review-ui` § 9; `guides/08` yayın listesi; `design-tokens` slop tablosu.

### Renk ölçüsü — 2026-12-09

- `guides/00` § 5 "Renk Ölçüsü": yüzeylerin çoğu nötr (kaba 60/30/10), tek tıklanabilir renk, gri ton testi, yeni ton yerine aile basamağı, beş durum, rengi yerinde yargılama, renkli gölge ve koyu temada sakinleşen parlak ton. Numaralı 10 basamaklı ölçek ve renkli sistem nötrleri bilerek alınmadı (`decisions.md`).
- `scan:responsive`: `GRI-TON` ölçümü (renkli dolgulu buton zemininden gri tonda < 2:1) ve `--grayscale` (gri tonlu ekran görüntüsü eşi).
- `slop-scan` kural 27: başlık birincil renkte (tıklanabilir renk süs olarak); testli.
- `/review-ui` § 2 ve § 5, `design-reviewer` Renk ve Tema ekseni, `verification.md` aynı maddelerle.

### Sayfa sonu ve afiş turu, ilk ekran kuralları — 2026-12-08

- Beş yeni bileşen (kit 196 → 201, `@ahmetakyapi/ui` 3.4.0): `site-footer` (marka + sütunlar + telif; isteğe kapanış eylemi, kesik çizgili ızgara, sayfa zeminine solan sahne), `ask-ai-row` (ürün hakkında hazır soruyu siteyi kaynak göstererek asistanda açar), `framed-hero` (sayfa kenarından içeride pencere gibi ilk ekran), `type-poster` (kabı kenardan kenara dolduran tek kelime; Türkçe büyük harfli künye), `duotone-image` (iki token rengine inen görsel, gravür tarama çizgisi; SVG filtresi, JavaScript yok). Hikayeler play testleriyle, Her Şey Bir Arada'da kuyular.
- `snippets/fonts` → `poster` preseti: Archivo (`wdth` 62-125, geniş kesim başlık, ₺ var) + Hanken Grotesk gövde; Türkçe glif testi woff2 cmap ile. `guides/09` tablosu ve geniş kesim kuralı.
- `rules/design-tokens.md` → "İlk Ekran ve Punto Disiplini": ilk ekranda `text-base` altı yok, içerik biçimleri kahramansız açılır, bölüm başına en çok üç punto, masaüstü kaydırılarak denetlenir, alt bilgi bitmiş görünür; AI-slop tablosuna iki yorgun palet. `/review-ui` kontrol listesi aynı maddelerle.

### Kişisel hafıza, ajan sınavı, haftalık öneri turu — 2026-12-07

- `machine/brain/`: `me.md` (kim, nasıl karar verir, sormadan yapılacaklar ve her zaman sorulacaklar), `voice.md` (sevilen ve reddedilen örnekler), `taste.md` (sevilen 5, nefret edilen 5, her zaman, asla, çıta, ret günlüğü), `facts.md` (projeler, kalıcı yayın izinleri). İlk üçü global `CLAUDE.md`den her oturumda içe aktarılır; `design-reviewer` ve `content-editor` işe bunlarla başlar.
- `/eval <ad> [iyilestir]` (22. komut) + `evals/` + `scripts/eval-check.mjs`: cevabı bilinen örnekler, betik kontrolü (yasak kalıp, sayı korunumu, uzunluk; öz-sınamalı), farklı modelden GEÇTİ/KALDI hakemi, saklı örnekler, tek dosyayı puan artarsa commit'leyen iyileştirme döngüsü. İlk eval: `content-editor` (8 + 3 örnek, üçte biri zor: uydurma tuzağı, iyi metne dokunmama, teknik terim).
- `/retro hafta` (kapsam son turdan bugüne; yalnız `knowledge/proposed/` taslağı, onay bekler; `session-brief` hook'u öneri bekliyorsa ya da son turdan 7+ gün geçip iş biriktiyse oturum başında hatırlatır) ve `/retro inbox`; `knowledge/inbox.md` (gün içi not + can sıkıntısı listesi); `/evolve` haftalık hafıza temizliği ve eval tazeliği.
- Görev Tanımı'na `kacin` ve `sina` alanları; ROUTEMAP → devir notu; orkestrasyon kuralına "Skill Yazımı".
- health-check: brain dosyaları 80 satır tavanı, içe aktarma satırları, her eval'in öz-sınaması ve hedef dosyası.

### Canlı Karo turu: on yedi bileşen, ajanın okuduğu katalog — 2026-12-05

- Kütüphane (+17, hepsi kitte): `sortable-list`, `stateful-button`, `slide-confirm`, `magnetic`, `tilt-card`, `wheel-picker`, `multi-select`, `swipe-row`, `feedback-widget`, `burst`, `candlestick-chart`, `treemap-chart`, `uptime-bar`, `citations`, `context-meter`, `file-diff`, `voice-note`. Storybook → `yeni-t` hikayeleri (play + a11y), "Her Şey Bir Arada" kuyuları.
- `scripts/build-ui-registry.mjs` artık `storybook/public/llms.txt` üretir: bütün bileşenler kategori kategori, "ne zaman" cümlesi ve kurulum adresiyle; kodlama ajanı tek dosyadan seçer.
- **@ahmetakyapi/ui 3.3.0**: kit 179 → 196 bileşen (on yedi yeni bileşen pakette); `ui-v3.3.0` etiketiyle npm'e.
- `guides/10` → "Canlı Karo Turu: Dokunulan Denetimler" (ne zaman hangisi); `decisions.md` ve `references.md` tur kaydı.

### Açık Karo projesi dersleri, Nötr Masa yönü, duyarlılık taraması — 2026-12-05

- Yön kataloğu: on dördüncü yön `notr-masa` (kayıt merkezli iş uygulaması: gri zeminde kâğıt yüzey, tek nötr vurgu, sabit özellik panelli kayıt ayrıntısı, komut penceresi, yan panel, bölünmüş giriş). Seçim matrisine "Kendiliğinden karar": strategist cevapları fikirden çıkarır ve bir adayı Önerilen diye işaretler.
- Storybook → Örnek Sayfalar/Kayıt Masası (`sample-record-desk`): liste, kayıt ayrıntısı, komut penceresi, yan panel, görünüm penceresi ve giriş ekranı (uydurma veri, proje adı yok). Yeni bileşen yok; var olanlara ek özellik.
- Kütüphane: `app-shell` (`density="compact"`, `header` yuvası, katlanır menü grubu), `data-table` (`grid`, `footer`, `rowHeader`), `command-palette` (`filters`, `numbered`, satır eylemi), `key-value-list` (`layout="property"`, ikon), `stat` (`badge`, `note`). `signal-hub` bağlantı çizgileri gerilmiş SVG'de kırık çiziliyordu, düzeltildi.
- `scripts/responsive-scan.mjs` (`npm run scan:responsive`): çalışan sitede genişlik × tema taraması; `design-reviewer`, `/review-ui` ve yayın kontrol listesine bağlı.
- `mistakes.md` #128-134 (önizleme hedeflemesi, eksik veride sessiz ayar, tarama yanlış alarmı, telefon üst çubuğu, buton rengi tutarlılığı, ezilen menü butonu); `patterns.md` panel ve önizleme desenleri; `rules/live-preview.md` Gate listesine dört madde.
- `knowledge/themes/taybot.md`; eski dört tur `knowledge/archive/patterns-2026-11.md`ye taşındı.

### Degrade paletleri, görsel kurulum anlatısı, paket sürümleri — 2026-11-30

- Tema: yirmi degrade paleti (`bg-gradient-aurora-night` … `bg-gradient-midnight-bloom`), beş durak (0/25/50/75/100 %, 180°), ruh hali etiketi (Gece, Sıcak, Sakin, Pastel, Serin, Toprak, Neon, Cesur, Nötr, Zarif, Derin, Mücevher, Canlı); JS aynası `gradientPalettes` + `gradientMoods`, metin rengi `ink` / `inkTop` / `inkBottom`. Üç CSS dosyasında aynı; sözleşme testi eşitliği ve kontrastı (başlık ≥ 3, küçük metin ≥ 4.5) ölçer.
- Storybook → Tema → Degrade Paletleri: durak şeritli dikey kartlar, ruh haline göre süzgeç, canlı örnek, kod, ajan görev metni. Ufuk Degradeleri sayfası ikonlu ve yayvan şeritli.
- `knowledge/gradient-palettes.md`: ruh hali → palet tablosu ve ajan tarifi; `/theme degrade <ad|ruh hali>`, `/new-project` (DESIGN.md `gradient`), frontend ajanı ve `motion-design` skill'i buradan okur.
- Kurulum anlatısı görsel: yol kartları (ikon karosu, süre, Önerilen), zaman çizelgesi adımları (kod sağda, metin solda), ufuk bantlı bölüm başı, ikonlu erişim karoları; Başlangıç'taki iki kurulum bölümü aynı dile geçti. Telefonda prop tablosu sayfayı yana taşırmaz.
- npm yayını token'sız: `.github/workflows/release.yml` (Trusted Publishing + provenance), `theme-v*` / `ui-v*` etiketiyle tetiklenir; kurulum CONTRIBUTING.md → "Paket Yayını". 3.1.0 / 3.2.0 npm'de (30 Kasım 2026).
- Paketler: `@ahmetakyapi/theme` 3.1.0 (ufuk degradeleri, degrade paletleri), `@ahmetakyapi/ui` 3.2.0 (179 bileşenlik kit).

### Ufuk degradeleri ve bileşen belgesinde kurulum rehberi — 2026-11-30

- Tema: sekiz ufuk degradesi (`bg-horizon-sunrise`, `-midnight`, `-faraday`, `-dusk`, `-fjord`, `-lavender`, `-dune`, `-deep-sea`), metin rengi `text-horizon-light` / `-dark`, JS aynası `horizons`; paket `theme.css` ve iki şablonun `globals.css`inde aynı, sözleşme testi eşitliği ve AA'yı ölçer. Storybook'ta Tema → Ufuk Degradeleri sayfası.
- Storybook bileşen belgesi: "Projeye Al" sekmeli tek komut (shadcn / dev-starter / Claude Code) + erişim bağlantıları; prop tablosunun altında "Kurulum ve Kullanım" (Yapay Zeka · Komutla · Elle sekmeleri, ajan görev metni, bütün dosyalar bağımlılık sırasıyla, içe aktarma satırı, örnek sayfa); sağda "Bu Sayfada" içindekiler.
- Başlangıç sayfası: "Başka Projeye Ekleme" (Yapay Zeka, shadcn, dev-starter aracı, npm paketi, elle).
- `registry.json` öğelerine `exports` (değer ve tip dışa aktarımları); `scripts/lib/ui-graph.mjs` → `parseExports`.

### Manzara turu: sahnede ürün, altı kahraman, on bir bileşen — 2026-11-28

- Kütüphane (Tanıtım): `query-demo` (ilk ekranda denenen sorgu şeridi, canlı istek satırı), `prompt-bar` (niyet çubuğu + kapsam çipleri), `edge-blur` (kenarları kademeli buğulu şerit), `offer-card` + `OfferRow` (görsel kartı), `folder-card` (kağıtları yükselen cam klasör), `card-fan` (yelpaze kartlar), `gloss-tile` + `GlossArc` (parlak ikon karosu), `device-frame` + `DeviceRow` (telefon çerçevesi), `frame-rails` + `RuledRow` (cetvel çizgili çerçeve).
- Kütüphane (Yapay Zeka): `workflow-trace` (bir işin adım adım izi + sonuç), `doc-extract` (belgeden alana çıkarma).
- `wallpaper`: dört yeni sahne (Sulu Boya Vadi, Çayır, Bulut Denizi, Zirvede Akşam); `peaks`, `treePts`, `cloudPuffs` yardımcıları.
- Landing şablonu: altı yeni kahraman (`gallery`, `framed`, `prompt`, `vista`, `flow`, `devices`; on dokuz düzen), `heroScenes` verisi, serif başlık (`.hero-serif`, Instrument Serif ön yüklemesiz), yarım ton maskesi (`.halftone-art`).
- `sergi` yönüne Manzara ekleri; `/reference` ve `/harvest` sahne dili notları.

### Şablonlar, kütüphane ve kalan boşluklar — 2026-11-27

- Landing menüsünün birincil eylemi `calm` kahraman seçilince koyu hap (`SiteHeader ctaVariant`); `DESIGN.template.md` yön listesinde `sakin-akis`; `agentic-chat` README'sinde onay ve araç kartları için Sakin Akış bileşenleri.

- Landing şablonuna `calm` hero (on üçüncü düzen); iki şablonda `Button variant="calm"` (koyu hap), `PageHeader` ve `PanelHeader` 500 ağırlık.
- Kütüphane: `badge variant="quiet"`, `chart-card source` (kaynak/tazelik satırı), `StatusText` (`status-icon`), değerler 500 ağırlık, takvim son tarih şeridi iki satır.
- Pusula: Görevler'de "Ekip Kararı" yanında Bağlı İş paneli, Bildirimler'de Özet kartı.

### Bütün ekranlar Sakin Akış'a geçti — 2026-11-27

- Pusula Tanıtım sayfası baştan: sakin iki tonlu kahraman, kendi kendine oynayan gelen kutusu, Ekranlar, Kişiselleştir (eski süsler gerçek özellik önizlemesi), SSS, sade kapanış.
- Pusula ekranları: gri kuyu, gölgesiz kartlar, koyu hap; Gelen Kutusu durumu `status-icon`, talepte asistan taslağı + onay şeridi; Ayarlar, Asistan, Raporlar, Giriş sakinleşti.
- Portal sayfaları: durum `StatusText` (şekil + metin), nötr ikon karoları, iki satırlık ölçü notları, yargı cümlesi grafik başlığı.
- Katalog: Tema/Sakin Akış Ritmi sayfası; Tema, Vitrin, Her Şey Bir Arada, Örnek sayfalar ve belge sayfaları sakin dilde; kenar çubuğu araması `/` ve Ctrl+K.
- Rehber, komut, agent, README ve bilgi tabanı yeni dille güncellendi; hikaye testleri 982/982.

### Canlı logo, etkileşimli başlık, ekran turu düzeltmeleri — 2026-11-27

- Kapak: logo katmanları birleşir, imleci izler, tıklayınca palet değişir; "On Palet" palet tayfıyla akar (tıkla: palet), "İki Tema" yarı açık yarı koyu hap (tıkla: tema).
- Ekran turu (84 hücre): Görevler ve Pano ızgara hataları, Tanıtım 390 taşması (`step-tabs` kök ızgarası), grafik balonu başlığa binmez (`stacked-bar-chart`), Portal koyu tema kontrastı, harita etiketleri okunur, Başlangıç ve Her Şey Bir Arada kahramanında degrade yerine ton, Raporlar ve Aboneler sakin dile geçti, Title Case düzeltmeleri.
- Storybook Tests yeşil: 981/981.

### Büyük kahraman, Portal Sakin Akış'a geçti, Storybook düzen koruması — 2026-11-27

- Kapak kahramanı büyüdü: iki tonlu dev başlık, büyük sayılar, geniş vitrinde okunur ürün ekranı.
- Portal: gri kuyu zemin, 16 px beyaz kartlar, koyu hap birincil eylem, sayfa girişi.
- Storybook: tek harf düzen kısayolları kapalı; düzen değişince "Düzeni Sıfırla" (Esc), açılışta varsayılan düzen.

### Sakin Akış turu: yeni yön, on beş bileşen, Kapak ve Portfolyo — 2026-11-27

- Yeni tasarım yönü `sakin-akis` (portfolyo, ekip sayfası, lab vitrini): ölçülen ritim, ürün ekranı dili, hareket tablosu; uiux, frontend, design-reviewer ve agentic-ui rolleri bu dile başvurur.
- Yeni bileşenler: `profile-intro`, `glide-link`, `shot-card` (`fit` ile ölçekli ürün ekranı), `shot-grid`, `scroll-focus`, `scroll-hide-bar`, `media-lightbox`, `like-button`, `note-card`, `demo-frame`, `ruler-toc`, `status-icon`, `phase-checklist`, `approval-card`, `tool-policy-list`.
- Kapak Sakin Akış diline geçti: profil açılışı, sekmeler, kendi kendine oynayan ürün ekranı sahneleri; Sergi kahramanı ayrı hikayede (OG görseli oradan).
- Pusula → Portfolyo örnek sayfası; "Her Şey Bir Arada"da yeni kuyular.

### Belge sayfaları, kenar çubuğu gecikmesi, bölge sıralaması — 2026-11-26

- Belge sayfası ana hikayeyi ikinci kez basmaz; önizlemede tam ekran boşluğu yok. Vitrin doğrudan açılır.
- `app-shell`: gözatma paneli 350 ms gecikmeyle kapanır.
- Portal: "Sayaç Stok" → "Envanter"; Pano'da zengin "Hedefe Göre Sıralama" kartı.

### Storybook: okunur adresler, sessiz açılış, kenar çubuğu şeridi — 2026-11-26

- Adresler `/portal/customers`, `/area-chart` biçiminde; eski `?path=` bağlantıları da çalışır.
- Portal ve Pusula'nın oynatma testleri yalnız test koşusunda (`testOnly`): açılışta ekran kendi kendine gezinmez.
- Kenar çubuğunda "Tümünü Daralt" ve "Kapat".

### Portal gezintisi: tablo kırpmaları, grafik etiketleri, ₺, yükleme ekranı — 2026-11-26

- Tek satırlı tablolarda tek harfe inen ikinci parçalar elendi (140 → 0); `kz-keep` sınıfı.
- `line-chart`, `area-chart`: x etiketleri container query ile grafiğin genişliğine göre.
- `kanban-board`: sütun alt sınırı 13rem; Pano'da ₺ simgesi gövde yazı tipinde.
- Storybook yükleme ekranı: ekran iskeleti, ışık süpürmesi, dolan çizgi.

### Portal: sağdan paneller, para kartı, Saha Okuma, Şebeke haritası — 2026-11-26

- `sheet`: yeni `size="xl"`; Portal panelleri sağdan açılır (alttan panel kaldırıldı).
- Pano: Vadesi Geçmiş Alacak kartı yeniden; harita kartı daraltıldı (`zoom`); "Haritayı Aç" çalışıyor.
- Saha Okuma: sıradaki durak, durak özeti, "Önceki" ipuçları, fotoğraf bölgesi.
- Şebeke ve Trafo topoğrafik haritaya geçti; tedarikçi ayrıntısına profil sütunu.
- `record-list` durum sütunu hizası, `policy-checks` satır ızgarası; Tahakkuk penceresi genişledi.

### Portal tek hiza, Aşama Akışı, Pano brifingi — 2026-11-26

- Portal tablolarında bütün sütunlar soldan başlar; ilk sütun dahil iki parçalı hücreler tek satır
- Yeni `stage-flow` (aşamalar yan yana, aradaki kayıp, en çok takılan aşama); Başvurular'da huni yerine; Pusula Raporlar → Talep Akışı
- Pano: tek brifing kartı (başlık + günün işleri + kısayollar) ve Vadesi Geçmiş Alacak spot kartı (dört sütunlu yaşlandırma); ölçü şeridi altı ölçü
- Portal → Harita Seçenekleri: kartografik bölge haritası, üç görünüm (topo, gece, kroki); seçilen topoğrafik görünüm Pano, Şebeke Durumu ve arıza ayrıntısında
- Tanıtım kahramanı: palet ışığı çapraz geçişi, harf dalgasında zıplama, harf dalgası gecikme hatası düzeltildi

### Sergi turu: sahne dili, altı bileşen, Tanıtım kahramanı, Portal — 2026-11-25

- Yeni: `art-mat` (ürünü boyalı/kareli/sulu boya zeminde sergileme; yırtık
  kenar, `crop`, kaydırınca daralan `scrollInset`), `section-heading`
  (+ `Eyebrow`), `step-tabs`, `feature-list`, `head-mark`, `signal-hub`
- Tanıtım kahramanı Fener → Sergi (iki tonlu dev başlık, kalem şeridi,
  mono sayılar, palet numunesi kartı, kareli kağıt paspartusunda vitrin)
- Örnek Sayfalar/Kahraman Sahneleri: Sergi, Boya Katmanı, Daralan Bant
- Portal: bütün tablolarda tek satırlı hücreler (ikinci parça yalnız artan
  yerde, kırpılır; yatay kayma yok), abone listesinde tek durum rozeti, Pano
  başlığında karşılama satırı; Şebeke Durumu haritasında trafo işaretleri,
  bölge değerleri ve ton açıklaması (`region-map`: `markers`, `showValues`,
  `legendTones`, `markerLegend`)
- Yeni kahraman ve hikaye metinlerinde Title Case
- Tanıtım kahramanı hareketli: harf harf açılış, kendini çizen parmak izi, sayan sayılar, palet degradeli "Palet", kartela destesi; telefon alt çubuğunda tekrar eden yol yok
- `head-mark`: `delay`
- Yeni `orb` (+ `OrbCarousel`); `art-mat` → `smear`; `Eyebrow` → `index`, `upper`; Örnek Sayfalar → Kart Vitrini (yedi kart); kahramanda spektrum vurgusu, harf harf palet renk dalgası ve aynı kartın on paletteki yelpazesi
- Tasarım yönü `sergi`; `machine/rules/design-skills.md` → Sahne Dili (yedi
  karar); `/review-ui` sahne ve satır yoğunluğu maddeleri

### reference-to-game skill'i — 2026-11-23

- `machine/skills/reference-to-game/`: referanstan (görsel, video, çizim, fikir) oynanabilir oyun;
  gokayfem/reference-to-game'den yalnız skill (MIT, sabit SHA `UPSTREAM.md`te), örnekler alınmadı

### Yönetim panosu turu: yedi yeni bileşen — 2026-11-22

- Yeni: `money` (ondalık sönük tutar), `key-value-list`, `contact-list`
  (tür etiketi + kopyala, güvenli `tel:`/`mailto:`/`https:` üretimi), `stamp`
  (karar damgası), `attention-list`, `workspace-switcher`, `detail-panel`
  (+ `DetailSection`)
- İyileştirme: `tabs` etiket yanında sayaç (`count`), `bar-list` sıra no,
  logo, ikinci ölçü ve işaretli değişim (`rank`, `leading`, `meta`, `delta`)
- Kayıt, shadcn öğeleri, paket kiti ve README görselleri yeniden üretildi;
  hikayeler `yeni-p/` altında (play + a11y)

### Tasarım yönü sistemi — 2026-11-21

- `knowledge/design-directions.md`: on tasarım yönü kataloğu + seçim matrisi;
  `knowledge/direction-log.md`: proje kaydı, son beş yön yeniden önerilmez
- `scripts/pick-direction.mjs` (`npm run direction`) + testi (`verify:direction`);
  health-check Knowledge Base kategorisi katalog ↔ kayıt ↔ komutları denetler
- `/kickoff` üç yön adayı sunar, `/new-project` seçimi `docs/DESIGN.md`
  frontmatter'ına işler; `/theme` palet yön ailesinden; şablon `CLAUDE.md`'lerinde
  "Yöne Göre Hero Seç" tablosu
- Başlıkta virgül yok: `slop-scan.sh` yeni kural (h1/h2 YÜKSEK, title alanı UYARI),
  `rules/design-tokens.md` Yazı Kuralları

### Landing: varsayılan hero yeniden tasarlandı — 2026-11-21

- `showcase` "tezgâh": iki tonlu başlık (problem soluk, çözüm net), tepeden ışıma
  + kıl çizgi ızgarası, alta solan canlı pano, panodaki talepten iki kenar notu;
  hero artık ilk ekranı aşmaz (önce 1100 px, şimdi ~870 px)

### Kasım 21 turu: 19 yeni bileşen ve örnek sayfalar — 2026-11-21

- Tanıtım: iki tonlu başlık, köşe etiketi, süzülen kartlar, odak yığını,
  özellik ve hikaye karoları, süreç rayı, istatistik şeridi, ufuk sahnesi
- Panel: yığılı sütun, sıradakiler, kritik yol grafiği, çentikli çubuk,
  entegrasyon kartı, izin ve gereken listeleri, kategori kartı, sistem durumu
- Storybook: Ekranlar → Örnek Sayfalar (sekiz sayfa); Pusula ve Amiral'a yerleşti
- Landing: 4 yeni hero (`atmosphere`, `floating`, `horizon`, `corner`); toplam on iki. Bileşenler şablona kopyalandı

### Tanıtım kahramanı: Fener — 2026-11-18

- On yedi yön denendi; seçilen Fener. Sahnede on altı farklı gerçek
  bileşen, dinlenirken renksiz ve soluk; fener imleci yumuşak gecikmeyle
  izler, değdiği yerde bileşenler renkleriyle belirir, imleç yoksa kendi
  dolaşır. Palet turu ve şeridi korundu. Önizleme kodu (`?hero=`) silindi
- Referanslar şeridi içerik alanında kayar (kenar çubuğuna kadar gitmez)

### Şapkasız yazım, insanca — 2026-11-18

- Bütün metinde şapka kalktı (hikaye, zeka, hala, kağıt); arama katlama ve
  glif genişliği tabloları korundu. Kayıt, kit ve README görselleri yenilendi
- `insanca` (Türkçe yazım skill'i) sabit commit'le bootstrap'a girdi;
  content-editor uzun metinde kullanır, eksik kalıplar ve "neyi bozmaz"
  listesi rol tanımına işlendi; uzun tire yayın metninde yok
- Tanıtım için yeni kahraman önizlemeleri (`?hero=f..l`, `h2`, `h3`);
  varsayılan değişmedi

### Tanıtım kahramanı: yüzen bileşenler ve canlı palet turu — 2026-11-18

- Beş yön denendi (kartela yelpazesi, renk şeritleri, karanlık sahne, yüzen
  bileşenler, kod ve görünüm); sahibi yüzen bileşenleri seçti
- Başlığın çevresinde altı gerçek bileşen numunesi (dosya adıyla), üç derinlik
  katmanı, imleçle kayma, merkezden saçılan giriş; numuneler çalışır
- Palet turu: on palet 3,6 sn'de bir kahramanı yeniden boyar (rol
  değişkenleri bölüme yerel), üstüne gelince önizler, tıklayınca bütün
  kataloğa geçer; durdur butonu, hareket azaltmada ve otomasyonda kapalı
- Kolaj kaydırmayla doğrulur; arama künyeye taşındı; ızgara zemin kalktı
- `build-og.mjs`: sayılar `data-og-counts`tan, kolaj çizim bitince çekilir

### Örnek veri denetimi — 2026-11-18

- Bileşenler rafının adı yeniden Tanıtım (Pazarlama geri alındı)
- Pusula: talebin metni bağlı siparişten hesaplanır (ürün, adet, KDV, adres);
  bornoz şikayeti havlu siparişine, Muğla adresi İstanbul'daki müşteriye
  bağlıydı. Acil işareti ve bildirimler "şimdi"den ileri gitmez; takvim ve
  pano talepleriyle eşleşir
- Kıyı Kahve: lot sırası 43 → 47 tek çizgide; fiyatlar kilo fiyatıyla
  (790 ₺/kg) tutarlı; Ekim kapanışı panoyla aynı (henüz kontrolde)
- Grafik hikayeleri: kart değeri = lejant/seri toplamı (saçılım, radar,
  alan, lejant, çubuk listesi), gün adları ve hafta sonu düşüşü takvimle
  aynı, "Yıl" görünümü son 12 tam ay; Tanıtım kolajında ciro ölçeği
  başlıkla tutarlı
- Çakışan sipariş numaraları, 2024'lü fatura no, acme yer tutucusu, telefon
  hane sayısı, Pazar'ı kapalı takvimde Pazar'ı içeren aralık düzeltildi

### Metin denetimi, kurgu adları, CI paritesi — 2026-11-18

- 59 bulguluk metin denetimi uygulandı: çift anlamlı ve birebir çeviri
  ifadeler, tutarsız şirket ve kişi adları, Title Case
- Kahve kurgusu: kavrulma, kavurucu, lot; marka her yerde Kıyı Kahve
- Pusula: ürün Pusula, şirket Lidya Tekstil A.Ş. (`PRODUCT` / `WORKSPACE`)
- Menü: Her Şey Bir Arada Vitrin'den önce; Bileşenler'deki raf adı Tanıtım kaldı
- `selection-bar`: siyah ters ada yerine beyaz yükselen ada
- `npm run ci:local`: CI'ın yerelde koşan adımları; slop kuralı Türkçe büyük
  harfi yakalar ve sınanır; health-check slop bulgusunda sessiz çökmez
- `mistakes.md #123`

### Tanıtım sayfası, paylaşım önizlemesi, terimler, huni — 2026-11-18

- Tanıtım (eski Kapak): ortalı başlık, gerçek bileşenlerden çalışan kolaj,
  üç sütunlu katalog haritası, 15 raf, dengeli palet bölümü
- Paylaşım: Open Graph + X kartı, `public/og.png` (`npm run og`), iOS ikonu,
  derleme sonrası başlık
- Terimler: düğme → buton, süzgeç → filtre, simge → ikon; slop taraması
  "düğme"yi yakalar; `guides/05` § 6 tablosu
- `funnel-chart`: tek renk, aşama adı ve değeri sütunda, adım dönüşümü, kayıp
  izi, `series`; `stage-bars`: tek renk, `series`
- Pusula: dönem renkleri tutarlı (bu dönem 1, önceki 2), "Web Mağaza Hunisi"
- Referanslar: her karta görsel (paylaşım görseli, GitHub, proje ekran
  görüntüsü, bölüm kapağı), başlıkta mozaik, Şerit / Izgara

### Tasarım denetimi düzeltmeleri — 2026-11-17

- 1024 px: Gelen Kutusu klasör ağacı yerine araç çubuğunda seçici, Kanal
  sütunu kapalı başlar; Takvim'in Bugün paneli haftanın üstünde
- Pusula: ekip panosu uygulama durumunda (rozet = başlık = pano); başlık
  eylemleri tek boy; Bildirimler açıklaması Title Case; koyu temada soluk ve
  gövde metni bir basamak açık; dokunmatikte 44 px hedefler
- Giriş: renkli paneldeki haplar beyaz dolgulu (AA), panel ekran boyu, bugünün
  özeti; `auth-card` beklemede soldurmaz
- Kapak: üst menü kalktı, raflarda birim, telefonda iki satır açıklama, arama
  kabuk dışında kabuğu açar; play'in palet beklemesi sağlam
- `morph-nav` yinelenen anahtar, `task-list` devre dışı "Ekle" gri, `toc-nav`
  dokunma hedefi
- Denetim raporu: `docs/review/storybook-2026-11-17.md`

### Şifresiz giriş ekranı — 2026-11-17

- `auth-card` → `method="link"`: e-postaya giriş bağlantısı, "Bağlantıyı
  Gönderdik" paneli (`sentTo`, `sentNote`, `sentAction`), "Başka Adres Kullan"
- Pusula giriş ekranı: şifre alanı yok (tarayıcı şifre kaydetmeyi sormaz);
  kayıtlı hesapla tek dokunuş + bağlantıyla giriş; geniş ekranda bugün
  bekleyen işleri gösteren renkli panel
- `mistakes.md #122`

### Katalog haritası, kenar çubuğu ve Pusula tutarlılığı — 2026-11-17

- Kapak: ilk ekranda katalog haritası (kenar çubuğunun üç bölümü, on bir
  kapı, sayılar hikaye dosyalarından), kabuğun aramasını açan arama kutusu,
  on üç bileşen rafı; numune föyü palet bölümünde
- Kenar çubuğu: "Örnek Tasarım" yerine Pusula, Desenler, Her Şey Bir Arada
  ve Arşiv üst düzeyde; sekiz bileşen doğru rafa; üst bölüm varyantları
  Türkçe; "+" ve "Show modified stories" gizli
- `kanban-board` → `onCardOpen`: tık / Enter kartı açar; Pusula Görevler'de
  kart ayrıntı paneli (taşı, tamamla), yaklaşan son tarihler de açar
- Pusula tanıtım kahramanı: koyulaştırılmış birincil zemin (iki temada AA),
  beyaz birincil eylem, demoya inen ikincil ve cam duyuru; duyuru destesi
  bölüm başlığının yanında
- Pusula: Takvim'in siyah butonu mavi `Button`; `INK` kalktı; play
  sonundaki odak halkası temizlenir
- Her Şey Bir Arada: eksik 12 bileşen kuyusuyla (kapsam 141/141)
- `mistakes.md` #120–121, `/harvest` kontrol listesine ikinci kapsam sayfası

### Dissolve, Allo, x6sense turu + gecikme kartı — 2026-11-17

- **Yeni bileşenler (139 → 141, kit 106 → 108):** `dissolve` (dağılarak
  çıkış), `quick-poll` (hızlı oylama).
- **Eklemeler:** `date-calendar` `markedDates`, `chat-composer` `look="halo"`.
- **Pusula:** Bildirimler'de sessize alınan satır dağılarak gider, Görevler'de
  Ekip Kararı, Takvim'de etkinlik noktaları, Asistan'da hale kutusu.
- **Gecikme kartı:** "3 sipariş" bağlamıyla ve iki özet satırıyla; satırlar
  kart genişliğine göre (1024 px kırılması düzeldi).

### Paylaşım paneli, bağlantı başlığı, tik ölçek — 2026-11-17

- **Yeni bileşenler (137 → 139, kit 104 → 106):** `share-panel`,
  `connection-hero`.
- **`meter` → `look="ticks"` + `series`:** kategori kırılımı için ince tik ölçek.
- **Pusula:** Raporlar'da rapor paylaşma penceresi, Bildirimler'de yeniden
  bağlama penceresi, Ayarlar'da kategoriye göre dosya alanı, Ekip Yükü tik ölçekte.

### Hizalama kuralı ve denetimi — 2026-11-17

- **Kural** (`rules/design-tokens.md`): alt alta tekrar eden satırlarda aynı
  türden öğe aynı sütunda; değişken metnin ardına rozet konmaz.
- **Denetim:** `storybook` → `npm run check:align` (Pusula × 1440/1024/390).
- **Düzeltilen:** Pano gecikme rozetleri, `task-list` öncelik çipi
  (`min-w-18`), Gelen Kutusu telefon listesi öncelik rozeti.

### Takvim: kart görünümü ve Bugün paneli — 2026-11-17

- **`week-calendar` → `variant="card"`** (geriye uyumlu): ikonlu gri kart,
  katılımcı yığını, Görüşmeye Katıl butonu (kısa kartta ikon), büyük gün
  numarası ve bugün çizgisi, saat dilimi etiketi, Tüm Gün satırı
  (`allDay`), `weekdaysOnly`; çakışan dar şeritte sade kart.
- **Pusula Takvim:** solda Bugün paneli (ay takvimi, gruplu Yapılacaklar +
  ekleme, Etkinlikler), sağda iş haftası; Son Tarih satırında ekip
  panosunun son tarihleri.

### Pusula koyu tema: katman merdiveni — 2026-11-17

- Kabuk → içerik karosu → kart → kart içi dört basamak (`#0c0c0d` →
  `#121214` → `#1c1c1e` → `#29292b`), kenar çizgisi %10; yalnız Pusula.
- Soluk metin `#949496` (kart içinde 4,80:1; önceki değer 4,21:1 ile AA
  altındaydı).

### Bildirimler sayfası ve kanal tablosu — 2026-11-16

- **Yeni bileşen (136 → 137, kit 103 → 104):** `channel-matrix`, olay ×
  kanal tercih tablosu; üç durumlu sütun kutusu, kilitli satır.
- **Pusula → Bildirimler:** sekmeli ve gün gün gruplu akış, satır içi
  eylemler (onaylanan satır yeşile döner, Geri Al butonlu bildirim), ⋯
  menüsü (okunma, erteleme, sessize alma), Teslimat ve Ertelenenler
  kartları, taslakla çalışan Tercihler paneli.
- **Tek bildirim kaydı:** zil kutusu, Bildirimler sayfası ve kenar çubuğu
  rozeti aynı listeyi okur; işlem bildirimleri akışa düşer.

### Storybook kenar çubuğu — 2026-11-16

- Üç bölüm (Başla · Kütüphane · Uygulamada) ve bölüm etiketleri; üst düzey
  öğelerde anlamlı çizgi ikonlar; Bileşenler alt grupları temelden
  karmaşığa sıralı; Başlangıç Kapak'ın altında.
- Türkçe kabuk: "Görsel Katalog", "Belge", "Ara"; iki hikaye adındaki kod
  değerleri ayıklandı.

### Yan panel anatomisi — 2026-11-16

- **`sheet.tsx`:** `icon` (başlıkta kimlik karosu), `status` (durum hapı),
  `footerStart` (yıkıcı eylem karşı kenarda), `size="lg"` (36rem ayrıntı
  paneli); yan panelde başlık bandı saç çizgisiyle ayrılır. Geriye uyumlu.
- **`hold-button.tsx`:** `hideHint` (ipucu yalnız ekran okuyucuda).
- **Pusula talep ayrıntısı** yeni anatomiyle: Genel / Olay Akışı sekmeleri,
  üç ölçü karosu (ilk yanıt hedef çizgili), büyük harfli bölüm etiketleri,
  kıl çizgili bilgi listesi, talebe özel bildirim anahtarları.

### Assetora turu: dört yeni davranış — 2026-11-16

- **Yeni bileşenler (133 → 136):** `record-list` (tablonun telefondaki
  kart hali), `filter-sheet` (sonuç sayılı filtre çekmecesi),
  `date-range-presets` (hazır aralık + özel aralık takvimi, `rangeOf`).
- **`area-chart` → `bands`:** kalıcı işaretli dönemler (tam boy sütun, iki
  serinin değer çipleri, tonlu eksen etiketi; ekran okuyucuda cümle ve
  canlı bölge).
- **Pusula:** Pano ciro grafiğinde en iyi/en zayıf gün; Gelen Kutusu'nda
  "Geldi" tarih filtresi, telefonda kart listesi ve filtre çekmecesi.
- **Kit 101 → 103** (`date-range-presets` popover'a bağlı, kitin dışında).
- **Bilgi tabanı:** `references.md`, `decisions.md` → "Assetora Turu",
  `guides/10` → Assetora Turu (ne zaman hangisi + desen notları).

### Pusula'ya kendi kimliği: Ingot turu — 2026-11-16

- **Örnek uygulamanın bütün sayfaları** (Pano, Gelen Kutusu, Görevler,
  Takvim, Asistan, Raporlar, Ayarlar) yeni ortak dille: ekmek kırıntılı üst
  çubuk + büyük başlık, mürekkep hap birincil buton, kıl halkalı beyaz
  kartlar, kart içinde gömük paneller, panoda tek kartlık ölçü şeridi,
  Gelen Kutusu'nda tek kart tablo, Raporlar'da nokta-çubuk ölçekli özetler.
- **Ürün kökünde grafik paleti** (`storybook/stories/showcase/pusula.css`):
  seriler paletin vurgusundan türer; genel `--chart-*` değişmedi.
- **Bilgi tabanı:** `references.md` (ingotui.com), `decisions.md` → "Ingot Turu".

### `/grill`: kodlamadan önce planı sorguya çek — 2026-11-15

- **Yeni komut (20 → 21):** `/grill [plan|story]`. Planı karar ağacına
  böler, her turda yalnız ön koşulu çözülmüş kararları önerilen cevapla
  sorar; koddan bulunabilecek bilgiyi kendisi arar, kararı kullanıcıya
  bırakır, sonucu story'nin Teknik Notlar'ına işler. Yöntem Matt Pocock'un
  `grilling` skill'inden (MIT); metin bizim.
- **Akışa bağlandı:** `rules/dev-cycle.md` → 2. Validate ve `/story` adım 2
  ORTA/BÜYÜK işte önerir; `/plan` belirsiz adımlarda önerir. Kendiliğinden
  her işte koşmaz.
- **Bilgi tabanı:** `references.md` § 4, `decisions.md` → "Sorgu Komutu".

### Scrolltide turu: dört yeni bileşen — 2026-11-11

- **Yeni (`snippets/ui`, 129 → 133; kit 97 → 101):** `mesh-gradient`
  (paletle dönen, görünümden çıkınca duran renk zemini; gren ve nokta
  ekranı), `morph-nav` (tek kabuğu paneller arasında esneyen menü +
  `MorphNavGrid`), `arc-carousel` (çember yayına dizili galeri; ok, klavye,
  sürükleme), `password-field` (yazdıkça kural listesi + dilimli güç çubuğu).
- **Storybook:** dört hikaye (`yeni-h`); Pusula'da Giriş üst menüsü,
  Ayarlar → Güvenlik'te yeni şifre, Tanıtım'da "Hazır Akışlar" galerisi ve
  renk zeminli kapanış.
- **Referans Arşivi sayfası:** raf artık içerik hizasından başlıyor
  (masaüstünde üç kart, sağda sıradakinin kenarı); eskiden ilk kart ortaya
  oturuyor, geniş ekranda solda yarım ekran boşluk kalıyordu. Oklar kartların
  üstünden denetim satırına; Elenenler'de uzun adlar iki satırda kesilir,
  kapakta sitenin kendi paylaşım görseli (yoksa elenen şeyin baş harfleri).
  Aynı siteye ait elenen satırlar birleşti (scrolltide, bencho, easyui,
  meetribbon): Elenenler 21 → 13 kart, her site bir kez.
- **Bilgi tabanı:** `decisions.md` → "Scrolltide Turu", `references.md`
  (satır + alınmayanlar), `guides/10` seçim ve desen notları.

### Görsel tur: Storybook kapağı, README yüzü — 2026-11-10

- **Kapak yeniden tasarlandı**: paletin numune föyü (rol renkleri ve WCAG
  formülüyle render anında ölçülen kontrast seçili paletle döner), tek sırada
  on palet numunesi, sayı defteri (hepsi türetilir), içinde canlı parça
  taşıyan dört kapı kartı, giriş koreografisi ve bölüm Reveal'leri.
  Sayfa niteliğindeki hikayelerde eklenti paneli kendiliğinden kapanır;
  sidebar markasına üç çubuklu işaret.
- **Düzeltme**: kapak açılışta aşağı kaymış geliyordu (play `userEvent` →
  `fireEvent`); bileşen belgelerinde "Projeye Al" üstündeki boşluk; Her Şey
  Bir Arada'da 390 px taşmaları (seçim çubuğu, puan, sekme birimi, el yazısı
  ok, tema karşılaştırma, kurulum kodu).
- `area-chart`, `line-chart`: telefonda son iki x etiketi bitişiyordu.
- **Pusula Tanıtım**: Title Case, tek başlık ölçeği, rafı gösteren el notu,
  kapanış bölümü ve alt bilgi.
- **README görselleri**: palet panosu 4 palete göre yazılmıştı, 10 paletle 6'sı
  tuvalden taşıyordu; pano ve afiş palet sayısından bağımsız yeniden çizildi,
  sayılar sayıldıkları yolla, hareket panosu ortak ms ekseninde.
- Landing: `hero-display` alt sınırı 2,8rem.

### Ajan Katmanı Denetimi (2026-11-10)

- **hooks:** commit konusu çapalı okunuyor (`hook_commit_subject`): gövdede `feat:` geçen biçimsiz mesaj artık uyarı alıyor, `docs: prefix: …` sahte BUGFIX uyarısı almıyor, `feat(ui)!:` tanınıyor. `hotfix` tip listesinden çıktı (triage sınıfı; commit `fix(...)`).
- **hooks:** `hooks/git-pre-commit.sh` — Claude Code dışındaki commit'ler (terminal, başka asistan) aynı Gate ve sır taramasından geçer; proje kökünde `--install`.
- **hooks:** jq'suz makinede Türkçe gerekçe `\u` kaçışlı basılıyordu (`ensure_ascii=False`).
- **şablonlar:** `~/dev-starter` yoksa SessionStart "hook'lar KAPALI" uyarısını bağlama basar (önceden tek söz etmeden kapanıyordu).
- **ayarlar:** `permissions.ask` — zorla push, `vercel --prod`, `npm publish` her modda onay ister. Düz `git push` listede yok.
- **bootstrap:** `/harvest` ve `/evolve` başka projelere bağlanmıyor (`REPO_ONLY_COMMANDS`); depodan silinen komut/agent bağlantıları temizleniyor.
- **gate:** Pass 3 stage'lenmemiş ve izlenmeyen dosyaları da tarıyor (önceden commit öncesi boş listeyi temiz sayıyordu); Pass 7 projede var olan komutları çalıştırıyor.
- **subagent'lar:** strategist wrapper'ı inceltildi ve PRODUCT taslağına izin veriyor; design-reviewer Playwright MCP'yi ve bulut Playwright betiğini kullanabiliyor; gate/frontend/backend/deploy rol dosyalarında çağrılamayan komut tabloları yerine Girdi/Çıktı/Bitti tanımı ve doğrudan komutlar; deploy rolünden `vercel-build` içinde migration önerisi kalktı.
- **komutlar:** `/kickoff` soru turu ve yazım sahibi netleşti; `/release` yalnız sürüm dosyalarını stage'liyor; `/new-project` rsync'siz ortamda çalışıyor ve git kancasını kuruyor; sekiz komut ve CONTRIBUTING Türkçe karakterle; her komut bir çıktı biçimiyle bitiyor.
- **belgeler:** "commitle = push" ile "onaysız deploy yok" önceliği yazıldı; worktree ile paralel çalışmanın sırası (`phases/development.md`); ST/DR/CE/AG bağlam satırları; Linux ve bulut oturumu kurulumu.
- **health-check:** 159 → 166 kontrol (wrapper, komut, yol, skill, commit tipi, ayar sözleşmeleri; 11 negatif testle doğrulandı). **test-hooks:** 95 → 111.

### Bağlam dosyaları: kısa CLAUDE.md, yol kapsamlı kurallar — 2026-11-08

Claude Code'un güncel resmi önerilerine göre (`knowledge/decisions.md` →
"Bağlam Dosyaları"; eski → yeni yer tablosu orada).

#### Değişti

- **Kök `CLAUDE.md` 526 → 169 satır**, **global `machine/CLAUDE.md` 324 →
  183 satır (17,3 → 9,0 KB)**, şablon `CLAUDE.md`leri 228 → 160 ve
  213 → 135. Kural kaybolmadı; ayrıntı yol kapsamlı kurallara ve
  `docs/ECOSYSTEM.md`ye taşındı.
- **Subagent wrapper'ları**: `model: inherit`, `color`, kod yazmayan
  rollerde `disallowedTools`; açıklamalar "ne zaman"ı söylüyor (otomatik
  devir için "PROAKTİF"); gövde rol dosyasını ve okuma listesini ilk turda
  paralel açtırıyor.
- **Hook'lar**: iki commit hook'u handler düzeyinde `"if": "Bash(git *)"`
  ile süzülüyor (her Bash çağrısında iki süreç açılmıyor); proje ve
  şablon ayarları aynı.
- `/deploy` ve `/release`: `disable-model-invocation: true`.
- health-check: CLAUDE.md tavanı 520 → 200 ve üç dosya daha (global, iki
  şablon); şablonların ortak dosyalarına üç kural dosyası.

#### Eklendi

- `machine/rules/` (5 yol kapsamlı global kural) → bootstrap
  `~/.claude/rules/dev-starter/`e bağlıyor.
- `.claude/rules/` (hooks, verification, packages, orchestration) ve
  şablonlarda `.claude/rules/` (tokens, motion, figures + scene / feed).
- `docs/ECOSYSTEM.md`: tam dizin ağacı, faz ayrıntısı, komut örnekleri.
- bootstrap kullanıcı ayarına `Read(~/dev-starter/**)` ekliyor (subagent
  rol dosyasını proje dışından okurken izin istemine düşmesin); başka izne
  dokunmuyor, önce yedekliyor.
- Proje ve şablon ayarlarında sır dosyası `Read` yasağı (`.env`,
  `.env.local`, `.env.*.local`, `.env.production`; `.env.example` açık).
- health-check: kural dosyalarında `paths:` frontmatter'ı, bootstrap'ın
  kural/izin adımları, wrapper frontmatter'ı (name, description, model),
  ayarlarda `.env` yasağı + `if` filtresi + çapasız regex matcher denetimi.

### cinecode: kodla film stüdyosu — 2026-11-07

#### Eklendi

- **cinecode skill'i** (sarpstar/cinecode, MIT): `machine/bootstrap.sh`
  `CINECODE_REF` sabit commit'ine kurar. MP4 teslim edilen kısa film, reklam,
  müzik videosu onunla; iş bölümü `motion-film` § 1b (skill 1.5.0).
- health-check `CINECODE_REF`'in 40 haneli sha olduğunu denetler.

#### Değişti

- bootstrap'te sabit commit'li dış skill kurulumu ortak `pinned_skill`
  fonksiyonu oldu (anatomy ve cinecode aynı yoldan; davranış aynı).
### Offscreen turu (ilk /harvest): 3 bileşen, duvar kağıtları — 2026-11-07

- `wallpaper`: 8 illüstrasyon duvar kağıdı (gün batımı tepeleri, altın saat,
  lagün, şafak dağları, kutup ışığı, ipek, gece ağı, kağıt katmanları), elle
  seçilmiş renk setleri; `downloadWallpaper()` ile PNG (2880×1800, 1290×2796).
  Storybook → Tanıtım/Duvar Kağıdı'nda indirme butonları.
- `drift-columns`: zıt yönde sonsuz süzülen görsel sütunları (yalnız CSS).
- `notice-deck`: köşede dönen duyuru destesi, "2/3" sayaç, durdurulabilir.
- Pusula Tanıtım Sayfası: demo masaüstünün arkasında duvar kağıdı, duvar
  kağıdı galerisi bölümü, duyuru destesi. Kit 94 → 97, katalog 129.
- `/harvest` komutu, slop-scan 25 (sahte kıtlık), `/reference`, `/review-ui`
  § 9, `/new-project` ve strategist'e Ribbon dersleri.

### Ribbon turu: Tanıtım grubu, 8 bileşen — 2026-11-07

Referans meetribbon.app; görsel dil ve davranış ölçüldü, kod ve görsel
alınmadı (`knowledge/decisions.md` → "Ribbon Turu").

#### Eklendi

- **Tanıtım** (8 bileşen, hepsi pakette): `liquid-glass` (görsel zemin
  üstünde SVG bükülmeli cam buton; bükülme yalnız Chromium, öteki
  tarayıcıda buğu + kenar), `blur-in` (kahraman başlığı sözcük sözcük
  buğudan netleşir; CSS, JS beklemez; `<em>` vurgu tek parça), `hand-callout`
  (el yazısı not + çizilerek gelen ok), `app-window` + `WindowStrip`
  (token'la çizilmiş pencere maketi), `dock` (komşuları da büyüyen raf,
  yalnız CSS), `docking-nav` (kaydırınca üst kenara oturan opak hap menü),
  `corner-mascot` (gözleri imleci izleyen köşe maskotu, `role="status"`
  balon), `trust-line` (eylemin altında en çok üç güvence).
- **Font**: `snippets/fonts/fonts.ts` → isteğe bağlı `handFont` (Caveat,
  `--font-hand-face`), `theme-fonts.css` → `--font-hand`. Türkçe glifleri
  ve ₺ cmap'ten doğrulandı (`guides/09` § 2).
- **Storybook**: "Bileşenler/Tanıtım" grubu (8 sayfa, 18 hikaye) ve Pusula
  → **Tanıtım Sayfası**: sekizinin birlikte çalıştığı, dock'tan seçilen
  pencerenin şeritte odağa geldiği canlı örnek (`play` testli). Hikaye
  sayısı 728 → 746.
- **@ahmetakyapi/ui**: kit 86 → 94 bileşen (sürüm artışı `/release`e bırakıldı).
- **guides/10** § 4 "Ribbon Turu", **knowledge/references.md** (alınan ve
  alınmayan), **knowledge/decisions.md** (strateji dersleri: deneme yerine
  canlı demo, güvence tıklamanın dibinde, tek oyunbaz öğe, karşılaştırma SEO'su).

#### Not

- Bileşen Kapsamı 129/129 ve "Her Şey Bir Arada" 129/129: Secki turunun 17
  bileşeni Pusula'ya (asistan adım akışı, ayarlar, gelen kutusu, raporlar,
  giriş, görevler, tanıtım), Tanıtım grubu amiral sayfaya yerleşti.

### Secki turu: 17 bileşen, paket kiti, Storybook kabuğu — 2026-11-06

Referans secki.dev (332 bağlantı) ve patterncraft.fun; davranış öğrenildi, kod
alınmadı (`knowledge/decisions.md` → "Secki Turu").

#### Eklendi

- **Hareket ve Doku** (13 bileşen): `border-beam` (çalışan kartın
  çerçevesinde ışık), `slot-text` (harfleri yuvarlanan etiket),
  `scramble-text`, `animated-icon` (anlamına uygun ikon hareketi),
  `morph-icon` (menü ↔ kapat, oynat ↔ duraklat), `pixel-loader`, `terminal`
  (kurulum akışı, döngüsüz), `dial` (270° kadran, `role="slider"`),
  `book-cover` (3B kitap), `pattern-bg` (35 token'lı zemin: desen + solma +
  ışık), `halftone-image` (nokta / kare / ASCII), `mark-annotate` (kalem
  vurgusu), `expandable-card` (karttan pencereye paylaşılan öğe geçişi).
- **Yapay Zeka** (4 bileşen): `thinking-orb`, `tool-call` (durum, süre,
  girdi/çıktı, onay yuvası), `reasoning` ("6 sn düşündü"), `stream-text`
  (yalnız yeni sözcük belirir).
- **@ahmetakyapi/ui 3.1.0**: 86 bileşenlik kit, `snippets/ui`dan üretilir
  (`npm run kit:ui`, CI'da `verify:kit`). `lucide-react` peer bağımlılık.
  **@ahmetakyapi/theme 3.0.0** npm'e ilk kez çıktı.
- **Storybook**: Kapak sayfası (palet karoları bütün arayüzü döndürür),
  Desen Kütüphanesi (kategori, arama, Önizle, Kopyala, favoriler), yönetici
  teması `tokens.ts`ten açık + koyu, kabuk tema ve paleti izler, belge sayfası
  koyu temada da koyu ve `lang="tr"`, "Yeni" rozetleri, favicon, Schibsted
  Grotesk display rolü. Storybook'un tanıtım kartları kapalı.
- **slop-scan**: sekiz yeni kalıp (ham palet rengi, derlenmeyen dinamik sınıf,
  yapıştırmayı engelleme, `h-screen`, SVG'de sabit renk, hover'da keyframe,
  sessizsiz otomatik video, kalıcı `will-change`); 27 davranış testi.
- **guides/04 § 15**: frekans kapısı, hareketin tek kanal olmaması, keyframe
  yerine geçiş, ikon çizgisi ağırlığı; dış kaynakların bizden ayrıldığı beş
  nokta "Açık kararlar"da.

### EasyUI turu: seçim çubuğu, bölünmüş buton, ürün turu, içindekiler — 2026-11-04

Referans easyui.site (davranış öğrenildi, kod alınmadı; `knowledge/decisions.md` → "EasyUI Turu").

#### Eklendi

- **`selection-bar`**: satır seçilince alttan yükselen ters ada (toolbar,
  ← →, Escape); Pusula Gelen'de onay kutusu sütunu + Bana Ata / Çözüldü /
  Arşivle, tek bildirim ve tek Geri Al.
- **`split-button`**: ana eylem + ▾ aynı işin biçimleri; Pusula Raporlar →
  CSV / Excel / PDF.
- **`product-tour`**: hedefi açıkta bırakan karartma, diyalog kart, ← →,
  Escape, odak dönüşü, telefonda alta yaslı; Pusula Pano → Tanıtım Turu.
- **`toc-nav`**: yapışkan içindekiler, etkin bölüm, okuma ilerlemesi;
  Pusula Ayarlar'ın on bir bölümü.

#### Değişti

- **`app-shell`**: masaüstünde kabuk ekran boyunda, kenar çubuğu yerinde,
  içerik karosu kendi içinde kayar (önce karo kaydırma kabıydı ama kaymıyordu,
  `sticky` öğeler bozuluyordu); telefonda pencere kayar.
- Pusula'daki kurgusal firma adı (Kervan Tekstil) kaldırıldı: çalışma alanı
  doğrudan **Pusula**, adresler `pusula.app`.

### Referans arşivi: ortalanmış kart sahnesi — 2026-11-04

- Sayfa yeniden tasarlandı: etkin kart ortada ve tam boy, komşular iki
  yanda küçük ve görselleri soluk (kaydırmaya bağlı CSS, `view(inline)`;
  metin tam kontrastta kalır). Kapak sitenin kendi paylaşım görseli
  (og:image, bağlantıyla; yoksa baş harfli kapak), tarayıcı çerçevesinde.
  Oklar, noktalar, "02 / 07" sayacı, ← → Home End.
- Arşive **Kısaca** sütunu: kart yalnız tek satırlık özeti gösterir,
  ayrıntı markdown'da kalır.
- Telefonda kategori şeridi artık kendi içinde kayar (ortalanmış şerit
  soldan kesiliyordu).

### Referans arşivi sitede — 2026-11-04

- **Storybook → Örnek Tasarım/Referans Arşivi** (`/references`): arşiv
  kategori seçiciyle (Siteler, Galeriler, Elenenler, Kaynaklar, Belgeler,
  Projelerimiz) ve yan yana kaydırılan kartlarla; kategori değişince ray
  soluklaşarak yer değiştirir. Veri `knowledge/references.md`ten derleme
  anında okunur (`?raw` + küçük ayrıştırıcı), kopya yok: arşive eklenen
  satır sayfaya kendiliğinden düşer.

### Referans arşivi — 2026-11-04

#### Eklendi

- **`knowledge/references.md`**: geçmişte ve bugün referans alınan her dış
  kaynak tek listede, bağlantısıyla: incelenen siteler (Bencho, Wensity,
  Apple HIG, shojimac, Board turu, Açılış Zili), bölüm galerileri, elenenler ve
  nedeni, skill/kod kaynakları (ai-design-skills, taste-skill, anatomy,
  motion skill'leri), teknik belgeler, kendi projelerimiz. Her satırda ne
  alındığı ve kararın nerede yazılı olduğu.

#### Değişti

- `design-references.md` yeniden "yalnız tamamen ücretsiz galeri": kısmen
  ücretli Wensity ve Bencho satırları arşive taşındı. `uiux` rolü ve
  `/evolve` arşivi okur; CLAUDE.md'de "referans alınınca" kuralı.

### Bencho turu 2: tepkiler, saat cetveli, imza alanı — 2026-11-04

#### Eklendi

- **`reactions`**: ikonlu tepki hapları (emoji yok), `aria-pressed` + sayılı
  ad, ekle katmanı; Pusula talep detayında ekip tepkileri.
- **`time-scrubber`**: sabit ibre, akan cetvel; `role="slider"`, klavye,
  sürükleme, tekerlek; Pusula Ayarlar → Günlük Özet Saati.
- **`signature-pad`**: çizerek ya da yazarak imza, SVG değer, tema değişince
  yeniden çizim, Geri Al / Temizle; Pusula Ayarlar → Teslim Tutanağı İmzası.

### Bencho turu: kota kartı, kişi seçici, basılı tut onayı — 2026-11-04

Referans bencho.dev (davranış öğrenildi, kod alınmadı; `knowledge/decisions.md` → "Bencho Turu").

#### Eklendi

- **`assignee-picker`**: avatar yığını tetikleyici, Türkçe aramalı
  `combobox` + `listbox`, tekli ya da çoklu. Pusula talep detayında Atanan
  ve İzleyenler artık düzenlenebilir.
- **`hold-button`**: basılı tutunca dolan onay; tıklama onaylamaz, klavyede
  Boşluk/Enter basılı. Pusula'da "Basılı Tutarak Arşivle".
- **`SegmentedMeter size="lg"`**: büyük rakam, ayrık kalın bölümler, hap
  lejant (üzerine gelince bölüm öne çıkar), %90'da "Az Yer Kaldı". Pusula
  Ayarlar → Dosya Alanı.

#### Düzeltildi

- `dialog` / `sheet` alt çubuğunda ikon buton 20 piksele sıkışıyordu
  (masaüstünde `w-auto` `size-11`i eziyordu); tam genişlik yalnız telefonda.

### Bencho turu: sakin sayı, cetvel, rakam yuvarlama — 2026-11-04

bencho.dev'in mikro etkileşim dilinden öğrenildi, kod alınmadı
(`knowledge/decisions.md` → "Bencho Turu").

#### Eklendi

- **`tick-ruler`**: kayan cetvelle değer seçimi (saat, süre, sıcaklık);
  sürükleme, yatay tekerlek ve klavye tek hareket değerinden, bırakınca
  yayla en yakın adıma oturur; `role="slider"`, PageUp/PageDown büyük çentik.
- **`digit-roll`**: değer değişince yalnız değişen rakam yuvarlanır; ara
  sayı yok, genişlik sıçramaz, `tr-TR` biçim, reduced-motion'da yerinde.
- Vitrin: Cetvel Seçici (bitiş sıcaklığı) ve Rakam Yuvarlama (bugün
  kavrulan); Pusula: Takvim → randevu süresi cetvelle, Pano → istatistik
  değerleri dönem değişince yuvarlanır. Kapsam 92/92, 11 yeni hikaye.

### Adresler, örnek giriş, gecikme kartı, uyarı tonu — 2026-11-03

#### Değişti

- **Adresler sade ve ASCII**: örnek uygulama (Pusula) iç adresleri
  `?view=inbox&tag=gecikme&ticket=PSL-1186&page=2` (eski `?ekran=gelen&etiket=Gecikme&s=2`);
  ekran kimlikleri İngilizce (`dashboard`, `inbox`, `tasks`…), değerler küçük
  harfli slug (`slug()`/`fromSlug()`). Storybook tema değeri `light`/`dark`
  (adreste `theme:A%C3%A7%C4%B1k` yerine `theme:dark`; eski değerler hala
  tanınır). Hikaye grubu `pusula` → `demo-app`; kısa adres `/demo`,
  `/demo/<ekran>`; eski `/pusula` kalıcı yönlenir.
- **Örnek giriş**: "Örnek Hesapla Gir" butonu formu göndermez; Chrome'un
  "şifre kaydedilsin mi?" ve veri ihlali uyarıları demoda açılmaz.
  `auth-card` gönder butonu basışta `scale`.
- **Uyarı tonu**: `--warning` tek hue ailesinde (açık `#965600`, koyu
  `#ff9f0a`), yeni `--warning-fill` / `--on-warning-fill` iki temada aynı.
- **Pano gecikme kartı**: tam genişlik kahverengi şerit yerine nötr kuyu,
  büyük rakam, sipariş başına gecikme rozeti ve "nerede takıldı" yolculuk
  çizgisi; örnek veride gecikmeler 4/2/1 gün.

### Dört yeni bileşen, Ahmet persona — 2026-11-03

#### Eklendi

- **`code-block`**: başlıkta dosya adı ya da sekmeler (npm / pnpm / yarn /
  bun, `installTabs()`), kopyala; `persist` ile seçim aynı anahtarlı
  bloklarda ve sonraki ziyarette hatırlanır; `$` istemi kopyalanmaz.
- **`marquee`**: kayan şerit; WCAG 2.2.2 görünür durdurma butonu, kopya
  `aria-hidden` + `inert`, hareketi azaltanda durağan.
- **`compare-slider`**: önce / sonra; yerel `range` (klavye, dokunma, ekran
  okuyucu), `clip-path` kırpma, opak önceki katman.
- **`text-shimmer`**: süren işin etiketi; alfa maskesi kayar, metin AA'da
  kalır; sunucu bileşeni.
- Dördü de vitrinde (Her Şey Bir Arada) ve Pusula'da: Ayarlar → Webhook
  ile Bağla, Asistan → "Taslaklar yazılıyor…" + şablon/asistan taslak
  karşılaştırması, Giriş → müşteri şeridi. Kapsam 90/90.

#### Değişti

- Örnek verilerde oturum açan kişi **Ahmet Akyapı** ("Günaydın Ahmet");
  vitrinin Kıyı Kahve kurucusu da. Müşteri adları çeşitlilik için kaldı.

### İşçilik turu: derinlik dili — 2026-11-03

Referans ui.wensity.com (dil öğrenildi, kod alınmadı; `knowledge/decisions.md`
→ "İşçilik Turu").

#### Değişti

- **Gölge merdiveni** (`shadow-raised/floating/modal`): katmanlı, negatif
  yayılmalı; koyuda üst kenar ışığı + %4 beyaz halka. İki şablonun
  `globals.css`i ve `@ahmetakyapi/theme` birlikte.
- **`shadow-cta`**: iç ışık + iç gölge çizgisi + kıl halka + dolgu renginde
  düşüş (`color-mix`).
- **Buton**: `secondary` çizgisiz karo, üzerine gelince `shadow-floating`e
  yükselir; basış `active:scale-[0.98]` ve geçiş listesinde `scale` (eski
  `translate-y-px` + `transform` listesi basışı hiç yumuşatmıyordu).
- **Punto harf aralığı**: `title` → `hero` basamakla sıkılaşır (−0.01 → −0.035em);
  `h1` tabanı −0.03em; tablo, `time` ve `[data-numeric]` eşit genişlikte rakam.
- **Panel** (iki şablon) ve landing nesne yüzeyleri `edge-lit` ile.

#### Eklendi

- `shadow-well` (içe oyulmuş kuyu): 11 giriş alanı + bölümlü denetim,
  sekme, buton ve geçiş grubu rayları.
- `shadow-focus` (odak halesi): metin alanlarında 2 px odak çizgisinin yanına.
- `edge-lit` utility: maskeli, üstten ışıklı kenar; vitrin ve Storybook kartları.

### Yeni bileşenler, tek komutla kurulum, kısa adresler — 2026-11-02

#### Eklendi

- **13 bileşen** (`snippets/ui`, her biri hikayeli, play testli, axe temiz):
  `input`, `search-field`, `toast`, `hover-card`, `rating`, `toggle-group`;
  grafikler `line-chart`, `combo-chart`, `scatter-chart`, `activity-rings`;
  verimlilik `kanban-board` (klavyeyle sürükle-bırak, WIP sınırı),
  `week-calendar`, `task-list`. Vitrin ve Pusula'ya yerleştirildi.
- **`scripts/add-ui.mjs`**: bileşeni bağımlılık zinciriyle projeye kurar
  (`--list`, `--dry-run`, `--install`, üstüne yazmaz). **Kayıt**:
  `snippets/ui/registry.json` + shadcn öğeleri (`storybook/public/r/*.json`,
  `npx shadcn add https://dev-starter-storybook.vercel.app/r/<ad>.json`);
  `npm run registry:ui`, CI `verify:registry`. Storybook'ta her bileşen
  belgesinde **Projeye Al** bloğu.
- **Kısa adresler**: grup kimliği bileşenin dosya adı (`tooltip--default`,
  `showcase--all-in-one`); `vercel.json` yönlendirmeleri `/showcase`,
  `/pusula`, `/gallery`, `/theme`, `/c/<ad>`, `/s/<ad>/<hikaye>`.
  `check:ids` 24 harf sınırı ve grup adı tekrarını da denetler.

#### Değişti

- Storybook ve vitrin metinlerinde başlık, alt başlık, buton ve rozetler
  **Title Case** (439 metin); "E-Posta" yazımı rehberle birleşti; bileşen
  varsayılanları "Plan Tamamlandı", "Bildirim Yok", "Sol Eksen".

### Storybook düzeni — 2026-11-02

- **Örnek Tasarım/Her Şey Bir Arada**: kataloğun tamamını tek uzun sayfada
  sergileyen vitrin (bileşen sayısı kaynaktan ölçülür; şu an 86/86, 15 grafik, bloklar,
  10 palet); kök adres doğrudan bu sayfayı açar.
- Kenar çubuğu: Örnek Tasarım ve Vitrin en üstte; Türkçede mantıksız ya da
  yarı İngilizce adlar düzeltildi (Kahraman → Üst Bölüm Varyantları,
  Atlıkarınca → Kart Kaydırıcı, Bölümlü Denetim → Bölmeli Seçici…).
- **Kural: adresler İngilizce.** Her meta İngilizce `id`, hikayeler İngilizce
  adla dışa aktarılır; görünen adlar Türkçe. CI `npm run check:ids` ile denetler.

### Storybook görsel kataloğu — 2026-11-02

#### Eklendi

- **`storybook/`** (Storybook 10.6.3, `@storybook/nextjs-vite`, kendi kilidi):
  541 hikaye + 94 belge sayfası. Tema/palet araç çubuğu, şablonun gerçek
  CSS'i (kopya yok), `@/` içe aktaran dosyaya göre çözülür, markalı arayüz.
  Bölümler: Giriş, Tema (renkler/paletler/tipografi/yüzeyler/grafik/hareket),
  Bileşenler, Grafikler (+ iki pano), Bloklar, Ekranlar (landing, vitrin,
  uygulama), **Pusula showcase** (73/73 bileşen tek uygulamada).
- CI: **Storybook Build** işi (tip denetimi + derleme); slop taraması hikayeleri de kapsar.
- Kök komutlar: `npm run storybook`, `npm run storybook:build`.

#### Düzeltildi (hikayeler yakaladı)

- `chat-composer` model menüsü açılınca çöküyordu (Base UI GroupLabel grup dışında).
- `command-palette` boş metin listbox içindeydi; `notification-center` zil adı
  görünen "9+"yı içermiyordu; `date-picker` açılır kutusu adsızdı.
- Kontrast: `stat` ve `chart-card` nötr hap, `textarea` uyarı sayacı, `time-field` odak.
- `number-field` dar kolonda taşıyordu; grafiklerdeki `sr-only` tablolar
  telefonda sayfayı taşırıyordu; grafikler hareket azaltmada ekran dışında boş kalıyordu.
- Yan yana kartlar eşit boy: vitrin kartları ve `ChartCard` hücreyi doldurur,
  lejant dipte (`titleAs` prop'u eklendi).
- Şablon `globals.css`: üç wash değeri `tokens.ts` ile eşitlendi.

### Board dili, ikinci dalga — 2026-11-01

#### Eklendi

- **37 yeni `snippets/ui` bileşeni** (hepsi şablon kopyasında tsc, eslint,
  next build, 390/1440 × açık/koyu ekran görüntüsü ve Playwright etkileşimiyle):
  - Form: `slider`, `number-field`, `input-otp`, `textarea`, `tag-input`,
    `color-picker`, `date-calendar`, `date-picker`, `time-field`.
  - Katman / geri bildirim: `context-menu`, `notification-center`, `close-button`,
    `divider`, `progress`, `meter`, `announcement`, `carousel`, `chip`, `banner-alert`.
  - Grafik (animasyonlu SVG, bağımlılıksız): `area-chart`, `gauge-chart`,
    `funnel-chart`, `heatmap`, `radar-chart`, `sankey-chart`, `bar-list`
    (+ ilk dalganın `chart-card`, `stage-bars`, `track-bar-chart`, `ring-chart`).
  - Bloklar: `app-shell`, `auth-card`, `settings-dialog`, `agent-plan`,
    `chat-composer`, `chat-thread`, `palette-switcher`.
- **`snippets/ui/demos/`**: giriş + beş grup sayfası, her bileşenin doğru kullanımı.
- **`templates/*/app/palettes.css`** (isteğe bağlı): on palet + palet seçici
  noktaları (`--swatch-*`), `scripts/build-template-palettes.mjs` ile
  tokens.ts'ten üretilir; contract testi eşliği denetler.
- `.tile` karo sınıfı (`@ahmetakyapi/theme/css`).

#### Değişti

- **Koyu tema**: zemin `#0c0c0d`, yükseldikçe açılan yüzeyler, `overlay #18181a`,
  `#f5f5f5` metin, karo üst kenarında ışık çizgisi. Açıkta `--overlay` opak.
- **31 mevcut bileşen board diline**: açılır yüzeyler `rounded-xl` + kıl çizgisi,
  seçim göstergesi kuyunun üstünde kayan beyaz karo, çizilerek gelen tik, yaylı
  anahtar ve radyo, pastel avatar + `AvatarGroup`, badge kategori tonları.
  **`tabs` varsayılanı `well`** (eski görünüm `variant="underline"`).
- **landing şablonu**: varsayılan hero `showcase` (canlı ürün panosu); Özellikler'de
  ikon kareleri yerine canlı demolar (`components/demos/`); Nasıl Çalışır
  kaydırmaya bağlı yapışkan sahne; Görüşler, Fiyatlar (aylık/yıllık + yuvarlanan
  fiyat), SSS, kapanış ve alt bilgi (büyük kelime işareti) yenilendi; başlık
  masaüstünde kaydırınca cam hapa daralır; font `board` preseti; içerik testi 44.

#### Düzeltildi

- `radio-group` iç noktası `scale-0`dan büyüyordu (slop kuralı); `data-table`
  yapışkan ilk hücre satır üzerine gelince gri olmuyordu.

### Board görsel dili — 2026-11-01

#### Değişti

- **Sistem katmanı nötr** (`@ahmetakyapi/theme` + iki şablonun `globals.css`i):
  zemin `#ffffff` / `#121212`, metin ve çizgi grileri mavi tonsuz, kısa
  katmanlı gölgeler. `text-muted` kuyu kartın üstünde de AA (`#6b6b6b`).
- `@ahmetakyapi/ui` `Button` `primary`: `bg-cta` + `shadow-cta`; `secondary`
  beyaz karo. Şablon `Button`: `brand`/`primary` `shadow-cta`, `secondary`
  beyaz karo, `ghost` nötr.

#### Eklendi

- **Altı parlak palet**: `cobalt`, `violet`, `rose`, `ruby`, `tangerine`,
  `jade` (CSS + `tokens.ts`, her biri contract testinde WCAG ölçümlü).
- **Grafik token'ları** `--chart-1…6`, `--chart-track`, `--chart-ink`
  (`bg-chart-*`, `stroke-chart-*`; `tokens.ts` → `chart`), `--shadow-cta`,
  `--radius-2xl`.
- **`board` font preseti**: Inter (opsz) + JetBrains Mono; Türkçe ve ₺ cmap'ten doğrulandı.
- **`snippets/ui`**: `chart-card.tsx`, `stage-bars.tsx`, `track-bar-chart.tsx`,
  `ring-chart.tsx` (sunucu bileşeni, JS'siz seri yalıtımı).
- `decisions.md` → "Board Görsel Dili".

### Canlı önizleme kuralı — 2026-10-27

#### Eklendi

- **`rules/live-preview.md`** (10. kural): sitede görünen içeriği, görseli ya da
  yazı tipini düzenleyen her ekranın yanında sitenin kendisi; masaüstü 1440 ×
  900 + telefon 390 × 844, açık/koyu, yazdıkça güncellenir, font ve punto
  anında, taslak canlıya sızmaz. Gate Pass 6 denetler, P4 planlar.
- **`snippets/live-preview/`** kiti (Geo Tour panelinden genelleştirildi):
  `site-preview.tsx` (çerçeve), `preview-bridge.tsx` (iframe köprüsü, `lp:*`
  protokolü, `lp:vars` ile anında yazı tipi), `use-live-draft.ts` (içerik +
  görünüm şeridi), `drafts.ts` (`content_drafts`, `(key, session)`),
  `draft-session.ts`, `live-preview.css` (token'lı) ve kurulum README'si.
- `/snippet live-preview`, `machine/CLAUDE.md` global kural, `AGENT_PROTOCOL`
  kural tablosu, frontend/uiux/gate rolleri, `guides/10`, `patterns.md`,
  `decisions.md` → "Canlı Önizleme Zorunlu", health-check kontrolleri.
- **Şablonlar canlı önizlemeye hazır** (`nextjs-fullstack` + `landing`,
  bayt bayt ortak dosyalar): `next.config.ts` `/admin/onizleme/:path*` için
  `SAMEORIGIN` + `frame-ancestors 'self'` (site geneli `DENY` kalır);
  `globals.css` `--font-display` köprüsü + `h1, h2, .font-display` + önizlemede
  tıklanır bölüm imleci; `Reveal` önizleme yerleşince yeni öğeyi beklemeden gösterir.
- Kit düzeltmesi: `use-live-draft.ts` → `useDraftSession()`, düzenleyici açılışı
  başına oturum, `useSyncExternalStore` ile; `useState(createDraftSession)`
  hidrasyonda sunucuyla uyuşmuyordu (#418), sekme başına oturum ise aynı sekmede
  yeniden açılan düzenleyiciye eski taslağı sızdırırdı. Geo Tour'a da işlendi.
- `mistakes.md` #114: şablonun `frame-ancestors 'none'` başlığı aynı kökenden
  önizleme iframe'ini de engeller; yalnız önizleme yoluna `'self'` istisnası.

### Geo Tour'dan öğrenilenler — 2026-10-26

#### Eklendi

- **`snippets/tr-text.ts` + `phrases.tsx`**: Türkçe (ve İngilizce) başlık metni.
  Anlam öbekleriyle satır kırma (mastar + fiil, sayı + ad, "ve"/"mi" yapışması,
  son satırda tek kelime yok), dile göre Title Case, dar ekranda punto sığdırma,
  marka adı için `keep`. geo-tour `lib/text.ts`ten genelleştirildi; 15 vitest
  testi `snippets/tr-text.test.ts`.
- `guides/09` § 8 "Anlam Öbekleri", `guides/04` § 12 kaydırma performansı
  tablosu, `guides/08` § 3 fotoğraf ağırlıklı sitede LCP ve WhatsApp paylaşım
  görseli.
- `mistakes.md` #113 ve `guides/08` § 8: Vercel'de ad başkasındaysa takım
  adresi korumalı kalır, site ziyaretçiye açılmaz; yayın kontrolü gizli
  pencerede ve `curl` ile.
- `mistakes.md` #107–112 (bulanık giriş, Safari `clip-path`, `overflow: clip`,
  WhatsApp JPEG, hidrasyon ve önden yükleme, kırpılmış gözlemci hedefi).
- `patterns.md` → "Geo Tour Desenleri": açılış kapısı, adım oturtma, iki dil,
  canlı önizleme, görsel inceleme notu.

#### Değişti

- **Commit yazarı kuralı** `machine/CLAUDE.md` ve `rules/commit-conventions.md`te:
  her depoda Ahmet, Claude yalnız `Co-Authored-By:` (kural Açılış Zili'nde
  yazılıydı, ekosistemde değildi).
- `knowledge/live-projects-audit.md` → "Tur 2026-10-26": dört proje, ayarlı tarayıcı.
- **slop-scan dört canlı projede ayarlandı**: yorum satırları içerik
  kontrolüne girmez; `seamless?: boolean` gibi tanımlayıcı dolgu sayılmaz;
  ★ ✓ ✗ tipografik işaret emoji sayılmaz; 800 ağırlığı serbest (yalnız 900);
  `prose-*:` varyantları şerit sayılmaz; `scale(0)` yalnız JS hareket
  nesnesinde (CSS `scale: 0 1` çizgi çizer). Her yanlış pozitif teste girdi.
- `guides/04` § 14: bulanıktan netleşme yalnız küçük öğede; fotoğraf ve büyük
  başlıkta `filter` animasyonu yok (aynı gün yazılan kural geo-tour ölçümüyle
  düzeltildi).

### AI slop taraması — 2026-10-26

[elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills)
(MIT) incelendi; bize uyanlar uyarlandı, uymayanların gerekçesi
`knowledge/decisions.md` → "AI Slop Taraması".

#### Eklendi

- **`scripts/slop-scan.sh`** (`npm run slop`): arayüzü şablondan çıkmış
  gösteren 15 kalıbı her projede tarar; YÜKSEK bulguda exit 1, kasıtlı satır
  `slop-ok: <neden>` ile susturulur. Davranış testi `scripts/test-slop-scan.sh`
  (`npm run verify:slop`, 18 test). CI'da, health-check'te (şablonlar ve
  snippet'ler temiz olmalı), `audit-project.sh` § 11'de, Gate Pass 6'da ve
  `/review-ui`'nin ilk adımında çalışır.
- **İç içe radius formülü** `guides/02-design-tokens.md` § 4: iç = dış − boşluk.
- **Görsel hikayesi** `guides/04-motion.md` § 14: bento kartının görseli işini
  oynar; tasarımda başlar ve biter, ekran dışında durur, kartlar sırayla.
- **Örnek içerik ve sistem mesajı** `guides/05-components.md` § 7.
- **`design-reviewer`**: iç içe radius, tek taraflı şerit, ölü bağlantı /
  `aria-current` ölçümleri ve hikayenin ekran dışında durduğunun doğrulaması.

#### Değişti

- `rules/design-tokens.md` → AI-Slop Yasakları: 10 yeni satır; ölçülebilir olanlar slop-scan.sh'e bağlandı.
- `uiux-agent` kahraman tarifi: `font-black` → 800 tavanı (Açılış Zili gibi); yanıp sönen
  noktalı rozet yerine tek, noktasız künye.
- `@ahmetakyapi/ui` `Surface`: kaydırma dinleyicisi `passive`.

### Oynatma deseni ve README dili — 2026-10-23

#### Eklendi

- **Oynatma deseni** (Açılış Zili → Seans Zili, "Günü Oynat"): buton değeri
  hedefe ışınlamaz, bacaklardan oluşan bir plan başlatır. `figure-kit.ts`e
  `carryLeg` (olaysız taşıma, periyotlu değerde kısa yoldan), `walkLeg` (olaylı
  yürüyüş), `planAt`, `planLength` ve `crossings` (ileri geçilen işaretler; geri
  sarma olay üretmez) eklendi. Kural ve ölçüler `explainer-figure.md` → § 5 ve
  § 9 "Seans Zili, üçüncü sürüm"; kısa örnek `knowledge/patterns.md`te.
- **README → Açıklayıcı Figürler**: anatomy kitinin kurulum, projeye ekleme,
  doğrulama ve kullanım adımları tek tabloda; oynatma desenine bağlantı.

#### Değişti

- **README dili**: Türkçede yaygın olmayan karşılıklar yerine geliştiricilerin
  kullandığı kelimeler. "Ajan" → "agent", "kalite kapısı" → "kalite kontrolü",
  "kanca" → "hook", "başsız" → "headless", "Görev Zarfı" → "standart görev
  tanımı", "Depo Haritası" → "Klasör Yapısı" ve benzerleri. README görsellerindeki
  "Kayıtlı Ajan" ve alt başlık da güncellendi (`npm run readme:assets`).
- **Depo genelinde aynı dil** (121 dosya: rehberler, kurallar, fazlar, agent
  rol tanımları, komutlar, bilgi tabanı, skill'ler, şablonlar ve kod yorumları):
  "ajan" / "alt ajan" → "agent" / "subagent", "Görev Zarfı" → "Görev Tanımı"
  (`GOREV_ZARFI` bloğu `GOREV_TANIMI`), "sarmalayıcı" → "wrapper", "betik" →
  "script", "kanca" → "hook" (React hook'u, film açılışı, çizim hook'u),
  "commit kapısı" → "commit kontrolü", "6+1 pass" → "6+1 adım", "pazar taraması"
  → "pazar araştırması". Gerçek anlamında kalanlar: ses ve hareketteki "zarf"
  (envelope), ğ/ş harflerinin kancaları, "ajans", "açık kapı" deyimi.
  `CHANGELOG` geçmişi değişmedi. lint, typecheck, test (157), hook testleri
  (87) ve health-check temiz.

### motion-film 1.4.0 — sekiz açık video deposundan — 2026-10-21

Opus 5.5 ile kodla film yapan sekiz popüler depo (awesome-opus5-5-videos,
lemo-opuscar, pdoom-video, PDoomVideo, mg-styles-15, ClaudeAnimationBase,
awesome-claude-5-5-videos, opus-video-prompts) skill'le karşılaştırıldı.
MIT/CC BY kaynaklardan atıfla uyarlandı; lisanssız iki depodan yalnız fikir
alındı; şarkı, söz, font ve Clawd karakteri gibi kapsam dışı varlıklar
alınmadı (`reference/sources.md`).

#### Düzeltildi

- **Hareket bulanıklığı belgede yazanı yapmıyordu**: alt kareler karenin
  arkasına 360° yayılıyor, kayan pencereyle sRGB'de ortalanıyordu. Artık
  `--shutter` (varsayılan 0,5) karenin ortasında, sabit gruplar doğrusal
  ışıkta ortalanır (iki ayrı inceleme bağımsız buldu; merkez 579,51 / 579,50
  px ölçüldü). Boil tohumu `floor(t * 12)` bu perdede çift pozlama verirdi:
  yeni `boilFrame(t, fps)` kare sırasından türetir.
- **Renk kayması**: MP4 BT.709 ile dönüştürülüp etiketlenir; etiketsiz HD
  oynatıcıda BT.601 sanılıp kırmızıyı 191→177 kaydırıyordu.
- **Kerning**: kinetik yazı harf konumunu `measureText(slice)` ile alıyordu,
  parçalar arasındaki kerning kayboluyordu → `glyphX`.
- **Okuma süresi iki farklı kuraldı** (kelime × 0,3 + 0,5 ↔ harf ÷ 15 + 1,5);
  Türkçe için harf kuralı tek kural.
- **Render hatası** yarım ama bitmiş görünen MP4 bırakıyordu; sayfa hatası
  bütün film çizildikten sonra fark ediliyordu.

#### Eklendi

- `scripts/film-read.mjs` (okuma süresi + kadraj dışı yazı denetimi),
  `scripts/film-browser.mjs` (ortak tarayıcı katmanı: sRGB, anında hata,
  tanı); `film-video.mjs`: `--audio` miks, `--grain`, `--scale` (gerçek 4K),
  `--workers` (işçi başına ayrı tarayıcı), kaldığı yerden sürme;
  `film-sheet.mjs`: `--crop`, `--cuts`; `film-page.html`: `?audio=` ile ses
  saatine kilitli önizleme.
- `reference/music-video.md`: şarkıdan film — ölçülmüş vuruş ızgarası,
  sözden türeyen kesme, sözcük düzeyinde hizalama hattı, mp3 kodlayıcı
  gecikmesi tuzağı, hak durumu; `film-kit.ts` müzik yardımcıları.
- `reference/character.md` + `assets/character-kit.ts`: çizilmiş görünüşler,
  veri olarak duygular, oynanan duygu geçişi, kol ucunda prop (kendi
  karakterimiz "Mürekkep").
- `reference/style-recipes.md`: morph, çizgi, sıvı, Bauhaus, piksel
  tarifleri sayılarla; film stili kartı ve değişikliğin üç kovası.
- İnceleme: en zor 2–4 sn kapısı + sıra-bağımsızlık testi, bağımsız jüri
  (7 boyut, sabit çapalar), 17 satırlık saha tuzakları tablosu, temaslar.
- Kanıt filmi için `FACTS.md` ve veri dürüstlüğü; kısa film sayıları;
  anlatım/TTS ve ses senkron noktaları; tür iskeletleri ve "önce girdiler"
  açılışı; Canvas dışı üretim yolları tablosu.

### Kapsamlı kod denetimi — 2026-10-20

Depo yedi alanda (iki şablon, agentic, UI paketi, snippet'ler, hook'lar,
araç zinciri) iki mercekle (güvenlik + doğruluk, performans + iyi uygulama)
tarandı. 173 bulgunun her biri ayrı bir ajanca çürütülmeye çalışıldı; yüksek
dereceli güvenlik bulgularına ikinci görüş alındı. Düzeltmeler grup grup
uygulandı, her grubu bağımsız bir gözden geçirici denetledi. Kalıcı dersler
`knowledge/mistakes.md` #102–106.

#### Eklendi

- **`@ahmetakyapi/ui/source.css`**: Tailwind v4 `node_modules`u taramadığı
  için paketin sınıfları belgelenen kurulumla hiç derlenmiyordu (Button,
  Surface, CustomCursor stilsiz). Tüketici tema importlarından sonra içe
  aktarır (#103).
- **`@ahmetakyapi/ui/core`**: `'use client'` taşımayan sunucu-güvenli giriş
  (`cn`, `EASE`, `DUR`, `SPRING`, varyantlar); ana girişten alınan sabit
  sunucu bileşeninde istemci referansına dönüşüyordu (#84). `typesVersions`
  yedeği dahil; `verify:exports` iki yeni girişi de denetler.
- **`useFinePointer`** (paket): mıknatıs, eğim ve parıltı efektleri artık
  dokunmatikte kapalı; dokunulan buton yerinde takılı kalmıyordu.
- **Paket temasında `bg-cta` + `--on-brand`**, `shadow-raised/floating/modal`
  ve punto satır yükseklikleri: paket token API'si şablonlarla aynı adları
  taşır.
- **health-check**: iki Next şablonu arasında bayt bayt aynı olması gereken
  35 dosya `cmp` ile denetlenir (`SHARED_TEMPLATE_FILES`); dört hook'un da
  kaydı ve kaydın mutlak yolla yapıldığı denetlenir.
- **Hook testleri 52 → 87**: alt klasörden commit, apostroflu komut, tırnaklı
  route grubu pathspec'i, Türkçe dosya adı, sağlayıcı anahtarları, workspace
  kilidi, uyarıların modele ulaşması.
- **Şablon testleri**: `tests/proxy.test.ts` (parçalı oturum çerezi), hız
  sınırı tavanı, ortam doğrulaması (http(s) ve derleme kapısı).

#### Değişti

- **landing şablonu statik** (`ƒ /` → `○ /`, `Cache-Control: s-maxage`):
  tema çerezi `<head>`deki `THEME_SCRIPT` ile ilk boyamadan önce uygulanır
  (`guides/03 § 2b`, #93). Server action ve `app/actions/theme.ts` kalktı.
- **Tema çerezi istemcide yazılır** (iki şablon + snippet): action içinde
  `cookies().set()` her tıklamada sayfayı sunucuda yeniden çiziyor ve ön
  yükleme önbelleğini boşaltıyordu. fullstack çerezi `lib/theme.server.ts`ten
  okur; `lib/theme.ts` istemci-güvenli (#104, `decisions.md` Değişti
  2026-10-20).
- **Hook kaydı mutlak yolla**: `bash "$CLAUDE_PROJECT_DIR"/hooks/<ad>.sh`;
  hook'lar işe başlamadan proje köküne sabitlenir (#102).
- **quality-scan uyarıları modele ulaşır**: exit 0'daki uyarılar
  `additionalContext` olarak döner; eskiden kimse görmüyordu.
- **Şablon lint'i `--max-warnings 0`**: a11y ve hooks uyarıları yeni projede
  CI'dan geçiyordu.
- **Açık tema `--warning` #825a0a**: metin olarak kart üstündeki yıkamada da
  AA (eskisi sayfa üstünde 3.99:1). Kontrat testi durum renklerini artık
  ölçer.
- **`snippets/ui/empty-state.tsx` prop'u `as` → `titleAs`** (KIRICI): şablondaki
  `EmptyState` ile aynı ad, `"h1"` de kabul eder; kopyalayan projede
  `as=` çağrıları `titleAs=` olur.
- **Overlay snippet'leri** (modal, drawer, confirm): `document.body`'ye
  portal, odak taşıma/tuzak/geri verme, Escape yalnız en üst katmanı kapatır,
  scrim yalnız basış da bırakış da üstündeyse kapatır (`useLayer`).

#### Düzeltildi — güvenlik

- **Onay kartında butonun anlamını model seçiyordu** (`agent-approval`):
  `accept` id'si "Vazgeç" etiketinin arkasına konabiliyordu. Buton seti ve
  id → anlam kodda sabit, argümanlar `safeParse`, geçersizse ret (#106).
- **Commit kapısı kaçışları**: `cd` sonrası gate ve sır taraması boşa
  dönüyordu; apostroflu komut ve tırnaklı pathspec tespiti siliyordu; büyük
  commit'te SIGPIPE docs muafiyeti veriyordu; Türkçe dosya adları taranmıyordu.
- **Sır desenleri** (hook, CI, gate ajanı, `/check`): `\x27` köşeli parantezde
  apostrof değildi, tek tırnaklı sırlar hiç yakalanmıyordu; Anthropic,
  GitHub, npm, Resend, Stripe ve Slack önekleri eklendi. `.env*` CI'da ve
  `.gitignore`da her derinlikte.
- **Hız sınırı**: 5.000 canlı anahtardan sonra her istek bütün haritayı
  geziyordu (sahte XFF ile O(n²) CPU); süpürme saniyede bire indi, harita
  10.000'de tavanlı.
- **Agentic**: model argümanları her handler'da çalışma anında doğrulanır;
  `NEXT_PUBLIC_AGENT_URL` yalnız aynı köken; mock ucu gövdeyi doğrular;
  `/akis` oturum açıkken kullanıcı satırı yoksa giriş döngüsüne girmiyor;
  boş taslak gönderilemez; geri alma/geç eylemleri hız sınırında.
- **OG snippet'i** sorgu metnini sınırsız ve denetimsiz basıyordu: kırpılır,
  kontrol karakterleri atılır.
- **`instrumentation.ts`** Drizzle hatasının SQL parametrelerini (kişisel
  veri) günlüğe yazıyordu.

#### Düzeltildi — doğruluk ve erişilebilirlik

- **proxy.ts** parçalı Auth.js çerezini (`.0`, `.1`) görmüyor, büyük JWT'li
  kullanıcıyı `/hesap`tan sonsuz girişe atıyordu.
- **Form snippet'i** doğrulama hatasında bütün alanları siliyordu (React 19
  sıfırlaması); gönder butonu odağı `<body>`'ye düşürüyordu (#105).
- **Reveal** negatif kenar boşluğu sayfa sonundaki küçük öğeyi hiç
  göstermiyordu; kademe gecikmesi tavanlı; `.scroll-reveal` sayfa sonunda
  tamamlanıyor.
- **landing**: WebGL hatası bütün sayfayı hata ekranına atıyordu (sahne artık
  yalnız kendini düşürür, boşta yüklenir); logo şeridi klavye ve dokunmayla
  durdurulabilir; mobil menü Escape ve Tab'da odağı kaybetmiyor; fiyat rozeti
  AA; kök layout'taki canonical her rotaya miras kalıyordu.
- **Site adresi**: Vercel dışında adres tanımsızken üretim derlemesi
  sitemap/OG/canonical'ı `localhost`a basıp yeşil bitiyordu; artık durur.
  `SITE_INDEXABLE` (rehber 11) gerçekten okunuyor.
- **iOS yakınlaştırma koruması** `@layer base`te `text-base`e yeniliyordu;
  yatay çentik için safe-area dolgusu; OG başlığı gerçekten kalın; 404 ve
  `/hesap` başlıklı, atlama bağlantısı hedefli.
- **snippets/ui**: FileDropzone bırakılan dosyayı forma koymuyor, reddedileni
  gönderiyordu; Dialog/Sheet'te seçim sürüklemesi ve yerel kapanış durumu
  bozuyordu; komut paleti ok tuşları gruplu sırayı izlemiyordu; DataTable
  sıralamada NaN, satır başına O(n²) hesap; RouteProgress hayalet çubuk;
  TreeView odak halkası; Kbd erişilebilir adı.
- **Diğer snippet'ler**: SearchBar URL'yi bayat değerle eziyordu;
  useInfiniteScroll sonradan gelen gözcüyü görmüyordu; toast güvenli olmayan
  bağlamda çöküyordu, hata bildirimi kendiliğinden kayboluyordu; theme-toggle
  şablondaki düzeltilmiş sürümle eşitlendi.
- **Paket**: `::selection` metni 1.3–1.8:1'e düşürüyordu; kırpan yüzeyde odak
  halkası görünmüyordu; Surface eğimi perspektifsiz olduğu için etkisizdi.
- **Araçlar**: `verify-lockfile` workspace manifest'lerini denetlemiyordu;
  `verify-*` betikleri Ctrl-C'de GB'lık geçici dizin bırakıyordu; kilit
  kontrolü şablon projelerinde hiç çalışmıyordu; bootstrap aynı adlı komut ve
  ajan dosyasının yedeğini eziyordu; `audit-project` emoji taraması macOS'ta
  her zaman "temiz" diyordu; motion-film betiklerinde dört URL/çıktı hatası.
- **Kurulum belgeleri**: agentic overlay talimatı derlenmeyen proje
  üretiyordu (`lib/agui-scenarios.ts` kopyalanmıyordu, `.env.local` eziliyordu,
  sağlayıcı kök layout'a bağlanıp her rotaya ~2,4 MB yüklüyordu).

### Eklendi — 2026-10-16

- **Paralel oturumlar için cmux önerisi**: global CLAUDE.md, kullanıcının
  Mac'te aynı anda birden fazla Claude Code oturumu yürüttüğünü fark edince
  cmux'u bir kez önerir (bulut oturumunda, zaten cmux içindeyken ya da
  reddedildiyse önermez; kurmaz). Kurulum ve hook uyarısı
  `machine/README.md`, radar satırı "Dene" halkasında; Herdr alternatif.

- **Tasarım referans kataloğu + `/reference` komutu**: "Claude'la yapılan
  siteler hep aynı görünüyor" sorununa karşı, hazır şablon yerine gerçek bir
  sitenin bölümünü referans verme akışı. `knowledge/design-references.md`
  yalnız **tamamen ücretsiz** galerileri tutar: navbar.gallery, cta.gallery,
  footer.design, 404s.design, bentogrids.com — her biri açılıp fiyat ve şart
  sayfasıyla doğrulandı, hepsi örneğin geldiği siteye bağlanıyor. Ücretli ya
  da freemium olanlar (scrolltide, unsection, 60fps) gerekçesiyle "Bilinçli
  Olarak Dışarıda". `/reference <bölüm> [görsel|url]` referansın yalnız
  yapısını alır, renk/metin/logo projeden gelir; üçüncü taraf ekran görüntüsü
  `.tmp-references/`te kalır, depoya girmez. Bağlantılar: uiux (Design DNA'da
  yapı ↔ kimlik ayrımı), design-reviewer (Karakter ekseni), planning P4,
  SCREENS şablonu (`**Referans**:`), global CLAUDE.md skill tablosu, `/evolve`
  tazelik denetimi, health-check.

### Düzeltildi — 2026-10-16

- **CI kırmızıydı (`verify:readme`)**: rehber 11 ve mistakes #100–101
  eklenince README istatistik görselleri yeniden üretilmemişti (12 rehber,
  101 kayıt). Aynı kırılma #97'de de yaşanmıştı ve ikisinde de yerel
  health-check "temiz" demişti: health-check artık `verify:readme`i koşuyor
  (bayatta FAIL), CLAUDE.md güncelleme listesine "Sayı değişince →
  `npm run readme:assets`" adımı eklendi.
- **CI rehberin kendi kuralına uymuyordu**: `guides/11 § 2` `checkout@v5` /
  `setup-node@v5` / `ubuntu-24.04` sabitlemesini söylerken dev-starter'ın ve
  iki şablonun CI'ı `@v4` + `ubuntu-latest` kullanıyordu (CI kaydında
  "Node.js 20 is deprecated" uyarısı). Üç workflow hizalandı; yeni projeler
  sabit sürümlerle doğuyor.
- **Rehber 11 ve bilgi tabanı denetlendi** (üç göz: teknik doğruluk,
  tutarlılık, güvenlik; 20 bulgunun 17'si bağımsız doğrulayıcıyla teyit
  edildi). Rehberde: sunucu dal ucunu değil doğrulanan SHA'yı derlemeli
  (art arda iki push'ta doğrulanmamış commit canlıya çıkıyordu); ortak
  `concurrency` grubuna `queue: max` (yoksa elle tetiklenen iş bekleyen
  yayını sessizce iptal ediyor); trap `current`ın gösterdiği dizini asla
  silmemeli (SSH kopunca canlı sürüm siliniyordu — yerelde denendi); env
  dosyası bash'te `set -a` ile okunmalı; `0640` grup izni `npm ci`
  postinstall'larına açık (`--ignore-scripts` ya da iki dosya); şifre
  değişince/sıfırlanınca eski JWT oturumları düşmeli (`sessionVersion`,
  rehber 07'ye de not); Resend teslim durumu Emails'te, "Rejected" değil
  "Bounced"; Gmail iOS koyu temada tam ters çevirir; ubuntu-latest geçişi
  geçmiş zaman değil, 19 Ekim–19 Kasım kademeli. Desen örneği `printf %q`
  yerine `shlex.quote` (dash'te SyntaxError veriyordu) ve atomik yazımda
  izin adımı. README rehber tablosu/harita, çürümüş sayılar, tech-radar
  halka tanımı, agentic-ui ajanının kayıt aralığı düzeltildi.

### Eklendi — 2026-10-15

- **`guides/11-vps-email-push.md`** — Açılış Zili'nde canlıya çıkan düzen:
  VPS'e deploy (Actions → SSH → sürüm dizini, atomik bağ, sağlık + geri
  dönüş), Actions hijyeni (sabit `checkout@v5` / `setup-node@v5` /
  `ubuntu-24.04`, host key, ortak `concurrency`), ortam değişkenlerinin
  GitHub Secrets/Variables'tan izin listeli senkronu, çalışma anı ↔
  derleme anı tablosu, arama motoru açılışı ve Search Console kurulumu,
  Resend ile işlem e-postası (DMARC, yanıt almayan gönderen, hesap
  sızdırmama, markalı HTML şablonu ve GIF), Web Push (VAPID).
- **`knowledge/mistakes.md` #100–101** — canlı sitenin `SITE_INDEXABLE=false`
  ile Google'a kapalı derlenmesi; sunucuya elle konan anahtarın servise
  ulaşmaması. İndekse "VPS · Ortam Değişkeni · Yayın" satırı.
- **`knowledge/patterns.md`** — "GitHub Secrets → Sunucu Ortamı" ve
  "Markalı İşlem E-postası" desenleri.
- **`knowledge/tech-radar.md`** — İşlem e-postası Resend (SDK'sız)
  Benimse'ye terfi; Barındırma ve Push satırlarına Açılış Zili notları.

### Eklendi — 2026-10-14

- **Gerçek alt ajan orkestrasyonu.** Kayıtlı subagent sayısı 5 → 9:
  `frontend`, `backend`, `qa` (yeni rol: test-first mühendis), `researcher`
  (yeni rol: "benzer ürünler nasıl çözmüş" kaynaklı taraması). Ana oturum (BA)
  orkestratör: iş **Görev Zarfı** ile dağıtılır, dönüş **referansla** (dosya +
  üç satır özet), paralelde `isolation: worktree`. `AGENT_PROTOCOL.md`ye
  Orkestrasyon bölümü (efor ölçekleme, çıktı adresleri, onay noktaları);
  karar kaydı `knowledge/decisions.md → Orkestrasyon Modeli`.
- **`phases/development.md`** — fazın eksik playbook'u: iş boyu
  (KÜÇÜK/ORTA/BÜYÜK), story seçimi, dalga planı, Gate döngüsü
  (FIX_1→FIX_2→ESCALATED), faz ritüelleri ve çıkış kriterleri.
- **8 yeni komut**: `/plan` (P1→P6), `/story` (uçtan uca), `/gate` (commit
  kapısını açan denetim), `/fix` (TDD bugfix), `/research`, `/status`,
  `/retro`, `/evolve`. `/check`e sınır notu: Gate kolonuna yazılmaz.
- **`hooks/session-brief.sh`** (SessionStart): ROUTEMAP özeti + sıradaki iş
  önerisi oturum bağlamına basılır — session resume ritüeli fiziksel oldu.
- **Enforcement şablonlara taşındı**: `templates/*/.claude/settings.json`
  hook'ları `~/dev-starter/hooks/`tan mutlak yolla çağırır; `/new-project`e
  hook davranış doğrulaması adımı. `audit-project.sh`e "ekosistem disiplini"
  bölümü (hook kaydı, ROUTEMAP, test altyapısı).
- **`rules/self-improvement.md`** — öğrenme kanalları, onay ilkesi (ajan
  taslak önerir, onaysız yazamaz), terfi merdiveni (mistakes → rules → hooks
  → snippets), bilgi dosyası boy tavanları. `rules/dev-cycle.md`ye 8. adım
  **Compound**; `release-maintenance.md`ye **Knowledge Capture (4.5)** ve
  **Proaktif Bakım** bölümleri.
- **`templates/docs/STORY.template.md`** — öncelik + gerekçe, bağımsız test,
  Verildiğinde/Olduğunda/O zaman senaryoları, kilitli kabul kriterleri,
  Test Planı tablosu, GATE-LOG bölümü. ROUTEMAP şablonuna Orkestrasyon
  Durumu tablosu ve ESCALATED durumu; tanımsız "Documentation" fazı kalktı.
- **`knowledge/mistakes.md`ye makine-okunur indeks** (kategori → kayıt →
  etiket) + numara sözleşmesi; health-check numara benzersizliğini ve indeks
  kapsamını denetliyor.
- health-check: 83 → 130+ kontrol. Yeni: orkestrasyon bütünlüğü (sarmalayıcı
  ↔ rol dosyası ↔ protokol listesi, komut ↔ tablo), şablon hook kaydı,
  bilgi tavanları, `hooks/lib/` varlığı; depo köküne `cd` (her yerden çalışır).

### Eklendi — 2026-10-15 (ikinci geçiş: ertelenenler doğrulanarak girdi)

- **Şablon sertleştirmeleri** (hepsi şablonda build + typecheck + lint +
  41/41 test ile doğrulandı): `app/hesap/page.tsx` — proxy'nin dayandığı
  "asıl kapı `await auth()`" deseninin çalışan iskeleti; `undoFeedAction`
  geri alma anahtarını artık ATOMİK tüketiyor (iki sekmeden çifte iade
  yarışı kapandı); `trustHost`/`AUTH_URL` ve `clientIp`/XFF sahtelenebilirliği
  kod içi karar kaydıyla belgelendi, `.env.example`e `AUTH_URL` satırı.
- **HITL onayında anlam artık sunucuda**: `agent-approval` snippet'i ve
  agentic-chat senaryosu yalnız `optionId` gönderiyor — prompt-injection'lı
  model "Vazgeç" etiketine `approved: true` yükleyemez (verify:agentic ✅).
- **Sponsorlu kart adresi render'da da korunuyor**: https dışı `href` kart
  basmaz (parser'ı atlayan çağırana karşı son savunma); şablon kopyası bayt
  bayt eşitlendi.
- **CI/tedarik zinciri**: üç workflow'a `permissions: contents: read` +
  `persist-credentials: false`; verify betikleri `--ignore-scripts` ile
  kuruyor (verify:agentic ile kanıtlandı); bootstrap'ta `skills` CLI sürüme
  sabit, pin'e oturtulamayan anatomy klonu artık skill olarak BAĞLANMIYOR.
- Ölçüldü, iyi: hook çifti commit-olmayan Bash çağrısına ~17 ms,
  health-check 3,4 sn — optimizasyon gereksiz.

### Düzeltildi — 2026-10-15 (güvenlik review'unun doğrulanan bulguları)

- **`git commit -a` / pathspec denetimden kaçırıyordu**: hook commit'ten önce
  koştuğu için index o an boş/eksik kalıyor, quality-scan `exit 0` ile hiçbir
  kontrol koşmadan geçiyordu; gate-guard'ın docs muafiyeti de "1 .md stage'le,
  kodu -a ile geçir" açığına izin veriyordu. Komutta `-a/--all/--include`
  görülürse çalışma ağacındaki izlenen değişiklikler de taranır; muafiyet
  uygulanmaz.
- **Tek tırnaklı secret'lar hiç yakalanmıyordu**: ERE köşeli parantezinde
  `\x27` hex kaçışı değil üç ayrı karakterdir — apostrof sınıfta yoktu.
  Desen gerçek apostrofla ve `[[:space:]]` ile (BSD grep'te `\s` da ölüydü)
  yeniden yazıldı; BRE `\|` GNU'culukları `-E`ye çevrildi.
- **Dosya listeleri xargs'a NUL ayraçlı gidiyor**: boşluklu ya da `-` ile
  başlayan dosya adı taramayı sessizce boşa düşürüyordu (`2>/dev/null`
  hatayı yutuyor). Tüm zincirler `tr '\n' '\0' | xargs -0 ... --` deseninde.
- **Commit algılama normalize edildi**: `git \` + yeni satır + `commit`
  kaçışı kapandı; `commit` tam sözcük okunuyor — `git show --stat commit-abc`
  artık yanlışlıkla bloklanmıyor.
- **Okunamayan ROUTEMAP her commit'i bloklamasın**: `routemap_find` artık
  `-r` de arar; ayrıştırma düşerse gate-guard uyarıyla geçer (fail-open,
  sır taraması quality-scan'de ayrı).
- CRLF kaydedilmiş ROUTEMAP'te tablo tanınmıyor ve Gate kontrolü sessizce
  kapanıyordu; `commit` sözcüğünü metin olarak anan komutlar
  (`grep "git commit"`) yanlışlıkla bloklanıyordu (komut-başı çapası);
  Gate kolonu eklenmiş bir Faz tablosu story sanılıp her commit'i
  kilitleyebiliyordu (tablo tanıma artık ID başlığını da şart koşar);
  health-check'te @ag-ui pin kontrolü anahtar yokken `undefined` ile yanlış
  PASS veriyordu ve mistakes başlıkları ayrıştırılamazsa script özetsiz
  ölüyordu; .md dosyaları sert sır taramasından muaftı (artık AKIA/PEM/JWT
  .md'de de ERROR; örnek DSN'ler için URL-kimlik deseni .md dışı), uzantı
  bazlı `.lock` muafiyeti adla sınırlandı.
- Bayat referans temizliği: "6-pass" → "6+1 pass" (6 dosya), CLAUDE.md ve
  README sayıları (18 komut, 9 sarmalayıcı, 12 rol, 99 kayıt, 15 kategori /
  130+ kontrol), README komut tablosu + mermaid'e qa/researcher, istatistik
  SVG'leri yeniden üretildi; routemap-discipline'da Durum/Gate ayrı makineler,
  gate-agent'tan auto-fix kalıntıları, Görev Zarfı örnekleri (dev-cycle,
  context-curation), machine/README ajan listesi, token bütçesi tek kaynağa
  indirildi. test-hooks: 33 → 46 davranış testi.

### Düzeltildi — 2026-10-15 (kapanış taraması: main'e almadan önce)

- **Commit algılama artık komutu normalize ediyor** (`hook_normalize_command`):
  heredoc gövdesindeki "git commit" metni yanlış blok üretmiyor, `git \` +
  satır devamı + `commit` yakalanıyor, `FOO="git x" git commit` gibi tırnaklı
  env öneki şaşırtmıyor (tırnaklı bölgeler ayrıştırmadan önce silinir).
- **`git add && git commit` zinciri ve pathspec'li commit** (`git commit -m
  msg dosya.ts`) index'e bakmadan kaçabiliyordu: `hook_commit_touches_worktree`
  üç işareti (bayrak, zincirdeki `git add`, pathspec) tanır; quality-scan bu
  yollarda `git ls-files -mo` ile untracked dahil çalışma ağacını tarar
  (untracked `.env` + `git add -A` kaçağı kapandı), gate-guard docs
  muafiyetini uygulamaz. test-hooks: 46 → 52 davranış testi.
- **agent-feed "Geri Al" sunucuya da işliyor**: yeni `undismissFeedItem`
  server action + `undismissAction` prop. Önceden yalnız yerel listeyi
  düzeltiyordu; sayfa yenilenince öğe yine geçilmiş sayılıyordu. Sponsorlu
  kartın render guard'ı parser'la aynı ölçüte (URL çözümü) hizalandı; şablon
  kopyası bayt bayt.
- **agentic-chat interrupt senaryosunda suspend id'si gerçek tool çağrısını
  gösteriyor**: `ctx.id` sayaç tabanlıyken (route.ts öyle) ikinci çağrı
  farklı id üretiyor, suspend var olmayan çağrıyı işaret ediyordu. Id artık
  olaydan okunur; sayaç-ctx'li regresyon testi eklendi (verify:agentic ✅).
- Doküman netliği: `guides/08` § 1 "dört komut Gate'in ön koşuludur, yerine
  geçmez"; iki şablon CLAUDE.md'sine Gate kapısı paragrafı; bayat sayılar
  (52 test, 7 şablon test dosyası) ve decisions.md ertelenenler girdisi.

### Düzeltildi — 2026-10-14

- **`hooks/gate-guard.sh` Gate yerine Assign kolonunu okuyordu** (resmi 7
  kolonlu şablonda `$(NF-1)` son dolu kolona düşer) ve Faz Durumu
  tablosundaki `IN_PROGRESS` satırını story sanıyordu; davranış testi 4
  kolonlu uydurma fixture kullandığı için görmedi → `knowledge/mistakes.md
  #99`. Kolonlar artık başlıktan ada göre bulunur (`hooks/lib/routemap.sh`,
  üç hook paylaşır); test fixture'ları şablonun birebir düzeninde; IN_REVIEW
  da denetleniyor; yalnız-doküman commit'leri muaf; yanıltıcı `--no-verify`
  önerisi kaldırıldı (PreToolUse hook'unu atlatmıyordu).
- `quality-scan.sh` stdin'i iki kez okumaya çalışıyordu (komut ikamesi
  önbelleği ana kabuğa taşımaz) — komut metni artık bir kez yakalanıyor.
- `quality-scan.sh` güvenlik taraması genişledi: iç içe `.env` dosyaları,
  AWS anahtarı, PEM özel anahtar, iki parçalı JWT, URL içinde
  kullanıcı:parola (ERROR); TDD'siz `fix:` commit'i, conventional format
  dışı mesaj ve test zayıflatma (`.only`/`.skip` eklenmesi) uyarıları.
- `routemap-sync.sh` artık içerik değişmezi de denetliyor: DONE ⇒ Gate
  PASSED; `audit-project.sh`te boş `xargs grep -L`in ürettiği
  "(standard input)" sahte bulgusu giderildi.
- `agents/gate-agent.md` ↔ `.claude/agents/gate.md` çelişkisi: rol tanımı
  "auto-fix yapar" diyordu, sarmalayıcıda Edit/Write yok. Gate artık bulgu +
  düzeltme talimatı üretir (`docs/gate/<story>.md`); PASSED'i ROUTEMAP'e ana
  oturum işler. `knowledge/patterns.md`deki Spotlight deseni #94'ün
  düzelttiği hatayı öğretmeyi bıraktı (tek kaynak: `@ahmetakyapi/ui`).
- `/new-project`: macOS'a özgü `sed -i ''` → taşınabilir `sed -i.bak`;
  hedef dizin `PROJECTS_DIR` değişkenine bağlandı.

## [Yayınlanmamış] — agent-feed

### Eklendi — 2026-10-12 (üçüncü geçiş: döner parçalar)

- `scripts/add-figure-kit.mjs --lathe`: `kit/lathe.mjs` + `kit/iso-kit.mjs` →
  `components/iso/` (çan, kubbe, flanş, küre). Açılış Zili'nin Seans Zili
  figürü bununla çizildi. `verify:anatomy` artık `--lathe` ile kuruyor ve bir
  döner parçayı da derleyip render ediyor.
- Şablonların figür ESLint ayarına `@typescript-eslint/no-unused-expressions`
  (lathe.mjs'in kısa devre ifadesi; uyarısız lint için).
- `explainer-figure.md` § 9: Kural Tezgahı ve Seans Zili, ölçümle bulunan hatalar.

### Eklendi — 2026-10-12 (ikinci geçiş: şablonlar)

- **`nextjs-fullstack` → `/akis`**: AI akışı uçtan uca. `lib/schema.ts` →
  `feedItems` (görünüm `item`, gerçek girdi `payload`, Geri Al anahtarı ve
  süresi, erteleme, kapanış özeti); `lib/feed-rules.ts` (saf yetki kuralları:
  başkasının öğesi ile olmayan öğe aynı cevabı alır, kartta olmayan aksiyon
  uydurulamaz, sabit sürede anahtar karşılaştırma); `lib/feed.ts`
  (`currentFeedUser`, `getFeed`, doğrulayan tek yazma yolu `addFeedItem`);
  `lib/feed-handlers.ts`; `app/akis/actions.ts` (önce sahiplen, sonra çalıştır;
  iki sekmeden çift gönderim yok); geliştirmede veritabanısız demo modu;
  `tests/feed.test.ts` (14 test). `components/feed/` snippet'le bayt bayt aynı,
  health-check denetler.
- **anatomy figür kiti şablonlarda**: `scripts/add-figure-kit.mjs` (kit →
  `components/iso/`, CSS importları, font köprüsü, `--example`);
  `scripts/verify-anatomy.mjs` + `npm run verify:anatomy` + CI işi (iki
  şablonda build, typecheck, uyarısız lint, test). Şablonlar hazır:
  `<html class="iso">` tema geçişini kite taşır, figür dizinleri için ESLint
  ayarı.

### Düzeltildi — 2026-10-12

- anatomy figür kiti şablonda `npm run lint`ten 28 hatayla düşüyordu
  (react-hooks 7 derleyici kuralları, `mistakes.md #98`).
- `machine/bootstrap.sh`: anatomy her çalıştırmada son commit'e ilerliyordu ve
  ağ hatası (`set -e`) bütün kurulumu durduruyordu. Artık `ANATOMY_REF`
  commit'ine sabitli, yerel değişikliğe dokunmaz, ağ hatası yalnız uyarı.
- `snippets/agent-feed.tsx`: şablonlarda olmayan `shadow-sm` sınıfı kalktı
  (derinlik ton farkıyla).

### Eklendi — 2026-10-12

- **`snippets/agent-feed.tsx`** — proaktif AI akışı: ajan hazırlar, kullanıcı
  karar verir. Selamlama + "N iş seni bekliyor. Gerisi halledildi." başlığı;
  karar kartı (kaynak · durum, başlık, gerekçe satırı, taslak / metrik gövdesi,
  aksiyonlar, Düzenle, Şimdi Değil, Sohbette Aç); halledilenler tek satır +
  Geri Al; etiketli, aksiyonsuz "Senin İçin De" sponsorlu bölümü. CopilotKit
  gerektirmez; aksiyonlar projenin server action'larıdır.
- **`snippets/agent-feed-core.ts`** — bağımlılıksız sözleşme ve saf mantık:
  `parseFeedItem` (gerekçesiz, aksiyonsuz ya da bozuk aksiyonlu öğe kart
  olmaz), `parseSponsoredItem` (aksiyon taşıyan ya da https olmayan reklam
  reddedilir), `parseActionResult` (özetsiz `ok: true` başarı sayılmaz),
  `feedReducer`, `selectFeed` (sıralama kodda, sponsor tavanı ve boş akış
  tabanı), `greetingFor`, `feedHeadline`.
- **`snippets/agent-feed.test.ts`** — 26 test, kök `npm test` ile koşar.
- `knowledge/patterns.md → AI Feed`: üç kulvar, üretim hattı, `feed_items`
  Drizzle iskeleti, sponsorlu öğe kuralları, ne zaman değil.
- `/agentic feed`, `/snippet agent-feed`; `rules/agentic-ui.md`,
  `agents/agentic-ui-agent.md`, `guides/05-components.md`, `tech-radar.md`,
  `health-check.sh` ve `verify-agentic.mjs` (tsc) listelerine eklendi.

## [Yayınlanmamış] — motion-film

### Eklendi — 2026-10-12 (dördüncü geçiş: arayüz denetimi)

- **`motion-film` 1.3.0** — skill'in sayıları Açılış Zili'nin 125
  animasyonuna uygulandı; yöntem ve tuzaklar geri yazıldı:
  - `reference/ui-audit.md` (yeni): envanter → sınıf → sayı → ölçüm,
    sınıf başına süre/eğri tablosu, ölçümle bulunan tuzaklar (modül CSS'i
    varsayılan eğriyi almıyor, `left` → `translate`/`cqw`, 0'dan sayan veri,
    uzun kademe), son kareyi basan figür deseni (`PlayOnView`).
  - SKILL § 7c ve teslim listesine bir madde.
- **`guides/04-motion.md`**: modül CSS tuzağı, dört eğri token'ı
  (`--ease-brand`, `-in`, `--ease-loop`, `--ease-move`), `exitOf`, çıkış
  %50–60 ease-in, "veri değeri 0'dan sayılmaz", kontrol listesine dört madde.

### Eklendi — 2026-10-11 (üçüncü geçiş: sıfat değil sayı)

- **`motion-film` 1.2.0** — Florence'ın "Opus 5.5 Motion Lab" makalesinden:
  - § 0 "Sıfat değil sayı": sekiz satırlık yönlendirilmiş prompt (GOAL · OUTPUT ·
    TIME · LOOK · MOTION · SHOTS · BANNED · QA), tek kahraman hiyerarşisi.
  - `reference/numbers.md` (yeni): eğri tablosu, sönüm oranı ζ, süre ve kademe,
    vuruş ızgarası, bekleme, kamera, WCAG, sıfat → sayı çevirisi.
  - `reference/prompt-patterns.md`: yönlendirilmiş prompt, canlı yasak listesi,
    kare numaralı inceleme notları, belirti → düzeltme tablosu, fiş tutmak.
  - `reference/video-generation.md`: render sözleşmesi (`renderAt(t)`, 0..N−1,
    `?t` dondurma), döngü kuralları, GIF/X biçimleri. `sound.md`: ses ölçülür
    (1 kare sonra, kosinüs fazı, telefon bandı, −14 LUFS / −2,2 dBTP).
    `review-loop.md`: soğan kabuğu, hız grafiği, sayısal denetim.
  - `assets/motion-tokens.ts` (yeni): `EASE`, `MS`, `STAGGER`, kapalı biçim
    `spring(t, ζ, f)`, JS `bezier()`, `beatFrame`, `holdFor`, `RANK`, `loopPhase`.
  - `assets/film-page.html`: `renderAt(t)` (CSS/WAAPI animasyonlarını da dondurur),
    `?counter` kare sayacı, ilk kare fontlardan sonra.
  - `scripts/film-sheet.mjs`: `--onion`, `--probe` (değer + hız grafiği).
    `scripts/film-video.mjs`: `--gif` (25 fps, tek palet); borudan girdi
    kodlayıcısı açık (`mjpeg`) — önceden ffmpeg 6'da "no stream" ile düşüyordu.

### Eklendi — 2026-10-11 (ikinci geçiş: açıklayıcı figür)

- **`motion-film` 1.1.0** — wheresryan22/anatomy'den (MIT) damıtılan açıklayıcı
  figür kuralları (Meng To'nun "visual explainer" paylaşımı):
  - `reference/explainer-figure.md`: nesne açıklamanın kendisidir, boyut
    (Figür/Kahraman/Destan), doğru önce (saf model), figür kartı ve canlı
    künye, sahne çipleri, hareket (dt kırpma, takip, yay, settle, burst, boşta
    tur, ekran dışında durma ve SON kayıt tuzağı), erişilebilirlik, çizim
    zanaatı, inceleme; Açılış Zili'nde uygulananlar.
  - `assets/figure-kit.ts`: `watchVisibility`, `loop`, `follow`, `spring`,
    `settle`, `burst`, `idleTour`, `quietAnnouncer`, `cueWindow` (tsc --strict temiz).
  - `SKILL.md` § 7b, kod ve referans tabloları, teslim listesine üç madde;
    `sources.md`ye anatomy satırı.
- `machine/bootstrap.sh`: anatomy skill'ini `~/.claude/skills/anatomy`ye klonlar
  (varsa `pull --ff-only`, git deposu değilse dokunmaz); `machine/README.md`.

### Eklendi — 2026-10-11

- **`machine/skills/motion-film/`** — kodla hareket filmi skill'i (bootstrap
  her makinede `~/.claude/skills/`e bağlar). Beş açık çalışmadan
  (awesome-opus5-5-videos, lemo-opuscar, ClaudeAnimationBase, shipvideo,
  PDoomVideo) ve Açılış Zili'nin bekleme filminden damıtıldı:
  - `SKILL.md`: ortam kararı, yönetmenlik (kanca, okumalar, kafiyeli son,
    yerli hamle, doruktan önce durgunluk), hareket ilkeleri, doku, yazı,
    ses, inceleme döngüsü, teslim listesi.
  - `reference/`: yönetmenlik, kamera, mürekkep ve kağıt, kinetik yazı, ses,
    inceleme döngüsü (ölçümle bulunan tuzaklar), video üretimi, prompt
    kalıpları, kaynaklar ve lisanslar.
  - `assets/`: `ink-engine.ts` (boil + basınçlı fırça), `film-kit.ts`
    (kinetik yazı, takip kamerası, kalem zamanı, sel, damla, mühür, lifler,
    ses olayları), `film-sound.ts` (Web Audio tarifleri), `film-page.html`
    (render(t) sözleşmesi).
  - `scripts/`: `film-sheet.mjs` (temas sayfası, şerit, canlı ölçüm + kare
    süresi), `film-video.mjs` (MP4, alt kare bulanıklığı, olay dosyası).
- `knowledge/mistakes.md` #95–97: degrade metinde kinetik harfler, oran +
  asgari boy, hızlı nesne ve takip kamerası.
- Skill listeleri: kök `CLAUDE.md`, `machine/CLAUDE.md`, `machine/README.md`,
  `agents/uiux-agent.md`, `guides/04-motion.md`.

---

## [3.0.0] — 2026-10-03

Ekosistem, canlı projelerin bir yıldır kullandığı tech stack'e yetişti. 2.x
şablonları Next 14 + Tailwind v3 + Framer Motion + next-themes üzerindeydi;
Açılış Zili, ElevenForge ve Mimio ise çoktan Next 16, Tailwind v4 ve kendi
tema sistemlerine geçmişti. Her yeni proje ilk gün bir yükseltmeyle
başlıyordu. Bu sürümle şablonlar, paketler ve belgeler aynı tech stack'i anlatıyor.

Aşağıdaki "Yayınlanmamış" başlıklı Ağustos 2026 kayıtları da bu sürümle yayınlanır.

### Kırıcı Değişiklikler (Breaking)

- **`@ahmetakyapi/theme` 3.0.0 — Tailwind v4.** v3 preset'i
  (`@ahmetakyapi/theme/tailwind`) ve `ahmet-*` renk sınıfları kaldırıldı.
  Yerine `@import "@ahmetakyapi/theme/theme.css";`: sistem rolleri
  (`:root[data-theme]`) + palet katmanı (`[data-palette]`: `signature`
  varsayılan, `verdant`, `ember`, `iris`, her biri açık/koyu) + `@theme inline`
  köprüsü. `:root` varsayılanı artık **açık tema**.
- **`tokens.ts`:** `roles` sistem aynası; `primary` / `primaryInk` / `lineFocus`
  → `palettes[ad][tema]`. Yeni `palettes`, `PaletteName`, `colors.brand`,
  `gradients.brand`. `colors.bg`, `colors.accent`, `gradients.signature` @deprecated.
- **CSS sınıfları:** `.glass` ve `.surface` token tabanlı; `.surface` artık
  bulanık değil, `.glass` opt-in. Yeni `.display-ink(-tight)`, `.app-bg` (palet
  ışığı), `bg-brand`. `bg-signature` eski ad olarak duruyor ve artık mavi.
  `animate-float`, `animate-blink`, `animate-border-rotate` kaldırıldı.
- **`@ahmetakyapi/ui` 3.0.0 — `motion/react`.** Bileşenler `m.*` kullanır:
  uygulama kökünde `<LazyMotion features={domAnimation} strict>` ŞART. Peer
  `framer-motion` ve `next-themes` kaldırıldı; peer `motion >= 12`,
  `react >= 19`. `GlassCard` → `Surface` (eski ad geçici takma ad). `Button`a
  `secondary` ve `danger`. `cn()` `extendTailwindMerge` ile özel punto adlarını
  tanıyor. Varyantlara `DUR`, `SPRING`, `STAGGER`.
- **Şablonlar Next 16.** `nextjs-fullstack` ve `landing`: Next ^16.3,
  React 19.2, Tailwind v4 (`postcss.config.mjs`, config dosyası yok),
  `motion`, ESLint 9 flat config (`"lint": "eslint"`; `next lint` yok),
  `proxy.ts` (middleware değil), tema çerez + `data-theme` (next-themes yok),
  `node --test` + tsx. Yer tutucular `PROJECT_NAME` ve `PROJECT_DESCRIPTION`.
- **impeccable kaldırıldı.** `design:detect` script'leri, CI adımı,
  `hooks/quality-scan.sh` içindeki tarama adımı, `.impeccable/` ve
  `PUPPETEER_SKIP_DOWNLOAD`. Yerini rehberler, `design-reviewer` alt ajanı ve
  health-check'in tasarım denetimi aldı.

### Eklenenler (Added)

- **`guides/`** — projeye başlarken gereken her şey, sırayla: `00-brand-identity`
  (kimlik değişmezleri + palet seçimi), `01-kickoff`, `02-design-tokens`,
  `03-theming`, `04-motion`, `05-components`, `06-nextjs-16` (Next'in kendi
  yükseltme belgesinden doğrulandı), `07-data-auth-security`,
  `08-quality-and-ship`, `09-typography`, `10-component-library`. Her kural kod
  örneği, ✅/❌ ve hangi projede yaşandığıyla.
- **`machine/`** — global `CLAUDE.md`nin depodaki tek kaynağı, `bootstrap.sh`
  (komut, alt ajan ve skill symlink'leri, taste-skill'in kullanılan yedi
  skill'i, builtin eklentiler; yedekli ve tekrar çalıştırılabilir) ve kurulum
  rehberi `machine/README.md`.
- **Kimlik + palet modeli** — "kimlik ortak, palet projeye göre". Varsayılan
  palet `signature`: Açılış Zili'nin lacivert → mavi ailesi
  (`knowledge/decisions.md` → "Palet").
- **Strateji katmanı** — `strategist` alt ajanı, `/kickoff`, `/roadmap`,
  `templates/docs/KICKOFF.template.md`, `knowledge/tech-radar.md`.
- **Yeni alt ajanlar** — `design-reviewer` (arayüzü ekrandan ölçer),
  `content-editor` (Türkçe editörlük). Kayıtlı alt ajan sayısı 2 → 5.
- **Snippet'ler** — `reveal`, `theme-toggle`, `rolling-number` (+ `.module.css`),
  `scroll-progress`, `tab-underline` (kendi `domMax` LazyMotion'ı),
  `use-scroll-lock`; `snippets/ui/` bileşen kütüphanesi ve `snippets/fonts/`.
- **`landing`** — yedi kahraman düzeni (`components/heroes/`,
  `lib/content.ts` → `hero.variant`).
- **`knowledge/mistakes.md` #74–92** — Next 16 / Tailwind v4 / motion dönemi:
  katmansız CSS, twMerge özel punto, `--text-*` çakışması, `PageProps` sırası,
  `next/font` adı, soft 404, `unstable_cache` hatası, kökte `:has()`, sahte
  bcrypt hash, sırsız açık uç, `"use client"` değer sızıntısı,
  `replaceState`, iskelet CLS, `initial={false}`, fill-mode ve fixed modal,
  `position: fixed` zemin, grain harmanlaması, iCloud kopyaları, görsel kotası.
- **`knowledge/patterns.md`** — tema (çerez + `data-theme`), `proxy.ts`,
  motion, "Projelerden Toplanan Desenler" bölümü.
- **Sözleşme testleri 55** (palet kontrastı WCAG formülüyle); health-check'e
  tech stack uyumu kategorisi (v4, flat config, proxy, motion): 13 kategori, 76 kontrol.

### Değişenler (Changed)

- **`knowledge/decisions.md`** — Next 16, motion, Tailwind v4, tema (çerez),
  palet, glass opt-in, CSP ve auth kapsamı kararları "Değişti (2026-10-03)"
  alt başlıklarıyla; eski kararlar silinmedi.
- **Komutlar her projede** — `.claude/commands/*` ve `.claude/agents/*` artık
  `~/.claude/`a symlink'leniyor; içlerindeki yollar `~/dev-starter/...` mutlak.
  `/new-project` (mutlak şablon yolları, `rsync` ile nokta dosyaları, palet
  seçimi, `agentic-chat` overlay, sonunda install + build + typecheck + lint +
  test), `/theme` (v4 `@theme`, palet), `/snippet`, `/check` (v4 / motion /
  proxy / flat config maddeleri; `darkMode: 'class'` maddesi kaldırıldı),
  `/review-ui`, `/deploy`, `/release`, `/agentic` yeni tech stack'e göre yazıldı.
- **Ajan ve kural belgeleri** — `uiux-agent` (impeccable bölümü → skill'ler
  ve rehberler; "her kartta glass" kalktı), `frontend-agent` (Next 16, v4
  iki katman), `gate-agent` (flat config, build → typecheck sırası),
  `backend-agent` (migration deploy'da uygulanmaz, credentials kuralları),
  `rules/design-tokens.md` (rol token adları, `dark:` yasağı, palet ailesi),
  `phases/planning.md`.
- **mistakes.md** — #1, #3, #10, #15–17, #28, #29, #36, #47, #49, #51, #53'e
  yeni tech stack notları; #49–57 sırası düzeltildi.
- **Belgelerdeki hook yeri düzeltildi** — hook'lar `.claude/settings.json`da
  (paylaşılan), `settings.local.json`da değil. CONTRIBUTING'deki `TOOL_INPUT`
  önerisi `hooks/lib/hook-input.sh` (stdin) ile değiştirildi.
- **Global kurallar (`machine/CLAUDE.md`)** — yeni tech stack, kimlik + palet,
  çeviri kokan ifade kuralı; kaldırılan skill'lere (gpt-taste ve diğerleri)
  ve impeccable'a atıflar temizlendi.
- **taste-skill** — yalnızca kullanılan yedi skill kuruluyor; `gpt-taste`,
  `design-taste-frontend-v1`, `stitch-design-taste`, `image-to-code`,
  `industrial-brutalist-ui`, `full-output-enforcement` kaldırıldı.
- `knowledge/themes/keskealsaydim.md` — "Framer Motion kullanma" ile gerçek
  kullanım (yalnız açılış sayfası) arasındaki çelişki giderildi.

### Not

Ağustos kaydındaki "Bilinçli olarak YAPILMAYANLAR" listesinde geçen
`snippets/agent-chat.tsx` hiç yazılmadı; `action-card.tsx` ise sonradan
doğrulanarak eklendi. Tarihçe olduğu gibi bırakıldı.

---

## [Yayınlanmamış]

### CI Regresyonu Onarimi + Gate Pass 7 — 2026-08-27

Bir onceki commit (`17017ad`) **CI'i kirdi**. Yerelde her sey yesildi —
`tsc`, sandbox `vitest` 25/25, `test-hooks` 17/17, `health-check` 70/0/0 —
ama calistirilan hicbir kontrol "bu ekleme MEVCUT bir kontrolu bozdu mu"
sorusunu sormuyordu.

`npm test` (kokte, config'siz `vitest run`) tum repoyu tariyor:

```
Error: Cannot find package '@ag-ui/core' imported from
templates/agentic-chat/__tests__/agui-scenarios.test.ts
Test Files  3 failed | 1 passed
```

#### Duzeltmeler (Fixed)

- **`vitest.config.ts` (yeni, kok)** — `templates/**` ve
  `snippets/agent-tool.test.ts` dislandi. Gerekce dosyada yazili:
  `@copilotkit/react-core` ve `@ag-ui/*` **bilincli olarak** kok bagimlilik
  degil; dev-starter bir bilgi ve sablon deposu, agentic bir uygulama degil.
  Kurulmalari kilidi ve kurulum suresini gereksiz sisirir

#### Eklenenler (Added)

- **`.github/workflows/ci.yml` → `agentic` isi** — dislanan 25 test artik
  CI'da kosuyor. `npm run verify:agentic` gecici dizinde pin'li kurulum yapip
  `tsc --noEmit` + `vitest run` calistirir. Bu is olmasaydi testler yalnizca
  birinin elle komut yazmasiyla calisirdi — yani pratikte hic
- **`agents/gate-agent.md` → Pass 7 (kosullu)** — `rules/agentic-ui.md`
  "Gate'ten gecmez" diyordu ama Gate bu kuraldan habersizdi: kural kagitta,
  ihlal kodda (`mistakes.md #46`). Pass 7 yalnizca diff'te agentic kod varsa
  calisir; calismadiysa raporda **acikca "uygulanmadi"** yazilir.
  Alti somut kontrol + `npm run verify:agentic`
- **`knowledge/mistakes.md #73`** — "yeni seyi dogrulamak, bozdugunu
  dogrulamak degildir". Bu dosyadaki ayni dersin 7. tekrari

#### Dogrulama — bu sefer CI ne calistiriyorsa o

```
verify:lock  ✅   lint --max-warnings 0  ✅   typecheck  ✅   test  ✅
verify:exports  ✅   design:detect  ✅   test-hooks  ✅   health-check  ✅
verify:agentic  ✅
```

### Agentic: Senaryo Mock'u, Testler ve Tekrarlanabilir Dogrulama — 2026-08-27

Onceki commit araclari ekledi ama iki bosluk birakti: (1) `rules/agentic-ui.md`
"test olmadan Gate'ten gecmez" diyordu ama ekosistem hicbir test ornegi
vermiyordu — talep ettigi seyi gostermiyordu; (2) `tsc` dogrulamasi bir kez,
gecici bir dizinde yapilmisti, tekrarlanabilir degildi.

#### Eklenenler (Added)

- **`templates/agentic-chat/lib/agui-scenarios.ts`** — protokolun tam kelime
  dagarcigini ureten senaryo kutuphanesi: `text`, `tool`, `widget`, `card`,
  `interrupt`, `steps`, `state`. Ayni kaynak hem mock endpoint'i hem testleri
  besler, boylece test ile calisan uygulama ayrisamaz
- **`templates/agentic-chat/__tests__/agui-scenarios.test.ts`** — fixture'lari
  AG-UI'in **kendi runtime Zod semalarina** karsi dogrular (34 sema mevcut).
  Elle yazilmis olay dizileri sessizce eskir; bu test tip kontrolunun
  goremedigini gorur. 19 test
- **`templates/agentic-chat/__tests__/agui-contract.test.ts`** — kitabin
  "tel uzerinde" dikisi: gercek `HttpAgent`, sahte `fetch`, gercek SSE
  byte'lari. Protokolun IKI yonunu de sabitler. 4 test
- **`snippets/agent-tool.test.ts`** — `rules/agentic-ui.md`nin istedigi cift
  iddia: donus degeri (modelin gordugu) + yan etki (kullanicinin gordugu)
- **`templates/agentic-chat/vitest.config.ts`** — `@copilotkit/react-core`
  inline; almazsa Node paketin CSS import'unu cozemez
- **`scripts/verify-agentic.mjs`** + `npm run verify:agentic` — gecici dizinde
  pin'li bagimliliklari kurar, snippet ve template'leri kopyalar,
  `tsc --noEmit` + `vitest run` calistirir. Ayrica `@ag-ui/client` pin'inin
  CopilotKit'in bagimliligiyla ayni oldugunu ve cift kopya olusmadigini
  dogrular. Ag gerektirdigi icin health-check'in varsayilan yolunda DEGIL
- **`knowledge/mistakes.md #72`** — agentic kodu test ederken `.css` cozumleme
  hatasi. Iki cozum: vitest inline, ve daha iyisi handler'i CopilotKit import
  etmeyen bir dosyada tutmak

#### Degisenler (Changed)

- **`app/api/agent/route.ts`** — senaryo secilebilir hale geldi
  (`?scenario=card`). Deterministik id uretir, boylece testler sabit degerlere
  karsi iddia kurabilir
- **`snippets/agent-tool.tsx`** — handler hook'tan ayrildi
  (`createFindFlightsHandler`). Sebep mimari: hook'un icine gomulu bir closure'i
  test etmek React render etmeyi gerektirir; sade fonksiyon dogrudan cagrilir
- **`scripts/health-check.sh`** — iki ucuz agentic kontrolu: script'in varligi
  ve `@ag-ui/client` pin'inin sabit olmasi. 68 -> 70 kontrol
- `rules/agentic-ui.md`, `templates/agentic-chat/README.md`, `CLAUDE.md` —
  senaryo tablosu, test tablosu ve `verify:agentic` belgelendi

#### Dogrulama

```
npm run verify:agentic   ✅ pin uyumlu, cift kopya yok, tsc temiz, vitest gecti
vitest                   25/25   (19 sema + 4 contract + 2 tool)
test-hooks.sh            17/17
health-check.sh          70 basarili, 0 uyari, 0 hata
```

**Kontrolun kendisi test edildi**: pin bilerek `^0.0.57` yapildiginda ve
snippet'e bilerek tip hatasi eklendiginde `verify:agentic` her iki durumda da
kirmiziya dustu. Yesil oldugu icin degil, **kirmizi olabildigi icin** guveniliyor.

### Agentic UI Araclari — 2026-08-27

Bir onceki commit bilgiyi isledi ama kod yazmadi; template/snippet'ler
"dogrulanmadan yazilamaz" gerekcesiyle ertelenmisti. Bu commit o gerekceyi
**dogrulama yaparak** kaldiriyor: `@copilotkit/react-core@1.69.2` gercek tip
tanimlari okundu ve her dosya `tsc --noEmit` ile derlendi.

#### Eklenenler (Added)

- **`snippets/agent-tool.tsx`** — `useFrontendTool`: veri toplayan tool +
  widget (`followUp: false` ve modele soylenmesi gereken ipucu dahil)
- **`snippets/action-card.tsx`** — `useRenderTool`: sunucu tool'u karti,
  Geri Al ve **guvenli sonuc cozumu** (uc durum: tamamlanmadi / gecerli JSON
  degil / alanlar yok). Undo modele ugramaz
- **`snippets/agent-approval.tsx`** — `useHumanInTheLoop`: geri alinamaz
  aksiyon oncesi onay; secenekler sunucudan gelir, istemci genel kalir
- **`templates/agentic-chat/`** — AG-UI overlay. `app/api/agent/route.ts`
  anahtarsiz ve modelsiz calisan bir SSE mock'u yayinlar; gercek agent'a gecis
  tek env degiskeni. README `maxDuration` olcumunu POC'nin ilk isi olarak
  isaretler
- **`agents/agentic-ui-agent.md`** — yeni rol (kisaltma **AG**). Uc karar
  agaci (tool nereye / kontrol hangi seviyede / model mi kod mu) + teslim
  oncesi 11 maddelik kontrol listesi
- **`.claude/commands/agentic.md`** — `/agentic` komutu: tool, kontrol, state,
  dsl, test, kurulum, denetle
- **`hooks/quality-scan.sh` kontrol #8 ve #9** — dogrulanmamis tool sonucu
  cast'i ve `@ag-ui/*` aralik surumu. Ikisi de **uyari**, bloklamaz
- **`scripts/test-hooks.sh`** — dort yeni davranis testi; ikisi yanlis pozitif
  olmadigini kanitliyor. Toplam 13 → 17 test
- **`knowledge/mistakes.md #70, #71`** — ikisi de tahminle degil `tsc` ile
  bulundu:
  - #70 `useRenderTool` status'u string literal, `useFrontendTool` enum verir
  - #71 `@ag-ui/client` latest kurmak cift kopya yaratir, `HttpAgent` tipi
    `AbstractAgent`e atanamaz hale gelir
- **`knowledge/patterns.md` → Dogrulanmis API Haritasi** — Angular → React v2
  karsiliklari, `FrontendTool` gercek sekli, React'te olup kitapta olmayan iki
  ozellik (`openGenerativeUI.sandboxFunctions`, `available` bayragi)

#### Degisenler (Changed)

- `rules/agentic-ui.md` — "benimsenmedi" notu "benimsenmedi, ama araclar hazir"
  oldu; **Dogrulanmis Yigin** bolumu eklendi (surum pin kurali dahil)
- `knowledge/patterns.md` — "hicbiri calistirilmadi" uyarisi gercege cevrildi:
  derlendigi kesin, davranis POC'de olculecek
- `CLAUDE.md`, `agents/AGENT_PROTOCOL.md` — yeni agent, komut, template ve
  snippet'ler kayitli; snippet sayisi 10 → 13
- `.claude/commands/snippet.md` — uc yeni snippet listelendi

#### Yontem notu

Ilk yazilan kod **iki kez** derlemedi ve her iki hata da bu commit'in
degerini olusturdu: yanlis hook secildi (`useRenderToolCall` v2'de argumansiz)
ve surum pin'i kacirildi. Tahminle yazilsaydi ikisi de projeye sizacakti.
`agents/agentic-ui-agent.md` bu yuzden kendi Dogrulama Disiplini bolumunu
tasiyor.

### Agentic UI Bilgi Tabani — 2026-08-26

Manfred Steyer'in *Agentic UI with Angular* kitabi (v1.0.0, Agustos 2026) uctan
uca okundu; Angular'a ozel olmayan kisim ekosisteme islendi. **Kod yazilmadi,
bagimlilik eklenmedi** — bu tamamen bir bilgi ve karar hazirligi commit'i.

#### Eklenenler (Added)

- **`rules/agentic-ui.md`** — 10 kirilamaz kural (guardrail sunucuda durur,
  model asla yetkilendirme karari vermez, least privilege, aksiyon sinifina gore
  kontrol seviyesi, tool sonucu string'dir, uretilen kod sandbox'ta calisir,
  model hesaplamaz, belge tool'lari URL dondurur, token butcesi bir
  guardrail'dir, seffaflik pazarlik konusu degil) + protokol haritasi
  (AG-UI / MCP / A2A / A2UI / MCP Apps) + test zorunluluklari.
  Dosya **"benimsenmedi"** notuyla acilir
- **`knowledge/patterns.md` → Agentic UI** — 5 desen: Atomik Agent Tool'lari,
  DSL Siniri, Deterministik Dogrulama Katmani, Action Card + Undo,
  Protokol = Test Siniri. Kod ornekleri Angular'dan React'e cevrildi ve
  **dogrulanmadi olarak isaretlendi**
- **`knowledge/mistakes.md` #58–69** — 12 onleyici kayit. Bu bolum diger
  bolumlerden farkli: burada yasanmis hata yok, **baskasinin yasadigi** tuzaklar
  var. Bolum basligi bunu acikca soyluyor
- **`knowledge/decisions.md` → Agentic UI (ACIK KARAR)** — benimsenmedi.
  Karari bekleten uc soru kayit altinda: Vercel sure limiti olculmedi, AG-UI mi
  AI SDK mi belirsiz, hangi projede baslanacagi secilmedi

#### Degisenler (Changed)

- `CLAUDE.md` ve `agents/AGENT_PROTOCOL.md` kural tablolarina `agentic-ui.md`
  satiri eklendi
- `CLAUDE.md` agacindaki bayat sayilar duzeltildi: mistakes 51 → 69,
  patterns "15+" → 33 + 5

#### Bilincli olarak YAPILMAYANLAR

Ilk analizde onerilen ama **doğrulanamadigi icin ertelenen** uc madde:

- **`templates/agentic-chat`** — CopilotKit React API'sine karsi calistirilip
  dogrulanmadan template yazmak, `mistakes.md #53` ve `#49`un tam tekrari olur
  (template'te calismayan config / config'siz script). Template calisan bir
  baslangic noktasidir; dogrulanmamis olani olamaz
- **`snippets/agent-chat.tsx`, `snippets/action-card.tsx`** — ayni gerekce.
  `snippets/` "test edilmis bilesenler" demek
- **`hooks/quality-scan.sh` yeni taramalar** — sifir agentic kod uzerinde
  regex tabanli kontrol eklemek yalniz yanlis pozitif uretir ve commit bloklar.
  Kontrol, korudugu kod var oldugunda eklenir

Ucu de ilk POC'den sonra, calisan koda karsi yazilacak.

### CI Kilit Uyusmazligi — 2026-08-17

Denetim merge'unden (`b783080`) sonra CI'in **iki isi de ilk adimda** oldu:
`npm ci` → `Missing: devtools-protocol from lock file`. Lint, typecheck, test,
build, verify:exports, design:detect, security scan — hicbiri calismadi.

**Sebep**: `package-lock.json` yerelde Node 24 / npm 11 ile uretilmisti, CI
`.nvmrc` uzerinden Node 22 / npm 10 kullaniyordu. npm 11 `chromium-bidi`nin
`devtools-protocol: "*"` PEER bagimliligi icin tepe seviye kilit girdisi yazmaz,
npm 10 onu sart kosar. Kilit yerelde gecerli, CI'da gecersizdi — ve yerelde
`npm ci` hic calistirilmadigi icin commit aninda hicbir belirti yoktu.

#### Duzeltmeler (Fixed)

- **package-lock.json yeniden uretildi** — eksik uc `devtools-protocol` girdisi
  geri geldi. Hem npm 10 hem npm 11 ile `npm ci --dry-run` dogrulandi
- **`.nvmrc` 22 → 24** — kilidi YAZAN npm ile OKUYAN npm artik ayni major.
  Uyusmazligin kaynagi buydu; kilidi duzeltmek tek basina tekrarini engellemez

#### Eklenenler (Added) — tekrarini engelleyen katmanlar

- **`scripts/verify-lockfile.mjs`** (`npm run verify:lock`): kilitteki her
  bagimlilik kenarini — dependencies, optionalDependencies **ve
  peerDependencies** — cevrimdisi cozer. CI'i duseren kenar bir PEER'di; yalnizca
  `dependencies` bakan bir kontrol onu goremezdi. Aga cikmaz, milisaniyede biter.
  Ek olarak `package.json` ↔ kilit kok girdisi senkronunu ve yerel Node major'inin
  `.nvmrc` ile uyumunu kontrol eder
- **`hooks/quality-scan.sh` kontrol #7**: `package.json` veya `package-lock.json`
  stage'lendiyse kilit dogrulanir; senkron degilse commit **bloklanir** (uyari
  degil, hata — CI'in ilk adimini dusuren bir sey uyari olamaz)
- **CI'da `npm ci`den ONCE `verify:lock` adimi**: hata mesaji artik "Missing: X
  from lock file" degil, hangi paketin hangi kenarinin kirik oldugu.
  `node_modules` gerektirmedigi icin kurulumdan once calisabiliyor
- **`scripts/test-hooks.sh`e 4 davranis testi** (9 → 13): kirik kilit bloklanir ·
  kilide yazilmayan bagimlilik bloklanir · tutarli kilit gecer (yanlis alarm
  commit'i durdurur, en pahali hata) · kilide dokunulmayan commit'te kontrol hic
  calismaz. Sandbox gercek verifier'i kopyalar — kopya mantik test edilseydi test
  gecerken uretimdeki script bozuk kalabilirdi
- **`scripts/health-check.sh`**: kilit tutarliligi + Node/`.nvmrc` major uyumu
  kontrolleri (58 → 63 kontrol noktasi)
- **`knowledge/mistakes.md` #57** — "Bir kilit dosyasi, onu ureten arac surumuyle
  birlikte bir sozlesmedir"

#### Belge duzeltmeleri (Docs)

- README ve CLAUDE.md hala `.claude/settings.local.json` diyordu; onceki commit
  onu `settings.json` olarak versiyonlanan paylasilan dosyaya tasimisti
- `scripts/` agacina `test-hooks.sh` ve `verify-lockfile.mjs` eklendi

Olcum: health-check 63/0/0 · test-hooks 13/13 · test 11/11 · lint temiz ·
typecheck temiz · verify:lock temiz · verify:exports temiz · `npm ci --dry-run`
npm 10 ve npm 11'de temiz

### Kapsamli Denetim — 2026-08-17

14 agent'lik bir denetim ekosistemin tamamini taradi; 79 bulgu dogrulama
asamasindan gecti. Cikan tema: **kontrollerin cogu kendi konusunu test
etmiyordu.** Uc guvenlik agi ayni anda kirikti ve ucu de yesil rapor veriyordu.

#### Duzeltmeler (Fixed) — kirik olanlar

- **@ahmetakyapi/ui npm'de App Router'da kirikti**: tsup bundle ederken
  kaynaktaki `'use client'` direktifini dusuruyordu. Yayindaki 2.1.0 bir Server
  Component'ten import edilince kiriliyordu. `tsup.config.ts` + banner eklendi;
  `verify:exports` artik dist'in ILK satirini kontrol ediyor (negatif test
  edildi: banner'siz exit 1, banner'la exit 0)
- **gate-guard.sh ve quality-scan.sh 5 aydir no-op'tu**: girdiyi `TOOL_INPUT`
  environment variable'indan okuyorlardi; Claude Code STDIN'den JSON veriyor.
  Secret taramasi, `.env` kontrolu, `@ts-ignore` ve impeccable taramalarinin
  hicbiri bir kez bile calismadi. Ikinci hata: `awk '{print $NF}'` markdown
  tablosunun bos son alanini okuyordu (`$(NF-1)` olmali) — hook calissaydi bile
  Gate PASSED olan story'yi bloklayacakti. Ikisi de duzeltildi
- **CI'in guvenlik taramasi ters calisiyordu**: `! grep ... || echo "temiz"`
  idiomu sizinti VARKEN hem eslesen satiri basip hem "No secrets found" yazip
  exit 0 veriyordu. Fixture ile repro edildi ve acik `if`/`exit 1`'e cevrildi
- **templates/nextjs-fullstack'te postcss.config.js hic yoktu**: Tailwind tek
  bir utility bile uretmiyordu — bu sablondan uretilen her proje tamamen
  stilsiz aciliyordu. `build`, `tsc` ve `lint` ucu de yesil veriyordu
- **ESLint hic calismamisti**: bagimliliklar kurulu degildi (config onlari
  import ediyordu), CI adimi `|| true` ile maskeliydi, health-check yine de ✅
  diyordu. Ilk gercek kosu 128 bulgu verdi — tamami `no-undef` false-positive'i
  oldugu icin dogru duzeltme config'teydi. Ayrica flat config'te `ignores:
  ['dist/']` ic ice `dist`'i kapsamiyordu (`**/dist/**` olmali)
- **knowledge/patterns.md iki calismaz kod ornegi dagitiyordu**: next-auth v5
  route handler'i (`handlers as GET` — tum objeyi handler saniyor; canli
  acilis-zili dosyasindan dogrulandi) ve cursor pagination (cursor siralanmayan
  UUID sutununda, yon ters — SESSIZ bozulur, ilk sayfa dogru gorunur)
- **templates/nextjs-fullstack/.gitignore migration'lari yok sayiyordu**
  (`drizzle/`) — `immutable-architecture` §3'un tam ziddi
- **@ahmetakyapi/theme imleci kosulsuz gizliyordu** (`cursor: none !important`):
  paketi yalnizca token icin kuran tuketicide bile imlec kayboluyordu ve
  `!important` yuzunden geri alinamiyordu. Artik `data-custom-cursor` kancasina
  bagli

#### Eklenenler (Added)

- **`scripts/test-hooks.sh`** — hook'larin 9 davranis testi. Gercek Claude Code
  payload'i verip exit kodunu dogrular. Eski kodda 3/9 basarisiz veriyor, yeni
  kodda 9/9 geciyor. health-check artik varlik degil davranis test ediyor
- **Test altyapisi** — vitest + `tests/contract.test.ts` (11 assertion).
  `bugfix-protocol.md`'nin TDD zorunlulugu ve Gate Pass 4'un `npm test`'i
  ilk kez icra edilebilir. Imza ease egrisi, `cn()` merge sirasi ve degrade
  token'i artik sessizce degisemez
- **`prefers-reduced-motion` destegi** — ekosistemde 34 framer-motion dosyasi
  vardi ve hicbirinde yoktu. Paket CSS'i, iki sablon, CustomCursor, useMagnetic
  ve useCardTilt kapsandi
- **health-check'e yapisal invaryant**: `@tailwind` kullanan bir sablonda
  `postcss.config.*` ZORUNLU. Derleyicinin goremedigi hata sinifini yakalar
- **`.claude/agents/gate.md` ve `deploy.md`** — ilk gercek Claude Code
  subagent'lari (ince sarmalayici; rol tanimi `agents/` altinda tek kaynak)
- **`.claude/settings.json`** — hook'lar artik paylasilan/versiyonlanan
  dosyada; `settings.local.json` gitignore'landi (icindeki olu Windows yolu
  `C:\Old Projects\...` silindi)
- Iki sablona `error.tsx` + `not-found.tsx`, guvenlik basliklari
  (`poweredByHeader: false`, nosniff, Referrer-Policy, X-Frame-Options,
  Permissions-Policy), `.nvmrc`, kok `engines: node >=22.18`
- `mistakes.md` #52–#56, tema dosyalarina `Kaynak: <yol> — <tarih>` satiri

#### Degistirilenler (Changed)

- **`~/dev-starter` symlink olusturuldu** — 39 referans (agent dosyalari, her
  iki sablonun CLAUDE.md'si, global CLAUDE.md) var olmayan bir yola isaret
  ediyordu. Tek symlink, sifir dosya degisikligi
- **commit-conventions.md gercege uyduruldu**: "Turkce degil, Ingilizce" kurali
  kaldirildi. Ekosistemin referans projesi `acilis-zili`'nin 50 commit'inin
  48'i Turkce ve iyi yazilmis. Yeni kural: tip/scope Ingilizce, description
  proje dilinde. *Iyi yapilmis isi degistirmeye zorlayan kural, yanlis kuraldir*
- **"auth tam uygulama" iddiasi kaldirildi** — sablonda next-auth, auth.ts,
  middleware.ts ve adapter tablolari yok. README, CLAUDE.md ve new-project.md
  durustlestirildi; `.env.example` karsiligi olmayan degiskenleri artik
  "kurulu degil" basligi altinda tutuyor
- **design-tokens.md kendi kendisiyle celisiyordu**: `rgba()` CRITICAL ihlal
  sayiliyordu ama ayni dosya rgba'li multi-layer shadow oneriyordu. Alfa
  kanalli golge katmanlari istisnaya alindi
- `AGENT_PROTOCOL.md` artik SDK subagent'i oldugunu iddia etmiyor; birebir
  yinelenen SDK blogu silindi
- `uiux-agent.md`: detector bulgulari AI-Slop tablosuyla "ayni liste" degil,
  6 satir vs 59 kural — alt kume oldugu yazildi
- `deploy-agent.md` + `release-maintenance.md`: `NEXTAUTH_SECRET`/`URL` (v4)
  → `AUTH_SECRET`/`AUTH_URL` (v5)
- Tema listeleri guncellendi: `acilis-zili` eklendi, Mimio duzeltildi
  (`#0c1620` → canli deger `#050b16`), `digynotes` **arsiv** olarak isaretlendi
  (proje diskte yok), `e2e-polish.md` `prisma/seed.ts` → `scripts/seed.ts`
- 7 slash komutuna `argument-hint` eklendi

#### Olcum

- `bash scripts/health-check.sh` → **61 basarili, 0 uyari, 0 hata**
- `bash scripts/test-hooks.sh` → 9/9 (eski kodda 3 basarisiz)
- `npm test` → 11/11 · `npm run lint` → temiz · `npm run typecheck` → temiz
- `node scripts/verify-package-exports.mjs` → tum girisler dogrulandi
- `npm run design:detect` → 0 bulgu

### Degistirilenler (Changed)

- **Degrade yasagi KALDIRILDI**. 2.1.0'da eklenen "degrade metin yasak" ve
  "degrade yalnizca 3 yerde" kurallari geri alindi. Uygulamada fazla kati
  cikti: `acilis-zili`, `onepiece-hub` ve `ahmetakyapi.com` ucu de degradeyi
  kasitli ve dogru kullaniyordu; kural onlari kotulestirecekti.

  Yerine iki bagalayici madde: **(1)** tekrar eden degrade token'dan gelir,
  **(2)** degrade metin solid fallback tasir (`@supports` + `color`). Violet de
  yasak degil artik — palete eklenmeli ya da sizinti oldugu kabul edilmeli.
  Ayrimi sayiya degil **token tanimina** bakarak yap.

- **Agent dosyalari bastan gozden gecirildi** — hepsi dogrulama yapmaya zorluyor.
  Onceki hallerinde her sey duz yazi kontrol listesiydi; agent kodu okuyup
  "kontrol ettim" diyebiliyordu. Gate'in 6 pass'i artik komut calistiriyor,
  FE/BE/UI/DP'ye teslim oncesi dogrulama blogu eklendi, BA kanitsiz teslimati
  geri ceviriyor.

- **Teknoloji referansi gercek olculere gore duzeltildi**: ekosistem Next 15 /
  React 19 / Tailwind v4'te degil — cogunluk hala **14 / 18 / v3**, yalnizca iki
  proje 16 / 19 / v4'te. Repo tablosu 5 projeden 12'ye cikarildi.

### Eklenenler (Added)

- `scripts/audit-project.sh` — bir projeyi 8 standarda karsi denetler
- `knowledge/live-projects-audit.md` — 12 canli projenin durumu
- `knowledge/themes/acilis-zili.md` — 6. tema dosyasi
- `AGENT_PROTOCOL.md → Dogrulama Disiplini` — bu oturumda yanlis cikan alti
  iddianin kaydi ve "kontrolun kendisini de kontrol et" kurali

### Duzeltmeler (Fixed)

- **@ahmetakyapi/theme@2.1.0 ve @ahmetakyapi/ui@2.1.0 npm'de yayinlandi.**
  1.0.0 Mart'tan beri import edilemiyordu; temiz dizinde kurulup dogrulandi
- `onepiece-hub` (PR #3), `ahmetakyapi.com` (PR #1), `ramazan-vakitleri` (PR #2)

---

## [2.1.0] — 2026-08-16

### Eklenenler (Added)

- **Impeccable entegrasyonu**: Tasarim sozlugu Claude Code plugin'i olarak kuruldu
  (`impeccable@impeccable`, 23 komut). `.impeccable/config.json` ile proje ayarlari
- **Imza degradesi token'i**: `gradients.signature` + `bg-signature` utility —
  ekosistemin TEK renk degradesi (indigo→blue→cyan)
- **Degrade Disiplini kurali**: `rules/design-tokens.md` — degrade yalnizca 3 yerde
  (birincil eylem, marka dosemesi, secili gezinme satiri)
- **AI-Slop Yasaklari**: `rules/design-tokens.md` — detector'in yakaladigi 6 kalip
- **Impeccable sozlugu**: `agents/uiux-agent.md` — 11 komutluk tasarim dili + cakisma kurali
- **Tasarim taramasi**: `npm run design:detect` / `design:detect:json` / `npm run health`
- **health-check 12. kategori**: config kontrolu, token disi degrade taramasi,
  violet sizintisi taramasi, detector calistirma
- **quality-scan 6. adim**: commit aninda staged UI dosyalarinda slop taramasi
- **LICENSE**: MIT — kok dizin + her iki pakette
- **ESLint yapilandirmasi**: Her iki sablona `.eslintrc.json` eklendi
  (`next/core-web-vitals` + no-console / no-var / prefer-const)
- **DESIGN.template.md iki katmanli oldu**: Resmi DESIGN.md spec'inin YAML frontmatter
  token semasi (impeccable ve DESIGN.md-uyumlu araclarin okudugu katman) + mevcut
  9 bolumluk gorsel hafiza formati. Ikisi arasinda esleme tablosu eklendi ki
  `/impeccable document` ciktisi format catismasi yaratmasin
- **Ekosistem geneli Do's and Don'ts**: DESIGN sablonunun 7. bolumune proje bazinda
  tartisilmayan 6 kural eklendi (degrade disiplini, violet yasagi, layout animasyonu, emoji)
- **health-check template kontrolu**: Lint script'i olan sablonda ESLint config var mi
- **`scripts/verify-package-exports.mjs`**: Manifest'in vaat ettigi her yolu
  (`main`, `module`, `types`, `exports`, `files`) kontrol eder ve giris noktalarini
  gercekten yukler. `npm run verify:exports` — CI'a da eklendi
- **mistakes.md #42-50**: Impeccable denetimi, npm yayin hazirligi ve sablon
  dogrulamasindan cikan 9 yeni kayit

### Duzeltmeler (Fixed)

- **CI paketin sozlesmesini dogrulamiyordu**: `Verify exports` adimi build'in urettigi
  `dist/tokens.js`'i require ediyordu — `package.json`'un isaret ettigi `dist/index.js`'e
  hic bakmadi. Kirik paketin 5 ay fark edilmemesinin sebebi buydu. Adim artik
  `verify:exports` script'ini calistiriyor. CI ayrica Node 20 → 22 (impeccable engines)
  ve `PUPPETEER_SKIP_DOWNLOAD` ile Chrome indirmesini atliyor
- **@ahmetakyapi/theme paketi kirikti**: build `dist/tokens.*` uretiyordu ama
  `package.json` `dist/index.*` isaret ediyordu — paket npm'den import edilemiyordu
  (yayindaki 1.0.0 Mart'tan beri bu hatayla duruyor). Build entry `--entry.index` ile duzeltildi
- **Degrade metin kaldirildi**: `.text-gradient` / `.text-gradient-warm` utility'leri ve
  `bg-clip-text` kullanimlari → solid `.text-accent`
- **CustomCursor layout thrash**: `width`/`height` animasyonu → `transform: scale()`
  (3 dosyada; olcek ic katmana alindi ki imlec konum takibi gecikmesin)
- **Emoji ikonlar**: `nextjs-fullstack` sablonunda emoji → `lucide-react`
  (repo kendi kuralini ihlal ediyordu)
- **Testimonial avatarlari**: 3 ayri degrade → solid marka renkleri, WCAG AA kontrastiyla
- **Sablonlarda lint calismiyordu**: `"lint": "next lint"` script'i ve eslint bagimliliklari
  vardi ama config dosyasi yoktu — `npm run lint` interaktif kurulum sihirbazina dusuyordu
- **Bozuk `eslint-disable` direktifi**: `Logos.tsx`'te aciklama tire ile eklenmis, ESLint
  tireden sonrasini kural adi sanip 2 hata uretiyordu. Key artik index'e dayanmiyor,
  disable satirina gerek kalmadi
- **Isik modu kontrasti**: `nextjs-fullstack` sablonunda baslik ve kart metinleri sabit
  `text-slate-100` idi — `enableSystem` acik oldugu icin isik modunda gorunmez oluyordu

### Degistirilenler (Changed)

- **Violet/purple temizligi**: Marka paleti indigo·blue·cyan·emerald·sky olarak netlesti.
  5 farkli elle yazilmis "marka degradesi" tek `bg-signature` token'ina indirildi
- **@ahmetakyapi/theme + ui**: 2.1.0 — npm yayin metadata'si eklendi
  (license, repository, homepage, bugs, keywords, publishConfig, sideEffects, prepublishOnly)
- **@ahmetakyapi/ui**: `@ahmetakyapi/theme` bagimliligi `*` → `^2.1.0`

### Olcum

- Impeccable detector: **16 bulgu → 0**
- Ekosistem health check: **57 basarili, 0 uyari, 0 hata**
- Her iki sablon: `tsc --noEmit` temiz, `next lint` temiz, `next build` basarili
- `bg-signature` ve `.text-accent` uretilen CSS'te dogrulandi (light + dark)

### Bekleyen

- `knowledge/themes/*.md` (5 dosya) henuz YAML frontmatter token katmanini tasimiyor.
  Bunlar canli projeleri belgeliyor; token degerleri tahmin edilemez, her tema kendi
  projesinden dogrulanarak eklenmeli
- npm yayini: `@ahmetakyapi/theme@2.1.0` ve `@ahmetakyapi/ui@2.1.0` hazir, yayinlanmadi

---

## [2.0.0] — 2026-03-25

### Eklenenler (Added)

- **Agent Sistemi**: 7 agent dosyasi (BA, UI, FE, BE, Gate, Deploy + AGENT_PROTOCOL)
- **Gate Agent**: 6-pass kalite kontrolu (Requirements, Compliance, Security, Tests, Performance, UI) + auto-fix
- **Kural Dosyalari**: 7 kural (immutable-architecture, design-tokens, commit-conventions, bugfix-protocol, dev-cycle, routemap-discipline, context-curation)
- **Faz Dosyalari**: Planning (P1-P6), E2E & Polish (E0-E5), Release & Maintenance
- **Enforcement Hook'lari**: gate-guard.sh, quality-scan.sh, routemap-sync.sh — Claude Code'a entegre
- **Skill Komutlari**: /check, /review-ui, /deploy, /snippet, /theme, /new-project, /release
- **Snippet'ler**: modal, drawer, form, skeleton, toast, confirm (mevcut 4'e ek olarak)
- **Ecosystem Health Check**: scripts/health-check.sh — 11 kategori, otomatik dogrulama
- **CI/CD**: TypeScript kontrolu, guvenlik taramasi, design token kontrolu, ecosystem health check
- **Doc Template'leri**: ROUTEMAP, PRODUCT, ARCHITECTURE, SCREENS sablonlari
- **ESLint + Prettier**: Root seviye yapilandirma
- **EditorConfig**: Tuketici IDE tutarliligi

### Degistirilenler (Changed)

- **Button bilesen**: Hardcoded renkler (`bg-indigo-600`) → semantic token (`bg-ahmet-indigo`)
- **Button bilesen**: Dark/light mode parity eklendi
- **CLAUDE.md**: Tam ekosistem dokumantasyonu ile yeniden yazildi
- **AGENT_PROTOCOL.md**: Lifecycle fazlari, enforcement hook'lari, context curation eklendi
- **CI workflow**: Build-only → quality checks + ecosystem health
- **knowledge/patterns.md**: Error handling, form submission, middleware auth, pagination, file upload, image optimization desenleri eklendi
- **knowledge/mistakes.md**: 32 → 37 hata kaydi (async context, migration rollback, edge limits, framer bundle, npm workspace)

### Duzeltilen (Fixed)

- Button bileseninde design token ihlali (rules/design-tokens.md)
- Ghost ve outline varyantlarinda dark/light mode eksikligi

---

## [1.0.0] — 2026-03-20

### Eklenenler (Added)

- Monorepo yapisi (npm workspaces)
- `@ahmetakyapi/theme` paketi — CSS tokenlari, Tailwind preset, animasyon degerleri
- `@ahmetakyapi/ui` paketi — GlassCard, Button, Chip, CustomCursor + hooks + variants
- Proje sablonlari: nextjs-fullstack, landing
- Snippet'ler: animated-number, infinite-scroll, og-image, search-bar
- Knowledge base: mistakes.md (32 hata), patterns.md, 5 tema dosyasi
- BA ve UI/UX agent dosyalari
- Temel CI pipeline (build + export verify)
