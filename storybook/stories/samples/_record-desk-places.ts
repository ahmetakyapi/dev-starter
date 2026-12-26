import type { SideRow, SideView } from "./_live-shell";

/** The other places of the record desk sample. Names, amounts and dates are invented. */

const row = (id: string, title: string, detail: string, value: string, status: string, tone: SideRow["tone"], facts: SideRow["facts"], open = false): SideRow => ({ id, title, detail, value, status, tone, facts, open });

export const DESK_PLACES: Readonly<Record<string, SideView>> = {
  "/gelen": {
    title: "Gelen Kutusu",
    note: "Sözleşmelerle ilgili yanıt bekleyen iletiler.",
    action: { label: "Yanıtlandı Olarak İşaretle", done: "Yanıtlandı" },
    rows: [
      row("g1", "İmza tarihi ne zaman netleşir?", "Bozdoğan Tarım · Nehir Sağlam", "09:40", "Yanıt Bekliyor", "warning", [["Kayıt", "SZ-2035"], ["Kanal", "E-posta"]], true),
      row("g2", "Fatura adresimiz değişti", "Yelkovan Lojistik · İpek Demirel", "Dün", "Yanıt Bekliyor", "warning", [["Kayıt", "SZ-2041"], ["Kanal", "Destek"]], true),
      row("g3", "20 lisans daha ekleyebilir miyiz?", "Kırlangıç Yazılım · Baran Öztekin", "Dün", "Yanıt Bekliyor", "warning", [["Kayıt", "SZ-2038"], ["Kanal", "E-posta"]], true),
      row("g4", "İmzalı kopya ektedir", "Çamlık Mobilya · hukuk ekibi", "18 Ara", "Yanıtlandı", "success", [["Kayıt", "SZ-2031"]]),
    ],
  },
  "/gorevler": {
    title: "Görevlerim",
    note: "Bu hafta sende olan işler.",
    action: { label: "Görevi Tamamla", done: "Tamamlandı" },
    rows: [
      row("t1", "Yenileme teklifini gönder", "Yelkovan Lojistik", "28 Ara", "Açık", "warning", [["Kayıt", "SZ-2041"]], true),
      row("t2", "Risk görüşmesini planla", "Poyraz Enerji", "28 Ara", "Açık", "warning", [["Kayıt", "SZ-2027"]], true),
      row("t3", "Lisans sayısını doğrula", "Akçaağaç Sağlık", "29 Ara", "Açık", "warning", [["Kayıt", "SZ-2019"]], true),
      row("t4", "Taslağı hukuka yolla", "Menekşe Kozmetik", "30 Ara", "Açık", "warning", [["Kayıt", "SZ-2012"]], true),
      row("t5", "Kapanış notunu ekle", "Göktürk Makine", "22 Ara", "Tamamlandı", "success", [["Kayıt", "SZ-2016"]]),
    ],
  },
  "/bildirimler": {
    title: "Bildirimler",
    note: "Kayıtlarında son olan değişiklikler.",
    rows: [
      row("n1", "Poyraz Enerji riskli olarak işaretlendi", "Emre Kutlu", "Bugün", "Uyarı", "warning", [["Kayıt", "SZ-2027"]]),
      row("n2", "Kasım faturası ödendi", "Yelkovan Lojistik", "Dün", "Ödeme", "success", [["Tutar", "₺40.500"]]),
      row("n3", "Yenileme penceresi açıldı", "Akçaağaç Sağlık", "18 Ara", "Hatırlatma", "primary", [["Yenileme", "22 Oca 2027"]]),
    ],
  },
  "/musteriler": {
    title: "Müşteriler",
    note: "Sözleşmesi olan şirketlerin sorumluları ve sağlığı.",
    rows: [
      row("m1", "Yelkovan Lojistik", "Lojistik · Defne Arkadaş", "₺486.000", "Yenileme Yakın", "warning", [["Kişi", "Nehir Sağlam"], ["Müşteri yılı", "3"]]),
      row("m2", "Kırlangıç Yazılım", "Yazılım · Kerem Yalçın", "₺312.000", "Sağlıklı", "success", [["Kişi", "Baran Öztekin"], ["Müşteri yılı", "2"]]),
      row("m3", "Poyraz Enerji", "Enerji · Emre Kutlu", "₺540.000", "Riskli", "danger", [["Kişi", "İpek Demirel"], ["Müşteri yılı", "4"]]),
      row("m4", "Bozdoğan Tarım", "Tarım · Selin Ortaç", "₺198.500", "İmzada", "primary", [["Kişi", "Selin Ortaç"], ["Müşteri yılı", "1"]]),
    ],
  },
  "/kisiler": {
    title: "Kişiler",
    note: "Müşteri tarafındaki muhataplar.",
    rows: [
      row("p1", "Nehir Sağlam", "Satın Alma Müdürü · Yelkovan Lojistik", "Bugün", "Karar Verici", "primary", [["E-posta", "nehir@yelkovan.example"]]),
      row("p2", "Baran Öztekin", "Bilgi İşlem Sorumlusu · Kırlangıç Yazılım", "Dün", "Teknik", "neutral", [["E-posta", "baran@kirlangic.example"]]),
      row("p3", "İpek Demirel", "Finans Uzmanı · Poyraz Enerji", "15 Ara", "Finans", "neutral", [["E-posta", "ipek@poyraz.example"]]),
    ],
  },
  "/faturalar": {
    title: "Faturalar",
    note: "Sözleşmelerden kesilen son faturalar.",
    action: { label: "Ödeme Hatırlat", done: "Hatırlatıldı" },
    rows: [
      row("f1", "FT-2026-311", "Poyraz Enerji · vadesi 10 Ara", "₺45.000", "Gecikti", "danger", [["Kayıt", "SZ-2027"]], true),
      row("f2", "FT-2026-318", "Ilgaz Gıda · vadesi 15 Ara", "₺14.500", "Gecikti", "danger", [["Kayıt", "SZ-2004"]], true),
      row("f3", "FT-2026-324", "Yelkovan Lojistik · vadesi 5 Oca", "₺40.500", "Açık", "neutral", [["Kayıt", "SZ-2041"]]),
      row("f4", "FT-2026-302", "Kırlangıç Yazılım · 1 Ara", "₺26.000", "Ödendi", "success", [["Kayıt", "SZ-2038"]]),
    ],
  },
  "/raporlar": {
    title: "Raporlar",
    note: "Kayıtlardan hazırlanan özetler.",
    rows: [
      row("r1", "Çeyrek Yenileme Özeti", "Yenilemesi 90 gün içinde olanlar", "20 Ara", "Hazır", "success", [["Kayıt sayısı", "4"], ["Toplam", "₺1.578.000"]]),
      row("r2", "Riskli Müşteriler", "Gecikmiş fatura ve düşük kullanım", "19 Ara", "Hazır", "success", [["Kayıt sayısı", "2"], ["Toplam", "₺714.000"]]),
      row("r3", "Sorumlu Başına Değer", "Yıllık toplamın dağılımı", "1 Ara", "Hazır", "success", [["Sorumlu", "4"]]),
    ],
  },
  "/otomasyonlar": {
    title: "Otomasyonlar",
    note: "Kayıtlar üzerinde kendiliğinden çalışan kurallar.",
    action: { label: "Otomasyonu Aç", done: "Çalışıyor" },
    rows: [
      row("o1", "Yenilemeden 60 gün önce görev aç", "Son çalışma bugün 06:00", "4 kayıt", "Çalışıyor", "success", [["Sorumlu", "Kayıt sahibi"]]),
      row("o2", "Gecikmiş faturada haber ver", "Son çalışma dün", "2 kayıt", "Çalışıyor", "success", [["Kanal", "E-posta"]]),
      row("o3", "İmzadan sonra fatura taslağı aç", "Henüz açılmadı", "Kapalı", "Kapalı", "neutral", [["Tetikleyici", "İmza tamamlandı"]], true),
    ],
  },
  "/ayarlar": {
    kind: "settings",
    title: "Ayarlar",
    note: "Bu çalışma alanının tercihleri.",
    groups: [
      { title: "Bildirimler", items: [{ label: "Yenileme hatırlatmaları", on: true }, { label: "Günlük özet e-postası", on: false }] },
      { title: "Kayıtlar", items: [{ label: "Taslakları listede göster", on: true }, { label: "Silmeden önce onay iste", on: true }] },
    ],
  },
};
