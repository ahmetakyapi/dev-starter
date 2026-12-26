import type { SideRow, SideView } from "./_live-shell";

/** The other places of the newsletter and the automation samples. Names and numbers are invented. */

const row = (id: string, title: string, detail: string, value: string, status: string, tone: SideRow["tone"], facts: SideRow["facts"], open = false): SideRow => ({ id, title, detail, value, status, tone, facts, open });
const list = (title: string, note: string, rows: readonly SideRow[], action?: { label: string; done: string }): SideView => ({ title, note, rows, action });

/** "Bültenci": the help centre and the integrations page share these. */
export const NEWSLETTER_PLACES: Readonly<Record<string, SideView>> = {
  "/genel": list("Genel Bakış", "Yayınının son yedi günü.", [
    row("o1", "Yeni Abone", "Son 7 gün", "214", "Artıyor", "success", [["Önceki hafta", "178"]]),
    row("o2", "Açılma Oranı", "Son 3 sayı", "%48", "Sabit", "neutral", [["Önceki", "%47"]]),
    row("o3", "Ayrılan Okur", "Son 7 gün", "12", "Düşük", "success", [["Önceki hafta", "19"]]),
  ]),
  "/kitle": list("Kitle", "Okurların nereden geldiği.", [
    row("k1", "Sitedeki Form", "Son 30 gün", "412", "Açık", "success", [["Dönüşüm", "%6,1"]]),
    row("k2", "Yönlendirme Programı", "Son 30 gün", "96", "Açık", "success", [["Davet eden", "41 okur"]]),
    row("k3", "İçe Aktarma", "3 Aralık", "1.284", "Tamamlandı", "neutral", [["Hata", "0"]]),
  ]),
  "/kampanyalar": list(
    "Kampanyalar",
    "Sırada ve gönderilmiş sayılar.",
    [
      row("c1", "Yılın Son Sayısı", "30 Aralık 09:00", "18.402 kişi", "Onay Bekliyor", "warning", [["Konu", "2026'dan Kalanlar"]], true),
      row("c2", "Haftalık Bülten #84", "23 Aralık", "%49 açılma", "Gönderildi", "success", [["Tıklama", "%9"]]),
      row("c3", "Haftalık Bülten #83", "16 Aralık", "%47 açılma", "Gönderildi", "success", [["Tıklama", "%8"]]),
    ],
    { label: "Gönderimi Onayla", done: "Zamanlandı" },
  ),
  "/icerik": list(
    "İçerik",
    "Taslaklar ve yayınlanan yazılar.",
    [
      row("i1", "Okur Mektupları Köşesi", "Ayşe Demir · 640 sözcük", "Dün", "Taslak", "neutral", [["Son düzenleme", "Dün 17:20"]], true),
      row("i2", "Yeni Yıl Okuma Listesi", "Ayşe Demir · 410 sözcük", "24 Ara", "Taslak", "neutral", [["Son düzenleme", "24 Aralık"]], true),
      row("i3", "Kışlık Mutfak Notları", "Konuk yazar", "20 Ara", "Yayında", "success", [["Okunma", "6.204"]]),
    ],
    { label: "Yayınla", done: "Yayında" },
  ),
  "/etkilesim": list(
    "Etkileşim",
    "Yanıt bekleyen okur iletileri.",
    [
      row("e1", "“Arşive nasıl ulaşırım?”", "Mert Aydın", "10:12", "Yanıt Bekliyor", "warning", [["Sayı", "#84"]], true),
      row("e2", "“Faturayı şirkete kesebilir misiniz?”", "Selin Kaya", "Dün", "Yanıt Bekliyor", "warning", [["Plan", "Yıllık"]], true),
      row("e3", "“Elinize sağlık”", "Deniz Ak", "23 Ara", "Yanıtlandı", "success", [["Sayı", "#84"]]),
    ],
    { label: "Yanıtlandı Say", done: "Yanıtlandı" },
  ),
  "/aboneler": list("Aboneler", "Son katılan okurlar.", [
    row("a1", "Mert Aydın", "mert@ornek.example", "Bugün", "Ücretli", "primary", [["Kaynak", "Sitedeki form"]]),
    row("a2", "Selin Kaya", "selin@ornek.example", "Dün", "Ücretli", "primary", [["Kaynak", "Yönlendirme"]]),
    row("a3", "Deniz Ak", "deniz@ornek.example", "23 Ara", "Ücretsiz", "neutral", [["Kaynak", "Sitedeki form"]]),
  ]),
  "/otomasyonlar": list(
    "Otomasyonlar",
    "Kendiliğinden gönderilen diziler.",
    [
      row("t1", "Karşılama Dizisi", "3 ileti", "214 kişi", "Çalışıyor", "success", [["Açılma", "%61"]]),
      row("t2", "Ücretli Üyelik Teşekkürü", "1 ileti", "18 kişi", "Çalışıyor", "success", [["Açılma", "%72"]]),
      row("t3", "Uzaklaşan Okuru Geri Çağır", "2 ileti", "Kapalı", "Kapalı", "neutral", [["Koşul", "90 gün açmayan"]], true),
    ],
    { label: "Diziyi Aç", done: "Çalışıyor" },
  ),
  "/segmentler": list("Segmentler", "Davranışa göre okur grupları.", [
    row("s1", "Her Sayıyı Açanlar", "Son 8 sayı", "3.204", "Güncel", "success", [["Koşul", "8/8 açılma"]]),
    row("s2", "Ücretli Üyeler", "Aktif abonelik", "1.182", "Güncel", "success", [["Koşul", "Plan ücretli"]]),
    row("s3", "Yeni Gelenler", "Son 30 gün", "508", "Güncel", "success", [["Koşul", "Katılım 30 günden yeni"]]),
  ]),
  "/entegrasyonlar": list("Entegrasyonlar", "Bağlı uygulamalar.", [
    row("n1", "Ödeme", "4 dk önce eşitlendi", "Ödemeler", "Bağlı", "success", [["İzin", "Müşteri ve fatura"]]),
    row("n2", "Site", "18 dk önce eşitlendi", "Yayın", "Bağlı", "success", [["İzin", "Form kayıtları"]]),
    row("n3", "Sohbet", "2 dk önce eşitlendi", "Ekip", "Bağlı", "success", [["İzin", "Bildirim gönderme"]]),
  ]),
  "/analitik": list("Analitik", "En çok okunan sayılar.", [
    row("l1", "Haftalık Bülten #81", "2 Aralık", "%54", "En Yüksek", "success", [["Tıklama", "%11"]]),
    row("l2", "Haftalık Bülten #84", "23 Aralık", "%49", "Ortalama Üstü", "primary", [["Tıklama", "%9"]]),
    row("l3", "Haftalık Bülten #79", "18 Kasım", "%41", "Düşük", "warning", [["Tıklama", "%5"]]),
  ]),
  "/raporlar": list("Raporlar", "İndirilebilir aylık özetler.", [
    row("r1", "Kasım 2026", "Gelir ve abone", "1 Ara", "Hazır", "success", [["Gelir", "₺84.200"]]),
    row("r2", "Ekim 2026", "Gelir ve abone", "1 Kas", "Hazır", "success", [["Gelir", "₺79.650"]]),
    row("r3", "Eylül 2026", "Gelir ve abone", "1 Eki", "Hazır", "success", [["Gelir", "₺71.300"]]),
  ]),
  "/ogren": list("Öğren", "Kısa dersler.", [
    row("d1", "İlk 100 Okur", "6 dk", "Ders 1", "Okunmadı", "neutral", [["Konu", "Büyüme"]], true),
    row("d2", "Konu Satırı Yazmak", "4 dk", "Ders 2", "Okunmadı", "neutral", [["Konu", "Açılma"]], true),
    row("d3", "Ücretli Kademeye Geçiş", "8 dk", "Ders 3", "Okundu", "success", [["Konu", "Gelir"]]),
  ], { label: "Okundu Say", done: "Okundu" }),
  "/yardim": list("Yardım Merkezi", "Sık açılan makaleler.", [
    row("y1", "Özel Alan Adını Yayınına Bağla", "Başlarken", "4 dk", "Makale", "neutral", [["Güncellendi", "12 Aralık"]]),
    row("y2", "Alan Adın için DKIM ve SPF Kur", "Gönderim ve Ulaşma", "4 dk", "Makale", "neutral", [["Güncellendi", "3 Aralık"]]),
    row("y3", "Karşılama Dizisi Kur", "Otomasyonlar", "5 dk", "Makale", "neutral", [["Güncellendi", "28 Kasım"]]),
  ]),
  "/sistem": {
    kind: "settings",
    title: "Sistem Ayarları",
    note: "Yayınının genel tercihleri.",
    groups: [
      { title: "Gönderim", items: [{ label: "Göndermeden önce test iletisi iste", on: true }, { label: "Açılma takibi", on: true }] },
      { title: "Bildirimler", items: [{ label: "Yeni ücretli üyede e-posta", on: true }, { label: "Haftalık özet", on: false }] },
    ],
  },
};

