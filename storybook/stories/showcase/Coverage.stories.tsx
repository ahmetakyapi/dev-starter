/// <reference types="vite/client" />
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { HighlightMatch, SearchField, matchesTr } from "@/components/ui/search-field";
import { settle } from "./_settle";

/**
 * Kapsam ELLE YAZILMAZ. Derleme anında okunur:
 *   1. `snippets/ui/*.tsx`: kataloğun bütün bileşen dosyaları (alt klasör `vitrin/` hariç).
 *   2. Pusula'nın kaynak dosyaları (`./_*.tsx`, ham metin): `@/components/ui/<ad>`
 *      içe aktarımları ve hangi sayfanın onlara ULAŞTIĞI. `_extra-n` gibi ek
 *      dosyaların parçaları ayrı sayfalara dağıldığı için sayfa, dosya adından
 *      değil sayfa bileşeninden başlayan çağrı izinden bulunur.
 * Bir snippet eklenip Pusula'da kullanılmazsa satırı kırmızı olur, oran düşer.
 */
const SNIPPETS = Object.keys(import.meta.glob("../../../snippets/ui/*.tsx"))
  .map((path) => path.split("/").pop()!.replace(/\.tsx$/, ""))
  .sort((a, b) => a.localeCompare(b, "tr-TR"));

const SOURCES = import.meta.glob("./_*.tsx", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

/** Sayfa bileşeni → kullanıcıya görünen sayfa adı. */
const PAGES: Record<string, string> = {
  PusulaApp: "Kabuk",
  PanoPage: "Pano",
  GelenPage: "Gelen Kutusu",
  GorevlerPage: "Görevler",
  TakvimPage: "Takvim",
  AsistanPage: "Asistan",
  RaporlarPage: "Raporlar",
  BildirimPage: "Bildirimler",
  AyarlarPage: "Ayarlar",
  GirisPage: "Giriş",
  TanitimPage: "Tanıtım",
  PortfolyoPage: "Portfolyo",
};

/** Dosyanın üst düzey tanımları (ad → gövde) ve içe aktardığı adların kaynağı. */
const FILES = new Map(
  Object.entries(SOURCES).map(([path, text]) => {
    const parts = text.split(/^(?=(?:export )?(?:async )?(?:function|const) \w)/m).slice(1);
    const decls = new Map(parts.map((body) => [body.match(/(?:function|const) (\w+)/)![1], new Set(body.match(/\w+/g))]));
    const from = new Map<string, string>();
    for (const [, names, source] of text.matchAll(/^import \{([^}]*)\} from "([^"]+)"/gm)) {
      for (const name of names.match(/\w+/g) ?? []) from.set(name, source);
    }
    return [path.replace(/\.tsx$/, ""), { decls, from }] as const;
  }),
);

const USED = new Map<string, Set<string>>();
/** Sayfadan başlayıp kullanılan adları izler; başka bir sayfaya gelince durur. */
function trace(path: string, name: string, page: string, seen: Set<string>) {
  const file = FILES.get(path);
  const words = file?.decls.get(name);
  if (!file || !words || seen.has(`${path}:${name}`)) return;
  seen.add(`${path}:${name}`);
  for (const word of words) {
    const source = file.from.get(word);
    const snippet = source?.match(/^@\/components\/ui\/([\w-]+)$/)?.[1];
    if (snippet && SNIPPETS.includes(snippet)) USED.set(snippet, (USED.get(snippet) ?? new Set()).add(page));
    else if (!(word in PAGES)) trace(source ?? path, word, page, seen);
  }
}
for (const [name, page] of Object.entries(PAGES)) {
  for (const path of FILES.keys()) trace(path, name, page, new Set());
}

type Row = { name: string; pages: readonly string[] };
const ROWS: Row[] = SNIPPETS.map((name) => ({ name, pages: [...(USED.get(name) ?? [])].sort((a, b) => a.localeCompare(b, "tr-TR")) }))
  // Kullanılmayanlar en üstte: kırmızı satır aranmadan görülür.
  .sort((a, b) => Math.min(a.pages.length, 1) - Math.min(b.pages.length, 1) || a.name.localeCompare(b.name, "tr-TR"));
const COVERED = ROWS.filter((r) => r.pages.length > 0).length;
const RATIO = SNIPPETS.length ? Math.round((COVERED / SNIPPETS.length) * 100) : 0;

