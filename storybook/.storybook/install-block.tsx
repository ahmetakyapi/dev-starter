import { Controls, Description, Primary, Source, Stories, Subtitle, Title, Unstyled, useOf } from "@storybook/addon-docs/blocks";
import {
  ArrowDown,
  ArrowUpRight,
  Boxes,
  Braces,
  Bot,
  Check,
  CodeXml,
  Cpu,
  Download,
  FileCode2,
  FolderTree,
  Hand,
  Layers,
  Link2,
  ListChecks,
  MousePointerClick,
  Package,
  PackageOpen,
  Palette,
  Rocket,
  ShieldCheck,
  SquareTerminal,
  Terminal,
  WandSparkles,
  Zap,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { CodeBlock, installTabs } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import registry from "../../snippets/ui/registry.json";
import { HorizonBand, IconTile, PathPicker, Timeline, type Horizon } from "../stories/_lib/install-ui";

/**
 * Bileşen belgesinin kurulum ve kullanım katmanı. Veri tek kaynaktan,
 * `snippets/ui/registry.json` (üreten: `npm run registry:ui`); burada elle
 * yazılmış liste yok. Eşleme meta `id`sinden: kural gereği id = dosya adı,
 * istisnası (`track-bar-chart` → `bar-chart`) kayıtta `storyId` olarak durur.
 *
 * Sayfa sırası (30 Kasım 2026): başlık → "Projeye Al" (tek komut + erişim
 * bağlantıları) → açıklama → canlı örnek + prop'lar → "Kurulum ve Kullanım"
 * (Yapay Zeka ile / Komutla / Elle sekmeleri, içe aktarma satırı, örnek kod)
 * → diğer hikayeler. "Elle" sekmesi dosyaların kendisini shadcn kaydından
 * (`/r/<ad>.json`) okur: kopyalanan kaynak yayındaki kaynakla aynıdır.
 *
 * Kod blokları ve sekmeler kütüphanenin kendi `CodeBlock` ve `Tabs`
 * bileşenleri: paket yöneticisi ve kurulum aracı tercihi sayfalar arasında
 * hatırlanır (`persist`).
 */

type Item = (typeof registry.items)[number];

const REPO = "https://github.com/ahmetakyapi/dev-starter";
const RAW = "https://raw.githubusercontent.com/ahmetakyapi/dev-starter/main";

const byStory = new Map<string, Item>();
for (const item of registry.items) {
  byStory.set(item.name, item);
  if (item.storyId) byStory.set(item.storyId, item);
}
const byName = new Map(registry.items.map((item) => [item.name, item]));

function docsHref(name: string) {
  const id = byName.get(name)?.storyId ?? name;
  return `/?path=/docs/${id}--docs`;
}

const registryUrl = (item: Item) => `${registry.shadcnBase}/${item.name}.json`;
const publicDocsUrl = (item: Item) => `${registry.homepage}/?path=/docs/${item.storyId ?? item.name}--docs`;
const npmList = (item: Item) => Object.entries(item.npm).map(([name, version]) => (version ? `${name}@${version}` : name));
const usesMotion = (item: Item) => "motion" in item.npm;

/** Bileşenler ve kancalar önce, sabitler ve yardımcılar sonra: içe aktarma satırı okunur kalsın. */
function importLine(item: Item) {
  const values = [...item.exports.values].sort((a, b) => rank(a) - rank(b));
  if (!values.length) return `import "@/components/ui/${item.name}";`;
  const list = values.length > 3 ? `\n  ${values.join(",\n  ")},\n` : ` ${values.join(", ")} `;
  const types = item.exports.types.length ? `\nimport type { ${item.exports.types.join(", ")} } from "@/components/ui/${item.name}";` : "";
  return `import {${list}} from "@/components/ui/${item.name}";${types}`;
}
function rank(name: string) {
  if (/^[A-Z][a-z]/.test(name)) return 0;
  if (/^use[A-Z]/.test(name)) return 1;
  if (/^[a-z]/.test(name)) return 2;
  return 3;
}
const mainExport = (item: Item) => [...item.exports.values].sort((a, b) => rank(a) - rank(b))[0] ?? item.title;

// ─── Ortak parçalar ──────────────────────────────────────────────────────────

const pill = "max-w-full rounded-md bg-overlay px-2 py-0.5 font-mono text-micro break-all text-body shadow-raised";
const linkPill = `${pill} inline-flex items-center gap-1 underline-offset-2 transition-colors hover:text-strong hover:underline`;

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
      <dt className="w-full shrink-0 text-small text-muted sm:w-28">{label}</dt>
      <dd className="flex min-w-0 flex-1 flex-wrap gap-1.5">{children}</dd>
    </div>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-sm bg-surface-raised px-1.5 py-0.5 font-mono text-small text-strong">{children}</code>;
}

