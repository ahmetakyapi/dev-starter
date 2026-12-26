// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { ChevronRight, ExternalLink } from "lucide-react";
import { m, useReducedMotion } from "motion/react";
import { createContext, useContext, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { DUR, EASE } from "../variants";
import { cn } from "../utils";

/**
 * Yanıt içi kaynak işaretleri: asistanın cümlesinin ucunda küçük üst simge
 * numara (`<Cite n={1} />`), yanıtın altında katlanabilir "Kaynaklar (4)"
 * listesi (`<CitationList />`). İşaretin üstüne gelince ya da odaklanınca
 * kaynağın önizlemesi (başlık, alan adı, alıntı) açılır; basınca liste
 * açılır, ilgili kaynağa kaydırılır, bağlantısı odaklanır ve satır kısa
 * süre vurgulanır. Canlı Karo turu.
 *
 * NE ZAMAN: yanıt dış kaynağa (web araması, belge, bilgi tabanı) dayanıyorsa
 * ve okuyucu "bunu nereden biliyorsun" diye sorabilecekse. NE ZAMAN DEĞİL:
 * tek bir kaynak bağlantısı için düz bağlantı yeter; aracın ham çıktısını
 * göstermek için `tool-call.tsx`; dipnotlu uzun yazı için tarayıcının kendi
 * çapa bağlantıları.
 *
 * YAPI: `Citations` sağlayıcıdır (kaynak dizisi + açık/kapalı + vurgu);
 * içine metin (`Cite` işaretleriyle) ve `CitationList` konur. `n` 1'den
 * başlar ve `sources` dizisindeki SIRADIR.
 *
 * AKARKEN: kaynaklar diziye sırayla eklenebilir; yeni satır hafifçe belirir.
 * Kaynağı henüz gelmemiş işaret soluk durur ve basılamaz ("Kaynak 3
 * Bekleniyor"); kaynak gelince kendiliğinden etkinleşir.
 *
 * GÜVENLİK VE DÜRÜSTLÜK: bağlantılar `target="_blank" rel="noreferrer"`.
 * Alan adı adresten türetilir (`www.` atılır), elle de verilebilir
 * (`domain`). Bileşen kaynağı DOĞRULAMAZ: başlık, alıntı ve adres uygulamanın
 * verdiğidir; modelin uydurduğu adresi sunucuda ayıkla.
 *
 * Erişilebilirlik: işaret gerçek bir buton, adı "Kaynak 1: <başlık>";
 * önizleme `role="tooltip"` ve butona `aria-describedby` ile bağlı, Esc
 * ile kapanır, üstüne gelinebilir (WCAG 1.4.13). Liste başlığı
 * `aria-expanded`; liste `ol`. Küçük işaretin dokunma alanı görünmez
 * çerçeveyle 44 px'e büyür. Hareketi azaltan kullanıcıda kaydırma ve
 * belirme anında; vurgu renk + kalın kenarlıkla (yalnız renk değil).
 *
 *   <Citations
 *     sources={[
 *       { title: "Teslimat Koşulları", url: "https://ornek.com/teslimat", quote: "Siparişler iki iş günü içinde kargoya verilir." },
 *       { title: "İade Politikası", url: "https://ornek.com/iade" },
 *     ]}
 *   >
 *     <p>Kargo süresi iki iş günüdür <Cite n={1} />, iade süresi on dört gündür <Cite n={2} />.</p>
 *     <CitationList />
 *   </Citations>
 */

export type CitationSource = {
  title: string;
  url: string;
  /** Verilmezse adresten türetilir. */
  domain?: string;
  /** Kaynaktan kısa alıntı (önizlemede ve listede). */
  quote?: string;
};

type Ctx = {
  sources: readonly CitationSource[];
  open: boolean;
  setOpen: (open: boolean) => void;
  flash: number | null;
  jump: (n: number) => void;
  id: string;
};

const CitationsContext = createContext<Ctx | null>(null);

function useCitations(part: string): Ctx {
  const ctx = useContext(CitationsContext);
  if (!ctx) throw new Error(`${part}, <Citations> içinde kullanılmalı.`);
  return ctx;
}

/** "https://www.ornek.example/yol" → "ornek.example". Geçersiz adreste boş. */
export function citationDomain(source: CitationSource): string {
  if (source.domain) return source.domain;
  try {
    return new URL(source.url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function Citations({
  sources,
  defaultOpen = false,
  children,
  className,
}: {
  /** Sıralı kaynaklar; `Cite n` bu dizideki sıradır (1'den başlar). Akarken büyüyebilir. */
  sources: readonly CitationSource[];
  /** Liste açık başlasın mı. */
  defaultOpen?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [flash, setFlash] = useState<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  function jump(n: number) {
    setOpen(true);
    setFlash(n);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFlash(null), 1800);
    // Liste bu olayın sonunda açılmış olur; odak ve kaydırma bir kare sonra.
    window.requestAnimationFrame(() => {
      const row = root.current?.querySelector<HTMLElement>(`[data-source="${n}"]`);
      if (!row) return;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      row.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
      row.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    });
  }

  return (
    <CitationsContext.Provider value={{ sources, open, setOpen, flash, jump, id }}>
      <div ref={root} className={cn("min-w-0", className)}>
        {children}
      </div>
    </CitationsContext.Provider>
  );
}

type Align = "center" | "start" | "end";

export function Cite({ n, className }: { /** Kaynağın sırası, 1'den. */ n: number; className?: string }) {
  const { sources, jump, id } = useCitations("Cite");
  const source = sources[n - 1];
  const [shown, setShown] = useState(false);
  const [align, setAlign] = useState<Align>("center");
  const tipId = `${id}-tip-${n}`;

  function show(target: HTMLElement) {
    // Önizleme 16 rem: kenara yakın işarette pencereden taşmasın.
    const r = target.getBoundingClientRect();
    const center = r.left + r.width / 2;
    setAlign(center < 148 ? "start" : center > window.innerWidth - 148 ? "end" : "center");
    setShown(true);
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === "Escape" && shown) {
      event.stopPropagation();
      setShown(false);
    }
  }

  const mark =
    "relative inline-grid h-4 min-w-4 place-items-center rounded-sm px-1 align-baseline text-micro leading-none font-semibold tabular-nums before:absolute before:-inset-3.5 before:content-[''] pointer-fine:before:hidden";

  if (!source) {
    return (
      <sup className={cn("mx-0.5", className)}>
        <span className={cn(mark, "bg-surface-raised text-muted before:hidden")}>
          <span aria-hidden>{n}</span>
          <span className="sr-only">{`Kaynak ${n} Bekleniyor`}</span>
        </span>
      </sup>
    );
  }

  const domain = citationDomain(source);

  return (
    <sup className={cn("relative mx-0.5", className)} onPointerEnter={(e) => e.pointerType === "mouse" && show(e.currentTarget)} onPointerLeave={() => setShown(false)}>
      <button
        type="button"
        data-cite={n}
        aria-describedby={shown ? tipId : undefined}
        onClick={() => {
          setShown(false);
          jump(n);
        }}
        onFocus={(e) => show(e.currentTarget)}
        onBlur={() => setShown(false)}
        onKeyDown={onKey}
        className={cn(mark, "bg-overlay text-primary-ink ring-1 ring-primary/30 transition-colors hover:bg-primary hover:text-on-primary")}
      >
        <span aria-hidden>{n}</span>
        <span className="sr-only">{`Kaynak ${n}: ${source.title}`}</span>
      </button>
      {shown ? (
        <span
          id={tipId}
          role="tooltip"
          className={cn(
            "absolute top-full z-30 block w-64 pt-1.5 text-left font-sans text-small leading-normal font-normal tracking-normal whitespace-normal",
            align === "center" && "left-1/2 -translate-x-1/2",
            align === "start" && "-left-2",
            align === "end" && "-right-2",
          )}
        >
          <span className="block rounded-lg bg-overlay p-3 shadow-floating ring-1 ring-line">
            <span className="block font-semibold text-strong">{source.title}</span>
            {domain ? <span className="mt-0.5 block text-micro text-muted">{domain}</span> : null}
            {source.quote ? <span className="mt-1.5 block border-l border-line-strong pl-2 text-body">{source.quote}</span> : null}
          </span>
        </span>
      ) : null}
    </sup>
  );
}

export function CitationList({
  label = "Kaynaklar",
  className,
}: {
  /** Başlık; sayı kendiliğinden eklenir: "Kaynaklar (4)". */
  label?: string;
  className?: string;
}) {
  const { sources, open, setOpen, flash, id } = useCitations("CitationList");
  const reduce = useReducedMotion();
  if (sources.length === 0) return null;

  return (
    <div className={cn("mt-3", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => setOpen(!open)}
        className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-small font-medium text-body transition-colors hover:text-strong"
      >
        <ChevronRight aria-hidden className={cn("size-3.5 transition-[rotate] duration-200", open && "rotate-90")} />
        {label} <span className="tabular-nums">({sources.length})</span>
      </button>
      <ol id={`${id}-list`} hidden={!open} className="mt-1 grid gap-1.5">
        {sources.map((source, i) => {
          const n = i + 1;
          const domain = citationDomain(source);
          const lit = flash === n;
          return (
            <m.li
              key={source.url + i}
              data-source={n}
              data-flash={lit ? "" : undefined}
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: DUR.base, ease: EASE }}
              className={cn(
                "grid scroll-m-4 grid-cols-[1.5rem_minmax(0,1fr)] gap-x-2 rounded-lg border px-3 py-2 transition-colors duration-300",
                lit ? "border-primary bg-primary-wash" : "border-line-soft bg-surface",
              )}
            >
              <span aria-hidden className="grid h-5 min-w-5 place-items-center self-start rounded-sm bg-overlay text-micro font-semibold text-strong tabular-nums shadow-raised">
                {n}
              </span>
              <div className="min-w-0">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="relative inline-flex min-h-6 max-w-full items-center gap-1 rounded-sm before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-[''] pointer-fine:before:hidden text-small font-medium text-strong underline-offset-2 hover:underline"
                >
                  <span className="truncate">{source.title}</span>
                  <ExternalLink aria-hidden className="size-3 shrink-0 text-muted" />
                  <span className="sr-only">(yeni sekmede açılır)</span>
                </a>
                {domain ? <p className="text-micro text-muted">{domain}</p> : null}
                {source.quote ? <p className="mt-1 text-small text-body">{source.quote}</p> : null}
              </div>
            </m.li>
          );
        })}
      </ol>
    </div>
  );
}
