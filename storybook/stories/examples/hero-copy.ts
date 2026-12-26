/**
 * Catalog copy of the heroes: each layout presents a product that suits it.
 * One source for both sides, so what a visitor installs is what they saw:
 * the hero story passes an entry to the hero, and `scripts/lib/blocks.mjs`
 * writes the same entry next to the installed block. `showcase` shows the
 * template's own copy and has no entry.
 *
 * Plain data only (the only runtime import is icons): the registry build loads
 * this file in Node. All names, numbers and records are samples.
 */
import { BellRing, Gauge } from "lucide-react";
import type { CornerScene, HeroCopy, HeroScene, HeroVariant, Link, LiveDataScene } from "@/lib/content";

type Scenes = {
  "live-data": LiveDataScene;
  devices: HeroScene<"devices">;
  corner: CornerScene;
  gallery: HeroScene<"gallery">;
  framed: HeroScene<"framed">;
  prompt: HeroScene<"prompt">;
  vista: HeroScene<"vista">;
  flow: HeroScene<"flow">;
};

export type HeroCatalogEntry<V extends HeroVariant = HeroVariant> = {
  /** Name shown in the story header. */
  brand: string;
  copy: Partial<HeroCopy>;
  scene?: V extends keyof Scenes ? Scenes[V] : never;
};

