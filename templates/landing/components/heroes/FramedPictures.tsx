"use client";

import { Check, FileText, Laptop, Monitor, Smartphone, TriangleAlert, Undo2 } from "lucide-react";
import { useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import type { FramedDemo, FramedRecord } from "@/lib/content";
import { cn } from "@/lib/utils";

/* The five small working pictures of the framed hero. Sample record, one person. */

const money = (value: number) => `₺${value.toLocaleString("tr-TR")}`;
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("");

type Props = { record: FramedRecord; approved: boolean; onApprove: (value: boolean) => void };

const STYLE = `
.framed-stage { background: color-mix(in oklab, var(--primary) 7%, var(--surface)); }
.framed-leave-mark { background: repeating-linear-gradient(135deg, color-mix(in oklab, var(--primary) 26%, var(--overlay)) 0 5px, var(--overlay) 5px 10px); }
@media (prefers-reduced-motion: no-preference) {
  .framed-in { animation: framed-in 0.4s var(--ease-brand) both; }
}
@keyframes framed-in { from { opacity: 0; transform: translateY(0.5rem); } }
`;

function Person({ record }: { record: FramedRecord }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-small font-semibold text-on-primary">
        {initials(record.person)}
      </span>
      <p className="min-w-0">
        <span className="block text-base font-semibold text-strong">{record.person}</span>
        <span className="block text-small text-muted">{record.team}</span>
      </p>
    </div>
  );
}

