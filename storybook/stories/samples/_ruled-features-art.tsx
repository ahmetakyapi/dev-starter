import { cn } from "@/lib/utils";

/* Drawn scenes of the service day: the city map with today's route and the customer's phone. */

export type Stop = { id: string; place: string; x: number; y: number; done: boolean; current: boolean };

const SEA = "color-mix(in oklab, var(--primary) 16%, var(--page-bg))";
const LAND = "color-mix(in oklab, var(--text-strong) 4%, var(--page-bg))";
const STREET = "color-mix(in oklab, var(--text-strong) 8%, var(--page-bg))";
const PARK = "color-mix(in oklab, var(--success) 18%, var(--page-bg))";

export function RouteMap({ stops }: { stops: readonly Stop[] }) {
  const path = stops.map((s, i) => `${i ? "L" : "M"}${s.x} ${s.y}`).join(" ");
  return (
    <svg viewBox="0 0 400 170" role="img" aria-label={`Rota: ${stops.map((s) => s.place).join(", ")}`} className="block w-full rounded-xl">
      <rect width="400" height="170" fill={LAND} />
      <path d="M0 66C60 62 96 78 150 74S230 56 262 70c22 12 16 30-14 34s-78 4-118 12S40 108 0 112Z" fill={SEA} />
      <path d="M22 0 70 60M104 0l14 72M200 0l-8 62M290 0l-20 170M0 140l400-26M180 116l20 54M340 0l24 170M0 26l400 22" stroke={STREET} strokeWidth="5" fill="none" />
      <rect x="306" y="62" width="44" height="34" rx="8" fill={PARK} />
      <path d={path} fill="none" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1 8" />
      {stops.map((s, i) => (
        <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
          {s.current ? <circle r="19" fill="var(--primary)" opacity="0.18" /> : null}
          <circle r="12" fill={s.done ? "var(--success)" : s.current ? "var(--primary)" : "var(--overlay)"} stroke={s.done || s.current ? "var(--overlay)" : "var(--primary)"} strokeWidth="2.5" />
          <text textAnchor="middle" dy="4.5" fontSize="12.5" fontWeight="600" fill={s.done || s.current ? "var(--on-primary)" : "var(--text-strong)"}>
            {s.done ? "✓" : i + 1}
          </text>
          <text textAnchor="middle" y="28" fontSize="12" fill="var(--text-body)" stroke={LAND} strokeWidth="8" strokeLinejoin="round" paintOrder="stroke">
            {s.place}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function Phone({ name, messages }: { name: string; messages: readonly { id: string; text: string; time: string }[] }) {
  return (
    <div className="mx-auto w-full max-w-72 rounded-[2.25rem] bg-surface-raised p-2 ring-1 ring-inset ring-line">
      <div className="flex min-h-80 flex-col rounded-[1.75rem] bg-overlay px-3 pt-2.5 pb-4">
        <span aria-hidden className="mx-auto h-5 w-20 rounded-full bg-surface-raised" />
        <p className="mt-2 border-b border-line-soft pb-2 text-center text-small font-medium text-strong">
          {name}
          <span className="block font-normal text-muted">Müşterinin Telefonu</span>
        </p>
        <ul aria-live="polite" className="mt-auto grid gap-2 pt-3">
          {messages.map((m) => (
            <li key={m.id} className={cn("w-fit max-w-[92%] rounded-2xl rounded-bl-sm bg-primary-wash px-3.5 py-2 text-base text-strong")}>
              {m.text}
              <span className="block text-right text-small text-muted tabular-nums">{m.time}</span>
            </li>
          ))}
          {messages.length === 0 ? <li className="pb-6 text-center text-small text-muted">Müşteriye mesaj gitmeyecek.</li> : null}
        </ul>
      </div>
    </div>
  );
}
