import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ArrowRight, ArrowUpRight, Bot, CircleCheck, CreditCard, Download, Hand, MousePointerClick, Package, PackageOpen, Palette, Rocket, SquareTerminal, Terminal, Type, UserPlus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClass } from "@/components/ui/Button";
import { ChartCard } from "@/components/ui/chart-card";
import { CodeBlock } from "@/components/ui/code-block";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { StageBars } from "@/components/ui/stage-bars";
import { Switch } from "@/components/ui/switch";
import { TrackBarChart } from "@/components/ui/track-bar-chart";
import { palettes } from "../../../packages/@ahmet/theme/tokens";
import { expect, userEvent, within } from "storybook/test";
import { DocPage, Note, PageHero, Section, Token, storyHref } from "./_lib/doc";
import { href as pageHref } from "../_lib/href";
import { PathPicker, Timeline } from "../_lib/install-ui";
import { under } from "../cover/_map";

/* Kataloğun vitrin yüzü. Kompozisyondaki her parça gerçek snippet
   bileşeni; renkler toolbar'daki tema ve paletle döner. */

const WEEK = [
  { label: "Pzt", value: 42 },
  { label: "Sal", value: 58 },
  { label: "Çar", value: 51 },
  { label: "Per", value: 73 },
  { label: "Cum", value: 66 },
  { label: "Cmt", value: 31 },
  { label: "Paz", value: 24 },
];

