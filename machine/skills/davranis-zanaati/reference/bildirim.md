# Bildirim — Okunana Dek Kalır, Yerinde Değişir, Sormadan Geri Aldırır

Sahibi: toast, bildirim yığını, promise toast, geri al, tekrar eden mesaj.
Bildirim merkezi (zil + liste) ve duyuru destesi kapsam dışı.

## Süre

`okumaSüresi = clamp(4000, 1800 + 55 · karakter(başlık + açıklama), 10000)` ms

| Tür | Süre |
|---|---|
| Bilgi, başarı | okuma süresi |
| Uyarı | okuma süresi × 1,5 (en çok 15 sn) |
| Eylemli | en az 6 sn |
| Hata | kendiliğinden kapanmaz (WCAG 2.2.1, kendi kuralımız) |
| Yükleniyor | iş bitene dek; 600 ms'den hızlı biten sonuç 600 ms'yi bekler |
| Geri al | en az 6 sn; geri alınınca "Geri Alındı" 2,4 sn |

## Saat

- Yalnız **öndeki** toast'ın saati işler.
- Hover'da, yığında odak varken, dokunuşta ve **gizli sekmede** durur.
- Durduktan sonra en az 1 sn kalır.
- Geri al toast'ındaki geri sayım halkası saatin kendisidir.

## Yığın

| Parça | Değer |
|---|---|
| Görünen | en çok 3; dördüncü gizli, `inert`, `aria-hidden` |
| Arkadakiler | 14 px kaydırılmış, .95 ve .90 ölçekli, metni solmuş, öndekinin yüksekliğine kırpılmış |
| Açılma (hover/odak) | 10 px aralık; aralıklar tıklama alanına dahil, aradan geçmek yığını kapatmaz |
| Giriş | 440 ms kritik sönümlü yay |
| Çıkış | 260 ms ease-in-out; yüksekliğinin %60'ı kadar kayar, .97 |
| Yerinde değişim (promise) | eski içerik 140 ms'de çıkar, yeni 120 ms sonra gelir |
| Tekrar | aynı tür + başlık + açıklama → tek toast, "×N" rozeti, saat yeniden başlar, öne gelir (geri al toast'ında kapalı) |
| Kaydırıp kapatma | yığının kendi kenarına; genişliğin %35'i (en çok 80 px) ya da fiske; ters yönde en çok 24 px lastik |

## Kurallar

- **Geri alınabilen eylem sormaz.** "Emin misiniz?" yerine eylemi hemen
  yap, geri al toast'ı ver. **Geç işle:** eylem toast geri alınmadan
  ayrılınca (zaman aşımı, kaydırma, kapatma, `pagehide`) sunucuya yazılır;
  `pagehide`da `fetch(…, { keepalive: true })`. ⌘Z / Ctrl+Z en yeni toast'ı
  geri alır (yazarken değil). Onay yalnız gerçekten kalıcı eylemde; ne
  kaybolacağını söyler.
- **Odak çalınmaz.** Toast'ta `autoFocus` yok, `alertdialog` yok. Bir kısayol
  (bizde F6) en yeni toast'a götürür ve adı etikette yazar; Escape geri döner.
  Odaklı toast kapanınca odak bir sonraki toast'a ya da geri döner, `<body>`ye
  değil.
- **İki canlı bölge baştan vardır** (ilk toast'tan önce): başarı/bilgi/yükleniyor
  `role="status"`, hata/uyarı `role="alert"`. Metin 120 ms sonra ve
  toplu yazılır; tekrar sayıyla okunur ("Bağlantı Kopyalandı (3)").
- **Düzen kaymaz.** Telefonda tam genişlik, 16 px kenar + güvenli alan
  (`env(safe-area-inset-bottom)`); sekme çubuğu, yapışkan eylem butonu ve
  yüzen butonun üstünde durur. Konum: masaüstü uygulamada sağ alt, tek
  sütunda alt orta, alt kalabalıksa üst orta.
- **Metin:** birkaç kelime, en çok bir eylem (fiille), "Başarılı!" başlığı
  yok; iki satırı geçiyorsa uzundur.
- **Döngüde toast yok;** `setInterval`, kaydırma, yazma dinleyicisinde
  `id`siz toast yığını doldurur.

## Envanter (kod yazmadan önce)

Projedeki her toast çağrısını listele ve katla: art arda gelen çift
(yükleniyor + bitti) → tek promise toast; döngü → tek sayılı toast; geri
alınabilen onay → geri al; tekrar → `id`.

## Hareket Azaltma

Yerinde 150 ms solma. Spinner ve geri sayım yine döner (bilgi taşır).

## Bizde

- `snippets/ui/toast.tsx` (Base UI): en çok 3, ölçekli yığın, köprülü
  hover, "+N Bildirim Daha", hata ve yükleniyor kapanmaz, F6, promise, `id`
  güncelleme: güçlü. Okuma süresi `readTime`, promise'te 600 ms alt sınır,
  tekrar birleşmesi (aynı tür + başlık + açıklama → tek karo "×N", saat
  baştan) ve geç işleyen geri al (`toast.undo(..., { commit })`: iş bildirim
  geri alınmadan kapanınca ya da `pagehide`de; ⌘Z en yenisini geri alır)
  19 Ara 2026'da geldi. Eksik: birleşen karo öne gelmiyor (yerinde
  güncellenir); `settled` sözü yok; telefonda güvenli alan.
- `snippets/toast.tsx` (eski): saat hiç durmuyor, sınır yok, hatalar da
  `polite`. Yeni işte `snippets/ui/toast.tsx`.
- `notice-deck`: gizli sekmede dönüş duruyor (19 Ara 2026).
- `confirm.tsx`: geri alınabilen eylemi geri al'a yönlendiren kural yok.

## Doğrula

1. Kısa ve uzun mesajı süreyle ölç: 4 sn ve ~10 sn.
2. Hover'da tut, bırak: en az 1 sn kalıyor. Sekmeyi değiştir, dön: saat
   durmuştu.
3. Aynı hatayı üç kez tetikle: tek toast, ×3, ekran okuyucu sayıyla okuyor.
4. Silmeyi geri al toast'ıyla dene; sayfayı kapat: sunucuya yazıldı.
5. 390 px'te sekme çubuğu ve güvenli alanla çakışma yok; CLS 0.
