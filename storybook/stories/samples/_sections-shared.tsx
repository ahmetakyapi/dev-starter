import type { ReactNode } from "react";
import { ToneText } from "@/components/ui/tone-text";

export function Section({ eyebrow, title, lead, children, id }: { eyebrow?: string; title: ReactNode; lead?: string; children: ReactNode; id?: string }) {
  return (
    <section id={id} className="mx-auto max-w-6xl px-6 py-20">
      <div className="mx-auto max-w-2xl text-center">
        {eyebrow ? <p className="mb-3 inline-block rounded-full bg-primary-wash px-3 py-1 text-small font-medium text-primary-ink">{eyebrow}</p> : null}
        <ToneText as="h2" className="text-display font-medium">
          {title}
        </ToneText>
        {lead ? <p className="mt-4 text-lead text-muted">{lead}</p> : null}
      </div>
      <div className="mt-12">{children}</div>
    </section>
  );
}

export const row = (icon: ReactNode, title: string, sub: string) => (
  <div className="flex items-center gap-2.5">
    <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-md bg-primary-wash text-primary-ink [&_svg]:size-4">
      {icon}
    </span>
    <div className="min-w-0">
      <p className="truncate text-base font-medium">{title}</p>
      <p className="truncate text-small text-muted">{sub}</p>
    </div>
  </div>
);

/** Karoların sahnesi: tek satır yerine küçük bir liste, alt boşluk dolsun. */
export const rows = (items: readonly [ReactNode, string, string][]) => (
  <div className="grid grid-cols-1 gap-3">
    {items.map(([icon, title, sub]) => (
      <div key={title}>{row(icon, title, sub)}</div>
    ))}
  </div>
);
