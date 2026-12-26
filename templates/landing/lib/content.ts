import { CalendarCheck, Inbox, type LucideIcon } from "lucide-react";
import type { Look } from "@/components/demos/Portrait";
import { SITE_DESCRIPTION, SITE_NAME } from "./site";

/**
 * Sayfanın BÜTÜN metni ve hero seçimi burada. Yeni bir proje bu dosyayı ve
 * `app/globals.css`teki palet bloğunu değiştirerek kendi sayfasını çıkarır;
 * bileşenlere dokunmak gerekmez.
 *
 * Bu dosya "use client" DEĞİL: hem sunucu bölümleri hem istemci yaprakları
 * okur. İkon alanları bileşen referansı taşır; istemci bileşenine prop
 * olarak GEÇİRİLMEZ (fonksiyon sınırı aşamaz), sunucuda çizilir.
 *
 * YAZIM: başlık, buton, etiket ve künye Title Case; açıklama ve SSS yanıtı
 * cümle. Arayüz metninde uzun tire yok (`tests/content.test.ts` denetler).
 *
 * SAYILAR ÖRNEKTİR. Hero, pano, özellik demoları ve fiyatlardaki rakamlar
 * demo içindir; hepsi `sample: true` ya da `SAMPLE_NOTE` ile işaretli ve pano
 * ekranda "Örnek Veri" künyesi taşır. Gerçek veri yoksa yayına çıkmadan
 * kaldır. Uydurma kesinlik, sayfanın en hızlı kaybettiği güven.
 */

/** Ekranda örnek verinin yanında görünen künye. */
export const SAMPLE_NOTE = "Örnek Veri";

/** Kayıt ya da ürün adresi. Şablonda fiyat bölümüne iner; gerçek adresle değiştir. */
const SIGNUP_HREF = "#fiyatlar";

export type Link = { label: string; href: string };

export const nav = {
  links: [
    { label: "Özellikler", href: "#ozellikler" },
    { label: "Nasıl Çalışır", href: "#nasil" },
    { label: "Fiyatlar", href: "#fiyatlar" },
    { label: "SSS", href: "#sss" },
  ],
  // Kayıt niyetinin TEK etiketi: başlıkta, hero'da ve kapanışta aynı.
  cta: { label: "Ücretsiz Başla", href: SIGNUP_HREF },
} as const satisfies { links: readonly Link[]; cta: Link };

/* ── Hero ──────────────────────────────────────────────────────────────── */

/**
 * On dokuz hero düzeni (`components/heroes/`). Seçim tek satır: `hero.variant`.
 * Hangisinin ne zaman kullanılacağı `components/heroes/index.tsx` başında.
 */
export const HERO_VARIANTS = [
  "showcase",
  "editorial-split",
  "statement",
  "product-frame",
  "live-data",
  "bento",
  "minimal",
  "scroll-stage",
  "atmosphere",
  "floating",
  "horizon",
  "corner",
  "calm",
  "gallery",
  "framed",
  "prompt",
  "vista",
  "flow",
  "devices",
] as const;
export type HeroVariant = (typeof HERO_VARIANTS)[number];

export function isHeroVariant(value: unknown): value is HeroVariant {
  return typeof value === "string" && (HERO_VARIANTS as readonly string[]).includes(value);
}

export type HeroLine = { text: string; /** Degrade mürekkep: yalnızca kısa bir satırda. */ ink?: boolean };

export type HeroStat = { value: string; label: string };

export type HeroCell =
  | { kind: "stat"; value: string; label: string; /** Sayının gidişatı (ÖRNEK). */ trend: readonly number[] }
  | { kind: "feature"; title: string; body: string; icon: LucideIcon; rows: readonly { label: string; meta: string }[] };

export type HeroImage = {
  /** `public/` altındaki yol. Dosya yoksa düzen düz bir yüzeye düşer. */
  src: string;
  alt: string;
  width: number;
  height: number;
};

/**
 * showcase düzeninin canlı panosu (ÖRNEK veri). Huni aşamaları büyükten
 * küçüğe; `weekly` son yedi günün kapanan talepleri, toplamı `closed.value`.
 */
export type HeroBoardLead = { title: string; value: string; caption: string } & (
  | { kind: "calendar"; /** `from`: 0 is the first of `closed.days`. */ rows: readonly { label: string; stays: readonly { name: string; from: number; nights: number }[] }[] }
  | { kind: "plots"; /** Levels below `low` are marked with `lowLabel`. */ low: number; lowLabel: string; plots: readonly { label: string; level: number }[] }
);

export type HeroBoard = {
  sample: true;
  title: string;
  /** Ekran okuyucu özeti: pano görsel, içeriği tek cümlede. */
  label: string;
  range: string;
  funnel: { title: string; rateLabel: string; stages: readonly { label: string; value: number }[] };
  closed: { title: string; value: string; delta: string; weekly: readonly number[]; days: readonly string[] };
  thread: { title: string; pending: string; steps: readonly { label: string; time: string }[] };
  /** Takes the place of the funnel when the product is better shown by a calendar or a level map. */
  lead?: HeroBoardLead;
};

export type IntakeItem = { source: "mail" | "form" | "chat"; from: string; subject: string; owner: string; when: string };

export type Intake = {
  sample: true;
  title: string;
  gather: string;
  scatter: string;
  hint: string;
  items: readonly IntakeItem[];
};

/**
 * framed, optional `record`: one employee's sample record shared by the module pictures, so approving
 * the leave also changes the payslip and the shift week. A row opens a picture through its `demo`.
 */
export type FramedDemo = "leave" | "file" | "payroll" | "shift" | "asset";

export type FramedRecord = {
  sample: true;
  hint: string;
  person: string;
  team: string;
  leave: { dates: string; days: number; balance: number; from: number; approve: string; undo: string; pending: string; approved: string; balanceLabel: string; note: string };
  week: readonly string[];
  files: { alt: string; items: readonly { name: string; meta: string; lines: readonly string[] }[] };
  pay: { month: string; gross: number; overtime: number; dayAllowance: number; workDays: number; labels: { gross: string; overtime: string; allowance: string; leave: string; net: string; waiting: string; done: string } };
  shifts: { morning: string; evening: string; off: string; leave: string; covered: string; gap: string; people: readonly { name: string; days: readonly ("m" | "e" | "o")[] }[] };
  assets: { give: string; take: string; store: string; items: readonly { name: string; serial: string; kind: "laptop" | "phone" | "screen" }[] };
};

