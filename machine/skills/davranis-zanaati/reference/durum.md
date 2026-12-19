# Durum — Her Kontrol Her An Cevap Verir

Sahibi: buton, ikon butonu, bağlantı, kart, alan; hover, basış, odak,
devre dışı, yükleniyor, başarı, hata, seçili; kopyala, iki adımlı silme,
aç/kapa pop'u. Açılan katmanın hareketi `yuzey.md`, bölge ve sayfa
beklemesi `bekleme.md`.

## Tablo

| An | Davranış | Süre ve eğri |
|---|---|---|
| Hover | Etiket renginde üst katman: dolu butonda %12, sessiz butonda %4. Dolgu rengi değişmez | 160 ms `(.2,0,0,1)`; yalnız `@media (hover: hover)` |
| Basış | Ölçek `SKILL.md` § 2 (.92 / .97 / .98); bitişik grup ve araç çubuğunda ölçek yok, yalnız dolgu | iniş 100 ms, dönüş ~220 ms kritik sönümlü yay |
| Odak | 2 px halka, 2 px boşluk, ≥ 3:1, köşe yarıçapını izler; `box-shadow` ile 0'dan büyür | 160 ms |
| Devre dışı | %45 opaklık, `cursor: default`; neden görünür ya da bir hover/odak uzakta | — |
| Yükleniyor | Etiket opaklık 0'a iner ama kutusu kalır; spinner üstüne biner; genişlik piksel piksel aynı | spinner 100 ms sonra, en az 500 ms; etiket 120 ms, spinner 240 ms; tur 900 ms doğrusal |
| Başarı | Yay işarete dönüşür, 1100 ms tutulur, etiket .15em aşağıdan döner | dönüşüm ~640 ms; spinner görünmediyse 360 ms çizim |
| Hata | Mesaj alanın hemen altında, önceden ayrılmış bir satırda; alan bir kez sallanır | mesaj 200 ms; sallanma 480 ms, sönen sinüs, üç salınım, ±.3em |
| Aç/kapa pop | Yalnız açarken 1 → 1.12 → 1 | 300 ms |
| Kopyala | "Kopyalandı" etiketi aynı ızgara hücresinde; önce eski çıkar, sonra yeni gelir | çıkış 120 ms, giriş 220 ms; işaret 360 ms; 1100 ms tutulur |
| İki adımlı silme | İlk basış "Silmek İçin Tekrar Bas"a geçer, tehlike tonu sağdan sola boşalır | 3000 ms doğrusal; zaman aşımı, Escape, odak kaybı sıfırlar |

## Kurallar

- **Etiket değişmez.** "Kaydet" yükleniyorken "Kaydediliyor" olmaz; genişlik
  zıplar, komşular itilir. Yüzleri (`idle / loading / success`) tek ızgara
  hücresinde üst üste koy (`[grid-area:1/1]`); en geniş yüz genişliği belirler,
  geçiş yalnız opaklık.
- **Etiketi `visibility: hidden` ya da `display: none` ile gizleme:** erişilebilir
  ad kaybolur. Opaklık 0 ve `aria-busy` kullan.
- **Gönderim korunur.** Async `onSubmit` iki kez çalışmaz: `useFormStatus`,
  `aria-busy`, ya da meşgulken erken dönüş.
- **Odaklı buton `disabled` olursa odak `<body>`ye düşer.** Nedeni olan devre
  dışında `aria-disabled` + `aria-describedby`, tıklamayı işleyicide yut;
  `pointer-events: none` verme, yoksa nedeni anlatan tooltip hiç açılmaz.
- **Hover dokunmatikte takılır.** Her `:hover` kuralı `@media (hover:hover)`
  içinde (Tailwind v4 `hover:` bunu zaten yapar; elle yazılmış CSS'e dikkat).
  Hover'la görünen her şeyin `:focus-within` ikizi olur.
- **Odak halkası tek güvenli kaldırma:** `:focus:not(:focus-visible)`.
  Animasyonlu `outline` piksele oturur, titrer: halka `box-shadow`, yanında
  zorlanmış renk modu için `outline: 2px solid transparent`.
- **Sallanma tek alanda, tek kez.** Her tuşta değil, gönderimde ya da alandan
  çıkınca; değer geçerli olunca hata hemen kalkar. Metin nasıl düzeltileceğini
  söyler.
- **Geri alınabilen eylem sormaz.** İki adımlı silme yalnız kalıcı eylemde;
  geri alınabiliyorsa yap ve geri al toast'ı ver (`bildirim.md`).
- **Dokunma:** viewport'ta `maximum-scale` / `user-scalable=no` yok; dokunmada
  alan metni 16 px (iOS yakınlaştırmasın); `touch-action: manipulation`.
  Android Chrome `:active`i geciktirir: `pointerdown`da `data-pressed` en az
  90 ms.
- **Sayaç** tabular rakamla, sınırın %80'inde tehlike tonuna geçer.

## Hareket Azaltma

Dolgular kalır; ölçek ve sallanma gider; işaret dönüşmeden belirir. Spinner
yine döner, çünkü bilgi taşır.

## Kütüphane Ayarı

- Next/React 19 formu: `useFormStatus().pending` → `aria-busy`, spinner
  gecikmesi ve alt sınırı `useDelayedFlag(pending, 100, 500)`
  (`assets/use-delayed-flag.ts`).
- Base UI `Button`: `focusableWhenDisabled` nedeni anlatan tooltip için.
- Tailwind: `active:scale-[.97] active:duration-100`,
  `[&>*]:active:scale-100` bitişik grupta.

## Bizde

- `stateful-button`: etiketi değiştiriyor ve `width`i yayla anime ediyor
  (düzen animasyonu); spinner gecikmesi ve alt sınırı yok; basış ölçeği yok;
  `cursor-not-allowed`; sıfırlama 2400 ms.
- `icon-button`: `aria-disabled:pointer-events-none` (tooltip açılamaz);
  basış .95 (yuvarlak ikonda .92 olmalı).
- `copy-button`: işaret .85'ten pop'la geliyor; etiketli kullanımda paylaşılan
  hücre yok.
- `input`: hata ipucunun yerini alıyor; ipucu yoksa satır açılıp alttaki
  içerik zıplıyor. Hata olabilen alanda `min-h-[1lh]` ayır.
- `button-group`: bitişik düzende çocuklar basış ölçeğini taşıyor.
- 17 dosyada `cursor-not-allowed`; 32 yerde `aria-label` yanında `title`
  (çift, yavaş, stilsiz yerli tooltip).

## Karar (Ahmet'in)

`cursor-not-allowed` mı `default` mu; `stateful-button` etiket değişimi mi
sabit etiket + üstte spinner mı; beğeni pop'u (`guides/04` § 16 .82 → 1.18 →
1.04) mı 1 → 1.12 → 1 mi.

## Doğrula

1. Her kontrolün dokuz anı (dinlenme, hover, basış, odak, devre dışı,
   yükleniyor, başarı, hata, seçili) ekran görüntüsüyle; genişlik hepsinde aynı.
2. Yavaş 3G'de iki kez gönder: tek istek.
3. 50 ms ve 400 ms yanıtla dene: 50'de spinner yok; 400'de en az 500 ms görünür.
4. Dokunma öykünmesinde dokun ve kaldır: hover rengi kalmıyor.
5. Klavyeyle gez: halka yalnız klavyede, köşeyi izliyor.
