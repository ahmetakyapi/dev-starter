# Panel — Boyutlanan ve Gizlenen Bölmeler

Sahibi: kenar menüsünün gizlenmesi, sürüklenen ayraç, iki-üç bölmeli düzen.
Kolon genişliği `tables.md`, alttan sheet `dragging.md`.

**İlke: kenar parmağın altında birebir gider, sınırlar hissedilir, kapanırken
içerik yeniden sarılmaz, seçilen genişlik hatırlanır.**

## Tablo

| An | Davranış | Sayı |
|---|---|---|
| Ayraca yaklaşma | 1 px çizgi, 12 px tutma alanı (dokunmada 24); çubuk niyetten sonra belirir | 120 ms bekleme, 150 ms giriş |
| Sürükleme | Kare başına tek yazma; kap yalnız başta ölçülür; bu sırada `transition` kapalı | süre yok |
| Önemli genişliğe yaklaşma | Kenar oraya oturur ve tutar (varsayılan genişlik her zaman bir duraktır) | 8 px alan, 140 ms |
| En küçüğün altına çekme | Biraz esner; yarıyı geçince ikon şeridine ya da sıfıra kapanır | en çok 16 px esneme, şerit 52 px |
| Menü düğmesi | Menü yerini sayfaya verir; ikonlar kıpırdamaz, etiketler yolun ilk yarısında söner | ~380 ms, aşımı yok denecek kadar az |
| Çift tıklama / Esc | Varsayılana dön / sürüklemeyi geri al | ~420 ms |

## Kurallar

- İçerik en küçük genişliğe sabitlenir, panel onu kırpar: kapanırken metin satır
  satır yeniden sarılmaz.
- Menü ve özellik paneli pikselle, bölünmüş içerik oranla; tek bölme "kalanı alan".
- Yer yetmezse önce içerik küçülür, sonra özellik paneli kapanır, yer açılınca
  geri gelir.
- Genişlik ve kapalı hâl ilk çizimden önce okunur (çerez, sunucuda basılır);
  `localStorage` + efekt açılışta zıplatır.
- Ayraç `role="separator"`, `aria-valuenow`; oklar 8 px, Shift 40 px, Enter kapat/aç.
- Sürüklerken `iframe` ve metin seçimi kapalı, `setPointerCapture` açık.
- `width` animasyonu yasağının istisnası sürüklemenin kendisidir (kare başına
  yazma); kapanma `grid-template-columns` ya da içerikte `transform` ile.

## Bizde

`app-shell` kapanır menüyü verir; sürüklenen ayraç bileşenimiz yok. Gerekirse
önce olgun kütüphane (react-resizable-panels), ayarları bu tabloya çekilir.

## Doğrula

Hızlı sürükle, iframe üstünden geçir, en küçüğün altına çekip bırak, sayfayı
yenile (zıplama yok), klavyeyle aynısını yap, menü kapanırken ikonların
`getBoundingClientRect().left` değeri değişmiyor.