/** scroll-stage, optional `scene`: the three steps drawn (fault, route, signed form) instead of row lists. */
export type FieldScene = {
  sample: true;
  fault: { code: string; title: string; address: string; channel: string; alt: string };
  route: { stops: readonly { time: string; label: string }[]; driver: string; eta: string; part: string; alt: string };
  form: {
    title: string;
    lines: readonly { label: string; value: string }[];
    customer: string;
    hint: string;
    padLabel: string;
    sampleLabel: string;
    clearLabel: string;
    signedLabel: string;
    sentNote: string;
  };
};

export type StageScene = { title: string; rows: readonly { label: string; detail: string }[] };

export const hero = {
  /* VARSAYILAN `showcase`: ürünün kendisi ilk ekranda canlı duruyor
     (ekran görüntüsü değil gerçek bileşen). Ürün henüz yoksa ya da
     gösterilecek arayüz yoksa `statement` ya da `editorial-split`. */
  variant: "showcase" as HeroVariant,
  /** Parçacık arka planı (R3F). Kapalıysa yalnızca CSS ışıması kalır. */
  scene: true,
  /** Üst künye: en fazla bir tane, kısa. Boş dizgi verilirse basılmaz. */
  eyebrow: "Ekipler için İş Akışı",
  title: [{ text: "Dağınık İşleri" }, { text: "Tek Akışta Topla", ink: true }],
  description: SITE_DESCRIPTION,
  primary: { label: nav.cta.label, href: nav.cta.href },
  secondary: { label: "Nasıl Çalışır", href: "#nasil" },
  /** statement: başlığın altındaki tek satırlık künye. */
  meta: "Kurulum Beş Dakika · Kredi Kartı İstenmez",
  /** editorial-split ve product-frame: gerçek ürün ekranı. */
  image: {
    src: "/urun-ekrani.png",
    alt: `${SITE_NAME} ürün ekranı`,
    width: 1600,
    height: 1000,
  },
  /** live-data: sayılar ve hangi tarihe ait oldukları (ÖRNEK veri). */
  stats: {
    asOf: "2026-10-04",
    items: [
      { value: "2.418", label: "Aktif Ekip" },
      { value: "%38", label: "Daha Kısa Teslim Süresi" },
      { value: "4,7", label: "Ortalama Kullanıcı Puanı" },
    ],
  },
  /** bento: 3 ile 5 arası hücre; ilki büyük hücre olur. */
  bento: [
    {
      kind: "feature",
      title: "Tek Gelen Kutusu",
      body: "E-posta, form ve sohbetten gelen talepler aynı listeye düşer.",
      icon: Inbox,
      rows: [
        { label: "Ekim Faturasının Kopyası", meta: "E-posta" },
        { label: "Teslim Adresi Değişikliği", meta: "Sohbet" },
        { label: "Yeni Kullanıcı Daveti", meta: "Web Formu" },
        { label: "Sipariş #8812 iptali", meta: "API" },
      ],
    },
    { kind: "stat", value: "%38", label: "Teslimde Kazanılan Süre", trend: [4, 9, 12, 19, 24, 31, 38] },
    { kind: "stat", value: "2.418", label: "Aktif Ekip", trend: [1610, 1745, 1880, 2010, 2150, 2290, 2418] },
    {
      kind: "feature",
      title: "Haftalık Özet",
      body: "Biten, takılan ve yeni gelen işler pazartesi sabahı tek sayfada.",
      icon: CalendarCheck,
      rows: [
        { label: "Biten", meta: "42" },
        { label: "Takılan", meta: "3" },
        { label: "Yeni Gelen", meta: "57" },
      ],
    },
  ],
  /** showcase: requests that lie loose around the headline and gather into one ordered list (samples). */
  intake: {
    sample: true,
    title: "Tek Liste",
    gather: "Topla",
    scatter: "Dağıt",
    hint: "Dağınık talepler bir sıraya girer",
    items: [
      { source: "mail", from: "E-posta", subject: "Ekim Faturasının Kopyası", owner: "Nil Aydın", when: "Bugün" },
      { source: "chat", from: "Sohbet", subject: "Teslim Adresi Değişikliği", owner: "Onur Tekin", when: "Bugün" },
      { source: "form", from: "Web Formu", subject: "Yeni Kullanıcı Daveti", owner: "Ece Karataş", when: "Yarın" },
      { source: "mail", from: "E-posta", subject: "Sipariş #8812 İptali", owner: "Kerem Şahin", when: "Yarın" },
      { source: "form", from: "Web Formu", subject: "Toplu Lisans Teklifi", owner: "Nil Aydın", when: "Cuma" },
      { source: "chat", from: "Sohbet", subject: "Fatura Adresi Yanlış", owner: "Onur Tekin", when: "Cuma" },
    ],
  },
  /** showcase: başlığın altındaki sekmeler; her biri panonun bir görünümü. */
  views: { label: "Ürün Görünümü", funnel: "Huni", thread: "Akış", week: "Hafta" },
  /** live-data: büyük rakamın künyesi (rakam ve haftalık seyir `board.closed`ten). */
  trend: { title: "Günlere Göre Kapanan Talep", note: "Geçen Haftaya Göre" },
  /** minimal: başlığın yanındaki son yazılar (ÖRNEK kayıtlar, en yeni üstte). */
  entries: {
    sample: true,
    title: "Son Değişiklikler",
    items: [
      { date: "2026-09-28", kind: "Yeni", title: "Talep İçindeki Kararlar Aramada Çıkıyor", href: "#ozellikler" },
      { date: "2026-09-14", kind: "İyileştirme", title: "Atama Kuralları Sürüklenerek Sıralanıyor", href: "#ozellikler" },
      { date: "2026-08-31", kind: "Belge", title: "E-posta Adresini Bağlama Rehberi", href: "#nasil" },
      { date: "2026-08-17", kind: "Yeni", title: "Hafta Özeti Pazartesi Sabahı Geliyor", href: "#ozellikler" },
      { date: "2026-08-03", kind: "İyileştirme", title: "Ek Dosyalar Talebin İçinde Açılıyor", href: "#ozellikler" },
    ],
  },
  /** showcase: başlığın altındaki canlı pano. */
  board: {
    sample: true,
    title: "Destek Paneli",
    label: "Örnek pano: talep hunisi, bu hafta kapanan talepler ve bir talebin adımları.",
    range: "Son 7 Gün",
    funnel: {
      title: "Talep Hunisi",
      /** Başlıktaki oran: son aşama / ilk aşama, bileşende hesaplanır. */
      rateLabel: "Kapanma Oranı",
      stages: [
        { label: "Gelen", value: 1180 },
        { label: "Atanan", value: 964 },
        { label: "Yanıtlanan", value: 812 },
        { label: "Kapanan", value: 640 },
      ],
    },
    closed: {
      title: "Bu Hafta Kapanan",
      value: "640",
      delta: "+%12,4",
      weekly: [72, 96, 118, 104, 131, 61, 58],
      days: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
    },
    thread: {
      title: "Talep #1042",
      pending: "Bekliyor",
      steps: [
        { label: "Talep Alındı", time: "09.12" },
        { label: "Muhasebeye Atandı", time: "09.12" },
        { label: "Yanıt Gönderildi", time: "09.47" },
      ],
    },
  },
  /** scroll-stage: sahnenin üç hali; sırası `stage` cümleleriyle aynı (ÖRNEK). */
  stageScenes: [
    {
      title: "Gelen Kutusu",
      rows: [
        { label: "Ekim Faturasının Kopyası", detail: "E-posta" },
        { label: "Teslim Adresi Değişikliği", detail: "Sohbet" },
        { label: "Yeni Kullanıcı Daveti", detail: "Web Formu" },
      ],
    },
    {
      title: "Sahip ve Tarih",
      rows: [
        { label: "Ekim Faturasının Kopyası", detail: "Nil Aydın · Bugün" },
        { label: "Teslim Adresi Değişikliği", detail: "Onur Tekin · Yarın" },
        { label: "Yeni Kullanıcı Daveti", detail: "Ece Karataş · Cuma" },
      ],
    },
    {
      title: "Haftalık Özet",
      rows: [
        { label: "Biten", detail: "42 iş" },
        { label: "Takılan", detail: "3 iş" },
        { label: "Sonraki Haftaya Kalan", detail: "12 iş" },
      ],
    },
  ],
  /** scroll-stage: kaydırdıkça sırayla gelen üç cümle. */
  stage: [
    "Talepler tek bir gelen kutusunda toplanır.",
    "Her işin bir sahibi ve bir tarihi olur.",
    "Haftanın sonunda neyin bittiği kendiliğinden görünür.",
  ],
} satisfies {
  variant: HeroVariant;
  scene: boolean;
  eyebrow: string;
  title: readonly HeroLine[];
  description: string;
  primary: Link;
  secondary: Link | null;
  meta: string;
  image: HeroImage | null;
  stats: { asOf: string; items: readonly HeroStat[] };
  bento: readonly HeroCell[];
  stage: readonly [string, string, string];
  stageScenes: readonly [StageScene, StageScene, StageScene];
  intake: Intake;
  views: { label: string; funnel: string; thread: string; week: string };
  trend: { title: string; note: string };
  entries: { sample: true; title: string; items: readonly { date: string; kind: string; title: string; href: string }[] };
  board: HeroBoard;
};

