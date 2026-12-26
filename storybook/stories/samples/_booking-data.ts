/**
 * Uğrak (kurgusal randevu ürünü) örnek verisi. Kişiler, adres ve takvim
 * uydurmadır; tarihler Ocak 2027 (1 Ocak 2027 cuma, 12 Ocak salı).
 */

export const BRAND = { name: "Uğrak", domain: "ugrak.example" } as const;

export const OWNER = { name: "Ayşe Demir", email: "ayse@ornek.example", role: "Ürün Tasarımcısı", zone: "İstanbul" } as const;
export const GUEST = { name: "Ali Kaya", first: "Ali" } as const;

/** Alınmış bağlantılar: yazılan ad bunlardan biriyse "Alınmış". */
export const TAKEN = ["ayse", "aysed", "demir", "randevu", "ugrak"] as const;
export const SUGGESTIONS = ["aysedemir", "ayse-demir", "demirayse"] as const;

/** Türkçe harfleri adrese uygun hale getirir; izin verilmeyen karakteri atar. */
export function toSlug(raw: string) {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" };
  return raw
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşü]/g, (c) => map[c] ?? c)
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .slice(0, 24);
}

export type SlugState = "empty" | "short" | "taken" | "ok";
export function slugState(slug: string): SlugState {
  if (!slug) return "empty";
  if (slug.length < 3) return "short";
  return (TAKEN as readonly string[]).includes(slug) ? "taken" : "ok";
}

export const PROVIDERS = [
  { value: "google", name: "Google Takvim", hint: `${OWNER.email}, giriş yaptığın hesap`, action: "Google'a Bağlan" },
  { value: "outlook", name: "Outlook", hint: "İş, okul ya da kişisel hesap", action: "Outlook'a Bağlan" },
  { value: "apple", name: "Apple Takvim", hint: "iCloud uygulama şifresiyle", action: "Apple'a Bağlan" },
] as const;
export type Provider = (typeof PROVIDERS)[number]["value"];

/** Haftanın günleri (11-15 Ocak 2027). */
export const DAYS = [
  { key: "pzt", short: "Pzt", long: "Pazartesi", date: 11 },
  { key: "sal", short: "Sal", long: "Salı", date: 12 },
  { key: "car", short: "Çar", long: "Çarşamba", date: 13 },
  { key: "per", short: "Per", long: "Perşembe", date: 14 },
  { key: "cum", short: "Cum", long: "Cuma", date: 15 },
] as const;
export type DayKey = (typeof DAYS)[number]["key"];

/** Takvimden okunan dolu saatler (saat, ondalık). Toplam 9 saat. */
export const BUSY: Record<DayKey, readonly (readonly [number, number])[]> = {
  pzt: [
    [9, 10],
    [14, 15],
  ],
  sal: [
    [9, 10],
    [13, 14],
    [15, 16],
  ],
  car: [
    [10, 11],
    [15, 16],
  ],
  per: [[11, 12]],
  cum: [[13, 14]],
};
export const BUSY_HOURS = Object.values(BUSY).reduce((n, list) => n + list.reduce((s, [a, b]) => s + b - a, 0), 0);

/** Salı için "senin gördüğün" etkinlikler; misafir aynı saatleri Dolu/Açık görür. */
export const TUESDAY = [
  { start: 9, end: 10, title: "Selin ile Birebir", tone: "bg-chart-2/25" },
  { start: 10, end: 13, title: null, tone: "" },
  { start: 13, end: 14, title: "Diş Hekimi", tone: "bg-chart-4/25" },
  { start: 14, end: 15, title: null, tone: "" },
  { start: 15, end: 16, title: "Yol Haritası", tone: "bg-chart-5/30" },
  { start: 16, end: 17, title: null, tone: "" },
] as const;

export const HOURS = [8, 9, 10, 11, 12] as const;
export const END_HOURS = [15, 16, 17, 18, 19] as const;
export type DayHours = { on: boolean; start: number; end: number };
export const DEFAULT_WEEK: Record<DayKey, DayHours> = {
  pzt: { on: true, start: 9, end: 17 },
  sal: { on: true, start: 9, end: 17 },
  car: { on: true, start: 9, end: 17 },
  per: { on: true, start: 9, end: 17 },
  cum: { on: true, start: 9, end: 17 },
};

