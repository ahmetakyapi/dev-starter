# Metin — Değişen Metin Titremez

Sahibi: değişen sayı (fiyat, sayaç, bakiye, süre), dönen kahraman kelimesi,
akan yapay zekâ yanıtı, çözülen kimlik/kod. Sekme göstergesi kapsam dışı.

## Tablo

| Hareket | Davranış | Süre ve eğri |
|---|---|---|
| Sayı yuvarlanması | Yalnız değişen rakam döner; sağdan sola kademe | 600 ms `--ease-move`, rakam başına 30 ms |
| Yön | Değer arttıysa yeni rakam alttan gelir; 8 → 0 artışta 9'dan geçer (şerit 0-9 iki kez) | — |
| Yeni/düşen rakam | Genişlik 0 ↔ rakam genişliği + opaklık, aynı akışta | aynı |
| Eğilim ipucu (isteğe bağlı) | Renk %35 tutulur, sonra döner; `data-trend="up|down"` | 1600 ms `(.2,0,0,1)` |
| Kelime değişimi | Değişen harfler sırayla; eski −%140'a çıkar, yeni +%140'tan girer; aynı yerdeki aynı harf durur; her yuvanın genişliği anime olur | 560 ms, harf başına 28 ms |
| Dönen kelime | Her kelimede bekler; sekme gizliyken tur atlanır; sınırlı turda ilk kelimede biter | 2200 ms bekleme |
| Akan kelime | Opaklık 0 → 1 ve `blur(.2em)` → 0 | 360 ms `(.2,0,0,1)`; kelime 40 ms'de bir, kuyruk büyüdükçe hızlanır: `40 · max(.15, 1 − kuyruk/20)` |
| İmleç | Akış dışında (mutlak); kelime gelirken sabit, yalnız beklerken yanıp söner; bitince 200 ms solar | satır içinde 220 ms kayma, yeni satırda 160 ms solma |
| Takip kaydırması | Okur sondan 24 px'ten uzaktaysa bırakır, 24 px içine gelince yeniden yakalar; kendi kaydırmasını okurunkinden ayırır | üstel yaklaşım, τ ≈ 90 ms |
| Kimlik çözülmesi | 300 ms öncü, sonra soldan sağa çözülür; çözülmemiş glif %45 opak; rakam rakamla, harf harfle döner; ayraçlar (`- _ . : / · , #` ve boşluk) sabit | karakter başına 40 ms, aralık 16 ms, glif 50 ms'de bir |

Gösterim boyunda: yuvarlanma 800 ms / 70 ms, kelime 640 ms / 70 ms.

## Kurallar

- **Tabular rakam** (`tabular-nums`) değişen her sayıda; yoksa genişlik titrer.
- **Rakamlar ondalık ayırıcıdan anahtarlanır:** tam kısım sola, kesir sağa;
  önek ve sonek kendi yuvasında. 9,99 → 10,00'da üç rakam döner, biri büyür.
  Kesir hane sayısı sabit tutulur (`minimumFractionDigits`).
- **Her değerden geçerek sayma yok** (0 → 1 → 2 … 1284). Ölçülmüş veri 0'dan
  sayılmaz (`guides/04` § 9).
- **Kenar penceresi yumuşak:** sert `overflow: hidden` yerine üst ve altta
  ~.2em'lik maske (`mask-image: linear-gradient(transparent, #000 .2em, #000
  calc(100% - .2em), transparent)`).
- **Akan yanıtta yarım kelime gösterilmez:** bir sonraki boşluğa kadar tampon;
  24 karakteri boşluksuz geçerse (URL, CJK) zorla akıt. Gizli sekmede kalan
  her şey bir anda gösterilir.
- **Akarken `text-wrap: balance / pretty` yok,** yalnız sola hizalı; akış
  bitince uygulanır. Markdown yalnız biten blok için çözülür, tamamı her
  parçada yeniden çözülmez; kod bloğu bulanıklıksız akar.
- **Görünüm bütçesi:** görünümde tek hareketli değer. 200 canlı fiyatlık
  tablo yuvarlanmaz: tabular rakam + 1 sn'lik arka plan tonu.
- **Saat** `Date.now()`tan hesaplanır, tıklama sayarak değil; salise
  yuvarlanmaz.
- İlk çizim anime olmaz (`initial={false}`); görünümde sayma
  `IntersectionObserver` ile.

## Ekran Okuyucu

Son metnin tek gizli kopyası; görsel kopya `aria-hidden`. Canlı bölge yalnız
`polite`. Zamanlayıcı, saat, kayan bant ve yüzde ilerleme canlı bölge
**değildir** (`role="timer"` + ayrı dönüm noktası bölgesi). Akan mesajda
`aria-busy`, mesajın kendisinde `aria-live` yok; isteğe bağlı bölgeye bütün
cümleler yazılır. Dönen kahraman satırı `aria-hidden` + tek durağan cümle.

## Hareket Azaltma

Değer yerinde değişir; akış kelime kelime değil blok blok, bulanıksız;
çözülme atlanır.

## Bizde

- `digit-roll`: yalnız değişeni döndürüyor, tabular, `sr-only` kopya, doğru.
  Yön 19 Ara 2026'da geldi: artış yukarı, azalış aşağı (8 → 0 artışta
  9'dan geçer), 600 ms ease-in-out, sağdan sola 30 ms kademe (en çok
  240 ms), yay yok, hareket azaltmada anında. Eksik: sağdan anahtarlı,
  ondalıktan değil; yeni/düşen rakam genişlik animasyonsuz beliriyor; sert
  kırpma.
- `animated-number`: her değerden geçerek sayıyor. Yalnız boyutsuz puan +
  dolan halka için kalsın, değişen veriye `digit-roll`.
- `slot-text`: yuva genişliği zıplıyor; yuvalar dizinle anahtarlı; sert
  kırpma; dönen kelime modu yok.
- `stream-text`: yarım kelimeyi gösteriyor (büyüyünce alt satıra atlıyor);
  imleç akış içinde ve akarken yanıp sönüyor; uyarlanır hız yok.
- `chat-thread`: takip eşiği 120 px ve her güncellemede `smooth` kaydırma;
  kendi kaydırması takibi bırakabiliyor.
- `scramble-text`: bütün karakterler tek karışık havuzdan; her karede React
  çizimi; uzunluktan bağımsız süre.

## Doğrula

1. 1111, 8888, 4040, 7171 arasında geç: genişlik hep aynı.
2. 99 → 100 ve 9,99 → 10,00: düşen ve gelen rakam genişlikle akıyor.
3. Akışa "Mer", "haba dün", "ya" parçalarını ver: hiçbir kelime göründükten
   sonra yer değiştirmiyor.
4. Akış sürerken yukarı kaydır: takip bırakıyor; sona dönünce yakalıyor.
5. Hareket azaltma açık; ekran okuyucuda son değer bir kez okunuyor.