/* ── Manzara turu kahramanlarının verisi ─────────────────────────────────── */

/**
 * gallery, framed, prompt, vista, flow ve devices düzenlerinin kendine özgü
 * parçaları. Başlık, açıklama ve eylemler yine `hero`dan gelir; burada yalnız
 * o düzenin sahnesi var. Hepsi düz veri (sunucudan istemci bileşenine geçer):
 * ikon yok, fonksiyon yok. Sayılar ve kayıtlar ÖRNEK (`sample: true`).
 */
export const heroScenes = {
  /** gallery: başlığın altında denenen sorgu şeridi (gerçek API'nin biçimi). */
  gallery: {
    sample: true,
    input: { label: "Ekip Kodunu Yaz", placeholder: "Ör. DESTEK", defaultValue: "DESTEK" },
    presetsLabel: "Hazır Bir Arama Seç",
    presets: [
      {
        value: "gecikmiş iade",
        label: "Gecikmiş İade",
        results: [
          { title: "Talep #1042 · İade Bekliyor", detail: "Muhasebe · 2 gündür açık", value: "%94 Eşleşme" },
          { title: "Talep #1038 · İade Onaylandı", detail: "Destek · dün kapandı", value: "%88 Eşleşme" },
          { title: "Talep #1021 · Kısmi İade", detail: "Destek · geçen hafta", value: "%71 Eşleşme" },
        ],
      },
      {
        value: "fatura itirazı",
        label: "Fatura İtirazı",
        results: [
          { title: "Talep #1051 · Çift Çekim İtirazı", detail: "Muhasebe · 1 gündür açık", value: "%92 Eşleşme" },
          { title: "Talep #1033 · Tutar Düzeltildi", detail: "Muhasebe · dün kapandı", value: "%85 Eşleşme" },
          { title: "Talep #1017 · Vergi Bilgisi Hatası", detail: "Destek · geçen hafta", value: "%68 Eşleşme" },
        ],
      },
      {
        value: "kargo hasarı",
        label: "Kargo Hasarı",
        results: [
          { title: "Talep #1047 · Ezik Koli", detail: "Operasyon · bugün açıldı", value: "%96 Eşleşme" },
          { title: "Talep #1029 · Değişim Gönderildi", detail: "Destek · dün kapandı", value: "%83 Eşleşme" },
          { title: "Talep #1012 · Tutanak Bekliyor", detail: "Operasyon · geçen hafta", value: "%66 Eşleşme" },
        ],
      },
    ],
    request: {
      method: "GET",
      path: "/api/v1/ara",
      params: [
        { key: "q", value: "{preset}" },
        { key: "ekip", value: "{input}" },
        { key: "limit", value: "5" },
      ],
    },
    runLabel: "Sorguyu Çalıştır",
  },
  /** framed: yetenek tablosu ve altındaki çizgili entegrasyon satırı. */
  framed: {
    badge: "Hepsi Tek Yerde",
    caption: "Yetenekler ve bulundukları plan",
    columns: { name: "Yetenek", does: "Ne Yapar", plan: "Plan" },
    rows: [
      { name: "Tek Gelen Kutusu", does: "E-posta, form ve sohbet aynı listeye düşer", plan: "Başlangıç" },
      { name: "Atama Kuralları", does: "Her talep doğru kişiye kendiliğinden atanır", plan: "Başlangıç" },
      { name: "Haftalık Özet", does: "Biten ve takılan işler pazartesi tek sayfada", plan: "Başlangıç" },
      { name: "Kararların Kaydı", does: "Bir kararın nedeni işin yanında yazılı kalır", plan: "Ekip" },
      { name: "Rol Tabanlı Erişim", does: "Kimin neyi göreceği tek yerden ayarlanır", plan: "Ekip" },
    ],
    toolsLabel: "Kullandığın Araçlarla Çalışır",
    tools: ["Defter", "Kargo Takibi", "Not Kutusu", "Sohbet"],
    more: { label: "Bütün Entegrasyonlar", href: "#ozellikler" },
  },
  /** prompt: niyet çubuğu ve altındaki kayan şablon kartları. */
  prompt: {
    badge: "Akıllı İş Planlayıcı",
    placeholder: "Ör. iade akışı kur",
    submitLabel: "Akışı Kur",
    scopes: [
      { value: "e-posta", label: "E-posta" },
      { value: "form", label: "Form" },
      { value: "sohbet", label: "Sohbet" },
    ],
    defaultScopes: ["e-posta"],
    cards: [
      { title: "İade Akışı", tag: "Destek", rating: 4.8, meta: "12 Adım", price: "5 dk", unit: "kurulum", scene: "lagoon" },
      { title: "Fatura Onayı", tag: "Muhasebe", rating: 4.6, meta: "8 Adım", price: "3 dk", unit: "kurulum", scene: "dunes" },
      { title: "Yeni Müşteri", tag: "Satış", rating: 4.9, meta: "10 Adım", price: "4 dk", unit: "kurulum", scene: "valley" },
      { title: "Haftalık Özet", tag: "Yönetim", rating: 4.7, meta: "5 Adım", price: "2 dk", unit: "kurulum", scene: "summit" },
      { title: "Kargo Takibi", tag: "Operasyon", rating: 4.5, meta: "7 Adım", price: "3 dk", unit: "kurulum", scene: "meadow" },
    ],
    cardAction: "Şablonu Aç",
    listLabel: "Hazır akış şablonları",
    /** Shown when the empty field is sent. */
    emptyMessage: "Önce ne kurmak istediğini bir cümleyle yaz.",
  },
  /** vista: zemindeki not, ikincil bağlantı ve sahnenin ışığını değiştiren saat seçici. */
  vista: {
    light: {
      label: "Sahnenin Işığını Seç",
      initial: "dusk",
      options: [
        { value: "dawn", label: "Şafak" },
        { value: "day", label: "Gündüz" },
        { value: "dusk", label: "Akşam" },
        { value: "night", label: "Gece" },
      ],
    },
    note: {
      text: "Sabah bakılan liste akşamki işi gösterir. Saati değiştir, sahne de dönsün.",
      link: { label: "Nasıl Çalışır", href: "#nasil" },
    },
  },
  /** flow: görsel panelde bir talebin izi ve asistanın konuşması. */
  flow: {
    sample: true,
    badge: "Elle Takibin Yetmediği Ekipler için",
    /** Icon of the trace header. */
    icon: "truck",
    trace: {
      title: "Teslimat Gecikti",
      subtitle: "Talep #1042 · 2 dk önce",
      label: "İş Akışı",
      steps: [
        { title: "Gecikme Bildirildi", detail: "Müşteri gecikmeyi bildirdi", time: "09.42", tone: "danger" },
        { title: "Asistan İnceledi", detail: "Sipariş, stok ve kargo bilgisine bakıldı", time: "09.42", tone: "primary" },
        { title: "Kargo Güncellendi", detail: "En yakın depodan yeniden çıkış", time: "09.43", tone: "success" },
        { title: "Müşteriye Haber Verildi", detail: "E-posta ve kısa mesaj", time: "09.44", tone: "warning" },
      ],
      result: { title: "Çözüldü", detail: "Bütün kayıtlar güncellendi", time: "2 dk" },
    },
    chat: {
      title: "Asistan",
      subtitle: "Destek Asistanı",
      messages: [
        { from: "user", text: "Müşterinin siparişi gecikti." },
        { from: "assistant", text: "Gecikme bölge deposundaki yoğunluktan. Siparişi en yakın depoya aktarıyorum." },
        { from: "assistant", text: "Müşteriye haber verildi, yeni teslim tarihi kayda işlendi." },
      ],
      placeholder: "Bir şey sor ya da komut yaz",
    },
  },
  /** devices: koyu sahnede üç telefon; ortadaki ekran gerçek bileşenlerle. */
  devices: {
    sample: true,
    badge: "Yeni",
    badgeText: "Erken Erişim Açıldı",
    greeting: "Günaydın Deniz",
    rowLabel: "Uygulamanın üç ekranı: zamanında biten işler, ana ekran ve kısayollar",
    queueTitle: "Sırada",
    tipTitle: "Bütün İşlerin Tek Ekranda",
    tipText: "Talep, görev ve kargo bir arada; bir şey değişince bildirim gelir.",
    /** Right screen icon arc; names are resolved in the component. */
    arc: ["inbox", "calendar", "truck", "repeat", "bell", "message"],
    score: { value: 72, label: "Zamanında Biten" },
    figures: [
      { label: "Açık Talep", value: "128", delta: "−%12" },
      { label: "Bu Hafta Kapanan", value: "640", delta: "+%9" },
    ],
    queue: [
      { label: "İade Talepleri", value: "24" },
      { label: "Fatura İtirazları", value: "11" },
      { label: "Kargo Sorunları", value: "7" },
    ],
  },
} as const;

