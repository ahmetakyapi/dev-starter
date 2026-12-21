# 00 — Marka Kimliği

Ahmet'in projeleri tek bir markanın ürünleri gibi tanınmalı, ama hepsi aynı
renkte olmak zorunda değil. Bir finans aracı ile bir oyun aynı maviyi
taşırsa ikisinden biri yanlış ürünü anlatır. Çözüm iki katman:

- **Kimlik** — her projede aynı, tartışılmaz. Bir ekranı "bu Ahmet'in"
  yapan şey renk değil, bu kurallar.
- **Palet** — projeye göre seçilir. Varsayılan `signature` (Açılış Zili
  mavisi); uygun olmayan ürün başka bir aile alır, kurallar değişmez.

Karar kaydı: [../knowledge/decisions.md](../knowledge/decisions.md) →
"Palet — Varsayılan Renk Ailesi". Token'ların kendisi:
[02-design-tokens.md](02-design-tokens.md).

---

## 1. Değişmezler (Kimlik)

| # | Kural | Neden |
|---|-------|-------|
| 1 | İki katmanlı token: ham rol değişkenleri → `@theme inline` köprüsü; rol adları her projede aynı (`--text-strong`, `--primary-wash`...) | Bir projeden ötekine geçen bileşen, adlar aynıysa değiştirilmeden çalışır |
| 2 | Derinlik **ton farkıyla**; tek gerçek gölge açılır katmanda ve marka karosunda | Açılış Zili ekosistemin en okunaklı projesi ve gölge yığını kullanmıyor |
| 3 | Glass opt-in, yalnızca altından içerik geçen öğede | Düz zemin üstünde bulanıklık görünmez, yalnızca maliyet ekler |
| 4 | Degrade yalnızca üç yerde: kısa display başlık, birincil eylem, marka karosu | Her yerde olan degrade vurgu olmaktan çıkar (Mimio ve Açılış Zili aynı sonuca ayrı ayrı vardı) |
| 5 | Degrade **tek renk ailesi** içinde: koyudan açığa aynı ton | Gökkuşağı degrade şablon hissi verir; tek aile bir malzeme gibi okunur |
| 6 | Tek değişken yazı ailesi (+ gerekirse mono), rol adlı punto ölçeği, `text-wrap: balance/pretty` | Kontrast ikinci bir aileden değil ağırlıktan gelir |
| 7 | Title Case başlık ve buton; arayüz metninde em dash yok | Ses tutarlılığı; Türkçe `İ` doğru |
| 8 | Tek hareket eğrisi `cubic-bezier(0.22, 1, 0.36, 1)`, `DUR` tablosu, reduced-motion | Hareket ritmi markanın sesi |
| 9 | Radius ölçeği, 2 px odak halkası (`--line-focus`), 44 px dokunma hedefi | Erişilebilirlik bir tercih değil |
| 10 | Açık tema yeniden tasarlanır; açıkta `--primary` bir basamak koyu, wash üstünde `-ink` | Ters çevrilmiş açık tema AA'yı tutmaz (ElevenForge) |

✅ Zümrüt paletli bir sağlık uygulaması: ton farkıyla kartlar, tek değişken
   aile, yalnızca birincil butonda zümrüt degradesi. Tanınır.
❌ Mavi paletli ama her kartı glass, başlıkları üç renkli degrade, iki ayrı
   yazı ailesi. Renk "doğru" ama kimlik yok.

---

## 2. Palet Seçimi

Palet ürünün **kimin için ve ne zaman** kullanıldığından seçilir. Seçim
`/kickoff` çıktısında yapılır (`docs/KICKOFF.md`), `/new-project` oradan alır.

| Ürün türü / kullanım anı | Palet | Varsayılan tema |
|---------------------------|-------|-----------------|
| Finans, veri, araç; gündüz, masa başı | `signature` | Açık |
| Editoryal, okuma, haber | `signature` | Açık |
| Kişisel site, portfolyo; akşam, merak | `signature` | Koyu |
| Sağlık, terapi, doğa; gündüz, sakin | `verdant` | Açık |
| Oyun, eğlence, topluluk; gece | `ember` | Koyu |
| Yaratıcı araç, yapay zeka ürünü | `iris` | Koyu ya da açık, ürüne göre |

Kararsız kalındığında `signature` + açık tema. "Koyu havalı görünür" bir
gerekçe değil: koyu tema gece kullanılan ürün içindir.

Görünen adlar gündelik renk adı (2026-12-17; kod adı İngilizce kalır, adres ve
çerez değeri değişmez). Tek liste: `storybook/.storybook/palettes.ts`, aynısı
`snippets/ui/palette-switcher.tsx` ve README görselinde.

