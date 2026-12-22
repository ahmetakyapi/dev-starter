// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { AlertCircle, ChevronDown, FileText, Globe, Search } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { TextShimmer } from "./text-shimmer";
import { cn } from "../utils";

/**
 * Arama izi: ajanın araştırırken NEREYE baktığının kaydı. Başlıkta "3 arama
 * yapıldı", altında ince bir raya dizilmiş sorgular: her satırda sorgu,
 * nerede arandığı (çip: "Web", "Forum", "Belgeler"), sonuç sayısı ve o
 * aramanın açtığı kaynakların üst üste binen site işaretleri. Süren satırın
 * sorgusu parıldar, altta "Çalışıyor 7,6 sn" sayar. Kaynak: Ajan Panosu turu
 * (yalnız davranış ve yapı; kod, metin, görsel alınmadı).
 *
 * NE ZAMAN: araştırma yapan ajan, "kaynaklarını göster" isteyen kullanıcı,
 * yanıtın arkasındaki aramaları denetlemek. Yanıt yazılırken üstte açık,
 * bitince kapatılabilir bir kayıt olarak kalır.
 * NE ZAMAN DEĞİL: tek bir araç çağrısının girdisi ve çıktısı için
 * `tool-call`; yanıttaki cümlenin hangi kaynağa dayandığı için `citations`;
 * ajanın planı (yapılacaklar) için `agent-plan`. Bu bileşen "ne arandı"yı
 * gösterir, "ne yapılacak"ı değil.
 *
 * SAYILARI UYGULAMA VERİR: sonuç sayısı ve kaynaklar aramayı yapan aracın
 * bildirdiğidir; bileşen tahmin etmez. `startedAt` verilirse süre saniyede
 * bir kendiliğinden ilerler; iş bitince `elapsed` (saniye) sabitlenir.
 *
 * SİTE İŞARETİ: favicon indirmek yerine alan adının ilk harfi beyaz bir
 * pulun üstünde; harfin rengi alan adından türetilir (aynı site her yerde
 * aynı renk). İşaretler süs (`aria-hidden`); aynı bilgi "Kaynaklar"
 * listesinde metin ve bağlantıdır.
 *
 * Erişilebilirlik: `section` + başlık butonu (`aria-expanded`), sorgular
 * `ol`. Süren arama `role="status"` bölgesinde bir kez okunur ("Aranıyor:
 * …"); her saniye sayan süre okunmaz (`aria-hidden`), bitişte toplam süre
 * okunur. Durum renkle değil ikon ve metinle de yazılır. Butonlar 44 px
 * (ince imleçte 32). Hareketi azaltan kullanıcıda parıltı düz metindir
 * (`text-shimmer`).
 *
 *   <SearchTrail status="running" startedAt={t0} steps={[
 *     { id: "1", query: "ekipler bileşen kütüphanesine ne öder", where: "Web",
 *       count: 5, status: "done", sources: [{ title: "Fiyat Rehberi", domain: "ornek.dev" }] },
 *     { id: "2", query: "tasarım sistemi fiyatlandırma", where: "Forum", status: "running" },
 *   ]} />
 */

export type SearchSource = { title: string; domain: string; href?: string };

export type SearchStep = {
  id: string;
  query: string;
  /** Nerede arandı: "Web", "Forum", "Belgeler". Verilmezse çip çizilmez. */
  where?: string;
  /** `search` (varsayılan) sorgu, `read` bir sayfanın okunması. */
  kind?: "search" | "read";
  count?: number;
  /** Sayının birimi: "sonuç", "gönderi", "sayfa". */
  unit?: string;
  sources?: readonly SearchSource[];
  status: "done" | "running" | "error";
};

// Renk zeminde soluk yıkama, harf `text-strong`: 11 px harf seri renginde AA tutmuyordu (2,15:1).
// Yıkama `bg-overlay`in ÜSTÜNE katman olarak çizilir; üst üste binen karolar birbirini göstermez.
const MARK = [
  "from-chart-1/20 to-chart-1/20",
  "from-chart-2/20 to-chart-2/20",
  "from-chart-3/20 to-chart-3/20",
  "from-chart-4/20 to-chart-4/20",
  "from-chart-5/20 to-chart-5/20",
  "from-chart-6/20 to-chart-6/20",
] as const;

function markOf(domain: string) {
  let h = 0;
  for (const ch of domain) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return MARK[h % MARK.length];
}

const seconds = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("tr-TR");

function SiteMarks({ sources, max = 5 }: { sources: readonly SearchSource[]; max?: number }) {
  const shown = sources.slice(0, max);
  const rest = sources.length - shown.length;
  return (
    <span aria-hidden className="flex items-center -space-x-1">
      {shown.map((s, i) => (
        <span
          key={`${s.domain}-${i}`}
          className={cn(
            "inline-grid size-5 place-items-center rounded-full bg-overlay bg-linear-to-b text-micro font-semibold uppercase leading-none text-strong shadow-raised ring-1 ring-line",
            markOf(s.domain),
          )}
        >
          {s.domain.replace(/^www\./, "").charAt(0)}
        </span>
      ))}
      {rest > 0 ? (
        <span className="inline-grid h-5 min-w-5 place-items-center rounded-full bg-overlay px-1 text-micro font-semibold leading-none text-body shadow-raised ring-1 ring-line">
          +{rest}
        </span>
      ) : null}
    </span>
  );
}