/** "Akışhane": the template gallery. */
export const FLOW_PLACES: Readonly<Record<string, SideView>> = {
  "/genel": list("Genel Bakış", "Akışların son yedi günü.", [
    row("o1", "Çalıştırma", "Son 7 gün", "1.842", "Sağlıklı", "success", [["Başarı", "%98"]]),
    row("o2", "Kazanılan Süre", "Son 7 gün", "31 sa", "Artıyor", "success", [["Önceki", "27 sa"]]),
    row("o3", "Hatalı Adım", "Son 7 gün", "6", "İzleniyor", "warning", [["En sık", "Muhasebe bağlantısı"]]),
  ]),
  "/olusturucu": list("Akış Oluşturucu", "Yarım kalmış taslaklar.", [
    row("b1", "Teklif Onayı", "3 adım · dün", "Taslak", "Taslak", "neutral", [["Eksik", "Onaycı"]], true),
    row("b2", "Stok Uyarısı", "2 adım · 22 Aralık", "Taslak", "Taslak", "neutral", [["Eksik", "Bildirim kanalı"]], true),
  ], { label: "Akışı Yayına Al", done: "Yayında" }),
  "/yapay-zeka": {
    kind: "settings",
    title: "Yapay Zeka Ayarı",
    note: "Akışların içindeki yapay zeka adımlarının sınırları.",
    groups: [
      { title: "Kontrol", items: [{ label: "Düşük güvende insana sor", on: true }, { label: "Ödeme adımında onay iste", on: true }] },
      { title: "Veri", items: [{ label: "Kişisel veriyi maskele", on: true }] },
    ],
  },
  "/test": list("Deneme Çalıştırması", "Gerçek veriye dokunmayan son denemeler.", [
    row("d1", "Fatura Yakalama", "Bugün 09:14", "4 sn", "Başarılı", "success", [["Adım", "4/4"]]),
    row("d2", "Teklif Onayı", "Dün", "7 sn", "Adım Hatası", "danger", [["Adım", "2/3"]], true),
  ], { label: "Yeniden Çalıştır", done: "Başarılı" }),
  "/inceleme": list("İnceleme Sırası", "Akışın insana bıraktığı kayıtlar.", [
    row("q1", "Fatura FT-318", "Tutar okunamadı", "₺14.500", "Bekliyor", "warning", [["Akış", "Fatura Yakalama"]], true),
    row("q2", "İade Talebi 204", "Kural dışı tutar", "₺3.900", "Bekliyor", "warning", [["Akış", "İade Onayı"]], true),
    row("q3", "Aday Başvurusu", "Eksik belge", "Dün", "Bekliyor", "warning", [["Akış", "İşe Alım"]], true),
  ], { label: "Onayla", done: "Onaylandı" }),
  "/ekip": list("Ekip", "Akışları kimler yönetiyor.", [
    row("m1", "Ayşe Demir", "Operasyon", "Yönetici", "Etkin", "success", [["Akış", "9"]]),
    row("m2", "Kerem Yalçın", "Finans", "Düzenleyici", "Etkin", "success", [["Akış", "4"]]),
    row("m3", "Selin Ortaç", "İnsan Kaynakları", "Davetli", "Davet Bekliyor", "warning", [["Davet", "23 Aralık"]]),
  ]),
  "/bildirimler": list("Bildirimler", "Akışlardan gelen son haberler.", [
    row("n1", "Muhasebe bağlantısı yenilenmeli", "Fatura Yakalama", "Bugün", "Uyarı", "warning", [["Son hata", "09:02"]], true),
    row("n2", "3 kayıt inceleme bekliyor", "İnceleme Sırası", "Bugün", "Uyarı", "warning", [["En eski", "Dün"]], true),
    row("n3", "Haftalık rapor hazır", "Raporlama", "Dün", "Bilgi", "neutral", [["Dönem", "15-21 Aralık"]]),
  ], { label: "Okundu Say", done: "Okundu" }),
  "/kayit": list("Denetim Kaydı", "Kim neyi ne zaman değiştirdi.", [
    row("y1", "Akış yayına alındı", "Ayşe Demir", "Bugün 08:40", "Yayın", "primary", [["Akış", "İade Onayı"]]),
    row("y2", "Bağlantı eklendi", "Kerem Yalçın", "Dün 16:05", "Bağlantı", "neutral", [["Uygulama", "Tablo"]]),
    row("y3", "Üye davet edildi", "Ayşe Demir", "23 Ara", "Ekip", "neutral", [["Üye", "Selin Ortaç"]]),
  ]),
  "/ayarlar": {
    kind: "settings",
    title: "Ayarlar",
    note: "Çalışma alanı tercihleri.",
    groups: [{ title: "Akışlar", items: [{ label: "Hatada ekibe haber ver", on: true }, { label: "Yeni akışı taslak olarak aç", on: true }] }],
  },
};
