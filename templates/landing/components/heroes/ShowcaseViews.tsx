import { Tabs } from "@/components/ui/tabs";
import { Timeline } from "@/components/ui/timeline";
import { TrackBarChart } from "@/components/ui/track-bar-chart";
import { hero, SAMPLE_NOTE } from "@/lib/content";
import type { CSSProperties, ReactNode } from "react";

/*
 * showcase düzeninin üç ürün görünümü: huni, tek talebin akışı, haftanın
 * sütunları. Hepsi `hero.board`dan (ÖRNEK veri) okunur. Üç panel aynı boyda:
 * sekme değişince sayfa zıplamaz, yalnız tezgâhın içi değişir.
 */
function View({ title, figure, note, children }: { title: string; figure: string; note: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[20rem] flex-col rounded-2xl bg-surface p-2 text-left sm:min-h-[20rem] sm:p-3">
      <div className="flex flex-1 flex-col rounded-xl bg-overlay p-4 shadow-raised sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-small text-muted">{title}</p>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
              <span className="text-heading font-semibold tracking-tight text-strong tabular-nums">{figure}</span>
              <span className="text-small text-muted">{note}</span>
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 text-micro font-medium text-muted">{SAMPLE_NOTE}</span>
        </div>
        <div className="mt-5 flex flex-1 flex-col justify-center">{children}</div>
      </div>
    </div>
  );
}

export function ShowcaseViews() {
  const { funnel, closed, thread } = hero.board;
  const base = funnel.stages[0]?.value ?? 1;
  const last = funnel.stages[funnel.stages.length - 1]?.value ?? 0;

  const items = [
    {
      value: "funnel",
      label: hero.views.funnel,
      panel: (
        <View title={funnel.title} figure={`%${Math.round((last / base) * 100)}`} note={funnel.rateLabel}>
          <ul className="space-y-3">
            {funnel.stages.map((stage, index) => (
              <li key={stage.label} className="grid grid-cols-[5.5rem_minmax(0,1fr)_3.5rem] items-center gap-3">
                <span className="truncate text-base text-body">{stage.label}</span>
                <span className="h-7 overflow-hidden rounded-md bg-chart-track">
                  <span className="bar-fill block h-full rounded-md bg-primary" style={{ width: `${(stage.value / base) * 100}%`, "--i": index } as CSSProperties} />
                </span>
                <span className="text-right text-base font-semibold text-strong tabular-nums">{stage.value.toLocaleString("tr-TR")}</span>
              </li>
            ))}
          </ul>
        </View>
      ),
    },
    {
      value: "thread",
      label: hero.views.thread,
      panel: (
        <View title={thread.title} figure={thread.steps[thread.steps.length - 1]?.time ?? ""} note={thread.steps[thread.steps.length - 1]?.label ?? ""}>
          <Timeline
            events={thread.steps.map((step, index) => ({
              id: step.label,
              at: step.time.replace(".", ":"),
              when: step.time,
              title: step.label,
              tone: index === thread.steps.length - 1 ? "success" : "primary",
            }))}
          />
        </View>
      ),
    },
    {
      value: "week",
      label: hero.views.week,
      panel: (
        <View title={closed.title} figure={closed.value} note={`${closed.delta} ${hero.trend.note}`}>
          <TrackBarChart title={hero.trend.title} series={2} height="h-36" data={closed.weekly.map((value, index) => ({ label: closed.days[index] ?? "", value }))} />
        </View>
      ),
    },
  ];

  return <Tabs aria-label={hero.views.label} items={items} className="[&>[role=tablist]]:mx-auto" />;
}