/* ── Hero props ────────────────────────────────────────────────────────── */

/**
 * Every hero accepts optional `copy` and `scene` props. Without them it renders
 * `hero` and `heroScenes` above, so editing this file is still all a project needs.
 */
export type HeroCopy = {
  eyebrow: string;
  title: readonly HeroLine[];
  description: string;
  primary: Link;
  secondary: Link | null;
  meta: string;
  image: HeroImage | null;
  stats: { asOf: string; items: readonly HeroStat[] };
  bento: readonly HeroCell[];
  stage: readonly [string, string, string];
  stageScenes: readonly [StageScene, StageScene, StageScene];
  trend: { title: string; note: string };
  entries: { sample: true; title: string; items: readonly { date: string; kind: string; title: string; href: string }[] };
  board: HeroBoard;
};

export type HeroProps<Scene = never> = { copy?: Partial<HeroCopy>; scene?: Scene };

/** Literal types of the sample scenes widened; keys that name a variant keep their union. */
type Widen<T, K = ""> = K extends "tone" | "scene" | "from"
  ? T
  : T extends string
    ? string
    : T extends number
      ? number
      : T extends boolean
        ? boolean
        : T extends readonly (infer Item)[]
          ? readonly Widen<Item>[]
          : T extends object
            ? { readonly [P in keyof T]: Widen<T[P], P> }
            : T;

