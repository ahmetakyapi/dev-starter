# Tasarım Yönü Kataloğu

> Her yeni proje farklı görünür. Palet, hero, uygulama kabuğu, kart ve popup
> dili projenin işine göre SEÇİLİR; "geçen projedeki gibi" bir gerekçe değildir.
> Seçim akışı: `/kickoff` üç yön adayı sunar → kullanıcı seçer → `docs/DESIGN.md`
> frontmatter'ına `direction:` yazılır → `knowledge/direction-log.md`'ye kayıt düşer.
> Yardımcı araç: `npm run direction -- --help` (`scripts/pick-direction.mjs`).

**Bu dosyanın sözleşmesi:** her yön `### \`kimlik\` — Ad` başlığıyla açılır ve
`Etiket` satırı taşır; `pick-direction.mjs` ve health-check bu iki şeyi okur.
Yeni yön eklerken `Etiket` satırını ve aşağıdaki sabit alanları (Palet, Yazı,
Biçim, Hero, Kabuk, Kart, Popup, Grafik, Boş Durum, Hareket, Yasak) eksiksiz yaz.

---

## Temel Kurallar

1. **Aynı görünüm yasağı.** Son beş projenin yönü yeni projede ÖNERİLMEZ
   (`direction-log.md`). Aynı yöne dönmek için yazılı gerekçe gerekir
   ("marka zaten bu", "müşteri istedi").
2. **Varsayılan yoktur.** "Mavi palet + showcase hero + sol menü" kendiliğinden
   seçilmez; her alan (`hero`, `shell`, `card`, `popup`, `density`, `motion`)
   yönün tablosundan, ürünün işine bakılarak seçilir.
3. **Yön bir yasak listesidir de.** Yönün Yasak satırı o proje için bağlayıcıdır;
   `design-reviewer` ekranı bu satıra göre de denetler.
4. **Token disiplini yönden bağımsızdır.** Hardcoded renk, `dark:` ve keyfi
   punto her yönde yasak (`rules/design-tokens.md`). Yön, token DEĞERLERİNİ
   ve bileşen SEÇİMİNİ belirler; kuralları gevşetmez.
