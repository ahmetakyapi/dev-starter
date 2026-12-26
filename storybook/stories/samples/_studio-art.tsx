import type { ReactNode } from "react";

/*
 * Four small pieces of one campaign (a made-up lemonade brand), drawn as print
 * artwork. They carry their own paper and inks, so they look the same on a light
 * or a dark tile and still follow the palette.
 */

export type PieceId = "poster" | "banner" | "label" | "story";

const PAPER = "color-mix(in oklab, var(--chart-5) 14%, var(--on-brand))";
const LEMON = "color-mix(in oklab, var(--chart-5) 80%, var(--on-brand))";
const LEAF = "color-mix(in oklab, var(--chart-1) 82%, var(--chart-ink))";
const INK = "color-mix(in oklab, var(--primary) 55%, var(--chart-ink))";
const BLOCK = "color-mix(in oklab, var(--primary) 85%, var(--on-brand))";

function Lemon({ x, y, r, turn = 0 }: { x: number; y: number; r: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${r / 20})`}>
      <circle r="20" fill={LEMON} />
      <circle r="16" fill={PAPER} />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d="M0-2 -6-13.5A15 15 0 0 1 6-13.5Z" fill={LEMON} transform={`rotate(${(i * 360) / 7})`} />
      ))}
    </g>
  );
}

const ART: Record<PieceId, { box: string; body: ReactNode }> = {
  poster: {
    box: "0 0 120 160",
    body: (
      <>
        <rect width="120" height="160" fill={PAPER} />
        <rect y="96" width="120" height="64" fill={BLOCK} />
        <Lemon x={80} y={98} r={38} turn={14} />
        <path d="M22 70q14-18 30-8-14 16-30 8z" fill={LEAF} />
        <text x="10" y="26" fontSize="20" fontWeight="800" fill={INK}>YAZ</text>
        <text x="10" y="45" fontSize="20" fontWeight="800" fill={INK}>ŞENLİĞİ</text>
        <text x="10" y="150" fontSize="9" fontWeight="600" fill="var(--on-brand)">14 Haziran · Sahil Parkı</text>
      </>
    ),
  },
  banner: {
    box: "0 0 240 100",
    body: (
      <>
        <rect width="240" height="100" fill={BLOCK} />
        <Lemon x={206} y={52} r={46} />
        <Lemon x={160} y={88} r={20} turn={30} />
        <text x="16" y="40" fontSize="17.5" fontWeight="800" fill="var(--on-brand)">Buz Gibi Limonata</text>
        <text x="16" y="58" fontSize="11" fill="var(--on-brand)">Şekeri az, limonu gerçek</text>
        <rect x="16" y="68" width="74" height="20" rx="10" fill={PAPER} />
        <text x="53" y="82" fontSize="10" fontWeight="700" textAnchor="middle" fill={INK}>Hemen Al</text>
      </>
    ),
  },
  label: {
    box: "0 0 120 160",
    body: (
      <>
        <rect width="120" height="160" fill={LEAF} />
        <rect x="14" y="18" width="92" height="124" rx="46" fill={PAPER} />
        <Lemon x={60} y={62} r={24} turn={-12} />
        <text x="60" y="107" fontSize="15" fontWeight="800" textAnchor="middle" fill={INK}>KUYU</text>
        <text x="60" y="122" fontSize="9" textAnchor="middle" fill={INK}>Ev Limonatası</text>
      </>
    ),
  },
  story: {
    box: "0 0 120 160",
    body: (
      <>
        <rect width="120" height="160" fill={LEMON} />
        <path d="M0 118q30-18 60 0t60 0v42H0z" fill={BLOCK} />
        <rect x="42" y="56" width="36" height="78" rx="12" fill={PAPER} />
        <rect x="52" y="42" width="16" height="18" rx="3" fill={INK} />
        <rect x="42" y="84" width="36" height="28" fill={LEAF} />
        <Lemon x={60} y={98} r={10} />
        <text x="60" y="27" fontSize="13" fontWeight="800" textAnchor="middle" fill={INK}>Serinle</text>
      </>
    ),
  },
};

export const PIECES: Record<PieceId, { name: string; size: string }> = {
  poster: { name: "Afiş", size: "50 × 70 cm" },
  banner: { name: "Banner", size: "1200 × 500 px" },
  label: { name: "Etiket", size: "9 × 12 cm" },
  story: { name: "Hikaye Görseli", size: "1080 × 1920 px" },
};

/** `className` sets one side; the other follows the artwork's ratio. */
export function Artwork({ id, className }: { id: PieceId; className?: string }) {
  return (
    <svg viewBox={ART[id].box} role="img" aria-label={`${PIECES[id].name} taslağı`} className={`block rounded-md shadow-raised ${className ?? ""}`}>
      {ART[id].body}
    </svg>
  );
}
