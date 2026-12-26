// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "../utils";

/**
 * Durum geçmişi şeridi: bir hizmetin son N günü, gün başına ince yuvarlak
 * bir çubuk. Üstte hizmetin adı ve "%99,98 Çalışma" özeti; çubuğun üstüne
 * gelince ya da oklarla gezince o günün tarihi, durumu ve kesinti süresi.
 * Durum sayfası, entegrasyon ayarı ve yönetim panosunun "sistem sağlığı"
 * satırı için. Canlı Karo turu.
 *
 * NE ZAMAN DEĞİL: tek anlık durum için `status-icon.tsx` / `badge.tsx`;
 * sürekli bir ölçünün (yanıt süresi) gidişi için `sparkline.tsx` ya da
 * `area-chart.tsx`; günlük YOĞUNLUK için `heatmap.tsx`.
 *
 * YALNIZ RENK DEĞİL, BOY VE DESEN DE: çalışan gün orta boy düz çubuk
 * (`success`), kesinti TAM boy (`danger`; sıranın üstüne çıkar, göz ilk onu
 * bulur), bakım orta boy ÇİZGİLİ (`warning`), veri olmayan gün kısa ve iz
 * renginde. Gri baskıda da dört durum ayrışır; altta isteğe lejant.
 *
 * YÜZDEYİ KİM HESAPLAR: `uptime` (0-1) verilirse o yazılır (izleme
 * sisteminin kendi sayısı her zaman daha doğrudur). Verilmezse günlerden
 * türetilir: 1 − toplam `downtimeMin` / (verisi olan gün × 1440). Planlı
 * bakım kesinti sayılmaz; `downtimeMin` taşımayan kesinti günü tam gün
 * sayılır. Yüzde AŞAĞI yuvarlanır: %99,996 "%100,00" diye yazılmaz.
 *
 * Tarih UTC'de biçimlenir (`YYYY-AA-GG`), sunucu ve istemci aynı metni
 * basar. Çubuklar esner (`flex-1`); 90 gün 320 px'e sığar.
 *
 * Etkileşim ve erişilebilirlik: şerit TEK odak durağı (90 sekme durağı
 * değil); ← → Home End ile gün gün gezilir, Esc balonu kapatır, seçilen
 * gün canlı bölgede okunur. Şeridin adı özeti taşır ("Ödeme API, son 90
 * gün, %99,98 çalışma, 2 kesinti"); kesinti ve bakım günleri ayrıca
 * `sr-only` listede. Balon `aria-hidden`. Giriş animasyonu yok.
 *
 *   <UptimeBar
 *     name="Ödeme API"
 *     legend
 *     days={[
 *       { date: "2026-12-21", status: "up" },
 *       { date: "2026-12-22", status: "down", downtimeMin: 18, note: "Ödeme yanıtları gecikti." },
 *       { date: "2026-12-23", status: "maintenance" },
 *       { date: "2026-12-24", status: "up" },
 *     ]}
 *   />
 */

export type UptimeStatus = "up" | "down" | "maintenance" | "none";

export type UptimeDay = {
  /** `YYYY-AA-GG`. */
  date: string;
  status: UptimeStatus;
  /** O gün toplam kesinti (dakika). */
  downtimeMin?: number;
  /** Kısa not: "Veritabanı Geçişi". */
  note?: string;
};

const STATUS_LABEL: Record<UptimeStatus, string> = { up: "Çalışıyor", down: "Kesinti", maintenance: "Bakım", none: "Veri Yok" };
const BAR: Record<UptimeStatus, string> = {
  up: "h-[68%] bg-success",
  down: "h-full bg-danger",
  maintenance: "uptime-bar-hatch h-[68%]",
  none: "h-[26%] bg-chart-track",
};
const DOT: Record<UptimeStatus, string> = { up: "bg-success", down: "bg-danger", maintenance: "uptime-bar-hatch", none: "bg-chart-track" };

const longDate = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long", timeZone: "UTC" });
const toUTC = (iso: string) => {
  const [y, mo, d] = iso.split("-").map(Number);
  return Date.UTC(y, mo - 1, d);
};
const dateText = (iso: string) => longDate.format(toUTC(iso));

/** 135 → "2 sa 15 dk". */
export function formatDowntime(min: number): string {
  const total = Math.max(0, Math.round(min));
  const h = Math.floor(total / 60);
  const mi = total % 60;
  return h ? (mi ? `${h} sa ${mi} dk` : `${h} sa`) : `${mi} dk`;
}

/** Günlerden çalışma oranı (0-1); verisi olan gün yoksa `null`. Saf. */
export function uptimeRatio(days: readonly UptimeDay[]): number | null {
  const known = days.filter((d) => d.status !== "none");
  if (known.length === 0) return null;
  const down = known.reduce((a, d) => a + (d.status === "down" ? (d.downtimeMin ?? 1440) : 0), 0);
  return Math.min(1, Math.max(0, 1 - down / (known.length * 1440)));
}

