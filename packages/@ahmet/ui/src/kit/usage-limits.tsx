// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { ArrowRight, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * Kullanım limitleri: planın kayan pencereli kotaları. Her pencere bir satır:
 * ad ("5 Saatlik Limit", "Haftalık · Bütün Modeller"), ne zaman sıfırlanacağı
 * ("Sıfırlanma: 2 sa 46 dk sonra"), kullanım yüzdesi ve ince bir çubuk.
 * Üstte isteğe bağlı yuva (`children`): genellikle `context-meter` ya da
 * başka bir bütçe satırı. Ajan Panosu turu.
 *
 * NE ZAMAN: ajan ya da yapay zeka ürünlerinde planın SÜREYLE yenilenen
 * limitleri (saatlik, günlük, haftalık); kullanıcı "ne kadar kaldı, ne zaman
 * açılır" sorusunu sormadan görsün. Hesap menüsü, ayarlar, yazma alanının
 * üstünde açılan bilgi yüzeyi.
 * NE ZAMAN DEĞİL: tek bir sohbetin bağlam penceresi için `context-meter`;
 * yenilenmeyen depolama ya da koltuk kotası için `meter`; bir işlemin
 * kotaya EKLEDİĞİ için `impact-bar`.
 *
 * SAYILARI UYGULAMA VERİR: `used` 0-1 arası oran, sağlayıcının bildirdiği.
 * Yüzde aşağı yuvarlanır (%99,6 "%100" yazılmasın). Sıfırlanma `resetsAt`ten
 * hesaplanır: 24 saatten yakınsa "2 sa 46 dk sonra", uzaksa "Sal 15.00".
 * Sunucuda çizildiği için `now` verilebilir (hikaye, test, önbellek); yoksa
 * çizim anı.
 *
 * EŞİKLER: %80'de `warning`, %100'de `danger`. Renk tek işaret değil:
 * eşikte satıra uyarı ikonu ve durum metni ("Limite Yaklaşıldı", "Limit
 * Doldu") eklenir, aynı metin `aria-valuetext`e de yazılır.
 *
 * Yükseklik içerik kadar (`h-fit`); yan sütunla eşit boy gerekiyorsa
 * `className="h-full"`: beyaz karo kuyuyu doldurur, altta gri boşluk kalmaz.
 *
 * Sunucu bileşeni, JavaScript indirmez. Erişilebilirlik: `section` + başlık
 * düzeyi (`headingLevel`), satırlar `ul`; her çubuk `role="meter"`
 * (`aria-valuetext` "%38, Sıfırlanma: 2 sa 46 dk sonra"). `href` verilirse
 * başlık satırı "Planı Gör" bağlantısı olur (44 px).
 *
 *   <UsageLimits
 *     plan="Pro"
 *     windows={[
 *       { label: "5 Saatlik Limit", used: 0.38, resetText: "2 sa 46 dk sonra" },
 *       { label: "Haftalık · Bütün Modeller", used: 0.83, resetText: "Salı günü sıfırlanır" },
 *     ]}
 *   />
 */

export type UsageWindow = {
  /** Title Case: "5 Saatlik Limit". */
  label: string;
  /** 0-1 arası oran. */
  used: number;
  resetsAt?: Date | string | number;
  /** Hazır metin; verilirse `resetsAt`in yerine yazılır. */
  resetText?: string;
};

type Level = "ok" | "warn" | "danger";
const FILL: Record<Level, string> = { ok: "bg-primary", warn: "bg-warning", danger: "bg-danger" };
const INK: Record<Level, string> = { ok: "text-strong", warn: "text-warning", danger: "text-danger" };

const day = new Intl.DateTimeFormat("tr-TR", { weekday: "short" });
const clock = new Intl.DateTimeFormat("tr-TR", { hour: "2-digit", minute: "2-digit" });

/** `now` yoksa çizim anı (sunucuda istek anı). */
function resetOf(w: UsageWindow, now: number | undefined) {
  if (w.resetText) return w.resetText;
  if (w.resetsAt === undefined) return null;
  const at = new Date(w.resetsAt);
  const diff = at.getTime() - (now ?? Date.now());
  if (Number.isNaN(diff)) return null;
  if (diff <= 0) return "Sıfırlanma: Şimdi";
  if (diff < 24 * 3600_000) {
    const h = Math.floor(diff / 3600_000);
    const m = Math.max(1, Math.floor((diff % 3600_000) / 60_000));
    return `Sıfırlanma: ${h > 0 ? `${h} sa ` : ""}${m} dk sonra`;
  }
  // "15:00" yerine Türkçe yazımda saat noktayla.
  return `Sıfırlanma: ${day.format(at)} ${clock.format(at).replace(":", ".")}`;
}

export function UsageLimits({
  windows,
  title = "Plan Kullanım Limitleri",
  plan,
  href,
  linkLabel = "Planı Gör",
  now,
  thresholds = { warn: 0.8, danger: 1 },
  statusText = { warn: "Limite Yaklaşıldı", danger: "Limit Doldu" },
  headingLevel = 3,
  children,
  className,
}: {
  windows: readonly UsageWindow[];
  title?: string;
  /** Başlığın yanında: "Pro", "Ekip". */
  plan?: string;
  /** Plan ya da faturalama sayfası. */
  href?: string;
  linkLabel?: string;
  /** Sıfırlanma hesabının "şimdi"si (ms ya da Date). */
  now?: Date | number;
  thresholds?: { warn: number; danger: number };
  statusText?: { warn: string; danger: string };
  headingLevel?: 2 | 3 | 4;
  /** Satırların üstündeki yuva: `context-meter`, bütçe satırı. */
  children?: ReactNode;
  className?: string;
}) {
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const at = now === undefined ? undefined : new Date(now).getTime();

  const head = (
    <>
      <Heading className="text-small font-medium text-body">
        {title}
        {plan ? <span className="text-muted"> · {plan}</span> : null}
      </Heading>
      {href ? (
        <>
          <span className="sr-only">{linkLabel}</span>
          <ArrowRight aria-hidden strokeWidth={2} className="size-4 text-muted transition-transform group-hover:translate-x-0.5" />
        </>
      ) : null}
    </>
  );

  return (
    <section className={cn("flex h-fit w-full max-w-md flex-col rounded-xl bg-surface p-1.5 text-body", className)}>
      {children ? <div className="mb-1.5 flex flex-wrap items-center gap-2">{children}</div> : null}
      <div className="flex-1 rounded-lg bg-overlay px-3 pb-3 pt-1 shadow-raised">
        {href ? (
          <a
            href={href}
            className="group -mx-1.5 flex min-h-11 items-center justify-between gap-2 rounded-md px-1.5 transition-colors hover:bg-surface"
          >
            {head}
          </a>
        ) : (
          <div className="flex min-h-11 items-center justify-between gap-2">{head}</div>
        )}

        <ul className="grid gap-3.5">
          {windows.map((w) => {
            const ratio = Math.min(1, Math.max(0, w.used));
            const level: Level = ratio >= thresholds.danger ? "danger" : ratio >= thresholds.warn ? "warn" : "ok";
            const percent = Math.floor(ratio * 100);
            const reset = resetOf(w, at);
            const status = level === "ok" ? null : statusText[level];
            const valueText = [`%${percent}`, status, reset].filter(Boolean).join(", ");
            return (
              <li key={w.label} className="grid gap-1.5">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-small font-medium text-strong">{w.label}</span>
                  {status ? (
                    <span className={cn("inline-flex items-center gap-1 text-micro font-medium", INK[level])}>
                      <TriangleAlert aria-hidden strokeWidth={2} className="size-3.5" />
                      {status}
                    </span>
                  ) : null}
                  <span className="ml-auto flex items-baseline gap-3">
                    {/* A clock time is written in the server's zone first: not an error. */}
                    {reset ? <span suppressHydrationWarning className="text-micro text-muted">{reset}</span> : null}
                    <span className={cn("min-w-[3ch] text-right text-small font-medium tabular-nums", INK[level])}>%{percent}</span>
                  </span>
                </div>
                <div
                  role="meter"
                  aria-label={w.label}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                  aria-valuetext={valueText}
                  className="h-1.5 overflow-hidden rounded-full bg-chart-track"
                >
                  <div
                    className={cn("h-full rounded-full transition-[width] duration-500", FILL[level])} /* davranis-ok: yuvarlak uçlu dolgu ölçekte ezilir; değer değişince bir kez */
                    style={{ width: `${ratio > 0 ? Math.max(ratio * 100, 1.5) : 0}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
