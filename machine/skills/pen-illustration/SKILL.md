---
name: pen-illustration
description: Boş durum, adım kartı, özellik kartı ve süreç anlatımı için tek kalemden çıkmış küçük izometrik çizim seti kurar — model nesnenin üstten planını JSON olarak yazar, üretici onu aynı açı, aynı kalem ve aynı tonlarla token renkli SVG'ye çevirir, arka kenarı gizler, isteğe kendini çizer. "Boş durum çok boş", "boş ekrana görsel koy", "çizgi illüstrasyon", "spot illüstrasyon", "adım kartlarına çizim", "nasıl çalışır bölümüne görsel", "çizimler birbirine benzemiyor", "her biri farklı elden çıkmış gibi", "ikonlar set gibi durmuyor", "izometrik çizim", "kendini çizen çizim", "illüstrasyon ekle ama stok olmasın" dendiğinde ve sayfa düzeyi boş durum ya da üç adımlı süreç kartı yazılırken kullan.
---

# Kalem Çizimi — Aynı Elden Çıkmış Küçük Çizimler

Elle ya da serbestçe çizdirilen illüstrasyon seti iki yoldan birinde bozulur:
ya her çizim birbirine benzer ve hiçbiri bir şey söylemez, ya her biri başka
açıdan, başka kalınlıkta, başka köşe yarıçapıyla çizilir ve set olmaktan
çıkar; üstüne bir de koyu temada beyaz kalır.

**İlke: model geometriyi tarif eder, kalemi üretici tutar; her çizim tek bir
nesneyi, onu en yakın benzerinden ayıran özelliğiyle gösterir.**

Bu skill küçük, tek renk, çizgi çizimi yönetir (kart boyu 80-120 px, boş
durum 160-190 px). Sınırlar: 3B renkli nesne ikonu `miniature-icons`; büyük,
hareketli "nasıl çalışır" figürü anatomy kiti (`/anatomy`); sahne ve zemin
`iso-grid`, `wallpaper`, `pattern-bg`; okla bir yeri göstermek
`hand-callout`; arayüz ikonu `lucide-react`.

## 0. Değiştirilemez Çerçeve

- **Model SVG yazmaz.** Yalnız plan JSON'u yazar; çizimi
  `~/dev-starter/machine/skills/pen-illustration/scripts/draw.mjs` üretir. Elle
  yazılmış izometrik yol açıyı, kalemi ve örtmeyi ilk denemede bozar ve set
  ikinci çizimde dağılır.
- **Yön kararı önce.** `knowledge/design-directions.md` boş durumda çizim
  istemiyorsa (`sakin-akis`, `notr-masa`, editoryal: tek cümle) çizim
  konmaz; `gece-studyo` adım kartı ister. Karar projenin `docs/DESIGN.md`'sinde
  yazılıysa o kazanır.
- **Tek renk, token.** Çizim `currentColor`la çizilir, tonlar opaklıktır;
  renk sınıfı (`text-body`, `text-muted`) çağırandan gelir. Hex, `dark:`,
  degrade, dolgu, gölge, yazı ve logo yok. İki temada aynı çizim.
- **Süs varsayılan.** `aria-hidden`; anlam başlıkta ve cümlede. Çizim tek
  başına bilgi taşıyorsa `title` verilir.
- **Hareket azaltmada bitmiş çizim.** Kendini çizme süs hareketidir; kalkınca
  hiçbir şey eksilmez.

## 1. Yönlendirme

| Durum | Ne yapılır |
|---|---|
| Hazır yedi çizimden biri yetiyor (gelen kutusu, sonuç yok, dosya bırak, tamamlandı, planla, kur, yayına al) | `snippets/ui/spot-art.tsx` → `<SpotArt name="…" />`; `/snippet ui/spot-art` |
| Yeni çizim ya da yeni set | § 3 akışı; şema ve tarifler `reference/parts.md` |
| Var olan çizim "ne olduğu anlaşılmıyor" | § 3.1 föyünü yeniden yaz: `ayiran` görünüyor mu |
| Çizimler set gibi durmuyor | § 3.3 set incelemesi; kalınlık ve yarıçap tablosu `reference/parts.md` § 5 |
| Elle yazılmış, karışık kalınlıkta sahne SVG'si var | Planını çıkar, üreticiyle yeniden çiz; elle yolu silme kararı Ahmet'in |

