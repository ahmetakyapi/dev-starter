import type { CSSProperties } from "react";

/*
 * The sample client's ads: one bottle, a different angle each time. Drawn here; every colour
 * is a token mix, so the wall follows the palette and both themes.
 */
const mix = (token: string, amount: number, base = "var(--page-bg)") => `color-mix(in oklab, ${token} ${amount}%, ${base})`;

const TONES = [
  { paper: mix("var(--chart-5)", 30), ink: "var(--text-strong)" },
  { paper: "var(--primary)", ink: "var(--on-primary)" },
  { paper: mix("var(--chart-1)", 28), ink: "var(--text-strong)" },
  { paper: mix("var(--accent-warm)", 34, "var(--chart-ink)"), ink: "var(--on-brand)" },
  { paper: mix("var(--chart-4)", 28), ink: "var(--text-strong)" },
  { paper: mix("var(--primary)", 20), ink: "var(--text-strong)" },
  { paper: mix("var(--chart-3)", 30), ink: "var(--text-strong)" },
] as const;

export const HOOKS = [
  "Buz Gibi Uyan", "Sıfır Şeker", "18 Saat Demlendi", "Ofise Kasayla", "Öğlen Molası", "İkincisi Bizden",
  "Acı Değil Yumuşak", "Sütle de Olur", "Yaz Boyu", "Cam Şişede", "Sınav Gecesi", "Yola Çıkmadan",
  "Tek Kökenli", "Haftalık Abonelik", "Koşu Sonrası", "Kapında Soğuk", "Barista İşi", "Hafta Sonu", "Mesai Uzadı", "Yeni Sezon",
] as const;

/** Where the bottle sits and how big it is: close-up, standing, tipped, pushed to a side. */
const POSES = [
  "translate(50 78) scale(1)", "translate(70 84) scale(1.16) rotate(-10)", "translate(50 92) scale(1.4)",
  "translate(32 80) scale(1.05) rotate(9)", "translate(64 78) scale(.95)",
] as const;

function Bottle() {
  return (
    <g>
      <ellipse cy="31" rx="17" ry="3.5" style={{ fill: "var(--chart-ink)", opacity: 0.22 }} />
      <path d="M-6 -30h12v9c0 3 7 7 7 14v33a4 4 0 0 1-4 4h-18a4 4 0 0 1-4-4V-7c0-7 7-11 7-14Z" style={{ fill: mix("var(--accent-warm)", 42, "var(--chart-ink)") }} />
      <path d="M-13 2h26v18h-26Z" style={{ fill: "var(--on-brand)" }} />
      <path d="M-13 2h26v5h-26Z" style={{ fill: "var(--chart-5)" }} />
      <circle cy="13" r="3.5" style={{ fill: mix("var(--accent-warm)", 60, "var(--chart-ink)") }} />
      <rect x="-7" y="-36" width="14" height="7" rx="1.5" style={{ fill: mix("var(--on-brand)", 70, "var(--chart-ink)") }} />
      <path d="M-9 -6c-1 2-1 5-1 8v24" fill="none" strokeWidth="2.5" strokeLinecap="round" style={{ stroke: "var(--on-brand)", opacity: 0.45 }} />
    </g>
  );
}

export function Ad({ index }: { index: number }) {
  const tone = TONES[index % TONES.length];
  return (
    <div className="ad-face" style={{ background: tone.paper, color: tone.ink } as CSSProperties}>
      <span className="ad-hook">{HOOKS[index]}</span>
      <svg aria-hidden viewBox="0 0 100 125" className="absolute inset-0 size-full">
        {index % 3 === 1 ? <circle cx="50" cy="84" r="34" style={{ fill: "var(--on-brand)", opacity: 0.22 }} /> : null}
        {index % 3 === 2 ? <path d="M0 104C30 92 60 112 100 98V125H0Z" style={{ fill: "var(--chart-ink)", opacity: 0.14 }} /> : null}
        <g transform={POSES[index % POSES.length]}>
          <Bottle />
        </g>
      </svg>
    </div>
  );
}
