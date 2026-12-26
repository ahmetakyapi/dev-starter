import { Check } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Kurulum anlatısının görsel parçaları: bileşen belgesindeki "Kurulum ve
 * Kullanım" ile Başlangıç'taki "Başka Projeye Ekleme" aynı dili konuşsun.
 *
 *   PathPicker  · yol kartları (büyük ikon karosu, ad, süre, rozet). Sekme
 *                 listesi gibi davranır: ok tuşları seçer, Tab panele geçer.
 *   Timeline    · numaralı adımlar dikey çizgiyle bağlı. `aside` verilirse
 *                 geniş ekranda adımın kodu sağda, metin solda: iki kolon
 *                 içerikle dengelenir, boş kart kalmaz (30 Kasım 2026: üç
 *                 eşit kartta kod alta yaslanınca ortada boşluk kalıyordu).
 *   IconTile    · ufuk degradeli ikon karosu.
 *   HorizonBand · bölüm başı: ufuk zemini, ikon, başlık, künye çipleri.
 */

export type Horizon = "sunrise" | "midnight" | "faraday" | "dusk" | "fjord" | "lavender" | "dune" | "deep-sea";

const BG: Record<Horizon, string> = {
  sunrise: "bg-horizon-sunrise text-horizon-light",
  midnight: "bg-horizon-midnight text-horizon-light",
  faraday: "bg-horizon-faraday text-horizon-dark",
  dusk: "bg-horizon-dusk text-horizon-light",
  fjord: "bg-horizon-fjord text-horizon-light",
  lavender: "bg-horizon-lavender text-horizon-light",
  dune: "bg-horizon-dune text-horizon-light",
  "deep-sea": "bg-horizon-deep-sea text-horizon-light",
};

export function horizonClass(h: Horizon) {
  return BG[h];
}

export function IconTile({ horizon, children, size = "md", className }: { horizon: Horizon; children: ReactNode; size?: "sm" | "md" | "lg"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center shadow-raised ring-1 ring-line-soft [background-size:100%_260%] [background-position:0_8%]",
        BG[horizon],
        size === "sm" && "size-8 rounded-lg [&_svg]:size-4",
        size === "md" && "size-11 rounded-xl [&_svg]:size-5",
        size === "lg" && "size-14 rounded-2xl [&_svg]:size-6",
        className,
      )}
    >
      {children}
    </span>
  );
}

export type PathItem = {
  value: string;
  title: string;
  description: ReactNode;
  icon: ReactNode;
  horizon: Horizon;
  meta?: string;
  badge?: string;
  panel: ReactNode;
};

