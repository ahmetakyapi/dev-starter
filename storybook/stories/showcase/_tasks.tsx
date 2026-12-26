"use client";

import { useState } from "react";
import { CalendarDays, CheckCircle2, Keyboard, ListTodo, MoveRight } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/close-button";
import { KanbanBoard, type KanbanCard, type KanbanColumn } from "@/components/ui/kanban-board";
import { MorphIcon } from "@/components/ui/morph-icon";
import { QuickPoll } from "@/components/ui/quick-poll";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Sheet } from "@/components/ui/sheet";
import { TaskList } from "@/components/ui/task-list";
import { cn } from "@/lib/utils";
import { ME, TODAY, dayKey, num, shortDate } from "./_data";
import { LaunchPath } from "./_tasks-extra";
import { TaskViewsWell } from "./_extra-l";
import { PriceListWell } from "./_extra-n";
import { TaskComments } from "./_extra-y";
import { PageBar, SectionTitle, Well, WellTitle, useApp } from "./_ui";

const TODAY_KEY = dayKey(TODAY);
/** Yaklaşan son tarihlerde kapalıyken görünen iş sayısı. */
const UPCOMING_LIMIT = 5;
const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** Bitmemiş kartlar, son tarihe göre: panoyla aynı durumdan okunur. */
function upcoming(columns: readonly KanbanColumn[]) {
  return columns
    .filter((c) => !c.done)
    .flatMap((c) => c.cards.map((card) => ({ card, column: c.title })))
    .filter((x) => x.card.due)
    .sort((a, b) => a.card.due!.localeCompare(b.card.due!));
}

/** Durum dolgu değil metin mürekkebi: "Bugün" ve öncelik renkli hap olmaz, yalnız yazısı renklidir. */
const QUIET_STATUS = "[&_span.bg-warning-wash]:bg-transparent [&_span.bg-danger-wash]:bg-transparent [&_span.min-w-18]:bg-transparent";