// ─── Projeye Al: başlığın altındaki özet ─────────────────────────────────────

function AccessTile({ href, icon, title, hint, horizon }: { href: string; icon: ReactNode; title: string; hint: string; horizon: Horizon }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group flex min-w-0 items-center gap-3 rounded-xl bg-overlay p-2.5 pr-3 shadow-raised ring-1 ring-line-soft transition-[translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-floating"
    >
      <IconTile horizon={horizon} size="sm">
        {icon}
      </IconTile>
      <span className="grid min-w-0 flex-1">
        <span className="truncate text-small font-semibold text-strong">{title}</span>
        <span className="truncate text-micro text-muted">{hint}</span>
      </span>
      <ArrowUpRight aria-hidden className="size-3.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
}

export function InstallBlock({ item }: { item: Item }) {
  const npm = Object.entries(item.npm);
  return (
    // Dış kat bg-page: belge sayfası temadan bağımsız beyaz; koyu temada yarı
    // saydam kuyu onun üstünde açık kalırdı (ölçüldü). Kuyu iç katta.
    <section aria-labelledby="projeye-al" className="my-6 rounded-[1.75rem] bg-page text-body">
      <div className="rounded-[1.75rem] bg-surface p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-3 px-1 pt-1 pb-3">
          <IconTile horizon="sunrise">
            <PackageOpen />
          </IconTile>
          <div className="min-w-0 flex-1">
            <h2 id="projeye-al" className="text-title font-semibold tracking-[-0.01em] text-strong">
              Projeye Al
            </h2>
            <p className="text-small text-muted">Bir komut, bağımlılıklar dahil. Aracını seç; tercih hatırlanır.</p>
          </div>
          <ul className="flex flex-wrap gap-1.5">
            <li className="inline-flex items-center gap-1 rounded-full bg-overlay px-2.5 py-1 text-micro font-medium text-body shadow-raised">
              <Boxes aria-hidden className="size-3" /> {item.category}
            </li>
            <li className="inline-flex items-center gap-1 rounded-full bg-overlay px-2.5 py-1 text-micro font-medium text-body shadow-raised">
              {item.client ? <MousePointerClick aria-hidden className="size-3" /> : <Cpu aria-hidden className="size-3" />}
              {item.client ? "İstemci" : "Sunucu"}
            </li>
          </ul>
        </div>
        <CodeBlock
          persist="install-tool"
          tabs={[
            { label: "shadcn", code: `npx shadcn@latest add ${registryUrl(item)}` },
            { label: "dev-starter", code: `node ~/dev-starter/scripts/add-ui.mjs . ${item.name}` },
            { label: "Claude Code", code: `/snippet ${item.name}` },
          ]}
          prompt
          className="bg-overlay shadow-raised"
        />
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <AccessTile href={`${REPO}/blob/main/${item.file}`} icon={<FileCode2 />} title="Kaynak Kodu" hint="GitHub'da aç" horizon="midnight" />
          <AccessTile href={`${RAW}/${item.file}`} icon={<Download />} title="Ham Dosya" hint={`${item.name}.tsx`} horizon="deep-sea" />
          <AccessTile href={`/r/${item.name}.json`} icon={<Braces />} title="Kayıt JSON" hint="shadcn kaydı" horizon="fjord" />
          <div className="flex min-w-0 items-center gap-3 rounded-xl bg-overlay p-2.5 pr-1.5 shadow-raised ring-1 ring-line-soft">
            <IconTile horizon="lavender" size="sm">
              <Link2 />
            </IconTile>
            <span className="grid min-w-0 flex-1">
              <span className="truncate text-small font-semibold text-strong">Belge Bağlantısı</span>
              <span className="truncate text-micro text-muted">Paylaşmak için kopyala</span>
            </span>
            <CopyButton value={publicDocsUrl(item)} label="Belge Bağlantısını Kopyala" />
          </div>
        </div>
        <dl className="mt-4 grid gap-2.5 px-1 lg:grid-cols-2">
          <Row label="Dosya">
            <span className={pill}>components/ui/{item.name}.tsx</span>
          </Row>
          <Row label="Bileşenler">
            {item.registryDependencies.length ? (
              item.registryDependencies.map((dep) => (
                <a key={dep} href={docsHref(dep)} target="_top" className={linkPill}>
                  {dep}
                </a>
              ))
            ) : (
              <span className="text-small text-muted">Yok</span>
            )}
          </Row>
          <Row label="npm">
            {npm.length ? (
              npm.map(([name, version]) => (
                <span key={name} className={pill}>
                  {name}
                  {version ? <span className="text-muted">@{version}</span> : null}
                </span>
              ))
            ) : (
              <span className="text-small text-muted">Yalnız React ve Next</span>
            )}
          </Row>
        </dl>
        <a
          href="#kurulum"
          className="mt-4 flex min-h-11 items-center justify-between gap-3 rounded-xl bg-overlay px-4 text-small font-medium text-strong shadow-raised ring-1 ring-line-soft transition-shadow hover:shadow-floating"
        >
          <span className="inline-flex items-center gap-2">
            <Bot aria-hidden className="size-4 text-muted" /> Yapay Zeka, Komut ve Elle Kurulum · Örnek Kod
          </span>
          <ArrowDown aria-hidden className="size-4 text-muted" />
        </a>
      </div>
    </section>
  );
}

// ─── Kurulum ve Kullanım ─────────────────────────────────────────────────────

/** Herhangi bir kodlama ajanına yapıştırılacak görev metni. */
function agentPrompt(item: Item) {
  const deps = item.registryDependencies.length ? item.registryDependencies.join(", ") : "yok";
  const npm = npmList(item);
  const lines = [
    `Bu Next.js (App Router, Tailwind v4) projesine dev-starter kütüphanesinden "${item.title}" (${item.name}) bileşenini ekle.`,
    "",
    "1. Kurulum:",
    `   npx shadcn@latest add ${registryUrl(item)}`,
    "   Projede components.json yoksa önce: npx shadcn@latest init",
    `   Bu komut components/ui/${item.name}.tsx dosyasını, bağımlı bileşenleri (${deps}) ve yardımcı dosyaları (${item.templateFiles.join(", ") || "yok"}) yazar${npm.length ? `, npm paketlerini kurar: ${npm.join(" ")}` : ""}.`,
    "   Var olan dosyanın üstüne yazma; farklıysa bana sor.",
    "",
    "2. Tasarım token'ları: bileşen dev-starter sınıflarını kullanır (bg-page, bg-surface, text-strong, text-muted, shadow-raised…).",
    "   globals.css'te bu token'lar yoksa: npm i @ahmetakyapi/theme ve @import \"tailwindcss\"; satırının altına @import \"@ahmetakyapi/theme/theme.css\"; ekle.",
    "   Hex renk ya da Tailwind'in hazır paletini yazma; token sınıfı kullan.",
  ];
  let n = 3;
  if (usesMotion(item)) {
    lines.push("", `${n++}. Hareket: bileşen motion'ın m.* öğelerini kullanır. Kök layout'ta <LazyMotion features={domAnimation} strict> sağlayıcısı yoksa ekle (dev-starter şablonunda components/motion/MotionProvider.tsx).`);
  }
  if (item.palettes) {
    lines.push("", `${n++}. Paletler: app/palettes.css gelir; globals.css'te @import "./palettes.css"; satırını ekle.`);
  }
  lines.push(
    "",
    `${n++}. Kullanım:`,
    `   ${importLine(item).split("\n").join("\n   ")}`,
    `   ${item.client ? "İstemci bileşeni (\"use client\"): sunucu sayfasından doğrudan içe aktarılabilir." : "Sunucu bileşeni: sunucu sayfasında doğrudan kullanılabilir."}`,
    `   Örnek kullanım ve bütün prop'lar: ${publicDocsUrl(item)}`,
    "   Bileşeni şu yerde, şu amaçla kullan: <BURAYI DOLDUR>",
    "",
    `${n}. Doğrula: typecheck ve lint temiz geçsin; sayfayı açık ve koyu temada, telefon (390 px) ve masaüstü genişliğinde aç, taşma olmasın.`,
  );
  return lines.join("\n");
}

type RegistryFile = { path: string; target?: string; content: string; type: string };
type RegistryItemJson = { name: string; files: RegistryFile[]; registryDependencies?: string[] };
type ManualFile = { item: string; target: string; content: string };

/** shadcn kaydındaki kaynak yolundan projedeki hedef yol. */
function targetOf(file: RegistryFile) {
  if (file.target) return file.target;
  if (file.path.startsWith("snippets/ui/")) return `components/ui/${file.path.slice("snippets/ui/".length)}`;
  return file.path.replace(/^templates\/[^/]+\//, "");
}

/** Bileşeni ve bütün bağımlılıklarını kayıttan okur; en derindeki önce (oluşturma sırası). */
async function collectFiles(name: string): Promise<ManualFile[]> {
  const seen = new Set<string>();
  const out: ManualFile[] = [];
  async function visit(n: string) {
    if (seen.has(n)) return;
    seen.add(n);
    const res = await fetch(`/r/${n}.json`);
    if (!res.ok) throw new Error(`${n}.json ${res.status}`);
    const json = (await res.json()) as RegistryItemJson;
    for (const dep of json.registryDependencies ?? []) await visit(dep.split("/").pop()!.replace(/\.json$/, ""));
    for (const f of json.files) out.push({ item: json.name, target: targetOf(f), content: f.content });
  }
  await visit(name);
  return out;
}

function ManualFiles({ item }: { item: Item }) {
  const [files, setFiles] = useState<ManualFile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    collectFiles(item.name)
      .then((f) => live && setFiles(f))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [item.name]);

  if (error)
    return (
      <p className="text-small text-muted">
        Dosyalar yüklenemedi ({error}). Kaynağı <a className="underline" href={`${REPO}/blob/main/${item.file}`} target="_blank" rel="noreferrer">GitHub'da</a> aç.
      </p>
    );
  if (!files) return <p className="text-small text-muted" aria-live="polite">Dosyalar yükleniyor…</p>;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2">
      {files.map((f) => {
        const own = f.item === item.name;
        const lines = f.content.split("\n").length;
        return (
          <details key={f.target} open={own} className="group min-w-0 rounded-lg bg-overlay shadow-raised">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-small marker:hidden [&::-webkit-details-marker]:hidden">
              <FileCode2 aria-hidden className="size-3.5 shrink-0 text-muted" />
              <span className="min-w-0 flex-1 truncate font-mono text-strong">{f.target}</span>
              <span className="shrink-0 text-muted">
                <span className="hidden sm:inline">{own ? "Bu Bileşen" : "Bağımlılık"} · </span>
                {lines} Satır
              </span>
              <span aria-hidden className="shrink-0 text-muted transition-transform group-open:rotate-90">›</span>
            </summary>
            <div className="px-2 pb-2">
              <CodeBlock title={f.target} code={f.content} className="[&_pre]:max-h-[28rem] [&_pre]:overflow-y-auto" />
            </div>
          </details>
        );
      })}
    </div>
  );
}