export type HeroScene<Name extends keyof typeof heroScenes> = Widen<(typeof heroScenes)[Name]>;
export type DinnerScene = {
  label: string;
  hint: string;
  courseWord: string;
  /** Course on the table when the page opens. */
  start: number;
  courses: readonly { time: string; name: string; note: string }[];
};
export type CornerScene = {
  contents: readonly Link[];
  /** The survey-to-repair drawing above the title. */
  house?: { label: string; slider: string; survey: string; restored: string; hint: string; marks: readonly string[] };
};
/** statement: a drawn street; pressing a problem reports it and the crew fixes it (SAMPLE). */
export type StatementScene = {
  hint: string;
  done: string;
  again: string;
  /** Said for every problem, in this order. */
  steps: readonly [string, string, string];
  issues: readonly { id: "lamp" | "hole" | "bin"; name: string; place: string; ticket: string }[];
};
/** minimal: a sheet of music the visitor writes by playing. `tune` is a sample phrase, as steps from middle C. */
export type MinimalScene = {
  sheet: string;
  hint: string;
  play: string;
  stop: string;
  clear: string;
  sound: string;
  notes: readonly [string, string, string, string, string, string, string];
  tune: { title: string; steps: readonly number[] };
};
/** bento: an office building metered hour by hour; two lines stay on after everybody left (SAMPLE). */
export type BentoScene = {
  place: string;
  /** Said for the hour on the slider: nobody in, people in, nobody in but something still runs. */
  states: { empty: string; busy: string; leaking: string };
  slider: string;
  play: string;
  stop: string;
  now: string;
  /** Monthly cost of what runs outside working hours, from `tariff` (₺ per kWh). */
  waste: string;
  wasteNote: string;
  again: string;
  tariff: number;
  leaks: readonly { id: "roof" | "floor"; name: string; action: string; kw: number }[];
};
export type LiveDataScene = {
  closed: HeroBoard["closed"];
  /** One entry per day of `closed.days`: what falls due that day. Without it the hero keeps its bar chart. */
  due?: {
    /** Shown while no day is chosen. */
    weekTitle: string;
    week: readonly DueRow[];
    days: readonly { title: string; rows: readonly DueRow[] }[];
  };
};
export type DueRow = { name: string; amount: string; status: string; tone: "paid" | "late" | "open" };

/*
 * Scenes of the interactive heroes. All optional: without `scene` each one renders its plain layout
 * from `hero`. Plain data, samples only.
 */

/** floating: a delivery route on a drawn map. Times are "HH.MM"; `stops` run depot to last stop. */
export type RouteScene = {
  sample: true;
  /** Screen reader summary of the map. */
  label: string;
  sliderLabel: string;
  hint: string;
  start: string;
  end: string;
  /** Time the slider rests on. */
  initial: string;
  delivered: { label: string; total: number };
  onTime: { label: string; value: string };
  stops: readonly [RouteStop, RouteStop, RouteStop, RouteStop];
};
export type RouteStop = {
  name: string;
  /** Deliveries completed once the van leaves this stop. */
  count: number;
  /** Arrival and departure; the van waits in between. */
  arrive: string;
  leave: string;
  /** Lines that appear on the stop's card, in time order. */
  events: readonly { time: string; text: string; tone?: "late" | "done" }[];
};

/** editorial-split: one clinic day and the people waiting for a gap. */
export type ClinicScene = {
  sample: true;
  day: string;
  doctor: string;
  hint: string;
  /** `filled`: the slot was already taken over from the waiting list. */
  slots: readonly { time: string; name: string; reason: string; filled?: string }[];
  waitingTitle: string;
  waiting: readonly { name: string; note: string }[];
  /** `{name}` and `{time}` are replaced. */
  message: string;
  reply: string;
};

/** product-frame: a week of rooms. Days are the columns, `from` is 0-based. */
export type RoomsScene = {
  sample: true;
  title: string;
  hint: string;
  days: readonly { name: string; date: string }[];
  /** Column of "tonight". */
  today: number;
  rooms: readonly { no: string; type: string }[];
  stays: readonly Stay[];
  requestsTitle: string;
  /** Bookings that have no room yet. */
  requests: readonly Omit<Stay, "room">[];
};
export type Stay = { id: string; guest: string; room: string; from: number; nights: number; source: string };

/** calm: parcels on the shelf at the desk; the first eight fill it, row by row. */
export type ShelfScene = {
  sample: true;
  label: string;
  hint: string;
  /** Parcel chosen at rest (its three stops are shown finished). */
  initial: string;
  steps: readonly [string, string, string];
  parcels: readonly {
    id: string;
    flat: string;
    kind: "Koli" | "Küçük Koli" | "Zarf" | "Rulo";
    times: readonly [string, string, string];
    by: string;
  }[];
};