| Palet | Görünen Ad | Açık `--primary` | Koyu `--primary` | Aile |
|-------|-----------|------------------|------------------|------|
| `signature` | Mavi | `#0d74c4` | `#35b8ff` | Lacivert → mavi (varsayılan) |
| `verdant` | Çam Yeşili | ~`#0f7a5a` | ~`#34d399` ailesi | Koyu yeşil |
| `ember` | Bakır | ~`#b45309` | ~`#fbbf24` ailesi | Bakır → turuncu |
| `iris` | İndigo | ~`#5b4bd6` | ~`#a5b4fc` ailesi | Mor → indigo |
| `cobalt` | Saks Mavisi | `#2563eb` | `#60a5fa` | Parlak mavi; SaaS, pano |
| `violet` | Mor | `#7c3aed` | `#a78bfa` | Yaratıcı araç, yapay zeka |
| `rose` | Pembe | `#db2777` | `#f472b6` | Tüketici, sosyal |
| `ruby` | Kırmızı | `#dc2626` | `#f87171` | Medya, spor. Yıkıcı eylem yine `danger` |
| `tangerine` | Turuncu | `#c2410c` | `#fb923c` | Yemek, alışveriş |
| `jade` | Yeşil | `#047857` | `#34d399` | Finans, sağlık |

**Parlak aile (2026-11, "board" dili):** ilk dört palet derin ve
kurumsal; son altısı Tailwind ramplarından, daha canlı. Mavi zorunlu
değil: ürünün karakterine göre seç. Açıkta dolgu 600 (turuncu ve yeşilde
700, 600 beyaz metinle AA tutmaz), koyuda 400. CTA degradesi yukarıdan
aşağı aynı rengin bir basamak koyusuna iner. Hepsi contract testinde ölçülür.
Bu palet ailesiyle önerilen yazı tipi `board` preseti (Inter + JetBrains Mono).

`~` işaretli değerler yön gösterir; kesin değer § 4'teki ölçümle bulunur.
`signature`ın tam değerleri [02-design-tokens.md](02-design-tokens.md) § 1.

Seçim `<html data-palette="...">` ile yapılır ve `data-theme` ile birleşir
(`:root[data-theme="dark"][data-palette="verdant"]`). Tek palet kullanan
proje yalnızca palet bloğunu kendi `globals.css`inde ezer.

---

## 3. Mevcut Projeler Hangi Palete Yakın

Mevcut projeler kendi temalarıyla kalır; toplu dönüşüm yok. Tablo, bir
projeye dokunulduğunda hangi yöne gidileceğini söyler.

| Proje | Bugünkü renk | Yakın palet | Not |
|-------|--------------|-------------|-----|
| Açılış Zili | Lacivert → mavi | `signature` | Paletin kaynağı |
| Mimio | Mavi → cyan imza degradesi | `signature` | Kendi `THEME.md`si geçerli |
| ahmetakyapi.com | İndigo + cyan + emerald | `signature` | Kişisel site; dokunulduğunda maviye yaklaşır |
| Keskealsaydım | Emerald + cyan | `verdant` | Vite + React, shadcn HSL |
| DigyNotes | Emerald | `verdant` | Arşiv |
| Dungeon Mates, OnePiece Hub | Sıcak tonlar | `ember` | |
| Ramazan Vakitleri | Mor + pembe + mavi | `iris` | Açık palet istisnası, `live-projects-audit.md` |
| ElevenForge | `data-accent` ile dört vurgu | Kendi sistemi | İkinci eksen deseni burada doğdu |

---

## 4. Yeni Bir Palet Nasıl Türetilir

1. **Tek ton seç**, iki uç: açık temada koyu basamak, koyu temada açık
   basamak. Aynı rengin iki parlaklığı; ayrı renkler değil.
2. **Aileyi doldur:** `--primary`, `-hover` (açıkta daha koyu, koyuda daha
   açık), `-soft`, `-wash` (%10–14 opaklık), `-ink`, `--on-primary`,
   `--line-focus` (genellikle `--primary`).
3. **Ölç, uydurma.** Her iki temada:

   | Çift | Hedef |
   |------|-------|
   | `--on-primary` üstünde `--primary` dolgu | ≥ 4,5:1 |
   | `--primary-ink` metni `--primary-wash` zemin üstünde | ≥ 4,5:1 |
   | `--text-muted` `--page-bg` ve kart zemini üstünde | ≥ 4,5:1 |
   | `--on-brand` (beyaz) `--cta-gradient`in her durağı üstünde | ≥ 4,5:1 |
   | `--line-focus` zemin üstünde | ≥ 3:1 |

   Ölçüm bir script ya da testle (WCAG göreli parlaklık formülü); sonuç
   token yorumuna yazılır.
