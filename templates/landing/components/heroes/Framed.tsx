import { ArrowRight, BookOpen, CalendarDays, Landmark, MessageCircle, NotebookPen, Truck } from "lucide-react";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/data-table";
import { FrameRails, RuledCell, RuledRow } from "@/components/ui/frame-rails";
import { hero, heroScenes, type HeroProps, type HeroScene } from "@/lib/content";

/** Araç hücrelerinin ikonu (içerikte ikon tutulmaz: düz veri kalır). */
const TOOL_ICONS: Record<string, ReactNode> = {
  Defter: <BookOpen aria-hidden />,
  "Kargo Takibi": <Truck aria-hidden />,
  "Not Kutusu": <NotebookPen aria-hidden />,
  Sohbet: <MessageCircle aria-hidden />,
  Muhasebe: <BookOpen aria-hidden />,
  Banka: <Landmark aria-hidden />,
  Takvim: <CalendarDays aria-hidden />,
};

/** Tools without their own icon take these in order. */
const FALLBACK_ICONS: readonly ReactNode[] = Object.values(TOOL_ICONS);

/**
 * framed: sayfa cetvel çizgileriyle çerçeveli (`FrameRails`), ilk ekran bir
 * ürün KATALOĞU: üstte künye, başlık ve eylemler; altında yeteneklerin tek
 * çizgili tablosu (ne, ne yapar, hangi planda), en altta araç satırı
 * (`RuledRow`). Ürün birden çok parçaysa ve okur karşılaştırarak karar
 * veriyorsa; ekran görüntüsü gerekmez.
 *
 * NEDEN BÖYLE: çizgiler bir ızgara vaat eder; altındaki bölümler aynı
 * genişliği (`max-w-7xl`) kullanırsa raylar sayfa boyunca kesintisiz iner.
 * Başlık (LCP) düz metin, ilk karede görünür.
 */
export function FramedHero({ copy, scene }: HeroProps<HeroScene<"framed">>) {
  const c = { ...hero, ...copy };
  const { badge, caption, columns, rows, toolsLabel, tools, more } = scene ?? heroScenes.framed;
  return (
    <section id="ust" aria-label="Giriş" className="relative isolate">
      <FrameRails top bottom marks width="max-w-7xl" className="mt-4 sm:mt-6">
        <div className="flex flex-col gap-7 px-5 py-9 sm:px-10 sm:py-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="inline-block rounded-md px-3 py-1 text-small text-primary-ink ring-1 ring-primary/30 ring-inset">{badge}</p>
            <h1 className="mt-5 max-w-2xl text-display font-medium text-balance text-strong max-[22.5rem]:text-heading">
              {c.title.map((line) => (
                <span key={line.text} className="block">
                  {line.text}
                </span>
              ))}
            </h1>
            <p className="mt-4 max-w-xl text-lead text-muted text-pretty">{c.description}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href={c.primary.href} className={buttonClass({ variant: "primary", size: "lg" })}>
              {c.primary.label}
              <ArrowRight aria-hidden />
            </a>
            {c.secondary ? (
              <a href={c.secondary.href} className={buttonClass({ variant: "ghost", size: "lg", className: "ring-1 ring-line ring-inset" })}>
                {c.secondary.label}
              </a>
            ) : null}
          </div>
        </div>
        <div className="border-t border-line px-2 sm:px-7">
          <DataTable
            caption={caption}
            rows={rows}
            rowKey={(row) => row.name}
            on="page"
            stickyFirst={false}
            minWidth="0"
            // Telefonda üç sütun sıkışır: "Ne Yapar" sütunu gizlenir, cümlesi adın altına iner.
            className="max-sm:[&_tr>*:nth-child(2)]:hidden"
            columns={[
              {
                key: "name",
                header: columns.name,
                render: (row) => (
                  <>
                    {row.name}
                    <span className="mt-0.5 block text-small font-normal text-muted sm:hidden">{row.does}</span>
                  </>
                ),
              },
              { key: "does", header: columns.does },
              { key: "plan", header: columns.plan },
            ]}
          />
        </div>
      </FrameRails>
      <FrameRails bottom marks width="max-w-7xl">
        <p className="px-5 py-3 text-small text-muted sm:px-10">{toolsLabel}</p>
        <RuledRow edges="top">
          {tools.map((tool, index) => (
            <RuledCell key={tool} icon={TOOL_ICONS[tool] ?? FALLBACK_ICONS[index % FALLBACK_ICONS.length]}>
              {tool}
            </RuledCell>
          ))}
          <RuledCell href={more.href}>
            <span className="block text-center whitespace-normal">{more.label}</span>
          </RuledCell>
        </RuledRow>
      </FrameRails>
    </section>
  );
}
