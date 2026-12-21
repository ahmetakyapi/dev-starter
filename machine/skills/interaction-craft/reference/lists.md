# Liste — Değişen Liste Zıplamaz

Sahibi: liste ve ızgarada ekleme, silme, sıralama, filtre; sürükleyip
sıralama; akışa üstten gelen yeni öğe. Tablo satırları `tables.md`.

## Tablo

| An | Davranış | Süre ve eğri |
|---|---|---|
| Yer değiştirme (yer açma, boşluk kapama, sıralama, filtre) | Hepsi birlikte varır, kademe yok; en uzağa giden en üstte (`z-index`) | 400 ms `--ease-move`, yalnız transform |
| Liste yüksekliği | Değiştiyse tek animasyon, listede | 400 ms |
| Çıkış | Mutlak konumlu, `inert`, `aria-hidden`, kimliği silinmiş bir kopya solar ve .98'e küçülür | 180 ms ease-in |
| Boşluğun kapanması | Çıkışın ⅔'ünde başlar | 120 ms'de |
| Giriş | Opaklık, −8 px'ten kayma, .98 → 1; yer açılıyorsa açılmanın yarısında başlar | 300 ms `--ease-brand`; kademe 30 ms, toplam en çok 240 ms |
| Sürükleme | Kaldırınca 1.02 + gölge, kardeşler açılır, bırakınca oturur | 160 / 200 / 240 ms; komşunun orta çizgisinde yer değişir |
| "3 Yeni" hapı | Okur üstte değilse yeni öğeler gelir ama okurun satırı piksel piksel yerinde kalır; hap sayar | hap 300 ms giriş, 160 ms çıkış; tepe eşiği 24 px |

Gösterim boyunda: yer değiştirme 600, çıkış 260, giriş 440 ms / 70 ms kademe.

## Kurallar

- **Önce kimlik, sonra hareket.** Anahtar kalıcı kimlik: dizin (`key={i}`),
  `Math.random()`, taze `uuid`, `${id}-${i}` olmaz. Filtre durumuyla `<ul>`
  yeniden anahtarlanmaz. Sıralanan ya da filtrelenen dizide dizin anahtarı
  hareketi bozar.
- **Yer değiştirmede kademe yok;** kademeli sıralama karıştırma gibi durur.
  Yay yok: zıplayan sıralama da karıştırma gibi durur.
- **Yarıda kesilen sıralama ekrandaki yerden devam eder:** ölç, satırın süren
  animasyonunu iptal et, değiştir, tersine çevir (motion `layout` bunu yapar).
- Ekran dışında başlayıp ekran dışında biten satır anime edilmez.
- **Daralt/genişlet** `grid-template-rows: 0fr → 1fr` (çocukta `min-h-0
  overflow-hidden`) ya da `interpolate-size`; `height: auto` geçişi ve
  `max-height: 1000px` hilesi yok.
- Satır geçişleri adıyla: `transition-[background-color,box-shadow]`,
  `transition-all` değil (FLIP ölçümü yarı geçişi yakalar).
- **Filtre ve arama sonucu** için giriş koreografisi yok (`guides/04` § 11);
  filtreden sonra da ekranda kalan satırlar ise yerine kayabilir (400 ms,
  kademesiz). İkisi çelişmez: okur beklediği sonucu bekletilmez, kalan satırın
  nereye gittiğini görür.

## Ekran Okuyucu ve Klavye

Tek ortak `role="status"`: önce boşalt, 60 ms sonra yaz, sonucu kelimeyle
("Ada Göre Sıralandı", "4 Sonuçtan 2'si"). Silinmeden önce odak bir sonraki
ya da önceki satıra geçer. Klavyeyle sürükleme: Boşluk/Enter kaldır → oklar →
Boşluk bırak → Escape iptal; her adım "N içinde X. sıra" diye okunur. En az
yedek: "Yukarı Taşı / Aşağı Taşı" menüsü. motion `Reorder.Group` yalnız
işaretçiyle çalışır; klavye yolu ayrıca yazılır.

## Hareket Azaltma

Satırlar atlar; giren satır yine 150 ms solar (bilinçli); çıkan hemen gider.

## Kütüphane Ayarı

`motion/react`: `AnimatePresence mode="popLayout"` + `layout` + çıkışta
`exitOf(0.18)`; `LayoutGroup` kardeş listeler arasında. dnd-kit'te
`KeyboardSensor` şart.

## Bizde

- `sortable-list` güçlü (tutamaç, tam klavye, adım duyurusu, geri al). Eksik:
  kaldırılan satırda 1.02 ölçek, duyuruda "/ N", kesişen satırlarda açık
  `z-index`; kardeşler `SPRING.snappy` yerine 200 ms `(.2,0,0,1)`.
- `task-list` çıkışı 180 ms, doğru; kardeşlerin ⅔'ü beklediği denetlenmeli.
- Akışa üstten gelen öğede okurun yerini koruyan yardımcı ve "N Yeni" hapı
  yok (`notification-center`, `agent-feed`, `chat-thread`).
- `snippets/ui`de 99 dizin anahtarı; çoğu durağan ve zararsız, sıralanan
  veri taşıyan `bar-list` denetlenmeli.

## Doğrula

1. Sırala ve sıralamayı yarıda tersine çevir: satırlar ekrandaki yerden döner.
2. Sil: önce solar, boşluk ⅔'te kapanır; altındaki satır hayaletin altına
   kaymaz.
3. Okur listenin ortasındayken üstten üç öğe gelsin: okunan satır kıpırdamıyor,
   hap "3 Yeni" diyor, tıklayınca tepeye kayıyor.
4. Klavyeyle bir satırı taşı: her adım okunuyor.
