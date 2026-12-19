# Sürükleme — Parmağı Bire Bir İzle, Bırakınca Fizikle Karar Ver

Sahibi: alttan açılan sheet, kaydırıp kapatma (kart, toast), satır eylemleri,
çekip yenileme, köşeye fırlatılan yüzen öğe. Sürükleyip sıralama `liste.md`.

## Tablo

| Hareket | Karar | Bırakış | Sayı |
|---|---|---|---|
| Sheet | en yakın durak (gözat / yarım / tam), izdüşüme göre; izdüşüm alt çizgiyi geçerse kapanır | kritik sönümlü yay, parmağın hızıyla başlar | tepki .42 sn, oran .995 |
| Kaydırıp kapatma | izdüşüm genişliğin %50'sini geçerse | kendi hızıyla çıkar, kendi genişliğine varınca biter (yerinde solmaz) | opaklık `1 − |x|/genişlik`, tepki .36 sn |
| Satır eylemleri | eylem başına 76 px; tam kaydırma satırın %55'inde kurulur, %53'te bozulur | — | eşik çevresinde (±%3,5, 14-40 px) satır parmağın .4 katı gider, sonra yetişir; kurulan eylem 180 ms büyür, 140 ms küçülür |
| Çekip yenile | 72 px görününce kurulur | yüklenirken bunun %80'inde durur | `aria-busy` |
| Fırlatma | en yakın köşe, izdüşüme göre | tepki .5 sn | köşeler 16 px içeride, oran .998 |

## Fizik

- **Hız:** son 100 ms'nin örnekleri (birleştirilmiş `getCoalescedEvents`).
  Parmak bırakmadan önce 40 ms durduysa hız **0**. ±12 000 px/sn'ye kıstır.
- **İzdüşüm:** `project(v) = (v / 1000) · (−1 / ln(oran))`. Oran .995 ≈ 0,2 sn
  × hız (sheet, kaydırma, satır); .998 ≈ 0,5 sn × hız (fırlatma).
- **Karar = konum + izdüşüm.** Yalnız mesafe (`y > h/2`) ya da yalnız hız
  (`v > 500`) değil. Böylece sert kısa fiske de yavaş uzun çekiş de doğru
  karar verir; çizgiyi geçip geri fiskelenen sürükleme iptal olur.
- **Lastik bant** her sınırda (tamdan öte, gözatın altı, ters yön, eylemi
  olmayan satır, ekran kenarı): `(1 − 1 / (aşım · .55 / boyut + 1)) · boyut`.
  Parmağın %55'iyle başlar, boyuta asla ulaşmaz.
- **Yarıda yakalanır.** Hareket zamana bağlı kapalı formdaysa uçarken
  yakalanan öğenin yeri hesaptan okunur, düzen okunmaz; sürükleme kesintisiz
  devam eder.
- CSS süresi gereken yerde: süre `clamp(2d / v)` [200 ms, `durationFor`
  üst sınırı] aralığında; eğrinin ilk eğimi bırakış hızına eşit
  (`cubic-bezier(x1, eğim·x1, .25, 1)`).

## Kurallar

- **Bire bir, ölü bölge yok,** yumuşatma yok, sürüklerken `transition: none`.
  Yalnız `translate`. Boyut `pointerdown`da bir kez ölçülür, her harekette değil.
- `setPointerCapture`; `pointercancel` ve `lostpointercapture` **dinlenmeye
  döner**, bırakış sayılmaz.
- `touch-action` CSS'te, betikten önce: sheet ve fırlatılan `none`; yatay
  kaydırma `pan-y`; çekip yenile tepede `pan-x pan-down`, kaydırılınca
  `pan-x pan-y`. iOS'ta sol kenarın 20 px'i sistemin geri hareketidir.
- 6 px'ten fazla gidildiyse ardından gelen tıklama yutulur (klavye tıklaması
  hep geçer).
- Her pointermove'da React yeniden çizilmez: `ref` + `style.translate` ya da
  motion değeri.
- Tam kaydırma satırın **gerçek** en kenardaki butonuna tıklar; hareket,
  klavye ve ekran okuyucu tek işleyiciyi paylaşır.

## Klavye

Sheet tutamacı bir `<button>`: Enter/Boşluk duraklar arasında döner, ↑/↓
adım, Escape kapatır. Kaydırılabilir kart Escape/Delete. Satır: Tab eyleme
girince tepsi açılır. Çekip yenile için ayrıca yenile butonu. Fırlatılan
öğe: oklar köşeler arasında.

## Hareket Azaltma

Sürükleme bire bir kalır; bırakış 75 ms çıkış / 75 ms giriş çözünmesi olur;
kararlar değişmez.

## Kütüphane Ayarı

- `motion/react` `drag`: `dragElastic` yerine kendi lastik fonksiyonu
  (`onDrag`da), bırakışta `info.velocity` ile `project`; `animate(…, { type:
  "spring", velocity })`.
- vaul, dnd-kit, Embla kullanılıyorsa kendi fiziklerine dokunma.

## Bizde

- `sheet`: `DRAG_CLOSE = 80` ile yalnız mesafe; yukarıda sert duvar
  (`Math.max(0, …)`); her harekette `setDrag` (yeniden çizim); bırakış sıfır
  hızdan CSS geçişi; tutamaç `div`; `pointercancel` bırakış sayılıyor.
- `swipe-row`: 8 px kilit (ölü bölge); doğrusal %25 direnç; açılma yalnız
  mesafe (`limit/2`); %55 kurulma doğru ama histerezis, .4× tık ve kurulma
  büyümesi yok; sabit 200 ms bırakış. Klavye yolu ("Diğer Eylemler", kapalı
  tepside `inert`) **dış kaynaktan iyi**, korunur.
- `slide-confirm`: yalnız mesafe ve bu **doğru** (fiske ödeme onaylamamalı);
  nedeni dosya başına yazılmalı.

## Doğrula

1. Ekranı 60 fps kaydet: kaldırmadan sonraki ilk kare, kaldırmadan önceki
   son kare kadar yol alıyor (hız korunuyor).
2. Kısa sert fiske kapatıyor; yavaş uzun çekiş yarıda bırakılınca geri
   dönüyor; çizgiyi geçip geri fiskelemek iptal ediyor.
3. Sınırların hepsinde lastik var, sert duvar yok.
4. Uçarken yakala: zıplama yok.
5. Klavyeyle her hareketin karşılığı çalışıyor.