function Leave({ record, approved, onApprove }: Props) {
  const { leave } = record;
  const last = leave.from + leave.days;
  return (
    <div className="framed-in flex flex-1 flex-col gap-4 rounded-xl bg-overlay p-4 shadow-raised sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Person record={record} />
        <span className={cn("rounded-full px-3 py-1 text-small font-medium", approved ? "bg-success-wash text-success" : "bg-warning-wash text-warning")}>
          {approved ? leave.approved : leave.pending}
        </span>
      </div>
      <ol aria-label={leave.dates} className="grid grid-cols-7 gap-1 sm:gap-2">
        {record.week.map((day, index) => {
          const on = index >= leave.from && index < last;
          const [name, num] = day.split(" ");
          return (
            <li
              key={day}
              className={cn(
                "grid h-16 place-items-center content-center rounded-lg text-center transition-colors duration-300 sm:h-20",
                on ? (approved ? "bg-primary text-on-primary" : "framed-leave-mark text-strong") : "bg-surface text-body",
              )}
            >
              <span className="text-micro">{name}</span>
              <span className="text-read font-semibold tabular-nums">{num}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
        <p>
          <span className="block text-small text-muted">{leave.balanceLabel}</span>
          <span className="text-heading font-semibold text-strong tabular-nums">{approved ? leave.balance - leave.days : leave.balance}</span>
          <span className="ml-2 text-small text-body">{leave.dates}</span>
        </p>
        <button
          type="button"
          onClick={() => onApprove(!approved)}
          className={buttonClass({ variant: approved ? "ghost" : "primary", size: "md", className: cn("min-h-11", approved && "ring-1 ring-line ring-inset") })}
        >
          {approved ? <Undo2 aria-hidden /> : <Check aria-hidden />}
          {approved ? leave.undo : leave.approve}
        </button>
      </div>
      <p role="status" className="border-t border-line-soft pt-3 text-small text-body">
        {approved ? leave.note : record.pay.labels.waiting}
      </p>
    </div>
  );
}

function Payroll({ record, approved }: Props) {
  const { pay, leave } = record;
  const days = pay.workDays - (approved ? leave.days : 0);
  const allowance = days * pay.dayAllowance;
  const net = pay.gross + pay.overtime + allowance;
  const line = "flex items-baseline justify-between gap-3 border-b border-line-soft py-2.5 text-base";
  return (
    <div className="framed-in flex flex-1 flex-col rounded-xl bg-overlay p-4 shadow-raised sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2">
        <Person record={record} />
        <span className="text-small text-muted">{pay.month}</span>
      </div>
      <dl>
        <div className={line}>
          <dt className="text-body">{pay.labels.gross}</dt>
          <dd className="font-medium text-strong tabular-nums">{money(pay.gross)}</dd>
        </div>
        <div className={line}>
          <dt className="text-body">{pay.labels.overtime}</dt>
          <dd className="font-medium text-strong tabular-nums">{money(pay.overtime)}</dd>
        </div>
        <div className={line}>
          <dt className="text-body">
            {pay.labels.allowance} <span className="text-small text-muted tabular-nums">({days} × {money(pay.dayAllowance)})</span>
          </dt>
          <dd key={days} className="framed-in font-medium text-strong tabular-nums">{money(allowance)}</dd>
        </div>
        <div className={cn(line, "-mx-2 rounded-md px-2 transition-colors duration-300", approved && "bg-primary-wash")}>
          <dt className="text-body">{pay.labels.leave}</dt>
          <dd className={cn("font-medium", approved ? "text-primary-ink" : "text-muted")}>{approved ? `${leave.days} ${pay.labels.done}` : leave.pending}</dd>
        </div>
      </dl>
      <p className="mt-auto flex items-baseline justify-between gap-3 pt-3">
        <span className="text-read font-semibold text-strong">{pay.labels.net}</span>
        <span key={net} className="framed-in text-heading font-semibold text-strong tabular-nums">{money(net)}</span>
      </p>
    </div>
  );
}

function Shifts({ record, approved }: Props) {
  const { shifts, leave } = record;
  const [week, setWeek] = useState(() => shifts.people.map((p) => [...p.days]));
  const onLeave = (person: number, day: number) => approved && person === 0 && day >= leave.from && day < leave.from + leave.days;
  const workDays = record.week.slice(0, week[0]?.length ?? 5);
  const gap = workDays.findIndex((_, day) => !week.some((days, person) => days[day] === "m" && !onLeave(person, day)));
  const label = { m: shifts.morning, e: shifts.evening, o: shifts.off };
  const cycle = { m: "e", e: "o", o: "m" } as const;
  return (
    <div className="framed-in flex flex-1 flex-col rounded-xl bg-overlay p-3 shadow-raised sm:p-4">
      <table className="w-full table-fixed border-separate border-spacing-1">
        <thead>
          <tr className="text-micro text-muted">
            <th className="w-16 sm:w-28" />
            {workDays.map((day) => (
              <th key={day} scope="col" className="font-medium">{day.split(" ")[0]}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shifts.people.map((person, p) => (
            <tr key={person.name}>
              <th scope="row" className="truncate pr-1 text-left text-small font-medium text-strong">{person.name.split(" ")[0]}</th>
              {workDays.map((day, d) => {
                const value = week[p]?.[d] ?? "o";
                const away = onLeave(p, d);
                return (
                  <td key={day}>
                    <button
                      type="button"
                      disabled={away}
                      aria-label={`${person.name}, ${day}: ${away ? shifts.leave : label[value]}`}
                      onClick={() => setWeek((all) => all.map((row, i) => (i === p ? row.map((v, j) => (j === d ? cycle[v] : v)) : row)))}
                      className={cn(
                        "h-12 w-full rounded-md text-micro font-medium outline-none transition-[background-color,scale] duration-200 focus-visible:ring-2 focus-visible:ring-line-focus active:scale-95 sm:h-14 sm:text-small",
                        away && "framed-leave-mark text-strong",
                        !away && value === "m" && "bg-primary text-on-primary",
                        !away && value === "e" && "bg-primary-soft text-strong",
                        !away && value === "o" && "bg-surface text-muted",
                      )}
                    >
                      {away ? shifts.leave : label[value]}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status" className={cn("mt-auto flex items-center gap-2 pt-3 text-base font-medium", gap >= 0 ? "text-warning" : "text-success")}>
        {gap >= 0 ? <TriangleAlert aria-hidden className="size-4" /> : <Check aria-hidden className="size-4" />}
        {gap >= 0 ? `${workDays[gap]}: ${shifts.gap}` : shifts.covered}
      </p>
    </div>
  );
}

function Files({ record }: { record: FramedRecord }) {
  const [open, setOpen] = useState(0);
  const item = record.files.items[open] ?? record.files.items[0]!;
  return (
    <div className="framed-in flex flex-1 flex-col gap-3 sm:flex-row">
      <ul className="flex gap-2 sm:w-44 sm:flex-col">
        {record.files.items.map((file, index) => (
          <li key={file.name} className="min-w-0 flex-1 sm:flex-none">
            <button
              type="button"
              aria-pressed={index === open}
              onClick={() => setOpen(index)}
              className={cn(
                "flex min-h-14 w-full items-center gap-2 rounded-xl px-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-line-focus",
                index === open ? "bg-overlay shadow-raised" : "hover:bg-overlay",
              )}
            >
              <FileText aria-hidden className="size-4 shrink-0 text-primary-ink max-sm:hidden" />
              <span className="min-w-0">
                <span className="block truncate text-small font-semibold text-strong">{file.name}</span>
                <span className="block truncate text-micro text-muted">{file.meta}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {/* The sheet on top of the folder. */}
      <div role="img" aria-label={record.files.alt} className="relative min-h-56 flex-1 pt-4">
        <span aria-hidden className="framed-leave-mark absolute inset-x-6 top-0 h-10 rounded-t-xl" />
        <div key={item.name} className="framed-in relative flex h-full flex-col gap-3 rounded-xl bg-overlay p-5 shadow-floating">
          <div className="flex items-start justify-between gap-3">
            <p className="text-read font-semibold text-strong">{item.name}</p>
            <Person record={record} />
          </div>
          {item.lines.map((text) => (
            <p key={text} className="border-b border-line-soft pb-2 text-small text-body">{text}</p>
          ))}
          <span aria-hidden className="mt-auto h-1.5 w-2/3 rounded-full bg-surface-raised" />
          <span aria-hidden className="h-1.5 w-1/3 rounded-full bg-surface-raised" />
        </div>
      </div>
    </div>
  );
}

const DEVICES = { laptop: Laptop, phone: Smartphone, screen: Monitor };

function Assets({ record }: { record: FramedRecord }) {
  const { assets } = record;
  const [stored, setStored] = useState<readonly string[]>([]);
  return (
    <ul className="framed-in grid flex-1 gap-3 sm:grid-cols-3">
      {assets.items.map((item) => {
        const Icon = DEVICES[item.kind];
        const away = stored.includes(item.serial);
        return (
          <li key={item.serial} className="flex flex-col items-center rounded-xl bg-overlay p-4 text-center shadow-raised max-sm:flex-row max-sm:gap-3 max-sm:text-left sm:justify-center">
            <span aria-hidden className={cn("framed-stage grid size-20 shrink-0 place-items-center rounded-full text-primary-ink transition-opacity [&_svg]:size-9 max-sm:size-14 max-sm:[&_svg]:size-6", away && "opacity-40")}>
              <Icon strokeWidth={1.4} />
            </span>
            <div className="min-w-0 max-sm:flex-1 sm:mt-3">
              <p className="text-base font-semibold text-strong">{item.name}</p>
              <p className="text-small text-muted tabular-nums">{item.serial}</p>
              <p className="text-small font-medium text-body">{away ? assets.store : record.person}</p>
            </div>
            <button
              type="button"
              onClick={() => setStored((all) => (away ? all.filter((s) => s !== item.serial) : [...all, item.serial]))}
              className={buttonClass({ variant: "ghost", size: "md", className: "min-h-11 ring-1 ring-line ring-inset sm:mt-5 sm:w-full" })}
            >
              {away ? assets.give : assets.take}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function FramedPicture({ demo, ...props }: Props & { demo: FramedDemo }) {
  return (
    <>
      <style href="framed-pictures" precedence="default">
        {STYLE}
      </style>
      <div className="framed-stage flex min-h-[19rem] flex-1 flex-col rounded-2xl p-2 sm:p-3">
        {demo === "leave" ? <Leave {...props} /> : null}
        {demo === "payroll" ? <Payroll {...props} /> : null}
        {demo === "shift" ? <Shifts {...props} /> : null}
        {demo === "file" ? <Files record={props.record} /> : null}
        {demo === "asset" ? <Assets record={props.record} /> : null}
      </div>
    </>
  );
}
