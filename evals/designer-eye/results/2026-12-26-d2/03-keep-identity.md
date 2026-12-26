KARAR: Marka degradesi ve kalın başlık aynen kalır; sakinlik rekabet eden öğeleri azaltarak sağlanır, tek dolgulu buton "Bilet Al" olur. Paylaş ve Takvime Ekle sessiz eylemlere iner, stok bilgisine dayanmayan "SON BİLETLER" kalkar; bedeli, bu iki eylemin ve aciliyet vurgusunun daha az göze çarpmasıdır.

### Etkinlik (/events/[slug])
**Kim**: akşam telefonda iki kişilik bilet arayan kullanıcı
**Tek İş**: bu etkinliğe bilet almak
**Kalıp**: özel: tek kararlı etkinlik sayfası; marka degradeli kahraman, altında olgular ve tek eylem
**Birincil Eylem**: "Bilet Al"
**Sıradaki Adım**: var olan bilet alma adımı açılır; kişi sayısı orada seçilir (o adımı görmedim)
**Durumlar**: boş: "Etkinlik Bulunamadı" · yükleniyor: kahraman, başlık ve buton yerinde iskelet · hata: "Etkinlik yüklenemedi" + "Yeniden Dene" · bitti: satın alma bu ekranın dışında tamamlanıyor; bugünkü boş, yükleniyor, hata ve bitiş durumlarını görmedim, bu metinler olması gerekeni söyler

ÇIKAR: dönen "SON BİLETLER" yazısı (stok bilgisi yok, doğrulanamayan bir iddia) · Paylaş ve Takvime Ekle butonlarının dolgusu (Bilet Al ile yarışıyor; ikonlu, çerçevesiz ikincil eylem olurlar) · altı rozetin renkli zeminleri (bilet kararına yarayan bilgi düz metne iner, yalnız süs ya da tekrar olan kalkar; rozetlerin içeriğini görmedim)
KORU: koyu mor-turuncu gece degradesi ve kalın başlık (`docs/DESIGN.md` marka kimliği, değiştirme kararı yok) · Bilet Al, Paylaş ve Takvime Ekle işlevleri (yalnız ağırlıkları değişiyor)
