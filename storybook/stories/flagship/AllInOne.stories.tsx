import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowUpRight, Blocks as BlocksIcon, ChartArea, Compass, LayoutGrid, Palette, Rocket, SwatchBook } from "lucide-react";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { buttonClass } from "@/components/ui/Button";
import { CommandPalette, type Command } from "@/components/ui/command-palette";
import { CopyButton } from "@/components/ui/copy-button";
import { PaletteSwitcher } from "@/components/ui/palette-switcher";
import { RouteProgress } from "@/components/ui/route-progress";
import { cn } from "@/lib/utils";
import { BRAND, GROUPS, GROUP_OF, num } from "./_data";
import { Blocks } from "./_blocks";
import { GALLERY_GROUPS } from "./_sections";
import { Dashboard } from "./_charts";
import { Hero } from "./_hero";
import { COVERED, STORY_COUNT, SNIPPETS, TOTAL, UNGROUPED, USED, anchorOf, inGroup } from "./_coverage";
import { PALETTE_COUNT, PALETTE_LABELS, PaletteCards, ThemeCompare } from "./_theme";
import { GroupHead, Reveal, SectionHead } from "./_ui";
import { href as pageHref } from "../_lib/href";
import { useNear, useRest, useStableJumps } from "../_lib/near";
import { testOnly } from "../_lib/testOnly";

/* Storybook içi bağlantılar: İngilizce kimlikler (ana oturumun adlandırması). */
const story = (id: string) => pageHref(id);
const PUSULA = story("demo-app--overview");
const GETTING_STARTED = story("start--overview");
const GALLERY = story("gallery--overview");

const count = (group: (typeof GROUPS)[number]["id"]) => Object.values(GROUP_OF).filter((g) => g === group).length;

const GALLERY_COUNT = GROUPS.filter((g) => g.section === "bilesenler").reduce((n, g) => n + count(g.id), 0);

const NAV = [
  { href: "#bilesenler", label: "Bileşenler" },
  { href: "#grafikler", label: "Grafikler" },
  { href: "#bloklar", label: "Bloklar" },
  { href: "#tema", label: "Tema" },
  { href: "#kurulum", label: "Kurulum" },
] as const;

const go = (hash: string) => () => document.querySelector(hash)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

const COMMANDS: Command[] = [
  ...NAV.map((n, i) => ({
    id: n.href,
    label: `${n.label} Bölümüne Git`,
    group: "Bölümler",
    icon: [<LayoutGrid key="0" />, <ChartArea key="1" />, <BlocksIcon key="2" />, <Palette key="3" />, <Rocket key="4" />][i],
    onSelect: go(n.href),
  })),
  ...Object.entries(PALETTE_LABELS).map(([id, label]) => ({
    id: `palet-${id}`,
    label: `Palet: ${label}`,
    group: "Paletler",
    icon: <SwatchBook />,
    keywords: [id, "renk"],
    onSelect: () => {
      document.documentElement.dataset.palette = id;
    },
  })),
];

const STEPS = [
  { t: "Şablonu Aç", d: "Next 16 + Tailwind v4 + motion; token'lar, tema ve hook'lar hazır gelir.", code: "/new-project kiyi-kahve" },
  { t: "Bileşeni Al", d: "Paket değil kaynak: dosya components/ui altına kopyalanır, senin olur.", code: "/snippet chart-card\n# ya da\ncp ~/dev-starter/snippets/ui/chart-card.tsx components/ui/" },
  { t: "Paleti Seç", d: "html'e tek öznitelik; açık ve koyu tema kendiliğinden döner.", code: '<html data-palette="jade" data-theme="light">' },
];

/* --- Parçalar ------------------------------------------------------------ */