4. **`-ink` kuralı:** wash üstünde `--primary` AA'yı tutmuyorsa `-ink` bir
   basamak koyulaştırılır; koyu temada genellikle `--primary`nin kendisi yeter.
5. **`--on-primary` koyu temada koyu olabilir.** Açık bir dolgu üstünde beyaz
   metin kontrastı tutmaz; `signature` koyuda `#06121f` kullanır.
6. **Degradeler aynı aileden:** `--display-gradient` koyudan açığa aynı ton,
   küçük punto için ayrı `-tight` sürüm (açık ucu AA sınırında durur).
   Birincil eylemin `--cta-gradient`i ailenin koyu yarısından seçilir:
   `--brand-gradient`in açık ucu beyaz metni taşımaz. Yazılmazsa palet
   `:root`taki signature mavisini miras alır.
7. Her iki temada bir ekranı yan yana aç; biri "bitmemiş" görünüyorsa o
   temanın kendi kararı eksik.

✅ `verdant` açık: `--primary #0f7a5a`, wash üstünde `-ink` bir basamak koyu,
   ölçüm yorumda.
❌ `--primary: #10b981` her iki temada aynı: açık zeminde beyaz metinle 2,5:1.

## 5. Renk Ölçüsü (Aralık 2026)

Palet doğru seçilip yine "ucuz" görünen arayüzün sebebi çoğu zaman rengin
FAZLA kullanılmasıdır. Kimlik değişmezlerinin (§ 1) yanında yedi alışkanlık:

1. **Çoğu yüzey nötr.** Kaba ölçü: ekranın ~%60'ı zemin, ~%30'u yüzey ve
   metin, ~%10'u marka. Birincil renk ekranın onda birini geçiyorsa fazladır;
   kart başlığı, bölüm zemini, süs ikonu nötre döner.