/** horizon: a farm seen to the horizon; approving a time waters a dry plot and the numbers follow. */
export type IrrigationScene = {
  sample: true;
  /** Screen reader summary of the drawing. */
  label: string;
  hint: string;
  forecast: string;
  /** Moisture below `low` needs water; watering brings a plot to `target`. */
  low: number;
  target: number;
  /** Hours to choose from, "HH.MM"; the first is the suggested one. */
  times: readonly string[];
  approve: string;
  timeLabel: string;
  steps: readonly [string, string, string];
  weekTitle: string;
  weekly: readonly number[];
  days: readonly string[];
  /** Drawn near row first, left to right. `liters` is what one watering adds, in m³. */
  plots: readonly { name: string; moisture: number; liters: number; crop: "olive" | "fruit" | "vine" | "vegetable" }[];
};

/* ── Logo şeridi ───────────────────────────────────────────────────────── */

/** Uydurma müşteri adları: işaretleri `components/sections/Logos.tsx` adından üretir. */
export const logos = {
  title: "Bu Ekipler Her Gün Kullanıyor",
  note: "Firma adları örnektir.",
  names: ["Kuzey Lojistik", "Mavera", "Ilgaz Gıda", "Pervane", "Lodos Yazılım", "Demirhan", "Selvi Sağlık", "Karafil"],
  /** Şeridin altındaki durdurma denetimi (WCAG 2.2.2). */
  pause: "Şeridi Durdur",
  resume: "Şeridi Sürdür",
} as const;

/* ── Özellikler (bento) ────────────────────────────────────────────────── */

/**
 * Her özellik kartının üstünde o özelliği OYNAYAN küçük canlı demo var
 * (guides/04-motion.md § 14): ikon karesi yok, ürün kendini gösteriyor.
 * Demo verisi ÖRNEKTİR; yalnızca ekranda ne olduğunu anlatır.
 */
export type InboxItem = { source: string; title: string; from: string };

export type FeatureDemo =
  | {
      kind: "inbox";
      /** Kaynak başına bekleyen talep (ÖRNEK); yeni talep düştükçe artar. */
      sourcesTitle: string;
      sources: readonly { name: string; count: number }[];
      items: readonly InboxItem[];
      /** Satırın yaşı konuma göre: en üstteki her zaman en yeni. */
      ages: readonly string[];
    }
  | { kind: "rules"; rules: readonly { match: string; owner: string; team: string }[] }
  | {
      kind: "digest";
      summary: readonly { label: string; value: string }[];
      days: readonly { label: string; value: number }[];
    }
  | { kind: "decisions"; task: string; status: string; noteTitle: string; notes: readonly { text: string; author: string; date: string }[] }
  | { kind: "access"; roles: readonly string[]; permissions: readonly { label: string; allowed: readonly boolean[] }[] };

export type Feature = { title: string; body: string; demo: FeatureDemo };

export const features = {
  // The escaped no-break space keeps the idiom "Baştan Sona" on one line.
  title: "Her İş Baştan\u00a0Sona Tek Yerde",
  description: "Talebin geldiği andan işin bittiği güne kadar her adımı görürsün.",
  items: [
    {
      title: "Tek Gelen Kutusu",
      body: "E-posta, form ve sohbetten gelen talepler aynı listeye düşer; hiçbiri bir sekmede unutulmaz.",
      demo: {
        kind: "inbox",
        sourcesTitle: "Kaynaklar",
        sources: [
          { name: "E-posta", count: 128 },
          { name: "Web Formu", count: 64 },
          { name: "Sohbet", count: 41 },
          { name: "API", count: 19 },
        ],
        ages: ["Şimdi", "4 Dk", "11 Dk"],
        items: [
          { source: "E-posta", title: "Ekim Faturasının Kopyası", from: "Kuzey Lojistik" },
          { source: "Sohbet", title: "Teslim Adresi Değişikliği", from: "Ilgaz Gıda" },
          { source: "Web Formu", title: "Yeni Kullanıcı Daveti", from: "Pervane" },
          { source: "API", title: "Sipariş #8812 İptal Edildi", from: "Mavera" },
          { source: "E-posta", title: "Sözleşme Yenileme Sorusu", from: "Selvi Sağlık" },
          { source: "Sohbet", title: "Rapor İndirilemiyor", from: "Lodos Yazılım" },
        ],
      },
    },
    {
      title: "Atama Kuralları",
      body: "Her talep yazdığın kurala göre doğru kişiye atanır.",
      demo: {
        kind: "rules",
        rules: [
          { match: "Fatura", owner: "Nil Aydın", team: "Muhasebe" },
          { match: "İade", owner: "Onur Tekin", team: "Destek" },
          { match: "Hata", owner: "Ece Karataş", team: "Ürün" },
        ],
      },
    },
    {
      title: "Haftalık Özet",
      body: "Pazartesi sabahı biten, takılan ve yeni gelen işler tek sayfada.",
      demo: {
        kind: "digest",
        summary: [
          { label: "Biten", value: "42" },
          { label: "Takılan", value: "3" },
          { label: "Yeni", value: "57" },
        ],
        days: [
          { label: "Pzt", value: 9 },
          { label: "Sal", value: 12 },
          { label: "Çar", value: 7 },
          { label: "Per", value: 10 },
          { label: "Cum", value: 4 },
        ],
      },
    },
    {
      title: "Kararların Kaydı",
      body: "Bir kararın neden alındığı, işin hemen yanında yazılı kalır.",
      demo: {
        kind: "decisions",
        task: "Depo Taşıma Teslimi",
        status: "Ertelendi",
        noteTitle: "Karar Notu",
        notes: [
          { text: "Teslim 14 Kasım'a alındı, tedarikçi onayı bekleniyor.", author: "Ece Karataş", date: "12 Kasım" },
          { text: "Ek maliyet bu çeyrekte değil, gelecek bütçede karşılanacak.", author: "Nil Aydın", date: "13 Kasım" },
        ],
      },
    },
    {
      title: "Rol Tabanlı Erişim",
      body: "Kimin neyi görüp değiştirebileceğini tek yerden ayarlarsın.",
      demo: {
        kind: "access",
        roles: ["Yönetici", "Üye", "Misafir"],
        permissions: [
          { label: "Talepleri Görür", allowed: [true, true, true] },
          { label: "Talep Atar", allowed: [true, true, false] },
          { label: "Kuralları Değiştirir", allowed: [true, false, false] },
        ],
      },
    },
  ],
} satisfies { title: string; description: string; items: readonly Feature[] };

/* ── Nasıl çalışır ─────────────────────────────────────────────────────── */

