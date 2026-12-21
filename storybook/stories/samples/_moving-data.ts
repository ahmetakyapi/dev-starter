/** Eşik: kurgusal taşınma yardımcısı. Kişi, adres ve numaralar örnek. */

export type TaskId = "carrier" | "lease" | "internet" | "power" | "meters" | "keys" | "address";
export type Phase = "before" | "day" | "after";

export type MovingTask = {
  id: TaskId;
  phase: Phase;
  title: string;
  /** Listede ve kapandığında okunan kısa ad. */
  short: string;
  /** Neden şimdi: sıradaki adım kartında tek cümle. */
  why: string;
  minutes: number;
  /** Başlamadan yanında olması gereken. */
  need: string;
  /** Birincil butonun adı: basınca ne olacağını söyler. */
  action: string;
  /** Bu iş bitmeden başlanamaz. */
  after?: TaskId;
};

export const PHASES: readonly { id: Phase; label: string }[] = [
  { id: "before", label: "Taşınmadan Önce" },
  { id: "day", label: "Taşınma Günü" },
  { id: "after", label: "Yerleşince" },
];

export const TASKS: readonly MovingTask[] = [
  { id: "carrier", phase: "before", title: "Nakliye Firmasını Seç", short: "Nakliye", why: "Hafta sonları erken doluyor.", minutes: 15, need: "Oda sayısı", action: "Firmayı Seç" },
  { id: "lease", phase: "before", title: "Kira Sözleşmesini Yükle", short: "Sözleşme", why: "Abonelikler sözleşme numarasını istiyor.", minutes: 5, need: "Sözleşmenin fotoğrafı", action: "Sözleşmeyi Yükle" },
  { id: "internet", phase: "before", title: "İnterneti Yeni Adrese Taşı", short: "İnternet", why: "Nakil yaklaşık on gün sürüyor. Bugün istersen taşındığın gün hazır olur.", minutes: 3, need: "Bir şey gerekmiyor, abone numaran kayıtlı", action: "Nakli Başlat" },
  { id: "power", phase: "before", title: "Elektriği Üzerine Al", short: "Elektrik", why: "Eski kiracının aboneliği ay sonunda kapanıyor.", minutes: 10, need: "Kimlik ve sözleşme numarası", action: "Aboneliği Aldım" },
  { id: "meters", phase: "day", title: "Eski Evin Sayaçlarını Fotoğrafla", short: "Sayaçlar", why: "Son faturada hangi değere kadar ödeyeceğini bu fotoğraf gösterir.", minutes: 5, need: "Telefonun", action: "Fotoğrafları Çektim" },
  { id: "keys", phase: "day", title: "Anahtarı Teslim Et", short: "Anahtar", why: "Depozito, anahtar teslim edildikten sonra iade edilir.", minutes: 15, need: "Bütün anahtarlar", action: "Anahtarı Teslim Ettim", after: "meters" },
  { id: "address", phase: "after", title: "Adres Kaydını Güncelle", short: "Adres kaydı", why: "Resmî yazılar bundan sonra yeni adresine gelir.", minutes: 5, need: "Elektrik aboneliği", action: "Kaydı Güncelledim", after: "power" },
];

export const START_DONE: readonly TaskId[] = ["carrier", "lease"];

export const MOVE = { person: "Ece Aydın", from: "Moda, Kadıköy", to: "Yalı Sokak 14, Daire 6", day: "2 Ocak Cumartesi", left: 12 } as const;

export type DayId = "sat" | "mon" | "tue";
export const VISIT_DAYS: readonly { id: DayId; num: string; name: string; label: string; hint: string }[] = [
  { id: "sat", num: "2", name: "Cmt", label: "2 Ocak Cumartesi", hint: "Taşındığın gün, zaten evdesin" },
  { id: "mon", num: "4", name: "Pzt", label: "4 Ocak Pazartesi", hint: "İki gün internetsiz kalırsın" },
  { id: "tue", num: "5", name: "Sal", label: "5 Ocak Salı", hint: "Üç gün internetsiz kalırsın" },
];

export type SlotId = "morning" | "noon";
export const SLOTS: readonly { id: SlotId; label: string; hint: string }[] = [
  { id: "noon", label: "13.00 – 17.00", hint: "Kamyon öğlene kadar boşalmış olur" },
  { id: "morning", label: "09.00 – 13.00", hint: "Taşınmayla aynı saate denk geliyor" },
];

export const isReady = (task: MovingTask, done: ReadonlySet<TaskId>) => !task.after || done.has(task.after);

/** Sıradaki tek adım: bitmemiş, başlanabilir ilk iş; ertelenenler en sona. */
export function nextTask(done: ReadonlySet<TaskId>, later: readonly TaskId[]): MovingTask | null {
  const open = TASKS.filter((t) => !done.has(t.id) && isReady(t, done));
  return open.find((t) => !later.includes(t.id)) ?? later.map((id) => open.find((t) => t.id === id)).find(Boolean) ?? null;
}
