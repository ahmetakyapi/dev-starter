import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BookOpen, Bot, Braces, Paintbrush, Sparkles } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { CodeBlock } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import { cn } from "@/lib/utils";
import { gradientMoods, gradientPalettes, horizonInk } from "../../../packages/@ahmet/theme/tokens";
import { IconTile } from "../_lib/install-ui";
import { DocPage, PageHero, Section } from "./_lib/doc";

/**
 * Degrade Paletleri: yirmi beş duraklı degrade, ruh haline göre etiketli.
 * Kart dikey şerit: solda duraklar (yüzde + hex, her biri kendi zemininde
 * okunur metinle), ortada degrade ve dikey ad, üstte sıra ve ruh hali,
 * altta değişken adı, FROM / VIA / TO / ANGLE ve beş örnek. Değerler
 * tokens.ts → `gradientPalettes`; metin rengi token'ın `ink`, `inkTop`,
 * `inkBottom` alanlarından (oranlar tests/contract.test.ts'te).
 */

type Key = keyof typeof gradientPalettes;
type Palette = (typeof gradientPalettes)[Key];
type Mood = keyof typeof gradientMoods;
const ENTRIES = Object.entries(gradientPalettes) as [Key, Palette][];
const INK = { light: "text-horizon-light", dark: "text-horizon-dark" } as const;

/** Durağın kendi zemininde okunur metin: iki mürekkepten kontrastı yüksek olan. */
function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const inkOn = (hex: string) => (ratio(horizonInk.light, hex) >= ratio(horizonInk.dark, hex) ? INK.light : INK.dark);
/** İki mürekkep de küçük metinde 4.5'i tutmuyorsa (#9B5DE5 gibi orta tonlar) etiket koyu hapta. */
const needsChip = (hex: string) => Math.max(ratio(horizonInk.light, hex), ratio(horizonInk.dark, hex)) < 4.5;

