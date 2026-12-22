"use client";

import { PathGraph, type PathColumn } from "@/components/ui/path-graph";
import { cn } from "@/lib/utils";
import { EVENTS, member, shortDate } from "./_data";
import { SectionTitle, useApp } from "./_ui";

/**
 * Açılış teslimatına giden yol (Plotline turu): Atlas'ın otel açılışı teslimatına
 * (takvimdeki 24 Kasım etkinliği) yalnız Atlas'ın kendi işleri bağlanır: teklif
 * görüşmesi (takvim) ve adres onayı, teklif tablosu, fiyat listesi (ekip panosu).
 * Pano kartları canlı durumdan okunur: Bitti'ye taşınan iş yoldan çıkar,
 * Müşteride kolonundaki iş "Engel Var" görünür. Son tarihler yol boyunca hep
 * ileri gider; kritik yol kalın kırmızıdır.
 */

const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

const longDay = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long" });

type Plan = { id: string; after: readonly string[]; critical?: boolean };

/**
 * Yalnız Atlas'ın işleri. Pano kartının kimliği `_data.ts` BOARD ile, görüşmeninki
 * EVENTS ile aynı; başka müşterinin işi bu teslimatı geciktirmez, burada durmaz.
 */
const PLAN: readonly { column: string; label: string; nodes: readonly Plan[] }[] = [
  { column: "bilgi", label: "Bilgi Toplama", nodes: [{ id: "e2", after: [], critical: true }, { id: "g8", after: [] }] },
  { column: "teklif", label: "Teklif", nodes: [{ id: "g1", after: ["e2", "g8"], critical: true }] },
  { column: "fiyat", label: "Fiyat Onayı", nodes: [{ id: "g4", after: ["g1"], critical: true }] },
];

export function LaunchPath() {
  const { board } = useApp();
  // Yola giren kayıtlar: panodaki açık kartlar ve takvimdeki etkinlikler, tek biçimde.
  const open = new Map([
    ...board
      .filter((c) => !c.done)
      .flatMap((c) =>
        c.cards.map((card) => [card.id, { title: card.title, who: card.assignee?.name, due: card.due ? parse(card.due) : undefined, blocked: c.id === "musteride" }] as const),
      ),
    ...EVENTS.map((e) => [e.id, { title: e.title, who: member(e.owner).name, due: e.date, blocked: false }] as const),
  ]);
  const goalEvent = EVENTS.find((e) => e.id === "e11")!;

  const columns: PathColumn[] = PLAN.map((p) => ({
    id: p.column,
    label: p.label,
    nodes: p.nodes
      .filter((n) => open.has(n.id))
      .map((n) => {
        const item = open.get(n.id)!;
        const meta = [item.who?.split(" ")[0], item.due && shortDate.format(item.due)].filter(Boolean).join(" · ");
        return {
          id: n.id,
          // İki satıra kırılır (düğüm tek satırda kesiyordu); sağ boşluk "Kritik" rozetine.
          title: <span className={cn("line-clamp-2 leading-tight whitespace-normal", (n.critical || item.blocked) && "pr-10")}>{item.title}</span>,
          meta,
          sr: `${item.title}, ${meta}`,
          critical: n.critical,
          blocked: item.blocked,
          after: n.after.filter((id) => open.has(id)),
        };
      }),
  })).filter((c) => c.nodes.length > 0);

  // Ardından iş gelmeyen her düğüm hedefe bağlanır.
  const nodes = columns.flatMap((c) => c.nodes);
  const ends = nodes.filter((n) => !nodes.some((x) => x.after.includes(n.id))).map((n) => n.id);
  return (
    <section aria-labelledby="gorev-yol" className="grid grid-cols-1 gap-3">
      <SectionTitle id="gorev-yol" title="Açılış Teslimatına Giden Yol" note={`Atlas'ın ${longDay.format(goalEvent.date)} teslimatını hangi iş geciktirir`} />
      <div className="rounded-xl bg-surface p-2 sm:p-3">
        <PathGraph
          label="Açılış Teslimatına Giden Yol"
          className="mx-auto max-w-[58rem]"
          columns={columns}
          goal={{ title: "Açılış Teslimatı", meta: shortDate.format(goalEvent.date), after: ends }}
        />
        <p aria-hidden className="mt-2 px-2 text-right text-micro text-muted xl:hidden">
          Yolun devamı için yana kaydır →
        </p>
      </div>
    </section>
  );
}
