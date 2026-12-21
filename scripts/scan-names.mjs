#!/usr/bin/env node
/**
 * Dosya, klasör ve rota adları İngilizce mi? (21 Aralık 2026 kararı)
 * Arayüz metni Türkçe kalır; bu betik yalnız YOLLARA bakar.
 *
 *   node scan-names.mjs [kök]        git'in bildiği dosyalar (yeni dosyalar dahil)
 *   --changed                        yalnız HEAD'e göre YENİ adlar (canlı projede bunu kullan)
 *   --check                          bulgu varsa exit 1
 *   --self-test
 *
 * Özel ad (ürün, proje) istisnadır: kökteki `.names-allow` dosyasına satır satır.
 * Sözlük kapalı listedir: burada olmayan Türkçe kelime kaçabilir, görünce ekle.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const TR = new Set(`ajan ajanlar akis akislar ana anasayfa ara arama araclar arayuz ariza ayar ayarlar bakiye basari basarili basla baslik basvuru basvurular bekleme bicim bildir bildirim bildirimler bilesen bilesenler bitis blok bloklar bolum bolumler bugun butce buton cagri cikis cizim danisan danisanlar denetim destek devam dil dosya dosyalar durum duyuru duzen duzenle ekle ekler ekran ekranlar eposta fatura faturalar fiyat fiyatlar galeri gecmis gelen gelir gider giris gorev gorevler gorsel gorseller gorunum grafik grafikler guncelle gunluk hakkimda hakkimizda haber haberler hareket harita hata hatalar hesap hesaplar hizmet hizmetler iletisim islem islemler isler kahraman kapak kart kartlar kategori kategoriler kayit kayitlar kaynak kaynaklar kullanici kullanicilar kural kurallar kurulum liste listele makale makaleler menuler mesaj mesajlar metin metinler musteri musteriler odeme odemeler odak oduller olustur onay onaylar onizleme ornek ornekler ortak ozellik ozellikler ozet oyun oyunlar oyuncu pano panolar parola proje projeler profilim rapor raporlar referans referanslar resim resimler sablon sablonlar sahne sahneler satis sayfa sayfalar seans seanslar sepet ses sifre sil siparis siparisler skorlar sonuc sonuclar sorgu sorular sozlesme stok surec takvim tablo tanitim tarama tarih tasarim tasarimci teklif teklifler tema temalar uretim urun urunler uye uyeler uyelik veri veriler vitrin yardim yazi yazilar yeni yonetim yonetici yonlendirme yorum yorumlar yukle yukleme yukleniyor yuzey zemin`.split(/\s+/));
/** `tema` ve `ara` gibi kısa kelimeler İngilizce ada denk gelmez; `menu`, `profil`, `form` bilerek listede yok. */
const parcala = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().split(/[^a-zçğıöşü]+/).filter(Boolean);

export function bul(yol, izin = new Set()) {
  for (const seg of yol.split("/")) {
    const kok = seg.replace(/^[[(@._]+/, "").replace(/[\])]+$/, "").replace(/\.[a-z0-9.]+$/i, "");
    if (izin.has(seg) || izin.has(kok)) continue;
    if (/[çğışöüİĞŞÇÖÜ]/.test(seg)) return { seg, kelime: "Türkçe harf" };
    const k = parcala(kok).find((w) => TR.has(w));
    if (k) return { seg, kelime: k };
  }
  return null;
}

function selfTest() {
  const kotu = ["app/hakkimda/page.tsx", "components/MusteriListesi.tsx", "app/(panel)/ayarlar/page.tsx", "docs/ödeme.md", "lib/fiyat-hesap.ts", "app/projeler/[slug]/page.tsx", "stories/_veri.ts"];
  const iyi = ["app/about/page.tsx", "components/CustomerList.tsx", "app/(panel)/settings/page.tsx", "lib/format.ts", "app/menu/page.tsx", "components/ui/data-table.tsx", "public/og.png", "app/api/auth/[...nextauth]/route.ts"];
  const hata = [...kotu.filter((y) => !bul(y)).map((y) => `kaçtı: ${y}`), ...iyi.filter((y) => bul(y)).map((y) => `yanlış: ${y}`)];
  if (bul("app/pano-x/page.tsx", new Set(["pano-x"]))) hata.push("izin listesi çalışmadı");
  hata.forEach((h) => console.log(`✗ ${h}`));
  console.log(`${kotu.length + iyi.length + 1 - hata.length}/${kotu.length + iyi.length + 1} geçti`);
  process.exit(hata.length ? 1 : 0);
}

const args = process.argv.slice(2);
if (args.includes("--self-test")) selfTest();
const kok = path.resolve(args.find((a) => !a.startsWith("--")) ?? ".");
const git = (...a) => execFileSync("git", ["-C", kok, "-c", "core.quotePath=false", ...a], { encoding: "utf8", maxBuffer: 64e6 }).split("\0").filter(Boolean);
const izinDosya = path.join(kok, ".names-allow");
const izin = new Set(existsSync(izinDosya) ? readFileSync(izinDosya, "utf8").split("\n").map((l) => l.replace(/#.*/, "").trim()).filter(Boolean) : []);
const yeni = git("ls-files", "-z", "--others", "--exclude-standard");
const liste = args.includes("--changed")
  ? [...git("diff", "HEAD", "--name-only", "-z", "--diff-filter=AR"), ...yeni]
  : [...git("ls-files", "-z"), ...yeni].filter((f) => existsSync(path.join(kok, f)));
const bulgu = [...new Set(liste)].map((f) => [f, bul(f, izin)]).filter(([, b]) => b);
for (const [f, b] of bulgu) console.log(`✗ ${f}\n    "${b.seg}" (${b.kelime}) İngilizce olmalı; canlı rotaysa eski adresten yönlendirme ekle.`);
console.log(`${new Set(liste).size} yol, ${bulgu.length} Türkçe ad`);
process.exit(args.includes("--check") && bulgu.length ? 1 : 0);
