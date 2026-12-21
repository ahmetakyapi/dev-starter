# Odak ve Klavye — Yerini Kaybettirmeyen Arayüz

Sahibi: odağın nereye gideceği, ızgara/menü içi ok tuşları, kısayollar, atlama
bağlantısı. Halkanın görünüşü `states.md`; katmanın açılıp kapanması `surfaces.md`;
komut penceresi `command-palette`.

**İlke: odak hiçbir zaman `<body>`ye düşmez; kapanan, silinen ve değişen her
şey odağı adı belli bir yere bırakır.**

## Tablo

| An | Odak nereye | Ne zaman |
|---|---|---|
| Diyalog, menü, sheet kapanır | Açan düğmeye. Düğme gittiyse: aynı kimlikli yenisi → sonraki öğedeki eşi → bölge başlığı → `h1` | Çıkış animasyonunun BAŞINDA; bitmesi beklenmez |
| Satır silinir / arşivlenir | Sonraki satırın aynı düğmesi; yoksa önceki; liste boşaldıysa boş durumun eylemi | Satır DOM'dan çıkmadan önce, basışla aynı karede |
| Rota değişir | Yeni sayfanın `h1`i (`tabIndex={-1}`); Geri'de tıklanan bağlantı | Yeni sayfa çizilince; başlık ~100 ms sonra bir kez okunur |
| İlk Tab | "İçeriğe Geç" bağlantısı; Enter `main`e değil `h1`e götürür | görünme 180 ms |
| Araç çubuğu, sekme, menü, radyo | Grup TEK durak; içeride oklar, Home, End; dönünce son öğe | anında |
| Yıkıcı onay açılır | En az yıkıcı düğme ("Vazgeç") | girişin başında |

## Kısayollar

- Yazarken çalışmaz: `input`, `textarea`, `select`, `contenteditable` ve
  `event.isComposing` iken tek harfli kısayol yok sayılır. `⌘/Ctrl+Enter` ve
  `Esc` hariç.
- `metaKey || ctrlKey` birlikte; ipucu platforma göre yazılır (`kbd`: "⌘K" /
  "Ctrl K"). Türkçe klavyede `/`, `[`, `]` ayrı tuş değildir: `event.key`
  okunur, `event.code` değil; yalnız o tuşa bağlı eylem bırakılmaz.
- Beklenen harfler: `j/k` gez, `Enter` aç, `Esc` geri, `e` arşivle, `/` ara,
  `?` liste. Tarayıcı ve ekran okuyucu tuşları alınmaz.
- Tek harfli kısayol kapatılabilir (WCAG 2.1.4).
- Silme ve arşiv onay sormadan yapılır, 5–8 sn "Geri Al" sunar. Geri alınamayan
  iş kısayola bağlanmaz.
- Basılı tutulan gezinme tuşu tekrarlar, eylem tuşu tekrarlamaz (`event.repeat`).
- Kısayol görünür: düğmede `aria-keyshortcuts` + küçük `kbd`.

## Kütüphane Ayarı

Base UI/Radix odağı kendisi geri verir; `finalFocus` / `onCloseAutoFocus`
yalnız açan düğme yok olabiliyorsa verilir. Modal `<dialog>.showModal()` ya da
`inert` ile kurulur; Tab'ı yakalayan `keydown` tuzağı yazılmaz, ekran okuyucu
ondan geçer. Pozitif `tabIndex` yok.

## Bizde

`command-palette`, `kbd`, `step-flow` (adımda odak başlığa). Karşılamadığımız:
satır silmede odağı devreden ortak yardımcı yok; `task-list` ve `record-list`
kullanan ekran bunu kendisi yazar.

## Doğrula

1. Fareyi bırak, akışı baştan sona klavyeyle bitir; her adımda
   `document.activeElement` `BODY` değil.
2. İlk, orta, son ve tek satırı sil.
3. Arama kutusuna "e", "j", "/" yaz: hiçbir şey tetiklenmedi.
4. Diyaloğu 50 ms arayla on kez aç-kapa: odak hep açan düğmede.