2. **Tek tıklanabilir renk.** `primary` ailesi eylem, seçim ve odak demektir.
   Süs başlığı ya da süs ikonu ona boyanmaz (`slop-scan` → "Başlık birincil
   renkte"); süs için `chart-1…6`, `text-muted` ya da `display-ink` degradesi.
   Kırmızı yalnız hata/yıkıcı eylem, yeşil yalnız başarı: süs için kullanılmaz.
3. **Gri ton testi.** Ekranı renksiz düşün: asıl eylem ve hiyerarşi yine
   okunuyor mu? Ölçülür: `npm run scan:responsive -- --url … --shots <klasör>
   --grayscale` gri tonlu eşini çeker ve renkli dolgusu zemininden 2:1'in
   altında ayrılan butonu `GRI-TON` diye bildirir (sarı buton beyaz zeminde 1,5:1).
4. **Yeni ton icat etme, aileden al.** Hover, basılı, açık zemin: `-hover`,
   `-soft`, `-wash`, `-ink`. Ailede olmayan bir ton gerekiyorsa önce aileye
   eklenir ve ölçülür (§ 4); bileşende elle `color-mix` ton uydurulmaz. 10
   basamaklı (50-900) ölçek bilerek yok: rol adlı beş basamak her ihtiyacı
   karşılıyor, numaralı ölçek "hangisi" sorusunu her bileşende yeniden açıyor.
5. **Her durum tasarlanır.** Etkileşimli her öğe: varsayılan, üzerine gelme,
   basılı, `focus-visible`, devre dışı. Üzerine gelme ve basılı ailenin bir
   basamağı; devre dışı `opacity-50` + `cursor-not-allowed`, rengi değil.
6. **Rengi yerinde yargıla.** Aynı açıklık değeri farklı tonlarda farklı
   görünür: sarı ve turuncu olduğundan açık, mavi ve mor koyu okunur. Palet
   türetirken sayı (OKLCH L) başlangıçtır, karar ekranda, komşu renklerin
   yanında verilir; tek başına renk örneğine bakılmaz. Sarı/turuncu ailede metin
   her zaman `-ink` ile.
7. **Gölge ve koyu tema renk taşır.** Renkli zemin üstündeki gölge o rengin
   koyusundan karışır (`color-mix(in oklab, var(--primary) 40%, black)`), düz
   siyah %25 değil; `--shadow-button` böyle. Koyu tema saf siyah değil
   (`#0c0c0d`), derinlik daha açık yüzeyle; ailenin en parlak tonu koyu temada
   bir kademe sakinleşir (§ 4 → iki uç). Sistem nötrleri bilerek saf gri
   (board kararı): sıcak palette sıcaklık zemin ve metnin palet bloğundaki
   hafif eğilimiyle gelir (`guides/02` § 1a), bileşende değil.

Projenin yalnız bir marka rengi varsa elle ton türetme; iki temanın bloğunu,
eşit açıklıkta altı grafik rengini ve kontrast raporunu betik verir:

```bash
node ~/dev-starter/machine/skills/designer-eye/scripts/calm-palette.mjs --marka "#0f766e" --ad marka --notr ilik
```

Kural "renk tek işaret değil" zaten erişilebilirlikte (`/review-ui` § 6):
hata kırmızı çerçeveye ek olarak ikon ve cümle taşır, grafikte veri etiketli.

---

## 6. Marka Özü: Cümle, Simge, Kör Test (Aralık 2026)

Kimlik (§ 1) bütün projelerde ortak dili kurar; bu bölüm bir projeyi ÖTEKİLERDEN
ayırır. Marka logo değil, yüz farklı yüzeyin (site, uygulama ikonu, paylaşım
görseli, e-posta) tek yerden çıktığını gösteren kurallar bütünüdür. Yapay zekaya
"güzel bir marka yap" denince hep aynı sonuç gelir: hoş bir yazı tipinde ad, beş
renk, hepsini gösteren tek sayfa. Önlemi beş adım:

1. **Önce cümle.** Çizimden önce tek cümle: bu işin rakiplerinin söyleyemediği
   ne? Yalnız kullanıcının verdiği olgularla; uydurma özellik yok. İstek:
   "Bu işin rakiplerinin söyleyemediği şeyi tek cümleyle söyle; yalnız verdiğim
   olguları kullan." Cümle `KICKOFF.md` → "Marka Cümlesi"ne yazılır; ilk ekran
   başlığı, simge ve paylaşım görseli ondan türer.
2. **Simge sesli söylenebilen tek şey anlatır.** "Beş dakikası kesilmiş saat"
   gibi. Açıklaması "büyümeyi ve bağlantıyı temsil ediyor" ise cümleye dönülür.
   Simge kodla, ızgara üstünde geometriyle çizilir (`app/icon.svg`); 16 px'te
   (sekme ikonu) hâlâ seçilir olmalı, yoksa sadeleşir.
3. **Rakiplerin sahip olmadığı renk.** Rakip taramasında her rakibin ana rengi
   yazılır (`strategist` § 2); palet (§ 2) seçilirken o alan boşsa tercih edilir,
   doluysa gerekçe yazılır. Palet tablosu yine başlangıçtır, son söz değil.
4. **Dört hazır kalıba düşme.** Üretilen markalar çoğunlukla şunlardan birine
   kayar:
   - **Zanaatkâr:** krem zemin, kiremit vurgu, serif ad, çizgi ikon
   - **Girişim:** mordan maviye degrade, küçük harf yuvarlak ad, soyut damla
   - **Monogram:** daire içinde tek harf
   - **Lüks:** siyah, altın, ince ve aralıklı büyük harf
   Üç özelliği bir kalıpla örtüşüyorsa cümleye dönülür. Ters uç da yanlış:
   "özgün olsun" denince gelen tuhaflık özgünlük değildir; hedef belirgin olmak.
5. **Kör test.** Yalnız ekran görüntüsü (ilk ekran ya da paylaşım görseli),
   işi bilmeyen yeni bir oturuma ya da subagent'a verilir: "Bu ne tür bir iş?
   Kimin için? Ne kadar ödemeyi beklersin? Aklında kalan tek şey ne? Hazır şablon
   gibi duran bir şey var mı?" Cevaplar marka cümlesiyle örtüşmüyorsa marka henüz
   sayfada değildir. `/review-ui` § 9 ve yayın öncesi (`guides/08`) koşulur.

---

## Kontrol Listesi

- [ ] Palet `/kickoff` çıktısında ürün türüne göre seçildi
- [ ] Değişmezlerin onu da uygulanıyor (glass opt-in, degrade üç yerde, tek aile)
- [ ] Yeni palet her iki temada ölçüldü, oranlar token yorumunda
- [ ] Degradeler tek renk ailesinden
- [ ] Renk ölçüsü (§ 5): birincil renk ekranın onda biri, süs başlığı/ikonu nötr, gri ton testi temiz
- [ ] Marka cümlesi (§ 6) KICKOFF'ta; simge 16 px'te seçiliyor; dört kalıbın hiçbiriyle üç özellik örtüşmüyor; kör test cümleyle örtüşüyor
