import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Veri tablosu. Sunucu bileşeni: `render` ve `sortHref` fonksiyon olarak
 * geçebilir, tarayıcıya JavaScript inmez.
 *
 * SIRALAMA ADRESTE. Başlık bir bağlantı (`?sort=price&dir=desc`); sayfa
 * `searchParams`ı okuyup veriyi sunucuda sıralar (`parseSort` + `sortRows`
 * yardımcıları aşağıda). Paylaşılan bağlantı aynı sıralamayla açılır, geri
 * tuşu önceki sıralamaya döner, JavaScript kapalıyken de çalışır.
 * Bağlantılar `scroll={false}`: App Router her gezinmede en üste kaydırır ve
 * tablonun ortasında sıralamayı değiştiren okuyucu sayfanın başına fırlardı.
 * Başlık `aria-sort` taşır; ekran okuyucu hangi sütunun hangi yönde
 * sıralandığını duyar.
 *
 * KAYDIRMA SAKLANMAZ. Dar ekranda sığmayan tablo `table-fixed` ile kabına
 * zorlanmaz (bölünemeyen bir değer komşu sayının üstüne biner: kaydırma
 * yerine çakışma). Tabana bir genişlik verilir (`minWidth`), kap yatay
 * kayar, ilk sütun yapışkan kalır ve sağ kenardaki solma "devamı var" der.
 * Solma kaydırmaya bağlı CSS animasyonu (`animation-timeline: scroll()`):
 * sona gelince kaybolur, tablo sığıyorsa hiç görünmez. Desteklemeyen
 * tarayıcıda solma yok, kaydırma çubuğu var. Kap klavyeyle odaklanabilir
 * (`tabIndex=0`) ve adlı bir bölge: klavye kullanıcısı da kaydırabilir.
 *
 * SAYILAR SAĞA YASLI ve `tabular-nums`: basamaklar alt alta hizalanır,
 * başlık da sayısıyla aynı kenarda durur.
 *
 * KARŞILAŞTIRMA ÇUBUĞU (`bar`): sayının altında ince bir çizgi, aynı
 * büyüklüğü bir de UZUNLUK olarak söyler; sıralama okumadan çıkar. Çubuk bir
 * BÜYÜKLÜK, bir yargı değil: renk yalnızca işaretten gelir (`tone:
 * "signal"`), lider vurgulanmaz. Karşılaştırılamayan bir ölçüde (farklı
 * şirketlerin hisse fiyatı) çubuk HİÇ verilmez; olmayan bir sıralamayı
 * varmış gibi gösterirdi. Çubuk `aria-hidden`: sayının kopyası.
 *
 * GÖRÜNÜŞ ("board" dili, 2026-11): başlık satırı soluk (`text-muted`,
 * orta ağırlık), satırlar arasında ince çizgisi, üzerine gelinen satır
 * hafif gri (`bg-surface`). Yapışkan ilk hücre de aynı tonu alır: opak
 * zeminin üstüne bir ton katmanı daha serilir, yoksa satırın geri kalanı
 * grileşirken ilk sütun beyaz kalırdı.
 *
 * KAYIT MASASI (Nötr Masa turu): `grid` sütunların arasına da kıl çizgi
 * çeker (hesap tablosu gibi okunan yoğun liste), `footer` tablonun altında
 * tek satır künye ("48 kayıt · 6 seçili", toplam) basar, `rowHeader` satır
 * başlığının hangi sütun olduğunu söyler: ilk sütun sıra numarası ya da onay
 * kutusuysa satırı adlandıran hücre "ad" sütunudur, ekran okuyucu onu okur.
 *
 * Durumlar: `loading` iskelet satır basar, `error` mesaj ve isteğe bağlı
 * eylem, boş veri `empty` metnini gösterir. Üçü de tablonun yerini tutar,
 * sayfa zıplamaz.
 *
 *   <DataTable
 *     caption="Son Siparişler"
 *     rowKey={(row) => row.id}
 *     columns={[
 *       { key: "id", header: "Sipariş" },
 *       { key: "customer", header: "Müşteri" },
 *       { key: "total", header: "Tutar", numeric: true, render: (row) => `₺${row.total.toLocaleString("tr-TR")}` },
 *     ]}
 *     rows={[
 *       { id: "SP-1042", customer: "Elif Yıldız", total: 12480 },
 *       { id: "SP-1041", customer: "Mert Aksoy", total: 3250 },
 *     ]}
 *   />
 */

export type SortDir = "asc" | "desc";
export type SortState = { key: string; dir: SortDir };

