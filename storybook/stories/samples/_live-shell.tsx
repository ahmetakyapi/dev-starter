"use client";

import { ArrowLeft, ArrowRight, Check, ChevronRight } from "lucide-react";
import { useMemo, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { AppShell } from "@/components/ui/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/chip";
import { CommandPalette, openCommandPalette, type Command } from "@/components/ui/command-palette";
import { EmptyState } from "@/components/ui/empty-state";
import { Sheet } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";

/**
 * The app shell of the sample products, with nothing dead in it: every place in the
 * sidebar opens a page, and the search finds those places, their records and the
 * actions of the page. `children` is the finished page (`home`); the other places
 * are drawn from a few lines of data (`views`).
 *
 * A view answers one question with one list: rows filter by status, a row opens its
 * details, and a row that waits for something can be settled there. The badge next to
 * a place in the sidebar is the number of rows that still wait (`open: true`).
 */

type Tone = NonNullable<ComponentProps<typeof Badge>["tone"]>;

export type SideRow = {
  id: string;
  title: string;
  /** One line under the title: who, where. */
  detail?: string;
  /** Right side: an amount or a date. */
  value?: string;
  status?: string;
  tone?: Tone;
  /** Still waits for someone: counted in the sidebar and settled with `action`. */
  open?: boolean;
  /** Extra lines of the detail panel. */
  facts?: readonly (readonly [string, string])[];
};

export type SideView =
  | {
      kind?: "list";
      title: string;
      note: string;
      rows: readonly SideRow[];
      /** What settles a waiting row: label of the button, the status it leaves behind. */
      action?: { label: string; done: string };
      empty?: { title: string; hint: string };
    }
  | { kind: "settings"; title: string; note: string; groups: readonly { title: string; items: readonly { label: string; hint?: string; on?: boolean }[] }[] };

type ShellProps = ComponentProps<typeof AppShell>;
export type LiveShellProps = Omit<ShellProps, "current" | "onSearch"> & {
  /** Place of the finished page in `groups`. */
  current: string;
  views?: Readonly<Record<string, SideView>>;
  /** Actions and records of the finished page for the search. */
  commands?: readonly Command[];
  /** Look of the search: its name, filters, numbering. */
  palette?: Partial<Omit<ComponentProps<typeof CommandPalette>, "commands">>;
  /** A waiting row was settled: lets the finished page count along. */
  onSettle?: (id: string) => void;
};

const plain = (node: ReactNode) => (typeof node === "string" ? node : "");

export function LiveShell({ groups, current, views = {}, commands = [], palette, onSettle, children, ...shell }: LiveShellProps) {
  const [at, setAt] = useState(current);
  // A page that owns its own place (two finished pages) moves the shell by changing `current`.
  const [given, setGiven] = useState(current);
  if (given !== current) {
    setGiven(current);
    setAt(current);
  }
  const [settled, setSettled] = useState<ReadonlySet<string>>(new Set());
  const [opened, setOpened] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const places = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const view = at === current ? undefined : views[at];

  const go = (href: string, row: string | null = null) => {
    setAt(views[href] ? href : current);
    setOpened(row);
    box.current?.scrollIntoView({ block: "start" });
  };

  // The sidebar is made of plain links; the ones that name a place of this shell stay in it.
  const follow = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const href = (event.target as Element).closest("aside a[href], [role='dialog'] nav a[href], dialog nav a[href], header a[href], a[data-go]")?.getAttribute("href");
    if (!href || !(href === shell.brand.href || places.some((place) => place.href === href))) return;
    event.preventDefault();
    go(href);
  };

  const counted = groups.map((group) => ({
    ...group,
    items: group.items.map((item) => {
      const rows = views[item.href] && views[item.href].kind !== "settings" ? (views[item.href] as { rows: readonly SideRow[] }).rows : null;
      if (!rows) return item;
      const waiting = rows.filter((row) => row.open && !settled.has(row.id)).length;
      return { ...item, badge: waiting || undefined };
    }),
  }));

  const found: Command[] = [
    ...commands,
    ...places.map((place) => ({ id: place.href, label: place.label, group: "Sayfalar", icon: place.icon, onSelect: () => go(place.href) })),
    ...Object.entries(views).flatMap(([href, v]) =>
      v.kind === "settings" ? [] : v.rows.map((row) => ({ id: `${href}/${row.id}`, label: row.title, hint: row.detail, group: v.title, onSelect: () => go(href, row.id) })),
    ),
  ];

  return (
    <div ref={box} onClickCapture={follow}>
      <AppShell {...shell} groups={counted} current={at} onSearch={openCommandPalette}>
        {view ? (
          <SidePage
            key={at}
            view={view}
            settled={settled}
            opened={opened}
            onOpen={setOpened}
            onSettle={(id) => {
              setSettled((s) => new Set(s).add(id));
              onSettle?.(id);
            }}
            back={{ label: plain(places.find((p) => p.href === current)?.label) || "Geri", go: () => go(current) }}
          />
        ) : (
          children
        )}
      </AppShell>
      <CommandPalette commands={found} label="Ara ya da Git" placeholder="Sayfa, kayıt ya da işlem ara" maxResults={24} emptyText="Eşleşen kayıt yok. Daha kısa bir sözcük dene." {...palette} />
    </div>
  );
}