/** The session card does what its two buttons say: postpone by an hour, start and finish. */
function SessionCard() {
  const [hour, setHour] = useState(14);
  const [phase, setPhase] = useState<"ready" | "live" | "done">("ready");
  return (
    <div className="rounded-xl bg-surface p-2">
      <div className="flex items-center justify-between gap-3 px-3 pt-3 pb-2">
        <div>
          <p className="text-small font-medium text-muted">Seans Takvimi</p>
          <p role="status" className="mt-1 text-title font-semibold text-strong">
            Perşembe, {hour}.30
          </p>
        </div>
        <Badge tone={phase === "live" ? "primary" : "success"} dot>
          {phase === "ready" ? "Onaylandı" : phase === "live" ? "Sürüyor" : "Tamamlandı"}
        </Badge>
      </div>
      <div className="rounded-lg bg-overlay px-4 py-1 shadow-raised">
        <Switch label="Hatırlatma Gönder" hint="Seanstan bir saat önce SMS" defaultChecked />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 pt-3 pb-2">
        <AvatarGroup size="sm" label="Katılımcılar" people={[{ name: "Derya Aksoy" }, { name: "Kerem Yıldız" }, { name: "Selin Başaran" }]} />
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={phase !== "ready"}
            onClick={() => setHour((h) => (h >= 18 ? 9 : h + 1))}
          >
            Ertele
          </Button>
          <Button variant="primary" size="sm" onClick={() => setPhase((p) => (p === "ready" ? "live" : p === "live" ? "done" : "ready"))}>
            {phase === "ready" ? "Başlat" : phase === "live" ? "Bitir" : "Yeni Seans"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Visit, sign-up, active, paid. The rates on the card are worked out from these. */
const FUNNELS = {
  gun: { stages: [394, 251, 134, 37], change: -0.6, since: "düne göre" },
  hafta: { stages: [2760, 1820, 980, 281], change: 1.1, since: "geçen haftaya göre" },
  ay: { stages: [11800, 7900, 4310, 1240], change: 2.4, since: "geçen aya göre" },
} as const;

function Composition() {
  const [range, setRange] = useState<keyof typeof FUNNELS>("ay");
  const { stages, change, since } = FUNNELS[range];
  return (
    <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr]">
      <ChartCard
        id="giris-huni"
        label="Kayıt Hunisi"
        value={`%${((100 * stages[3]) / stages[0]).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`}
        change={change}
        changeLabel={since}
        action={
          <SegmentedControl
            aria-label="Zaman Aralığı"
            size="sm"
            value={range}
            onValueChange={setRange}
            options={[
              { value: "gun", label: "Gün" },
              { value: "hafta", label: "Hafta" },
              { value: "ay", label: "Ay" },
            ]}
          />
        }
        footer={
          // Aşamalar tek renk (aynı ölçünün adımları); altta renk lejantı yerine adım dönüşümleri.
          <dl className="grid grid-cols-3 gap-2 px-1 pb-1">
            {[
              "Ziyaret → Kayıt",
              "Kayıt → Aktif",
              "Aktif → Ücretli",
            ].map((step, i) => (
              <div key={step} className="grid content-between rounded-lg bg-overlay px-3 py-2.5 shadow-raised">
                <dt className="text-small text-pretty text-muted">{step}</dt>
                <dd className="mt-0.5 text-base font-semibold text-strong tabular-nums">%{Math.round((100 * stages[i + 1]) / stages[i])}</dd>
              </div>
            ))}
          </dl>
        }
      >
        <StageBars
          title="Kayıt Hunisi"
          stages={[
            { label: "Ziyaret", value: stages[0], icon: <MousePointerClick /> },
            { label: "Kayıt", value: stages[1], icon: <UserPlus /> },
            { label: "Aktif", value: stages[2] },
            { label: "Ücretli", value: stages[3], icon: <CreditCard /> },
          ]}
        />
      </ChartCard>
      <div className="grid gap-3 lg:grid-rows-[auto_1fr]">
        <SessionCard />
        <ChartCard id="giris-hafta" label="Haftalık Seans" value="345" change={6.1} changeLabel="geçen haftaya göre">
          <TrackBarChart title="Haftalık Seans" data={WEEK} series={1} height="h-28" />
        </ChartCard>
      </div>
    </div>
  );
}

const PRINCIPLES = [
  { t: "Nötr Sistem", d: "Zemin, metin ve çizgi gri. Renk yalnızca paletten ve veriden gelir." },
  { t: "Derinlik Tondan", d: "Gri kuyu, beyaz karo. Gölge yalnızca gerçekten yüzen katmanda." },
  { t: "Degrade Üç Yerde", d: "Kısa başlık, tek birincil eylem, marka karosu. Hepsi tek aile." },
  { t: "Tek Eğri", d: "Her geçiş cubic-bezier(0.22, 1, 0.36, 1); hareketi azaltana saygı." },
];

/* Tema sayfaları: her kartın küçük bir canlı önizlemesi var. */
const THEME_PAGES: { id: string; title: string; text: string; preview: ReactNode }[] = [
  {
    id: "colors--overview",
    title: "Renkler",
    text: "Sistem rolleri iki temada, WCAG oranlarıyla.",
    preview: (
      <div className="flex items-end gap-1.5">
        <span className="size-8 rounded-md border border-line bg-page" />
        <span className="size-8 rounded-md bg-surface" />
        <span className="size-8 rounded-md bg-surface-raised" />
        <span className="grid size-8 place-items-center rounded-md text-small font-semibold text-strong">Aa</span>
        <span className="grid size-8 place-items-center rounded-md text-small font-semibold text-muted">Aa</span>
      </div>
    ),
  },
  {
    id: "palettes--all",
    title: "Paletler",
    text: "On palet; CTA, karo ve display başlık.",
    preview: (
      <div className="flex gap-1">
        {Object.values(palettes).map((p, i) => (
          <span key={i} className="h-8 w-3.5 rounded-full" style={{ backgroundImage: p.light.brandGradient }} />
        ))}
      </div>
    ),
  },
  {
    id: "typography--overview",
    title: "Tipografi",
    text: "Rol adlı punto ölçeği ve font presetleri.",
    preview: (
      <p className="flex items-baseline gap-2 text-strong">
        <span className="text-display font-semibold tracking-[-0.04em]">Ağ</span>
        <span className="text-title font-medium">Ağ</span>
        <span className="text-small">Ağ</span>
      </p>
    ),
  },
  {
    id: "surfaces--overview",
    title: "Yüzeyler",
    text: "Sayfa, kuyu, karo, katman; köşe ve gölge.",
    preview: (
      <div className="w-24 rounded-lg bg-surface p-1.5">
        <div className="h-4 rounded-sm bg-overlay shadow-raised" />
        <div className="mt-1 h-4 rounded-sm bg-overlay shadow-raised" />
      </div>
    ),
  },
  {
    id: "chart-colors--overview",
    title: "Grafik Renkleri",
    text: "Altı seri, iz ve mürekkep.",
    preview: (
      <div className="flex h-9 items-end gap-1">
        {["bg-chart-1 h-9", "bg-chart-2 h-6", "bg-chart-3 h-7", "bg-chart-4 h-4", "bg-chart-5 h-5", "bg-chart-6 h-8"].map((c) => (
          <span key={c} className={`w-3 rounded-sm ${c}`} />
        ))}
      </div>
    ),
  },
  {
    id: "motion--overview",
    title: "Hareket",
    text: "İmza eğrisi, süreler, yaylar.",
    preview: (
      <svg viewBox="0 0 60 36" className="h-9 w-16">
        <path d="M 2 34 C 15 2, 22 2, 58 2" className="stroke-primary" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "horizon-gradients--overview",
    title: "Ufuk Degradeleri",
    text: "Gündoğumu, Gece Yarısı, Faraday ve beş atmosfer daha: kahraman ve kapak zemini.",
    preview: (
      <span className="flex gap-1.5">
        {["bg-horizon-sunrise", "bg-horizon-midnight", "bg-horizon-faraday", "bg-horizon-dusk"].map((c) => (
          <span key={c} className={`h-14 w-6 rounded-md ${c}`} />
        ))}
      </span>
    ),
  },
  {
    id: "calm-rhythm--overview",
    title: "Sakin Akış Ritmi",
    text: "Punto, yarıçap, kuyu ve karo, şekille durum, hareket tablosu: yönün ölçülen değerleri canlı.",
    preview: (
      <span className="flex items-end gap-2">
        {[12, 14, 17, 20, 28].map((px) => (
          <span key={px} className="leading-none font-medium text-strong" style={{ fontSize: px }}>
            Aa
          </span>
        ))}
      </span>
    ),
  },
];

const OTHER = [
  { t: "Bileşenler", id: "components--overview", query: "", d: "Butondan diyaloğa; her biri durumları ve klavye davranışıyla." },
  { t: "Grafikler", id: "components--overview", query: "type=Grafikler", d: `ChartCard kuyusunda, lejant karolarıyla ${under("Grafikler").length} grafik.` },
  { t: "Bloklar", id: "components--overview", query: "type=Bloklar", d: "Uygulama kabuğu, sohbet, giriş, ayarlar: birleşmiş parçalar." },
  { t: "Ekranlar", id: "screens--overview", query: "", d: "Şablonların tam sayfaları, iki temada." },
];

const STEPS = [
  {
    t: "Bileşeni Projeye Ekle",
    d: "Paket değil kaynak: dosya components/ui altına gelir, senin olur. Beş yol aşağıda.",
    code: "npx shadcn@latest add \\\n  https://dev-starter-storybook.vercel.app/r/chart-card.json",
  },
  {
    t: "Paleti Seç",
    d: "Şablonda signature hazır, diğerleri palettes.css'te; html'e bir öznitelik yeter. Kendi projende renkler için bir kez tokens.json eklenir.",
    code: '/* app/globals.css */\n@import "tailwindcss";\n@import "./palettes.css";\n\n<html data-palette="cobalt" data-theme="light">',
  },
  {
    t: "Yazı Tipini Bağla",
    d: "Şablondaki fonts.ts'ten bir preset seç: board, Inter ve JetBrains Mono'dur, Türkçe harfleri tamdır. Kendi projende bu adımı atla.",
    code: '// app/layout.tsx\nimport { fontClass } from "./fonts";\n<html className={fontClass("board")}>',
  },
];

const REGISTRY = "https://dev-starter-storybook.vercel.app/r";

type Way = { value: string; label: string; lead: string; icon: ReactNode; meta: string; short: string; steps: { t: string; d: string; code: string; title: string }[] };

const WAYS: Way[] = [
  {
    value: "ai",
    short: "Ajan yazar, kurar, yerleştirir.",
    icon: <Bot />,
    meta: "≈ 1 dk · Claude Code",
    label: "Yapay Zeka ile",
    lead: "Ajan dosyaları yazar, paketleri kurar, bileşeni yerine koyar. dev-starter kuruluysa komutlar hazır; değilse görev metnini yapıştır.",
    steps: [
      {
        t: "dev-starter Komutları (Claude Code)",
        d: "Depoyu bir kez klonla ve bootstrap'i çalıştır; komutlar her projede açılır.",
        title: "Terminal",
        code: "git clone https://github.com/ahmetakyapi/dev-starter ~/dev-starter\nbash ~/dev-starter/machine/bootstrap.sh",
      },
      {
        t: "Projede Kullan",
        d: "Bileşen, tema ya da yeni proje: ne istediğini komutun yanına yaz.",
        title: "Claude Code",
        code: "/snippet date-picker rezervasyon formunda\n/theme cobalt\n/new-project rezervasyon-paneli",
      },
      {
        t: "dev-starter Yoksa: Görev Metni",
        d: "Claude Code, Cursor ya da Copilot'a yapıştır. Her bileşenin belgesinde o bileşene özel, adım adım metin var.",
        title: "Ajan için Görev Metni",
        code: `Bu Next.js (Tailwind v4) projesine dev-starter kütüphanesinden "date-picker" bileşenini ekle.\n1. npx shadcn@latest add ${REGISTRY}/date-picker.json (components.json yoksa önce npx shadcn@latest init)\n2. Token'lar yoksa bir kez: npx shadcn@latest add ${REGISTRY}/tokens.json\n3. Var olan dosyanın üstüne yazma, hex renk yazma, token sınıfı kullan.\n4. Bileşeni şurada kullan: <BURAYI DOLDUR>. typecheck ve lint temiz geçsin.`,
      },
    ],
  },
  {
    value: "shadcn",
    short: "Tek komut, klonlamadan.",
    icon: <Rocket />,
    meta: "≈ 30 sn · her Next projesi",
    label: "shadcn",
    lead: "Her Next projesinde, depoyu klonlamadan. Bağımlı bileşenler, yardımcı dosyalar ve npm paketleri kendiliğinden gelir.",
    steps: [
      { t: "Bir Kez Hazırla", d: "Projede components.json yoksa.", title: "Terminal", code: "npx shadcn@latest init" },
      { t: "Bileşeni Ekle", d: "Adres her bileşenin Projeye Ekle bloğunda.", title: "Terminal", code: `npx shadcn@latest add ${REGISTRY}/date-picker.json` },
      { t: "Token'ları Ekle", d: "Bir kez: renkler, yazı tipleri ve hareket sağlayıcısı. Şablonla açılan projede hazır.", title: "Terminal", code: `npx shadcn@latest add ${REGISTRY}/tokens.json` },
    ],
  },
  {
    value: "add-ui",
    short: "Üstüne yazmaz, farkı söyler.",
    icon: <SquareTerminal />,
    meta: "Depo klonluysa",
    label: "dev-starter Aracı",
    lead: "Depo bilgisayarındaysa en güvenli yol: var olan dosyanın üstüne yazmaz, farkı söyler, eksik token ve sağlayıcıyı uyarır.",
    steps: [
      { t: "Listele", d: "Bütün bileşenler, kategorileriyle.", title: "Terminal", code: "node ~/dev-starter/scripts/add-ui.mjs --list" },
      { t: "Önce Dene", d: "Hiçbir şey yazmadan ne olacağını gösterir.", title: "Terminal", code: "node ~/dev-starter/scripts/add-ui.mjs . date-picker --dry-run" },
      { t: "Kur", d: "Dosyaları kopyalar, eksik paketleri kurar (--install).", title: "Terminal", code: "node ~/dev-starter/scripts/add-ui.mjs . date-picker chart-card --install" },
    ],
  },
  {
    value: "npm",
    short: "Tema ve kit paket olarak.",
    icon: <Package />,
    meta: "Kopyalamadan",
    label: "npm Paketi",
    lead: "Kaynak kopyalamadan: tema token'ları ve Next'e bağlı olmayan bileşen kiti paket olarak.",
    steps: [
      { t: "Kur", d: "Tema token'ları ve bileşen kiti.", title: "Terminal", code: "npm install @ahmetakyapi/theme @ahmetakyapi/ui motion" },
      {
        t: "CSS'e Bağla",
        d: "Tailwind node_modules'u taramaz: kit sınıfları source.css ile gelir.",
        title: "app/globals.css",
        code: '@import "tailwindcss";\n@import "@ahmetakyapi/theme/theme.css";\n@import "@ahmetakyapi/ui/source.css";',
      },
      { t: "Kullan", d: "Kökte LazyMotion sağlayıcısı şart (bileşenler m.* kullanır).", title: "app/page.tsx", code: 'import { Surface, Button, Chip } from "@ahmetakyapi/ui";' },
    ],
  },
  {
    value: "manual",
    short: "Dosyayı al, kendin kur.",
    icon: <Hand />,
    meta: "≈ 3 dk · araçsız",
    label: "Elle",
    lead: "Hiç araç kullanmadan: dosyayı GitHub'dan al, paketleri kur, token'ları bağla. Her bileşenin belgesindeki Elle sekmesi bütün dosyaları sırasıyla gösterir.",
    steps: [
      { t: "Paketleri Kur", d: "Bileşenin npm satırındaki paketler; çoğunda bu üçü yeter.", title: "Terminal", code: "npm install clsx tailwind-merge lucide-react" },
      {
        t: "Dosyayı Kopyala",
        d: "Ham dosyayı indir ya da belgedeki Kopyala butonunu kullan; bağımlı bileşenler de aynı yolla.",
        title: "Terminal",
        code: "curl -o components/ui/date-picker.tsx \\\n  https://raw.githubusercontent.com/ahmetakyapi/dev-starter/main/snippets/ui/date-picker.tsx",
      },
      { t: "Token'ları Bağla", d: "Bir kez; şablonla açılan projede hazır.", title: "app/globals.css", code: '@import "tailwindcss";\n@import "@ahmetakyapi/theme/theme.css";' },
    ],
  },
];

const STEP_ICONS = [<Download key="1" />, <Terminal key="2" />, <CircleCheck key="3" />];

function WayPanel({ way }: { way: Way }) {
  return (
    <div className="rounded-2xl bg-surface p-4 sm:p-6">
      <p className="mb-6 max-w-2xl text-read text-body">{way.lead}</p>
      <Timeline
        split
        steps={way.steps.map((st, i) => ({
          icon: STEP_ICONS[i],
          title: st.t,
          body: <p>{st.d}</p>,
          aside: <CodeBlock title={st.title} code={st.code} wrap className="bg-overlay shadow-raised" />,
        }))}
      />
    </div>
  );
}

function GirisSayfasi() {
  return (
    <DocPage>
      <div className="grid gap-10">
        {/* Bölüm kapaklarının ortak ölçeği (PageHero); display boy yalnız Tanıtım'da.
            Sakin Akış: degrade başlık yok, hiyerarşi tonla; başlıkta virgül yok. */}
        <PageHero
          className="max-w-4xl"
          eyebrow="dev-starter · Görsel Katalog"
          title={
            <>
              Sakin Yüzey <span className="text-muted">Renkli Veri</span>
            </>
          }
          lead="Ekosistemin bütün arayüzleri tek bir dille konuşur: beyaz sayfa, gri kuyu, içinde beyaz karolar. Arayüz geri çekilir, renk yalnızca veride ve tek bir birincil eylemde kalır. Bu katalogdaki her şey projeye kopyalanan gerçek kaynak."
        >
          {/* Birincil eylem Tanıtım'dakiyle aynı: marka eylemi (bg-cta), hap biçim, büyük boy. */}
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={storyHref("colors--overview")} target="_top" className={buttonClass({ variant: "brand", size: "lg", className: "rounded-full" })}>
              Temayı İncele <ArrowRight />
            </a>
            <a href="#kurulum" className={buttonClass({ variant: "secondary", size: "lg", className: "rounded-full" })}>
              Kurulum
            </a>
          </div>
        </PageHero>
        <section aria-labelledby="kompozisyon">
          <h2 id="kompozisyon" className="sr-only">
            Canlı Kompozisyon
          </h2>
          <Composition />
        </section>
        <Note>
          Üstteki Tema ve Renk butonlarını dene: kompozisyon gerçek bileşenlerden, anında döner.
        </Note>
      </div>

      <Section id="ilkeler" title="Dört İlke" description="Her bileşen ve örnek ekran bu dört kurala göre çizildi.">
        <ol className="grid gap-2 rounded-2xl bg-surface p-2 sm:grid-cols-2 lg:grid-cols-4">
          {PRINCIPLES.map((p, i) => (
            <li key={p.t} className="rounded-xl bg-overlay p-5 shadow-raised">
              <p className="font-mono text-small text-muted tabular-nums">0{i + 1}</p>
              <p className="mt-6 text-title font-semibold tracking-[-0.02em] text-strong">{p.t}</p>
              <p className="mt-2 text-base text-body">{p.d}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="tema" title="Tema" description="Token'ların kendisi: değerler kaynaktan okunur, oranlar hesaplanır.">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {THEME_PAGES.map((page, i) => (
            // Sekizinci kart (Sakin Akış Ritmi) geniş ekranda iki hücre: son satırda boş hücre kalmaz.
            <li key={page.id} className={i === 7 ? "lg:col-span-2" : undefined}>
              <a
                href={storyHref(page.id)}
                target="_top"
                className="group flex h-full flex-col rounded-2xl bg-surface p-2 transition-colors hover:bg-surface-raised"
              >
                <span aria-hidden className="grid h-28 place-items-center rounded-xl bg-overlay ring-1 ring-line-soft">
                  {page.preview}
                </span>
                <span className="flex items-start justify-between gap-3 px-3 pt-4 pb-3">
                  <span>
                    <span className="block text-title font-medium text-strong">{page.title}</span>
                    <span className="mt-1 block text-base text-body">{page.text}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-strong"
                  />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {OTHER.map((o) => (
            <li key={o.t}>
              <a href={pageHref(o.id, o.query)} target="_top" className="group flex h-full items-start justify-between gap-3 rounded-2xl border border-line p-5 transition-colors hover:bg-surface">
                <span>
                  <span className="block text-base font-semibold text-strong">{o.t}</span>
                  <span className="mt-1.5 block text-small text-body">{o.d}</span>
                </span>
                <ArrowUpRight aria-hidden className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-strong" />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="kurulum"
        title="Kurulum"
        description={
          <>
            Next 16 ve Tailwind v4 projesinde üç adım. Bileşenin kullandığı yardımcı dosyalar (<Token>@/lib/utils</Token>,{" "}
            <Token>@/lib/ds-utils</Token>, kiminde <Token>@/lib/motion</Token>) ve ikonlar aynı komutla gelir. Paletin ve yazı tipinin
            dosyaları şablonda hazır durur.
          </>
        }
      >
        <div className="rounded-2xl bg-surface p-4 sm:p-6">
          <Timeline
            split
            steps={STEPS.map((st, i) => ({
              icon: [<PackageOpen key="1" />, <Palette key="2" />, <Type key="3" />][i],
              title: st.t,
              body: <p>{st.d}</p>,
              aside: <CodeBlock title={["Terminal", "app/globals.css", "app/layout.tsx"][i]} code={st.code} wrap className="bg-overlay shadow-raised" />,
            }))}
          />
        </div>
      </Section>

      <Section
        id="baska-projeye"
        title="Başka Projeye Ekleme"
        description="Bileşenler, tema ve şablonlar herhangi bir Next projesine beş yoldan girer. Her bileşenin belgesinde aynı yollar o bileşen için hazır yazılı: sayfanın başında Projeye Ekle, altında Kurulum ve Kullanım."
      >
        <PathPicker
          label="Ekleme Yolu"
          columns={5}
          items={WAYS.map((w) => ({
            value: w.value,
            title: w.label,
            description: w.short,
            icon: w.icon,
            meta: w.meta,
            badge: w.value === "ai" ? "Önerilen" : undefined,
            panel: <WayPanel way={w} />,
          }))}
        />
      </Section>
    </DocPage>
  );
}

const meta = {
  title: "Başlangıç",
  id: "start",
  component: GirisSayfasi,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component: "Kataloğun vitrini: board dilinin manifestosu, gerçek bileşenlerden canlı kompozisyon, bölümler ve kurulum özeti.",
      },
    },
  },
} satisfies Meta<typeof GirisSayfasi>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = { name: "Başlangıç" };

/** Apart from the page itself: the click moves focus, and a visitor's page must open at its top. */
export const PeriodSwitch: Story = {
  name: "Dönem Seçimi",
  tags: ["!autodocs", "!dev"],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const month = canvas.getByRole("radio", { name: "Ay" });
    await userEvent.click(month);
    await expect(month).toHaveAttribute("aria-checked", "true");
    await userEvent.click(canvas.getByRole("button", { name: "Ertele" }));
    await expect(canvas.getByText("Perşembe, 15.30")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Başlat" }));
    await expect(canvas.getByRole("button", { name: "Bitir" })).toBeVisible();
  },
};