export type Column<Row> = {
  key: string;
  header: ReactNode;
  /** Hücre içeriği. Verilmezse `row[key]` düz metin olarak basılır. */
  render?: (row: Row) => ReactNode;
  /** Sayı sütunu: sağa yaslı, tabular-nums. */
  numeric?: boolean;
  /** Sıralanabilir mi; `sortValue` sıralamanın okuduğu değer. */
  sortable?: boolean;
  sortValue?: (row: Row) => number | string | null;
  /** Karşılaştırma çubuğu. Yalnızca karşılaştırılabilir ölçülerde. */
  bar?: { value: (row: Row) => number | null; tone?: "neutral" | "signal" };
  /** Sütun genişliği (`colgroup`): "8rem", "30%". */
  width?: string;
};

type TableState = "ready" | "loading" | "error";

type DataTableProps<Row> = {
  /** Tablonun adı: `<caption>` (görünmez) ve kaydırma bölgesinin adı. */
  caption: string;
  columns: readonly Column<Row>[];
  rows: readonly Row[];
  rowKey: (row: Row) => string;
  sort?: SortState;
  /** Sıralama bağlantısını kurar: `(key, dir) => "?sort=" + key + "&dir=" + dir`. */
  sortHref?: (key: string, dir: SortDir) => string;
  density?: "compact" | "comfortable";
  /** İlk sütun yatay kaydırmada yerinde kalsın. */
  stickyFirst?: boolean;
  /** Yapışkan hücrenin zemini: tablo bir Panel içindeyse "surface". */
  on?: "page" | "surface";
  /** Tablonun taban genişliği; altında kap kayar. */
  minWidth?: string;
  state?: TableState;
  empty?: ReactNode;
  error?: ReactNode;
  /** Hata durumunda mesajın altındaki eylem ("Tekrar Dene"). */
  errorAction?: ReactNode;
  /** Yükleme iskeletinin satır sayısı. */
  loadingRows?: number;
  /** Sütunların arasına da kıl çizgi (yoğun kayıt listesi). */
  grid?: boolean;
  /** Tablonun altında tek satır künye: kayıt sayısı, seçim, toplam. */
  footer?: ReactNode;
  /** Satır başlığı olan sütunun `key`i; verilmezse ilk sütun. */
  rowHeader?: string;
  className?: string;
};

const STYLES = `
@property --dt-fade { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes dt-fade { from { --dt-fade: 2.5rem } to { --dt-fade: 0px } }
@supports (animation-timeline: scroll()) {
  .dt-scroller {
    mask-image: linear-gradient(to left, transparent, black var(--dt-fade));
    animation: dt-fade linear both;
    animation-timeline: scroll(self inline);
  }
}
.dt-sticky { background-color: var(--page-bg); background-image: var(--dt-tint) }
@keyframes dt-stick {
  from { background-color: transparent; background-image: none }
  to { background-color: var(--page-bg); background-image: var(--dt-tint) }
}
@supports (animation-timeline: scroll()) {
  .dt-sticky {
    background: none;
    animation: dt-stick linear both;
    animation-timeline: scroll(inline);
    animation-range: 0px 1px;
  }
}
`;

/* Yapışkan hücre opak olmak ZORUNDA, yoksa altından kayan sayılar görünür.
   Panel zemini yarı saydam bir ton (`--surface`); opak karşılığı sayfa
   zemininin üstüne aynı tonu bir degrade katmanı olarak sermek.
   The ground appears only after the first scrolled pixel (`dt-stick`): at rest nothing is under
   the column, and an opaque block would show on any card whose tone is not exactly `on`. */
const STICKY_BG = {
  page: "dt-sticky [--dt-tint:none]",
  surface: "dt-sticky [--dt-tint:linear-gradient(var(--surface),var(--surface))]",
} as const;

/* Satır üzerine gelindiğinde yapışkan hücreye eklenen ton katmanı. */
const STICKY_HOVER = {
  page: "group-hover/row:[--dt-tint:linear-gradient(var(--surface),var(--surface))]",
  surface: "group-hover/row:[--dt-tint:linear-gradient(var(--surface),var(--surface)),linear-gradient(var(--surface),var(--surface))]",
} as const;

