/**
 * One small example data set for the traffic report. Every number on the screen
 * (metric tabs, chart, breakdown lists) is a sum over the same integer cells, so
 * totals always add up whatever the range and filter are.
 */

export const DIMENSIONS = {
  source: [
    { label: "Arama Motoru", weight: 0.41, order: 1 },
    { label: "Doğrudan", weight: 0.27, order: 1.35 },
    { label: "Sosyal Medya", weight: 0.17, order: 0.6 },
    { label: "E-posta Bülteni", weight: 0.09, order: 1.9 },
    { label: "Başka Siteler", weight: 0.06, order: 0.8 },
  ],
  city: [
    { label: "İstanbul", weight: 0.38, order: 1 },
    { label: "Ankara", weight: 0.19, order: 1.05 },
    { label: "İzmir", weight: 0.15, order: 1.1 },
    { label: "Bursa", weight: 0.09, order: 0.9 },
    { label: "Antalya", weight: 0.08, order: 0.95 },
    { label: "Eskişehir", weight: 0.06, order: 1 },
    { label: "Diğer", weight: 0.05, order: 0.8 },
  ],
  page: [
    { label: "/", weight: 0.34, order: 0.7 },
    { label: "/fidanlar/zeytin", weight: 0.2, order: 1.5 },
    { label: "/fidanlar/narenciye", weight: 0.14, order: 1.3 },
    { label: "/rehber/balkonda-limon-agaci-bakimi", weight: 0.12, order: 0.5 },
    { label: "/fidanlar/incir", weight: 0.08, order: 1.2 },
    { label: "/teslimat", weight: 0.05, order: 0.9 },
    { label: "/sepet", weight: 0.04, order: 3 },
    { label: "/iletisim", weight: 0.03, order: 0.3 },
  ],
  device: [
    { label: "Telefon", weight: 0.63, order: 0.8 },
    { label: "Bilgisayar", weight: 0.32, order: 1.45 },
    { label: "Tablet", weight: 0.05, order: 1 },
  ],
} as const;

export type Dimension = keyof typeof DIMENSIONS;
export type Filters = Partial<Record<Dimension, string>>;
export const DIMENSION_LABEL: Record<Dimension, string> = { source: "Kaynak", city: "Şehir", page: "Giriş Sayfası", device: "Cihaz" };

export const METRICS = ["visitors", "views", "orders", "revenue"] as const;
export type MetricId = (typeof METRICS)[number];
export type Totals = Record<MetricId, number>;

const DAY = 86_400_000;
/** The last full day in the data; the report never reads the real clock. */
export const TODAY = new Date(2026, 11, 24);
export const DAYS = 180;
export const FIRST_DAY = new Date(TODAY.getTime() - (DAYS - 1) * DAY);

/** Deterministic 0..1 noise, identical on server and client. */
const noise = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

type Cell = Record<Dimension, string> & Totals;

const CELLS = DIMENSIONS.source.flatMap((source) =>
  DIMENSIONS.city.flatMap((city) => DIMENSIONS.page.flatMap((page) => DIMENSIONS.device.map((device) => ({ source, city, page, device })))),
);

let cache: Cell[][] | null = null;

function days(): Cell[][] {
  cache ??= Array.from({ length: DAYS }, (_, d) => {
    const weekday = new Date(FIRST_DAY.getTime() + d * DAY).getDay();
    const base = (260 + d * 1.3) * (weekday === 0 || weekday === 6 ? 1.25 : 1) * (0.85 + noise(d + 1) * 0.3);
    return CELLS.map((c, i) => {
      const seed = d * 1000 + i;
      const visitors = Math.floor(base * c.source.weight * c.city.weight * c.page.weight * c.device.weight + noise(seed + 7));
      const views = Math.floor(visitors * (1.6 + noise(seed + 11)) + noise(seed + 13));
      const orders = Math.min(visitors, Math.floor(visitors * 0.022 * c.source.order * c.city.order * c.page.order * c.device.order + noise(seed + 17)));
      return {
        source: c.source.label,
        city: c.city.label,
        page: c.page.label,
        device: c.device.label,
        visitors,
        views,
        orders,
        revenue: orders * Math.round(380 + noise(seed + 19) * 520),
      };
    });
  });
  return cache;
}

export type Range = { start: Date; end: Date };

const zero = (): Totals => ({ visitors: 0, views: 0, orders: 0, revenue: 0 });
const add = (into: Totals, cell: Totals) => {
  for (const id of METRICS) into[id] += cell[id];
};
const indexOf = (date: Date) => Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - FIRST_DAY.getTime()) / DAY);

export function report(range: Range, filters: Filters) {
  const all = days();
  const from = indexOf(range.start);
  const length = indexOf(range.end) - from + 1;
  const active = Object.entries(filters) as [Dimension, string][];
  const match = (cell: Cell) => active.every(([key, value]) => cell[key] === value);

  const total = zero();
  const breakdown = Object.fromEntries(Object.keys(DIMENSIONS).map((k) => [k, new Map<string, Totals>()])) as Record<Dimension, Map<string, Totals>>;
  const daily: { date: Date; totals: Totals }[] = [];
  for (let d = Math.max(0, from); d < Math.min(DAYS, from + length); d++) {
    const totals = zero();
    for (const cell of all[d]) {
      if (!match(cell)) continue;
      add(totals, cell);
      for (const key of Object.keys(DIMENSIONS) as Dimension[]) {
        let row = breakdown[key].get(cell[key]);
        if (!row) breakdown[key].set(cell[key], (row = zero()));
        add(row, cell);
      }
    }
    add(total, totals);
    daily.push({ date: new Date(FIRST_DAY.getTime() + d * DAY), totals });
  }

  // The previous period of the same length, only when the data covers all of it.
  let previous: { total: Totals; daily: Totals[] } | null = null;
  if (from - length >= 0) {
    previous = { total: zero(), daily: [] };
    for (let d = from - length; d < from; d++) {
      const totals = zero();
      for (const cell of all[d]) if (match(cell)) add(totals, cell);
      add(previous.total, totals);
      previous.daily.push(totals);
    }
  }
  return { total, daily, previous, breakdown };
}
