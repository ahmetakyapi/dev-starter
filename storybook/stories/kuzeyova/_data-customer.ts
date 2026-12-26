"use client";

import { bump, useStoreVersion } from "./_core";
import { audit } from "./_audit";
import { allInvoices, getFinance, isOverdue } from "./_data-finance";
import {
  CUSTOMERS,
  KIND_LABEL,
  METERS,
  PERIODS_12,
  READINGS,
  REGIONS,
  SUPPLIERS,
  TODAY_KEY,
  customerById,
  metersOf,
  type Customer,
  type CustomerKind,
  type CustomerStatus,
  type Meter,
} from "./_data";

/**
 * Aboneler ve Abone Kaydı sayfalarının ortak çalışma verisi.
 *
 * `_data.ts` salt okunur; bu dosya onun ÜSTÜNE oturumluk değişiklik koyar:
 * kayıt sihirbazının eklediği yeni aboneler, ayrıntı ekranında yapılan
 * güncellemeler (iletişim, tarife, tedarikçi, kesme/bağlama, kapatma), eklenen
 * notlar ve işlem geçmişi. Küçük bir dış depo + `useSyncExternalStore`: sayfa
 * değişince (bileşen yeniden bağlanınca) değişiklikler kaybolmaz, Storybook
 * yenilenince sıfırlanır. Veri tabanı değil, demo.
 */

/* --- Doğrulama kuralları ------------------------------------------------- */

/** T.C. kimlik numarası algoritması (11 hane, ilk hane 0 değil, iki sağlama hanesi). */
export function validTckn(value: string): boolean {
  if (!/^[1-9]\d{10}$/.test(value)) return false;
  const d = [...value].map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8];
  const even = d[1] + d[3] + d[5] + d[7];
  if ((((odd * 7 - even) % 10) + 10) % 10 !== d[9]) return false;
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}

/** Vergi kimlik numarası algoritması (10 hane, son hane sağlama). */
export function validVkn(value: string): boolean {
  if (!/^\d{10}$/.test(value)) return false;
  const d = [...value].map(Number);
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    const t = (d[i] + (9 - i)) % 10;
    let v = (t * 2 ** (9 - i)) % 9;
    if (t !== 0 && v === 0) v = 9;
    sum += v;
  }
  return (10 - (sum % 10)) % 10 === d[9];
}

/** TR IBAN: ülke kodu + 24 hane, mod 97 sağlama. */
export function validIban(value: string): boolean {
  const s = value.replace(/\s/g, "").toUpperCase();
  if (!/^TR\d{24}$/.test(s)) return false;
  const n = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let rem = 0;
  for (const digit of n) rem = (rem * 10 + Number(digit)) % 97;
  return rem === 1;
}

export const validPhone = (value: string) => /^05\d{9}$/.test(value.replace(/\s/g, ""));
export const validEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

/** Denemeye yardım: sihirbazda geçerli kimlikler ve zaten kayıtlı olan. */
export const DEMO_IDS = {
  tckn: "10000000146",
  vkn: "1234567808",
  iban: "TR33 0006 1005 1978 6457 8413 26",
} as const;

/** Bu kimliklerle KAYITLI abone var (yineleme uyarısını denemek için). */
export const KNOWN_IDS: Readonly<Record<string, string>> = {
  [DEMO_IDS.tckn]: CUSTOMERS.find((c) => c.kind === "bireysel")!.id,
  [DEMO_IDS.vkn]: CUSTOMERS.find((c) => c.kind === "ticari")!.id,
};

/* --- Oturum deposu -------------------------------------------------------- */

export type HistoryTone = "neutral" | "primary" | "success" | "warning" | "danger";
export type HistoryEvent = { id: string; at: string; when: string; title: string; description?: string; tone: HistoryTone };
export type Note = { id: string; author: string; when: string; text: string };
export type WorkRequest = { id: string; kind: "kesme" | "baglama"; reason: string; date: string };

export type CustomerPatch = Partial<
  Pick<Customer, "phone" | "email" | "status" | "supplierId" | "autoPay" | "address" | "tariff" | "tags">
> & { pendingWork?: WorkRequest | null; closed?: boolean; supplierChange?: { supplierId: string; date: string } | null };

