import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/* The assistant's night, 22:00 to 08:00: every picture is a function of the hour index (0..10). */

export const clock = (hour: number) => `${String((22 + hour) % 24).padStart(2, "0")}.00`;
export const MORNING = 10;

export const LEADS = [
  { name: "Poyraz Gıda", signal: "Fiyat sayfasını 3 kez açtı", at: 1, draft: 4, mail: "Fiyat sayfamıza birkaç kez baktığınızı gördüm. Ekibinize uyan planı on dakikada gösterebilirim." },
  { name: "Çınar Yazılım", signal: "Yeni satış direktörü işe aldı", at: 3, draft: 6, mail: "Yeni satış direktörünüz hayırlı olsun. İlk ay için hazır bir takip düzeni paylaşabilirim." },
  { name: "Lodos Mimarlık", signal: "Demo kaydını yarıda bıraktı", at: 5, draft: 7, mail: "Demo kaydınız yarıda kalmış. Perşembe 11.00 size uyarsa kaldığımız yerden devam edelim." },
  { name: "Mavi Kıyı Lojistik", signal: "Bülteni iki kez ilettiler", at: 7, draft: 9, mail: "Bültenimizi ekipte paylaştığınızı gördük. Depo tarafı için kısa bir örnek hazırladım." },
];

/* Night sky turning into morning. Its own colours: a sky must not invert with the theme. */
const NIGHT = "color-mix(in oklab, var(--primary) 34%, var(--chart-ink))";
const DAWN = "color-mix(in oklab, var(--primary) 30%, var(--on-brand))";
const SUN = "color-mix(in oklab, var(--chart-5) 74%, var(--on-brand))";

export function Sky({ hour }: { hour: number }) {
  const t = hour / MORNING;
  const light = Math.max(0, (t - 0.5) * 2);
  const stars = [[22, 24], [58, 14], [96, 40], [150, 18], [196, 34], [262, 12], [300, 46], [128, 58], [44, 62]];
  return (
    <svg viewBox="0 0 320 150" preserveAspectRatio="xMidYMax slice" aria-hidden className="absolute inset-0 size-full">
      <rect width="320" height="150" fill={NIGHT} />
      <rect width="320" height="150" fill={DAWN} opacity={light} />
      {stars.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="var(--on-brand)" opacity={1 - light} />
      ))}
      <g transform={`translate(${40 + t * 150} ${34 + t * 40})`} opacity={1 - light}>
        <circle r="13" fill="var(--on-brand)" />
        <circle cx="6" cy="-4" r="11" fill={NIGHT} />
      </g>
      <circle cx="250" cy={158 - light * 92} r="24" fill={SUN} />
      <path d="M0 118Q70 86 150 112T320 100V150H0Z" fill="color-mix(in oklab, var(--primary) 55%, var(--chart-ink))" />
      <path d="M0 134Q90 112 180 132T320 126V150H0Z" fill="color-mix(in oklab, var(--primary) 30%, var(--chart-ink))" />
    </svg>
  );
}

export function LeadList({ hour }: { hour: number }) {
  return (
    <ul className="@container mt-1">
      {LEADS.map((lead) => {
        const found = hour >= lead.at;
        const ready = hour >= lead.draft;
        return (
          <li key={lead.name} className="grid min-h-16 grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 border-b border-line-soft py-2.5 last:border-b-0 @md:grid-cols-[2.75rem_minmax(0,1fr)_auto]">
            <span className="text-small text-muted tabular-nums">{found ? clock(lead.at) : ""}</span>
            {found ? (
              <span className="min-w-0">
                <span className="block truncate text-base font-medium">{lead.name}</span>
                <span className="block text-small text-muted">{lead.signal}</span>
              </span>
            ) : (
              <span className="text-small text-muted">Hesaplar taranıyor</span>
            )}
            {found ? (
              <span className={cn("col-start-2 inline-flex items-center justify-self-start @md:col-start-3 @md:justify-self-end gap-1 rounded-full px-2.5 py-1 text-small font-medium", ready ? "bg-success-wash text-success" : "bg-surface-raised text-body")}>
                {ready ? <Check aria-hidden className="size-3.5" /> : null}
                {ready ? "Taslak Hazır" : "Yazılıyor"}
              </span>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

const STAGES = ["Yeni", "Görüşme", "Teklif"];
/* Each deal's stage after the given hours: a call note logged overnight moves it on. */
const DEALS = [
  { name: "Poyraz", moves: [2, 6] },
  { name: "Çınar", moves: [5] },
  { name: "Lodos", moves: [8] },
  { name: "Mavi Kıyı", moves: [] as number[] },
];

export function Pipeline({ hour }: { hour: number }) {
  return (
    <div className="grid w-full grid-cols-3 gap-2">
      {STAGES.map((stage, column) => {
        const inside = DEALS.filter((d) => d.moves.filter((at) => hour >= at).length === column);
        return (
          <div key={stage} className="min-w-0 rounded-lg bg-surface p-1.5">
            <p className="flex justify-between gap-1 px-1 text-small font-medium">
              {stage}
              <span className="text-muted tabular-nums">{inside.length}</span>
            </p>
            <ul className="mt-1.5 grid min-h-[5.5rem] content-start gap-1">
              {inside.map((d) => (
                <li key={d.name} className="truncate rounded-md bg-overlay px-2 py-1 text-small shadow-raised">{d.name}</li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** The newest finished draft, so the list ends in something to read and send. */
export function DraftPreview({ hour }: { hour: number }) {
  const lead = LEADS.filter((l) => hour >= l.draft).sort((a, b) => b.draft - a.draft)[0];
  return (
    <div className="mt-3 rounded-xl bg-surface p-4">
      <p className="flex justify-between gap-3 text-small text-muted">
        <span className="truncate">{lead ? `Kime: ${lead.name}` : "İlk taslak bekleniyor"}</span>
        <span className="shrink-0 tabular-nums">{lead ? clock(lead.draft) : ""}</span>
      </p>
      <p className="mt-1.5 min-h-[4.5rem] text-base text-body">{lead ? lead.mail : "Asistan önce hesapları okuyor, ardından her biri için ilk mesajı yazıyor."}</p>
    </div>
  );
}