/**
 * Kaydırdıkça sağdaki ürün parçası adımın durumuna geçer (`HowItWorks`).
 * Sahne verisi ÖRNEKTİR.
 */
export const steps = {
  title: "Üç Adımda Hazır",
  description: "Kurulum beş dakika sürer; ilk talep hemen ardından listene düşer.",
  /** Sahnenin üst satırı: ürün parçasının adı. */
  sceneTitle: "Destek Akışı",
  /** Üç sahnede de aynı kalan talep: hikaye onun üstünden ilerler. */
  request: {
    from: "Derya Aksoy",
    subject: "Ekim Faturasının Kopyası",
    message: "Merhaba, ekim faturamın bir kopyasını gönderebilir misiniz?",
    look: { hair: "long", tone: 3, skin: 0 },
  },
  // Adımın adı fiilin kendisi: "Adım 1" gibi bir etiket bilgi taşımaz.
  items: [
    {
      title: "Bağla",
      body: "E-posta adresini ve formlarını iki tıklamayla bağla; geçmiş talepler de içeri aktarılır.",
      scene: {
        kind: "connect",
        status: { label: "Yeni", tone: "warning" },
        badge: "Bağlı",
        rows: [
          { label: "E-posta", detail: "Derya buradan yazdı", match: true },
          { label: "Web Formu", detail: "İletişim Sayfası" },
          { label: "Sohbet", detail: "Site Sohbeti" },
        ],
        note: "1.284 Geçmiş Talep İçeri Aktarıldı",
      },
    },
    {
      title: "Kuralları Yaz",
      body: "Hangi talebin kime gideceğini ve ne kadar sürede yanıtlanacağını bir kez belirle.",
      scene: {
        kind: "rules",
        status: { label: "Selin'de", tone: "warning" },
        rows: [
          { label: "Konu Fatura İçeriyorsa", detail: "Muhasebe · 4 Saat", match: true },
          { label: "Kaynak Sohbetse", detail: "Destek · 30 Dakika" },
          { label: "Etiket Hata İse", detail: "Ürün · 1 Gün" },
        ],
        note: "Kural Tuttu: Selin Ekinci'ye Atandı",
      },
    },
    {
      title: "Takip Et",
      body: "Takılan işler kendiliğinden öne çıkar; haftalık özet ekibin gelen kutusuna düşer.",
      scene: {
        kind: "track",
        status: { label: "Kapandı", tone: "success" },
        rows: [
          { label: "Talep Geldi", detail: "09.12" },
          { label: "Selin Faturayı Gönderdi", detail: "10.40" },
          { label: "Derya Teşekkür Etti", detail: "10.52", match: true },
        ],
        note: "4 Saatlik Sürenin 1 Saat 28 Dakikasında Kapandı",
      },
    },
  ],
} as const satisfies {
  title: string;
  description: string;
  sceneTitle: string;
  request: { from: string; subject: string; message: string; look: Look };
  items: readonly {
    title: string;
    body: string;
    scene: {
      kind: "connect" | "rules" | "track";
      status: { label: string; tone: "warning" | "success" };
      /** connect: her bağlı kaynağın yanındaki durum. */
      badge?: string;
      /** `match`: bu talebin geçtiği satır. */
      rows: readonly { label: string; detail: string; match?: boolean }[];
      note: string;
    };
  }[];
};

export type StepScene = (typeof steps.items)[number]["scene"];

/* ── Görüşler ──────────────────────────────────────────────────────────── */

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  look: Look;
  /** What changed for this person: the loose pieces before, the one thing after. */
  change: { label: string; before: readonly string[]; after: { title: string; detail: string } };
};

export const testimonials = {
  title: "Kullananlar Ne Diyor",
  /** Kişi seçicinin ekran okuyucu adı. */
  pick: "Görüş Seç",
  note: "Görüşler ve kişiler örnektir.",
  items: [
    {
      quote: "Üç ayrı araçtan bire indik. Pazartesi toplantısı artık kimin neyle uğraştığını sormakla geçmiyor.",
      name: "Derya Aksoy",
      role: "Operasyon Müdürü, Kuzey Lojistik",
      look: { hair: "long", tone: 3, skin: 0, hairTone: 1, collar: "shirt", tilt: -3 },
      change: { label: "İşlerin Durduğu Yer", before: ["E-posta Kutusu", "Ortak Tablo", "Sohbet Grubu"], after: { title: "Tek Liste", detail: "Her işin sahibi ve tarihi belli" } },
    },
    {
      quote: "Kurallar bir kez yazıldı, talepler kendiliğinden dağılıyor.",
      name: "Kaan Yıldırım",
      role: "Destek Lideri, Mavera",
      look: { hair: "crop", tone: 4, skin: 1, beard: true, tilt: 2 },
      change: { label: "Talebin Dağıtımı", before: ["Elle Atama", "Grupta Sorma", "Hatırlatma"], after: { title: "Kural İşliyor", detail: "Fatura talebi Muhasebeye düşüyor" } },
    },
    {
      quote: "Bir kararın neden alındığını aramak zorunda kalmıyoruz, işin yanında duruyor.",
      name: "Selin Ekinci",
      role: "Ürün Yöneticisi, Pervane",
      look: { hair: "bob", tone: 5, skin: 2, glasses: true, tilt: 3 },
      change: { label: "Kararın Gerekçesi", before: ["Eski Yazışma", "Toplantı Notu", "Akılda Kalan"], after: { title: "Karar Notu", detail: "İşin yanında, yazan ve tarihiyle" } },
    },
  ],
} satisfies { title: string; pick: string; note: string; items: readonly Testimonial[] };

/* ── Fiyatlar ──────────────────────────────────────────────────────────── */

export type Billing = "monthly" | "yearly";

export type Plan = {
  name: string;
  /** Biçimlendirilmiş fiyat, döneme göre (ÖRNEK). Yıllıkta aylık karşılığı. */
  price: Record<Billing, string>;
  period: Record<Billing, string>;
  description: string;
  features: readonly string[];
  cta: Link;
  highlight?: string;
};

