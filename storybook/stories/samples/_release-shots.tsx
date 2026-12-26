/**
 * Small product pictures for the releases: the same screen before and after the
 * change. Text is part of the drawing, so it scales with the picture.
 */

export type ShotName = "repeat" | "loading" | "guest";

const INK = "var(--text-strong)";
const MUTED = "var(--text-muted)";
const PAPER = "var(--page-bg)";
const BACK = "color-mix(in oklab, var(--text-strong) 5%, var(--page-bg))";
const LINE = "color-mix(in oklab, var(--text-strong) 14%, var(--page-bg))";
const WASH = "color-mix(in oklab, var(--primary) 18%, var(--page-bg))";

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 560 240" role="img" aria-label={label} className="block w-full">
      <rect width="560" height="240" fill={BACK} />
      {children}
    </svg>
  );
}

function T({ x, y, children, size = 17, weight = 500, fill = INK, end }: { x: number; y: number; children: React.ReactNode; size?: number; weight?: number; fill?: string; end?: boolean }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={end ? "end" : "start"}>
      {children}
    </text>
  );
}

function Week({ repeat }: { repeat: boolean }) {
  return (
    <>
      {["Pzt", "Sal", "Çar", "Per", "Cum"].map((day, i) => (
        <g key={day} transform={`translate(${24 + i * 104} 56)`}>
          <T x={8} y={0} size={15} fill={MUTED}>
            {day}
          </T>
          <rect y="12" width="96" height="150" rx="10" fill={PAPER} />
        </g>
      ))}
      {(repeat ? [0, 1, 2, 3, 4] : [1]).map((i) => (
        <g key={i} transform={`translate(${30 + i * 104} 76)`}>
          <rect width="84" height="42" rx="8" fill={i === 1 ? "var(--primary)" : WASH} />
          <T x={10} y={26} size={15} weight={600} fill={i === 1 ? "var(--on-primary)" : INK}>
            Rapor
          </T>
          <path d="M66 22a6 6 0 1 1-3-5M63 12v5h-5" fill="none" stroke={i === 1 ? "var(--on-primary)" : INK} strokeWidth="1.8" opacity={repeat ? 1 : 0} />
        </g>
      ))}
    </>
  );
}

function List({ filled }: { filled: boolean }) {
  return (
    <>
      <rect x="128" y="24" width="408" height="192" rx="14" fill={PAPER} />
      {filled ? (
        ["Fatura şablonunu güncelle", "Destek kutusunu boşalt", "Sunumu gözden geçir", "Yedekleri doğrula"].map((task, i) => (
          <g key={task} transform={`translate(150 ${48 + i * 42})`}>
            <rect width="20" height="20" rx="6" fill={i < 2 ? "var(--primary)" : "none"} stroke={i < 2 ? "none" : LINE} strokeWidth="2" />
            {i < 2 ? <path d="m5 10 4 4 7-8" fill="none" stroke="var(--on-primary)" strokeWidth="2.5" /> : null}
            <T x={36} y={16}>
              {task}
            </T>
          </g>
        ))
      ) : (
        <>
          <circle cx="332" cy="108" r="22" fill="none" stroke={LINE} strokeWidth="5" />
          <path d="M332 86a22 22 0 0 1 22 22" fill="none" stroke={MUTED} strokeWidth="5" strokeLinecap="round" />
          <T x={288} y={170} fill={MUTED}>
            Yükleniyor…
          </T>
        </>
      )}
    </>
  );
}

function Members({ guest }: { guest: boolean }) {
  const rows = [
    ["Elif Yıldırım", "Düzenleyebilir"],
    ["Onur Şahin", "Düzenleyebilir"],
    ...(guest ? [["misafir@ornek.example", "Yalnız Okur"]] : []),
  ];
  return (
    <>
      <rect x="128" y="24" width="408" height="192" rx="14" fill={PAPER} />
      <T x={150} y={58} weight={600}>
        Proje Erişimi
      </T>
      {rows.map(([name, role], i) => (
        <g key={name} transform={`translate(150 ${76 + i * 44})`}>
          {i === 2 ? <rect x="-10" y="-4" width="380" height="40" rx="10" fill={WASH} /> : null}
          <circle cx="16" cy="16" r="14" fill={`color-mix(in oklab, var(--chart-${[3, 2, 5][i]}) 50%, var(--page-bg))`} />
          <T x={42} y={22}>
            {name}
          </T>
          <T x={366} y={22} size={15} end fill={i === 2 ? "var(--primary-ink)" : MUTED}>
            {role}
          </T>
        </g>
      ))}
    </>
  );
}

export const SHOTS: Record<ShotName, { caption: string; before: React.ReactNode; after: React.ReactNode }> = {
  repeat: {
    caption: "Haftalık takvim",
    before: (
      <Frame label="Önce: rapor işi yalnız salı günü duruyor">
        <Week repeat={false} />
      </Frame>
    ),
    after: (
      <Frame label="Sonra: rapor işi haftanın her günü yineleniyor">
        <Week repeat />
      </Frame>
    ),
  },
  loading: {
    caption: "Uzun liste açılırken",
    before: (
      <Frame label="Önce: liste tamamen yüklenene kadar dönen halka">
        <List filled={false} />
      </Frame>
    ),
    after: (
      <Frame label="Sonra: ilk satırlar hemen kullanılabiliyor">
        <List filled />
      </Frame>
    ),
  },
  guest: {
    caption: "Proje erişim listesi",
    before: (
      <Frame label="Önce: listede yalnız ekip üyeleri var">
        <Members guest={false} />
      </Frame>
    ),
    after: (
      <Frame label="Sonra: yalnız okuyan bir misafir de listede">
        <Members guest />
      </Frame>
    ),
  },
};