function SidePage({
  view,
  settled,
  opened,
  onOpen,
  onSettle,
  back,
}: {
  view: SideView;
  settled: ReadonlySet<string>;
  opened: string | null;
  onOpen: (id: string | null) => void;
  onSettle: (id: string) => void;
  back: { label: string; go: () => void };
}) {
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6 px-4 py-6 sm:px-8 sm:py-8">
      <header className="grid justify-items-start gap-2">
        <Button variant="ghost" size="sm" className="-ml-2.5" onClick={back.go}>
          <ArrowLeft aria-hidden /> {back.label}
        </Button>
        <h1 className="text-heading font-semibold tracking-tight text-strong">{view.title}</h1>
        <p className="max-w-[60ch] text-base text-muted">{view.note}</p>
      </header>
      {view.kind === "settings" ? (
        view.groups.map((group) => (
          <section key={group.title} className="grid gap-2">
            <h2 className="text-read font-semibold text-strong">{group.title}</h2>
            <div className="divide-y divide-line-soft rounded-xl bg-surface px-4">
              {group.items.map((item) => (
                <Switch key={item.label} label={item.label} hint={item.hint} defaultChecked={item.on} />
              ))}
            </div>
          </section>
        ))
      ) : (
        <SideList view={view} settled={settled} opened={opened} onOpen={onOpen} onSettle={onSettle} />
      )}
    </div>
  );
}

function SideList({ view, settled, opened, onOpen, onSettle }: { view: Extract<SideView, { rows: readonly SideRow[] }>; settled: ReadonlySet<string>; opened: string | null; onOpen: (id: string | null) => void; onSettle: (id: string) => void }) {
  const [filter, setFilter] = useState("");
  const rows = view.rows.map((row) => (settled.has(row.id) ? { ...row, open: false, status: view.action?.done ?? row.status, tone: "success" as Tone } : row));
  const statuses = [...new Set(rows.map((row) => row.status).filter((s): s is string => !!s))];
  const shown = filter && statuses.includes(filter) ? rows.filter((row) => row.status === filter) : rows;
  const current = rows.find((row) => row.id === opened);
  // Keeps its text while the panel slides away.
  const [last, setLast] = useState(opened);
  if (opened && opened !== last) setLast(opened);
  const row = current ?? rows.find((r) => r.id === last);
  const next = rows.find((r) => r.open && r.id !== opened);

  if (!rows.length) return <EmptyState title={view.empty?.title ?? "Burada Henüz Kayıt Yok"} hint={view.empty?.hint ?? "İlk kayıt açılınca burada görünür."} />;
  return (
    <>
      {statuses.length > 1 ? (
        <div role="group" aria-label="Durum" className="flex flex-wrap gap-2">
          <FilterChip selected={!filter} onClick={() => setFilter("")} count={rows.length}>
            Tümü
          </FilterChip>
          {statuses.map((status) => (
            <FilterChip key={status} selected={filter === status} onClick={() => setFilter(filter === status ? "" : status)} count={rows.filter((r) => r.status === status).length}>
              {status}
            </FilterChip>
          ))}
        </div>
      ) : null}
      <ul className="divide-y divide-line-soft rounded-xl bg-overlay shadow-raised ring-1 ring-line">
        {shown.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onOpen(item.id)}
              className="group flex min-h-16 w-full items-center gap-3 px-4 py-3 text-start transition-colors first:rounded-t-xl hover:bg-surface focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-focus"
            >
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="truncate text-base font-medium text-strong">{item.title}</span>
                {item.detail ? <span className="truncate text-small text-muted">{item.detail}</span> : null}
              </span>
              <span className="grid shrink-0 justify-items-end gap-1 sm:flex sm:items-center sm:gap-3">
                {item.value ? <span className="text-small text-body tabular-nums">{item.value}</span> : null}
                {item.status ? <Badge tone={item.tone ?? "neutral"}>{item.status}</Badge> : null}
              </span>
              <ChevronRight aria-hidden className="size-4 shrink-0 text-muted transition-[translate] group-hover:translate-x-0.5" />
            </button>
          </li>
        ))}
      </ul>
      <Sheet
        open={!!current}
        onOpenChange={(open) => !open && onOpen(null)}
        side="right"
        title={row?.title ?? ""}
        description={row?.detail}
        status={row?.status ? <Badge tone={row.tone ?? "neutral"}>{row.status}</Badge> : undefined}
        footer={
          current?.open && view.action ? (
            <Button onClick={() => onSettle(current.id)}>
              <Check aria-hidden /> {view.action.label}
            </Button>
          ) : next ? (
            <Button variant="secondary" onClick={() => onOpen(next.id)}>
              Sıradakini Aç <ArrowRight aria-hidden />
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => onOpen(null)}>
              Kapat
            </Button>
          )
        }
      >
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-3 text-base">
          {[...(row?.value ? [["Değer", row.value] as const] : []), ...(row?.facts ?? [])].map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className="text-end text-strong">{value}</dd>
            </div>
          ))}
        </dl>
      </Sheet>
    </>
  );
}
