/**
 * One small drawing per help topic, so a topic is recognised by its picture before
 * its name. 2-3 tones of the topic's own colour, one light from the top left.
 */

export type TopicId = "baslangic" | "gonderim" | "aboneler" | "odemeler" | "otomasyon" | "hesap";

const TONE: Record<TopicId, string> = {
  baslangic: "var(--primary)",
  gonderim: "var(--chart-2)",
  aboneler: "var(--success)",
  odemeler: "var(--warning-fill)",
  otomasyon: "var(--chart-3)",
  hesap: "var(--chart-4)",
};

const soft = "color-mix(in oklab, var(--t) 30%, var(--page-bg))";
const paper = "fill-overlay stroke-line-strong";
const hover = "transition-transform duration-300 ease-brand motion-reduce:transition-none";

function Scene({ id }: { id: TopicId }) {
  if (id === "baslangic")
    return (
      <>
        <rect x="34" y="46" width="76" height="46" rx="6" className={paper} />
        <path d="M34 52 L72 74 L110 52" fill="none" className="stroke-line-strong" />
        <g className={`${hover} group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5`}>
          <path d="M72 8 C90 18 90 42 82 56 H62 C54 42 54 18 72 8 Z" style={{ fill: "var(--t)" }} />
          <circle cx="72" cy="30" r="7" className="fill-overlay" />
          <path d="M62 46 L50 62 H62 Z M82 46 L94 62 H82 Z" style={{ fill: soft }} />
          <path d="M66 58 Q72 76 78 58" className="fill-warning-fill" />
        </g>
      </>
    );
  if (id === "gonderim")
    return (
      <>
        <path d="M14 80 C40 40 60 92 90 52" fill="none" strokeDasharray="2 7" strokeWidth="3" strokeLinecap="round" style={{ stroke: "var(--t)" }} />
        <g className={`${hover} group-hover:translate-x-1.5 group-hover:-translate-y-1 group-focus-visible:translate-x-1.5`}>
          <path d="M78 30 L128 14 L108 64 L98 46 Z" style={{ fill: "var(--t)" }} />
          <path d="M98 46 L128 14 L104 40 Z" style={{ fill: soft }} />
        </g>
        <rect x="24" y="22" width="30" height="24" rx="6" className={paper} />
        <path d="M32 34 l5 5 l10 -10" fill="none" className="stroke-success" strokeWidth="3" strokeLinecap="round" />
      </>
    );
  if (id === "aboneler")
    return (
      <>
        {[
          { x: 32, y: 44, tone: soft },
          { x: 112, y: 44, tone: soft },
          { x: 72, y: 38, tone: "var(--t)" },
        ].map((p, i) => (
          <g key={p.x} className={`${hover} ${i === 2 ? "group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5" : ""}`}>
            <circle cx={p.x} cy={p.y} r="14" style={{ fill: p.tone }} />
            <path d={`M${p.x - 24} 92 a24 24 0 0 1 48 0 Z`} style={{ fill: p.tone }} />
          </g>
        ))}
        <circle cx="120" cy="24" r="11" className="fill-overlay stroke-line-strong" />
        <path d="M120 19 v10 M115 24 h10" style={{ stroke: "var(--t)" }} strokeWidth="2.5" strokeLinecap="round" />
      </>
    );
  if (id === "odemeler")
    return (
      <>
        <rect x="20" y="26" width="80" height="52" rx="8" style={{ fill: soft }} />
        <rect x="20" y="38" width="80" height="10" style={{ fill: "var(--t)" }} />
        <rect x="30" y="62" width="26" height="6" rx="3" className="fill-overlay" />
        <g className={`${hover} group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5`}>
          {[76, 66, 56].map((y) => (
            <g key={y}>
              <ellipse cx="108" cy={y + 8} rx="22" ry="8" style={{ fill: "color-mix(in oklab, var(--t) 70%, black)" }} />
              <ellipse cx="108" cy={y + 3} rx="22" ry="8" style={{ fill: "var(--t)" }} />
            </g>
          ))}
        </g>
      </>
    );
  if (id === "otomasyon")
    return (
      <>
        <path d="M38 50 C58 50 56 26 78 26 M38 50 C58 50 56 76 78 76 M100 26 H122 M100 76 H122" fill="none" className="stroke-line-strong" strokeWidth="2.5" />
        <circle cx="30" cy="50" r="14" style={{ fill: "var(--t)" }} />
        <path d="M32 42 l-7 10 h6 l-2 8 l8 -11 h-6 Z" className="fill-overlay" />
        <rect x="76" y="14" width="26" height="24" rx="6" style={{ fill: soft }} />
        <rect x="76" y="64" width="26" height="24" rx="6" style={{ fill: soft }} />
        <g className={`${hover} group-hover:translate-x-2 group-focus-visible:translate-x-2`}>
          <circle cx="112" cy="26" r="5" style={{ fill: "var(--t)" }} />
          <circle cx="112" cy="76" r="5" style={{ fill: "var(--t)" }} />
        </g>
      </>
    );
  return (
    <>
      <g className={`${hover} group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5`}>
        <path d="M46 12 H98 V88 L89 82 L81 88 L72 82 L63 88 L55 82 L46 88 Z" className={paper} />
        <path d="M56 28 h32 M56 42 h32 M56 56 h18" className="stroke-line-strong" strokeWidth="4" strokeLinecap="round" />
        <path d="M78 56 h10" style={{ stroke: "var(--t)" }} strokeWidth="4" strokeLinecap="round" />
      </g>
      <rect x="94" y="60" width="30" height="26" rx="5" style={{ fill: "var(--t)" }} />
      <path d="M101 60 v-7 a8 8 0 0 1 16 0 v7" fill="none" style={{ stroke: "var(--t)" }} strokeWidth="4" />
    </>
  );
}

export function TopicArt({ id }: { id: TopicId }) {
  return (
    <svg aria-hidden viewBox="0 0 144 100" className="h-24 w-full" style={{ "--t": TONE[id], background: "color-mix(in oklab, var(--t) 11%, var(--page-bg))" } as React.CSSProperties}>
      <Scene id={id} />
    </svg>
  );
}