type Store = {
  version: number;
  added: Customer[];
  addedMeters: Meter[];
  patches: Map<string, CustomerPatch>;
  history: Map<string, HistoryEvent[]>;
  notes: Map<string, Note[]>;
};

const store: Store = { version: 0, added: [], addedMeters: [], patches: new Map(), history: new Map(), notes: new Map() };

/** Değişiklik tek yayın kanalına (`_core.ts`) gider: bütün sayfalar aynı anda güncellenir. */
function emit() {
  store.version += 1;
  bump();
}

/** Depo her değişince sayfayı yeniden çizdirir. Dönen sayı yalnız bağımlılık içindir (tek depo sürümü). */
export function useCustomerStore(): number {
  return useStoreVersion();
}

const stamp = () => ({ at: TODAY_KEY, when: "Bugün, 10.40" });
let seq = 1;

export function patchCustomer(id: string, patch: CustomerPatch, event?: Omit<HistoryEvent, "id" | "at" | "when">) {
  store.patches.set(id, { ...store.patches.get(id), ...patch });
  if (event) {
    addHistory(id, event, false);
    audit(event.title, id, undefined, event.description);
  }
  emit();
}

export function addHistory(id: string, event: Omit<HistoryEvent, "id" | "at" | "when">, notify = true) {
  const list = store.history.get(id) ?? [];
  store.history.set(id, [{ id: `h-${seq++}`, ...stamp(), ...event }, ...list]);
  if (notify) emit();
}

export function addNote(id: string, text: string) {
  const list = store.notes.get(id) ?? [];
  store.notes.set(id, [{ id: `n-${seq++}`, author: "Aylin Yıldırım", when: "Bugün, 10.40", text }, ...list]);
  addHistory(id, { title: "Not Eklendi", description: text.length > 70 ? `${text.slice(0, 70)}…` : text, tone: "neutral" }, false);
  audit("Abone notu ekledi", id, undefined, text.length > 60 ? `${text.slice(0, 60)}…` : text);
  emit();
}

export function addCustomer(customer: Customer, meter: Meter) {
  store.added = [customer, ...store.added];
  store.addedMeters = [meter, ...store.addedMeters];
  addHistory(customer.id, { title: "Abonelik Açıldı", description: "Abone kaydı sihirbazıyla oluşturuldu.", tone: "success" }, false);
  audit("Abone kaydetti", `${customer.id} · ${customer.name}`, undefined, `Sayaç ${meter.serial}`);
  emit();
}

/* --- Okuma (ek veriyle birleşik) ------------------------------------------ */

/** Oturumda eklenenler dahil bütün aboneler (en yeni üstte). */
export const allCustomers = (): Customer[] => [...store.added, ...CUSTOMERS].map(withPatch);

export const withPatch = (c: Customer): Customer => {
  const p = store.patches.get(c.id);
  return p ? { ...c, ...p, status: p.closed ? "kapali" : (p.status ?? c.status) } : c;
};

export const findCustomer = (id: string): Customer | undefined => {
  const c = store.added.find((x) => x.id === id) ?? customerById(id);
  return c ? withPatch(c) : undefined;
};

export const patchOf = (id: string) => store.patches.get(id);
export const metersFor = (id: string): Meter[] => [...store.addedMeters.filter((m) => m.customerId === id), ...metersOf(id)];
export const historyOf = (id: string): HistoryEvent[] => store.history.get(id) ?? [];
export const notesOf = (id: string): Note[] => store.notes.get(id) ?? [];
export const isAdded = (id: string) => store.added.some((c) => c.id === id);

/**
 * Abone başına açık bakiye (kuruş) ve geciken fatura sayısı: CANLI finans
 * deposundan; bir ödeme girilince bakiye ve "riskli" rozeti anında değişir.
 * Finans durumu (nesne kimliği) değişene dek bir kez hesaplanır.
 */