const THEME_CSS = `/* app/globals.css */
@import "tailwindcss";
@import "@ahmetakyapi/theme/theme.css";   /* token'lar: bg-surface, text-strong, shadow-raised… */
@import "@ahmetakyapi/theme/css";         /* isteğe bağlı: .surface, .glass, .display-ink */`;

const MOTION_PROVIDER = `// components/motion/MotionProvider.tsx
"use client";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

// app/layout.tsx → <body><MotionProvider>{children}</MotionProvider></body>`;

const ok = (t: ReactNode) => (
  <li className="flex gap-2.5">
    <span aria-hidden className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-success-wash text-success">
      <Check className="size-3" strokeWidth={3} />
    </span>
    <span>{t}</span>
  </li>
);

function AgentPanel({ item }: { item: Item }) {
  return (
    <Timeline
      split
      steps={[
        {
          icon: <SquareTerminal />,
          title: "dev-starter Kuruluysa: Tek Komut",
          body: (
            <>
              <p>Projende Claude Code'u aç ve komutu yaz. Bileşen bağımlılıklarıyla gelir, eksik paketler söylenir, token'lara uyarlanır ve istediğin yere yerleşir.</p>
              <p className="text-small text-muted">
                Komutlar bir kez <Code>bash ~/dev-starter/machine/bootstrap.sh</Code> ile açılır.
              </p>
            </>
          ),
          aside: (
            <>
              <CodeBlock code={`/snippet ${item.name}`} title="Claude Code" prompt />
              <CodeBlock code={`/snippet ${item.name} ayarlar sayfasında, kartın içinde`} title="Yerini de Söyle" prompt />
            </>
          ),
        },
        {
          icon: <WandSparkles />,
          title: "Herhangi Bir Ajanla: Hazır Görev Metni",
          body: (
            <>
              <p>Claude Code, Cursor ya da Copilot: metni olduğu gibi yapıştır. Kurulum, token, hareket ve doğrulama adımları bu bileşene göre yazılı.</p>
              <p className="text-small text-muted">
                Son satırdaki <Code>&lt;BURAYI DOLDUR&gt;</Code> kısmına bileşeni nerede kullanacağını yaz.
              </p>
            </>
          ),
          aside: <CodeBlock code={agentPrompt(item)} title="Ajan İçin Görev Metni" wrap className="[&_pre]:max-h-[24rem] [&_pre]:overflow-y-auto" />,
        },
        {
          icon: <ShieldCheck />,
          title: "Ajanın İşini Kontrol Et",
          body: (
            <ul className="grid gap-2">
              {ok(<><Code>components/ui/{item.name}.tsx</Code> oluştu, var olan dosyaya dokunulmadı</>)}
              {ok("Bileşende hex renk yok, token sınıfları duruyor")}
              {usesMotion(item) ? ok("Kök layout'ta LazyMotion sağlayıcısı var") : null}
              {ok("typecheck ve lint temiz; açık ve koyu temada taşma yok")}
            </ul>
          ),
        },
      ]}
    />
  );
}

