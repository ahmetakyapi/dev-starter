import { RollingNumber } from "@/components/motion/RollingNumber";
import { Sparkline } from "@/components/ui/sparkline";
import { hero, SAMPLE_NOTE, type BentoScene, type HeroCell, type HeroProps } from "@/lib/content";
import { cn } from "@/lib/utils";
import { OfficeNight } from "./OfficeNight";
import { HeroActions, HeroEyebrow, HeroShell, HeroTitle } from "./shared";

/*
 * Hücre yerleşimi hücre SAYISINA göre: boş hücre bırakan ızgara yanlış
 * planlanmış ızgaradır. İlk hücre her zaman büyük (2×2). Telefonda iki
 * sütun, büyük hücre tam genişlik. Sınıflar tam yazılı: Tailwind metni tarar.
 */
const LAYOUTS: Record<number, readonly string[]> = {
  3: ["col-span-2 lg:row-span-2", "lg:col-span-2", "lg:col-span-2"],
  4: ["col-span-2 lg:row-span-2", "col-span-2", "", ""],
  5: ["col-span-2 lg:row-span-2", "", "", "", ""],
};

/* Yüzey çeşitliliği: tümü aynı düz kart olmasın. Degrade yok, ton ve doku var. */
const TONES = ["bg-primary-wash border border-line", "surface dot-grid", "surface", "border border-line bg-surface-raised", "surface"] as const;

/* Her hücre ürünün küçük bir parçasını taşır: boş üst yarı yok. */
function Cell({ cell, className, index }: { cell: HeroCell; className: string; index: number }) {
  const big = index === 0;
  if (cell.kind === "stat") {
    return (
      <div className={cn("flex min-w-0 flex-col justify-between gap-3 rounded-lg p-4 sm:p-5", className)}>
        <p className="text-small text-muted">{cell.label}</p>
        <Sparkline values={cell.trend} title={`${cell.label} Seyri`} width={220} height={40} className="w-full" />
        <p className={cn("font-bold tracking-tight text-strong tabular-nums", big ? "text-hero" : "text-heading sm:text-display")}>
          <RollingNumber value={cell.value} delayMs={index * 120} />
        </p>
      </div>
    );
  }
  const Icon = cell.icon;
  return (
    <div className={cn("flex min-w-0 flex-col justify-between gap-4 rounded-lg p-4 sm:p-5", big && "sm:p-6", className)}>
      <div className="flex gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-md bg-surface-raised text-primary-ink [&_svg]:size-5">
          <Icon aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className={cn("font-semibold", big ? "text-title" : "text-read")}>{cell.title}</h2>
          <p className="mt-1 text-base text-soft">{cell.body}</p>
        </div>
      </div>
      <ul className={cn("divide-y divide-line-soft rounded-md bg-overlay px-3 shadow-raised", big && "flex grow flex-col")}>
        {cell.rows.map((row) => (
          <li key={row.label} className={cn("flex flex-wrap items-center justify-between gap-x-3 text-small", big ? "min-h-11 grow py-2" : "min-h-8 py-1")}>
            <span className="text-body">{row.label}</span>
            <span className="text-muted tabular-nums">{row.meta}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Başlık ve eylem üstte, altında 3-5 hücreli asimetrik ızgara: her hücre bir özellik ya da rakam.
 * With `scene` the big cell is a metered building the visitor scrubs through the day (OfficeNight).
 */
export function BentoHero({ copy, scene }: HeroProps<BentoScene>) {
  const c = { ...hero, ...copy };
  if (scene)
    return (
      <HeroShell scene={false} className="flex min-h-[calc(100svh-5rem)] flex-col [&>.hero-backdrop]:h-[calc(100%+4rem)]">
        <OfficeNight scene={scene}>
          <div className="max-sm:hidden">
            <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
          </div>
          <HeroTitle lines={c.title} className="text-[2.125rem] leading-tight sm:text-hero lg:text-[clamp(2.75rem,3.9vw,3.75rem)]" />
          <p className="mt-4 max-w-md text-read text-pretty text-soft sm:mt-5 sm:text-lead">{c.description}</p>
          <HeroActions primary={c.primary} secondary={c.secondary} className="mt-5 sm:mt-7" />
        </OfficeNight>
      </HeroShell>
    );
  const cells = c.bento.slice(0, 5);
  const layout = LAYOUTS[cells.length] ?? LAYOUTS[5];
  return (
    <HeroShell scene={false}>
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-16 sm:px-6 sm:pt-16">
        <div className="max-w-3xl">
          <HeroEyebrow>{c.eyebrow}</HeroEyebrow>
          <HeroTitle lines={c.title} className="text-display sm:text-hero" />
          <p className="mt-6 max-w-xl text-lead text-soft">{c.description}</p>
          <HeroActions primary={c.primary} secondary={c.secondary} className="mt-8" />
        </div>
        <p className="mt-12 mb-3 text-micro text-muted">{SAMPLE_NOTE}</p>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:grid-rows-[repeat(2,minmax(10rem,auto))]">
          {cells.map((cell, index) => (
            <Cell
              key={cell.kind === "stat" ? cell.label : cell.title}
              cell={cell}
              index={index}
              className={cn(layout[index], TONES[index])}
            />
          ))}
        </div>
      </div>
    </HeroShell>
  );
}