export function GorevlerPage() {
  // Pano durumu uygulamada: kenar çubuğundaki "Görevler" rozeti ve başlık aynı sayıyı okur.
  const { notify, board: columns, setBoard: setColumns, tasks, setTasks, vote, setVote } = useApp();
  const [tip, setTip] = useState(true);
  const [layout, setLayout] = useState<"board" | "list">("board");
  const [allUpcoming, setAllUpcoming] = useState(false);
  // Açık kart: kimliği tutulur, ayrıntı her zaman panonun güncel durumundan okunur.
  const [openId, setOpenId] = useState<string | null>(null);
  // Pano kontrolsüz: dışarıdan (ayrıntı panelinden) taşıyınca yeniden kurulur.
  const [boardKey, setBoardKey] = useState(0);
  const openAt = openId ? columns.flatMap((c, ci) => c.cards.map((card) => ({ card, col: c, ci }))).find((x) => x.card.id === openId) : undefined;
  const nextCol = openAt ? columns[openAt.ci + 1] : undefined;

  const moveTo = (card: KanbanCard, targetId: string) => {
    const target = columns.find((c) => c.id === targetId)!;
    const next = columns.map((c) => ({
      ...c,
      cards: c.id === targetId ? [...c.cards.filter((k) => k.id !== card.id), card] : c.cards.filter((k) => k.id !== card.id),
    }));
    setColumns(next);
    setBoardKey((k) => k + 1);
    notify({ tone: target.done ? "success" : "info", title: target.done ? "İş Tamamlandı" : `${target.title} Kolonuna Taşındı`, body: card.title });
  };
  const open = columns.filter((c) => !c.done).reduce((n, c) => n + c.cards.length, 0);
  const due = upcoming(columns);
  const dueToday = due.filter((x) => x.card.due! <= TODAY_KEY).length;

  const onChange = (next: KanbanColumn[]) => {
    // Kolonu değişen kart: sonucu bildirim olarak söyle (sıra değişimi sessiz).
    for (const col of next) {
      for (const card of col.cards) {
        const before = columns.find((c) => c.cards.some((k) => k.id === card.id));
        if (before && before.id !== col.id) {
          notify({ tone: col.done ? "success" : "info", title: col.done ? "İş Tamamlandı" : `${col.title} Kolonuna Taşındı`, body: card.title });
        }
      }
    }
    setColumns(next);
  };

  return (
    <div className="flex min-h-full flex-col">
      <PageBar title="Görevler" description={`${num.format(open)} Açık İş${dueToday ? ` · ${num.format(dueToday)} İşin Son Tarihi Geldi` : ""}`} />
      <div className="grid grid-cols-1 gap-6 p-4 sm:p-6">
        {tip ? (
          <div className="flex items-start gap-3 rounded-xl bg-surface p-4 pointer-coarse:hidden">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-lg bg-overlay text-strong shadow-raised [&_svg]:size-4">
              <Keyboard strokeWidth={1.75} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold text-strong">Kartlar Klavyeyle de Taşınır</p>
              <p className="mt-0.5 text-small text-muted">Karta bas ya da Enter: ayrıntı açılır. Boşluk ile tut, oklarla taşı, yeniden Boşluk ile bırak; Escape vazgeçer.</p>
            </div>
            <CloseButton aria-label="İpucunu Kapat" size="sm" onClick={() => setTip(false)} />
          </div>
        ) : null}

        <section aria-labelledby="gorev-pano" className="grid grid-cols-1 gap-3">
          <SectionTitle id="gorev-pano" title="Ekip Panosu" note="Sürüyor kolonunda önerilen sınır 4 iş; aşınca kolon uyarır" />
          {/* Aynı işler iki biçimde: alt alta iki blok yerine tek yerde seçilir. */}
          <SegmentedControl<"board" | "list">
            aria-label="Pano Biçimi"
            className="w-fit"
            value={layout}
            onValueChange={setLayout}
            options={[
              { value: "board", label: "Pano" },
              { value: "list", label: "Liste" },
            ]}
          />
          {layout === "list" ? <TaskViewsWell /> : null}
          <div hidden={layout !== "board"} className={QUIET_STATUS}>
            <KanbanBoard key={boardKey} label="Ekip İşleri" defaultColumns={columns} onChange={onChange} onCardOpen={(c) => setOpenId(c.id)} today={TODAY_KEY} />
          </div>
        </section>

        <LaunchPath />

        <PriceListWell />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <TaskList title={`${ME.name.split(" ")[0]} · Yapılacaklar`} defaultTasks={tasks} onChange={setTasks} today={TODAY_KEY} className={cn("p-3", allUpcoming ? "self-start" : "h-full", QUIET_STATUS)} />

          <Well labelledBy="gorev-yakin">
            <WellTitle id="gorev-yakin" hint="Panodaki bitmemiş işler, son tarihe göre.">
              Yaklaşan Son Tarihler
            </WellTitle>
            <ol id="gorev-yakin-liste" className="grid flex-1 grid-cols-1 gap-1.5">
              {due
                .slice(0, allUpcoming ? due.length : UPCOMING_LIMIT)
                .map(({ card, column }) => {
                  const late = card.due! < TODAY_KEY;
                  return (
                    <li key={card.id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(card.id)}
                        className="flex h-full w-full items-center gap-3 rounded-lg bg-surface px-3 py-2.5 text-start ring-1 ring-inset ring-line-soft transition-colors duration-150 hover:bg-surface-raised"
                      >
                      {card.assignee ? <Avatar name={card.assignee.name} size="sm" /> : null}
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-medium text-pretty text-strong">{card.title}</span>
                        <span className="block truncate text-small text-muted">
                          {card.assignee?.name} · {column}
                        </span>
                      </span>
                      <span className={cn("shrink-0 text-small font-medium tabular-nums", late ? "text-danger" : card.due === TODAY_KEY ? "text-warning" : "text-muted")}>
                        {late ? `Gecikti · ${shortDate.format(parse(card.due!))}` : card.due === TODAY_KEY ? "Bugün" : shortDate.format(parse(card.due!))}
                      </span>
                      </button>
                    </li>
                  );
                })}
            </ol>
            {due.length > UPCOMING_LIMIT ? (
              <button
                type="button"
                aria-expanded={allUpcoming}
                aria-controls="gorev-yakin-liste"
                onClick={() => setAllUpcoming((v) => !v)}
                className="mt-2 inline-flex min-h-11 items-center gap-2 self-start rounded-md px-2 text-small font-medium text-primary-ink hover:bg-surface-raised"
              >
                <MorphIcon icon={allUpcoming ? "chevron-up" : "chevron-down"} size={18} />
                {allUpcoming ? "Daha Az Göster" : `Tümünü Göster (${num.format(due.length)})`}
              </button>
            ) : null}
          </Well>

          {/* Ekip kararı: panodaki "Kış Sezonu Fiyat Listesi Taslağı" (son tarih 6 Kas) için; seçenekler Ayarlar'daki %12 indirim sınırıyla tutarlı. */}
          <Well labelledBy="gorev-karar" className="lg:col-span-2">
            <WellTitle id="gorev-karar" hint="Panodaki işe bağlı küçük kararlar.">
              Ekip Kararı
            </WellTitle>
            {/* Anket + bağlam: kuyu tam genişlik, sağ yarı boş kalmasın; bağlam panodaki CANLI karttan (kolon taşınınca değişir). */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
              <QuickPoll
                question="Kış Sezonu Fiyat Listesinde Bayi İndirimi Kaç Olsun?"
                meta={"Mert Aksoy soruyor · Kış sezonu fiyat listesi taslağı · 6\u00a0Kas'a\u00a0kadar"}
                options={[
                  { id: "8", label: "%8 · Marjı Korumak için" },
                  { id: "10", label: "%10 · Hacim Artışı için" },
                  { id: "12", label: "%12 · Satış Kuralının Sınırı" },
                ]}
                counts={POLL_COUNTS}
                value={vote}
                onValueChange={setVote}
              />
              <DecisionContext columns={columns} vote={vote} counts={POLL_COUNTS} />
            </div>
          </Well>
        </div>
      </div>

      <Sheet
        open={!!openAt}
        onOpenChange={(o) => !o && setOpenId(null)}
        side="right"
        icon={<ListTodo />}
        title={openAt?.card.title ?? ""}
        description={openAt ? `${openAt.col.title} kolonunda · Ekip Panosu` : undefined}
        footerStart={
          openAt && nextCol && !nextCol.done ? (
            <Button variant="ghost" className="text-primary-ink" onClick={() => moveTo(openAt.card, nextCol.id)}>
              <MoveRight aria-hidden />
              {nextCol.title} Kolonuna Taşı
            </Button>
          ) : undefined
        }
        footer={
          // Kapatma sağ üstteki çarpıda: alt çubukta yalnız işe dair iki eylem.
          openAt && !openAt.col.done ? (
            <Button
              onClick={() => {
                const done = columns.find((c) => c.done);
                if (done) moveTo(openAt.card, done.id);
                setOpenId(null);
              }}
            >
              <CheckCircle2 aria-hidden />
              İşi Tamamla
            </Button>
          ) : undefined
        }
      >
        {openAt ? (
          <div className="grid gap-6">
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-6 gap-y-4 text-base">
            <dt className="text-muted">Sorumlu</dt>
            <dd className="flex min-w-0 items-center gap-2 text-strong">
              {openAt.card.assignee ? (
                <>
                  <Avatar name={openAt.card.assignee.name} size="sm" />
                  <span className="truncate">{openAt.card.assignee.name}</span>
                </>
              ) : (
                "Atanmadı"
              )}
            </dd>
            <dt className="text-muted">Son Tarih</dt>
            <dd className="flex items-center gap-2 text-strong">
              <CalendarDays aria-hidden className="size-4 text-muted" />
              {openAt.card.due ? shortDate.format(parse(openAt.card.due)) : "Yok"}
              {openAt.card.due && !openAt.col.done && openAt.card.due < TODAY_KEY ? <span className="font-medium text-danger">Gecikti</span> : null}
              {openAt.card.due === TODAY_KEY && !openAt.col.done ? <span className="font-medium text-warning">Bugün</span> : null}
            </dd>
            <dt className="text-muted">Etiketler</dt>
            <dd className="flex flex-wrap gap-1.5">
              {openAt.card.tags?.length ? openAt.card.tags.map((t) => <Badge key={t.label}>{t.label}</Badge>) : <span className="text-muted">Yok</span>}
            </dd>
          </dl>
          <TaskComments key={openAt.card.id} cardId={openAt.card.id} title="Tartışma" />
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}

const POLL_COUNTS = { "8": 1, "10": 3, "12": 1 } as const;
const POLL_LABEL: Record<string, string> = { "8": "%8", "10": "%10", "12": "%12" };

/** Kararın bağlamı: bağlı pano kartı (kolon, sahip, son tarih), oy durumu ve kural. Sayılar veriden. */
function DecisionContext({ columns, vote, counts }: { columns: readonly KanbanColumn[]; vote: string | null; counts: Record<string, number> }) {
  const hit = columns.flatMap((c) => c.cards.map((card) => ({ card, column: c.title }))).find((x) => x.card.id === "g4");
  const tally = Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v + (vote === k ? 1 : 0)]));
  const total = Object.values(tally).reduce((a, b) => a + b, 0);
  const lead = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
  return (
    <aside aria-label="Kararın Bağlamı" className="grid content-start gap-3 rounded-xl bg-overlay p-4 ring-1 ring-line-soft">
      <p className="text-small text-muted">Bağlı İş</p>
      {hit ? (
        <div className="flex items-center gap-3">
          {hit.card.assignee ? <Avatar name={hit.card.assignee.name} size="sm" /> : null}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base font-medium text-strong">{hit.card.title}</span>
            <span className="block truncate text-small text-muted">
              {hit.card.assignee?.name} · {hit.column}
              {hit.card.due ? ` · ${shortDate.format(parse(hit.card.due))}` : ""}
            </span>
          </span>
        </div>
      ) : (
        <p className="text-small text-muted">Kart panodan kaldırılmış.</p>
      )}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 border-t border-line-soft pt-3 lg:gap-y-3 lg:pt-4 text-small">
        <dt className="text-muted">Oy</dt>
        <dd className="text-strong tabular-nums">
          {num.format(total)} kişi{vote ? " · senin oyun dahil" : ""}
        </dd>
        {vote ? <dt className="text-muted">Önde</dt> : null}
        <dd hidden={!vote} className="text-strong tabular-nums">
          {lead ? `${POLL_LABEL[lead[0]] ?? lead[0]} · ${num.format(lead[1])} oy` : "Henüz oy yok"}
        </dd>
        <dt className="text-muted">Kural</dt>
        <dd className="text-strong">Satış indirimi en çok %12</dd>
      </dl>
    </aside>
  );
}