function CommandPanel({ item }: { item: Item }) {
  const npm = npmList(item);
  const steps = [
    {
      icon: <Rocket />,
      title: "Tek Komutla Kur",
      body: (
        <>
          <p>
            <strong className="font-semibold text-strong">shadcn</strong> her Next projesinde çalışır; ilk kez kullanıyorsan önce <Code>npx shadcn@latest init</Code>.
          </p>
          <p>
            <strong className="font-semibold text-strong">dev-starter</strong> aracı depo bilgisayarındaysa: üstüne yazmaz, farkı gösterir, eksik token'ı uyarır.
          </p>
        </>
      ),
      aside: (
        <CodeBlock
          persist="install-tool-cli"
          prompt
          tabs={[
            { label: "shadcn", code: `npx shadcn@latest add ${registryUrl(item)}` },
            { label: "dev-starter", code: `node ~/dev-starter/scripts/add-ui.mjs . ${item.name} --install` },
            { label: "Önce Dene", code: `node ~/dev-starter/scripts/add-ui.mjs . ${item.name} --dry-run` },
          ]}
        />
      ),
    },
    {
      icon: <ListChecks />,
      title: "Komut Ne Yapar",
      body: (
        <ul className="grid gap-2">
          {ok(<><Code>components/ui/{item.name}.tsx</Code> dosyasını yazar</>)}
          {item.registryDependencies.length ? ok(`Bağımlı bileşenleri getirir: ${item.registryDependencies.join(", ")}`) : null}
          {item.templateFiles.length ? ok(`Yardımcılar: ${item.templateFiles.join(", ")} (varsa dokunmaz)`) : null}
          {ok(npm.length ? `Paketleri kurar: ${npm.length} paket` : "Ek npm paketi gerekmez")}
        </ul>
      ),
    },
    {
      icon: <Palette />,
      title: "Token'ları Bağla (Bir Kez)",
      body: <p>dev-starter şablonuyla açılan projede hazır. Başka projede tema paketini kur ve globals.css'e ekle.</p>,
      aside: (
        <>
          <CodeBlock code="npm install @ahmetakyapi/theme" title="Terminal" prompt />
          <CodeBlock code={THEME_CSS} title="app/globals.css" />
        </>
      ),
    },
  ];
  if (usesMotion(item))
    steps.push({
      icon: <Zap />,
      title: "Hareket Sağlayıcısı (Bir Kez)",
      body: (
        <p>
          Bileşen motion'ın hafif <Code>m.*</Code> öğelerini kullanır; kökte bir kez <Code>LazyMotion</Code> gerekir.
        </p>
      ),
      aside: <CodeBlock code={MOTION_PROVIDER} title="MotionProvider.tsx" />,
    });
  return <Timeline split steps={steps} />;
}