function StepRow({ step }: { step: SearchStep }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const running = step.status === "running";
  const failed = step.status === "error";
  const Icon = failed ? AlertCircle : step.kind === "read" ? FileText : step.where ? Globe : Search;
  const verb = step.kind === "read" ? (running ? "Okunuyor" : "Okundu") : running ? "Aranıyor" : "Arandı";
  const sources = step.sources ?? [];

  return (
    <li className="relative pl-7">
      <span
        aria-hidden
        className={cn(
          "absolute left-0 top-1.5 grid size-5 place-items-center rounded-full bg-overlay [&_svg]:size-3.5",
          failed ? "text-danger" : running ? "text-primary" : "text-muted",
        )}
      >
        <Icon strokeWidth={2} />
      </span>
      <div className="flex min-h-8 flex-wrap items-center gap-x-2 gap-y-1 py-1">
        <span className="sr-only">{failed ? "Başarısız: " : `${verb}: `}</span>
        {step.where ? (
          <span className="rounded-md bg-surface px-1.5 py-0.5 text-micro font-medium text-body">{step.where}</span>
        ) : null}
        <span className="min-w-0 flex-1 basis-40 text-small text-strong">
          {running ? <TextShimmer duration={2.6}>{step.query}</TextShimmer> : step.query}
        </span>
        {typeof step.count === "number" ? (
          <span className="shrink-0 text-micro tabular-nums text-muted">
            {integer.format(step.count)} {step.unit ?? "sonuç"}
          </span>
        ) : failed ? (
          <span className="shrink-0 text-micro text-danger">Yanıt Alınamadı</span>
        ) : null}
      </div>
      {sources.length > 0 ? (
        <div className="pb-1">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-sources`}
            onClick={() => setOpen((v) => !v)}
            className="-ml-1.5 inline-flex min-h-11 items-center gap-2 rounded-md px-1.5 text-micro font-medium text-body transition-colors hover:bg-surface hover:text-strong pointer-fine:min-h-7"
          >
            Kaynaklar
            <SiteMarks sources={sources} />
            <span className="sr-only">({sources.length})</span>
            <ChevronDown aria-hidden strokeWidth={2} className={cn("size-3.5 text-muted transition-transform", open && "rotate-180")} />
          </button>
          {open ? (
            <ul id={`${id}-sources`} className="mt-1 grid gap-1 border-l border-line-soft pl-3">
              {sources.map((s, i) => (
                <li key={`${s.domain}-${i}`} className="flex min-w-0 items-baseline gap-2 text-small">
                  {s.href ? (
                    <a href={s.href} target="_blank" rel="noreferrer" className="truncate text-strong underline-offset-2 hover:underline">
                      {s.title}
                    </a>
                  ) : (
                    <span className="truncate text-strong">{s.title}</span>
                  )}
                  <span className="shrink-0 text-micro text-muted">{s.domain}</span>
                </li>
              ))}
            </ul>
          ) : (
            <span id={`${id}-sources`} hidden />
          )}
        </div>
      ) : null}
    </li>
  );
}

export function SearchTrail({
  steps,
  status,
  startedAt,
  elapsed,
  title,
  workingLabel = "Çalışıyor",
  doneLabel = "Tamamlandı",
  defaultOpen = true,
  className,
}: {
  steps: readonly SearchStep[];
  /** Bütün kaydın durumu; satırlar kendi durumunu taşır. */
  status: "running" | "done";
  /** Başlangıç zamanı (ms, `Date.now()`); verilirse süre kendisi sayar. */
  startedAt?: number;
  /** Sabit süre (saniye); bitişte uygulama verir. */
  elapsed?: number;
  /** Verilmezse "3 arama yapıldı". */
  title?: string;
  workingLabel?: string;
  doneLabel?: string;
  defaultOpen?: boolean;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [now, setNow] = useState<number | null>(null);
  const running = status === "running";

  useEffect(() => {
    if (!running || startedAt === undefined) return;
    const t = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(t);
  }, [running, startedAt]);

  const searches = steps.filter((s) => s.kind !== "read").length;
  const heading = title ?? (running ? "Aranıyor" : `${searches} arama yapıldı`);
  const time =
    elapsed !== undefined ? elapsed : startedAt !== undefined && now !== null ? Math.max(0, (now - startedAt) / 1000) : undefined;
  const current = steps.find((s) => s.status === "running");

  return (
    <section aria-labelledby={`${id}-title`} className={cn("w-full text-body", className)}>
      <button
        type="button"
        id={`${id}-title`}
        aria-expanded={open}
        aria-controls={`${id}-list`}
        onClick={() => setOpen((v) => !v)}
        className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-small font-medium text-body transition-colors hover:bg-surface hover:text-strong pointer-fine:min-h-8"
      >
        <Search aria-hidden strokeWidth={2} className="size-4 text-muted" />
        {heading}
        <ChevronDown aria-hidden strokeWidth={2} className={cn("size-3.5 text-muted transition-transform", !open && "-rotate-90")} />
      </button>

      <div id={`${id}-list`} hidden={!open}>
        <ol className="relative mt-1 grid gap-0.5 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-px before:bg-line">
          {steps.map((step) => (
            <StepRow key={step.id} step={step} />
          ))}
        </ol>
      </div>

      <p className="mt-1 flex min-h-7 items-center gap-2 pl-7 text-micro text-muted">
        {running ? <TextShimmer duration={3.4}>{workingLabel}</TextShimmer> : <span>{doneLabel}</span>}
        {time !== undefined ? (
          <span aria-hidden className="font-mono tabular-nums">
            {seconds.format(time)} sn
          </span>
        ) : null}
      </p>
      <span role="status" className="sr-only">
        {running
          ? current
            ? `${current.kind === "read" ? "Okunuyor" : "Aranıyor"}: ${current.query}`
            : workingLabel
          : `${doneLabel}${time !== undefined ? `, ${seconds.format(time)} saniye` : ""}`}
      </span>
    </section>
  );
}
