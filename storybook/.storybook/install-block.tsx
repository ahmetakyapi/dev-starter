import { Description, DocsContext, Primary, Stories, Subtitle, Title, Unstyled, useOf } from "@storybook/addon-docs/blocks";
import {
  ArrowDown,
  ArrowUpRight,
  BatteryFull,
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
  Monitor,
  MousePointerClick,
  Package,
  PackageOpen,
  Palette,
  Rocket,
  Signal,
  ShieldCheck,
  Smartphone,
  SquareTerminal,
  Terminal,
  WandSparkles,
  Wifi,
  Zap,
} from "lucide-react";
import { useContext, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { CodeBlock, installTabs } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import registry from "../../snippets/ui/registry.json";
import { SectionBand, IconTile, PathPicker, Timeline } from "../stories/_lib/install-ui";
import { FavoriteButton } from "../stories/_lib/favorite-button";
import { href as pageHref } from "../stories/_lib/href";
import { HoldLoader } from "../stories/_lib/near";
import { withImports } from "./docs-source";
import { PALETTES } from "./palettes";

/**
 * Bileşen belgesinin kurulum ve kullanım katmanı. Veri tek kaynaktan,
 * `snippets/ui/registry.json` (üreten: `npm run registry:ui`); burada elle
 * yazılmış liste yok. Eşleme meta `id`sinden: kural gereği id = dosya adı,
 * istisnası (`track-bar-chart` → `bar-chart`) kayıtta `storyId` olarak durur.
 *
 * Sayfa sırası (30 Kasım 2026): başlık → "Projeye Ekle" (tek komut + erişim
 * bağlantıları) → açıklama → canlı örnek + prop'lar → "Kurulum ve Kullanım"
 * (Yapay Zeka ile / Komutla / Elle sekmeleri, içe aktarma satırı, örnek kod)
 * → diğer hikayeler. "Elle" sekmesi dosyaların kendisini shadcn kaydından
 * (`/r/<ad>.json`) okur: kopyalanan kaynak yayındaki kaynakla aynıdır.
 *
 * Kod blokları ve sekmeler kütüphanenin kendi `CodeBlock` ve `Tabs`
 * bileşenleri: paket yöneticisi ve kurulum aracı tercihi sayfalar arasında
 * hatırlanır (`persist`).
 */

/** A library component, or a part of the project template (`installedAs`: its file name in the project). */
type Item = (typeof registry.items)[number] & { installedAs?: string };
const ITEMS = [...registry.items, ...registry.templateItems] as Item[];
const fileName = (item: Item) => item.installedAs ?? item.name;

const REPO = "https://github.com/ahmetakyapi/dev-starter";
const RAW = "https://raw.githubusercontent.com/ahmetakyapi/dev-starter/main";

const byStory = new Map<string, Item>();
for (const item of ITEMS) {
  byStory.set(item.name, item);
  if (item.storyId) byStory.set(item.storyId, item);
}
const byName = new Map(ITEMS.map((item) => [item.name, item]));

function docsHref(name: string) {
  const id = byName.get(name)?.storyId ?? name;
  return pageHref(`${id}--docs`);
}

const TOKENS_URL = `${registry.shadcnBase}/tokens.json`;
const registryUrl = (item: Item) => `${registry.shadcnBase}/${item.name}.json`;
const publicDocsUrl = (item: Item) => `${registry.homepage}/${item.storyId ?? item.name}`;
const npmList = (item: Item) => Object.entries(item.npm).map(([name, version]) => (version ? `${name}@${version}` : name));
const usesMotion = (item: Item) => "motion" in item.npm;

/** Bileşenler ve kancalar önce, sabitler ve yardımcılar sonra: içe aktarma satırı okunur kalsın. */
function importLine(item: Item) {
  const values = [...item.exports.values].sort((a, b) => rank(a) - rank(b));
  if (!values.length) return `import "@/components/ui/${fileName(item)}";`;
  const list = values.length > 3 ? `\n  ${values.join(",\n  ")},\n` : ` ${values.join(", ")} `;
  const types = item.exports.types.length ? `\nimport type { ${item.exports.types.join(", ")} } from "@/components/ui/${fileName(item)}";` : "";
  return `import {${list}} from "@/components/ui/${fileName(item)}";${types}`;
}
function rank(name: string) {
  if (/^[A-Z][a-z]/.test(name)) return 0;
  if (/^use[A-Z]/.test(name)) return 1;
  if (/^[a-z]/.test(name)) return 2;
  return 3;
}
const mainExport = (item: Item) => [...item.exports.values].sort((a, b) => rank(a) - rank(b))[0] ?? item.title;

// ─── Ortak parçalar ──────────────────────────────────────────────────────────


function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-sm bg-surface-raised px-1.5 py-0.5 font-mono text-small text-strong">{children}</code>;
}

/** Projeye Ekle (2026-12-17 sadeleştirme): tek komut kutusu, altında tek satır bağlantı.
 *  Belgenin "Projeye Ekle" sekmesinin başında; altında ayrıntılı rehber. */