/** 0,99987 → "%99,98" (aşağı yuvarlar). */
export function formatUptime(ratio: number): string {
  const floored = Math.floor(ratio * 10000) / 100;
  return `%${floored.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function UptimeBar({
  name,
  days,
  uptime,
  uptimeLabel = "Çalışma",
  legend = false,
  action,
  className,
}: {
  /** Hizmetin adı: "Ödeme API". */
  name: string;
  /** Eskiden yeniye günler. */
  days: readonly UptimeDay[];
  /** Çalışma oranı (0-1); verilmezse günlerden türetilir. */
  uptime?: number;
  uptimeLabel?: string;
  /** Altta dört durumun lejantı. */
  legend?: boolean;
  /** Adın yanında: durum rozeti, "Ayrıntı" bağlantısı. */
  action?: ReactNode;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [tip, setTip] = useState<number | null>(null);
  const [live, setLive] = useState("");

  const n = days.length;
  const ratio = uptime ?? uptimeRatio(days);
  const percent = ratio === null ? null : formatUptime(ratio);
  const incidents = days.filter((d) => d.status === "down" || d.status === "maintenance");
  const downCount = days.filter((d) => d.status === "down").length;

  const describe = (d: UptimeDay) =>
    `${dateText(d.date)}: ${STATUS_LABEL[d.status]}` +
    (d.downtimeMin ? `, ${formatDowntime(d.downtimeMin)}${d.status === "maintenance" ? "" : " kesinti"}` : "") +
    (d.note ? `, ${d.note}` : "");

  function place(index: number) {
    const bar = strip.current?.querySelector<HTMLElement>(`[data-i="${index}"]`);
    const box = wrap.current?.getBoundingClientRect();
    if (!bar || !box) return;
    const r = bar.getBoundingClientRect();
    setActive(index);
    // Balon kabın içinde kalsın: merkez kenarlardan en az 96 px içeride.
    setTip(Math.min(Math.max(r.left + r.width / 2 - box.left, Math.min(96, box.width / 2)), Math.max(box.width - 96, box.width / 2)));
  }

  function onPointer(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const r = Math.min(0.9999, Math.max(0, (event.clientX - box.left) / box.width));
    place(Math.floor(r * n));
  }

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const map: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    let next: number | null = null;
    if (event.key in map) next = Math.min(n - 1, Math.max(0, (active ?? (map[event.key] > 0 ? n - 2 : n)) + map[event.key]));
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = n - 1;
    else if (event.key === "Escape") return setActive(null);
    if (next === null) return;
    event.preventDefault();
    place(next);
    setLive(describe(days[next]));
  }

  const current = active !== null ? days[active] : null;
  const summary =
    `${name}, son ${n} gün` + (percent ? `, ${percent} ${uptimeLabel.toLocaleLowerCase("tr-TR")}` : "") + `, ${downCount ? `${downCount} kesinti günü` : "kesinti yok"}`;

  if (n === 0) return null;

  return (
    <div ref={wrap} className={cn("relative w-full", className)}>
      <style href="ui-uptime-bar" precedence="default">{`
        .uptime-bar-hatch{background:repeating-linear-gradient(135deg,var(--warning) 0 2px,transparent 2px 4px);background-color:color-mix(in srgb,var(--warning) 30%,transparent)}
      `}</style>

      <div className="flex items-baseline justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-base font-medium text-strong">{name}</p>
          {action}
        </div>
        {percent ? (
          <p data-uptime className="shrink-0 text-small text-muted tabular-nums">
            <span className="font-semibold text-strong">{percent}</span> {uptimeLabel}
          </p>
        ) : null}
      </div>

      <div
        ref={strip}
        role="group"
        aria-label={`${summary}. Ok tuşlarıyla gün gün gezin`}
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        className="mt-2 flex h-11 touch-pan-y items-end gap-px rounded-sm select-none sm:gap-0.5"
      >
        {days.map((d, i) => (
          <span key={d.date} aria-hidden className="flex h-full min-w-px flex-1 items-end">
            <span
              data-i={i}
              data-status={d.status}
              className={cn("w-full rounded-full", BAR[d.status], active === i && "ring-2 ring-strong ring-offset-1 ring-offset-surface")}
            />
          </span>
        ))}
      </div>

      <div aria-hidden className="mt-1.5 flex justify-between text-micro text-muted">
        <span>{n} Gün Önce</span>
        <span>Bugün</span>
      </div>

      {legend ? (
        <ul aria-hidden className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-micro text-muted">
          {(["up", "down", "maintenance", "none"] as const).map((s) => (
            <li key={s} className="flex items-center gap-1.5">
              <span className={cn("h-2.5 w-1.5 rounded-full", DOT[s])} />
              {STATUS_LABEL[s]}
            </li>
          ))}
        </ul>
      ) : null}

      {incidents.length ? (
        <ul aria-label={`${name}: kesinti ve bakım günleri`} className="sr-only">
          {incidents.map((d) => (
            <li key={d.date}>{describe(d)}</li>
          ))}
        </ul>
      ) : null}

      {current && tip !== null ? (
        <div
          aria-hidden
          data-tip
          className="pointer-events-none absolute bottom-full z-20 w-max max-w-48 -translate-x-1/2 translate-y-6 rounded-md bg-overlay px-2.5 py-1.5 shadow-floating ring-1 ring-line"
          style={{ left: tip }}
        >
          <p className="flex items-center gap-1.5 text-small font-semibold text-strong">
            <span className={cn("h-2.5 w-1.5 shrink-0 rounded-full", DOT[current.status])} />
            {STATUS_LABEL[current.status]}
            {current.downtimeMin ? <span className="font-medium text-muted tabular-nums">· {formatDowntime(current.downtimeMin)}</span> : null}
          </p>
          <p className="text-micro text-muted">{dateText(current.date)}</p>
          {current.note ? <p className="text-micro text-body">{current.note}</p> : null}
        </div>
      ) : null}

      <p aria-live="polite" className="sr-only">
        {live}
      </p>
    </div>
  );
}