let balanceCache: { source: unknown; map: Map<string, { balance: number; overdue: number }> } | null = null;
function balances() {
  const fin = getFinance();
  if (balanceCache?.source === fin) return balanceCache.map;
  const map = new Map<string, { balance: number; overdue: number }>();
  for (const inv of allInvoices(fin)) {
    if (inv.cancelled) continue;
    const b = map.get(inv.customerId) ?? { balance: 0, overdue: 0 };
    if (inv.status !== "odendi") b.balance += inv.total - inv.paid;
    if (isOverdue(inv) || (inv.status === "kismi" && inv.due < TODAY_KEY)) b.overdue += 1;
    map.set(inv.customerId, b);
  }
  balanceCache = { source: fin, map };
  return map;
}
export const accountOf = (id: string) => balances().get(id) ?? { balance: 0, overdue: 0 };

/** Riskli: iki ya da daha çok geciken faturası olan ya da sayacında müdahale/arıza şüphesi olan abone. */
export function isRisky(c: Customer): boolean {
  if (accountOf(c.id).overdue >= 2) return true;
  return metersFor(c.id).some((m) => m.status === "mudahale" || m.status === "arizali");
}

/** Risk puanı: geciken fatura sayısı ve açık bakiye öne çıkarır; sayaç şüphesi de ekler (liste "riskli önce" sıralaması). */
export function riskScore(c: Customer): number {
  const a = accountOf(c.id);
  const meterProblem = metersFor(c.id).some((m) => m.status === "mudahale" || m.status === "arizali") ? 5_000_000_000 : 0;
  return meterProblem + a.overdue * 1_000_000_000 + a.balance;
}

/** Riskin nedeni (liste satırında renk yanında METİN olarak yazılır). */
export function riskReason(c: Customer): string | null {
  if (!isRisky(c)) return null;
  const a = accountOf(c.id);
  const bad = metersFor(c.id).find((m) => m.status === "mudahale" || m.status === "arizali");
  if (bad) return bad.status === "mudahale" ? "Sayaçta müdahale şüphesi" : "Sayaç arızalı";
  return `${a.overdue} geciken fatura`;
}

/* --- Süzme, sıralama ------------------------------------------------------- */

export type ListQuery = {
  q: string;
  status: string;
  kind: string;
  volt: string;
  region: string;
  supplier: string;
  /** Etiket süzgeci (örn. hassas abone). */
  tag?: string;
  sort: string;
  dir: "asc" | "desc";
};

const fold = (s: string) => s.toLocaleLowerCase("tr-TR").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "");

export function matchesQuery(c: Customer, q: string): boolean {
  const needle = fold(q.trim());
  if (!needle) return true;
  const meters = metersFor(c.id);
  const hay = [c.name, c.id, c.installation, c.taxMasked, c.district, ...meters.map((m) => m.serial)].map(fold).join(" ");
  return needle.split(/\s+/).every((part) => hay.includes(part));
}

/** Son 12 dönemin okunmuş aylık ortalaması (kWh): liste, dışa aktarma ve ayrıntı aynı sayıyı gösterir. */
const usageAverages = (() => {
  const byCustomer = new Map<string, Map<string, number>>();
  for (const r of READINGS) {
    if (r.status === "bekliyor" || !PERIODS_12.includes(r.period)) continue;
    const periods = byCustomer.get(r.customerId) ?? new Map<string, number>();
    periods.set(r.period, (periods.get(r.period) ?? 0) + r.usage.total);
    byCustomer.set(r.customerId, periods);
  }
  return new Map([...byCustomer].map(([id, periods]) => {
    const used = [...periods.values()].filter((v) => v > 0);
    return [id, used.length ? Math.round(used.reduce((a, b) => a + b, 0) / used.length) : 0] as const;
  }));
})();
export const averageUsage = (c: Customer): number => usageAverages.get(c.id) ?? c.baseKwh;
/** False for a customer with no reading yet: lists must not print the estimate as if it were measured. */
export const hasReadings = (c: Customer): boolean => usageAverages.has(c.id);