5. **Başlıklarda ve hero metinlerinde virgül yok.** `h1` ve `h2` ile hero
   başlığı tek, kesintisiz bir ifadedir ("Tek Kimlik On Palet", "Sakin ve
   Düzenli Destek"). Virgül başlığı ikiye böler ve makale başlığı gibi okutur.
   İki fikir gerekiyorsa iki tonlu başlık (`tone-text`: iki parça) ya da
   başlık + açıklama kullan. Denetim: `slop-scan.sh` "Başlıklarda virgül".

---

## Yönler

### `editoryal` — Editoryal ve Dergi

- **Etiket:** sektor=kultur,medya,ajans,yayin,egitim · kitle=genel,okur · yogunluk=dusuk · ton=zarif,ciddi · tema=acik · tur=landing,icerik
- **Ne zaman:** Yazı, fotoğraf ya da fikir ürünün kendisiyse (blog, bülten, kültür kurumu, ajans, portfolyo). Okuyucu yavaşlar, tarar, okur.
- **Palet:** `signature` açık; sıcak bej yüzey; vurgu seyrek (tek bağlantı rengi).
- **Yazı:** `editorial` (Instrument Serif başlık + Instrument Sans) ya da `longform` (Newsreader gövde). Başlık yalnız büyük puntoda.
- **Biçim:** yarıçap 0.25-0.5rem, gölge yok, kıl çizgi; yoğunluk düşük; geniş yazı sütunu (60-70 karakter).
- **Hero:** `editorial-split` (metin + görsel) ya da `corner` (koyu sahne, sol altta dev başlık); alternatif `statement`.
- **Kabuk:** ince üst çubuk + içerik sütunu; uzun sayfada `toc-nav`; yan menü yok.
- **Kart:** kartsız; kıl çizgiyle ayrılmış liste, büyük küçük resimli `story-card`.
- **Popup:** nadir; arama için `command-palette`, paylaşım için `sheet`; modal yok denecek kadar az.
- **Grafik:** çizgi ve dar çubuk; etiketler mono; renk tek.
- **Boş Durum:** tipografik (alıntı ya da tek cümle), illüstrasyon yok.
- **Hareket:** yavaş `reveal`; paralaks yok; `tone-text` solan başlık.
- **Yasak:** cam yüzey, degrade metin, rozet yığını, ikon karesi, emoji.

### `kurumsal-guven` — Kurumsal ve Güven

- **Etiket:** sektor=kamu,enerji,sigorta,hukuk,saglik-b2b,uretim,altyapi · kitle=kurumsal,uzman · yogunluk=orta · ton=ciddi,sakin · tema=acik · tur=uygulama,landing
- **Ne zaman:** Karar vericinin güveneceği, denetlenebilir iş. Kamu, enerji, sigorta, hukuk, B2B hizmet. Süs yerine netlik ve doğrulanabilir sayı.
- **Palet:** `signature` açık (lacivert/mavi) ya da `verdant`; durum renkleri ayrı ve tutarlı.
- **Yazı:** `signature` (Schibsted Grotesk + Plex Mono) ya da `calm`.
- **Biçim:** yarıçap 0.5rem, düşük gölge, görünür kenarlık; yoğunluk orta.
- **Hero:** `editorial-split` ya da `product-frame`; ekranda `trust-line` ve doğrulanabilir bir sayı.
- **Kabuk:** sol menü (`app-shell`) + üst özet şeridi; breadcrumb zorunlu.
- **Kart:** çerçeveli, başlıklı; kart içinde kart yok; ölçü şeridi için `stat-strip`.
- **Popup:** onaylar `dialog` + `confirm`; ayrıntı `sheet` (sağdan).
- **Grafik:** sütun ve çizgi, eşik çizgisi, yıllık karşılaştırma; renk anlamlı (iyi/kötü).
- **Boş Durum:** düz metin + tek eylem; "ilk kaydı oluştur".
- **Hareket:** sönük; yalnız durum geçişleri; hareket azaltmaya tam saygı.
- **Yasak:** neon, oyuncul mikro metin, süzülen kartlar, aşırı yuvarlak köşe.

### `veri-yogun` — Veri Yoğun Operasyon

- **Etiket:** sektor=lojistik,enerji,operasyon,ic-arac,uretim,perakende-b2b · kitle=uzman,kurumsal · yogunluk=yuksek · ton=ciddi · tema=acik,koyu · tur=uygulama
- **Ne zaman:** Aynı kişi günde yüzlerce satıra bakıyorsa: iş emri, tahsilat, stok, çağrı merkezi, dağıtım panosu. Hız ve tarama kolaylığı önce gelir.
- **Palet:** `signature` ya da `iris`; nötr ağırlıklı, durum renkleri belirgin; açık ve koyu eşit titizlikte.
- **Yazı:** `dense` (Archivo benzeri tablo rakamları) ya da `board`; `tabular-nums` zorunlu.
- **Biçim:** yarıçap 0.375rem, kıl çizgi, yoğunluk yüksek (satır 32-36 px).
- **Hero:** web sitesinde `live-data` ya da `horizon` (canlı pano); uygulama içinde hero yok, ölçü şeridi var.
- **Kabuk:** sol menü + `command-palette` (⌘K) + genel arama; sekmeli çalışma alanı; breadcrumb.
- **Kart:** kart az; bölümler kıl çizgiyle ayrılır; tablo ana yüzeydir (`data-table`, `saved-views`, `active-filters`).
- **Popup:** sağdan `sheet` (ayrıntı + düzenleme), toplu işlem `selection-bar`; modal yalnız yıkıcı onayda.
- **Grafik:** `sparkline`, `track-bar-chart`, `stacked-bar-chart`; eksen etiketli; süs yok.
- **Boş Durum:** tek satır + filtre temizle.
- **Hareket:** neredeyse yok; 120-160 ms geçişler.
- **Yasak:** dev hero, büyük boşluk, her satırda rozet, süs ikonları, yavaş giriş animasyonu.

### `sicak-butik` — Sıcak ve Butik

- **Etiket:** sektor=yemek,atolye,hizmet,kisisel,perakende,etkinlik · kitle=tuketici,genel · yogunluk=dusuk · ton=sicak,samimi · tema=acik · tur=landing,uygulama
- **Ne zaman:** Küçük işletme, atölye, kafe, kişisel hizmet: insan sesi ve güven duygusu; ürün gerçek bir yerde, gerçek bir kişi.
- **Palet:** `ember` açık (kehribar); sıcak krem zemin.
- **Yazı:** `friendly` (Onest/Jakarta) ya da `studio`; `handFont` yalnız tek bir not için.
- **Biçim:** yarıçap 1rem, yumuşak gölge, dolgulu yüzey; yoğunluk düşük; büyük dokunma hedefi.
- **Hero:** `floating` (süzülen kartlar) ya da `atmosphere`; yüz ya da ürün fotoğrafı öne.
- **Kabuk:** mobilde alt `dock`/sekme, masaüstünde üst çubuk; menü kısa (5 öğe).
- **Kart:** dolgulu, yumuşak; `story-card` ve `category-card`.
- **Popup:** alttan `sheet`; küçük, tek amaçlı.
- **Grafik:** `ring-chart` ve `activity-rings`; sayı yerine anlatım.
- **Boş Durum:** `corner-mascot` ya da `hand-callout`; sıcak tek cümle.
- **Hareket:** yaylı, kısa; `reveal` hafif.
- **Yasak:** soğuk gri paneller, terminal estetiği, mikro tablolar.

### `teknik-gelistirici` — Teknik ve Geliştirici

- **Etiket:** sektor=yazilim,yapay-zeka,api,gelistirici-araci,veri · kitle=gelistirici,teknik · yogunluk=orta,yuksek · ton=cesur,ciddi · tema=koyu · tur=landing,uygulama
- **Ne zaman:** Ürünü kod ve komut anlatıyorsa: API, geliştirici aracı, yapay zeka ürünü. Kitle ekran görüntüsünü ve çalışan örneği ister.
- **Palet:** `iris` koyu (mor-indigo); parlak vurgu tek.
- **Yazı:** `technical` ya da `product` (Geist + Geist Mono); kod bloğu birinci sınıf.
- **Biçim:** yarıçap 0.5rem, 1 px kenarlık, ince parlama (`border-beam` seyrek); yoğunluk orta-yüksek.
- **Hero:** `product-frame`, `scroll-stage` ya da `bento`; yanında çalışan `terminal` ve kopyalanabilir kurulum komutu.
- **Kabuk:** komut merkezli: dar ray + `command-palette`; belge sayfasında `toc-nav`.
- **Kart:** çerçeveli, mono etiketli; `integration-card`, `code-block`.
- **Popup:** `command-palette` birinci; ayrıntı `sheet`; modal az.
- **Grafik:** `line-chart`, `heatmap`, `sankey-chart`; mono eksen.
- **Boş Durum:** örnek komut ve kopyala butonu.
- **Hareket:** `stream-text`, `text-shimmer`, `scramble-text` ölçülü; ışıma sürekli değil.
- **Yasak:** pastel dolgu, el yazısı, mascot, stok illüstrasyon.

### `oyuncul-canli` — Oyuncul ve Canlı

- **Etiket:** sektor=oyun,topluluk,etkinlik,cocuk,genclik,eglence · kitle=tuketici,genc · yogunluk=orta · ton=enerjik,cesur · tema=koyu · tur=uygulama,landing
- **Ne zaman:** Eğlence ve topluluk ürünü; kullanıcı ödül, ilerleme, anlık geri bildirim bekler.
- **Palet:** `ember` koyu; canlı ikinci renk yalnız ilerleme ve ödülde.
- **Yazı:** `playful` (Onest benzeri yuvarlak); büyük, kalın sayılar (en çok 800).
- **Biçim:** yarıçap pill/1.25rem, dolgulu renkli yüzeyler, yumuşak parlama; yoğunluk orta.
- **Hero:** `floating` ya da `showcase`; hareketli ürün sahnesi, oyun içi ekran.
- **Kabuk:** alt sekme/`dock`; tek elle kullanım; üstte ilerleme şeridi.
- **Kart:** renkli dolgu, sticker benzeri; `option-cards`, `choice-chips`.
- **Popup:** yarım ekran `sheet`; ödül ve seviye için küçük `dialog`.
- **Grafik:** `activity-rings`, `meter`, `tick-meter`; ilerleme çubukları.
- **Boş Durum:** `corner-mascot`; cesaretlendirici tek cümle (sahte aciliyet yok).
- **Hareket:** yaylı, belirgin; `digit-roll`, `reactions`; her zaman `prefers-reduced-motion` yedeği.
- **Yasak:** kurumsal gri, uzun tablo, sahte kıtlık ve sayaç.

### `luks-minimal` — Lüks ve Minimal

- **Etiket:** sektor=mimari,mucevher,moda,premium-hizmet,portfolyo,otel · kitle=genel,premium · yogunluk=dusuk · ton=zarif,sakin · tema=koyu,acik · tur=landing
- **Ne zaman:** Az şey söyleyip değerli göstermek gerekiyorsa: boşluk lükstür; her öğe hak ederek yer tutar.
- **Palet:** `signature` koyu ya da sıcak nötr açık; tek ince vurgu; renk yok denecek kadar az.
- **Yazı:** `editorial` (serif başlık, büyük punto, açık satır aralığı).
- **Biçim:** yarıçap 0-0.25rem, kenarlık ve gölge yok; yoğunluk çok düşük; geniş kenar boşluğu.
- **Hero:** `minimal` ya da `atmosphere` (tam genişlik görsel zemin) ya da `horizon`.
- **Kabuk:** gizli menü: `morph-nav` ya da tek satır üst çubuk; ekran başına tek fikir.
- **Kart:** kartsız; görsel + tek satır; boşlukla grupla.
- **Popup:** tam ekran katman; küçük modal yok.
- **Grafik:** yok ya da tek çizgi.
- **Boş Durum:** boşluk; metin yok.
- **Hareket:** çok yavaş, az; `blur-in`, `dissolve`.
- **Yasak:** rozet, ikon, gölge, ikinci vurgu rengi, sayaç, kalabalık gezinme.

### `brutalist-net` — Brutalist ve Net

- **Etiket:** sektor=ajans,sanat,manifesto,indie,medya,kultur · kitle=genel,yaratici · yogunluk=orta · ton=cesur,sert · tema=acik · tur=landing
- **Ne zaman:** Kimliğin kendisi ses çıkarıyorsa: ajans, sanat, manifesto, bağımsız ürün. Çıplak yapı ve net hiyerarşi estetiktir.
- **Palet:** `signature` nötrleri (siyah-beyaz) + tek ham vurgu; degrade yok.
- **Yazı:** `technical` (mono ağırlıklı) ya da tek grotesk; devasa başlık (800 sınırı).
- **Biçim:** yarıçap 0, 2 px kalın kenarlık, gölge yok, ızgara görünür; yoğunluk orta.
- **Hero:** `statement` ya da `corner`; metin yüzeyin yarısını tutar.
- **Kabuk:** sabit üst şerit + görünür ızgara çizgileri; menü açık liste.
- **Kart:** kalın çerçeveli kutu, köşe sert; `corner-label`.
- **Popup:** ortalı sert kenarlı modal; kapat butonu büyük.
- **Grafik:** sütun, düz dolgu, etiketler büyük.
- **Boş Durum:** tek kelime, büyük punto.
- **Hareket:** kesik, anlık (kısa ve doğrusal); yumuşatma yok.
- **Yasak:** cam, degrade, gölge, yuvarlak köşe, pastel, süs animasyon.

### `doga-organik` — Doğa ve Organik

- **Etiket:** sektor=saglik,wellness,gida,surdurulebilirlik,egitim,tarim · kitle=tuketici,genel · yogunluk=dusuk · ton=sakin,sicak · tema=acik · tur=landing,uygulama
- **Ne zaman:** Sakinlik ve güven satıyorsan: sağlık, terapi, gıda, eğitim, sürdürülebilirlik. Kullanıcı gergin gelir, rahat çıkmalı.
- **Palet:** `verdant` açık (zümrüt); toprak ve krem yüzeyler.
- **Yazı:** `calm` (Jakarta + Schibsted display).
- **Biçim:** yarıçap 1-1.5rem, çok yumuşak gölge; yoğunluk düşük; organik şekil (`pattern-bg`, `halftone-image`).
- **Hero:** `atmosphere` ya da `horizon`; doğal ışık hissi; metin kısa.
- **Kabuk:** sade üst çubuk; mobilde alt sekme; üç dört ana yer.
- **Kart:** yumuşak dolgu, geniş iç boşluk; `category-card`, `status-list`.
- **Popup:** alttan `sheet`; ton sakin, uyarı dili yumuşak.
- **Grafik:** `ring-chart`, `activity-rings`, haftalık yumuşak sütun.
- **Boş Durum:** yumuşak şekil + nazik tek cümle.
- **Hareket:** yavaş, nefes gibi; hızlı hareket yok.
- **Yasak:** neon, sert siyah, yoğun tablo, agresif kırmızı.

### `fintek-keskin` — Fintek ve Keskin

- **Etiket:** sektor=fintek,yatirim,odeme,muhasebe,sigorta-tech,kripto · kitle=tuketici,kurumsal,uzman · yogunluk=orta,yuksek · ton=ciddi,cesur · tema=koyu,acik · tur=uygulama,landing
- **Ne zaman:** Para ve hız söz konusuysa: ödeme, yatırım, muhasebe. Sayılar kahramandır; güven ve netlik tasarımın kendisi.
- **Palet:** `signature` koyu ya da açık; yükseliş/düşüş renkleri ayrı token (`up`, `down`).
- **Yazı:** `product` (Geist) ya da `signature`; `tabular-nums`; ₺ yalnız sans'ta.
- **Biçim:** yarıçap 0.5rem, kıl çizgi, derinlik ton farkıyla; yoğunluk orta-yüksek.
- **Hero:** `live-data` ya da `showcase`; gerçek kaynaklı sayı, `stat-strip`.
- **Kabuk:** ince sol ray + üstte sabit özet şeridi (bakiye, günlük değişim); `command-palette`.
- **Kart:** kıl çizgili bölümler, büyük tabular sayılar; kart içinde kart yok.
- **Popup:** işlem onayı `dialog` + `confirm` (tutar ve alıcı özeti); ayrıntı `sheet`.
- **Grafik:** `area-chart`, `line-chart`, `sparkline`, `gauge-chart`; eksenler sade.
- **Boş Durum:** tek satır + "ilk işlemini yap".
- **Hareket:** `rolling-number`, `animated-number` ölçülü; yanıp sönen sayı yok.
- **Yasak:** oyuncul mikro metin, sahte kıtlık, doğrulanamayan getiri sayısı, mor-pembe degrade.

### `sergi` — Sergi ve Çizim Masası

- **Etiket:** sektor=yazilim,yapay-zeka,mimari,odeme,fintek,planlama,b2b-saas,veri · kitle=kurumsal,uzman,genel · yogunluk=orta · ton=sakin,zarif,ciddi · tema=acik · tur=landing,uygulama
- **Ne zaman:** Ürünün kendisi en iyi argümansa ve onu "ekran görüntüsü" değil sergilenen bir nesne gibi göstermek istiyorsan: yapay zeka araçları, tasarım/çizim yazılımı, ödeme ve finans altyapısı, B2B SaaS. Sakin, emin, abartısız; arayüz keskin, zemin elle yapılmış ve sıcak.
- **Palet:** `signature` ya da sıcak nötr; sayfa beyaz/krem, vurgu SEYREK (yalnız kalem şeridi, odak, tek veri vurgusu). Birincil eylem mürekkep hap (`bg-strong text-page`), ikincil gri kuyu hap; degradeli buton yok.
- **Yazı:** `signature` ya da `product` grotesk, başlık sıkı (−0.05em ve altı) ve büyük; mono yalnız künye ve sayı sütunlarında (büyük harf, geniş aralık). İsteğe bağlı TEK serif italik kelime (`editorial`).
- **Biçim:** yarıçap 0.75-1.75rem kart, hap butonlar; derinlik ton farkı + tek yumuşak gölge; kıl ve KESİK çizgiler (kılavuz, künye). Yoğunluk orta.
- **Hero:** iki tonlu başlık (güçlü iddia / soluk bağlam), içinde en çok bir `head-mark`; solda tanım + iki eylem, sağda mono sayılar; altta `art-mat` paspartusunda gerçek ürün penceresi (yırtık kenar, alttan kırpılmış ya da kaydırınca daralan bant). Landing şablonunda en yakın `horizon` / `product-frame`.
- **Kabuk:** sol menü + ekmek kırıntılı üst çubuk + ⌘K; Pano başlığında kişiye seslenen tek satır ("Günaydın Aylin · Cuma 21 Kasım").
- **Kart:** kıl halkalı beyaz kart, içinde gri kuyu; özellik anlatımında kartsız `feature-list` (renkli çizgi ikon, kıl çizgi).
- **Popup:** ayrıntı `sheet`; onay `dialog`; arama `command-palette`.
- **Grafik:** sakin, palet ailesinden; tek vurgu serisi, değer etiketleri mono.
- **Boş Durum:** tek cümle + tek eylem; illüstrasyon yerine `art-mat` küçük doku.
- **Hareket:** yavaş ve az: başlık satır satır bulanıktan netleşir, kalem şeridi bir kez çekilir, paspartu kaydırınca daralır (yalnız `transform`), `step-tabs` kendiliğinden ilerler (durdurulabilir).
- **Yasak:** her bölüme künye (sayfada en çok iki), aynı sayfada ikiden çok paspartu, veri ekranının arkasında doku, neon/mor-pembe degrade, sahte ekran görüntüsü (pencere gerçek bileşenlerle çizilir), doğrulanamayan yuvarlak sayı ("10.000+").
- **Manzara ekleri (2026-11-28):** ürün penceresi manzaranın İÇİNDE durur: illüstrasyon zemin (`wallpaper` → `valley` sulu boya vadi, `meadow` çayır, `clouds` bulut denizi, `summit` zirvede akşam), kartlar cam paspartuda (`bg-on-brand/25` + buğu), görselin boş alanına oturur, özneyle çakışmaz. Kahraman seçenekleri (landing): `gallery` (serif başlık + iki yanda yarım ton sanat + denenen sorgu şeridi `query-demo`), `framed` (cetvel çizgili ızgara `frame-rails`, solda metin sağda vadide pano, altta çizgili araç satırı), `prompt` (niyet çubuğu `prompt-bar` + kenarları buğulu şablon kartı şeridi `edge-blur` + `offer-card`), `vista` (tam ekran manzara, dev serif başlık, iki köşede cam künye), `flow` (çayır panelinde `workflow-trace` + asistan kartı), `devices` (koyu sahne, `device-frame` üçlüsü, `gloss-tile` yayı). Bölüm parçaları: `folder-card` (dokununca kağıtları yükselen cam klasör), `card-fan` (yelpaze), `doc-extract` (belgeden alana). Kural: bir sayfada EN ÇOK İKİ manzara zemini (kahraman + bir bölüm); geri kalan bölümler düz zemin. Serif başlık yalnız kahramanda (`.hero-serif`), gövde grotesk kalır.

### `sakin-akis` — Sakin Akış ve Portfolyo

- **Etiket:** sektor=portfolyo,kisisel,ajans,tasarim,yazilim,yapay-zeka,gelistirici-araci · kitle=genel,uzman,gelistirici · yogunluk=dusuk · ton=sakin,zarif · tema=acik,koyu · tur=icerik,landing
- **Ne zaman:** İşin kendisi argümansa ve kişi ya da küçük ekip konuşuyorsa: tasarımcı/geliştirici portfolyosu, ekip sayfası, değişiklik günlüğü, "lab" deney vitrini, bileşen kütüphanesi kapağı. Tek sütun; okur kaydırır, durur, açar. Gösteriş yok, iş akıyor.
- **Palet:** neredeyse tamamen nötr; sayfa beyaz (koyu temada derin kömür), kart gri kuyu (`bg-surface`), metin `text-strong` / soluk `text-muted`. Vurgu YOK denecek kadar az: yalnız odak halkası, beğeni kalbi ve tek durum işareti. Birincil eylem koyu hap (`bg-strong text-page`, küçük).
- **Yazı:** tek grotesk (`product` ya da `signature`), başlık BÜYÜK DEĞİL: ad ve kart başlıkları gövdeyle aynı boyda, orta ağırlıkta. Hiyerarşi boyla değil tonla kurulur (güçlü / soluk). Bağlantılar altı ince çizgili düz metin (`glide-link`).
- **Biçim:** dar ölçü (metin ~34rem, akış kartı ~48rem); kart yarıçapı büyük (1.5-2rem), kıl halka, gölge yok ya da tek yumuşak; boşluk cömert, kartlar arası 2-3rem.
- **Hero:** `profile-intro`: 64 px yuvarlatılmış avatar ya da işaret, ad, "Güncellendi <tarih>" tazelik satırı, koyu hap CTA + anlamına göre hareket eden ikon bağlantılar, 3-4 kısa bio paragrafı. İddia başlığı, degrade, büyük görsel YOK. Altında sayfa sekmeleri (hap vurgu kayar).
- **Kabuk:** üst menü yok; sekmeler (Akış · Notlar · Vakalar · Lab) + sol kenarda `ruler-toc`; araç çubuğu altta yüzer, aşağı kaydırınca saklanır (`scroll-hide-bar`).
- **Kart:** `shot-card`: gri kuyuda ortalanmış sahne (video ya da gerçek bileşen), altında başlık + soluk açıklama; notlar `note-card`; deneyler `demo-frame` (noktalı zemin + "**Kalın.** soluk" künye).
- **Popup:** medya `media-lightbox` (önceki/sonraki, Esc); başka popup neredeyse yok.
- **Grafik:** yalnız katkı takvimi (`heatmap`) ve doğrulanabilir sayı ("316 PR · 997 commit"); pazarlama grafiği yok.
- **Boş Durum:** tek soluk cümle, ortada ("Henüz bir şey eklenmedi.").
- **Hareket:** işlevsel ve ölçülü, eğri `--ease-brand`: medya kaydırdıkça buğudan netleşir (`scroll-focus`), sekme içeriği 480 ms'de 2 px buğu + 6 px kaymayla gelir, seçim hapı kayar, ikon anlamına göre oynar, beğeni kalbi pop. Video yalnız görünümdeyken oynar.
- **Ritim (ölçülen):** punto 12/13/14/15/17 (ürün içinde gövde 13-14, başlık aynı boyda 500 ağırlık; yalnız sayı ve tarih büyür: 20/28), harf aralığı −0.02em, ağırlık yalnız 400 ve 500. Yarıçap 6 çip · 8 öğe · 10 kontrol · 12 menü · 14 kart · 16 panel · 20 sahne · 28 akış karesi (iç = dış − boşluk). Ölçü: metin 500 px, liste 528, akış karesi oranı ~1.41. Halka gölgeden önce: kart `ring-1 ring-line-soft`, yüzen yüzey tek yumuşak gölge.
- **Ürün ekranı dili:** gri kuyu + beyaz karo iki katman; satır 32-40 px, satırlar arası kıl çizgi yok (ayrım hover zemini); kayıt kimliği 2 px renkli dikey çizgi (asla durum); durum ikon ŞEKLİYLE (`status-icon`), gecikme yalnız metin rengiyle; rozet gri zemin ya da tek açık ton, kart başına en çok bir; sayaç "12 / 12" ilk sayı koyu; meta hap "etiket gri / değer koyu"; eylem hover'da çıkar; birincil eylem ürün uygulamasında VURGU renginde hap (22 Aralık 2026, siyah buton reddedildi), kişisel sayfada koyu hap. Yapay zeka sohbet balonu değil iş akışının içinde: öneri çipleri, "Hazırlayan: asistan" künyesi, onay kartı (`approval-card`), araç politikası (`tool-policy-list`).
- **Akış karesi:** `shot-card fit` ile ürün ekranı sabit genişlikte (520-900 px) çizilip kuyuya ölçeklenir; ekran gerçek bileşenlerle kurulur ve görünümdeyken "ekran kaydı" gibi oynar (satır kapanır, sayı yuvarlanır, metin akar), görünüm dışında ve hareket azaltmada durur. Örnek: `storybook/stories/_lib/scenes.tsx`.
- **Hareket tablosu:** renk/zemin 150 ms · basma 150 ms scale .97-.98 · küçük yüzey 200-280 ms · içerik girişi 480 ms (+80, y 6, blur 2) · kayan gösterge 560 ms · düzen değişimi 600 ms · beğeni pop 240-260 ms · kaydırmaya bağlı netleşme; eğri `--ease-brand`. Azaltmada gösterge zıplar, içerik 200 ms solar, döngü durur.
- **Koyu tema:** kaynakta yok, biz tasarlarız: kuyu bir ton açık yüzey, halkalar beyaz %6-8, gölge yerine ton farkı.
- **Yasak:** büyük iddia başlığı, degrade zemin, logo duvarı (müşteriler düz metin bağlantı listesi), sayaç/rozet gösterişi, her karta farklı renk, özel imleç, otomatik oynayan SESLİ medya, doğrulanamayan sayı.

### `notr-masa` — Nötr Masa ve Kâğıt Yüzey

- **Etiket:** sektor=crm,satis,sozlesme,musteri,basvuru,ik,muhasebe,ajans,hizmet,b2b,ic-arac,saas,yonetim-paneli · kitle=kurumsal,uzman,genel · yogunluk=orta,yuksek · ton=sakin,ciddi,zarif · tema=acik,koyu · tur=uygulama
- **Ne zaman:** İş KAYITLAR etrafında dönüyorsa: müşteri, sözleşme, teklif, başvuru, dosya, fatura. Kullanıcı listeden bir kaydı açar, özelliklerini okur, bir sonrakine geçer. Küçük ekibin iç aracı, bir sitenin yönetim paneli, CRM ve arka ofis için. `veri-yogun`dan farkı: orada tablo ve hız, burada kayıt ayrıntısı ve sakinlik önde; renk neredeyse yok.
- **Palet:** nötr. Uygulama zemini hafif gri, içerik beyaz kâğıt; mürekkep yakın siyah. Asıl eylem TEK ve mürekkep renginde (marka rengi varsa yalnız o butonda ve seçili durumda). Renk yalnız durum rozeti, avatar ve grafikte; kullanıcı görünüm penceresinden vurgu rengi seçebilir.
- **Yazı:** tek sade grotesk, gövde 14/21 px, başlık en çok 20-24 px ve 600; sayı sütunlarında `tabular-nums`. Etiketler soluk ve küçük (12-13 px), büyük harf dizisi yok.
- **Biçim:** yarıçap 0.5-0.625rem (kâğıt 8 px, satır ve buton 6 px), kıl çizgi (mürekkebin ~%10'u), gölge yok denecek kadar az. Satır 28 px (menü) ve 40 px (tablo); "rahat / sıkı" yoğunluk ayarı var.
- **Hero:** uygulama içinde hero yok; liste ekranının üstünde dört hücreli özet şeridi (etiket, büyük sayı, tek satır not). Tanıtım sitesi gerekiyorsa `showcase` ya da ürün ekranı sahnesi.
- **Kabuk:** sol menü ~204 px, gri zeminde: üstte çalışma alanı seçici + ⌘K ipuçlu arama, katlanır gruplar (küçük soluk grup adı), satırda ikon + ad + sağda sayı rozeti, altta kullanıcı. İçerik gri zeminden birkaç piksel içeride tek kâğıt yüzey. Kâğıdın üstünde tek satır kırıntı (kayıt sayfasında kapat ve önceki/sonraki), altında solda görünüm sekmeleri, sağda eylemler ve tek dolgulu buton. Telefonda menü çekmece, kırıntı tek satır.
- **Kart:** kartın içinde kart yok. Özet kartı: etiket, büyük değer + küçük rozet, iki satır soluk açıklama; iki sütun ızgarada eşit boy. Kayıt ayrıntısında solda sabit özellik paneli (~260 px): logo, başlık, kimlik, küçük çerçeveli eylemler, sekmeler, özellik listesi (ikon + soluk etiket + değer; değer çip ya da durum rozeti olabilir).
- **Popup:** üç tür ve her birinin işi ayrı. Komut penceresi (ortada kart: arama, süzgeç çipleri, numaralı sonuçlar, altta klavye ipuçları) gezinme ve hızlı eylem için. Sağdan yan panel (`sheet`) süzgeç, hızlı düzenleme ve belge ayarı için; sayfa arkada görünür kalır. Küçük pencere (`modal`) yalnız görünüm ayarı ve yıkıcı onay için.
- **Grafik:** az ve küçük: özet kartında `sparkline` ya da tek ilerleme çubuğu, durum dağılımı için yığılmış ince çubuk. Renk burada serbest ama eşit parlaklıkta.
- **Boş Durum:** kâğıdın ortasında tek satır + tek çerçeveli buton; çizim yok.
- **Hareket:** sönük. Panel ve pencere 160-200 ms; satır hover'ı anında. Giriş animasyonu, sayaç, süzülen öğe yok. Tek istisna giriş ekranındaki küçük şema.
- **Giriş ekranı:** bölünmüş. Solda dar sütun: küçük işaret, başlık, iki alan, tek dolgulu buton, altında çerçeveli ikincil seçenekler ve tek satır yasal not. Sağda yumuşak degrade sahne, ürünün küçük hareketli şeması ve tek cümle. Telefonda sahne gizlenir.
- **Örnek:** Storybook → Örnek Sayfalar/Kayıt Masası (`sample-record-desk`); parçalar `app-shell` (`density="compact"`), `data-table` (`grid`), `key-value-list` (`layout="property"`), `command-palette` (`filters`, `numbered`), `sheet`, `dialog`, `signal-hub`.
- **Yasak:** ikinci dolgulu buton rengi; kart içinde kart; renkli menü ikonları; her satırda rozet; dev başlık ve hero; kalın gölge; gökkuşağı grafik; sayfayı kapatan modalda form (form yan panelde); süs çizimi; giriş animasyonu.

### `acik-karo` — Açık Kâğıt ve Arayüz Karoları

- **Etiket:** sektor=lojistik,dagitim,gida,hizmet,franchise,b2b,operasyon,seyahat,saas · kitle=kurumsal,genel,tuketici · yogunluk=dusuk,orta · ton=ciddi,sakin,zarif · tema=acik,koyu · tur=landing,icerik
- **Ne zaman:** Hizmet satan kurumsal firma "işimizi düzenli yapıyoruz" demek istiyorsa ve elinde gösterecek fotoğraf ya da ürün ekranı yoksa: lojistik, dağıtım, tedarik, saha hizmeti, B2B operasyon. Görsel boşluğu stok fotoğraf değil, işin kendisini anlatan küçük canlı arayüz kartları doldurur. Bir başka şirkete referans olarak gönderilecek tanıtım sitesi için uygundur: ilk bakışta okunur, ciddi kalır, yine de hareketlidir.
- **Palet:** üç temel renk, gerisi `color-mix` ile türetilir: soğuk kâğıt zemin (`#f6f8fb` ailesi), tek doygun vurgu (mavi; marka rengi varsa o), derin lacivert. Vurgunun açık tonu (`tint`) kart zemini olur. İkinci sıcak renk YALNIZ durum noktasında (yolda, uyarı) ve çok küçük alanda. Arayüz kartlarının içi iki temada da açık kalır (`--w-*` sabit token), koyu temada sayfa lacivertin koyusuna döner.
- **Yazı:** tek geometrik grotesk (Onest; başlık 600, harf aralığı −0.04em, gövde 400-500). Başlık iki tonlu: ilk satır mürekkep, ikinci satır soluk + tek vurgulu kelime. İstatistik sayıları büyük ama İNCE (400). Etiket ve butonlar Baş Harfleri Büyük.
- **Biçim:** büyük yarıçap (kart 28, blok 36-40, buton ve çip tam hap), kıl halka + tek yumuşak gölge, bölüm arası cömert boşluk, içerik 76rem. Bölüm başı ince bir çubuk: solda nokta + bölüm adı, sağda kısa not, altında kıl çizgi.
- **Hero:** ortalanmış ve SAKİN. Üstte yay üzerinde 5 ikon karosu (vurgu, beyaz, lacivert, açık ton; hafif eğik, yavaş süzülür, fareyle birkaç piksel kayar), altında tek satır üst etiket, iki tonlu başlık, en çok dört satır tanıtım, koyu hap + hayalet hap, tek satırlık canlı durum hapı. Karoların yanına çip, rozet, sayaç eklenmez. Hemen altında üç büyük kart: lacivert (söz + takip kartı), açık ton (tek büyük değer + çizgi), vurgu (kesikli yol + zaman çizelgesi).
- **Hero (sahne varyantı):** aynı dil, daha gösterişli açılış gerekiyorsa: tam ekran vurgu renginde degrade sahne (koyudan açığa), beyaz başlık, cam hap + beyaz hap, altta kesikli yol çizgisi ve yüzen 2-3 arayüz kartı. Altındaki bölümler yine açık kâğıtta devam eder. Bir sitede iki varyant birlikte kullanılmaz.
- **Kabuk:** üstte şeffaf başlayan, kaydırınca cam hapa dönen menü; sağda tema düğmesi + koyu hap CTA. Telefonda tam ekran menü.
- **Kart:** her kartın üst yarısı bir "arayüz vinyeti": gerçek görünen küçük panel (bugünkü seferler, haftalık takvim, dosya adımları, stok çubukları), alt yarısı başlık + iki satır metin + hap etiketler. Bento ızgarada kart tonu dönüşümlü (açık ton, beyaz, beyaz, lacivert). Yan yana duran kartlar ve bloklar HER ZAMAN aynı hizada biter (`align-items: stretch`, içerik `margin-top: auto` ile dibe yaslanır; kısa kalan tarafa yardımcı kart ya da alt satır eklenir).
- **Vinyet metni:** yer tutucu yok. Plaka, dosya numarası, liman, hafta, saat, koli adedi gibi sektörün gerçek sözcükleri; sayılar birbiriyle tutarlı (rota süresi listeyle aynı). Müşteri adı, uydurma marka ve doğrulanamayan başarı sayısı yazılmaz.
- **Başlık kapsülü:** bölüm başlığında kelimelerin arasına hap biçimli küçük sahne girer (içinde ikon ve hareket). İki satır `1fr auto 1fr` ızgarayla dizilir; kapsüller tam alt alta gelir, sol kelime sağa, sağ kelime sola yaslanır. Satır içi `inline-flex` ile yapılmaz, hizası kayar.
- **Popup:** neredeyse yok; form aynı sayfada, lacivert bloğun içinde beyaz kart. Başarı durumu kartın içinde çizilen onay işareti.
- **Grafik:** sayı şeridi: üstte ve sütun aralarında kesikli çizgi, büyük ince sayı, altında tek satır etiket. Harita ya da ağ çizimi lacivert blokta, çizgiler görünüme girince çizilir. Pasta ve sütun grafik yok.
- **Boş Durum:** vinyet biçiminde: soluk satırlar + tek cümle + tek hap buton.
- **Hareket:** her bölümde bir şey yaşar ama hiçbiri okumayı kesmez. Giriş 600-900 ms `--ease-brand`, 14-24 px kayma, sıralı gecikme; vinyet satırları kart görünüme girince sırayla dolar (çubuk genişler, onay çizilir); süreç hattında araç kaydırmayla ilerler ve ulaştığı adım yanar; karolar 7-9 sn'lik döngüyle süzülür; kart hover'da 5-6 px kalkar. Sonsuz döngüler yavaş ve küçük genlikli. `prefers-reduced-motion`da hepsi durur, içerik görünür kalır.
- **Yönetim paneli:** site bu yöndeyse panel de aynı dili taşır: açık kâğıt zemin, cam üst çubuk, hap buton ve sekmeler, seçili menü öğesi vurgunun açık tonunda, giriş ekranı açık zeminde tek beyaz kart.
- **Yasak:** "01, 02" gibi sıra numaralı etiketler ve "(01)" bölüm sayaçları (adım sırası gerekiyorsa hat ve durum rozetiyle anlatılır); karo yanında çip ve rozet kalabalığı; ikinci doygun renk; koyu degrade + parıltı hero; stok fotoğraf; boyu tutmayan komşu kartlar; kenara yapışık bölüm (her blok kendi iç boşluğunu taşır); resmî sicil, vergi ve Mersis numaralarını tanıtım sayfasına basmak; okunmayacak kadar küçük vinyet metni (alt sınır 12 px).

### `gece-studyo` — Gece Stüdyosu ve Ürün Ajansı

- **Etiket:** sektor=ajans,yazilim,mobil,uygulama,studyo,girisim,saas,yapay-zeka,hizmet · kitle=girisimci,kurumsal,genel · yogunluk=dusuk,orta · ton=cesur,ciddi,enerjik · tema=koyu · tur=landing
- **Ne zaman:** Ürün YAPAN bir ekip kendini satıyorsa: mobil uygulama stüdyosu, yazılım ajansı, yapay zeka entegrasyon ekibi, girişimlere ürün çıkaran stüdyo. Gösterecek gerçek işler (uygulama ekranları, mağaza puanları, yayımlanmış ürünler) vardır ve sayfa "bunları biz yaptık, seninkini de yaparız" der. `sakin-akis`tan farkı: orada kişi ve sessizlik, burada ekip, sonuç ve tek güçlü eylem ("Görüşme Planla"). Işıltı turu (10 Aralık 2026).
- **Palet:** sayfa SİYAHA yakın (`#000`–`#0d0d0d`), kartlar bir kademe açık (`#121212`–`#171717`) ve kıl halkalı (beyazın %8'i). Tek doygun vurgu (mor/indigo ya da marka rengi): duyuru bandı, BÜTÜN asıl butonlar, metin bağlantısı ve kart arkasındaki hafif hale. İkinci renk yok; yıldızlar beyaz ya da sarı, durum rengi yok. Metin beyaz, ikincil metin beyazın %70'i, künye %50'si.
- **Yazı:** iki aile: sade geometrik grotesk (başlık 500, harf aralığı −0.04em, satır 1.1) + ince serif İTALİK. Bölüm başlığı iki satırdır: ilk satır grotesk ("Her Şey Tek Ekipte"), ikinci satır serif italik ("fikirden yayına kadar."). Kahraman başlığı yalnız grotesk; serif italik bölüm başlıklarında ve alıntıda. Gövde 16-18 px, yüzde %70 beyaz.
- **Biçim:** büyük yarıçap (kart 24-32 px, buton 10-12 px ya da tam hap), kıl halka, gölge yok; derinlik zeminin kademesinden ve kartın ardındaki yumuşak vurgu halesinden gelir. Bölüm başı ortalı küçük hap künye ("Hizmetler"), altında iki satırlı başlık ve tek satır açıklama. İçerik 72-80rem.
- **Hero:** ortalı ve kısa: hap künye, iki satır başlık, tek satır açıklama, TEK vurgu butonu. Arkada yıldız tozu ve alt kısımda dev bir gezegen ufku: ince parlak kıvrım çizgisi + üstünde serin hale (`eclipse-horizon`). Hemen altında yayımlanmış uygulamaların ikon şeridi (`marquee`) ve kenarlara solan telefon duvarı.
- **Kabuk:** en üstte tam genişlik vurgu renginde tek satır duyuru bandı (gerçek teklif, gerçek tarih); altında koyu, kıl çizgiyle ayrılan menü: solda işaret, sağda bölüm bağlantıları + vurgu butonu. Telefonda işaret + menü düğmesi; buton menünün içinde.
- **Kart:** üç tür. (1) Hizmet kartı: ortalı soluk ikon, başlık, üç satır açıklama; ortadaki büyük ürün görselinin (elde telefon) iki yanına 3+3 dizilir (`flank-showcase`). (2) Vaka kartı: solda uygulama ikonu, ad, kalın sonuç satırı, açıklama, mağaza puanı / yaş / değerlendirme sayısı satırı (kıl ayraçlı), "İncele" butonu; sağda yelpaze telefon ekranları (`case-study-card`). (3) Adım kartı: üst kenarın ortasına oturan numara rozeti, çizgi illüstrasyon (`spot-art` → `step-plan`, `step-build`, `step-launch`; yeni çizim `pen-illustration` skill'iyle), başlık, açıklama.
- **Popup:** yok denecek kadar az; tek eylem dış takvim bağlantısına gider. SSS akordeonu sayfada.
- **Grafik:** yok. Sayılar tek kutuda dört sütunlu şerit (`stat-strip`, kıl ayraç); teklif bölümünde üç büyük değer kartı, kartın kenarında vurgu halesi.
- **Boş Durum:** gerekmez (tanıtım sayfası).
- **Hareket:** yavaş ve az: bölüm girişinde 12-16 px yükselme + solma, ikon şeridi sonsuz kayar, ekip ad hapları kayar, kart üzerine gelince hale biraz güçlenir. Yıldız tozu durgun ya da çok yavaş. `prefers-reduced-motion`da kayan şeritler durur.
- **Örnek:** Storybook → Örnek Sayfalar/Gece Stüdyosu (`sample-night-studio`); parçalar `eclipse-horizon`, `flank-showcase`, `case-study-card`, `stat-strip`, `marquee`, `tone-text`, `accordion`, `site-footer`.
- **Yasak:** ikinci vurgu rengi ya da siyah/beyaz karışık asıl buton (bütün asıl eylemler aynı renkte); doğrulanamayan sayı ve uydurma müşteri yorumu (örnekse "ÖRNEK" künyesi); sahte geri sayım ve kıtlık ("Son 3 Yer"); her bölümde serif italik (yalnız ikinci satır ve alıntı); açık tema zorlaması (yön koyu; açık tema isteniyorsa başka yön); gradyan metin; neon parıltılı çerçeve; stok fotoğraf ekip resmi yerine.

### `tek-sahne` — Tek Sahne ve İmza Fikir

- **Etiket:** sektor=finans,yatirim,enerji,iklim,tarim,seyahat,spor,lojistik,tuketici · kitle=tuketici,genel,genc · yogunluk=dusuk,orta · ton=cesur,zarif,enerjik · tema=acik,koyu · tur=landing,uygulama
- **Ne zaman:** Ürün tek cümlede anlatılabiliyor ve akılda kalması isteniyorsa. Ödüllü sitelerin ortak yanı: bölüm bölüm hüner değil, baştan sona taşınan BİR sahne. Sakin ekran "çok sade" bulunduysa buraya bak; çözüm renk ve kart eklemek değil, bir fikir bulmaktır.
- **Fikir:** sahne ürünün kendi malzemesinden çıkar ve bir şey ÖLÇER (fiyat geçmişi → arazi, rota → kıvrılan yol, ses → ufuk çizgisi). "Bunu rakip sitesine koysam da durur mu?" Durursa süstür. Bulma yolu: `machine/skills/designer-eye/reference/signature-scene.md`.
- **Palet:** nötr zemin; bütün renk sahnenin içinde ve oradan türer (gök, toprak, disk). Asıl buton tek renk. Aynı sahnenin gecesi koyu temadır: güneş ay olur, renk ters çevrilmez.
- **Yazı:** tek grotesk; kahraman 56-104 px, sıkı aralık, iki satır. Geri kalan her yazı küçük ve sakin; boy farkı en az dört kat.
- **Biçim:** kahraman tam ekran ve çerçevesiz; içerideki sahneler 2rem köşeli. Bölümler arası 8-12rem.
- **Hero:** başlık sahnenin göğüne yazılır; form varsa cümlenin içindedir. `data-landscape`, veri yoksa `wallpaper` / `horizon-scene`.
- **Kabuk:** sayfa başında saydam üst çubuk, kaydırınca zemin alır. Uygulama içi kabuk nötr kalır.
- **Kart:** küçük sahne + altında ad ve tek sayı; ızgara hafif kademeli. Kutu içinde kutu yok.
- **Popup:** nötr; sahne pencereye girmez.
- **Grafik:** sahnenin kendisi grafiktir; cetvel, değer etiketi ve klavye çalışır. Yanına ikinci grafik konmaz.
- **Boş Durum:** aynı sahne verisiz haliyle: düz ova, tek cümle, tek eylem.
- **Hareket:** tek saat: veri değişince sahne ekrandaki halinden yenisine 1-1,2 sn'de döner. Bir bölüm kaydırmaya bağlanabilir (sahne okurla büyür). Boşta dönen döngü yok.
- **Netlik:** buğu, sis, kum ve yumuşak kenar yok; derinlik düz tonlu katmandan gelir. Durunca kare ekranın kendi pikselinde çizilir. Sahnenin üstündeki rakam kendi zeminindedir.
- **Nerede durur:** kahraman, pano başı, sonuç, giriş, 404. Liste, form, ayar ve tabloda YOK.
- **Örnek:** Keşke Alsaydım (fiyatların arazisi); Storybook → Grafikler/Veri Manzarası.
- **Yasak:** birden çok fikir; ürünle ilgisiz 3B nesne; sahneyi yarı saydam zemin yapıp üstüne kart dizmek; stok fotoğraf; tek marka renginin bütün ekranı kaplaması; hareket kapalıyken boş kalan sahne.

---

## Seçim Matrisi

Sırayla sor (cevabı üründen çıkıyorsa sorma). Her cevap yönleri puanlar;
ilk üç yön aday olur. `npm run direction` aynı soruları bayrakla alır.

| # | Soru | Seçenekler | Etkisi |
|---|------|------------|--------|
| 1 | Sektör ve ürün işi ne? | finans · saglik · egitim · oyun · yazilim · kultur · yemek · enerji · lojistik · mimari ... | En ağır puan (3) |
| 2 | Kim kullanacak? | kurumsal · tuketici · gelistirici · uzman · genel · genc | 2 puan |
| 3 | Kullanıcı ekranda ne yapıyor? | okuyor (dusuk yogunluk) · gezip seçiyor (orta) · tarıyor ve işliyor (yuksek) | 2 puan |
| 4 | Ton ne olmalı? | ciddi · sicak · enerjik · sakin · cesur · zarif | 2 puan |
| 5 | Tema ve an? | acik (gündüz, masa) · koyu (gece, odak) | 1 puan |
| 6 | Ürün türü? | landing · uygulama (oturumlu) · icerik | 1 puan |
| 7 | Marka rengi var mı? | var (palet ona göre; yön yalnız hero/kabuk/kart seçer) · yok (yönün palet ailesi) | Palet kararı |
| 8 | Son beş projede hangi yönler kullanıldı? | `direction-log.md` otomatik okunur | Dışlama |

**Çakışma kuralı:** `direction-log.md`'nin son beş kaydındaki yön adaylardan
elenir. Elenen yön yine de en uygunsa gerekçeyle ayrıca anılır; seçim yine
kullanıcınındır. Aday sayısı üçün altına düşerse sıradaki yönler eklenir.

**Kendiliğinden karar:** ilk altı sorunun cevabı çoğu zaman fikrin tarifinden çıkar ("şubelere
sipariş takibi" → sektor=lojistik, kitle=kurumsal, yogunluk=yuksek, tur=uygulama). Agent bu
cevapları kendisi çıkarır, üç adayı sıralar ve birini **Önerilen** diye işaretler; kullanıcıya
yalnız üründen çıkmayan soruyu sorar. Kullanıcı "sen seç" derse önerilenle ilerlenir ve
gerekçe `direction-reason`a yazılır. Tür ipuçları: oturumlu ve kayıt merkezli iş → `notr-masa`;
günde yüzlerce satır taranıyor → `veri-yogun`; hizmet satan kurumsal tanıtım → `acik-karo`;
kişisel ya da stüdyo işi → `sakin-akis`; ürün yapan ekip kendini satıyor (uygulama stüdyosu, yazılım ajansı) → `gece-studyo`; tek cümlelik fikri olan ve akılda kalması istenen ürün → `tek-sahne`. İpucu puanlamanın yerini tutmaz, onu açıklar.

**Site ve paneli birlikte olan proje:** yön siteye göre seçilir; panel aynı paleti taşır ama
düzenini `notr-masa`dan alabilir (kabuk, yan panel, komut penceresi). `docs/DESIGN.md`de
`overrides: { panel: notr-masa }` diye yazılır.

**Karışım:** iki yönü karıştırma. Bir yön seç; yalnız tek alanı (örn. hero) bir
komşu yönden ödünç almak kabul edilir ve `docs/DESIGN.md`'de `overrides:` altında
gerekçelenir.

---

## `docs/DESIGN.md` Alanları

```yaml
direction: veri-yogun        # bu dosyadaki kimlik
direction-reason: "..."      # tek cümle, ürüne bağlı
palette: signature           # signature | verdant | ember | iris | marka
font: dense                  # snippets/fonts FONT_PRESETS
hero: live-data              # landing hero.variant ya da "yok"
shell: sol-menu              # sol-menu | ust-cubuk | ray-komut | alt-dock | gizli-menu
card: cizgili                # cizgili | cerceveli | dolgu | kartsiz
popup: sheet                 # sheet | modal | komut | alt-sheet | tam-ekran
density: yuksek              # dusuk | orta | yuksek
motion: sonuk                # yok | sonuk | yayli | yavas
```

Her proje bu on alanı doldurur; boş alan yoktur. Yanına iki satır daha yazılır
(`mistakes.md` #132, #133): **buton rolleri** (asıl = vurgu ya da nötr yönlerde mürekkep; ikincil =
çerçeveli; yıkıcı ya da oturum kapatan = kırmızı) ve **telefon üst çubuğu** (kimlik + menü; dil ve
tema menünün içinde).