## 2. Ortak Sayılar

Her sayı burada ve üreticide bir kez durur; bileşen üreticiyle aynıdır.

| Konu | Değer | Neden |
|---|---|---|
| Açı | 2:1 izometri, ekran = (x − y, (x + y)/2 − 1,2247·z) | Setin tek kamerası; düz önden çizim karışmaz |
| Plan boyu | uzun kenar 120-150 birim | Kalınlık tablosu bu ölçeğe göre |
| Gövde yarıçapı / işaret yarıçapı | 8 / 1,5-3 | Küçük işarette büyük yarıçap tiki kaseye çevirir |
| Tonlar | gövde 1, iç işaret .6, yapı çizgisi .3 | Tek renkle hiyerarşi; tema değişince bozulmaz |
| İç işaret bütçesi | en çok 4, olağan 2-3; biri odak | Kart boyunda beşinci çizgi gürültü olur |
| Kalem | 1,25 px (1-2), ekran pikseliyle sabit | Çizim büyüse de kalem aynı; ikon kalemi (1,75) bu boyda ağır |
| Yol tavanı | 24 | Daha çoğu ya detay fazlası ya parçalanmış cisim |
| Kenar payı | uzun kenarın 1/16'sı | Her çizim kutusunu aynı oranda doldurur |
| Kendini çizme | toplam 1500 ms, pay uzunlukla, sonraki yol %85'te, `--ease-move` | Kalem gibi akar; kısa çizgi en az 60 ms |
| Adım kartı kademesi | 0, 120, 240 ms | Toplam kademe 240 ms (davranış zanaatı tavanı) |
| Boyut | kartta 80-120 px yükseklik, boş durumda 160-190 px genişlik | Küçükte işaretler kaybolur, büyükte boşluk olayı olur |

## 3. İş Akışı

### 3.1 Föy (çizmeden önce)

Her çizim için beş satır; JSON'un `plan` alanına aynen girer:

- **nesne:** başlığın kelimesi değil, anlamı. "Haftalık rapor" bir grafik
  değil, klipsli pano; "ilk kurulum" bir dişli değil, üst üste bloklar.
- **özellikler:** nesneyi tanıtan 2-5 parça (tepsi + iç kuyu + zarf kapağı).
- **benzeyen:** en çok neyle karışır (büyüteç → saat, tabak).
- **ayıran:** onu benzeyenden ayıran tek özellik (büyütecin sapı). Çizimde
  görünmüyorsa çizim yanlıştır; tonunu düşürme.
- **bağlam:** durumu söyleyen tek, büyük detay (mercekte çarpı = sonuç yok;
  havadaki zarf = henüz gelmedi). Rozet ~40-50 birim, simgesi onun yarısı.

Set içinde iki çizimin `nesne`si aynı ailede olmasın; tepsi bir kez, kağıt
bir kez.

### 3.2 Parçaları yaz

Planı arkadan öne yaz: önce zemin levhası, sonra üstündeki cisim, en son
üst yüzdeki işaretler. Şema, düzlemler ve tarifler `reference/parts.md`;
sevilen yedi tam örnek `assets/examples/`. Önce en yakın örneği kopyala,
sonra değiştir; boş sayfadan başlama.

### 3.3 Üret ve incele

```bash
C=~/dev-starter/machine/skills/pen-illustration/scripts/draw.mjs
node $C plan.json --check                # şema, bütçe, tavan (✗ hata, ? uyarı)
node $C plan/*.json --sheet set.html     # açık + koyu, 80 ve 160 px, adlar kapalı
node $C plan.json --animate --out a.svg  # kendini çizen tek dosya (img olarak da çalışır)
```