const columns = (query: string): Column<Row>[] => [
  {
    key: "ad",
    header: "Bileşen",
    render: (r) => (
      <code className="font-mono text-small whitespace-nowrap text-strong">
        <HighlightMatch text={r.name} query={query} fold />
      </code>
    ),
  },
  {
    key: "sayfa",
    header: "Kullanıldığı Sayfalar",
    render: (r) =>
      r.pages.length ? (
        <span className="flex flex-wrap gap-1">
          {r.pages.map((p) => (
            <Badge key={p} shape="rounded">
              {p}
            </Badge>
          ))}
        </span>
      ) : (
        <span className="text-danger">Hiçbir sayfada yok</span>
      ),
  },
];

function Coverage() {
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const rows = ROWS.filter((r) => matchesTr(`${r.name} ${r.pages.join(" ")}`, query, { fold: true }));
  const missing = SNIPPETS.length - COVERED;
  const clear = () => {
    setDraft("");
    setQuery("");
  };
  return (
    <main className="min-h-dvh bg-page px-4 py-8 text-body sm:px-8 sm:py-12">
      <div className="mx-auto grid max-w-4xl gap-8">
        <header>
          <h1 className="text-display font-semibold tracking-tight text-strong">Bileşen Kapsamı</h1>
          <p className="mt-3 max-w-2xl text-read text-body">
            Her bileşenin Pusula'da hangi sayfalarda kullanıldığını gösterir. Liste kaynak dosyalardan derleme anında çıkar, elle yazılmaz.
          </p>
        </header>

        <dl className="grid grid-cols-3 gap-1.5 rounded-2xl bg-surface p-1.5" aria-label="Özet">
          {[
            { label: "Kapsam", value: `%${RATIO}` },
            { label: "Bileşen", value: SNIPPETS.length },
            { label: "Kullanılmayan", value: missing },
          ].map((it, i) => (
            <div key={it.label} className="min-w-0 rounded-xl bg-overlay px-3 py-3 shadow-raised sm:px-4">
              <dt className="truncate text-small text-muted">{it.label}</dt>
              <dd className={i === 2 && missing ? "mt-1 text-heading font-semibold text-danger tabular-nums" : "mt-1 text-heading font-semibold text-strong tabular-nums"}>{it.value}</dd>
            </div>
          ))}
        </dl>

        <section aria-labelledby="kapsam-liste" className="grid grid-cols-1 gap-3">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <h2 id="kapsam-liste" className="text-title font-semibold text-strong">
              {query ? `${rows.length} Sonuç` : "Bütün Bileşenler"}
            </h2>
            <SearchField
              label="Bileşen Ara"
              placeholder="Bileşen ya da sayfa ara"
              shortcut="/"
              debounce={150}
              value={draft}
              onValueChange={setDraft}
              onSearch={setQuery}
              resultCount={rows.length}
              className="w-full sm:w-80"
            />
          </div>
          <DataTable
            caption="Bileşenler ve kullanıldıkları sayfalar"
            columns={columns(query)}
            rows={rows}
            rowKey={(r) => r.name}
            on="page"
            minWidth="100%"
            density="compact"
            empty={
              <span className="grid justify-items-center gap-3">
                “{query}” ile eşleşen bileşen ya da sayfa yok.
                <Button variant="secondary" size="sm" onClick={clear}>
                  Aramayı Temizle
                </Button>
              </span>
            }
          />
        </section>
      </div>
    </main>
  );
}

const meta = {
  title: "Arşiv/Bileşen Kapsamı",
  id: "coverage",
  component: Coverage,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "Pusula vitrininin kapsam denetimi: `snippets/ui` altındaki her bileşen dosyası hangi sayfada kullanılıyor. Liste derleme anında `import.meta.glob` ile okunur; yeni bir snippet eklenip vitrinde kullanılmazsa satırı kırmızı görünür ve oran %100'ün altına düşer.",
      },
    },
  },
} satisfies Meta<typeof Coverage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Table: Story = {
  name: "Kapsam Tablosu",
  play: async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(`%${RATIO}`)).toBeInTheDocument();
    await expect(RATIO).toBe(100);
    await expect(canvas.queryByText("Hiçbir sayfada yok")).toBeNull();
    // Sayfa adları kullanıcıya görünen adlardır, dosya adı sızmaz.
    await expect(ROWS.every((r) => r.pages.every((p) => !p.startsWith("_")))).toBe(true);
    // Arama ada ve sayfaya bakar; temizleyince liste geri gelir.
    const search = canvas.getByRole("searchbox", { name: "Bileşen Ara" });
    await userEvent.type(search, "week-calendar");
    await waitFor(() => expect(canvas.getAllByRole("row")).toHaveLength(2));
    await userEvent.clear(search);
    await waitFor(() => expect(canvas.getAllByRole("row")).toHaveLength(ROWS.length + 1));
    await settle(globals);
  },
};