function TopBar() {
  return (
    <div className="sticky top-0 z-30 border-b border-line-soft bg-page/85 backdrop-blur-md">
      {/* Telefonda bölümler ikinci satırda, yana kayan şerit: sayfa uzun, menüsüz kalmasın. */}
      <nav aria-label="Sayfa Bölümleri" className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 px-5 sm:px-8 md:h-14 max-md:pt-1.5">
        <a href="#ust" className="flex min-h-11 items-center gap-2 text-base font-semibold text-strong">
          <span aria-hidden className="size-5 rounded-md bg-brand" />
          dev-starter
        </a>
        <ul className="flex items-center gap-1 max-md:order-last max-md:-mx-5 max-md:w-[calc(100%+2.5rem)] max-md:overflow-x-auto max-md:px-3 max-md:[scrollbar-width:none] md:ml-auto [&>li]:shrink-0">
          {NAV.map((n) => (
            <li key={n.href}>
              <a href={n.href} className="inline-flex min-h-11 items-center rounded-full px-3 text-small font-medium text-body transition-colors hover:bg-surface-raised hover:text-strong">
                {n.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#kapsam" className="relative ml-auto rounded-full bg-success-wash px-2.5 py-1 text-small before:absolute before:-inset-x-1 before:-inset-y-3 font-semibold text-success tabular-nums md:ml-2">
          {COVERED}/{TOTAL}
          <span className="sr-only"> bileşen bu sayfada</span>
        </a>
      </nav>
    </div>
  );
}

function Numbers() {
  const items = [
    { value: TOTAL, label: "Bileşen Dosyası", note: "snippets/ui; şablonla gelen buton, alan ve panel ayrıca" },
    { value: count("grafik"), label: "Grafik", note: "kart kabıyla, bağımlılıksız SVG" },
    { value: count("blok"), label: "Blok", note: "kabuk, sohbet, giriş, ayarlar" },
    { value: PALETTE_COUNT, label: "Palet", note: "tek öznitelikle değişir" },
    { value: 2, label: "Tema", note: "açık ve koyu, her ikisinde AA" },
    { value: STORY_COUNT, label: "Hikaye", note: "bu katalogda, kaynaktan sayıldı" },
  ];
  return (
    <section aria-labelledby="sayilar" className="mt-24 sm:mt-32">
      <h2 id="sayilar" className="sr-only">
        Sayılarla Katalog
      </h2>
      <dl className="grid grid-cols-2 gap-1.5 rounded-2xl bg-surface p-1.5 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((it) => (
          <div key={it.label} className="flex flex-col rounded-xl bg-overlay p-5 shadow-raised">
            <dt className="order-2 mt-1 text-base font-semibold text-strong">{it.label}</dt>
            <dd className="order-1 text-[clamp(2.25rem,4vw,3rem)] leading-none font-semibold tracking-[-0.04em] text-strong tabular-nums">{num.format(it.value)}</dd>
            <dd className="order-3 mt-1 text-small text-muted">{it.note}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Section({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-baslik`} className={cn("mt-28 scroll-mt-28 sm:mt-40 md:scroll-mt-16", className)}>
      {children}
    </section>
  );
}

function GroupJump() {
  return (
    <ul className="mt-8 flex flex-wrap gap-1.5" aria-label="Gruplar">
      {GALLERY_GROUPS.map((section) => ({ id: section.id, title: section.title || GROUPS.find((g) => g.id === section.ids[0])!.title, n: section.ids.reduce((n, x) => n + count(x), 0) })).map((g) => (
        <li key={g.id}>
          <a
            href={`#grup-${g.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-overlay px-3.5 text-small font-medium text-strong shadow-raised transition-[border-color] hover:border-line-strong"
          >
            {g.title}
            <span className="text-muted tabular-nums">{g.n}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Coverage() {
  const groups = [...GROUPS.map((g) => ({ id: g.id as string, title: g.title, names: inGroup(g.id) })), ...(UNGROUPED.length ? [{ id: "grupsuz", title: "Grupsuz", names: UNGROUPED }] : [])];
  return (
    <>
      <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="text-[clamp(2.5rem,5.5vw,3.5rem)] leading-none font-medium tracking-[-0.04em] text-strong tabular-nums">
            {COVERED}/{TOTAL}
          </span>
          <span className="text-read text-body">bileşen bu sayfanın kaynağında içe aktarılıyor</span>
        </p>
      {/* Sütun akışı: grupların boyu 4 ile 37 arasında, ızgarada kısa grupların altı boş kalırdı. */}
      <div className="mt-10 columns-2 gap-x-4 sm:gap-x-8 lg:columns-4 max-sm:[&_a]:text-micro max-sm:[&_a]:[overflow-wrap:anywhere]">
        {groups.map((g) => (
          <div key={g.id} className="pb-8">
            <h3 className="flex break-after-avoid items-baseline justify-between border-b border-line pb-2 text-base font-semibold text-strong">
              {g.title}
              <span className="font-mono text-micro font-normal text-muted tabular-nums">{g.names.length}</span>
            </h3>
            <ul className="mt-2 grid gap-0.5">
              {g.names.map((name) => {
                const used = USED.includes(name);
                return (
                  <li key={name}>
                    <a
                      href={anchorOf(name)}
                      className={cn(
                        "flex min-h-8 items-center gap-2 rounded-md px-1.5 pointer-coarse:min-h-11 font-mono text-small transition-colors hover:bg-surface-raised",
                        used ? "text-body hover:text-strong" : "text-danger",
                      )}
                    >
                      <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", used ? "bg-success" : "bg-danger")} />
                      {name}
                      {used ? null : <span className="sr-only"> (bu sayfada yok)</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}

function Install() {
  return (
    <>
      <ol className="grid gap-4 lg:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.t} className="flex min-w-0 flex-col rounded-2xl bg-surface p-2">
            <div className="px-4 pt-4 pb-5">
              <p className="font-mono text-small text-muted tabular-nums">0{i + 1}</p>
              <p className="mt-5 text-title font-semibold tracking-[-0.02em] text-strong">{s.t}</p>
              <p className="mt-1.5 text-base text-body">{s.d}</p>
            </div>
            <div className="relative mt-auto rounded-xl bg-overlay shadow-raised">
              <pre className="mr-11 p-4 pr-1 font-mono text-small leading-relaxed break-words whitespace-pre-wrap text-strong">
                <code>{s.code}</code>
              </pre>
              <div className="absolute top-0 right-0">
                <CopyButton value={s.code} label={`Adım ${i + 1} kodunu kopyala`} className="size-11" />
              </div>
            </div>
          </li>
        ))}
      </ol>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {[
          { href: PUSULA, icon: <Compass />, t: "Pusula'yı Aç", d: `Aynı ${TOTAL} bileşen, gezilebilen gerçek bir uygulamada.` },
          { href: GALLERY, icon: <LayoutGrid />, t: "Vitrine Geç", d: "Grup grup vitrin sayfaları, her bileşen ayrı kuyuda." },
          { href: GETTING_STARTED, icon: <Rocket />, t: "Başlangıç", d: "Tasarım dilinin ilkeleri ve token sayfaları." },
        ].map((l) => (
          <li key={l.t}>
            <a href={l.href} target="_top" className="group flex h-full items-start gap-4 rounded-2xl border border-line p-5 transition-colors hover:bg-surface">
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-overlay text-strong shadow-raised [&_svg]:size-4">
                {l.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-base font-semibold text-strong">{l.t}</span>
                <span className="mt-1 block text-small text-body">{l.d}</span>
              </span>
              <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-strong" />
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

/* --- Sayfa --------------------------------------------------------------- */

/**
 * 250 canlı bileşen birlikte bağlanınca sayfa yavaş makinede saniyelerce donuyor, sonra da boştayken
 * bir çekirdeği dolduruyordu (ölçüldü, 29 Aralık 2026). Bölüm yaklaşınca bağlanır, uzaklaşınca dinlenir;
 * o ana kadar yerini aynı ızgarada kuyular tutar. Testte hepsi sırayla bağlanır.
 */
function LazyPart({ id, cells, children }: { id: string; cells: number; children: ReactNode }) {
  const place = useRef<HTMLDivElement>(null);
  const near = useNear(place, id);
  useRest(() => place.current, near);
  return (
    <div ref={place}>
      {near ? (
        children
      ) : (
        <div aria-hidden className="grid grid-cols-1 gap-x-4 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: cells }, (_, i) => (
            <div key={i} className="ds-lazy-cell h-80 rounded-2xl bg-surface" />
          ))}
        </div>
      )}
    </div>
  );
}

/** Kapsam dizinindeki `#b-<dosya>` hangi bölümde: bölüm bağlanmadan bağlantının hedefi yoktur. */
const partOf = (anchor: string) => {
  const group = GROUP_OF[anchor.replace(/^b-/, "")];
  if (group === "grafik") return "grafikler";
  if (group === "blok") return "bloklar";
  return GALLERY_GROUPS.find((g) => (g.ids as readonly string[]).includes(group))?.id;
};

function AllInOnePage() {
  useStableJumps(partOf);
  return (
    <div id="ust" className="min-h-dvh w-full bg-page text-body">
      {/* Tek sayfada iki yüz elli bileşen yan yana: birincil buton hepsinde aynı vurgu renginde. Degrade ve koyu hap
          kendi sayfalarında kalır, köşe de tek; burada üç ayrı "birincil" yan yana durunca hangisi önemli belli olmuyordu. */}
      <style href="aio-tek-birincil" precedence="default">{`
        #ust :is(a, button):is(.bg-cta, .bg-strong):not([aria-pressed], [aria-checked], [aria-current], [role]) { background: var(--primary); color: var(--on-primary); }
        #ust :is(a, button):is(.bg-cta, .bg-strong):not([aria-pressed], [aria-checked], [aria-current], [role]):not(:disabled, [aria-disabled="true"]):hover { background: var(--primary-hover); filter: none; }
        #ust :is(a, button):is(.bg-cta, .bg-strong, .bg-primary):is(.rounded-lg, .rounded-xl, .rounded-full):not([aria-pressed], [aria-checked], [aria-current], [role], .size-7, .size-8, .size-9, .size-10, .size-11) { border-radius: var(--radius-md); }
      `}</style>
      <Suspense fallback={null}>
        <RouteProgress />
      </Suspense>
      <TopBar />
      <main className="mx-auto max-w-7xl px-5 pt-14 pb-40 sm:px-8 sm:pt-24">
        <Hero covered={COVERED} total={TOTAL} pusulaHref={PUSULA} />
        <Numbers />

        <Section id="bilesenler">
          <SectionHead
            id="bilesenler-baslik"
            index="01"
            eyebrow="Bileşenler"
            title={
              <>
                {GALLERY_COUNT} Parça <span className="text-muted">Hepsi Canlı</span>
              </>
            }
            lead="Her biri kendi kuyusunda, gerçek veriyle ve tıklanabilir: menüler açılır, takvim oklarla gezilir, pencere odak tuzağıyla gelir."
          />
          <GroupJump />
          <div className="mt-14 grid gap-20">
            {GALLERY_GROUPS.map(({ id, ids, title, note: noteOf, Group }) => {
              const parts = ids.map((x) => GROUPS.find((g) => g.id === x)!);
              const note = noteOf ?? parts[0].note;
              return (
                <section key={id} id={`grup-${id}`} aria-labelledby={`grup-${id}-baslik`} className="grid scroll-mt-20 gap-8">
                  <GroupHead id={`grup-${id}-baslik`} title={title || parts[0].title} count={ids.reduce((n, x) => n + count(x), 0)} note={note} />
                  <LazyPart id={id} cells={ids.reduce((n, x) => n + count(x), 0)}>
                    <Reveal>
                      <div className="grid gap-10">
                        <Group />
                      </div>
                    </Reveal>
                  </LazyPart>
                </section>
              );
            })}
          </div>
        </Section>

                <Section id="grafikler">
          <SectionHead
            id="grafikler-baslik"
            index="02"
            eyebrow="Grafikler"
            title={
              <>
                {count("grafik")} Grafik <span className="text-muted">Tek Bir Pano</span>
              </>
            }
            lead="Kanal payı akışın kaynaklarıyla, huninin son aşaması ısı haritasının Ekim toplamıyla, abonelik halkası abone sayısıyla aynı. Hiçbir toplam elle yazılmadı."
          />
          <div className="mt-10">
            <LazyPart id="grafikler" cells={count("grafik")}>
              <Reveal>
                <div id="b-chart-card" className="scroll-mt-20">
                  <Dashboard />
                </div>
              </Reveal>
            </LazyPart>
          </div>
        </Section>

                <Section id="bloklar">
          <SectionHead
            id="bloklar-baslik"
            index="03"
            eyebrow="Bloklar"
            title={
              <>
                Parçalar Birleşince <span className="text-muted">Ürün Olur</span>
              </>
            }
            lead="Uygulama kabuğunun içinde yapay zeka asistanı planını adım adım yürütür; yaz ve gönder, cevap gelir. Giriş kartı ile ayarlar penceresi aynı dilde."
          />
          <div className="mt-10">
            <LazyPart id="bloklar" cells={count("blok")}>
              <Reveal>
                <Blocks />
              </Reveal>
            </LazyPart>
          </div>
        </Section>

                <Section id="tema">
          <SectionHead
            id="tema-baslik"
            index="04"
            eyebrow="Tema"
            title={
              <>
                On Palet <span className="text-muted">İki Tema</span>
              </>
            }
            lead="Sistem renkleri nötr kalır; palet yalnızca birincil eylemi, marka karosunu ve kısa başlığı boyar. Bir karta dokun: bütün sayfa o paletle döner."
          />
          <div className="mt-10">
            <LazyPart id="tema" cells={3}>
              <PaletteCards />
            </LazyPart>
          </div>
          <p id="b-palette-switcher" className="mt-4 scroll-mt-20 text-small text-muted">
            Aynı seçim ekranın altında yüzen palet hapında da (<code className="font-mono">palette-switcher</code>); yanındaki anahtar açık ve koyu temayı değiştirir.
          </p>
          <div className="mt-14">
            <ThemeCompare />
          </div>
        </Section>

                <Section id="kapsam">
          <SectionHead
            id="kapsam-baslik"
            index="05"
            eyebrow="Kapsam"
            title={
              <>
                Kaynaktan <span className="text-muted">Sayıldı</span>
              </>
            }
            lead={`Liste snippets/ui klasöründen (${SNIPPETS.length} dosya) ve bu sayfanın kaynak dosyalarındaki içe aktarımlardan derleme anında çıkar. Buton, alan ve panel gibi şablonla gelen parçalar bu sayıda yok; Bütün Bileşenler sayfası onları da sayar. Bir ada dokun, kuyusuna gidersin.`}
          />
          <div className="mt-10">
            <Coverage />
          </div>
        </Section>

                <>
          <Section id="kurulum">
            <SectionHead
              id="kurulum-baslik"
              index="06"
              eyebrow="Kurulum"
              title={
                <>
                  Üç Adımda <span className="text-muted">Senin Projende</span>
                </>
              }
            />
            <div className="mt-10">
              <Install />
            </div>
          </Section>

          <footer className="mt-28 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-small text-muted">
            <span>dev-starter · 2 Kasım 2026</span>
            <span>Örnek Veri: {BRAND.name}, {BRAND.city}</span>
            <a href="#ust" className={buttonClass({ variant: "ghost", size: "sm" })}>
              Başa Dön
            </a>
          </footer>
        </>
      </main>
      <CommandPalette commands={COMMANDS} placeholder="Bölüm ya da palet ara" />
      {/* Palet çubuğu kahramanın grafiğine binmesin: ilk ekran geçilince belirir (Sakin Akış: yüzen çubuk içerikten sonra). */}
      <LatePaletteSwitcher />
    </div>
  );
}

/** Palet çubuğu ilk ekran boyu kaydırılınca gelir; geri çıkınca kaybolmaz (bir kez açılır). */
function LatePaletteSwitcher() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (shown) return;
    const check = () => window.scrollY > window.innerHeight * 0.8 && setShown(true);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [shown]);
  return shown ? <PaletteSwitcher initialPalette="signature" initialTheme="light" /> : null;
}

/* --- Hikaye --------------------------------------------------------------- */

const meta = {
  title: "Her Şey Bir Arada",
  id: "showcase",
  component: AllInOnePage,
  // Tam ekran vitrin sayfası: otomatik belge sayfası işe yaramaz ve kök adreste
  // ilk açılan kayıt olurdu. Ziyaretçi doğrudan sayfanın kendisini görür.
  tags: ["!autodocs"],
  parameters: {
    // a11y TODO (Galeri: Odak yığını soluk öğeleri ve StackedBarChart buton adı (öteki hikayelerde ayrıca işaretli)): bkz. storybook/A11Y-STATUS.md
    a11y: { test: "todo" },
    layout: "fullscreen",
    docs: {
      description: {
        component:
          `Kataloğun vitrin yüzü: ${TOTAL} bileşenin hepsi tek uzun sayfada, tek bir kurgunun (Kıyı Kahve, İzmir) tutarlı verisiyle. Kahraman kompozisyonu, sayılar, grup grup canlı bileşen galerisi, ${count("grafik")} grafiklik pano, bloklar, ${PALETTE_COUNT} palet ve iki tema, kapsam dizini ve kurulum. Sayıların hepsi derleme anında ölçülür: bileşenler \`import.meta.glob\` ile snippets/ui klasöründen, kapsam bu sayfanın içe aktarımlarından.`,
      },
    },
  },
} satisfies Meta<typeof AllInOnePage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllInOne: Story = {
  name: "Tüm Kütüphane",
  play: testOnly(async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const root = document.documentElement;
    const before = root.dataset.palette ?? "signature";
    // 1. Kapsam tam: kaynaktan ölçülen oran.
    await expect(COVERED).toBe(TOTAL);
    await expect(canvas.getAllByText(`${COVERED}/${TOTAL}`).length).toBeGreaterThan(0);
    // 2. Palet kartı <html data-palette>ı değiştirir, alttaki hap aynı seçimi gösterir.
    // Bölümler ilk ekrandan sonra sırayla bağlanır; tema bölümü gelene kadar bekle.
    // Beklerken rol sorgusu yok: `findByRole` her DOM değişikliğinde bütün sayfayı baştan tarar, bağlamayı yavaşlatır.
    await waitFor(() => expect(canvasElement.querySelector('ul[aria-label="Paletler"]')).not.toBeNull(), { timeout: 30_000, interval: 250 });
    const cards = within(canvas.getByRole("list", { name: "Paletler" }));
    await userEvent.click(cards.getByRole("button", { name: /^Kırmızı / }));
    await waitFor(() => expect(root.dataset.palette).toBe("ruby"));
    await waitFor(() => expect(cards.getByRole("button", { name: /^Kırmızı / })).toHaveAttribute("aria-pressed", "true"), { timeout: 5_000 });
    // 3. Geri al: toolbar'daki seçim neyse o.
    root.dataset.palette = before;
    window.scrollTo({ top: 0 });
    await waitFor(() => expect(cards.getByRole("button", { name: new RegExp(`^${PALETTE_LABELS[before as keyof typeof PALETTE_LABELS] ?? "Mavi"} `) })).toHaveAttribute("aria-pressed", "true"), { timeout: 5_000 });
    (document.activeElement as HTMLElement | null)?.blur();
  }),
};
