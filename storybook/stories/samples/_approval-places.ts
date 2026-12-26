import type { SideRow, SideView } from "./_live-shell";

/** The other places of the approval sample. Names, amounts and dates are invented. */

const row = (id: string, title: string, detail: string, value: string, status: string, tone: SideRow["tone"], facts: SideRow["facts"], open = false): SideRow => ({ id, title, detail, value, status, tone, facts, open });

export const APPROVAL_PLACES: Readonly<Record<string, SideView>> = {
  "/pano": {
    title: "Pano",
    note: "Takım bütçelerinin bu ayki durumu.",
    rows: [
      row("b1", "Pazarlama Bütçesi", "Aylık sınır ₺60.000", "₺19.200", "Rahat", "success", [["Kalan", "₺40.800"], ["Kuyrukta", "3 talep"]]),
      row("b2", "Satış Bütçesi", "Aylık sınır ₺50.000", "₺13.000", "Rahat", "success", [["Kalan", "₺37.000"], ["Kuyrukta", "2 talep"]]),
      row("b3", "Tasarım Bütçesi", "Aylık sınır ₺40.000", "₺14.000", "Rahat", "success", [["Kalan", "₺26.000"], ["Kuyrukta", "1 talep"]]),
      row("b4", "Mühendislik Bütçesi", "Aylık sınır ₺70.000", "₺15.400", "Rahat", "success", [["Kalan", "₺54.600"], ["Kuyrukta", "2 talep"]]),
    ],
  },
  "/yeni": {
    title: "Yeni Talep",
    note: "Kaydedilmiş, henüz gönderilmemiş taslaklar.",
    action: { label: "Onaya Gönder", done: "Gönderildi" },
    rows: [
      row("y1", "Ofis Koltuğu · 2 Adet", "Ethan Cole · taslak", "₺7.800", "Taslak", "neutral", [["Satıcı", "Ofis Donanım"], ["Tür", "Tek sefer"]], true),
      row("y2", "Eğitim Lisansı", "Ethan Cole · taslak", "₺1.200", "Taslak", "neutral", [["Satıcı", "Ders Atölyesi"], ["Tür", "Yıllık"]], true),
      row("y3", "Alan Adı Yenileme", "Ethan Cole · 18 Kasım'da gönderildi", "₺420", "Gönderildi", "success", [["Satıcı", "Alan Kayıt"], ["Tür", "Yıllık"]]),
    ],
  },
  "/inceleme": {
    title: "İnceleme",
    note: "Onaydan önce belge ya da açıklama bekleyen talepler.",
    action: { label: "İncelemeyi Bitir", done: "Tamamlandı" },
    rows: [
      row("i1", "Veri Etiketleme Hizmeti", "Burak Demir · sözleşme eksik", "₺12.400", "Belge Bekliyor", "warning", [["Takım", "Mühendislik"], ["Eksik", "İmzalı teklif"]], true),
      row("i2", "Etkinlik Standı Kirası", "Defne Kılıç · ikinci teklif", "₺18.500", "Belge Bekliyor", "warning", [["Takım", "Pazarlama"], ["Eksik", "Karşılaştırma teklifi"]], true),
      row("i3", "Müşteri İlişkileri Aracı", "Kaan Ersoy · koltuk sayısı soruldu", "₺8.900", "Yanıt Geldi", "primary", [["Takım", "Satış"], ["Soru", "3 koltuk gerekli mi?"]], true),
      row("i4", "Grafik Aracı · 2 Koltuk", "Lale Çınar · 19 Kasım", "₺2.400", "Tamamlandı", "success", [["Takım", "Pazarlama"]]),
    ],
  },
  "/kartlar": {
    title: "Kartlar",
    note: "Takımlara verilen ödeme kartları.",
    action: { label: "Kartı Etkinleştir", done: "Etkin" },
    rows: [
      row("k1", "Pazarlama Kartı ···· 4417", "Lale Çınar", "₺25.000", "Etkin", "success", [["Bu ay harcanan", "₺9.600"]]),
      row("k2", "Mühendislik Kartı ···· 0932", "Efe Tuna", "₺30.000", "Etkin", "success", [["Bu ay harcanan", "₺7.100"]]),
      row("k3", "Tasarım Kartı ···· 7785", "Pelin Sarı", "₺15.000", "Etkinleşmedi", "warning", [["Teslim", "20 Kasım"]], true),
    ],
  },
  "/abonelikler": {
    title: "Abonelikler",
    note: "Her ay ya da yıl yenilenen ödemeler.",
    rows: [
      row("a1", "Tasarım Atölyesi", "Pelin Sarı · yıllık", "₺5.998", "Etkin", "success", [["Yenileme", "3 Mart 2027"]]),
      row("a2", "Bulut Kredisi", "Efe Tuna · aylık", "₺2.400", "Etkin", "success", [["Yenileme", "1 Aralık"]]),
      row("a3", "Teklif Şablonları", "Cem Yalçın · aylık", "₺1.450", "Deneme", "warning", [["Deneme biter", "28 Kasım"]]),
    ],
  },
  "/islemler": {
    title: "İşlemler",
    note: "Bu ay karttan geçen son ödemeler. Fişi olmayanlar işaretli.",
    action: { label: "Fiş Eklendi Olarak İşaretle", done: "Fişli" },
    rows: [
      row("s1", "Bulut Kredisi", "Efe Tuna · 19 Kasım", "₺2.400", "Fişli", "success", [["Kart", "···· 0932"]]),
      row("s2", "Havalimanı Otoparkı", "Defne Kılıç · 18 Kasım", "₺340", "Fiş Eksik", "warning", [["Kart", "···· 4417"]], true),
      row("s3", "Ekip Yemeği", "Kaan Ersoy · 17 Kasım", "₺1.860", "Fiş Eksik", "warning", [["Kart", "···· 4417"]], true),
      row("s4", "Yazı Tipi Lisansı", "Pelin Sarı · 14 Kasım", "₺980", "Fişli", "success", [["Kart", "···· 7785"]]),
    ],
  },
  "/taleplerim": {
    title: "Taleplerim",
    note: "Senin açtığın talepler ve hangi adımda oldukları.",
    rows: [
      row("t1", "Alan Adı Yenileme", "18 Kasım", "₺420", "Onaylandı", "success", [["Onaylayan", "Selin Aydın"]]),
      row("t2", "Konferans Bileti", "12 Kasım", "₺3.600", "Sırada", "primary", [["Adım", "Takım lideri"]]),
      row("t3", "İkinci Ekran", "4 Kasım", "₺6.200", "Reddedildi", "danger", [["Neden", "Depoda boşta ekran var"]]),
    ],
  },
  "/kartim": {
    title: "Kartım",
    note: "Kendi kartınla yaptığın son ödemeler.",
    rows: [
      row("m1", "Taksi", "19 Kasım", "₺280", "Fişli", "success", [["Kart", "···· 2210"]]),
      row("m2", "Kitap", "15 Kasım", "₺610", "Fişli", "success", [["Kart", "···· 2210"]]),
      row("m3", "Müşteri Kahvesi", "11 Kasım", "₺190", "Fişli", "success", [["Kart", "···· 2210"]]),
    ],
  },
  "/takim": {
    title: "Takım Harcaması",
    note: "Finans takımında bu ay kimin ne harcadığı.",
    rows: [
      row("h1", "Ethan Cole", "Finans Adımı", "₺1.080", "Sınır İçinde", "success", [["İşlem", "3"]]),
      row("h2", "Selin Aydın", "Muhasebe", "₺4.320", "Sınır İçinde", "success", [["İşlem", "6"]]),
      row("h3", "Deniz Ak", "Satın Alma", "₺9.750", "Sınıra Yakın", "warning", [["İşlem", "11"], ["Sınır", "₺10.000"]]),
    ],
  },
  "/ayarlar": {
    kind: "settings",
    title: "Sistem Ayarları",
    note: "Onay akışının çalışma alanı genelindeki tercihleri.",
    groups: [
      { title: "Bildirimler", items: [{ label: "Yeni talepte e-posta", on: true }, { label: "24 saati aşan talepte hatırlatma", on: true }, { label: "Haftalık özet", on: false }] },
      { title: "Kontroller", items: [{ label: "Yeni satıcıda ikinci onay", hint: "İlk talep 30 gün incelemede kalır", on: true }, { label: "Fişsiz ödemede kartı durdur", on: false }] },
    ],
  },
};
