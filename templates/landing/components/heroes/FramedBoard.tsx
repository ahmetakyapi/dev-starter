"use client";

import { useState, type KeyboardEvent } from "react";
import type { FramedDemo, FramedRecord } from "@/lib/content";
import { cn } from "@/lib/utils";
import { FramedPicture } from "./FramedPictures";

/*
 * The ruled table of the framed hero made live: choosing a module opens its small working picture
 * beside it. All pictures read one record, so an approved leave shows up in payroll and shifts.
 */
type Row = { name: string; does: string; plan: string; demo?: FramedDemo };

export function FramedBoard({
  caption,
  columns,
  rows,
  record,
}: {
  caption: string;
  columns: { name: string; does: string; plan: string };
  rows: readonly Row[];
  record: FramedRecord;
}) {
  const [selected, setSelected] = useState(0);
  const [approved, setApproved] = useState(false);
  const row = rows[selected] ?? rows[0]!;

  function onKeyDown(event: KeyboardEvent<HTMLTableSectionElement>) {
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (selected + step + rows.length) % rows.length;
    setSelected(next);
    event.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  }

  return (
    <div className="grid border-t border-line lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="min-w-0 lg:border-r lg:border-line">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line text-small text-muted">
              <th scope="col" className="px-5 py-3 font-medium sm:px-10">{columns.name}</th>
              <th scope="col" className="px-5 py-3 text-right font-medium sm:pr-6">{columns.plan}</th>
            </tr>
          </thead>
          <tbody onKeyDown={onKeyDown}>
            {rows.map((item, index) => {
              const on = index === selected;
              return (
                <tr key={item.name} className={cn("border-b border-line-soft last:border-b-0", on ? "bg-primary-wash" : "hover:bg-surface")}>
                  <td className="p-0">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSelected(index)}
                      className={cn(
                        "flex min-h-12 w-full items-center px-5 text-left text-read outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-inset sm:px-10 lg:min-h-[4.25rem]",
                        on ? "font-semibold text-strong" : "font-medium text-body",
                      )}
                    >
                      {item.name}
                    </button>
                  </td>
                  <td className="px-5 text-right sm:pr-6" onClick={() => setSelected(index)}>
                    <span className={cn("text-small", on ? "font-medium text-primary-ink" : "text-muted")}>{item.plan}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="border-t border-line-soft px-5 py-3 text-small text-muted sm:px-10">{record.hint}</p>
      </div>
      <div className="flex min-w-0 flex-col border-line max-lg:border-t">
        <p className="px-5 pt-5 text-read font-medium text-pretty text-strong sm:px-8">{row.does}</p>
        <div className="framed-picture flex flex-1 flex-col p-3 sm:p-5">
          <FramedPicture demo={row.demo ?? "leave"} record={record} approved={approved} onApprove={setApproved} />
        </div>
      </div>
    </div>
  );
}
