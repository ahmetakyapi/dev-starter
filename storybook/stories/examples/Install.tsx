import { ChevronRight, FileCode2, RotateCw } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { CodeBlock } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import registry from "../../../snippets/ui/registry.json";
import { href } from "../_lib/href";
import { EXAMPLES, KINDS, type Example } from "./catalog";
import { examplePalette } from "./palettes";

/** What /r/<id>.json holds; the same file the shadcn command installs. */
type BlockFile = { path: string; target?: string; content: string };
type Block = {
  files: BlockFile[];
  dependencies?: string[];
  registryDependencies?: string[];
  /** `installs`: every path the command writes. `project`: the app a screen lives in, `screenFile` its own page there. */
  meta?: { usage?: string; npm?: string[]; installs?: string[]; project?: string; screenFile?: string };
};

const cache = new Map<string, Promise<Block>>();
function loadBlock(id: string): Promise<Block> {
  const hit = cache.get(id);
  if (hit) return hit;
  const request = fetch(`/r/${id}.json`).then(async (res) => {
    if (!res.ok) throw new Error(`${res.status}`);
    const block = (await res.json()) as Block;
    // A screen of an app is a few lines around that app: its code is the app's.
    if (!block.meta?.project) return block;
    const app = await loadBlock(block.meta.project);
    return { ...block, files: [...block.files, ...app.files] };
  });
  request.catch(() => cache.delete(id));
  cache.set(id, request);
  return request;
}