export function InstallBlock({ item }: { item: Item }) {
  const npmCount = Object.keys(item.npm).length;
  const facts = [
    `${1 + item.registryDependencies.length + item.templateFiles.length} Dosya`,
    npmCount ? `${npmCount} npm Paketi` : "Ek Paket Yok",
    item.client ? "İstemci Bileşeni" : "Sunucu Bileşeni",
  ];
  const link = "inline-flex min-h-9 items-center gap-1 rounded-md px-2 font-medium text-body transition-colors hover:bg-overlay hover:text-strong [&_svg]:size-3.5 [&_svg]:text-muted";
  return (
    // Dış kat bg-page: koyu temada yarı saydam kuyu beyaz belge zemininde açık kalmasın (ölçüldü).
    <section aria-labelledby="projeye-ekle" className="mb-6 rounded-2xl bg-page text-body">
      <div className="rounded-2xl bg-surface p-2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-2.5 pt-1.5 pb-2.5">
          <h2 id="projeye-ekle" className="flex items-center gap-2 text-base font-semibold text-strong">
            <PackageOpen aria-hidden className="size-4 text-muted" /> Projeye Ekle
          </h2>
          <p className="text-small text-muted">{facts.join(" · ")}</p>
        </div>
        <CodeBlock
          persist="install-tool"
          tabs={[
            { label: "shadcn", code: `npx shadcn@latest add ${registryUrl(item)}` },
            // A project started from the template already has these files: only shadcn installs them.
            ...(item.installedAs ? [] : [{ label: "dev-starter", code: `node ~/dev-starter/scripts/add-ui.mjs . ${item.name}` }]),
          ]}
          prompt
          className="bg-overlay shadow-raised"
        />
        <nav aria-label="Kaynak Bağlantıları" className="flex flex-wrap items-center gap-x-0.5 gap-y-1 px-0.5 pt-1.5 text-small">
          <a className={link} href={`${REPO}/blob/main/${item.file}`} target="_blank" rel="noreferrer">
            <FileCode2 aria-hidden /> Kaynak Kod
          </a>
          <a className={link} href={`${RAW}/${item.file}`} target="_blank" rel="noreferrer">
            <Download aria-hidden /> Ham Dosya
          </a>
          <a className={link} href={`/r/${item.name}.json`} target="_blank" rel="noreferrer">
            <Braces aria-hidden /> Kayıt JSON
          </a>
          <span className="inline-flex items-center gap-0.5 rounded-md pl-2 text-body">
            <Link2 aria-hidden className="size-3.5 text-muted" />
            <span className="font-medium">Bağlantı</span>
            <CopyButton value={publicDocsUrl(item)} label="Belge Bağlantısını Kopyala" className="size-9" />
          </span>
          {item.registryDependencies.length ? (
            <span className="inline-flex flex-wrap items-center gap-1 pl-2 text-muted">
              <Layers aria-hidden className="size-3.5" />
              {item.registryDependencies.map((dep) => (
                <a key={dep} href={docsHref(dep)} target="_top" className="rounded-sm font-mono text-micro text-body underline-offset-2 hover:text-strong hover:underline">
                  {dep}
                </a>
              ))}
            </span>
          ) : null}
        </nav>
      </div>
    </section>
  );
}

// ─── Kurulum ve Kullanım ─────────────────────────────────────────────────────

/** Helper files under the names the command writes: a project's own `lib/utils.ts` is never touched. */
const helperFiles = (item: Item) => item.templateFiles.map((f) => f.replace(/^lib\/(utils|site|content|theme)\.ts$/, "lib/ds-$1.ts")).join(", ");

