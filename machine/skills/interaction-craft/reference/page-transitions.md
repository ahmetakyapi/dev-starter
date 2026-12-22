# Sayfa Geçişi — Kesme Değil, Slayt Hiç Değil

Sahibi: rota değişiminde hareket. Yavaş rotanın bekleme bandı `loading.md`,
kartın ayrıntıya açılması `surfaces.md`, adım akışı `flow.md`, odak `focus.md`.

**İlke: yalnız sayfa hareket eder, gidilen yöne doğru ve 300 ms'nin altında;
menü ve üst çubuk yerinde durur; 100 ms'de hazır olmayan sayfa kaymaz, belirir.**

## Tablo

| Gezinme | Hareket | Süre |
|---|---|---|
| Listeden ayrıntıya | Eski sayfa 40 px sola gidip ilk %35'te söner, yenisi sağdan gelir | 280 ms `--ease-brand` |
| Üst düzeye çıkış (sayfadaki bağlantı) | Aynısının aynası | 280 ms |
| Tarayıcı Geri'si, kaydırma hareketi | Animasyon yok; tarayıcının kendi hareketi | 0 |
| Sekmeden sekmeye | Yalnız panel, 24 px, sekme sırasına göre sola/sağa | 240 ms |
| İç içe ayar (telefon) | Yeni sayfa sağdan üstüne; alttaki %25 geri kayar, %96'ya kararır | 300 ms |
| Menüden ilgisiz bölüme | Yerinde çapraz solma, yön yok | 150 ms |
| 100 ms'yi geçen yükleme | Kayma yok; eski sayfa canlı kalır, yenisi belirir | 160 ms |

## Kurallar

- **Önce veri, sonra geçiş.** `startViewTransition` geri çağrısının içinde ağ
  beklenmez: tarayıcı o sırada kareyi dondurur, tıklama ölü görünür.
- **Aynı `view-transition-name` sayfada bir kez.** Listede her satıra "avatar"
  adı verilirse geçiş tamamen iptal olur. Ad yalnız açılan satıra, tıklanınca.
- Üst çubuk, menü ve sekme çubuğu kendi adını alır ve animasyonu kapatılır;
  yoksa sayfayla birlikte kayar.
- En çok üç ortak parça taşınır, küçük ve benzer biçimli (avatar, başlık, kapak).
- Hızlı ikinci tıklama ilkini atlar; kuyruk yok.
- Kaydırma yeri geçişten ÖNCE geri konur; sonradan konursa sayfa zıplar.
- Günde yüzlerce kez gezilen panelde varsayılan geçiş "yok"tur; sekme ve
  ayrıntı dışında ekleme.
- Hareket azaltmada 150 ms çapraz solma, taşınan parça yok.

## Kütüphane Ayarı

Next 16'da React `<ViewTransition>`; yön `<Link transitionTypes={['nav-back']}>`
ile verilir. Tarayıcı Geri'si ve `router.back()` geçiş tetiklemez, bunu
taklit etmeye çalışma. Tema düğmesi de `startViewTransition`
kullandığı için kök seçiciler çakışmasın (`guides/03` § 3: `theme-switching`
sınıfı). Bağlantıda `prefetch` açık kalır; 100 ms bütçesi onunla tutar.

## Doğrula

Üst bağlantı ve sekmelerde yön doğru mu; tarayıcı Geri'sinde kaydırma yeri korunuyor mu; yavaş ağda eski sayfa
kaydırılabiliyor mu; bir saniyede dört sekmeye basınca sonuncusu mu kaldı;
geçiş bitince DOM'da artık `view-transition-name` kaldı mı.
