import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight, Flower2, MoonStar, Mountain, Sunrise, Sunset, Tent, Wind, Zap, Type, Contrast, Palette } from "lucide-react";
import { IconTile } from "../_lib/install-ui";
import type { ReactNode } from "react";
import { expect, within } from "storybook/test";
import { CodeBlock } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import { horizons } from "../../../packages/@ahmet/theme/tokens";
import { DocPage, PageHero, Section } from "./_lib/doc";

/**
 * Ufuk Degradeleri: gökyüzü tonunda sekiz geniş zemin (`bg-horizon-*`). Palet
 * ve temadan bağımsız; değerler tokens.ts → `horizons`, CSS'te üç dosyada
 * aynı (tests/contract.test.ts). Kartlar dikey şerit: degradenin bütün
 * yolculuğu görünsün, başlık üst şeritte, metin rengi token'ın `ink`i.
 * Aralık 2026: Işıltı kart diline geçti (gren, sıra, tek kopyalama satırı).
 */

type Key = keyof typeof horizons;
const ENTRIES = Object.entries(horizons) as [Key, (typeof horizons)[Key]][];
const INK = { light: "text-horizon-light", dark: "text-horizon-dark" } as const;

const ICONS: Record<Key, ReactNode> = {
  sunrise: <Sunrise />,
  midnight: <MoonStar />,
  faraday: <Zap />,
  dusk: <Sunset />,
  fjord: <Mountain />,
  lavender: <Flower2 />,
  dune: <Tent />,
  deepSea: <Wind />,
};
const stopsOf = (value: string) => [...value.matchAll(/#[0-9a-f]{6}/gi)].map((m) => m[0]);

/**
 * Kart degradenin kendisi (kart içinde kart yok): ipek gren, üst şeritte
 * başlık ve sıra (`ink`; bu zeminler üst şerit için ölçülür, açık uçta metin
 * yok), dipte yalnız durak şeridi. Altında tek kopyalama satırı: sınıf +
 * metin rengi birlikte kopyalanır, metin rengi küçük satırda görünür.
 * Değişken adı "Nasıl Kullanılır"da.
 */
function Swatch({ h, index, total }: { h: (typeof horizons)[Key]; index: number; total: number }) {
  const ink = INK[h.ink];
  const stops = stopsOf(h.value);
  const [prefix, rest] = [h.css.slice(0, "bg-horizon-".length), h.css.slice("bg-horizon-".length)];
  return (
    // Alt ızgara: kart, kullanım cümlesi ve kod çipi komşu kartlarla aynı satırda (cümle iki satıra kırılsa da).
    <li className="row-span-3 grid min-w-0 grid-rows-subgrid gap-y-3">
      <article className={`${h.css} sheen-grain flex h-72 flex-col justify-between overflow-hidden rounded-2xl p-4 sm:h-96 sm:p-5`}>
        {/* Telefonda sıra her kartta başlığın altında (aynı hizada); başlık hiç kırpılmaz. */}
        <div className={`flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-2 ${ink}`}>
          <h3 className={`${ink} min-w-0 text-lead leading-tight font-semibold tracking-tight sm:text-title`}>{h.title}</h3>
          <p className={`${ink} shrink-0 font-mono text-small tabular-nums opacity-80`}>
            {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
        </div>
        <div className="flex gap-1" aria-hidden>
          {stops.map((c, i) => (
            <span key={i} className="h-1.5 flex-1 rounded-full ring-1 ring-horizon-dark/10" style={{ background: c }} />
          ))}
        </div>
      </article>
      <p className="px-1 text-base text-body">{h.use}</p>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-1 rounded-2xl bg-surface py-1 pr-1 pb-2.5 pl-3 font-mono">
        {/* Satır önekten sonra kırılır: dar sütunda ad ortadan bölünmez. */}
        <code className="self-center py-1.5 text-base text-strong">
          {prefix}
          <wbr />
          {rest}
        </code>
        <CopyButton value={`${h.css} ${ink}`} label={`${h.title} Sınıf ve Metin Rengini Kopyala`} className="rounded-xl" />
        <code className="col-span-2 text-small text-muted">{ink}</code>
      </div>
    </li>
  );
}

const HERO = `<section className="bg-horizon-sunrise text-horizon-light">
  <div className="mx-auto max-w-5xl px-6 pt-24 pb-40">
    <h1 className="text-hero font-medium">Sabah Gibi Sakin</h1>
    <p className="mt-4 max-w-xl text-lead">Başlık ve metin üst şeritte durur.</p>
  </div>
</section>`;

const CARD = `<article className="bg-horizon-faraday text-horizon-dark flex h-96 flex-col rounded-2xl p-6">
  <h3 className="text-title font-medium">Faraday</h3>
  {/* Alt bölge boş kalır ya da görsel taşır: açık uçta metin yok. */}
</article>`;

const CSS = `/* Kendi sınıfınla: değişken her yerde hazır */
.kapak {
  background-image: var(--horizon-midnight);
}

/* OG görseli ya da canvas: JS aynası */
import { horizons } from "@ahmetakyapi/theme";
const bg = horizons.deepSea.value;`;

const SETUP = `/* dev-starter şablonuyla açılan projede: hazır (app/globals.css).
   Başka projede: */
npm install @ahmetakyapi/theme

/* app/globals.css */
@import "tailwindcss";
@import "@ahmetakyapi/theme/theme.css";   /* bg-horizon-* ve text-horizon-* gelir */`;

const PROMPT = `Bu sayfanın kahraman bölümüne dev-starter'ın ufuk degradelerinden "bg-horizon-sunrise" zeminini uygula.
Metin rengi text-horizon-light; başlık ve metin üst şeritte kalsın, alt açık uçta metin olmasın.
Degradeyi elle yazma, sınıfı kullan. Sınıf yoksa @ahmetakyapi/theme/theme.css'i globals.css'e ekle.`;

function UfukSayfasi() {
  return (
    <DocPage>
      <PageHero
        eyebrow="Tema · Ufuk Degradeleri"
        title="Gökyüzü Tonunda Sekiz Zemin"
        lead="Kahraman, kapak, vitrin kartı ve OG görseli için geniş, sakin degradeler. Palet ve temadan bağımsız: iki temada aynı görünürler. Birincil eylem ve marka karosu yine paletten gelir."
      />
      <div className="mt-10 flex h-40 gap-1.5 sm:h-52" aria-hidden>
        {ENTRIES.map(([id, h]) => (
          <span key={id} className={`${h.css} ${INK[h.ink]} flex flex-1 items-start justify-center rounded-2xl pt-3 shadow-raised transition-[flex-grow] duration-500 ease-[var(--ease-brand)] hover:flex-[2.5] [&_svg]:size-4`}>
            {ICONS[id]}
          </span>
        ))}
      </div>

      <Section id="ufuklar" title="Ufuklar" description="Kopyala sınıfı ve metin rengini birlikte alır. Başlık üst şeritte; açık uç boş kalır ya da görsel taşır.">
        <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
          {ENTRIES.map(([id, h], i) => (
            <Swatch key={id} h={h} index={i} total={ENTRIES.length} />
          ))}
        </ul>
      </Section>

      <Section id="canli" title="Canlı Örnek" description="Gündoğumu kahraman zemini olarak: başlık koyu üst şeritte, açık uç sayfanın beyazına yumuşakça bağlanır.">
        <div className="overflow-hidden rounded-2xl shadow-raised">
          <div className="bg-horizon-sunrise text-horizon-light px-6 pt-14 pb-40 sm:px-12 sm:pt-20 sm:pb-56">
            <p className="font-mono text-small opacity-80">Yeni · Sabah Sürümü</p>
            <p className="mt-3 max-w-xl text-display font-medium tracking-[-0.03em] sm:text-[3.25rem] sm:leading-[1.04]">Sabah Gibi Sakin Bir Başlangıç</p>
            <p className="mt-4 max-w-lg text-lead">Kurulum bir öğleden sonra sürer; ekip ilk günden aynı dili konuşur.</p>
            <span className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-horizon-light px-5 text-base font-medium text-horizon-dark">
              Hemen Başla <ArrowRight aria-hidden className="size-4" />
            </span>
          </div>
        </div>
      </Section>

      <Section id="kullanim" title="Nasıl Kullanılır" description="Üç biçim: Tailwind sınıfı, CSS değişkeni, JS değeri. Hepsi aynı token'dan.">
        <div className="grid gap-4 lg:grid-cols-2">
          <CodeBlock title="Kahraman Bölümü" code={HERO} />
          <CodeBlock title="Vitrin Kartı" code={CARD} />
          <CodeBlock title="CSS Değişkeni ve JS" code={CSS} />
          <CodeBlock title="Projeye Ekle" code={SETUP} />
        </div>
        <div className="mt-4">
          <CodeBlock title="Yapay Zeka Ajanına Görev Metni" code={PROMPT} wrap />
        </div>
      </Section>

      <Section id="kurallar" title="Kurallar" description="Ölçülen ve testle korunan üç sınır.">
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            ["Metin Üst Şeritte", "Başlık ve metin degradenin ilk %12'sinde AA (tests/contract.test.ts ölçer). Açık uçta metin yok."],
            ["Metin Rengi Token", "text-horizon-light ya da text-horizon-dark; text-strong değil, çünkü zemin temayla dönmez."],
            ["Kimlik Paletten", "Birincil eylem bg-cta, marka karosu bg-brand. Ufuk zemini birincil butonun yerini almaz."],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3 rounded-2xl bg-surface p-5">
              <IconTile horizon={(["sunrise", "faraday", "midnight"] as const)[i]}>{[<Type key="t" />, <Contrast key="c" />, <Palette key="p" />][i]}</IconTile>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-strong">{t}</h3>
                <p className="mt-1.5 text-base text-body">{d}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </DocPage>
  );
}

const meta = {
  title: "Tema/Ufuk Degradeleri",
  id: "horizon-gradients",
  component: UfukSayfasi,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Gökyüzü tonunda sekiz geniş zemin: Gündoğumu, Gece Yarısı, Faraday, Alacakaranlık, Fiyort, Lavanta, Kumul, Derin Deniz. `bg-horizon-*` sınıfı, `--horizon-*` değişkeni, `horizons` JS aynası; metin `text-horizon-light` / `text-horizon-dark`.",
      },
    },
  },
} satisfies Meta<typeof UfukSayfasi>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {
  name: "Ufuk Degradeleri",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("Gökyüzü Tonunda Sekiz Zemin");
    await expect(canvas.getByRole("heading", { name: "Gündoğumu" })).toBeInTheDocument();
    await expect(canvas.getByRole("heading", { name: "Derin Deniz" })).toBeInTheDocument();
  },
};