function useBlock(id: string) {
  const [state, setState] = useState<{ block?: Block; failed?: boolean }>({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setState({});
    loadBlock(id).then(
      (block) => live && setState({ block }),
      () => live && setState({ failed: true }),
    );
    return () => {
      live = false;
    };
  }, [id, attempt]);
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

export const installCommand = (example: Example) => `npx shadcn@latest add ${registry.shadcnBase}/${example.id}.json`;

const targetOf = (file: BlockFile) => file.target ?? file.path.replace(/^templates\/[^/]+\//, "");
const depName = (url: string) => url.split("/").pop()!.replace(/\.json$/, "");
const byName = new Map(registry.items.map((item) => [item.name, item]));

const rootTag = (palette: string) => `<html lang="tr" data-palette="${palette}">`;

/** Links of the example that point at pages of a sample product, not of the reader's project. */
function sampleRoutes(files: BlockFile[]) {
  const found = files.flatMap((f) => [...f.content.matchAll(/\bhref(?::\s*|=\{?)["'`](\/[a-z][\w-]*)/g)].map((m) => m[1]));
  return [...new Set(found)];
}

function agentText(example: Example, block: Block, palette: string) {
  return [
    `Bu Next.js (App Router, Tailwind v4) projesine dev-starter kataloğundan "${example.name}" örneğini ekle.`,
    "",
    `1. Kur: ${installCommand(example)}`,
    "   components.json yoksa önce: npx shadcn@latest init",
    "   Var olan dosyanın üstüne yazma; farklıysa bana sor.",
    ...(block.meta?.project ? [`   Bu ekran bir uygulamanın sayfası: ${block.meta.installs?.length} dosya gelir. Yalnız bu sayfa gerekiyorsa ${block.meta.screenFile} dosyasından başla, kullanılmayanları sil.`] : []),
    "",
    "2. Kullan:",
    ...(block.meta?.usage ?? "").split("\n").map((line) => (line ? `   ${line}` : "")),
    ...(palette === "signature" ? [] : [`   Önizlemedeki renk için app/layout.tsx içinde: ${rootTag(palette)}`]),
    "",
    "3. Uyarla: metinleri, bağlantıları ve örnek verileri bu projenin gerçek içeriğiyle değiştir. Uydurma sayı ve yorum bırakma.",
    "   Hex renk yazma; bg-surface, text-strong gibi token sınıflarını kullan.",
    "   Projenin kendi rengi varsa app/dev-starter.css dosyasının sonuna :root:root içinde --primary olarak yaz (koyu tema ayrı); yoksa bu dosyanın paleti öne geçer.",
    "",
    "4. Kontrol et: tip denetimi ve build geçsin. Sayfayı 390, 834 ve 1440 genişlikte, açık ve koyu temada aç; taşma ve kesilen metin olmasın.",
    "",
    `Canlı örnek: ${registry.homepage}/${KINDS[example.kind].slug}?example=${example.id}`,
  ].join("\n");
}

function Loading() {
  return (
    <div role="status" className="grid gap-4 p-4 sm:p-6">
      <span className="sr-only">Dosyalar yükleniyor</span>
      <Skeleton className="h-11 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

function Failed({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="grid h-full place-content-center justify-items-center gap-3 p-6 text-center">
      <p className="text-read font-semibold text-strong">Dosyalar Yüklenemedi</p>
      <p className="text-base text-muted">Bağlantını kontrol edip yeniden dene.</p>
      <button type="button" onClick={retry} className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-base font-semibold text-on-primary">
        <RotateCw aria-hidden className="size-4" /> Yeniden Dene
      </button>
    </div>
  );
}

/** Full source, file by file: list on the left, the chosen file on the right. */
export function CodePanel({ example }: { example: Example }) {
  const { block, failed, retry } = useBlock(example.id);
  const [chosen, setChosen] = useState<string | null>(null);
  if (failed) return <Failed retry={retry} />;
  if (!block) return <Loading />;
  // The example's own file first; the small wrapper that only re-exports it is not what people came to read.
  const main = block.meta?.screenFile ?? `/${example.source.file.split("/").pop()!.replace(/^_/, "")}`;
  const files = [...block.files].sort((a, b) => Number(targetOf(b).endsWith(main)) - Number(targetOf(a).endsWith(main)));
  const file = files.find((f) => targetOf(f) === chosen) ?? files[0];
  const shared = (block.meta?.installs?.length ?? files.length) - files.length;
  return (
    <div className="grid min-h-full gap-3 p-3 sm:p-4 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
      <nav aria-label="Dosyalar" className="min-w-0 lg:sticky lg:top-4">
        <ul className="flex gap-1 overflow-x-auto [scrollbar-width:none] lg:grid lg:max-h-[calc(100dvh-14rem)] lg:overflow-y-auto">
          {files.map((f) => {
            const target = targetOf(f);
            const cut = target.lastIndexOf("/") + 1;
            const on = f === file;
            return (
              <li key={target} className="shrink-0">
                <button
                  type="button"
                  aria-current={on}
                  onClick={() => setChosen(target)}
                  className={cn("flex min-h-11 w-full items-center gap-2 rounded-md px-2.5 text-start transition-colors lg:min-h-12 lg:py-1", on ? "bg-overlay text-strong shadow-raised" : "text-body hover:bg-surface-raised hover:text-strong")}
                >
                  <FileCode2 aria-hidden className="size-4 shrink-0 text-muted" />
                  <span className="grid min-w-0">
                    <span className="truncate text-base font-medium">{target.slice(cut)}</span>
                    <span className="truncate text-small text-muted max-lg:hidden" title={target}>{target.slice(0, cut)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {shared > 0 ? <p className="mt-2 px-2.5 text-small text-muted">Komut {shared} ortak dosya daha yazar: liste Projeye Ekle sekmesinde.</p> : null}
      </nav>
      <CodeBlock key={targetOf(file)} title={targetOf(file)} code={file.content} className="bg-overlay" />
    </div>
  );
}

/** The written files by what they are, so 245 of them can still be read. */
function groupFiles(files: string[]) {
  const groups = [
    { title: "Örneğin Dosyaları", test: (f: string) => f.startsWith("components/blocks/") },
    { title: "Bileşenler", test: (f: string) => f.startsWith("components/ui/") },
    { title: "Yardımcılar ve Stil", test: () => true },
  ].map((g) => ({ ...g, files: [] as string[] }));
  for (const file of files) groups.find((g) => g.test(file))!.files.push(file);
  return groups.filter((g) => g.files.length);
}

function Step({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid min-w-0 content-start gap-3">
      <div className="grid gap-0.5">
        <h2 className="text-read font-semibold text-strong">{title}</h2>
        {note ? <p className="text-base text-pretty text-muted">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function InstallPanel({ example, palette = examplePalette(example.id) }: { example: Example; palette?: string }) {
  const { block, failed, retry } = useBlock(example.id);
  if (failed) return <Failed retry={retry} />;
  if (!block) return <Loading />;
  const deps = (block.registryDependencies ?? []).map(depName);
  const parts = deps.filter((name) => byName.has(name));
  const npm = block.meta?.npm ?? block.dependencies ?? [];
  const installs = block.meta?.installs ?? block.files.map(targetOf);
  const app = block.meta?.project ? EXAMPLES.find((e) => e.id === block.meta?.project) : undefined;
  const routes = sampleRoutes(block.files);
  // The preview of these draws the template's header above the block.
  const headed = example.storyId.startsWith("landing-hero--");
  return (
    <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-8 p-4 sm:p-6 lg:grid-cols-2">
      <Step title="1. Komutu Çalıştır" note="Projende components.json yoksa önce npx shadcn@latest init.">
        <CodeBlock title="Terminal" code={installCommand(example)} prompt wrap className="bg-overlay" />
      </Step>
      <Step
        title="2. Sayfana Koy"
        note={palette === "signature" ? "Renk dosyası ve hareket ayarı komutla birlikte gelir." : `Renk dosyası komutla gelir, varsayılan paleti mavi. Önizlemedeki renk (${palette}) için kök etikete paleti yaz.`}
      >
        <CodeBlock title="app/page.tsx" code={block.meta?.usage ?? ""} className="bg-overlay" />
        {palette === "signature" ? null : <CodeBlock title="app/layout.tsx" code={rootTag(palette)} className="bg-overlay" />}
        {headed ? <p className="text-base text-pretty text-muted">Önizlemedeki üst menü sayfanın parçası, komutla gelmez: komut yalnız açılış bölümünü kurar.</p> : null}
        {routes.length ? (
          <p className="text-base text-pretty text-muted">
            Bağlantı adresleri örnektir ({routes.slice(0, 3).join(", ")}{routes.length > 3 ? " …" : ""}): bu sayfalar komutla gelmez, kendi rotalarınla değiştir.
          </p>
        ) : null}
      </Step>
      <Step title="Gelen Dosyalar" note="Var olan dosyanın üstüne yazmadan önce komut sana sorar.">
        <p className="text-base text-pretty text-body">
          {app ? (
            <>
              Bu ekran <strong className="font-semibold text-strong">{app.name}</strong> uygulamasının bir sayfası. Komut uygulamayı bütünüyle kurar: {installs.length} dosya.
            </>
          ) : (
            <>Komut {installs.length} dosya yazar.</>
          )}
        </p>
        <div className="grid gap-1">
          {groupFiles(installs).map(({ title, files }) => (
            <details key={title} className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-base font-medium text-strong [&::-webkit-details-marker]:hidden">
                <ChevronRight aria-hidden className="size-4 shrink-0 text-muted transition-transform group-open:rotate-90" />
                {title}
                <span className="ml-auto text-muted tabular-nums">{files.length}</span>
              </summary>
              <ul className="grid max-h-64 gap-1.5 overflow-y-auto pb-3 pl-6 font-mono text-small break-all text-body">
                {files.map((file) => (
                  <li key={file}>{file}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
        {parts.length ? (
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer items-center text-base font-medium text-primary-ink underline-offset-4 hover:underline">Bileşenlerin Sayfaları</summary>
            <ul className="flex flex-wrap gap-1.5">
              {parts.map((name) => (
                <li key={name}>
                  <a href={href(`${byName.get(name)!.storyId ?? name}--docs`)} target="_top" className="inline-flex min-h-11 items-center rounded-md bg-overlay px-2.5 font-mono text-small text-body ring-1 ring-line hover:text-strong pointer-fine:min-h-8">
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
        <p className="text-base text-muted">
          {npm.length ? (
            <>
              Kurulan paketler: <span className="font-mono text-small text-body">{npm.join(", ")}</span>
            </>
          ) : (
            "Ek npm paketi gerekmez."
          )}
        </p>
      </Step>
      <Step title="Agent'a Ver" note="Claude Code, Cursor ya da başka bir agent'a yapıştır. Kurar, uyarlar ve kontrol eder.">
        <CopyButton value={agentText(example, block, palette)} className="w-fit">Metni Kopyala</CopyButton>
        <pre tabIndex={0} aria-label="Agent metni" className="max-h-72 overflow-y-auto rounded-lg bg-overlay p-4 font-mono text-small leading-relaxed whitespace-pre-wrap text-body ring-1 ring-line-soft">{agentText(example, block, palette)}</pre>
      </Step>
    </div>
  );
}
