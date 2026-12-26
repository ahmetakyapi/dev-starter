---
description: Gerçek bir sitenin bir bölümünü (menü, eylem çağrısı, kahraman, alt bilgi, fiyat…) referans alır, YAPISINI projenin kendi token'larıyla kurar. Referans yoksa 3 aday toplar ve birini önerir. Renk, metin, logo ve kod kopyalanmaz.
argument-hint: "<bölüm> [ekran görüntüsü | site adresi] — ör. 'navbar', 'cta ~/Desktop/cta.png', 'hero https://ornek.com'"
---

# /reference — Referanstan Kur

Bölüm ve referans: **$ARGUMENTS**

Hazır şablondan kurulan bölüm her projede aynı görünür. Gerçek bir sitenin
iyi çözülmüş bir bölümünü referans vermek sonucu belirgin biçimde ayırır.
Bu komut referansın **yapısını** alır; renk, yazı, ton ve metin projeden
gelir. Kaynak listesi ve kullanım şartları:
`~/dev-starter/knowledge/design-references.md`.

## 0. Bağlam

- Projenin tema kaynağı: `docs/DESIGN.md` ya da
  `~/dev-starter/knowledge/themes/<proje>.md`, seçili palet (`data-palette`)
  ve `app/globals.css` token'ları. Referans bunları **ezmez**.
- `~/dev-starter/guides/05-components.md` (ekran düzeni, şablon bileşenleri),
  `~/dev-starter/guides/10-component-library.md` (menü, çekmece, dialog).
- Pazarlama yüzeyiyse `design-taste-frontend` skill'i (global CLAUDE.md
  varsayılanı); panoda ve yoğun ürün ekranında değil.

## 0b. Hazır Örnek Var mı?

Referans verilmediyse önce kataloğa bak (`designer-eye` § 3, madde 1): fiyat, SSS,
menü, alt bilgi gibi bölümlerin hazır örneği çoğu zaman var. Uyan varsa onu öner ve
kur, web turu açma: katalogdaki örnekler `designer-eye` § 2'nin istediği üç örneğe
sayılır. Kullanıcı bir referans verdiyse ya da hiçbiri uymuyorsa § 1.

## 1. Referans Yoksa: 3 Aday Topla, Birini Öner

Aday toplamak araştırma işidir, kullanıcıya yaptırılmaz. Kataloğun
**Bölüm → Kaynak** tablosundan o bölümün galerilerini tara, **3 aday**
örneğin asıl sitesini aç ve § 2'deki gibi yakala. Her aday için: ölçü,
yerleşim, davranış (2-3 satır) ve yakalanan görüntü. Açılamayan aday sayılmaz;
3 bulunamadıysa kaç tane bulunduğunu yaz. `machine/brain/taste.md` ile ürünün
işine göre **birini öner** ve nedenini tek cümleyle söyle. Üçünü ve önerini
kullanıcıya göster, önerilenle ilerle; kullanıcı başkasını seçerse ona geç.
İlk ana ekranda bu seçim "ilk ana ekran" onayıyla birlikte kesinleşir.

Bir ekran **türü** araştırılıyorsa (liste, ayrıntı, kayıt formu) her tür için
en az 3 örnek incelenir ve ölçü, yerleşim, davranış yazılır. Yapı alınır; kod,
metin, görsel ve marka alınmaz.

## 2. Referansı Yakala

- Ekran görüntüsü verildiyse onu oku.
- Site adresi verildiyse (galerideki örnek çoğu zaman yalnız masaüstü
  görüntüsüdür; telefondaki davranışı ancak asıl site gösterir) 390, 834 ve 1440
  genişlikte yakala: bulut oturumunda kurulu Playwright (`require('playwright')`),
  yerelde Playwright MCP, o da yoksa sistemdeki Chrome ile `puppeteer-core`
  script'i (`.tmp-reference.mjs`). Durumu olan bölümde (yapışan menü, açılan
  panel) önce/sonra `className` ya da hesaplanmış stil farkını da kaydet:
  davranış görüntüden değil farktan okunur. Yerleşim görüntüsü
  `prefers-reduced-motion: reduce` taklidiyle alınır: headless Chrome çalışan
  animasyonu ilk karesinde çeker. Hareketi görüntüyle değil sayıyla oku
  (`document.getAnimations()`, kaydırmada iki konumda ölçüm).