Set sayfasını adlara bakmadan aç ve her çizim için sor:

1. Adını söyleyebiliyor musun? Söyleyemiyorsan föy yanlış, parça değil.
2. 80 px'te `ayiran` görünüyor mu?
3. Arkada kalması gereken çizgi öndeki cismin içinden geçiyor mu? (parça sırası)
4. Tik, çarpı yassı mı? (yatay yüzde ekrana hizalı olmalı, `align` verme)
5. İki çizim aynı nesne gibi mi duruyor?
6. Kalem, yarıçap ve kalınlık ölçeği bütün sette aynı mı?

Sonra `<details>`i açıp adlarla karşılaştır.

### 3.4 Bileşene al

```bash
node $C ~/dev-starter/machine/skills/pen-illustration/assets/examples/*.json --sync ~/dev-starter/snippets/ui/spot-art.tsx
node $C …aynı liste… --sync ~/dev-starter/snippets/ui/spot-art.tsx --stale   # bayat mı (exit 1)
```

Projeye özel çizim, projenin kendi planlarıyla projenin `spot-art.tsx`
kopyasına `--sync` edilir; yeni ad `SpotArtName` tipine kendiliğinden girer.
Liste her seferinde aynı sırayla verilir (glob alfabetik), yoksa blok gereksiz
yere değişir. Bütün projelere yarayan çizim depoya, `assets/examples/`a girer.

### 3.5 Doğrula

- `node $C --self-test`: üreticinin kendi kuralları (iyi ve kötü örnekler).
- `--check` temiz; `?` uyarısı varsa gerekçesi föyde.
- Set sayfası açık ve koyu temada ekran görüntüsüyle bakıldı (headless
  Chrome `--screenshot` yeter); § 3.3'ün altı sorusu geçti.
- Bileşende: hikaye `play`i hareket azaltma açıkken `data-state="static"`,
  her `mask="url(#…)"` hedefi belgede, varsayılan `aria-hidden`, `title` ile
  `role="img"`.
- Hareket açıkken kareleri dondur (%0, 50, 100): %100 karesi durağan çizimle
  aynı, çizgi uçları kesik değil.
- `behavior-scan.mjs` ve `slop-scan.sh` bileşende temiz.
- Bitti raporu **"Doğrulayamadıklarım"** satırıyla biter: gerçek telefonda
  80 px okunurluğu, ekran okuyucuyla süs davranışı, yavaş CPU'da kendini
  çizmenin akıcılığı, görmediğin tema ya da palet adıyla yazılır. Görmediğini
  geçti sayma; rapor Ahmet'in "bitti" kararına girer.

## 4. Kaçınılacak Hatalar

Her düzeltme tarihli tek satırla girer.

- 2026-12-19: yatay yüzdeki tik izdüşümde yassı "L" oldu; işaretler planda
  −45° döndürülür (üretici varsayılanı), `align: "plan"` yalnız bilerek.
- 2026-12-19: büyütecin sapı sayfanın ön kenarından aşağı sarktı, iğne gibi
  okundu; sap ekranda sağa uzanır, cisim zeminin üstünde kalır.
- 2026-12-19: bayrak direği ton 2'de kayboldu; nesneyi taşıyan çizgi ince
  olsa da gövde tonunda (1).
- 2026-12-19: SVG maskesi varsayılan nesne kutusuyla yatay çizgiyi sıfır
  yükseklikte kesip yok etti; maske her zaman `maskUnits="userSpaceOnUse"`
  ve çizim kutusu boyunda.
- 2026-12-19: açığa çıkaran maske çizgisinin yuvarlak ucu başlangıçta nokta
  bıraktı; maske çizgisi düz uçlu, çizim bitince maske durağana döner.
- 2026-12-19: `--sync` farklı sırayla çağrılınca blok boşuna değişti; liste
  hep glob sırasıyla verilir.
