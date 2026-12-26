"use client";

import { ClipboardList, Mail, MessageCircle, Shuffle, ListChecks } from "lucide-react";
import { LazyMotion, domMax, m, useReducedMotion } from "motion/react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { Intake, IntakeItem } from "@/lib/content";
import { EASE_MOVE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/*
 * The signature of the showcase hero: requests lie loose around the headline (a letter, a form
 * slip, a chat bubble) and fly into one ordered list; a button scatters and gathers them again.
 * On wide screens the loose slips use the side margins, below that they pile up inside the list.
 * The same elements move (motion `layout`), so the list is made of exactly what was lying around.
 */

const ICONS = { mail: Mail, form: ClipboardList, chat: MessageCircle };

/** Loose places: `x`/`y` in the margins of the hero; inside the list `mx`/`my` on a phone (one pile), `sx`/`sy` on a tablet (two rows). */
const LOOSE = [
  { x: "3%", y: "1rem", mx: "2%", my: "0.25rem", sx: "2%", sy: "1rem", r: -7 },
  { x: "81%", y: "3.5rem", mx: "40%", my: "3.5rem", sx: "34%", sy: "2.75rem", r: 6 },
  { x: "7%", y: "13rem", mx: "8%", my: "8rem", sx: "65%", sy: "1.25rem", r: 5 },
  { x: "77%", y: "16.5rem", mx: "36%", my: "11.5rem", sx: "5%", sy: "8.25rem", r: -5 },
  { x: "2%", y: "25.5rem", mx: "0%", my: "16rem", sx: "35%", sy: "10.75rem", r: -4 },
  { x: "83%", y: "28.5rem", mx: "30%", my: "19rem", sx: "64%", sy: "8.5rem", r: 7 },
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

function Slip({ item, index, last, loose, flying }: { item: IntakeItem; index: number; last: boolean; loose: boolean; flying: boolean }) {
  const Icon = ICONS[item.source];
  const place = LOOSE[index % LOOSE.length]!;
  // In the list only the outer corners are round; motion keeps numeric corners true while the slip flies.
  const [top, bottom] = loose ? (item.source === "chat" ? [18, 18] : [10, 10]) : [index === 0 ? 12 : 0, last ? 12 : 0];
  return (
    <m.li
      layout
      initial={false}
      animate={{ rotate: loose ? place.r : 0 }}
      transition={{ duration: 0.75, ease: EASE_MOVE, delay: index * 0.07 }}
      data-loose={loose || undefined}
      style={{ "--x": place.x, "--y": place.y, "--mx": place.mx, "--my": place.my, "--sx": place.sx, "--sy": place.sy, borderTopLeftRadius: top, borderTopRightRadius: top, borderBottomLeftRadius: bottom, borderBottomRightRadius: bottom } as CSSProperties}
      className={cn(
        "desk-slip z-10 flex items-center gap-3 bg-overlay",
        loose
          ? "absolute top-(--my) left-(--mx) w-56 p-3 shadow-floating sm:top-(--sy) sm:left-(--sx) xl:top-(--y) xl:left-(--x)"
          : "relative h-14 border-b border-line-soft px-3 last:border-b-0 sm:h-12 sm:px-4",
        // On a white page a slip in the air is only visible by its shadow.
        flying && !loose && "shadow-floating",
      )}
    >
      <m.span
        layout="position"
        aria-hidden
        data-source={item.source}
        className="desk-source grid size-8 shrink-0 place-items-center rounded-lg [&_svg]:size-4"
      >
        <Icon />
      </m.span>
      <m.span layout="position" className="min-w-0 flex-1 text-left">
        <span className={cn("block text-base font-medium text-strong", loose ? "leading-snug" : "truncate max-sm:leading-tight")}>{item.subject}</span>
        <span className={cn("block truncate text-small text-muted", loose ? "" : "sm:hidden")}>{loose ? item.from : `${item.owner} · ${item.when}`}</span>
      </m.span>
      {loose ? null : (
        <m.span layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + index * 0.07 }} className="hidden items-center gap-4 sm:flex">
          <span className="w-24 truncate text-left text-small text-muted">{item.from}</span>
          <span className="flex w-32 items-center gap-2 text-left">
            <span aria-hidden className="grid size-6 place-items-center rounded-full bg-primary-wash text-micro font-semibold text-primary-ink">{initials(item.owner)}</span>
            <span className="truncate text-small text-body">{item.owner}</span>
          </span>
          <span className="w-12 text-right text-small font-medium text-strong">{item.when}</span>
        </m.span>
      )}
    </m.li>
  );
}