export function filterCustomers(rows: readonly Customer[], query: ListQuery): Customer[] {
  const out = rows.filter((c) => {
    if (query.kind && c.kind !== query.kind) return false;
    if (query.volt && c.voltage !== query.volt) return false;
    if (query.region && c.regionId !== query.region) return false;
    if (query.supplier && c.supplierId !== query.supplier) return false;
    if (query.tag && !(c.tags ?? []).includes(query.tag)) return false;
    if (query.status === "serbest" && !c.free) return false;
    if (query.status === "gorevli" && c.free) return false;
    if (query.status === "riskli" && !isRisky(c)) return false;
    if (query.status === "kesik" && c.status !== "kesik") return false;
    return matchesQuery(c, query.q);
  });
  const sign = query.dir === "desc" ? -1 : 1;
  const key: (c: Customer) => number | string = {
    name: (c: Customer) => c.name,
    id: (c: Customer) => c.id,
    usage: averageUsage,
    balance: (c: Customer) => accountOf(c.id).balance,
    risk: (c: Customer) => riskScore(c),
    region: (c: Customer) => c.regionId,
    since: (c: Customer) => c.since,
  }[query.sort] ?? ((c: Customer) => c.id);
  return out.sort((a, b) => {
    const x = key(a);
    const y = key(b);
    return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "tr-TR")) * sign;
  });
}

/* --- Etiketler, sözleşme ---------------------------------------------------- */

export const TAGS = ["Öncelikli Abone", "Hassas Abone (Tıbbi Cihaz)", "Yakın Takip", "Ödeme Planlı", "Toplu Okuma Turu"] as const;

/** Aboneye ait örnek sözleşme bilgisi (gerçek tutar ya da hüküm değildir). */
export function contractOf(c: Customer) {
  const sup = SUPPLIERS.find((s) => s.id === c.supplierId) ?? SUPPLIERS[0];
  const power = c.contractKw ?? (c.voltage === "OG" ? Math.max(250, Math.round(c.baseKwh / 180) * 10) : c.kind === "bireysel" ? 8 : c.kind === "tarim" ? 22 : 18);
  return {
    supplier: sup,
    power,
    start: c.since,
    end: sup.contractEnd,
    autoRenew: c.free,
    tariffLabel: c.tariff === "tek-zamanli" ? "Tek zamanlı" : "Çok zamanlı (T1 gündüz, T2 puant, T3 gece)",
  };
}

/* --- Kayıt sihirbazı için sabitler ----------------------------------------- */

export const TARIFFS = [
  { value: "mesken", label: "Mesken", kind: "bireysel" as CustomerKind, perKw: 410 },
  { value: "ticarethane", label: "Ticarethane", kind: "ticari" as CustomerKind, perKw: 530 },
  { value: "sanayi", label: "Sanayi", kind: "sanayi" as CustomerKind, perKw: 690 },
  { value: "tarimsal", label: "Tarımsal Sulama", kind: "tarim" as CustomerKind, perKw: 340 },
  { value: "aydinlatma", label: "Genel Aydınlatma", kind: "ticari" as CustomerKind, perKw: 300 },
] as const;

export const METER_POOL: readonly { id: string; serial: string; model: string; comm: "ami" | "gsm" | "elle"; multiZone: boolean }[] = [
  { id: "P-001", serial: "KZA-26-480112", model: "Akıllı Sayaç AS-310", comm: "ami", multiZone: false },
  { id: "P-002", serial: "KZA-26-480119", model: "Akıllı Sayaç AS-310", comm: "ami", multiZone: false },
  { id: "P-003", serial: "KZA-26-480231", model: "Akıllı Sayaç AS-330 (3 faz)", comm: "ami", multiZone: true },
  { id: "P-004", serial: "KZA-26-480305", model: "Elektronik Sayaç ES-120", comm: "elle", multiZone: false },
  { id: "P-005", serial: "KZO-26-120044", model: "OG Sayaç OS-500", comm: "gsm", multiZone: true },
];

export const METER_MODELS = ["Akıllı Sayaç AS-310", "Akıllı Sayaç AS-330 (3 faz)", "Elektronik Sayaç ES-120", "OG Sayaç OS-500"] as const;

export const CITY_DISTRICTS = REGIONS.flatMap((r) => r.districts.map((d) => ({ value: `${r.id}|${d}`, label: `${d} (${r.name})`, regionId: r.id, district: d })));

export const KIND_BY_TARIFF = (tariff: string): CustomerKind => TARIFFS.find((t) => t.value === tariff)?.kind ?? "bireysel";
export { KIND_LABEL };
export type { CustomerKind, CustomerStatus };
export { METERS };
