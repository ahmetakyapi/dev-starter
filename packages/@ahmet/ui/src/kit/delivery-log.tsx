// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Check, RotateCw, TriangleAlert } from "lucide-react";
import { useId, useState } from "react";
import { Spinner } from "./spinner";
import { cn } from "../utils";

/**
 * Teslimat kaydı: webhook, e-posta, dış sisteme giden olaylar ulaştı mı? Üstte
 * son 24 saatin trafiği (düşenler kırmızı), altta son denemeler; düşen satır
 * yerinde yeniden gönderilir.
 *
 * NE ZAMAN DEĞİL: hizmet ayakta mı sorusu `uptime-bar.tsx`; insanların yaptığı
 * işler `audit-log.tsx`; dosya yükleme `file-dropzone.tsx`.
 *
 * ÖNCE SONUÇ: başlıkta "368 olayın 3'ü ulaşmadı". Sıfırsa bunu da söyler, boş
 * bırakmaz. Durum kodu tek başına kalmaz: 200 onay, 500 uyarı ikonu taşır ve
 * ekran okuyucuya "ulaştı / ulaşmadı" denir.
 *
 * YENİDEN GÖNDER yalnız düşen satırda durur ve Promise bekler. Başarı listeyi
 * besleyenin işi: satırı yeni durumuyla geri ver. Düşerse satır söyler.
 * Aynı olay iki kez gidebilir; alıcı olay kimliğiyle ayıklamalı.
 *
 *   <DeliveryLog
 *     title="Sipariş Webhook'u"
 *     target="api.ornek.example/siparis"
 *     hours={[{ ok: 42, failed: 0 }, { ok: 38, failed: 2 }, { ok: 51, failed: 0 }, { ok: 47, failed: 1 }]}
 *     deliveries={[
 *       { id: "1", status: 200, event: "siparis.olusturuldu", duration: "142 ms", time: "14:32" },
 *       { id: "2", status: 500, event: "siparis.odendi", duration: "3,1 sn", time: "14:10" },
 *     ]}
 *     onRetry={async () => {}}
 *   />
 */

export type Delivery = {
  id: string;
  /** HTTP durum kodu; yanıt hiç gelmediyse `null` ("Yanıt yok"). */
  status: number | null;
  /** Olay adı: "siparis.olustu". */
  event: string;
  /** "142 ms". */
  duration: string;
  /** "14.31". */
  time: string;
};

const count = new Intl.NumberFormat("tr-TR");
const arrived = (status: number | null) => status !== null && status >= 200 && status < 300;

type DeliveryLogProps = {
  title: string;
  titleAs?: "h2" | "h3" | "h4";
  /** Gidilen adres, şeması olmadan. */
  target?: string;
  /** Saat başına ulaşan ve düşen, eskiden yeniye. */
  hours: readonly { ok: number; failed: number }[];
  deliveries: readonly Delivery[];
  onRetry?: (id: string) => void | Promise<unknown>;
  className?: string;
};

export function DeliveryLog({ title, titleAs: Title = "h3", target, hours, deliveries, onRetry, className }: DeliveryLogProps) {
  const id = useId();
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const total = hours.reduce((sum, h) => sum + h.ok + h.failed, 0);
  const lost = hours.reduce((sum, h) => sum + h.failed, 0);
  const top = Math.max(1, ...hours.map((h) => h.ok + h.failed));

  async function retry(delivery: Delivery) {
    if (busy) return;
    setBusy(delivery.id);
    setFailed(null);
    try {
      await onRetry?.(delivery.id);
    } catch {
      setFailed(delivery.id);
    }
    setBusy(null);
  }

  return (
    <section aria-labelledby={id} className={cn("@container min-w-0 overflow-hidden rounded-xl bg-overlay shadow-raised ring-1 ring-line-soft", className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 p-4">
        <div className="min-w-0">
          <Title id={id} className="text-base font-semibold text-strong">
            {title}
          </Title>
          {target ? <p className="font-mono text-small break-all text-body">{target}</p> : null}
        </div>
        <p
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-small font-semibold tabular-nums",
            lost ? "bg-warning-wash text-warning" : "bg-success-wash text-success",
          )}
        >
          {lost ? <TriangleAlert aria-hidden className="size-3.5" strokeWidth={2.25} /> : <Check aria-hidden className="size-3.5" strokeWidth={2.75} />}
          {lost ? `${count.format(lost)} ulaşmadı` : "Hepsi ulaştı"}
        </p>
      </header>

      <div className="px-4 pb-4">
        <div role="img" aria-label={`Son ${hours.length} saatte ${count.format(total)} olay gönderildi, ${lost ? `${count.format(lost)} tanesi ulaşmadı` : "hepsi ulaştı"}`} className="flex h-20 items-end gap-0.5 @md:gap-1">
          {hours.map((h, i) => (
            <span key={i} className="flex h-full flex-1 flex-col justify-end gap-px">
              {h.failed ? <span className="min-h-1.5 rounded-[2px] bg-danger" style={{ height: `${(h.failed / top) * 100}%` }} /> : null}
              <span className={cn("min-h-0.5 rounded-[2px]", h.ok ? "bg-primary/35" : "bg-line-strong")} style={{ height: `${(h.ok / top) * 100}%` }} />
            </span>
          ))}
        </div>
        <p aria-hidden className="mt-1.5 flex justify-between border-t border-line pt-1.5 text-small text-muted tabular-nums">
          <span>{hours.length} saat önce</span>
          <span className="font-medium text-body">{count.format(total)} olay</span>
          <span>Şimdi</span>
        </p>
      </div>

      <ul aria-label="Son Teslimatlar" className="divide-y divide-line-soft border-t border-line-soft">
        {deliveries.map((d) => {
          const ok = arrived(d.status);
          return (
            <li key={d.id} className={cn("flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2", !ok && "bg-danger-wash/40")}>
              <span className={cn("inline-flex w-14 shrink-0 items-center justify-center gap-1 rounded-md py-1 text-small font-semibold tabular-nums", ok ? "bg-success-wash text-success" : "bg-danger-wash text-danger")}>
                {ok ? <Check aria-hidden className="size-3" strokeWidth={3} /> : <TriangleAlert aria-hidden className="size-3" strokeWidth={2.5} />}
                <span className="sr-only">{ok ? "ulaştı" : "ulaşmadı"}, </span>
                {d.status ?? "—"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-mono text-small font-medium text-strong">{d.event}</span>
                <span className="block text-small text-body tabular-nums">
                  {failed === d.id ? <span className="font-medium text-danger">Yine ulaşmadı. </span> : null}
                  {d.time}, {d.status === null ? "yanıt gelmedi" : d.duration}
                </span>
              </span>
              {!ok && onRetry ? (
                <button
                  type="button"
                  aria-label={`Yeniden Gönder: ${d.event}, ${d.time}`}
                  aria-busy={busy === d.id || undefined}
                  aria-disabled={busy !== null || undefined}
                  onClick={() => retry(d)}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-md bg-overlay px-3 text-small font-semibold text-strong shadow-raised ring-1 ring-line transition-[scale] duration-150 active:scale-[0.97] aria-disabled:cursor-default pointer-fine:min-h-9"
                >
                  {busy === d.id ? <Spinner size="sm" tone="current" label={null} /> : <RotateCw aria-hidden className="size-3.5" strokeWidth={2.25} />}
                  <span className="hidden @sm:inline">Yeniden Gönder</span>
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <span role="status" className="sr-only">
        {busy ? "Yeniden gönderiliyor" : failed ? "Yine ulaşmadı" : ""}
      </span>
    </section>
  );
}