export function PathPicker({ items, label, columns = 3 }: { items: PathItem[]; label: string; columns?: 3 | 5 }) {
  const id = useId();
  const [active, setActive] = useState(items[0].value);
  const refs = useRef(new Map<string, HTMLButtonElement>());

  function onKeyDown(event: KeyboardEvent) {
    const i = items.findIndex((it) => it.value === active);
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown" ? items[(i + 1) % items.length]
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? items[(i - 1 + items.length) % items.length]
      : event.key === "Home" ? items[0]
      : event.key === "End" ? items[items.length - 1]
      : null;
    if (!next) return;
    event.preventDefault();
    setActive(next.value);
    refs.current.get(next.value)?.focus();
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn("grid gap-2 sm:gap-3", columns === 3 ? "sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5")}
      >
        {items.map((it) => {
          const selected = it.value === active;
          return (
            <button
              key={it.value}
              ref={(node) => {
                if (node) refs.current.set(it.value, node);
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${it.value}`}
              aria-selected={selected}
              aria-controls={`${id}-panel-${it.value}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(it.value)}
              className={cn(
                "group relative flex min-w-0 items-center gap-3 rounded-2xl p-3 pr-10 text-left transition-[background-color,box-shadow,translate] duration-200 sm:flex-col sm:items-start sm:p-4",
                selected
                  ? "bg-overlay shadow-floating ring-2 ring-primary"
                  : "bg-overlay/60 shadow-raised ring-1 ring-line-soft hover:-translate-y-0.5 hover:bg-overlay hover:shadow-floating",
              )}
            >
              <IconTile horizon={it.horizon}>{it.icon}</IconTile>
              <span className="grid min-w-0 flex-1 gap-1">
                <span className="text-base font-semibold text-strong">{it.title}</span>
                <span className="text-small text-body">{it.description}</span>
              </span>
              {it.meta ? <span className="mt-auto hidden font-mono text-micro text-muted sm:block">{it.meta}</span> : null}
              <span className="absolute top-3 right-3">
                {selected ? (
                  <span aria-hidden className="grid size-6 place-items-center rounded-full bg-primary text-on-primary">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                ) : it.badge ? (
                  <span className="hidden rounded-full bg-primary-wash px-2 py-0.5 text-micro font-medium text-primary-ink sm:inline">{it.badge}</span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
      {items.map((it) => (
        <div
          key={it.value}
          role="tabpanel"
          id={`${id}-panel-${it.value}`}
          aria-labelledby={`${id}-tab-${it.value}`}
          hidden={it.value !== active}
          tabIndex={0}
          className="mt-6 focus-visible:outline-offset-4"
        >
          {it.panel}
        </div>
      ))}
    </div>
  );
}

export type TimelineStep = { title: ReactNode; icon?: ReactNode; body?: ReactNode; aside?: ReactNode };

/** Dikey adımlar. `split`: geniş ekranda metin solda, `aside` (kod) sağda. */
export function Timeline({ steps, split = false }: { steps: TimelineStep[]; split?: boolean }) {
  return (
    <ol className="grid">
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <li key={i} className="relative grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4">
            {!last ? <span aria-hidden className="absolute top-10 bottom-1 left-[1.0625rem] w-px bg-line" /> : null}
            <span
              aria-hidden
              className="relative z-10 grid size-9 place-items-center rounded-full bg-overlay font-mono text-small font-semibold text-strong shadow-raised ring-1 ring-line-soft [&_svg]:size-4"
            >
              {s.icon ?? i + 1}
            </span>
            <div
              className={cn(
                "min-w-0",
                last ? "pb-1" : "pb-8",
                split && s.aside ? "grid gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-8" : "grid gap-3",
              )}
            >
              <div className="min-w-0 pt-1.5">
                <p className="text-small font-medium text-muted tabular-nums">Adım {i + 1}</p>
                <h4 className="mt-0.5 text-title font-semibold tracking-[-0.01em] text-strong">{s.title}</h4>
                {s.body ? <div className="mt-2 grid gap-3 text-base text-body [&_p]:max-w-[62ch]">{s.body}</div> : null}
              </div>
              {s.aside ? <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 self-start">{s.aside}</div> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Bölüm başı: ufuk zemini üstünde ikon, başlık, açıklama ve künye çipleri. */
export function HorizonBand({
  id,
  horizon,
  icon,
  eyebrow,
  title,
  lead,
  chips,
}: {
  id?: string;
  horizon: Horizon;
  icon: ReactNode;
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  chips?: { icon: ReactNode; label: ReactNode }[];
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl px-5 pt-6 pb-16 sm:px-8 sm:pt-8 sm:pb-20", BG[horizon])}>
      <div className="flex items-start gap-4">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-horizon-light/15 ring-1 ring-horizon-light/25 backdrop-blur-sm [&_svg]:size-6">
          {icon}
        </span>
        <div className="min-w-0">
          {eyebrow ? <p className="font-mono text-small opacity-80">{eyebrow}</p> : null}
          <h2 id={id} className="scroll-mt-6 text-heading font-semibold tracking-[-0.02em] text-inherit">
            {title}
          </h2>
          {lead ? <p className="mt-2 max-w-[60ch] text-base opacity-90">{lead}</p> : null}
        </div>
      </div>
      {chips?.length ? (
        <ul className="mt-5 flex flex-wrap gap-2">
          {chips.map((c, i) => (
            <li key={i} className="inline-flex items-center gap-1.5 rounded-full bg-horizon-light/15 px-3 py-1 text-small font-medium ring-1 ring-horizon-light/20 backdrop-blur-sm [&_svg]:size-3.5">
              {c.icon}
              {c.label}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
