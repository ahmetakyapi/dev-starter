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
import type { FieldScene, FramedDemo, FramedRecord, BentoScene, ClinicScene, CornerScene, HeroCopy, HeroScene, HeroVariant, Link, LiveDataScene, MinimalScene, StatementScene, RoomsScene, RouteScene, ShelfScene, DinnerScene, IrrigationScene } from "@/lib/content";
import type { StreetCopy } from "@/components/heroes/AddressFinder";
import type { ClaimCopy } from "@/components/heroes/ClaimFile";
import type { SendCopy } from "@/components/heroes/SchoolSend";
import type { Trip } from "@/components/heroes/TripPlanner";

type Scenes = {
  statement: StatementScene;
  bento: BentoScene;
  minimal: MinimalScene;
  "live-data": LiveDataScene;
  floating: RouteScene;
  horizon: IrrigationScene;
  "editorial-split": ClinicScene;
  "product-frame": RoomsScene;
  calm: ShelfScene;
  devices: HeroScene<"devices"> & { send?: SendCopy };
  atmosphere: DinnerScene;
  corner: CornerScene;
  gallery: HeroScene<"gallery"> & { town?: StreetCopy };
  framed: Omit<HeroScene<"framed">, "rows"> & {
    rows: readonly (HeroScene<"framed">["rows"][number] & { demo?: FramedDemo })[];
    record?: FramedRecord;
  };
  "scroll-stage": FieldScene;
  prompt: HeroScene<"prompt"> & { trips?: readonly Trip[] };
  vista: HeroScene<"vista">;
  flow: HeroScene<"flow"> & { claim?: ClaimCopy };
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
    scene: {
      sample: true,
      label: "Örnek raf: kapıcı masasında bekleyen paketler.",
      hint: "Bir Pakete Bas",
      initial: "d12",
      steps: ["Girişte Teslim Alındı", "Daireye Haber Verildi", "Teslim Edildi"],
      parcels: [
        { id: "d3", flat: "D.3", kind: "Koli", times: ["09.40", "09.41", "12.10"], by: "Murat Bey" },
        { id: "d12", flat: "D.12", kind: "Küçük Koli", times: ["11.20", "11.21", "18.45"], by: "Aslı Hanım" },
        { id: "d7", flat: "D.7", kind: "Zarf", times: ["10.05", "10.06", "19.02"], by: "Elif Hanım" },
        { id: "d15", flat: "D.15", kind: "Koli", times: ["13.15", "13.16", "17.30"], by: "Can Bey" },
        { id: "d5", flat: "D.5", kind: "Rulo", times: ["14.02", "14.03", "20.15"], by: "Nil Hanım" },
        { id: "d9", flat: "D.9", kind: "Koli", times: ["15.48", "15.49", "18.05"], by: "Onur Bey" },
        { id: "d1", flat: "D.1", kind: "Küçük Koli", times: ["16.10", "16.12", "19.40"], by: "Ayşe Hanım" },
        { id: "d20", flat: "D.20", kind: "Zarf", times: ["16.55", "16.56", "21.00"], by: "Emre Bey" },
      ],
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
    scene: {
      sample: true,
      day: "Salı, 12 Mayıs",
      doctor: "Dt. Ece Aydın · Öğleden Sonra",
      hint: "Bir Randevuya Bas, İptal Olsun",
      slots: [
        { time: "13.00", name: "Ayşe Korkmaz", reason: "Kontrol" },
        { time: "13.30", name: "Onur Tekin", reason: "Dolgu" },
        { time: "14.00", name: "Defne Arslan", reason: "İlk Muayene" },
        { time: "14.30", name: "Selim Bulut", reason: "Kontrol", filled: "13.19" },
        { time: "15.00", name: "Nil Öztürk", reason: "Diş Taşı Temizliği" },
        { time: "15.30", name: "Emre Demir", reason: "Kanal Tedavisi" },
        { time: "16.00", name: "Lale Yıldız", reason: "Dolgu" },
      ],
      waitingTitle: "Bekleme Listesi",
      waiting: [
        { name: "Burak Kaya", note: "Bugün Müsait" },
        { name: "Zeynep Acar", note: "Öğleden Sonra Gelir" },
        { name: "Can Doğan", note: "Haber Verilirse Gelir" },
      ],
      message: "{name}, saat {time} boşaldı. Gelmek ister misin?",
      reply: "Evet, Geliyorum",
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
    scene: {
      sample: true,
      title: "Oda Takvimi",
      hint: "Konaklamayı sürükle, dokun ya da ok tuşlarıyla taşı.",
      days: [
        { name: "Pzt", date: "11" }, { name: "Sal", date: "12" }, { name: "Çar", date: "13" }, { name: "Per", date: "14" },
        { name: "Cum", date: "15" }, { name: "Cmt", date: "16" }, { name: "Paz", date: "17" },
      ],
      today: 2,
      rooms: [
        { no: "101", type: "Çift Kişilik" },
        { no: "102", type: "Deniz Gören" },
        { no: "203", type: "Tek Kişilik" },
        { no: "204", type: "Aile Odası" },
        { no: "305", type: "Teraslı" },
      ],
      stays: [
        { id: "ayse", guest: "Ayşe Kurt", room: "101", from: 0, nights: 3, source: "Telefon" },
        { id: "onur", guest: "Onur Tan", room: "101", from: 4, nights: 3, source: "Satış Sitesi" },
        { id: "lale", guest: "Lale ve Can", room: "102", from: 1, nights: 5, source: "Satış Sitesi" },
        { id: "selim", guest: "Selim Bor", room: "203", from: 0, nights: 2, source: "Telefon" },
        { id: "defne", guest: "Defne Ak", room: "203", from: 2, nights: 3, source: "Satış Sitesi" },
        { id: "emre", guest: "Emre Dal", room: "204", from: 0, nights: 2, source: "Telefon" },
        { id: "yaman", guest: "Yaman Ailesi", room: "204", from: 2, nights: 5, source: "Telefon" },
        { id: "nil", guest: "Nil Öz", room: "305", from: 2, nights: 2, source: "Satış Sitesi" },
        { id: "baran", guest: "Baran Su", room: "305", from: 5, nights: 2, source: "Telefon" },
      ],
      requestsTitle: "Yeni Talepler",
      requests: [
        { id: "ece", guest: "Ece Karataş", from: 0, nights: 2, source: "Telefon" },
        { id: "kerem", guest: "Kerem Aksoy", from: 5, nights: 2, source: "Satış Sitesi" },
      ],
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
      due: {
        weekTitle: "Bu Hafta Takip Bekleyenler",
        week: [
          { name: "Yıldız Gıda", amount: "₺18.400", status: "6 Gün Gecikti", tone: "late" },
          { name: "Ersoy Nakliyat", amount: "₺11.050", status: "2 Gün Gecikti", tone: "late" },
          { name: "Kaya Lojistik", amount: "₺9.200", status: "Onay Bekliyor", tone: "open" },
        ],
        days: [
          { title: "Pazartesi", rows: [{ name: "Yıldız Gıda", amount: "₺18.400", status: "Gecikti, Hatırlatma Hazır", tone: "late" }, { name: "Aksoy Eczanesi", amount: "₺7.350", status: "Ödendi", tone: "paid" }, { name: "Deniz Mobilya", amount: "₺4.900", status: "Ödendi", tone: "paid" }] },
          { title: "Salı", rows: [{ name: "Arslan İnşaat", amount: "₺12.750", status: "Ödendi", tone: "paid" }, { name: "Kurt Otomotiv", amount: "₺9.800", status: "Gecikti, Hatırlatma Gitti", tone: "late" }, { name: "Ege Tekstil", amount: "₺6.120", status: "Ödendi", tone: "paid" }] },
          { title: "Çarşamba", rows: [{ name: "Kaya Lojistik", amount: "₺9.200", status: "Onay Bekliyor", tone: "open" }, { name: "Tan Yapı Market", amount: "₺8.450", status: "Ödendi", tone: "paid" }, { name: "Bor Kırtasiye", amount: "₺1.980", status: "Ödendi", tone: "paid" }] },
          { title: "Perşembe", rows: [{ name: "Özkan Mimarlık", amount: "₺15.600", status: "Ödendi", tone: "paid" }, { name: "Demir Hırdavat", amount: "₺5.240", status: "Onay Bekliyor", tone: "open" }, { name: "Ak Turizm", amount: "₺3.700", status: "Ödendi", tone: "paid" }] },
          { title: "Cuma", rows: [{ name: "Güneş Enerji", amount: "₺22.300", status: "Ödendi", tone: "paid" }, { name: "Polat Pastanesi", amount: "₺2.860", status: "Ödendi", tone: "paid" }, { name: "Ersoy Nakliyat", amount: "₺11.050", status: "Gecikti, Hatırlatma Hazır", tone: "late" }] },
          { title: "Cumartesi", rows: [{ name: "Kara Fırını", amount: "₺1.450", status: "Ödendi", tone: "paid" }, { name: "Şen Çiçekçilik", amount: "₺980", status: "Onay Bekliyor", tone: "open" }] },
          { title: "Pazar", rows: [{ name: "Bulut Kafe", amount: "₺2.100", status: "Ödendi", tone: "paid" }, { name: "Uçar Spor Salonu", amount: "₺3.400", status: "Ödendi", tone: "paid" }] },
        ],
      },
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
      send: {
        teacher: "Elif Öğretmen, 4-B Sınıfı",
        heading: "Gönderilecek haber",
        send: "Velilere Gönder",
        status: "24 veliye ulaştı",
        day: "14 Ocak Çarşamba",
        app: "Velim",
        hint: "Bir haber seç, gönder; üç telefonda birden gör.",
        rowLabel: "Üç velinin kilit ekranı",
        parents: ["Mert'in Babası", "Aslı'nın Annesi", "Zeynep'in Annesi"],
        messages: [
          { chip: "Servis", icon: "bus", title: "Servis 10 Dakika Gecikecek", body: "Köprü çalışması var; duraklara 07.55'te uğrayacağız.", time: "07.44" },
          { chip: "Ödev", icon: "pen", title: "Matematik Ödevi Yarın", body: "Kitapta 42. sayfa, kesirler. Cetvel getirmeyi unutmasın.", time: "07.44" },
          { chip: "Toplantı", icon: "calendar", title: "Veli Toplantısı Cuma", body: "Cuma 17.30'da 4-B sınıfında buluşuyoruz.", time: "07.44" },
        ],
      },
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
    scene: {
      place: "Örnek Ofis Binası",
      states: { empty: "Bina Boş, Hatlar Kapalı", busy: "Mesai Sürüyor", leaking: "Bina Boş, Tüketim Sürüyor" },
      slider: "Günün Saati",
      play: "Günü Oynat",
      stop: "Durdur",
      now: "Şu An Çekilen",
      waste: "Mesai Dışı Kayıp",
      wasteNote: "Ayda, örnek tarifeyle",
      again: "Yeniden Aç",
      tariff: 5,
      leaks: [
        { id: "roof", name: "Çatı Kliması", action: "Klimayı Kapat", kw: 11 },
        { id: "floor", name: "2. Kat Işıkları", action: "Işıkları Kapat", kw: 4 },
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
    scene: {
      sample: true,
      label: "Örnek harita: depodan çıkan aracın üç durağa uğradığı rota.",
      sliderLabel: "Günün Saati",
      hint: "Saati Sürükle, Araç İlerlesin",
      start: "08.10",
      end: "12.00",
      initial: "10.45",
      delivered: { label: "Teslim Edilen", total: 640 },
      onTime: { label: "Zamanında Teslim", value: "%97" },
      stops: [
        { name: "Depo", count: 0, arrive: "08.10", leave: "08.10", events: [{ time: "08.10", text: "640 Paket Yüklendi", tone: "done" }] },
        { name: "Durak 6", count: 214, arrive: "09.05", leave: "09.20", events: [{ time: "09.05", text: "Araç Kapıda" }, { time: "09.20", text: "İmza Alındı", tone: "done" }] },
        { name: "Durak 14", count: 398, arrive: "10.55", leave: "11.30", events: [{ time: "10.40", text: "Gecikme Bildirildi", tone: "late" }, { time: "11.30", text: "Teslim Alındı", tone: "done" }] },
        { name: "Durak 21", count: 574, arrive: "11.55", leave: "12.00", events: [{ time: "11.55", text: "Araç Kapıda" }, { time: "12.00", text: "İmza Alındı", tone: "done" }] },
      ],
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
    scene: {
      hint: "Sokaktaki bir soruna bas, sonucunu burada izle.",
      done: "Üç sorun da giderildi, sokak akşama hazır.",
      again: "Baştan Başlat",
      steps: ["Bildirildi", "Ekip Yolda", "Giderildi"],
      issues: [
        { id: "bin", name: "Taşan Konteyner", place: "Çınar Sokak 8", ticket: "4821" },
        { id: "hole", name: "Yoldaki Çukur", place: "Çınar Sokak 12", ticket: "4822" },
        { id: "lamp", name: "Yanmayan Lamba", place: "Çınar Sokak 16", ticket: "4823" },
      ],
    },
  },
  minimal: {
    brand: "Notalık",
    copy: {
      eyebrow: "Nota Defteri Uygulaması",
      title: [{ text: "Çaldığın Ezgi" }, { text: "Notaya Dökülsün", ink: true }],
      description: "Piyanonun ya da telefonunun başında çal, Notalık yazıya döksün. Notayı düzelt, çıktısını al, grubunla paylaş.",
      primary: cta("Defterini Aç"),
      secondary: how(),
    },
    scene: {
      sheet: "Deneme Sayfası",
      hint: "Bir tuşa bas, sonra klavyende A ile K arasını çal.",
      play: "Örnek Ezgiyi Çal",
      stop: "Durdur",
      clear: "Sayfayı Temizle",
      sound: "Ses",
      notes: ["Do", "Re", "Mi", "Fa", "Sol", "La", "Si"],
      tune: { title: "Neşeye Övgü", steps: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1] },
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
      house: {
        label: "Taş zemin katlı, cumbalı bir evin cephesi: bir yanı ölçülü rölöve çizimi, öbür yanı onarılmış hali",
        slider: "Rölöve ile onarılmış hal arasındaki çizgi",
        survey: "Rölöve",
        restored: "Onarım Sonrası",
        hint: "Çizgiyi sürükle ya da ok tuşlarıyla kaydır",
        marks: ["Duvar Çatlağı", "Çatı Sızıntısı"],
      },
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
    scene: {
      sample: true,
      fault: { code: "SRV-2418", title: "Kombi Ateşlemiyor", address: "Çınar Apartmanı, Daire 4", channel: "Telefonla Açıldı", alt: "Duvardaki kombi E1 hatası veriyor, altındaki bağlantıdan su damlıyor, radyatör soğuk." },
      route: {
        stops: [
          { time: "09.30", label: "Çınar Apt." },
          { time: "11.00", label: "Lale Sitesi" },
          { time: "14.00", label: "Yeni Plaza" },
        ],
        driver: "Murat Çelik Yolda",
        eta: "12 Dakika Kaldı",
        part: "Ateşleme Elektrodu",
        alt: "Servis aracı depodan ilk adrese gidiyor; sonraki iki durak haritada işaretli.",
      },
      form: {
        title: "Servis Formu",
        lines: [
          { label: "Yapılan İş", value: "Elektrot değişti" },
          { label: "Kullanılan Parça", value: "Ateşleme elektrodu" },
          { label: "Süre", value: "35 dakika" },
        ],
        customer: "Ayşe Demir",
        hint: "Buraya imzala",
        padLabel: "İmza alanı: farenle ya da parmağınla imzala",
        sampleLabel: "Örnek İmza At",
        clearLabel: "Temizle",
        signedLabel: "İmzalandı",
        sentNote: "Form müşteriye e-postayla gitti.",
      },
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
    scene: {
      label: "Akşamın sekiz tabağı",
      hint: "Bir tabak seç, akşam o servise gelsin",
      courseWord: "Tabak",
      start: 3,
      courses: [
        { time: "19.30", name: "Zeytinyağlı Enginar", note: "Sakız baklası ve dereotuyla, soğuk." },
        { time: "19.50", name: "Deniz Börülcesi", note: "Sarımsak, limon ve erken hasat zeytinyağı." },
        { time: "20.10", name: "Radika Salatası", note: "Sabah toplanan ot, nar ekşisi, lor." },
        { time: "20.35", name: "Kabak Çiçeği Dolması", note: "Pirinçli ve nane kokulu, ılık." },
        { time: "21.00", name: "Közde Ahtapot", note: "Patates, kapari ve isli biber." },
        { time: "21.30", name: "Tekir Tava", note: "Günün avı, roka ve limonla." },
        { time: "22.00", name: "Otlu Kuzu", note: "Ağır ateşte, şevketi bostanla." },
        { time: "22.30", name: "Sakızlı Muhallebi", note: "Vişne reçeli ve antep fıstığı." },
      ],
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
    },
    scene: {
      sample: true,
      label: "Sekiz parselli örnek tarla; parsel seçince toprak nemi görünür",
      hint: "Tarladan bir parsel seç, saati onayla.",
      forecast: "Yarın 31°, yağış beklenmiyor",
      low: 30,
      target: 58,
      times: ["05.30", "07.00", "19.30"],
      approve: "Saati Onayla",
      timeLabel: "Sulama Saati",
      steps: ["Saat Onaylandı", "Vana Açıldı", "Sulama Bitti"],
      weekTitle: "Bu Hafta Verilen Su",
      weekly: [190, 205, 220, 240, 232, 178, 155],
      days: DAYS,
      plots: [
        { name: "Zeytin", moisture: 52, liters: 36, crop: "olive" },
        { name: "Nar", moisture: 24, liters: 42, crop: "fruit" },
        { name: "Bağ", moisture: 44, liters: 30, crop: "vine" },
        { name: "Domates", moisture: 66, liters: 28, crop: "vegetable" },
        { name: "Fidanlık", moisture: 41, liters: 18, crop: "fruit" },
        { name: "Mısır", moisture: 49, liters: 40, crop: "vegetable" },
        { name: "Biber", moisture: 27, liters: 34, crop: "vegetable" },
        { name: "Yeni Bağ", moisture: 55, liters: 26, crop: "vine" },
      ],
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
      town: {
        label: "Yarım adres",
        placeholder: "Ör. çınarlı sok",
        start: "Sokak adının bir parçasını yaz, örneğin lale ya da istasyon.",
        empty: "Eşleşme yok. Sokak adının bir parçasını yaz, örneğin lale ya da istasyon.",
        match: "Eşleşme",
        map: "Örnek mahalle haritası, eşleşen sokaklar işaretli",
        presets: [
          { label: "Çınar", value: "çınar" },
          { label: "İstasyon", value: "istasyon cad" },
          { label: "Lale", value: "lale" },
        ],
        streets: [
          { name: "Çınarlı Sokak", district: "Karşıyaka", code: "35590", from: [130, 150], to: [330, 120] },
          { name: "Çınarlı Caddesi", district: "Konak", code: "35170", from: [370, 40], to: [396, 220] },
          { name: "Çınar Sokak", district: "Bornova", code: "35040", from: [424, 136], to: [528, 110] },
          { name: "İstasyon Caddesi", district: "Gaziemir", code: "35410", from: [40, 310], to: [430, 302] },
          { name: "İstasyon Sokak", district: "Çiğli", code: "35620", from: [470, 180], to: [500, 372] },
          { name: "Lale Sokak", district: "Konak", code: "35290", from: [118, 188], to: [134, 392] },
          { name: "Laleli Sokak", district: "Bayraklı", code: "35530", from: [180, 366], to: [388, 380] },
          { name: "Lale Yolu", district: "Karşıyaka", code: "35630", from: [204, 180], to: [230, 270] },
          { name: "Zeytin Sokak", district: "Bornova", code: "35050", from: [436, 212], to: [540, 206] },
        ],
      },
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
        { name: "İzin Takibi", does: "Talep, onay ve kalan gün tek ekranda görünür", plan: "Başlangıç", demo: "leave" },
        { name: "Özlük Dosyası", does: "Sözleşme ve belgeler çalışanın kaydında durur", plan: "Başlangıç", demo: "file" },
        { name: "Bordro Hazırlığı", does: "İzin ve mesai aylık bordroya işlenir", plan: "Başlangıç", demo: "payroll" },
        { name: "Vardiya Planı", does: "Haftalık vardiya çakışmadan kurulur", plan: "Ekip", demo: "shift" },
        { name: "Zimmet Kaydı", does: "Kimde hangi cihaz olduğu yazılı kalır", plan: "Ekip", demo: "asset" },
      ],
      record: {
        sample: true,
        hint: "Bir modül seç, örneği kendin dene.",
        person: "Ece Karataş",
        team: "Tasarım Ekibi",
        leave: {
          dates: "14 ile 16 Ocak Arası",
          days: 3,
          balance: 14,
          from: 2,
          approve: "İzni Onayla",
          undo: "Onayı Geri Al",
          pending: "Onay Bekliyor",
          approved: "Onaylandı",
          balanceLabel: "Kalan İzin Günü",
          note: "Bordroda yol ve yemek günü 3 azaldı, vardiyada İzinli yazıyor.",
        },
        week: ["Pzt 12", "Sal 13", "Çar 14", "Per 15", "Cum 16", "Cmt 17", "Paz 18"],
        files: {
          alt: "Seçili belgenin önizlemesi",
          items: [
            { name: "İş Sözleşmesi", meta: "İmzalı · 2024", lines: ["Belirsiz süreli sözleşme", "Başlangıç: 4 Mart 2024", "Görev: Ürün Tasarımcısı"] },
            { name: "Sağlık Raporu", meta: "Yenilenecek", lines: ["Son geçerlilik: 30 Haziran", "Hatırlatma 30 gün önce gider", "Belge çalışanın kaydında durur"] },
            { name: "Kimlik Fotokopisi", meta: "Onaylı", lines: ["Kayıtlı: 4 Mart 2024", "Yalnız İnsan Kaynakları görür", "Her açılış kayda yazılır"] },
          ],
        },
        pay: {
          month: "Ocak Bordrosu",
          gross: 52000,
          overtime: 1850,
          dayAllowance: 220,
          workDays: 22,
          labels: { gross: "Brüt Ücret", overtime: "Fazla Mesai", allowance: "Yol ve Yemek", leave: "Yıllık İzin", net: "Ödenecek Toplam", waiting: "Onaylanana kadar bordro değişmez.", done: "Gün İşlendi" },
        },
        shifts: {
          morning: "Sabah",
          evening: "Akşam",
          off: "Boş",
          leave: "İzinli",
          covered: "Her sabah en az bir kişi var",
          gap: "Sabah vardiyası boş",
          people: [
            { name: "Ece Karataş", days: ["m", "m", "m", "e", "m"] },
            { name: "Onur Tekin", days: ["e", "e", "o", "m", "e"] },
            { name: "Nil Aydın", days: ["o", "m", "e", "m", "o"] },
          ],
        },
        assets: {
          give: "Zimmetle",
          take: "İade Al",
          store: "Depoda",
          items: [
            { name: "Dizüstü", serial: "DZ-0418", kind: "laptop" },
            { name: "Telefon", serial: "TL-0231", kind: "phone" },
            { name: "Monitör", serial: "MN-0092", kind: "screen" },
          ],
        },
      },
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
      emptyMessage: "Bu örnekte Kapadokya, Likya Yolu ve Kaçkar hazır. Birinin adını yaz.",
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
      trips: [
        {
          place: "Kapadokya",
          land: "cones",
          days: [
            { title: "Göreme ve Vadiler", ride: "Havalimanından servis, 40 dk", stay: "Göreme'de taş otel", meal: "Testi kebabı, Avanos", stops: [{ time: "09.00", name: "Göreme Açık Hava Müzesi", at: [110, 190] }, { time: "14.00", name: "Güllüdere Vadisi", at: [180, 130] }] },
            { title: "Yeraltı ve Ihlara", ride: "Kiralık araç, 1 sa 20 dk", stay: "Güzelyurt'ta konak", meal: "Irmak kenarında gözleme", stops: [{ time: "08.30", name: "Derinkuyu Yeraltı Şehri", at: [258, 246] }, { time: "13.00", name: "Ihlara Vadisi", at: [368, 236] }] },
            { title: "Balon ve Dönüş", ride: "Havalimanına servis, 45 dk", stay: "Dönüş günü", meal: "Ürgüp'te kahvaltı", stops: [{ time: "05.40", name: "Balon Kalkışı", at: [420, 156] }, { time: "11.00", name: "Ürgüp Çarşısı", at: [496, 196] }] },
          ],
        },
        {
          place: "Likya Yolu",
          land: "coast",
          days: [
            { title: "Fethiye Koyları", ride: "Dolmuşla Ovacık'a, 30 dk", stay: "Faralya'da bungalov", meal: "Köy sofrası", stops: [{ time: "08.00", name: "Ovacık Başlangıcı", at: [92, 204] }, { time: "15.00", name: "Kabak Koyu", at: [168, 236] }] },
            { title: "Yamaç Patikası", ride: "Tamamı yürüyüş, 14 km", stay: "Alınca'da pansiyon", meal: "Keçi peynirli pide", stops: [{ time: "07.30", name: "Alınca", at: [252, 184] }, { time: "14.00", name: "Gey Köyü", at: [330, 154] }] },
            { title: "Antik Kent ve Deniz", ride: "Dönüş teknesi, 1 sa", stay: "Patara'da pansiyon", meal: "Izgara balık", stops: [{ time: "08.00", name: "Sidyma", at: [412, 188] }, { time: "16.00", name: "Patara Kumsalı", at: [496, 214] }] },
          ],
        },
        {
          place: "Kaçkar Yaylaları",
          land: "peaks",
          days: [
            { title: "Ayder", ride: "Rize'den minibüs, 2 sa", stay: "Ayder'de ahşap ev", meal: "Muhlama", stops: [{ time: "10.00", name: "Ayder Yaylası", at: [96, 248] }, { time: "15.00", name: "Gelin Tülü Şelalesi", at: [170, 206] }] },
            { title: "Yüksek Yayla", ride: "Arazi aracı, 50 dk", stay: "Pokut'ta yayla evi", meal: "Karalahana çorbası", stops: [{ time: "09.00", name: "Pokut", at: [268, 232] }, { time: "16.00", name: "Sal Yaylası", at: [350, 196] }] },
            { title: "Göller", ride: "Yürüyüş, 9 km", stay: "Dönüş günü", meal: "Sütlaç, Çamlıhemşin", stops: [{ time: "07.00", name: "Kavrun", at: [430, 236] }, { time: "12.00", name: "Büyük Deniz Gölü", at: [500, 178] }] },
          ],
        },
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
      claim: {
        label: "Dosya akışı",
        roomLabel: "Lavabo altındaki boru patlamış, zemini su basmış mutfak",
        tags: ["Poliçe Kapsamında", "Eksper İncelemede", "Yarın 10.00'da Geliyorum", "Dosya Kapandı"],
        approve: "Ödemeyi Onayla",
        waiting: "Asistan burada durur, karar senin.",
        approved: "Onayladın. Ödeme sigortalıya gönderildi.",
        replay: "Onayı Geri Al",
        payout: "Önerilen Ödeme",
        amount: "₺18.750",
      },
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
