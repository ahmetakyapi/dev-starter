# Kalıplar — Sakin Ürün Ekranlarının Ölçüleri

Her kalıp: ne işe yarar, nasıl kurulur, bizdeki karşılığı, ne zaman kullanılmaz.
Sayılar başlangıçtır; proje ölçeği varsa en yakın basamağa oturur.

## 1. İki Tonlu Kabuk

Kabuk hafif gri, içerik onun içinde birkaç piksel içeriden başlayan tek beyaz
panel. Menü "arkada", iş "önde" okunur; araya kalın çizgi gerekmez.

- Menü 200–240 px; satır 32 px, ikon 16 px gri, seçili satır gri zemin ve koyu
  metin. Renkli ikon, renkli zemin, sol şerit yok.
- Panel yarıçapı 12–16 px, kıl halka, gölge yok; kabukla boşluk 6–8 px.
- Grup adı küçük ve soluk; en çok üç grup. Altta kişi, bildirim, yardım.
- Menü gizlenince kaybolmaz, yerini içeriğe verir (`interaction-craft` → panel).
- Koyu temada panel kabuktan AÇIK olur; ters çevrilmez.
- Bizde: `app-shell` (`density="compact"`). Telefonda: üstte logo + menü.
- Kullanma: üç ekranı olan üründe. Üst sekme yeter.

## 2. Sade Liste Satırı

Taranacak kayıt. Göz solda ne olduğunu, sağda ne durumda olduğunu okur.

- Satır 34–40 px, aralarında çizgi yok; üzerine gelince gri zemin. Dokunmatikte
  en az 44 px, telefonda iki satıra inen kayıtta 56 px.
- Sol: öncelik, kimlik (soluk), durum ikonu, başlık (koyu, tek satır, sığmazsa
  sondan kesilir). Sağ: ekip, süre, kişi; sağa yaslı ve hepsi soluk.
- Durum ikonun ŞEKLİYLE anlaşılır (boş, yarım, dolu); renk ikinci işarettir.
- Etiket en çok iki, gri; gecikme yalnız metin rengiyle.
- Satırın tamamı tıklanır; ikincil eylemler üzerine gelince, dokunmatikte hep.
- Süzgeç cümle gibi okunur: "Sorumlu · Ayşe Demir · ×". Süzgeç yoksa çubuk da yok.
- Bizde: `record-list`, `data-table`, `status-icon`, `active-filters`.
- Kullanma: seçim görsele bağlıysa (ürün, mekân); orada kart doğru.

## 3. İçerik + Özellik Paneli

Bir kaydı anlamak. Ortada hikaye (açıklama, yazışma), sağda olgular.

- Panel 260–300 px; satır 32 px; etiket sütunu sabit genişlik (~100 px) ve
  soluk, değer koyu. İkonlu ve ikonsuz değer aynı çizgiden başlar.
- Boş özellik "Ekle" der, gizlenmez; ama hiç kullanılmayan alan panelde durmaz.
- Karar isteyen şey (onay, yanıt) içeriğin sonunda, yazma alanının hemen
  üstünde durur: okuma biter, karar oradadır.
- Yazma alanı tek satırdır; tıklanınca büyür ve butonları gelir.
- Önceki / sonraki kayıt klavyeyle; tuş ipucu butonun içinde küçük (`kbd`).
- Telefonda panel içeriğin altına değil, başlığın altında katlanır özet olur.
- Bizde: `detail-panel`, `key-value-list` (`layout="property"`), `approval-card`,
  `chat-composer`.

## 4. Tek Soruluk Başlangıç

Kullanıcı boş bir araca geldi. Pano yerine tek alan ve üç dört hazır öneri.

- Dar sütun 520–600 px, ekranın üst üçte birinde. Selam soluk, soru koyu.
- Alan 88–110 px yüksek, gönder butonu içinde ve boşken pasif.
- Öneriler düz satır (ikon + cümle), kart değil. Cümleler kullanıcının GERÇEK
  işinden gelir: "Bugün onay bekleyen 3 sipariş". Genel öneri ("Bana yardım
  et") hiç olmamasından kötüdür.
- Öneriye basınca doğrudan çalışır ya da alanı doldurur; ikisi karışmaz.
- Bizde: `prompt-bar`, `chat-composer`, `attention-list`.
- Kullanma: kullanıcı her gün aynı işi yapıyorsa; onu doğrudan işine aç.

## 5. Soru Solda, Sonuç Sağda

Kurulum. Kullanıcı seçtikçe ne elde ettiğini görür; açıklama metni kısalır.

- Sol sütun 400–440 px, ekran başına tek soru; sağda gerçek önizleme.
- Önizleme aynı karede güncellenir ve uydurma veri göstermez.
- Telefonda önizleme sorunun altında; eylem çubuğu (Geri + birincil) ekranın altında sabit.
- Davranışı ve süreleri: `interaction-craft` → akış. Bizde: `step-flow`.

## 6. Onay Kartı

- Başlık eylemi ve nesneyi söyler: "Kuzey Depo Siparişini Onayla".
- Bir satır sonuç: "Onaylarsan ₺48.200 bugün tedarikçiye geçer."
- Sağda iki buton: çerçeveli "Reddet", dolgulu ve işin adını söyleyen "Talebi Onayla" (yalın "Onayla" değil). Renkli iki buton yok.
- Sonuçtan sonra kart yerinde kısalır ve kimin ne zaman onayladığını söyler.
- Geri alınabilen işte onay sorulmaz; yapılır, "Geri Al" sunulur.
- Bizde: `approval-card`, `agent-approval`.

## 7. Üç Sayı ve İstisna

İzleme ekranı. Yönetici sayıya bakar, sorun varsa listeye iner.

- En çok dört sayı; karşılaştırma ("geçen haftadan %8 az") yalnız ürün o veriyi tutuyorsa.
- Altında yalnız dikkat isteyenler; hepsi yolundaysa bunu söyleyen tek satır. Neyin dikkat
  istediğini ürünün kendi kuralı söyler; kural yoksa istisna listesi de yoktur, tek sayı yeter.
- Grafik bir soruya cevap veriyorsa vardır; soru grafiğin başlığıdır.
- Bizde: `attention-list`, `sparkline`, `chart-card`.

## 8. Künyeli Vitrin

Tanıtımda ürünü göstermek. Gri zeminde gerçek bileşen, altında tek cümle:
kalın özellik adı + soluk açıklama.

- Zemin sayfadan bir ton koyu, yarıçap 20–28 px; ürün kendi ölçüsünde okunur.
- Hareket yalnız görünürken; bir gösterim bir davranış anlatır.
- Bizde: `shot-card`, `demo-frame`, `app-window`.

## 9. Yenilik Kartı

Yeni özelliği duyurmanın sakin yolu: menünün altında, kapatılabilen tek kart
(küçük görsel, bir cümle). Açılışta pencere, tur ya da sayfa üstü bant değil.
Kapatan bir daha görmez.