export const pricing = {
  title: "Ekibinin Büyüklüğüne Göre Fiyat",
  description: "Küçük ekipler için ücretsiz; ihtiyaç arttıkça kişi başına öde.",
  /** Aylık / yıllık seçici. `saving` yıllık seçeneğin yanındaki kısa künye. */
  billing: { label: "Ödeme Dönemi", monthly: "Aylık", yearly: "Yıllık", saving: "Yıllıkta %20 İndirim" },
  sample: true,
  note: "Fiyatlar örnektir.",
  plans: [
    {
      name: "Başlangıç",
      price: { monthly: "₺0", yearly: "₺0" },
      period: { monthly: "Ay", yearly: "Ay" },
      description: "Beş kişiye kadar ekipler için.",
      features: ["Tek Gelen Kutusu", "Üç Atama Kuralı", "Haftalık Özet"],
      cta: nav.cta,
    },
    {
      name: "Ekip",
      price: { monthly: "₺249", yearly: "₺199" },
      period: { monthly: "Kişi / Ay", yearly: "Kişi / Ay, Yıllık Ödeme" },
      description: "Birden fazla ekibin aynı akışta çalıştığı şirketler için.",
      features: [
        "Sınırsız Kural",
        "Kararların Kaydı",
        "Rol Tabanlı Erişim",
        "API Erişimi",
        "Öncelikli Destek",
      ],
      cta: { label: "Ekip Planına Geç", href: SIGNUP_HREF },
      highlight: "Ekipler için",
    },
  ],
  enterprise: {
    name: "Kurumsal",
    description: "Şirket hesabıyla giriş (SSO), özel sözleşme ve size özel destek ekibi.",
    cta: { label: "Satışla Görüş", href: "mailto:satis@example.com" },
  },
} satisfies {
  title: string;
  description: string;
  billing: { label: string; monthly: string; yearly: string; saving: string };
  sample: boolean;
  note: string;
  plans: readonly Plan[];
  enterprise: { name: string; description: string; cta: Link };
};

/* ── SSS ───────────────────────────────────────────────────────────────── */

export const faq = {
  title: "Sık Sorulanlar",
  description: "Yanıtını bulamadığın soru için doğrudan yaz; bir iş günü içinde dönüyoruz.",
  contact: { label: "Soru Sor", href: "mailto:merhaba@example.com" },
  /** Who answers the question form (sample person). */
  answerer: {
    name: "Onur Tekin",
    role: "Destek, bir iş günü içinde yanıtlar",
    look: { hair: "crop", tone: 2, skin: 1, beard: true, tilt: 2 },
  },
  items: [
    {
      question: "Ücretsiz Plan Ne Kadar Süre Geçerli?",
      answer: "Süre sınırı yok. Beş kişiyi aşana kadar ücretsiz planda kalabilirsin.",
    },
    {
      question: "Verilerimi Dışarı Aktarabilir miyim?",
      answer: "Evet. Bütün talepler ve kararlar CSV ve JSON olarak tek tıkla indirilir.",
    },
    {
      question: "Mevcut E-posta Adresimizi Kullanabilir miyiz?",
      answer: "Evet. Adresini yönlendirmen yeterli; gelen e-postalar talebe dönüşür, yanıtlar aynı adresten gider.",
    },
    {
      question: "Planı Ay Ortasında Değiştirebilir miyim?",
      answer: "Değiştirebilirsin. Fark, kalan gün sayısına göre hesaplanıp bir sonraki faturaya eklenir.",
    },
  ],
} as const;

/* ── Kapanış ve alt bilgi ──────────────────────────────────────────────── */

export const finalCta = {
  title: "İlk Akışını Bugün Kur",
  description: "Ücretsiz planla başla, ekibini hazır olunca davet et.",
  primary: nav.cta,
  secondary: { label: "Satışla Görüş", href: "mailto:satis@example.com" },
  /* The closing picture: the same five jobs, loose and then in one queue (sample). */
  flow: {
    label: "İşlerin Görünümü",
    loose: "Dağınık",
    gathered: "Tek Akışta",
    looseNote: "5 iş, 4 ayrı yerde. Sahibi belli değil.",
    gatheredNote: "5 iş, tek sırada. Her birinin sahibi ve tarihi belli.",
    items: [
      { source: "mail", title: "Ekim Faturasının Kopyası", due: "Bugün", owner: "Nil", look: { hair: "bun", tone: 4, skin: 0 } },
      { source: "chat", title: "Teslim Adresi Değişikliği", due: "Bugün", owner: "Onur", look: { hair: "crop", tone: 2, skin: 1, beard: true } },
      { source: "form", title: "Yeni Kullanıcı Daveti", due: "Yarın", owner: "Ece", look: { hair: "long", tone: 3, skin: 0, hairTone: 1 } },
      { source: "api", title: "İptal Edilen Sipariş", due: "Cuma", owner: "Cem", look: { hair: "curls", tone: 6, skin: 2 } },
      { source: "mail", title: "Sözleşme Yenileme Sorusu", due: "Pazartesi", owner: "Selin", look: { hair: "bob", tone: 5, skin: 2, glasses: true } },
    ],
  },
} as const;

export const footer = {
  tagline: SITE_DESCRIPTION,
  /* The closing line: every source ends in one flow, and the flow ends at the way back up. */
  sources: ["E-posta", "Web Formu", "Sohbet", "API"],
  top: "Başa Dön",
  /** Düzenli sütunlar: başlık + bağlantılar. Sayfa içi çapalar ve gerçek adresler. */
  columns: [
    { title: "Ürün", links: nav.links },
    {
      title: "İletişim",
      links: [
        { label: "Satış", href: "mailto:satis@example.com" },
        { label: "Destek", href: "mailto:merhaba@example.com" },
      ],
    },
  ],
  legalTitle: "Yasal",
  // The two "#" links need the project's own legal pages before launch.
  links: [
    { label: "Gizlilik", href: "#" },
    { label: "Kullanım Koşulları", href: "#" },
    { label: "İletişim", href: "mailto:merhaba@example.com" },
  ],
} as const satisfies {
  tagline: string;
  sources: readonly string[];
  top: string;
  columns: readonly { title: string; links: readonly Link[] }[];
  legalTitle: string;
  links: readonly Link[];
};

/** JSON-LD Organization için; boş bırakılan alan basılmaz. */
export const organization = {
  name: SITE_NAME,
  sameAs: [] as string[],
};