const STYLE = `
.desk-source { background: color-mix(in oklab, var(--primary) 12%, var(--overlay)); color: var(--primary-ink); }
.desk-source[data-source="chat"] { background: color-mix(in oklab, var(--chart-2) 16%, var(--overlay)); color: var(--text-strong); }
.desk-source[data-source="form"] { background: var(--surface); color: var(--text-strong); }
/* A letter keeps its flap, a form its punched edge, a chat its tail. */
.desk-slip[data-loose]:has(.desk-source[data-source="mail"]) { border-top: 3px solid color-mix(in oklab, var(--primary) 55%, var(--overlay)); }
.desk-slip[data-loose]:has(.desk-source[data-source="form"]) { background-image: repeating-linear-gradient(to bottom, transparent 0 1.05rem, var(--line-soft) 1.05rem calc(1.05rem + 1px)); }
.desk-slip[data-loose]:has(.desk-source[data-source="chat"])::after { content: ""; position: absolute; bottom: -0.45rem; left: 1.4rem; width: 0.9rem; height: 0.9rem; background: var(--overlay); rotate: 45deg; border-radius: 0 0 3px 0; }
`;

export function ShowcaseDesk({ intake, sample, children }: { intake: Intake; sample: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  const [scattered, setScattered] = useState(true);
  const [touched, setTouched] = useState(false);
  const [settled, setSettled] = useState(false);
  // With reduced motion the finished list is there from the start; the button still scatters it.
  const loose = scattered && (touched || !reduce);

  useEffect(() => {
    if (loose) return;
    const timer = window.setTimeout(() => setSettled(true), 1150);
    return () => window.clearTimeout(timer);
  }, [loose]);

  useEffect(() => {
    if (touched || reduce) return;
    const timer = window.setTimeout(() => setScattered(false), 1600);
    return () => window.clearTimeout(timer);
  }, [reduce, touched]);

  return (
    <LazyMotion features={domMax}>
      <style href="showcase-desk" precedence="default">
        {STYLE}
      </style>
      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">{children}</div>
        <div className="mx-auto mt-8 max-w-2xl px-4 sm:px-0">
          <div className="rounded-2xl bg-surface p-2">
            <div className="flex items-center justify-between gap-3 py-1 pr-1 pl-3">
              <p className="min-w-0 text-left">
                <span className="text-base font-semibold text-strong">{intake.title}</span>
                <span className="ml-2 text-small text-muted">{sample}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setTouched(true);
                  setSettled(false);
                  setScattered(!loose);
                }}
                className={buttonClass({ variant: "ghost", size: "md", className: "min-h-11 bg-overlay text-primary-ink shadow-raised" })}
              >
                {loose ? <ListChecks aria-hidden /> : <Shuffle aria-hidden />}
                {loose ? intake.gather : intake.scatter}
              </button>
            </div>
            {/* Fixed height: scattering must not move anything below. Not `relative` on wide screens, so loose slips escape to the margins. */}
            <div className="relative mt-1 grid h-84 content-start rounded-xl sm:h-72 xl:static">
              <ol aria-label={intake.hint} className={cn("col-start-1 row-start-1 min-w-0 rounded-xl", !loose && "relative z-10", settled && "shadow-raised")}>
                {intake.items.map((item, index) => (
                  <Slip key={item.subject} item={item} index={index} last={index === intake.items.length - 1} loose={loose} flying={!settled} />
                ))}
              </ol>
              {/* The waiting order lies under the slips the whole time, so the card is never blank while they fly. */}
              <div aria-hidden className="col-start-1 row-start-1 max-xl:hidden">
                {intake.items.map((item, index) => (
                  <span key={item.subject} className="mx-4 flex h-12 items-center border-b border-dashed border-line-strong text-small text-muted tabular-nums last:border-b-0">
                    {index + 1}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </LazyMotion>
  );
}