export const BREAKS = [
  { value: "0", label: "Yok" },
  { value: "15", label: "15 dk" },
  { value: "30", label: "30 dk" },
  { value: "60", label: "1 Saat" },
] as const;
export type BreakValue = (typeof BREAKS)[number]["value"];

export type Block = { start: number; end: number; kind: "busy" | "open" };

/**
 * Bir günün blokları: çalışma saatleri içindeki dolu saatler ve aradaki
 * açık aralıklar. Mola, dolu bloğa bitişik açık aralığın iki ucundan kesilir.
 */
export function dayBlocks(day: DayKey, hours: DayHours, breakMin: number): Block[] {
  if (!hours.on) return [];
  const pad = breakMin / 60;
  const busy = BUSY[day].filter(([a, b]) => b > hours.start && a < hours.end).map(([a, b]) => [Math.max(a, hours.start), Math.min(b, hours.end)] as const);
  const out: Block[] = [];
  let cursor = hours.start;
  for (const [a, b] of busy) {
    if (a > cursor) {
      const start = cursor === hours.start ? cursor : cursor + pad;
      const end = a - pad;
      if (end - start >= 0.25) out.push({ start, end, kind: "open" });
    }
    out.push({ start: a, end: b, kind: "busy" });
    cursor = b;
  }
  if (hours.end > cursor) {
    const start = cursor === hours.start ? cursor : cursor + pad;
    if (hours.end - start >= 0.25) out.push({ start, end: hours.end, kind: "open" });
  }
  return out;
}

export function bookableHours(week: Record<DayKey, DayHours>, breakMin: number) {
  return DAYS.reduce((n, d) => n + dayBlocks(d.key, week[d.key], breakMin).filter((b) => b.kind === "open").reduce((s, b) => s + b.end - b.start, 0), 0);
}

export const MEETING_TYPES = [
  { value: "tanisma", title: "Tanışma", hint: "Merhaba de, uyuyor mu bak.", tone: "bg-chart-2/25" },
  { value: "kahve", title: "Kahve Sohbeti", hint: "Kısa ve resmiyetsiz.", tone: "bg-chart-5/30" },
  { value: "grup", title: "Grup Görüşmesi", hint: "Birkaç kişiyi bir araya getir.", tone: "bg-chart-4/25" },
  { value: "calisma", title: "Çalışma Oturumu", hint: "Oturup birlikte çözün.", tone: "bg-chart-1/30" },
] as const;
export type MeetingType = (typeof MEETING_TYPES)[number]["value"];

export const DURATIONS = [
  { value: "15", label: "15 dk" },
  { value: "30", label: "30 dk" },
  { value: "45", label: "45 dk" },
  { value: "60", label: "60 dk" },
] as const;
export type Duration = (typeof DURATIONS)[number]["value"];

export const PLACES = [
  { value: "meet", label: "Meet", long: "Google Meet" },
  { value: "zoom", label: "Zoom", long: "Zoom" },
  { value: "telefon", label: "Telefon", long: "Telefon" },
  { value: "yuz", label: "Yüz Yüze", long: "Yüz yüze, Kadıköy" },
] as const;
export type Place = (typeof PLACES)[number]["value"];

/** Salı 12 Ocak boş saatleri, süreye göre. */
export const SLOTS: Record<Duration, readonly string[]> = {
  "15": ["10.00", "10.15", "10.30", "10.45", "11.00", "11.15"],
  "30": ["10.30", "11.00", "11.30", "12.00", "14.30"],
  "45": ["10.15", "11.00", "11.45", "14.15"],
  "60": ["10.00", "11.00", "14.00"],
};

export function endOf(time: string, minutes: number) {
  const [h, m] = time.split(".").map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}.${String(total % 60).padStart(2, "0")}`;
}

export const fmtHour = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}.${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
export const fmtNumber = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
