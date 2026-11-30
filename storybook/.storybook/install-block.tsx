import { Controls, Description, Primary, Source, Stories, Subtitle, Title, Unstyled, useOf } from "@storybook/addon-docs/blocks";
import { ArrowDown, Bot, Check, ExternalLink, FileCode2, Hand, Link2, Package, Terminal } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { CodeBlock, installTabs } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import { Tabs } from "@/components/ui/tabs";
import registry from "../../snippets/ui/registry.json";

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

function Heading({ id, children, icon }: { id: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <h2 id={id} className="flex scroll-mt-6 items-center gap-2 text-title font-semibold tracking-[-0.01em] text-strong">
      {icon ? <span className="grid size-7 place-items-center rounded-md bg-overlay text-muted shadow-raised [&_svg]:size-4">{icon}</span> : null}
      {children}
    </h2>
  );
}

/** Numaralı adım: solda sayı, sağda başlık + açıklama + içerik. */
function Step({ n, title, children }: { n: number; title: ReactNode; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3">
      <span aria-hidden className="mt-0.5 grid size-7 place-items-center rounded-full bg-overlay font-mono text-small font-medium text-strong shadow-raised">
        {n}
      </span>
      <div className="min-w-0 pb-6">
        <h4 className="text-base font-semibold text-strong">{title}</h4>
        <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)] gap-3 text-base text-body [&_p]:max-w-[68ch]">{children}</div>
      </div>
    </li>
  );
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-sm bg-surface-raised px-1.5 py-0.5 font-mono text-small text-strong">{children}</code>;
}

// ─── Projeye Al: başlığın altındaki özet ─────────────────────────────────────