/** Sign-up intent keeps the template's anchor; only the label changes. */
const cta = (label: string): Link => ({ label, href: "#fiyatlar" });
const how = (label = "Nasıl Çalışır"): Link => ({ label, href: "#nasil" });
const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export const HERO_CATALOG: { [V in HeroVariant]?: HeroCatalogEntry<V> } = {
  calm: {
    brand: "Emanetçi",
    copy: {
      eyebrow: "Apartman Kargoları için Teslim Defteri",
      title: [{ text: "Kargon Geldi" }, { text: "Kapıcıda Bekliyor" }],
      description: "Görevli paketin fotoğrafını çeker, daire sahibine haber gider. Teslim alan kişi ve saat kayıtta kalır.",
      primary: cta("Binanı Ekle"),
      secondary: how(),
      meta: "On Daireye Kadar Ücretsiz",
      board: {
        sample: true,
        title: "Teslim Defteri",
        label: "Örnek kayıt: bir paketin girişten teslime üç durağı.",
        range: "Bugün",
        funnel: { title: "Paketler", rateLabel: "Teslim Edilen", stages: [{ label: "Gelen", value: 34 }, { label: "Teslim", value: 29 }] },
        closed: { title: "Bu Hafta Teslim", value: "142", delta: "+%4,4", weekly: [24, 27, 22, 26, 29, 14, 0], days: DAYS },
        thread: {
          title: "Daire 12 · Küçük Koli",
          pending: "Bekliyor",
          steps: [
            { label: "Girişte Teslim Alındı", time: "11.20" },
            { label: "Daireye Haber Verildi", time: "11.21" },
            { label: "Aslı Hanım Teslim Aldı", time: "18.45" },
          ],
        },
      },
    },
  },
  "editorial-split": {
    brand: "Randevka",
    copy: {
      eyebrow: "Klinikler için Randevu Takvimi",
      title: [{ text: "Boş Kalan Saatleri" }, { text: "Yeniden Doldur", ink: true }],
      description: "Bir hasta iptal edince bekleme listesindeki sıradaki kişiye mesaj gider. Takvim, hatırlatma ve onay aynı ekranda durur.",
      primary: cta("Kliniğini Ekle"),
      secondary: how(),
      board: {
        sample: true,
        title: "Randevu Paneli",
        label: "Örnek pano: randevu hunisi, bu haftanın muayeneleri ve yeniden dolan bir saatin adımları.",
        range: "Son 7 Gün",
        funnel: {
          title: "Randevu Hunisi",
          rateLabel: "Gelme Oranı",
          stages: [
            { label: "İstenen", value: 420 },
            { label: "Onaylanan", value: 372 },
            { label: "Gelen", value: 341 },
            { label: "Biten", value: 328 },
          ],
        },
        closed: { title: "Bu Haftaki Muayene", value: "328", delta: "+%6,1", weekly: [58, 64, 61, 55, 66, 24, 0], days: DAYS },
        thread: {
          title: "Salı 14.30",
          pending: "Bekliyor",
          steps: [
            { label: "Randevu İptal Edildi", time: "13.05" },
            { label: "Yedek Listeye Soruldu", time: "13.06" },
            { label: "Saat Yeniden Doldu", time: "13.19" },
          ],
        },
      },
    },
  },
  "product-frame": {
    brand: "Odanova",
    copy: {
      eyebrow: "Küçük Oteller için Rezervasyon",
      title: [{ text: "Her Odanın Durumu" }, { text: "Tek Takvimde", ink: true }],
      description: "Satış sitelerinden ve telefondan gelen rezervasyonlar aynı takvime yazılır. Bir oda iki kişiye satılmaz.",
      primary: cta("Otelini Ekle"),
      secondary: how(),
      board: {
        sample: true,
        title: "Resepsiyon Paneli",
        label: "Örnek pano: konaklama hunisi, bu haftanın girişleri ve bir odanın hazırlık adımları.",
        range: "Son 7 Gün",
        funnel: {
          title: "Konaklama Hunisi",
          rateLabel: "Girişe Dönüşen",
          stages: [
            { label: "Talep", value: 268 },
            { label: "Onaylanan", value: 214 },
            { label: "Ödenen", value: 196 },
            { label: "Giriş", value: 188 },
          ],
        },
        closed: { title: "Bu Haftaki Giriş", value: "188", delta: "+%9,3", weekly: [22, 19, 24, 27, 38, 41, 17], days: DAYS },
        thread: {
          title: "Oda 204",
          pending: "Bekliyor",
          steps: [
            { label: "Çıkış Yapıldı", time: "11.02" },
            { label: "Temizliğe Alındı", time: "11.10" },
            { label: "Girişe Hazır", time: "12.25" },
          ],
        },
        lead: {
          kind: "calendar",
          title: "Oda Takvimi",
          value: "%80",
          caption: "Bu Hafta Dolu",
          rows: [
            { label: "101", stays: [{ name: "Ayşe K.", from: 0, nights: 3 }, { name: "Onur T.", from: 4, nights: 3 }] },
            { label: "102", stays: [{ name: "Lale ve Can", from: 1, nights: 5 }] },
            { label: "203", stays: [{ name: "Selim B.", from: 0, nights: 2 }, { name: "Defne A.", from: 2, nights: 4 }] },
            { label: "204", stays: [{ name: "Emre D.", from: 0, nights: 2 }, { name: "Yaman Ailesi", from: 2, nights: 5 }] },
            { label: "305", stays: [{ name: "Nil Ö.", from: 2, nights: 2 }, { name: "Baran S.", from: 5, nights: 2 }] },
          ],
        },
      },
    },
  },
  "live-data": {
    brand: "Defterli",
    copy: {
      eyebrow: "Muhasebe Ofisleri için Tahsilat",
      title: [{ text: "Vadesi Geleni" }, { text: "Gün Gün Gör", ink: true }],
      description: "Faturalar vadesine göre sıralanır. Geciken müşteriye hatırlatma senin onayınla gider.",
      primary: cta("Ofisini Ekle"),
      secondary: how(),
      trend: { title: "Günlere Göre Tahsil Edilen Fatura", note: "Geçen Haftaya Göre" },
      stats: {
        asOf: "2026-10-04",
        items: [
          { value: "312", label: "Takipteki Müşteri" },
          { value: "%92", label: "Vadesinde Ödenen" },
          { value: "4,2", label: "Ortalama Gecikme Günü" },
        ],
      },
    },
    scene: {
      closed: { title: "Bu Hafta Tahsil Edilen Fatura", value: "1.236", delta: "+%8,7", weekly: [212, 248, 231, 205, 262, 48, 30], days: DAYS },
    },
  },
  devices: {
    brand: "Velim",
    copy: {
      title: [{ text: "Okuldan Haber" }, { text: "Cebine Gelsin" }],
      description: "Devamsızlık, ödev ve servis saati tek uygulamada. Öğretmen bir kez yazar, bütün veliler aynı anda görür.",
      primary: cta("Okulunu Ekle"),
      secondary: how(),
    },
    scene: {
      sample: true,
      badge: "Yeni",
      badgeText: "Veli Uygulaması Yayında",
      greeting: "Günaydın Aslı",
      rowLabel: "Uygulamanın üç ekranı: derse katılım, ana ekran ve kısayollar",
      queueTitle: "Bugün",
      tipTitle: "Okulun Her Haberi Burada",
      tipText: "Ödev, not ve servis bir arada; bir şey değişince bildirim gelir.",
      arc: ["book", "calendar", "bus", "bell", "message", "pen"],
      score: { value: 96, label: "Derse Katılım" },
      figures: [
        { label: "Yeni Ödev", value: "7", delta: "+2" },
        { label: "Not Ortalaması", value: "84", delta: "+3" },
      ],
      queue: [
        { label: "Servise Bindi", value: "07.42" },
        { label: "Matematik Ödevi", value: "Yarın" },
        { label: "Veli Toplantısı", value: "Cuma" },
      ],
    },
  },
  bento: {
    brand: "Sayaçla",
    copy: {
      eyebrow: "Binalar için Enerji Takibi",
      title: [{ text: "Faturayı Beklemeden" }, { text: "Tüketimi Gör", ink: true }],
      description: "Sayaçlar saat saat okunur. Mesai dışında çalışan klima ya da açık kalan hat aynı gün fark edilir.",
      primary: cta("Binanı Ekle"),
      secondary: how(),
      bento: [
        {
          kind: "feature",
          title: "Canlı Sayaçlar",
          body: "Elektrik, su ve doğal gaz aynı listede görünür.",
          icon: Gauge,
          rows: [
            { label: "Zemin Kat Elektrik", meta: "42 kW" },
            { label: "Isıtma Dairesi Gaz", meta: "18 m³" },
            { label: "Otopark Aydınlatma", meta: "6 kW" },
            { label: "Çatı Klima Grubu", meta: "27 kW" },
          ],
        },
        { kind: "stat", value: "%14", label: "Gece Tüketiminde Tasarruf", trend: [2, 4, 5, 8, 10, 12, 14] },
        { kind: "stat", value: "326", label: "İzlenen Sayaç", trend: [212, 231, 250, 268, 291, 309, 326] },
        {
          kind: "feature",
          title: "Anlık Uyarı",
          body: "Sınır aşılınca haber gelir.",
          icon: BellRing,
          rows: [
            { label: "Bugünkü Uyarı", meta: "3" },
            { label: "Çözülen", meta: "2" },
            { label: "Bekleyen", meta: "1" },
          ],
        },
      ],
    },
  },
  floating: {
    brand: "Rotakent",
    copy: {
      eyebrow: "Dağıtım Ekipleri için Sevkiyat",
      title: [{ text: "Yük Yoldayken" }, { text: "Haberin Olsun", ink: true }],
      description: "Her teslimatın konumu ve imzası aynı kayıtta durur. Geciken durak, müşteri aramadan önce görünür.",
      primary: cta("Filonu Ekle"),
      secondary: how(),
      stats: {
        asOf: "2026-10-04",
        items: [
          { value: "%97", label: "Zamanında Teslim" },
          { value: "48", label: "Yoldaki Araç" },
        ],
      },
      board: {
        sample: true,
        title: "Sevkiyat Paneli",
        label: "Örnek pano: günün teslimatları, haftalık toplam ve bir durağın adımları.",
        range: "Bugün",
        funnel: {
          title: "Günün Teslimatları",
          rateLabel: "Teslim Oranı",
          stages: [
            { label: "Yüklenen", value: 640 },
            { label: "Yolda", value: 612 },
            { label: "Teslim", value: 574 },
          ],
        },
        closed: { title: "Bu Hafta Teslim", value: "3.184", delta: "+%5,2", weekly: [520, 548, 561, 574, 596, 262, 123], days: DAYS },
        thread: {
          title: "Durak 14",
          pending: "Bekliyor",
          steps: [
            { label: "Depodan Çıktı", time: "08.10" },
            { label: "Gecikme Bildirildi", time: "10.42" },
            { label: "Teslim Alındı", time: "11.30" },
          ],
        },
      },
    },
  },
  statement: {
    brand: "Mahallem",
    copy: {
      title: [{ text: "Sokağını Bildir" }, { text: "Sonucunu İzle" }],
      meta: "Üyelik Gerekmez · Her Bildirime Takip Numarası",
      primary: cta("Bildirim Aç"),
      secondary: how(),
    },
  },
  minimal: {
    brand: "Notalık",
    copy: {
      eyebrow: "Nota Defteri Uygulaması",
      title: [{ text: "Çaldığın Ezgi" }, { text: "Notaya Dökülsün", ink: true }],
      description: "Mikrofona çal, notaları düzelt ve paylaş. Her sürümde neyin değiştiği burada tarih sırasıyla durur.",
      primary: cta("Defterini Aç"),
      secondary: how(),
      entries: {
        sample: true,
        title: "Son Değişiklikler",
        items: [
          { date: "2026-09-28", kind: "Yeni", title: "Mikrofonla Nota Girişi Açıldı", href: "#ozellikler" },
          { date: "2026-09-14", kind: "İyileştirme", title: "Akor İşaretleri Satır Başında Hizalanıyor", href: "#ozellikler" },
          { date: "2026-08-31", kind: "Belge", title: "Parçayı PDF Olarak Paylaşma Rehberi", href: "#nasil" },
          { date: "2026-08-17", kind: "Yeni", title: "Dört Sesli Koro Şablonu Eklendi", href: "#ozellikler" },
          { date: "2026-08-03", kind: "İyileştirme", title: "Metronom Nota Okurken de Çalışıyor", href: "#ozellikler" },
        ],
      },
    },
  },
  corner: {
    brand: "Kesit Atölye",
    copy: {
      eyebrow: "Mimarlık Ofisi",
      title: [{ text: "Eski Yapıya" }, { text: "Yeni Bir Ömür" }],
      description: "Taş ve ahşap yapıların rölöve, onarım ve yeniden kullanım projelerini çiziyoruz.",
      primary: cta("Projeni Anlat"),
      secondary: how("Yöntemimiz"),
    },
    scene: {
      contents: [
        { label: "Projeler", href: "#ozellikler" },
        { label: "Yöntem", href: "#nasil" },
        { label: "Ekip", href: "#sss" },
        { label: "İletişim", href: "#fiyatlar" },
      ],
    },
  },
  "scroll-stage": {
    brand: "Ustaport",
    copy: {
      eyebrow: "Teknik Servis Ekipleri için",
      title: [{ text: "Arıza Kaydından" }, { text: "İmzalı Teslime", ink: true }],
      primary: cta("Ekibini Ekle"),
      secondary: how(),
      stage: [
        "Arıza kaydı adres ve cihaz bilgisiyle açılır.",
        "Usta rotasını ve götüreceği parçayı telefonunda görür.",
        "Müşteri imzalayınca servis formu kendiliğinden oluşur.",
      ],
      stageScenes: [
        {
          title: "Açık Kayıtlar",
          rows: [
            { label: "Kombi Ateşlemiyor", detail: "Telefon" },
            { label: "Klima Su Akıtıyor", detail: "Web Formu" },
            { label: "Asansör Kapısı Takılıyor", detail: "Site Yönetimi" },
          ],
        },
        {
          title: "Günün Rotası",
          rows: [
            { label: "Kombi Ateşlemiyor", detail: "Murat Çelik · 09.30" },
            { label: "Klima Su Akıtıyor", detail: "Elif Kaya · 11.00" },
            { label: "Asansör Kapısı Takılıyor", detail: "Can Arslan · 14.00" },
          ],
        },
        {
          title: "Teslim Formları",
          rows: [
            { label: "İmzalanan", detail: "11 form" },
            { label: "Parça Bekleyen", detail: "2 iş" },
            { label: "Yarına Kalan", detail: "3 iş" },
          ],
        },
      ],
    },
  },
  atmosphere: {
    brand: "Kandil Sofrası",
    copy: {
      title: [{ text: "Akşam Yemeği" }, { text: "Acele Etmeden", ink: true }],
      description: "Ege mutfağından her gün değişen sekiz tabak ve mevsimin otları. Masan bütün akşam senin.",
      primary: cta("Masa Ayırt"),
      secondary: how("Menüyü Gör"),
    },
  },
  horizon: {
    brand: "Tarlanet",
    copy: {
      eyebrow: "Çiftçiler için Sulama Takibi",
      title: [{ text: "Tarlaya Gitmeden" }, { text: "Suyu Yönet", ink: true }],
      description: "Toprak nemi ve hava tahmini aynı ekranda. Saati onaylarsın, vana kendiliğinden açılır.",
      primary: cta("Tarlanı Ekle"),
      secondary: how(),
      board: {
        sample: true,
        title: "Sulama Paneli",
        label: "Örnek pano: parsel durumu, bu hafta verilen su ve bir parselin sulama adımları.",
        range: "Son 7 Gün",
        funnel: {
          title: "Parsel Durumu",
          rateLabel: "Sulanma Oranı",
          stages: [
            { label: "Parsel", value: 48 },
            { label: "Ölçülen", value: 46 },
            { label: "Planlanan", value: 31 },
            { label: "Sulanan", value: 27 },
          ],
        },
        closed: { title: "Bu Hafta Verilen Su (m³)", value: "1.420", delta: "−%11", weekly: [190, 205, 220, 240, 232, 178, 155], days: DAYS },
        thread: {
          title: "Parsel 7",
          pending: "Bekliyor",
          steps: [
            { label: "Nem Sınırın Altında", time: "05.10" },
            { label: "Vana Açıldı", time: "05.30" },
            { label: "Sulama Bitti", time: "07.00" },
          ],
        },
        lead: {
          kind: "plots",
          title: "Toprak Nemi",
          value: "%46",
          caption: "Ortalama",
          low: 30,
          lowLabel: "Düşük",
          plots: [
            { label: "Zeytin 1", level: 52 },
            { label: "Zeytin 2", level: 48 },
            { label: "Nar 1", level: 61 },
            { label: "Nar 2", level: 24 },
            { label: "Bağ 1", level: 44 },
            { label: "Bağ 2", level: 57 },
            { label: "Domates", level: 66 },
            { label: "Biber", level: 27 },
            { label: "Mısır 1", level: 49 },
            { label: "Mısır 2", level: 38 },
            { label: "Yonca", level: 55 },
            { label: "Fidanlık", level: 31 },
          ],
        },
      },
    },
  },
  vista: {
    brand: "Yamaç Film",
    copy: {
      title: [{ text: "Dağın Hikayesini" }, { text: "Yerinde Çek" }],
      description: "Doğa ve kültür belgeselleri çeken küçük bir yapım ekibiyiz. Çekim izninden kurguya kadar yanındayız.",
      primary: cta("Projeni Anlat"),
    },
    scene: {
      light: {
        label: "Çekim Saatini Seç",
        initial: "dusk",
        options: [
          { value: "dawn", label: "Şafak" },
          { value: "day", label: "Gündüz" },
          { value: "dusk", label: "Akşam" },
          { value: "night", label: "Gece" },
        ],
      },
      note: {
        text: "Işık beklemez: izin, rehber ve hava planı çekim saatine göre hazır olur.",
        link: { label: "Nasıl Çalışıyoruz", href: "#nasil" },
      },
    },
  },
  gallery: {
    brand: "Adresçe",
    copy: {
      title: [{ text: "Eksik Adresi" }, { text: "Tek Çağrıda Bul" }],
      description: "Yarım yazılmış sokak adını gönder; mahalle, ilçe ve posta koduyla en yakın eşleşmeler dönsün.",
      primary: cta("Anahtar Al"),
    },
    scene: {
      sample: true,
      input: { label: "İl", placeholder: "Ör. İZMİR", defaultValue: "İZMİR" },
      presetsLabel: "Hazır Bir Arama Seç",
      presets: [
        {
          value: "çınarlı sok",
          label: "Çınarlı",
          results: [
            { title: "Çınarlı Sokak · Bostanlı", detail: "Karşıyaka · 35590", value: "%96 Eşleşme" },
            { title: "Çınarlı Caddesi · Yenişehir", detail: "Konak · 35170", value: "%81 Eşleşme" },
            { title: "Çınar Sokak · Erzene", detail: "Bornova · 35040", value: "%67 Eşleşme" },
          ],
        },
        {
          value: "istasyon cad",
          label: "İstasyon",
          results: [
            { title: "İstasyon Caddesi · Zafer", detail: "Gaziemir · 35410", value: "%94 Eşleşme" },
            { title: "İstasyon Sokak · Tepecik", detail: "Çiğli · 35620", value: "%79 Eşleşme" },
            { title: "İstasyon Meydanı · Kültür", detail: "Menemen · 35660", value: "%64 Eşleşme" },
          ],
        },
        {
          value: "lale apt",
          label: "Lale",
          results: [
            { title: "Lale Apartmanı · Göztepe", detail: "Konak · 35290", value: "%91 Eşleşme" },
            { title: "Lale Sitesi · Ataşehir", detail: "Karşıyaka · 35630", value: "%76 Eşleşme" },
            { title: "Laleli Sokak · Adalet", detail: "Bayraklı · 35530", value: "%62 Eşleşme" },
          ],
        },
      ],
      request: {
        method: "GET",
        path: "/api/v1/adres",
        params: [
          { key: "q", value: "{preset}" },
          { key: "il", value: "{input}" },
          { key: "limit", value: "5" },
        ],
      },
      runLabel: "Sorguyu Çalıştır",
    },
  },
  framed: {
    brand: "Kadroluk",
    copy: {
      title: [{ text: "İzin ve Bordro" }, { text: "Aynı Kayıtta" }],
      description: "Onaylanan izin bordroya kendiliğinden yansır. Ay sonunda iki tabloyu karşılaştırmazsın.",
      primary: cta("Şirketini Ekle"),
      secondary: how(),
    },
    scene: {
      badge: "İnsan Kaynakları Tek Yerde",
      caption: "Modüller ve bulundukları plan",
      columns: { name: "Modül", does: "Ne Yapar", plan: "Plan" },
      rows: [
        { name: "İzin Takibi", does: "Talep, onay ve kalan gün tek ekranda görünür", plan: "Başlangıç" },
        { name: "Özlük Dosyası", does: "Sözleşme ve belgeler çalışanın kaydında durur", plan: "Başlangıç" },
        { name: "Bordro Hazırlığı", does: "İzin ve mesai aylık bordroya işlenir", plan: "Başlangıç" },
        { name: "Vardiya Planı", does: "Haftalık vardiya çakışmadan kurulur", plan: "Ekip" },
        { name: "Zimmet Kaydı", does: "Kimde hangi cihaz olduğu yazılı kalır", plan: "Ekip" },
      ],
      toolsLabel: "Bağlantılar ve Dışa Aktarım",
      tools: ["Muhasebe", "Banka", "Takvim", "E-posta"],
      more: { label: "Bütün Bağlantılar", href: "#ozellikler" },
    },
  },
  prompt: {
    brand: "Gezgi",
    copy: {
      title: [{ text: "Nereye Gideceğini Yaz" }, { text: "Rotan Hazır Olsun" }],
      description: "Kaç gün kalacağını ve neyi sevdiğini söyle. Ulaşım, konaklama ve duraklar gün gün sıralansın.",
      primary: cta("Rota Çıkar"),
    },
    scene: {
      badge: "Yapay Zekalı Gezi Planlayıcı",
      placeholder: "Ör. üç gün Kapadokya",
      submitLabel: "Rota Çıkar",
      listLabel: "Hazır gezi rotaları",
      emptyMessage: "Önce gitmek istediğin yeri ve kaç gün kalacağını yaz.",
      scopes: [
        { value: "ulasim", label: "Ulaşım" },
        { value: "konaklama", label: "Konaklama" },
        { value: "yemek", label: "Yemek" },
      ],
      defaultScopes: ["ulasim"],
      cards: [
        { title: "Kapadokya", tag: "Hafta Sonu", rating: 4.8, meta: "3 Gün", price: "₺8.400", unit: "kişi başı", scene: "dunes" },
        { title: "Likya Yolu", tag: "Yürüyüş", rating: 4.9, meta: "5 Gün", price: "₺11.200", unit: "kişi başı", scene: "lagoon" },
        { title: "Kaz Dağları", tag: "Doğa", rating: 4.6, meta: "2 Gün", price: "₺5.100", unit: "kişi başı", scene: "valley" },
        { title: "Doğu Ekspresi", tag: "Tren", rating: 4.7, meta: "4 Gün", price: "₺9.800", unit: "kişi başı", scene: "summit" },
        { title: "Kaçkar Yaylaları", tag: "Yayla", rating: 4.5, meta: "4 Gün", price: "₺10.300", unit: "kişi başı", scene: "meadow" },
      ],
      cardAction: "Rotayı Aç",
    },
  },
  flow: {
    brand: "Dosyam",
    copy: {
      title: [{ text: "Hasar Dosyası" }, { text: "Kendi İlerlesin" }],
      description: "Asistan poliçeyi kontrol eder, eksik belgeyi ister ve eksperi atar. Ödeme kararı her zaman sende kalır.",
      primary: cta("Acenteni Ekle"),
      secondary: how(),
    },
    scene: {
      sample: true,
      badge: "Sigorta Acenteleri için",
      icon: "shield",
      trace: {
        title: "Su Baskını Bildirildi",
        subtitle: "Dosya #2318 · 4 dk önce",
        label: "Dosya Akışı",
        steps: [
          { title: "Hasar Bildirildi", detail: "Sigortalı fotoğrafları yükledi", time: "10.12", tone: "danger" },
          { title: "Poliçe Kontrol Edildi", detail: "Konut poliçesi su hasarını kapsıyor", time: "10.12", tone: "primary" },
          { title: "Eksper Atandı", detail: "En yakın uygun eksper seçildi", time: "10.14", tone: "success" },
          { title: "Sigortalıya Haber Verildi", detail: "Ziyaret saati mesajla iletildi", time: "10.15", tone: "warning" },
        ],
        result: { title: "Eksper Yolda", detail: "Dosyadaki belgeler tamam", time: "3 dk" },
      },
      chat: {
        title: "Asistan",
        subtitle: "Hasar Asistanı",
        messages: [
          { from: "user", text: "Mutfağı su basan dosyada durum ne?" },
          { from: "assistant", text: "Poliçe su hasarını kapsıyor. Eksper yarın 10.00 için atandı." },
          { from: "assistant", text: "Sigortalıya mesaj gitti; ödeme kararı senin onayını bekleyecek." },
        ],
        placeholder: "Bir şey sor ya da komut yaz",
      },
    },
  },
};