export function DataTable<Row>({
  caption,
  columns,
  rows,
  rowKey,
  sort,
  sortHref,
  density = "comfortable",
  stickyFirst = true,
  on = "surface",
  minWidth = "40rem",
  state = "ready",
  empty = "Gösterilecek kayıt yok.",
  error = "Veriler alınamadı.",
  errorAction,
  loadingRows = 5,
  grid = false,
  footer,
  rowHeader,
  className,
}: DataTableProps<Row>) {
  const headerKey = rowHeader ?? columns[0]?.key;
  const divide = grid ? "border-l border-line-soft first:border-l-0" : "";
  const cellY = density === "compact" ? "py-2" : "py-3";
  // Çubuk ölçeği sütun başına BİR kez: hücre döngüsünde taramak satır² çağrı
  // demek. `reduce`, çok uzun dizide `Math.max(...dizi)`nin yığın taşmasını önler.
  const maxima = new Map<string, number>();
  const signedColumns = new Set<string>();
  for (const column of columns) {
    if (!column.bar) continue;
    const values = rows.map((row) => column.bar!.value(row) ?? 0);
    maxima.set(column.key, values.reduce((max, value) => Math.max(max, Math.abs(value)), 0));
    if (values.some((value) => value < 0)) signedColumns.add(column.key);
  }
  const message =
    state === "error" ? error : state === "ready" && rows.length === 0 ? empty : null;

  return (
    // `min-w-0`: ızgara ya da flex öğesi olunca varsayılan `min-width: auto`
    // kökü tablonun taban genişliğine (`minWidth`) şişirir ve kaydırma kabı
    // hiç devreye girmez; ölçüldü, 390 pikselde kök 677'ye taşıyordu.
    <div className={cn("relative min-w-0", className)}>
      <style href="ui-data-table" precedence="default">
        {STYLES}
      </style>
      <div
        role="region"
        aria-label={caption}
        tabIndex={0}
        className="dt-scroller overflow-x-auto overscroll-x-contain rounded-md"
      >
        <table className="w-full border-separate border-spacing-0 text-base" style={{ minWidth }} aria-busy={state === "loading" || undefined}>
          <caption className="sr-only">{caption}</caption>
          {columns.some((column) => column.width) ? (
            <colgroup>
              {columns.map((column) => (
                <col key={column.key} style={column.width ? { width: column.width } : undefined} />
              ))}
            </colgroup>
          ) : null}
          <thead>
            <tr className="[&>*]:border-b [&>*]:border-line">
              {columns.map((column, index) => {
                const current = sort?.key === column.key ? sort.dir : undefined;
                const next: SortDir = current === "desc" ? "asc" : "desc";
                const SortIcon = current === "asc" ? ArrowUp : current === "desc" ? ArrowDown : ArrowUpDown;
                const sticky = stickyFirst && index === 0;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={current === "asc" ? "ascending" : current === "desc" ? "descending" : undefined}
                    className={cn(
                      "px-3 text-small font-medium whitespace-nowrap text-muted",
                      density === "compact" && grid ? "py-2" : "py-2.5",
                      divide,
                      column.numeric ? "text-end" : "text-start",
                      sticky && cn("sticky left-0 z-[1]", STICKY_BG[on]),
                    )}
                  >
                    {column.sortable && sortHref ? (
                      <Link
                        href={sortHref(column.key, next)}
                        scroll={false}
                        className={cn(
                          "-mx-1.5 inline-flex min-h-11 items-center gap-1.5 rounded-sm px-1.5 transition-colors hover:text-strong pointer-fine:min-h-8",
                          column.numeric && "flex-row-reverse",
                          current && "text-strong",
                        )}
                      >
                        {column.header}
                        <SortIcon aria-hidden className={cn("size-3.5", !current && "opacity-50")} strokeWidth={2} />
                      </Link>
                    ) : column.header === "" || column.header === null || column.header === undefined ? (
                      // Boş başlık (seçim kutusu, satır eylemi) ekran okuyucuda adsız kalmasın.
                      <span className="sr-only">Eylemler</span>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {state === "loading"
              ? Array.from({ length: loadingRows }, (_, i) => (
                  <tr key={i} aria-hidden className="[&>*]:border-b [&>*]:border-line-soft last:[&>*]:border-0">
                    {columns.map((column, index) => (
                      <td key={column.key} className={cn("px-3", cellY, divide)}>
                        <span
                          className={cn(
                            "skeleton block h-3.5 rounded-sm",
                            column.numeric ? "ml-auto w-14" : index === 0 ? "w-32" : "w-20",
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr key={rowKey(row)} className="group/row transition-colors duration-100 hover:bg-surface [&>*]:border-b [&>*]:border-line-soft last:[&>*]:border-0">
                    {columns.map((column, index) => {
                      const raw = (row as Record<string, unknown>)[column.key];
                      // Boş değer "—" (rules/design-tokens.md); ekran okuyucu "Değer Yok" duyar.
                      const content = column.render ? (
                        column.render(row)
                      ) : raw === null || raw === undefined || raw === "" ? (
                        <>
                          <span aria-hidden className="text-muted">—</span>
                          <span className="sr-only">Değer Yok</span>
                        </>
                      ) : (
                        String(raw)
                      );
                      const sticky = stickyFirst && index === 0;
                      const isHeader = column.key === headerKey;
                      const Cell = isHeader ? "th" : "td";
                      return (
                        <Cell
                          key={column.key}
                          scope={isHeader ? "row" : undefined}
                          className={cn(
                            "px-3 text-start align-middle font-normal",
                            cellY,
                            column.numeric && "text-end whitespace-nowrap tabular-nums",
                            isHeader ? "font-medium text-strong" : "text-body",
                            divide,
                            sticky && cn("sticky left-0 z-[1]", STICKY_BG[on], STICKY_HOVER[on]),
                          )}
                        >
                          {content}
                          {column.bar ? (
                            <ScaleBar
                              value={column.bar.value(row)}
                              max={maxima.get(column.key) ?? 0}
                              signed={signedColumns.has(column.key)}
                              tone={column.bar.tone}
                            />
                          ) : null}
                        </Cell>
                      );
                    })}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {footer && !message ? (
        <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-3 py-2 text-small text-muted">{footer}</div>
      ) : null}
      {message ? (
        <div role={state === "error" ? "alert" : undefined} className="flex flex-col items-center gap-3 px-4 py-10 text-center">
          <p className={cn("text-base", state === "error" ? "text-danger" : "text-muted")}>{message}</p>
          {state === "error" && errorAction ? errorAction : null}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Karşılaştırma çubuğu: sağa yaslı ray, sayının sağ kenarıyla aynı hatta
 * biter. `signed`: sütunda eksi değer var, sıfır ortada (artı sağa, eksi
 * sola açılır). Tek başına da kullanılabilir.
 */
export function ScaleBar({
  value,
  max,
  signed = false,
  tone = "neutral",
}: {
  value: number | null;
  max: number;
  signed?: boolean;
  tone?: "neutral" | "signal";
}) {
  if (value === null || max <= 0) return null;
  const ratio = Math.min(1, Math.abs(value) / max) * 100;
  const negative = value < 0;
  return (
    <span aria-hidden data-scale-bar={signed ? "signed" : ""} className="mt-1.5 ml-auto block h-[3px] w-full max-w-32 rounded-full bg-line-soft">
      <span
        className={cn(
          "block h-full rounded-full",
          tone === "signal" ? (negative ? "bg-danger" : "bg-success") : "bg-primary/60",
        )}
        style={
          signed
            ? { marginLeft: negative ? `${50 - ratio / 2}%` : "50%", width: `${ratio / 2}%` }
            : { marginLeft: `${100 - ratio}%`, width: `${ratio}%` }
        }
      />
    </span>
  );
}

/** `searchParams`tan sıralamayı okur; bilinmeyen sütun ya da yön yok sayılır. */
export function parseSort(
  params: Record<string, string | string[] | undefined>,
  sortable: readonly string[],
  fallback?: SortState,
): SortState | undefined {
  const key = typeof params.sort === "string" ? params.sort : undefined;
  const dir = params.dir === "asc" || params.dir === "desc" ? params.dir : "desc";
  return key && sortable.includes(key) ? { key, dir } : fallback;
}

/**
 * Boş: değer yok ya da sayıya çevrilemedi (`Number("—")` → NaN). NaN
 * karşılaştırıcıyı tutarsız yapar ve yalnızca kendi satırını değil bütün
 * sütunun sırasını bozar.
 */
/** "Daire 10", "Daire 9"dan sonra gelir: metindeki sayılar sayı gibi sıralanır. */
const COLLATOR = new Intl.Collator("tr-TR", { numeric: true });

const isEmpty = (value: number | string | null | undefined) =>
  value === null || value === undefined || (typeof value === "number" && Number.isNaN(value));

/** Sunucuda sıralama. Boş değerler (NaN dahil) yönden bağımsız olarak SONA gider. */
export function sortRows<Row>(rows: readonly Row[], columns: readonly Column<Row>[], sort?: SortState): Row[] {
  const column = sort && columns.find((c) => c.key === sort.key);
  if (!sort || !column?.sortValue) return [...rows];
  const read = column.sortValue;
  const factor = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const x = read(a);
    const y = read(b);
    if (isEmpty(x)) return isEmpty(y) ? 0 : 1;
    if (isEmpty(y)) return -1;
    if (typeof x === "number" && typeof y === "number") return (x - y) * factor;
    return COLLATOR.compare(String(x), String(y)) * factor;
  });
}