- Görüntüler `.tmp-references/` altına (şablonlarda `.tmp-*` gitignore'da).
  **Üçüncü tarafın ekran görüntüsü depoya girmez**; depolar herkese açık.

## 2.5 Kütüphanede Var mı?

Kurmadan önce `~/dev-starter/snippets/ui/README.md` kataloğuna bak: referanstaki
parçanın hazır karşılığı çoğu zaman var. Örnek: kaydırınca kenara oturan
menü → `docking-nav`, görsel üstü cam buton → `liquid-glass`, buğudan gelen
başlık → `blur-in`, ekran görüntüsü yerine ürün maketi → `app-window` +
`dock`, eylem altı güvence → `trust-line`, el notu → `hand-callout`
(Tanıtım grubu). Manzara turu (2026-11-28): ürün manzara içinde →
`wallpaper` (`valley`, `meadow`, `clouds`, `summit`) + cam paspartu,
kahramanda denenen API → `query-demo`, niyet/arama çubuğu → `prompt-bar`,
kenarları buğulu kart şeridi → `edge-blur` + `offer-card`, cetvel çizgili
sayfa ve logo satırı → `frame-rails`, iş akışı izi → `workflow-trace`,
belgeden alana → `doc-extract`, cam klasör → `folder-card`, yelpaze →
`card-fan`, parlak ikon karosu → `gloss-tile`, telefon maketi →
`device-frame`. Landing'de hazır kahramanlar: `gallery`, `framed`,
`prompt`, `vista`, `flow`, `devices`. Varsa `add-ui` ile kur, yapıyı onun üstüne oturt. Karşılığı
yoksa ve desen başka projelerde de işe yarayacaksa bu işten sonra
`/harvest` öner.

## 3. Yapıyı Çıkar → `docs/references/<bölüm>.md`

`uiux` rolünün Design DNA sürecinden yalnızca yapı boyutları referanstan
alınır: görsel hiyerarşi, yerleşim dili, etkileşim dili, bileşen kişiliğinin
iskeleti. Tipografi, kart sistemi, renk ve duygu tonu projeden gelir.

```markdown
# Referans — <bölüm>

Kaynak: <genel tarif: "bir finans ürününün tanıtım sayfası"> · Yakalandı: <tarih>
(Sitenin adı ve adresi depoya yazılmaz; teslim mesajında söylenir.)

## Alınan (yapı)
- Yerleşim: <ızgara, hizalama, öğelerin sırası>
- Öğe envanteri: <hangi öğeler var, hangisi birincil>
- Hiyerarşi: <göz önce nereye gidiyor, neden>
- Kırılım: <1440 → 834 → 390 arasında ne değişiyor>
- Ölçüler (kurmadan önce, sayıyla): <yazı boyları, aralıklar, içerik genişliği → bizdeki en yakın token/ölçek adımı>
- Durumlar: <üzerine gelme, odak, açık menü, kaydırınca yapışma/küçülme>
- Hareket: <ne, ne kadar yol, kaç ms, hangi eğri, gecikme> → <CSS ya da motion/react karşılığı>.
  Kaydırınca oynayan hareket sayısı referanstakini aşmaz; referansta yoksa bizde de yok.

## Alınmayan (kimlik)
Renk, yazı tipi, metin, logo, ikon seti, görsel, birebir ölçü, kod.

## Eşleme
| Referanstaki rol | Projedeki karşılık |
|---|---|
| <ör. koyu zeminde parlak birincil buton> | <`Button variant="primary"`, paletin degradesi> |
```

## 4. Kur

- `uiux` rolü kurar ya da işi `frontend` subagent'ına Görev Tanımı ile verir;
  görev tanımının `oku:` satırına görüntüyü değil `docs/references/<bölüm>.md` yolunu,
  `kabul:` satırına o belgenin ölçülerini koy; story yoksa bu belge onun yerine geçer.
- Token dışı renk yok, Title Case, ekranda tek `primary`, şablon bileşenleri
  (`Button`/`ButtonLink`, `Panel`). Telefondaki menü `snippets/ui/sheet.tsx`
  üstüne kurulur: odak içeride döner, Escape kapatır, odak açan butona
  döner (`guides/10 § 5`); açan buton `aria-expanded` taşır. 390'da dokunma
  hedefi 44 px; hareket yalnız `transform`/`opacity`.
- Referans GSAP, Three.js ya da Lenis ile yapılmışsa önce CSS (kaydırmaya
  bağlı animasyon dahil) ve `motion/react` karşılığı aranır. GSAP yalnız
  `knowledge/tech-radar.md`nin tarif ettiği istisnada, kullanıcı onayıyla.

## 5. Ölç

- **İki tur yan yana:** kurulanı referansla aynı genişlikte (390, 834 ve 1440) çek,
  yan yana koy, ölçülebilir farkları yaz (boşluk, genişlik, satır sayısı, sıra;
  "daha şık" fark değildir), en büyük üçünü düzelt. Sonra bir kez daha. Üçüncü
  tur yok: kalan fark ya bilinçli kimlik farkıdır ya kullanıcıya sorulur.
- `design-reviewer` subagent'ı: 390, 834 ve 1440, iki tema, referansla yan yana.
  Sorular: yapı referans gibi okunuyor mu, kimlik projenin mi, referansın
  rengi ya da metni sızmış mı?
- `docs/SCREENS.md`te ilgili ekrana `**Referans**:` satırını yaz
  (ölçülen karar + `docs/references/<bölüm>.md`; ad ve adres yok).

## Kurallar

- Marka öğesi (logo, slogan, illüstrasyon, fotoğraf, ikon) ve metin
  kopyalanmaz.
- Ücretli ya da lisansı yazılı olmayan kod ve prompt depoya girmez; lisans
  kaynakta açıkça yazmıyorsa "kopyalanmaz" say.
- Bir bölüm için birden çok referans birleştirilebilir ama biri omurgadır;
  omurgasız karışım yine şablona döner.
- `/clone-website`ın tersidir: o birebir kopyalar (yalnız dev-starter'da),
  bu yapıyı alıp kimliği değiştirir.

## Çıktı

`docs/references/<bölüm>.md` yolu, kurulan/değişen dosyalar, kütüphaneden
kullanılan parçalar, `design-reviewer` raporunun yolu ve P0/P1 sayısı,
referanstan bilerek ALINMAYANLAR (tek satır).