function PaletteCard({ p }: { p: Palette }) {
  const top = INK[p.inkTop];
  const bottom = INK[p.inkBottom];
  return (
    <li className="w-[80%] shrink-0 snap-center sm:w-auto sm:min-w-0">
      <article
        aria-label={`${p.title}, ${gradientMoods[p.mood]}`}
        className="relative flex h-[34rem] overflow-hidden rounded-[1.75rem] shadow-floating ring-1 ring-line-soft sm:h-[40rem]"
      >
        <ul aria-label={`${p.title} durakları`} className="flex w-[30%] shrink-0 flex-col">
          {p.stops.map((c, i) => (
            <li key={c} className={cn("flex flex-1 flex-col items-start justify-end px-1.5 pb-1.5 font-mono text-micro leading-tight sm:px-2", inkOn(c))} style={{ background: c }}>
              <span className={cn("grid max-w-full", needsChip(c) && "rounded-sm bg-horizon-dark/60 px-1 py-0.5 text-horizon-light")}>
                <span>{i * 25}%</span>
                <span className="truncate">{c}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className={cn("relative flex min-w-0 flex-1 flex-col", p.css)}>
          <div className={cn("flex flex-col items-start gap-2 p-3 sm:p-4", top)}>
            <p className="font-mono text-small tabular-nums">
              {String(p.index).padStart(2, "0")}
              <span className="opacity-60">/20</span>
            </p>
            <span className="rounded-full px-2.5 py-0.5 text-micro font-semibold tracking-[0.12em] uppercase ring-1 ring-current">{gradientMoods[p.mood]}</span>
          </div>
          <div className="flex flex-1 items-center justify-start pl-3 sm:pl-5">
            <h3
              className={cn("text-[clamp(1.75rem,4vw,2.5rem)] leading-none font-medium tracking-[-0.03em] whitespace-nowrap [writing-mode:vertical-rl] rotate-180", INK[p.ink])}
            >
              {p.title}
            </h3>
          </div>
          <div className={cn("p-3 sm:p-4", bottom)}>
            <div className="flex items-center justify-between gap-1">
              <code className="min-w-0 truncate font-mono text-micro opacity-80">{p.variable}</code>
              <CopyButton value={p.css} label={`${p.title} Sınıfını Kopyala`} className="size-8 shrink-0" />
            </div>
            <dl className="mt-2 grid gap-1 border-t border-current/25 pt-2 font-mono text-micro">
              {[
                ["FROM", p.stops[0]],
                ["VIA", p.stops[2]],
                ["TO", p.stops[4]],
                ["ANGLE", `${p.angle}°`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2">
                  <dt className="opacity-70">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-3 grid grid-cols-5 gap-1" aria-hidden>
              {p.stops.map((c) => (
                <span key={c} className="aspect-square rounded-md ring-1 ring-current/30" style={{ background: c }} />
              ))}
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

const MOODS = Object.keys(gradientMoods) as Mood[];

function DegradeSayfasi() {
  const [mood, setMood] = useState<Mood | "all">("all");
  const shown = ENTRIES.filter(([, p]) => mood === "all" || p.mood === mood);
  const first = shown[0]?.[1] ?? ENTRIES[0][1];
  return (
    <DocPage>
      <PageHero
        eyebrow="Tema · Degrade Paletleri"
        title="Yirmi Degrade, Ruh Haline Göre"
        lead="Beş duraklı, ölçülü kontrastlı degrade paletleri: kapak, kahraman, vitrin kartı ve OG görseli için. Sınıfı kopyala; başlık ve künye rengi her paletin içinde hazır."
      >
        <div className="mt-8 flex h-16 overflow-hidden rounded-2xl shadow-raised ring-1 ring-line-soft" aria-hidden>
          {ENTRIES.map(([k, p]) => (
            <span key={k} className={cn("flex-1 transition-[flex-grow] duration-300 hover:flex-[3]", p.css)} />
          ))}
        </div>
      </PageHero>

      <Section
        id="paletler"
        title="Paletler"
        description="Ruh haline göre süz. Kartın altındaki Kopyala butonuyla sınıfı al; duraklar solda yüzde ve hex olarak yazılı."
      >
        <div role="group" aria-label="Ruh Hali" className="-mx-5 mb-6 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {(["all", ...MOODS] as const).map((m) => {
            const count = m === "all" ? ENTRIES.length : ENTRIES.filter(([, p]) => p.mood === m).length;
            const on = mood === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                onClick={() => setMood(m)}
                className={cn(
                  "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-small font-medium transition-[background-color,color,box-shadow]",
                  on ? "bg-strong text-page" : "bg-surface text-body hover:bg-surface-raised hover:text-strong",
                )}
              >
                {m === "all" ? "Tümü" : gradientMoods[m]}
                <span className={cn("tabular-nums", on ? "opacity-70" : "text-muted")}>{count}</span>
              </button>
            );
          })}
        </div>
        {/* Telefonda yatay kaydırma (kart tam genişlikte okunur, hex kırpılmaz); geniş ekranda ızgara. */}
        <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map(([k, p]) => (
            <PaletteCard key={k} p={p} />
          ))}
        </ul>
      </Section>

      <Section id="kullanim" title="Nasıl Kullanılır" description="Üç biçim, aynı token: Tailwind sınıfı, CSS değişkeni, JS değeri.">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className={cn("flex min-h-72 flex-col justify-between overflow-hidden rounded-[1.75rem] p-6 shadow-floating sm:p-8", first.css)}>
            <p className={cn("font-mono text-small", INK[first.inkTop])}>Canlı Örnek · {first.title}</p>
            <div>
              <p className={cn("text-display font-medium tracking-[-0.03em] sm:text-[3rem] sm:leading-[1.04]", INK[first.inkBottom])}>Bir Kapak, Bir Ruh Hali</p>
              <span className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-horizon-light px-5 text-base font-medium text-horizon-dark shadow-raised">
                <Sparkles aria-hidden className="size-4" /> Hemen Başla
              </span>
            </div>
          </div>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
            <CodeBlock
              title="Tailwind"
              code={`<section className="${first.css} ${INK[first.ink]}">\n  <h1 className="text-hero">${first.title}</h1>\n</section>`}
            />
            <CodeBlock title="CSS" code={`.kapak {\n  background-image: var(${first.variable});\n}`} />
            <CodeBlock title="JS (OG, canvas, e-posta)" code={`import { gradientPalettes } from "@ahmetakyapi/theme";\n\nconst { value, stops, ink } = gradientPalettes.${shown[0]?.[0] ?? ENTRIES[0][0]};`} />
          </div>
        </div>
      </Section>

      <Section id="ajanlar" title="Ajanlar ve Skill'ler" description="Seçim tarifi tek yerde: knowledge/gradient-palettes.md. /theme, /new-project, /reference ve frontend ajanı oradan okur.">
        <div className="grid gap-3 md:grid-cols-3">
          {[
            { icon: <BookOpen />, h: "fjord" as const, t: "Bilgi Belgesi", d: "Ruh hali → palet tablosu, metin kuralı, ajan tarifi. Değer elle yazılmaz." },
            { icon: <Bot />, h: "dusk" as const, t: "Görev Metni", d: "Ajana yapıştır: palet adını ya da ruh halini söyle, gerisini belge söyler." },
            { icon: <Braces />, h: "deep-sea" as const, t: "JS Aynası", d: "gradientPalettes: stops, value, ink, inkTop, inkBottom; OG görselinde de aynı renk." },
          ].map((c) => (
            <div key={c.t} className="flex gap-3 rounded-2xl bg-surface p-4">
              <IconTile horizon={c.h}>{c.icon}</IconTile>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-strong">{c.t}</h3>
                <p className="mt-1 text-small text-body">{c.d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <CodeBlock
            title="Yapay Zeka Ajanına Görev Metni"
            wrap
            code={`Bu sayfanın kahraman bölümüne dev-starter degrade paletlerinden uygun olanı uygula.\nRuh hali: <sakin / sıcak / gece / neon …>. Seçimi ~/dev-starter/knowledge/gradient-palettes.md tablosundan yap.\nSınıf bg-gradient-<ad>; başlık rengi paletin ink alanı, küçük künye inkTop (text-horizon-light / text-horizon-dark).\nDegradeyi elle yazma. Birincil buton bg-cta kalsın. Sınıf yoksa globals.css'e @import "@ahmetakyapi/theme/theme.css";`}
          />
        </div>
      </Section>

      <Section id="kurallar" title="Kurallar" description="Ölçülen ve testle korunan sınırlar.">
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: <Paintbrush />, h: "mango-tango", t: "Ekranda Bir Palet", d: "Aynı görünümde ikinci degrade paleti açma; birincil eylem bg-cta kalır." },
            { icon: <Sparkles />, h: "electric-dream", t: "Metin Paletten", d: "Başlık ink (orta durakta ≥ 3:1), künye inkTop / inkBottom (≥ 4.5:1)." },
            { icon: <Braces />, h: "steel-sky", t: "Veri Değil Zemin", d: "Grafik serisi chart-* token'ından; degrade kapak ve süs yüzeyinde." },
          ].map((r) => (
            <li key={r.t} className="overflow-hidden rounded-2xl bg-surface">
              <div className={cn("h-16", `bg-gradient-${r.h}`)} aria-hidden />
              <div className="p-5">
                <span className="-mt-11 mb-3 grid size-11 place-items-center rounded-xl bg-overlay text-strong shadow-floating [&_svg]:size-5" aria-hidden>
                  {r.icon}
                </span>
                <h3 className="text-base font-semibold text-strong">{r.t}</h3>
                <p className="mt-1.5 text-base text-body">{r.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </DocPage>
  );
}

const meta = {
  title: "Tema/Degrade Paletleri",
  id: "gradient-palettes",
  component: DegradeSayfasi,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Yirmi beş duraklı degrade paleti, ruh haline göre: `bg-gradient-<ad>` sınıfı, `--gradient-<ad>` değişkeni, `gradientPalettes` JS aynası. Başlık ve künye rengi paletin `ink`, `inkTop`, `inkBottom` alanlarından. Ajanlar için knowledge/gradient-palettes.md.",
      },
    },
  },
} satisfies Meta<typeof DegradeSayfasi>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Degrade Paletleri",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Yirmi Degrade");
    await expect(canvas.getByRole("heading", { name: "Mango Tango" })).toBeInTheDocument();
    await userEvent.click(within(canvas.getByRole("group", { name: "Ruh Hali" })).getByRole("button", { name: /Neon/ }));
    await expect(canvas.queryByRole("heading", { name: "Mango Tango" })).not.toBeInTheDocument();
    await expect(canvas.getByRole("heading", { name: "Electric Dream" })).toBeInTheDocument();
    // Sayfa ziyaretçiye süzülmüş açılmasın: play canlı sitede de koşar (30 Kasım 2026, canlı ölçüm).
    const moods = within(canvas.getByRole("group", { name: "Ruh Hali" }));
    await userEvent.click(moods.getByRole("button", { name: /Tümü/ }));
    await expect(canvas.getByRole("heading", { name: "Mango Tango" })).toBeInTheDocument();
  },
};