function ManualPanel({ item }: { item: Item }) {
  const npm = npmList(item);
  const steps = [
    {
      icon: <Download />,
      title: "Paketleri Kur",
      body: <p>{npm.length ? "Paket yöneticini seç; tercih bütün sayfalarda hatırlanır." : "Ek paket gerekmez: yalnız React ve Next."}</p>,
      aside: npm.length ? <CodeBlock tabs={installTabs(npm.join(" "))} persist="pm" prompt /> : undefined,
    },
    {
      icon: <FolderTree />,
      title: "Dosyaları Oluştur",
      body: (
        <>
          <p>Her dosyayı projende aynı yolda oluştur, içeriği Kopyala butonuyla al. Bağımlılıklar üstte.</p>
          <p className="text-small text-muted">
            Projede zaten olan yardımcıyı (ör. <Code>lib/utils.ts</Code>) yeniden yazma. <Code>@/</Code> projenin kök takma adı (tsconfig <Code>paths</Code>).
          </p>
          <ManualFiles item={item} />
        </>
      ),
    },
    {
      icon: <Palette />,
      title: "Token'ları Bağla",
      body: <p>Bir kez; şablonla açılan projede hazır.</p>,
      aside: (
        <>
          <CodeBlock code="npm install @ahmetakyapi/theme" title="Terminal" prompt />
          <CodeBlock code={THEME_CSS} title="app/globals.css" />
        </>
      ),
    },
  ];
  if (usesMotion(item))
    steps.push({ icon: <Zap />, title: "Hareket Sağlayıcısını Ekle", body: <p>Kökte bir kez, bütün bileşenler için.</p>, aside: <CodeBlock code={MOTION_PROVIDER} title="MotionProvider.tsx" /> });
  if (item.palettes)
    steps.push({
      icon: <Palette />,
      title: "Paletleri İçe Aktar",
      body: <p>Palet değiştirici için gereken dosya.</p>,
      aside: <CodeBlock code={'/* @import "tailwindcss"; satırının altına */\n@import "./palettes.css";'} title="app/globals.css" />,
    });
  steps.push({
    icon: <CodeXml />,
    title: "Kullan",
    body: (
      <p>
        Aşağıdaki <a href="#kullanim" className="font-medium text-strong underline underline-offset-2">Kullanım</a> bölümündeki içe aktarma satırını ve örnek sayfayı al.
      </p>
    ),
  });
  return <Timeline split steps={steps} />;
}