/** Parts only the usage example needs (a dialog's trigger button): the component's own command does not write them. */
function exampleParts(item: Item) {
  const own = new Set([item.name, ...item.registryDependencies]);
  const files = [...withImports(item.usage ?? "").matchAll(/from "@\/components\/ui\/([\w-]+)"/g)].map((m) => m[1]);
  return [...new Set(files)].map((file) => ITEMS.find((i) => fileName(i) === file)).filter((i): i is Item => !!i && !own.has(i.name));
}
const examplePartsCommand = (parts: Item[]) => `npx shadcn@latest add ${parts.map(registryUrl).join(" ")}`;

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
    `   Bu komut components/ui/${fileName(item)}.tsx dosyasını, bağımlı bileşenleri (${deps}) ve yardımcı dosyaları (${helperFiles(item) || "yok"}) yazar${npm.length ? `, npm paketlerini kurar: ${npm.join(" ")}` : ""}.`,
    "   Var olan dosyanın üstüne yazma; farklıysa bana sor.",
    "",
    "2. Tasarım token'ları: bileşen dev-starter sınıflarını kullanır (bg-page, bg-surface, text-strong, text-muted, shadow-raised…).",
    "   Projede bu token'lar yoksa bir kez:",
    `   npx shadcn@latest add ${TOKENS_URL}`,
    "   Bu komut app/dev-starter.css dosyasını, yazı tiplerini (components/blocks/block-root.tsx) ve hareket sağlayıcısını getirir, globals.css'e @import satırını ekler.",
    '   Koyu tema <html data-theme="dark"> ile açılır; class="dark" bu bileşenleri değiştirmez. Projede tema butonu varsa ikisini birlikte yaz.',
    "   Hex renk ya da Tailwind'in hazır paletini yazma; token sınıfı kullan.",
  ];
  let n = 3;
  lines.push(
    "",
    `${n++}. Yazı tipleri${usesMotion(item) ? " ve hareket" : ""}: app/layout.tsx'te {children}'ı bir kez <BlockRoot contents> ile sar (components/blocks/block-root.tsx, 2. adımla gelir).${usesMotion(item) ? " Sarılmazsa m.* öğeleri görünmez kalır." : ""} dev-starter şablonuyla açılan projede bu hazır, atla.`,
  );
  if (item.palettes) {
    lines.push("", `${n++}. Paletler: app/palettes.css gelir; globals.css'te @import "./palettes.css"; satırını ekle.`);
  }
  lines.push(
    "",
    `${n++}. Kullanım:`,
    ...(item.usage ? [] : [`   ${importLine(item).split("\n").join("\n   ")}`]),
    `   ${item.client ? "İstemci bileşeni (\"use client\"): sunucu sayfasından doğrudan içe aktarılabilir." : "Sunucu bileşeni: sunucu sayfasında doğrudan kullanılabilir."}`,
    ...(exampleParts(item).length ? ["   Örnekteki öbür parçalar için bir kez:", `   ${examplePartsCommand(exampleParts(item))}`] : []),
    ...(item.usage ? withImports(item.usage).split("\n").map((line) => `   ${line}`) : []),
    `   Bütün prop'lar: ${publicDocsUrl(item)}`,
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

const ROOT_LAYOUT = `import { BlockRoot } from "@/components/blocks/block-root";

// <body> içinde:
<BlockRoot contents>{children}</BlockRoot>`;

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
              {ok(<><Code>components/ui/{fileName(item)}.tsx</Code> oluştu, var olan dosyaya dokunulmadı</>)}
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
          {item.installedAs ? (
            <p>dev-starter şablonuyla açılan projede bu dosya zaten var: <Code>{item.file.replace(/^templates\/[^/]+\//, "")}</Code>.</p>
          ) : (
            <p>
              <strong className="font-semibold text-strong">dev-starter</strong> aracı depo bilgisayarındaysa: üstüne yazmaz, farkı gösterir, eksik token'ı uyarır.
            </p>
          )}
        </>
      ),
      aside: (
        <CodeBlock
          persist="install-tool-cli"
          prompt
          wrap
          tabs={[
            { label: "shadcn", code: `npx shadcn@latest add ${registryUrl(item)}` },
            ...(item.installedAs
              ? []
              : [
                  { label: "dev-starter", code: `node ~/dev-starter/scripts/add-ui.mjs . ${item.name} --install` },
                  { label: "Önce Dene", code: `node ~/dev-starter/scripts/add-ui.mjs . ${item.name} --dry-run` },
                ]),
          ]}
        />
      ),
    },
    {
      icon: <ListChecks />,
      title: "Komut Ne Yapar",
      body: (
        <ul className="grid gap-2">
          {ok(<><Code>components/ui/{fileName(item)}.tsx</Code> dosyasını yazar</>)}
          {item.registryDependencies.length ? ok(`Bağımlı bileşenleri getirir: ${item.registryDependencies.join(", ")}`) : null}
          {item.templateFiles.length ? ok(`Yardımcılar: ${helperFiles(item)} (varsa dokunmaz)`) : null}
          {ok(npm.length ? `Paketleri kurar: ${npm.length} paket` : "Ek npm paketi gerekmez")}
        </ul>
      ),
    },
    {
      icon: <Palette />,
      title: "Token'ları Bağla (Bir Kez)",
      body: (
        <>
          <p>dev-starter şablonuyla açılan projede bu adım ve sonraki hazır. Başka projede tek komut: renkler, yazı tipleri ve hareket sağlayıcısı gelir, globals.css'e satırı kendisi ekler.</p>
          <p>
            Koyu tema <Code>{'<html data-theme="dark">'}</Code> ile açılır; <Code>class="dark"</Code> bu bileşenleri değiştirmez.
          </p>
          <p className="text-small text-muted">Kendi rengin için <Code>app/dev-starter.css</Code> sonuna <Code>{":root:root { --primary: … }"}</Code> yaz.</p>
        </>
      ),
      aside: <CodeBlock code={`npx shadcn@latest add ${TOKENS_URL}`} title="Terminal" prompt wrap />,
    },
  ];
  steps.push({
    icon: <Zap />,
    title: usesMotion(item) ? "Yazı Tipleri ve Hareket (Bir Kez)" : "Yazı Tipleri (Bir Kez)",
    body: (
      <p>
        Dosya token komutuyla geldi, kökte sarman yeter. {usesMotion(item) ? <>Bileşen motion'ın hafif <Code>m.*</Code> öğelerini kullanır; sarılmazsa içerik görünmez kalır.</> : "Sarılmazsa metin sistem yazı tipinde kalır."}
      </p>
    ),
    aside: <CodeBlock code={ROOT_LAYOUT} title="app/layout.tsx" />,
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
      aside: npm.length ? <CodeBlock tabs={installTabs(npm.join(" "))} persist="pm" prompt wrap /> : undefined,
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
      body: (
        <p>
          Bir kez; şablonla açılan projede hazır. Koyu tema <Code>{'<html data-theme="dark">'}</Code> ile açılır.
        </p>
      ),
      aside: (
        <>
          <CodeBlock code="npm install @ahmetakyapi/theme" title="Terminal" prompt wrap />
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
    <section aria-labelledby="kurulum" className="mt-6 mb-12 rounded-[1.75rem] bg-page text-body">
      <div className="rounded-[1.75rem] bg-surface p-2 sm:p-3">
        <SectionBand
          id="kurulum"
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
        <div className="px-2 pb-4 sm:px-5 sm:pb-6">
          <PathPicker
            label="Kurulum Yolu"
            items={[
              {
                value: "ai",
                title: "Yapay Zeka",
                description: "Ajan dosyaları yazar, yerine koyar.",
                icon: <Bot />,
                meta: "≈ 1 dk · Claude Code, Cursor",
                badge: "Önerilen",
                panel: <AgentPanel item={item} />,
              },
              {
                value: "cli",
                title: "Komutla",
                description: "Tek satır, bağımlılıklar dahil.",
                icon: <Terminal />,
                meta: "≈ 30 sn · shadcn, add-ui",
                panel: <CommandPanel item={item} />,
              },
              {
                value: "manual",
                title: "Elle",
                description: "Her dosyayı gör, kendin kopyala.",
                icon: <Hand />,
                meta: `≈ 3 dk · ${fileCount} dosya`,
                panel: <ManualPanel item={item} />,
              },
            ]}
          />

          <div className="mt-8 rounded-2xl bg-overlay p-4 shadow-raised sm:p-6">
            <div className="flex items-start gap-3">
              <IconTile>
                <CodeXml />
              </IconTile>
              <div className="min-w-0">
                <h2 id="kullanim" className="scroll-mt-6 text-title font-semibold tracking-[-0.01em] text-strong">
                  Kullanım
                </h2>
                <p className="mt-1 max-w-[62ch] text-base text-body">
                  İçe aktar, sayfanda kullan. Bütün prop'lar Özellikler tablosunda; her örneğin altındaki <strong className="font-semibold text-strong">Kodu Göster</strong> o varyantın kodunu açar.
                </p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-3">
              <CodeBlock code={importLine(item)} title="İçe Aktar" />
              {exampleParts(item).length ? <CodeBlock code={examplePartsCommand(exampleParts(item))} title={`Örnekteki Öbür Parçalar: ${exampleParts(item).map((i) => i.title).join(", ")}`} prompt wrap /> : null}
              {item.usage ? <CodeBlock code={withImports(item.usage)} title="Örnek Kullanım" /> : null}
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

/** Attributes the component hands to its HTML element; the documentation tool only knows its own props. */
const HTML_TYPES: Record<string, string> = {
  children: "ReactNode", className: "string", disabled: "boolean", readOnly: "boolean", required: "boolean", defaultChecked: "boolean", defaultOpen: "boolean",
  name: "string", label: "string", placeholder: "string", autoComplete: "string", maxLength: "number", rows: "number", strokeWidth: "number", onClick: "(event) => void",
};

/** What can be written there: the allowed values themselves, not "union". */
function typeText(name: string, summary = "", type?: { name?: string; raw?: string; value?: unknown }) {
  if (type?.name === "enum" && Array.isArray(type.value)) return type.value.map((v) => (typeof v === "string" && !/^["\d]/.test(v) ? `"${v}"` : String(v))).join(" | ");
  if (["", "unknown", "union", "other", "array"].includes(summary)) return type?.raw ?? HTML_TYPES[name] ?? (summary === "array" ? "[]" : summary);
  return summary;
}

/** Descriptions are written with backticks around code. */
const withCode = (text: string) => text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <Code key={i}>{part}</Code> : part));

type ArgRow = { name: string; type: string; def: string; desc: string; required: boolean };

/** Özellikler: Storybook'un İngilizce kontrol tablosu yerine sade, Türkçe, salt okunur liste. */
function PropsTable({ empty }: { empty?: ReactNode }) {
  const resolved = useOf("meta", ["meta"]);
  const argTypes = (resolved.preparedMeta.argTypes ?? {}) as Record<
    string,
    { name?: string; description?: string; type?: { name?: string; required?: boolean; raw?: string; value?: unknown }; table?: { disable?: boolean; type?: { summary?: string }; defaultValue?: { summary?: string } } }
  >;
  const rows: ArgRow[] = Object.entries(argTypes)
    .filter(([, a]) => !a.table?.disable)
    .map(([key, a]) => ({
      name: a.name ?? key,
      type: typeText(a.name ?? key, a.table?.type?.summary, a.type),
      def: a.table?.defaultValue?.summary ?? "",
      desc: a.description ?? "",
      required: Boolean(a.type?.required),
    }));
  if (!rows.length) return <>{empty ?? null}</>;
  return (
    <Unstyled>
      <section aria-labelledby="ozellikler" className="mb-12">
        <h2 id="ozellikler" className="mb-3 scroll-mt-6 text-title font-semibold tracking-[-0.01em] text-strong">
          Özellikler
        </h2>
        <div className="overflow-x-auto rounded-2xl bg-surface p-1">
          <table className="w-full min-w-[36rem] border-separate border-spacing-0 text-left text-small">
            <thead>
              <tr className="text-muted">
                <th scope="col" className="px-3 py-2 font-medium">Ad</th>
                <th scope="col" className="px-3 py-2 font-medium">Tür</th>
                <th scope="col" className="px-3 py-2 font-medium">Varsayılan</th>
              </tr>
            </thead>
            <tbody className="rounded-xl bg-overlay shadow-raised">
              {rows.map((r, k) => (
                <tr key={r.name} className={k ? "[&>td]:border-t [&>td]:border-line-soft" : undefined}>
                  <td className="px-3 py-2.5 align-top">
                    <code className="font-mono text-strong">{r.name}</code>
                    {r.required ? <span className="ml-1 text-micro text-danger">gerekli</span> : null}
                    {r.desc ? <p className="mt-0.5 max-w-[48ch] text-micro text-muted">{withCode(r.desc)}</p> : null}
                  </td>
                  <td className="px-3 py-2.5 align-top">
                    <code className="font-mono text-micro break-words text-body">{r.type}</code>
                  </td>
                  <td className="px-3 py-2.5 align-top">
                    {r.def ? <code className="font-mono text-micro text-body">{r.def}</code> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Unstyled>
  );
}

/* ---- Web / Mobil önizleme (2026-12-17, sahibinin isteği: "componentlerin ve örnek ekranların
   webde ve mobilde nasıl göründüğünü anında ayarlayabilelim"; ikinci tur: "mobil deneyim eksik,
   sanatsal ve kusursuz olsun", "kaydırırken üstte kalsın"). Mobilde her örnek gerçek bir telefon
   gövdesinde, kendi iframe'inde çizilir: sayfanın medya sorguları (sm:, lg:) 390'ı görür.
   Seçim tarayıcıda kalır; sayfadan sayfaya geçince değişmez. Şerit (sekmeler + anahtar) yapışık. */
type Device = "web" | "mobile";
const DEVICE_KEY = "ds-device";
const readDevice = (): Device => {
  try {
    return localStorage.getItem(DEVICE_KEY) === "mobile" ? "mobile" : "web";
  } catch {
    return "web";
  }
};
/* Dar ekranda (telefon, dar pencere) sayfa zaten gerçek mobil düzende: anahtar saklanır, Web çizilir. */
const NARROW = "(max-width: 640px)";
function useNarrow() {
  const [narrow, setNarrow] = useState(() => typeof matchMedia !== "undefined" && matchMedia(NARROW).matches);
  useEffect(() => {
    const mq = matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return narrow;
}
function useDevice() {
  const narrow = useNarrow();
  const [chosen, setDevice] = useState<Device>(readDevice);
  const device: Device = narrow ? "web" : chosen;
  useEffect(() => {
    document.documentElement.dataset.dsDevice = device;
    return () => {
      delete document.documentElement.dataset.dsDevice;
    };
  }, [device]);
  const change = (d: Device) => {
    setDevice(d);
    try {
      localStorage.setItem(DEVICE_KEY, d);
    } catch {
      /* gizli pencere */
    }
  };
  return [device, change, narrow] as const;
}

function DeviceSwitch({ value, onChange }: { value: Device; onChange: (d: Device) => void }) {
  const opts = [
    { id: "web", label: "Web", icon: <Monitor /> },
    { id: "mobile", label: "Mobil", icon: <Smartphone /> },
  ] as const;
  // Radio group keyboard pattern: one tab stop, arrows move and select.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (opts.findIndex((o) => o.id === value) + step + opts.length) % opts.length;
    onChange(opts[next].id);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };
  return (
    <div role="radiogroup" aria-label="Önizleme Genişliği" className="ds-device-switch" onKeyDown={onKeyDown}>
      {opts.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} tabIndex={o.id === value ? 0 : -1} onClick={() => onChange(o.id)}>
          {o.icon}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/** Telefonun üst şeridi: saat, sinyal, kablosuz, pil. Süs değil, ölçek: içerik bunun altında başlar. */
function StatusBar() {
  return (
    <div aria-hidden className="ds-phone-status">
      <span>9:41</span>
      <span className="ds-phone-island" />
      <span className="ds-phone-icons">
        <Signal />
        <Wifi />
        <BatteryFull />
      </span>
    </div>
  );
}

/* Telefon gerçek cihaz gibi SABİT boyda: 390 × 844 (2026-12-18, sahibinin geri bildirimi:
   "telefon ekranlarının boyutu sabittir, bir iPhone aracı gibi olsun; scroll olacaksa sayfa
   orada kaysın, böyle uzamasın"). Uzun içerik telefonun İÇİNDE kayar. Ekranda gerçek cihaz
   ölçüsünde çizilir (CSS'te sabit oran, ~7 × 14,7 cm); pencereye göre büyüyüp küçülmez
   (sahibi: "çok büyük telefon gibi hissettirmiyor, standart olsun"). */
const SCREEN_H = 844 - 50; // durum çubuğunun altı

/* İçeriği ekranın üçte ikisini doldurmayan örnek boş bir telefonda durmaz (29 Aralık 2026,
   sahibinin geri bildirimi: "içerik yarısına kadar dolu olunca çok kötü ve tuhaf duruyor"):
   aynı 390 px genişlikte, içeriği kadar yüksek bir parça olarak çizilir. Menü ya da pencere
   açılınca parça büyür; pencere (dialog) bütün telefonu geri getirir. */
const FIT_BELOW = Math.round(SCREEN_H * 0.68);
const OVERLAY = '[role="dialog"], [role="alertdialog"], dialog[open]';

/** Görünen içeriğin üstü ve altı (tam ekran sarmalayıcılar sayılmaz). */
function contentBox(doc: Document) {
  const win = doc.defaultView!;
  let top = Infinity;
  let bottom = 0;
  for (const el of doc.body.querySelectorAll("*")) {
    if (el.closest(".sr-only, .sb-wrapper, script, style, template")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const cs = win.getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.opacity === "0") continue;
    const media = /^(img|svg|canvas|video|input|textarea|select|button)$/i.test(el.tagName);
    const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim());
    const painted = cs.backgroundColor !== "rgba(0, 0, 0, 0)" || cs.backgroundImage !== "none" || cs.boxShadow !== "none";
    if (!media && !text && !(painted && r.height < win.innerHeight - 8)) continue;
    top = Math.min(top, r.top);
    bottom = Math.max(bottom, r.bottom);
  }
  return bottom > 0 ? { top: top + win.scrollY, bottom: bottom + win.scrollY } : null;
}

/** Telefondaki örneğin ölçümü: yatay taşma, en küçük dokunma alanı, en küçük yazı. */
type Audit = { overflow: number; minTarget: number | null; smallTargets: number; spaced: number; smallNames: string[]; minFont: number | null };

const TARGETS =
  'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="option"], [role="menuitem"]';

/** Dokunma alanı: görünmez, mutlak konumlu ::before / ::after alanı büyütüyorsa onu da say
 *  (ör. `before:absolute before:-inset-3` ya da kartı kaplayan `after:inset-0`). */
function hitBox(el: Element, r: DOMRect): { width: number; height: number } {
  const win = el.ownerDocument.defaultView!;
  let width = r.width;
  let height = r.height;
  for (const pseudo of ["::before", "::after"]) {
    const ps = win.getComputedStyle(el, pseudo);
    if (ps.content === "none" || ps.position !== "absolute") continue;
    const positioned = win.getComputedStyle(el).position !== "static";
    let holder: Element | null = positioned ? el : el.parentElement;
    while (holder && !positioned && win.getComputedStyle(holder).position === "static") holder = holder.parentElement;
    const base = holder ? holder.getBoundingClientRect() : r;
    const px = (v: string) => (v.endsWith("px") ? parseFloat(v) : NaN);
    const [t, rt, b, l] = [px(ps.top), px(ps.right), px(ps.bottom), px(ps.left)];
    if ([t, rt, b, l].some(Number.isNaN)) continue;
    width = Math.max(width, base.width - l - rt);
    height = Math.max(height, base.height - t - b);
  }
  return { width, height };
}

function audit(doc: Document): Audit {
  const root = doc.documentElement;
  const overflow = Math.max(0, root.scrollWidth - root.clientWidth);
  const visible = (el: Element) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return null;
    const cs = doc.defaultView!.getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.opacity === "0") return null;
    return r;
  };
  let minTarget: number | null = null;
  let smallTargets = 0;
  let spaced = 0;
  const smallNames: string[] = [];
  const all: { r: DOMRect; size: number; name: string }[] = [];
  // Modal açıksa arkası etkileşimsiz: yalnız modalın içi sayılır; inert ve aria-hidden kapsamı da dışarıda.
  const modal = doc.querySelector('[aria-modal="true"], dialog[open]:modal');
  doc.querySelectorAll(TARGETS).forEach((el) => {
    if (el.closest("[inert], [aria-hidden='true']") || (modal && !modal.contains(el))) return;
    // Etiketin içindeki gizli girdi (ör. özel onay kutusu) etiket ölçüsüyle sayılır.
    const target = el.matches("input") && el.closest("label") ? el.closest("label")! : el;
    // Cümle içindeki bağlantı WCAG 2.5.8'de muaf: satır içi (inline) a sayılmaz.
    if (el.matches("a") && doc.defaultView!.getComputedStyle(el).display === "inline") return;
    const r = visible(target);
    if (!r) return;
    const hit = hitBox(target, r);
    const size = Math.round(Math.min(hit.width, hit.height));
    if (minTarget === null || size < minTarget) minTarget = size;
    const label = (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim();
    all.push({ r, size, name: label ? (label.length > 22 ? `${label.slice(0, 21)}…` : label) : el.tagName.toLowerCase() });
  });
  // WCAG 2.5.8 aralık istisnası: 24 px altı hedefin merkezine çizilen 24 px çaplı daire başka
  // hedefe değmiyorsa geçer (ör. tablo satırında tek başına duran onay kutusu).
  const crowded = (a: (typeof all)[number]) => {
    const cx = a.r.left + a.r.width / 2;
    const cy = a.r.top + a.r.height / 2;
    return all.some((b) => {
      if (b === a || (b.r.left === a.r.left && b.r.top === a.r.top)) return false;
      const dx = Math.max(b.r.left - cx, 0, cx - b.r.right);
      const dy = Math.max(b.r.top - cy, 0, cy - b.r.bottom);
      return Math.hypot(dx, dy) < 12;
    });
  };
  for (const a of all) {
    if (a.size >= 24) continue;
    if (!crowded(a)) {
      spaced += 1;
      continue;
    }
    smallTargets += 1;
    if (smallNames.length < 3 && !smallNames.includes(a.name)) smallNames.push(a.name);
  }
  let minFont: number | null = null;
  const walker = doc.createTreeWalker(doc.getElementById("storybook-root") ?? doc.body, NodeFilter.SHOW_TEXT);
  let n = 0;
  for (let node = walker.nextNode(); node && n < 4000; node = walker.nextNode(), n += 1) {
    if (!node.textContent?.trim()) continue;
    const el = node.parentElement;
    if (!el || !visible(el) || el.closest("[aria-hidden='true'], .sr-only")) continue;
    const size = parseFloat(doc.defaultView!.getComputedStyle(el).fontSize);
    if (minFont === null || size < minFont) minFont = Math.round(size * 10) / 10;
  }
  return { overflow, minTarget, smallTargets, spaced, smallNames, minFont };
}

/** Tek örnek, telefon gövdesinde. Ekranı dolduran örnek tam telefon boyunda ve içinde kayar;
 *  kısa örnek telefon genişliğinde, içeriği kadar yüksek bir parçadır (FIT_BELOW). Yüklenene dek telefon biçimli iskelet görünür
 *  (Storybook'un kendi yükleyicisi masaüstü oranlı; telefonda o görünmesin). */
function Phone({
  id,
  name,
  look,
  onAudit,
}: {
  id: string;
  name: string;
  look: string;
  onAudit: (a: Audit) => void;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  // İçerik telefonun içinde kayıyorsa altta "Kaydır" ipucu; ilk kaydırmada çekilir.
  const [more, setMore] = useState(false);
  // Kısa örneğin yüksekliği; null: tam telefon.
  const [fit, setFit] = useState<number | null>(null);
  const [theme, palette] = look.split("|");
  const report = useRef(onAudit);
  report.current = onAudit;
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let ro: ResizeObserver | undefined;
    let timer: number | undefined;
    let settle: number | undefined;
    let mo: MutationObserver | undefined;
    let grow: number | undefined;
    const measure = () => {
      const doc = frame.contentDocument;
      if (doc) report.current(audit(doc));
    };
    const hook = () => {
      const doc = frame.contentDocument;
      const el = doc?.getElementById("storybook-root");
      if (!doc || !el) return;
      // Hikaye çizilene dek (Storybook gövdeye sb-show-main koyar) bekle; en çok 8 sn.
      const started = Date.now();
      const wait = () => {
        const shown = doc.body.classList.contains("sb-show-main") && el.childElementCount > 0;
        if (!shown && Date.now() - started < 8000) {
          timer = window.setTimeout(wait, 120);
          return;
        }
        setReady(true);
        const win = frame.contentWindow;
        const checkMore = () => {
          const root = doc.scrollingElement ?? doc.documentElement;
          setMore(root.scrollHeight - root.clientHeight > 40 && root.scrollTop < 24);
        };
        win?.addEventListener("scroll", checkMore, { passive: true });
        window.setTimeout(checkMore, 900);
        // Tek ölçü, giriş hareketi oturunca; sonra yalnız büyür (açılan menü kesilmesin).
        const fitOnce = () => {
          const root = doc.scrollingElement ?? doc.documentElement;
          const box = contentBox(doc);
          if (!box || root.scrollHeight > root.clientHeight + 8 || doc.querySelector(OVERLAY)) return;
          const pad = Math.min(32, Math.max(16, box.top));
          const height = Math.ceil(box.bottom - box.top + pad * 2);
          if (height > FIT_BELOW) return;
          setFit(Math.max(88, height));
          mo = new MutationObserver(() => {
            window.clearTimeout(grow);
            grow = window.setTimeout(() => {
              if (doc.querySelector(OVERLAY)) return setFit(null);
              const now = contentBox(doc);
              if (now) setFit((h) => (h === null ? h : now.bottom + 16 > FIT_BELOW ? null : Math.max(h, Math.ceil(now.bottom + 16))));
            }, 260);
          });
          mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-expanded", "open", "data-open"] });
        };
        window.setTimeout(fitOnce, 650);
        // Telefonda kalıcı kaydırma çubuğu olmaz: iç belgede gizle (kaydırma çalışır).
        const style = doc.createElement("style");
        style.textContent = "html{scrollbar-width:none}html::-webkit-scrollbar{display:none}";
        doc.head.append(style);
        ro?.disconnect();
        ro = new ResizeObserver(() => {
          window.setTimeout(checkMore, 300);
          window.clearTimeout(settle);
          settle = window.setTimeout(measure, 400);
        });
        ro.observe(el);
        // Yazı tipleri ve giriş hareketleri otursun, sonra ölç.
        settle = window.setTimeout(measure, 700);
      };
      wait();
    };
    frame.addEventListener("load", hook);
    return () => {
      frame.removeEventListener("load", hook);
      ro?.disconnect();
      mo?.disconnect();
      window.clearTimeout(grow);
      window.clearTimeout(timer);
      window.clearTimeout(settle);
    };
  }, []);
  return (
    <div className="ds-phone" data-ready={ready || undefined} data-fit={fit !== null || undefined}>
      <div className="ds-phone-screen">
        <StatusBar />
        <iframe
          ref={ref}
          id={`iframe--${id}--phone`}
          title={`${name}, telefonda`}
          src={`iframe.html?id=${id}&viewMode=story&globals=theme:${theme};palette:${palette}`}
          loading="lazy"
          style={{ height: fit ?? SCREEN_H }}
        />
        <div aria-hidden className="ds-phone-skel">
          <span className="ds-skel-bar" />
          <span className="ds-skel-title" />
          <span className="ds-skel-line" />
          <span className="ds-skel-line ds-skel-short" />
          <span className="ds-skel-card" />
          <span className="ds-skel-card ds-skel-low" />
        </div>
        <span aria-hidden className="ds-phone-more" data-on={(ready && more) || undefined}>
          <ArrowDown />
          Kaydır
        </span>
        <span aria-hidden className="ds-phone-home" />
      </div>
    </div>
  );
}

/** Hikaye açıklamasındaki `kod` parçalarını <code> yapar; başka markdown yok. */
function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text.split(/`([^`]+)`/).map((part, i) => (i % 2 ? <code key={i}>{part}</code> : part))}
    </>
  );
}

type Check = { ok: boolean | null; label: string; detail: string };
function checksOf(a: Audit | undefined): Check[] {
  if (!a) {
    return [
      { ok: null, label: "Yatay Taşma", detail: "Ölçülüyor" },
      { ok: null, label: "Dokunma Alanı", detail: "Ölçülüyor" },
      { ok: null, label: "En Küçük Yazı", detail: "Ölçülüyor" },
    ];
  }
  return [
    {
      ok: a.overflow <= 1,
      label: "Yatay Taşma",
      detail: a.overflow <= 1 ? "Yok, sayfa 390 px'e sığıyor" : `${a.overflow} px taşıyor`,
    },
    a.minTarget === null
      ? { ok: true, label: "Dokunma Alanı", detail: "Etkileşimli öğe yok" }
      : {
          ok: a.smallTargets === 0,
          label: "Dokunma Alanı",
          detail:
            a.smallTargets === 0
              ? a.spaced
                ? `En küçüğü ${a.minTarget} px; çevresi boş, aralık istisnasıyla geçer`
                : `En küçüğü ${a.minTarget} px (sınır 24 px)`
              : `${a.smallTargets} öğe 24 px altında, en küçüğü ${a.minTarget} px: ${a.smallNames.join(" · ")}`,
        },
    a.minFont === null
      ? { ok: true, label: "En Küçük Yazı", detail: "Metin yok" }
      : { ok: a.minFont >= 11, label: "En Küçük Yazı", detail: `${String(a.minFont).replace(".", ",")} px` },
  ];
}

/** Telefonun yanındaki sütun: bu örnek ne, telefonda ölçülen üç şey, eylemler. */
function PhoneNotes({
  story,
  index,
  total,
  screen,
  result,
  onWeb,
}: {
  story: { id: string; name: string; parameters?: Record<string, unknown> };
  index: number;
  total: number;
  screen: boolean;
  result: Audit | undefined;
  onWeb: () => void;
}) {
  const docs = story.parameters?.docs as { description?: { story?: string } } | undefined;
  const desc = docs?.description?.story;
  const checks = checksOf(result);
  return (
    <aside className="ds-phone-notes" aria-label={`${story.name}, telefon ölçümü`}>
      <div className="ds-phone-notes-inner">
        <div className="ds-phone-notes-head">
          <span className="ds-phone-kind">
            {screen ? <Smartphone /> : <Layers />}
            {screen ? "Tam Ekran" : "Bileşen Örneği"}
          </span>
          {total > 1 ? (
            <span className="ds-phone-count">
              {index + 1} / {total}
            </span>
          ) : null}
        </div>
        <h3>{story.name}</h3>
        {desc ? (
          <p>
            <InlineCode text={desc} />
          </p>
        ) : null}
        <div className="ds-phone-check" aria-live="polite">
          <h4>Telefonda Ölçülen</h4>
          <ul>
            {checks.map((c) => (
              <li key={c.label} data-state={c.ok === null ? "wait" : c.ok ? "ok" : "warn"}>
                <span className="ds-check-dot" aria-hidden>
                  {c.ok === null ? null : c.ok ? <Check /> : "!"}
                </span>
                <span>
                  <strong>{c.label}</strong>
                  {c.detail}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="ds-phone-actions">
          <a href={pageHref(story.id, "globals=viewport:mobile2")} target="_top">
            Tam Ekran Aç
            <ArrowUpRight />
          </a>
          <button type="button" onClick={onWeb}>
            <Monitor />
            Web'de Gör
          </button>
        </div>
      </div>
    </aside>
  );
}

/** Mobil listenin başı: sayfanın künyesi bir kez (her satırda tekrarlanmaz). */
function MobileHeader({ look }: { look: string }) {
  const item = useItem();
  const resolved = useOf("meta", ["meta"]);
  const [theme, palette] = look.split("|");
  const paletteTitle = PALETTES.find((p) => p.value === palette)?.title ?? palette;
  const title = String(resolved.preparedMeta.title ?? "").split("/").slice(-1)[0];
  const rows: [string, ReactNode][] = [
    [item ? "Bileşen" : "Sayfa", item?.title ?? title],
    ...(item
      ? ([
          ["Kategori", item.category],
          ["Dosya", <code key="f">{item.file}</code>],
        ] as [string, ReactNode][])
      : []),
    ["Cihaz", "390 × 844 · iPhone 14"],
    ["Görünüm", `${theme === "dark" ? "Koyu" : "Açık"} Tema · ${paletteTitle}`],
  ];
  return (
    <dl className="ds-mobile-head">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* Mobil görünüm (2026-12-17, sahibinin geri bildirimi: "telefon modunda yan yana iki ekran
   açmayalım, deneyimi kötü etkiliyor; oraya ekranın ne olduğu, neye bakılacağı, hangi
   bileşen olduğu gelsin"). Sayfa künyesi başta bir kez; her örnek kendi satırında: solda
   telefon, sağda o örneğin adı, açıklaması ve telefonda ÖLÇÜLEN üç şey (taşma, dokunma alanı,
   en küçük yazı). Ölçüm örneğin kendi iframe'inden okunur; tahmin değil. */
function MobileExamples({ onWeb }: { onWeb: () => void }) {
  const ctx = useContext(DocsContext);
  // Tema ya da palet değişince telefonlar yeni değerle yeniden açılsın.
  const [look, setLook] = useState("light|signature");
  const [results, setResults] = useState<Record<string, Audit>>({});
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setLook(`${root.dataset.theme ?? "light"}|${root.dataset.palette ?? "signature"}`);
    read();
    const mo = new MutationObserver(read);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-palette"] });
    return () => mo.disconnect();
  }, []);
  const all = ctx.componentStories().filter((s) => s.tags?.includes("autodocs") && !s.tags?.includes("!autodocs"));
  // Telefonda "--mobile" kopyası ana örnekle aynı şeyi çizer: başka örnek varsa ayıkla.
  const stories = all.length > 1 ? all.filter((s) => !s.id.endsWith("--mobile")) : all;
  return (
    <div className="sb-unstyled ds-mobile ds-phone-list">
      <MobileHeader look={look} />
      {stories.map((s, i) => {
        const screen = s.parameters?.layout === "fullscreen";
        const web = () => {
          onWeb();
          requestAnimationFrame(() => {
            document.getElementById(`anchor--${s.id}`)?.scrollIntoView({ block: "start" });
            // Examples around the target mount after this jump: keep it in place (docs-container).
            dispatchEvent(new CustomEvent("ds-jump", { detail: `anchor--${s.id}` }));
          });
        };
        const key = `${s.id}-${look}`;
        return (
          <section key={key} className="ds-phone-row">
            <Phone
              id={s.id}
              name={s.name}
              look={look}
              onAudit={(a) => setResults((r) => ({ ...r, [key]: a }))}
            />
            <PhoneNotes story={s} index={i} total={stories.length} screen={screen} result={results[key]} onWeb={web} />
          </section>
        );
      })}
    </div>
  );
}

function Examples({ device, onWeb }: { device: Device; onWeb: () => void }) {
  return (
    <>
      {/* Web görünümü hep çizili kalır (play testleri ve "Kodu Göster" ona bağlı); mobilde saklanır. */}
      <div hidden={device === "mobile"}>
        <Primary />
        {/* Ana hikaye yukarıda (Primary) zaten var; "Stories" listesinde ikinci kez basılmasın.
            Tek hikayeli sayfada liste hiç çıkmaz (26 Kasım 2026: Vitrin'de "Genel Bakış" iki kez). */}
        <Stories title="Diğer Örnekler" includePrimary={false} />
      </div>
      {device === "mobile" ? <MobileExamples onWeb={onWeb} /> : null}
    </>
  );
}

const TABS = [
  { id: "ornekler", label: "Örnekler", icon: <Layers /> },
  { id: "ozellikler", label: "Özellikler", icon: <ListChecks /> },
  { id: "projeye-ekle", label: "Projeye Ekle", icon: <PackageOpen /> },
] as const;
type TabId = (typeof TABS)[number]["id"];
const tabOfHash = (): TabId | null => {
  const h = typeof location === "undefined" ? "" : location.hash.slice(1);
  if (h === "kurulum" || h === "kullanim" || h === "projeye-ekle" || h === "projeye-al") return "projeye-ekle";
  if (h === "ozellikler") return "ozellikler";
  return null;
};

/**
 * Examples of the first screen come in one by one and push each other down for a
 * few frames. Until each has drawn, the panel keeps its place but is not painted.
 */
const SETTLE_LIMIT_MS = 1500;
function useSettled() {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const started = performance.now();
    let frame = 0;
    let height = -1;
    let still = 0;
    const check = () => {
      const near = [...document.querySelectorAll<HTMLElement>(".ds-settling .docs-story, .ds-settling .ds-lazy-canvas")].filter((el) => el.getBoundingClientRect().top < innerHeight);
      const drawn = near.length > 0 && near.every((el) => el.querySelector('[id^="story--"] > *') !== null);
      const now = document.querySelector<HTMLElement>(".ds-settling")?.offsetHeight ?? 0;
      still = drawn && now === height ? still + 1 : 0;
      height = now;
      if (still >= 3 || performance.now() - started > SETTLE_LIMIT_MS) setSettled(true);
      else frame = requestAnimationFrame(check);
    };
    frame = requestAnimationFrame(check);
    return () => cancelAnimationFrame(frame);
  }, []);
  return settled;
}

/**
 * Bileşen sayfası (2026-12-17, sahibinin geri bildirimi: "direkt açınca Projeye Al gelmesin,
 * önce componentler olsun; projeye al ayrı bir tab olabilir"). Açılışta bileşenin kendisi:
 * başlık, tek cümle, örnekler. Özellik tablosu ve kurulum kendi sekmelerinde; sekmeler
 * `hidden` ile saklanır (hikayeler çizili kalır, play testleri ve "Kodu Göster" bozulmaz).
 * Kayıtta olmayan sayfada (tema, ekran) sekme yok, yalnız örnekler.
 */
function DocsTabs() {
  const item = useItem();
  const [tab, setTab] = useState<TabId>(() => tabOfHash() ?? "ornekler");
  useEffect(() => {
    const onHash = () => {
      const t = tabOfHash();
      if (t) setTab(t);
    };
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);
  const settled = useSettled();
  const [device, setDevice, narrow] = useDevice();
  const showSwitch = !narrow && (!item || tab === "ornekler");
  const move = (dir: 1 | -1) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const next = TABS[(i + dir + TABS.length) % TABS.length].id;
    setTab(next);
    document.getElementById(`sekme-${next}`)?.focus();
  };
  return (
    <>
      {settled ? null : <HoldLoader />}
      {/* Yapışık şerit: kaydırırken sekmeler ve Web | Mobil hep elde (2026-12-17). Doğrudan
          belge içeriğinin çocuğu olmalı; sarmalayıcı kısa olursa sticky tutmaz. */}
      <div className="sb-unstyled ds-docs-bar" hidden={!item && narrow}>
        {item ? (
          <div
            role="tablist"
            aria-label="Bileşen Sayfası"
            className="flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none]"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") move(1);
              if (e.key === "ArrowLeft") move(-1);
            }}
          >
            {TABS.map((t) => {
              const on = t.id === tab;
              return (
                <button
                  key={t.id}
                  id={`sekme-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setTab(t.id)}
                  className={
                    "relative inline-flex min-h-12 shrink-0 items-center gap-2 px-3 text-base font-medium whitespace-nowrap transition-colors [&_svg]:size-4 max-[22.5rem]:px-2 max-[22.5rem]:[&_svg]:hidden " +
                    (on ? "text-strong after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full after:bg-strong" : "text-muted hover:text-strong")
                  }
                >
                  {t.icon}
                  {t.label}
                </button>
              );
            })}
          </div>
        ) : (
          <span className="text-sm font-medium text-muted">Örnekler</span>
        )}
        {showSwitch ? <DeviceSwitch value={device} onChange={setDevice} /> : null}
      </div>
      {item ? (
        <>
          <div id="panel-ornekler" role="tabpanel" aria-labelledby="sekme-ornekler" hidden={tab !== "ornekler"} className={settled ? undefined : "ds-settling"}>
            <Examples device={device} onWeb={() => setDevice("web")} />
          </div>
          <div id="panel-ozellikler" role="tabpanel" aria-labelledby="sekme-ozellikler" hidden={tab !== "ozellikler"} className="ds-tab-panel">
            <PropsTable empty={<p className="sb-unstyled text-base text-muted">Bu bileşen dışarıdan prop almıyor; örneklerdeki kodu kullan.</p>} />
          </div>
          <div id="panel-projeye-ekle" role="tabpanel" aria-labelledby="sekme-projeye-ekle" hidden={tab !== "projeye-ekle"} className="ds-tab-panel">
            <Unstyled>
              <InstallBlock item={item} />
              <GuideSection item={item} />
            </Unstyled>
          </div>
        </>
      ) : (
        <div className={settled ? undefined : "ds-settling"}>
          <Examples device={device} onWeb={() => setDevice("web")} />
        </div>
      )}
    </>
  );
}

/** The page name with its star. */
function TitleRow() {
  const { csfFile } = useOf("meta", ["meta"]);
  const { id, title } = csfFile.meta;
  return (
    <div className="ds-docs-title">
      <Title />
      <Unstyled>
        <FavoriteButton place={{ path: `/docs/${id}--docs`, name: title!.split("/").pop()! }} />
      </Unstyled>
    </div>
  );
}

export function DocsPageWithInstall() {
  return (
    <>
      <TitleRow />
      <Subtitle />
      <Description />
      <DocsTabs />
    </>
  );
}
