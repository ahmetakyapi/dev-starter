import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { BookOpen, Bot, Braces, Paintbrush, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { CodeBlock } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import { SwatchList } from "@/components/ui/swatch-list";
import { cn } from "@/lib/utils";
import { gradientMoods, gradientPalettes } from "../../../packages/@ahmet/theme/tokens";
import { IconTile } from "../_lib/install-ui";
import { DocPage, PageHero, Section } from "./_lib/doc";
import { testOnly } from "../_lib/testOnly";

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
const TOTAL = String(ENTRIES.length).padStart(2, "0");

/** İki kelimeli ad iki satıra: Işıltı afişinin büyük başlığı. */
function split(title: string) {
  const [first, ...rest] = title.split(" ");
  return rest.length ? (
    // Boşluk satır sonundan önce: erişilebilir ad "Mango Tango" olsun, "MangoTango" değil.
    <>
      {`${first} `}
      <br />
      {rest.join(" ")}
    </>
  ) : (
    first
  );
}

/**
 * Işıltı kart dili, beş duraklı doğrusal degradeye göre: ipek zemin + gren,
 * üst satırda ruh hali ve sıra (`inkTop`), dipte başlık (`inkBottom`; başlık
 * alt %30'da kalır, ölçülen bölge orası). Renk hapları afişin YANINDA, sayfa
 * zemininde: doğrusal degradede mürekkep orta durakta döner, afişin içine
 * konan beş hap iki bölgeye taşar ve yarısı okunmazdı (ölçüldü, Aralık 2026).
 * Altında tek kopyalama satırı, sınıf hiç kırpılmaz. FROM / VIA / TO tablosu
 * kaldırıldı: haplar aynı hex'i taşır, açı ve durak yüzdeleri yirmi palette
 * aynı (180°, 0/25/50/75/100).
 */
function PaletteCard({ p }: { p: Palette }) {
  const top = INK[p.inkTop];
  const bottom = INK[p.inkBottom];
  return (
    <li className="grid w-[85%] shrink-0 snap-center content-start gap-3 sm:w-auto sm:min-w-0">
      <article aria-label={`${p.title}, ${gradientMoods[p.mood]}`} className="flex gap-3">
        <div className={cn("sheen-grain flex min-h-64 min-w-0 flex-1 flex-col justify-between overflow-hidden rounded-2xl p-4", p.css)}>
          <div className={cn("flex items-baseline justify-between gap-2 text-small font-medium", top)}>
            <p className={top}>{gradientMoods[p.mood]}</p>
            <p className={cn("font-mono tabular-nums opacity-80", top)}>
              {String(p.index).padStart(2, "0")} / {TOTAL}
            </p>
          </div>
          <h3 className={cn("text-heading leading-[1.02] font-semibold tracking-tight", bottom)}>{split(p.title)}</h3>
        </div>
        <SwatchList colors={p.stops.map((value) => ({ value }))} label={`${p.title} Renkleri`} className="shrink-0 text-strong" />
      </article>
      <div className="flex min-h-12 items-center justify-between gap-2 rounded-full bg-surface py-0.5 pr-0.5 pl-4">
        <code className="min-w-0 font-mono text-base break-all text-strong">{p.css}</code>
        <CopyButton value={p.css} label={`${p.title} Sınıfını Kopyala`} className="rounded-full" />
      </div>
    </li>
  );
}

const MOODS = Object.keys(gradientMoods) as Mood[];

function DegradeSayfasi() {
  const [mood, setMood] = useState<Mood | "all">("all");
  const list = useRef<HTMLUListElement>(null);
  // Süzgeç değişince telefondaki kaydırma başa döner (çizimden sonra: kaydırma
  // yakalama yoksa eski karta geri yapışır); yeni liste ilk kartla açılır.
  useEffect(() => {
    list.current?.scrollTo({ left: 0 });
  }, [mood]);
  const shown = ENTRIES.filter(([, p]) => mood === "all" || p.mood === mood);
  const first = shown[0]?.[1] ?? ENTRIES[0][1];
  return (
    <DocPage>
      <PageHero
        eyebrow="Tema · Degrade Paletleri"
        title="Yirmi Degrade Ruh Haline Göre"
        lead="Beş duraklı, ölçülü kontrastlı degrade paletleri: kapak, kahraman, vitrin kartı ve OG görseli için. Sınıfı kopyala; başlık ve künye rengi her paletin içinde hazır."
      />

      <Section
        id="paletler"
        title="Paletler"
        description="Ruh haline göre süz. Afişin altındaki satırdan sınıfı kopyala; renk haplarına dokununca hex kopyalanır."
      >
        <div role="group" aria-label="Ruh Hali" className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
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
                  "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-base font-medium transition-[background-color,color,box-shadow]",
                  on ? "bg-strong text-page" : "bg-surface text-body hover:bg-surface-raised hover:text-strong",
                )}
              >
                {m === "all" ? "Tümü" : gradientMoods[m]}
                <span className={cn("tabular-nums", on ? "opacity-70" : "text-muted")}>{count}</span>
              </button>
            );
          })}
        </div>
        {/* Telefonda yatay kaydırma (afiş tam boy okunur); geniş ekranda üçlü ızgara. */}
        <ul ref={list} className="relative -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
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
            <CodeBlock title="JS (OG, Canvas, E-posta)" code={`import { gradientPalettes } from "@ahmetakyapi/theme";\n\nconst { value, stops, ink } = gradientPalettes.${shown[0]?.[0] ?? ENTRIES[0][0]};`} />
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
  play: testOnly(async ({ canvasElement }) => {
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
  }),
};