export function InstallBlock({ item }: { item: Item }) {
  const npm = Object.entries(item.npm);
  return (
    // Dış kat bg-page: belge sayfası temadan bağımsız beyaz; koyu temada yarı
    // saydam kuyu onun üstünde açık kalırdı (ölçüldü). Kuyu iç katta.
    <section aria-labelledby="projeye-al" className="my-6 rounded-2xl bg-page text-body">
      <div className="rounded-2xl bg-surface p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 px-1">
          <h2 id="projeye-al" className="text-base font-semibold text-strong">
            Projeye Al
          </h2>
          <p className="text-small text-muted">
            {item.category} · {item.client ? "İstemci Bileşeni" : "Sunucu Bileşeni"}
          </p>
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
        <dl className="mt-4 grid gap-2 px-1">
          <Row label="Erişim">
            <a href={`${REPO}/blob/main/${item.file}`} target="_blank" rel="noreferrer" className={linkPill}>
              <FileCode2 aria-hidden className="size-3" /> Kaynak Kodu
            </a>
            <a href={`${RAW}/${item.file}`} target="_blank" rel="noreferrer" className={linkPill}>
              <ExternalLink aria-hidden className="size-3" /> Ham Dosya
            </a>
            <a href={`/r/${item.name}.json`} target="_blank" rel="noreferrer" className={linkPill}>
              <Package aria-hidden className="size-3" /> Kayıt JSON
            </a>
            <span className="inline-flex items-center gap-1">
              <span className={pill}>
                <Link2 aria-hidden className="mr-1 inline size-3" />
                Belge Bağlantısı
              </span>
              <CopyButton value={publicDocsUrl(item)} label="Belge Bağlantısını Kopyala" />
            </span>
          </Row>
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
          className="mt-4 inline-flex min-h-9 items-center gap-1.5 rounded-md px-1 text-small font-medium text-strong underline-offset-4 hover:underline"
        >
          <ArrowDown aria-hidden className="size-3.5" /> Adım Adım Kurulum, Elle Ekleme ve Örnek Kod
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

function AgentPanel({ item }: { item: Item }) {
  return (
    <ol className="mt-5 grid">
      <Step n={1} title="dev-starter Kuruluysa: Claude Code Komutu">
        <p>
          Projenin klasöründe Claude Code'u aç ve komutu yaz. Komut bileşeni bağımlılıklarıyla kopyalar, eksik paketleri söyler, projenin token'larına uyarlar ve
          kullanacağın yere yerleştirir.
        </p>
        <CodeBlock code={`/snippet ${item.name}`} title="Claude Code" />
        <p className="text-small text-muted">
          Komutlar <Code>bash ~/dev-starter/machine/bootstrap.sh</Code> ile her projede açılır. İstersen ne istediğini de ekle: <Code>/snippet {item.name} ayarlar sayfasında</Code>.
        </p>
      </Step>
      <Step n={2} title="Herhangi Bir Ajanla: Hazır Görev Metni">
        <p>
          Claude Code, Cursor, Copilot ya da başka bir kodlama ajanına aşağıdaki metni olduğu gibi yapıştır. Son satırdaki <Code>&lt;BURAYI DOLDUR&gt;</Code> kısmına
          bileşeni nerede kullanacağını yaz.
        </p>
        <CodeBlock code={agentPrompt(item)} title="Ajan İçin Görev Metni" wrap className="[&_pre]:max-h-[26rem] [&_pre]:overflow-y-auto" />
      </Step>
      <Step n={3} title="Ajanın Yaptığını Kontrol Et">
        <ul className="grid gap-1.5">
          {[
            `components/ui/${item.name}.tsx oluştu, var olan dosyaların üstüne yazılmadı`,
            "Bileşende hex renk yok, token sınıfları duruyor",
            usesMotion(item) ? "Kök layout'ta LazyMotion sağlayıcısı var" : null,
            "typecheck ve lint temiz; açık ve koyu temada taşma yok",
          ]
            .filter(Boolean)
            .map((t) => (
              <li key={t} className="flex gap-2">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
                <span>{t}</span>
              </li>
            ))}
        </ul>
      </Step>
    </ol>
  );
}

function CommandPanel({ item }: { item: Item }) {
  const npm = npmList(item);
  return (
    <ol className="mt-5 grid">
      <Step n={1} title="Tek Komutla Kur">
        <p>
          <strong className="font-semibold text-strong">shadcn</strong> her Next projesinde çalışır (ilk kez kullanıyorsan önce <Code>npx shadcn@latest init</Code>).{" "}
          <strong className="font-semibold text-strong">dev-starter</strong> aracı depo bilgisayarında klonluysa kullanılır: var olan dosyanın üstüne yazmaz, farkı gösterir,
          eksik token'ları uyarır.
        </p>
        <CodeBlock
          persist="install-tool-cli"
          prompt
          tabs={[
            { label: "shadcn", code: `npx shadcn@latest add ${registryUrl(item)}` },
            { label: "dev-starter", code: `node ~/dev-starter/scripts/add-ui.mjs . ${item.name} --install` },
            { label: "Önce Dene", code: `node ~/dev-starter/scripts/add-ui.mjs . ${item.name} --dry-run` },
          ]}
        />
      </Step>
      <Step n={2} title="Komut Ne Yapar">
        <ul className="grid gap-1.5">
          <li className="flex gap-2">
            <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
            <span>
              <Code>components/ui/{item.name}.tsx</Code> dosyasını yazar
            </span>
          </li>
          {item.registryDependencies.length ? (
            <li className="flex gap-2">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
              <span>Bağımlı bileşenleri de getirir: {item.registryDependencies.join(", ")}</span>
            </li>
          ) : null}
          {item.templateFiles.length ? (
            <li className="flex gap-2">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
              <span>Yardımcı dosyalar: {item.templateFiles.join(", ")} (projede varsa dokunmaz)</span>
            </li>
          ) : null}
          <li className="flex gap-2">
            <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-success" />
            <span>{npm.length ? `Paketleri kurar: ${npm.join(", ")}` : "Ek npm paketi gerekmez"}</span>
          </li>
        </ul>
      </Step>
      <Step n={3} title="Token'ları Bağla (Bir Kez)">
        <p>Bileşen dev-starter token sınıflarını kullanır. dev-starter şablonuyla açılmış projede hazırdır; başka projede tema paketini kur ve globals.css'e ekle.</p>
        <CodeBlock code="npm install @ahmetakyapi/theme" title="Terminal" />
        <CodeBlock code={THEME_CSS} title="app/globals.css" />
      </Step>
      {usesMotion(item) ? (
        <Step n={4} title="Hareket Sağlayıcısı (Bir Kez)">
          <p>Bileşen motion'ın hafif <Code>m.*</Code> öğelerini kullanır; kökte bir kez <Code>LazyMotion</Code> gerekir.</p>
          <CodeBlock code={MOTION_PROVIDER} title="MotionProvider.tsx" />
        </Step>
      ) : null}
    </ol>
  );
}

function ManualPanel({ item }: { item: Item }) {
  const npm = npmList(item);
  let n = 1;
  return (
    <ol className="mt-5 grid">
      <Step n={n++} title="Paketleri Kur">
        {npm.length ? <CodeBlock tabs={installTabs(npm.join(" "))} persist="pm" prompt /> : <p>Ek paket gerekmez: yalnız React ve Next.</p>}
      </Step>
      <Step n={n++} title="Dosyaları Oluştur">
        <p>
          Aşağıdaki her dosyayı projende aynı yolda oluştur ve içeriği kopyala (sağ üstteki Kopyala butonu). Sıra önemli değil ama bağımlılıklar üstte. Projede zaten olan
          yardımcıyı (ör. <Code>lib/utils.ts</Code>) yeniden yazma. <Code>@/</Code> projenin kök takma adıdır (tsconfig <Code>paths</Code>).
        </p>
        <ManualFiles item={item} />
      </Step>
      <Step n={n++} title="Token'ları Bağla">
        <CodeBlock code="npm install @ahmetakyapi/theme" title="Terminal" />
        <CodeBlock code={THEME_CSS} title="app/globals.css" />
      </Step>
      {usesMotion(item) ? (
        <Step n={n++} title="Hareket Sağlayıcısını Ekle">
          <CodeBlock code={MOTION_PROVIDER} title="MotionProvider.tsx" />
        </Step>
      ) : null}
      {item.palettes ? (
        <Step n={n++} title="Paletleri İçe Aktar">
          <CodeBlock code={'/* app/globals.css, @import "tailwindcss"; satırının altına */\n@import "./palettes.css";'} title="app/globals.css" />
        </Step>
      ) : null}
      <Step n={n} title="Kullan">
        <p>
          Aşağıdaki <a href="#kullanim" className="font-medium text-strong underline underline-offset-2">Kullanım</a> bölümündeki içe aktarma satırını ve örnek kodu al.
        </p>
      </Step>
    </ol>
  );
}

function GuideSection({ item }: { item: Item }) {
  return (
    <section aria-labelledby="kurulum" className="my-10 rounded-2xl bg-page text-body">
      <div className="rounded-2xl bg-surface p-3 sm:p-6">
        <Heading id="kurulum" icon={<Terminal />}>
          Kurulum ve Kullanım
        </Heading>
        <p className="mt-2 max-w-[68ch] text-base text-body">
          Üç yol, aynı sonuç: <strong className="font-semibold text-strong">Yapay Zeka</strong> ile ajana yaptır,{" "}
          <strong className="font-semibold text-strong">Komutla</strong> tek satırda kur ya da <strong className="font-semibold text-strong">Elle</strong> dosyaları kopyala.
        </p>
        <Tabs
          aria-label="Kurulum Yolu"
          className="mt-5"
          items={[
            {
              value: "ai",
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Bot aria-hidden className="size-4" /> Yapay Zeka
                </span>
              ),
              panel: <AgentPanel item={item} />,
            },
            {
              value: "cli",
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Terminal aria-hidden className="size-4" /> Komutla
                </span>
              ),
              panel: <CommandPanel item={item} />,
            },
            {
              value: "manual",
              label: (
                <span className="inline-flex items-center gap-1.5">
                  <Hand aria-hidden className="size-4" /> Elle
                </span>
              ),
              panel: <ManualPanel item={item} />,
            },
          ]}
        />

        <div className="mt-4 border-t border-line-soft pt-6">
          <Heading id="kullanim" icon={<FileCode2 />}>
            Kullanım
          </Heading>
          <p className="mt-2 max-w-[68ch] text-base text-body">
            İçe aktar, sayfanda kullan. Prop'ların tamamı yukarıdaki tabloda; her hikayenin altındaki <strong className="font-semibold text-strong">Show Code</strong> o
            varyantın kodunu açar.
          </p>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3">
            <CodeBlock code={importLine(item)} title="İçe Aktar" />
            <CodeBlock
              title={`app/ornek/page.tsx`}
              code={`${importLine(item)}

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <${mainExport(item)} /* prop'lar: aşağıdaki örnek koda bak */ />
    </main>
  );
}`}
            />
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
      <Stories includePrimary={false} />
    </>
  );
}