function GuideSection({ item }: { item: Item }) {
  const fileCount = 1 + item.registryDependencies.length + item.templateFiles.length;
  const npmCount = Object.keys(item.npm).length;
  return (
    <section aria-labelledby="kurulum" className="my-12 rounded-[1.75rem] bg-page text-body">
      <div className="rounded-[1.75rem] bg-surface p-2 sm:p-3">
        <HorizonBand
          id="kurulum"
          horizon="midnight"
          icon={<Rocket />}
          eyebrow={`${item.category} · ${item.title}`}
          title="Kurulum ve Kullanım"
          lead="Üç yol, aynı sonuç: ajana yaptır, tek komutla kur ya da dosyaları kendin kopyala."
          chips={[
            { icon: <Layers />, label: `${fileCount} Dosya` },
            { icon: <Package />, label: npmCount ? `${npmCount} npm Paketi` : "Ek Paket Yok" },
            { icon: item.client ? <MousePointerClick /> : <Cpu />, label: item.client ? "İstemci Bileşeni" : "Sunucu Bileşeni" },
            ...(usesMotion(item) ? [{ icon: <Zap />, label: "Hareketli" }] : []),
          ]}
        />
        <div className="-mt-10 px-2 pb-4 sm:px-5 sm:pb-6">
          <PathPicker
            label="Kurulum Yolu"
            items={[
              {
                value: "ai",
                title: "Yapay Zeka",
                description: "Ajan dosyaları yazar, yerine koyar.",
                icon: <Bot />,
                horizon: "dusk",
                meta: "≈ 1 dk · Claude Code, Cursor",
                badge: "Önerilen",
                panel: <AgentPanel item={item} />,
              },
              {
                value: "cli",
                title: "Komutla",
                description: "Tek satır, bağımlılıklar dahil.",
                icon: <Terminal />,
                horizon: "deep-sea",
                meta: "≈ 30 sn · shadcn, add-ui",
                panel: <CommandPanel item={item} />,
              },
              {
                value: "manual",
                title: "Elle",
                description: "Her dosyayı gör, kendin kopyala.",
                icon: <Hand />,
                horizon: "dune",
                meta: `≈ 3 dk · ${fileCount} dosya`,
                panel: <ManualPanel item={item} />,
              },
            ]}
          />

          <div className="mt-8 rounded-2xl bg-overlay p-4 shadow-raised sm:p-6">
            <div className="flex items-start gap-3">
              <IconTile horizon="fjord">
                <CodeXml />
              </IconTile>
              <div className="min-w-0">
                <h2 id="kullanim" className="scroll-mt-6 text-title font-semibold tracking-[-0.01em] text-strong">
                  Kullanım
                </h2>
                <p className="mt-1 max-w-[62ch] text-base text-body">
                  İçe aktar, sayfanda kullan. Bütün prop'lar yukarıdaki tabloda; her hikayenin altındaki <strong className="font-semibold text-strong">Show Code</strong> o varyantın kodunu açar.
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3">
              <CodeBlock code={importLine(item)} title="İçe Aktar" />
              <CodeBlock
                title="app/ornek/page.tsx"
                code={`${importLine(item)}

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <${mainExport(item)} /* prop'lar: aşağıdaki örnek kod */ />
    </main>
  );
}`}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Belge sayfası ───────────────────────────────────────────────────────────

/** Meta kimliğine göre kayıttaki bileşen; kayıtta yoksa (tema, ekran sayfası) null. */
function useItem() {
  const resolved = useOf("meta", ["meta"]);
  return byStory.get(resolved.preparedMeta.id) ?? null;
}

function InstallForMeta() {
  const item = useItem();
  return item ? (
    <Unstyled>
      <InstallBlock item={item} />
    </Unstyled>
  ) : null;
}

function GuideForMeta() {
  const item = useItem();
  if (!item) return null;
  return (
    <>
      <Unstyled>
        <GuideSection item={item} />
      </Unstyled>
      <h3 className="sb-unstyled mb-2 text-base font-semibold text-strong">Ana Hikayenin Kodu</h3>
      <Source />
    </>
  );
}

/** Storybook'un varsayılan belge sayfası + "Projeye Al" özeti + "Kurulum ve Kullanım" rehberi. */
export function DocsPageWithInstall() {
  return (
    <>
      <Title />
      <InstallForMeta />
      <Subtitle />
      <Description />
      <Primary />
      <Controls />
      <GuideForMeta />
      {/* Ana hikaye yukarıda (Primary) zaten var; "Stories" listesinde ikinci kez basılmasın.
          Tek hikayeli sayfada liste hiç çıkmaz (26 Kasım 2026: Vitrin'de "Genel Bakış" iki kez). */}
      <Stories title="Diğer Örnekler" includePrimary={false} />
    </>
  );
}
