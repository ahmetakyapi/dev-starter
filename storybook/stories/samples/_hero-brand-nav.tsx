import type { ReactNode } from "react";
import { CTA_BTN } from "./_exhibit-shared";
import { PhoneMenu } from "./_phone-menu";

/** Menu of a hero with its own brand: drawn mark on the brand tile, main action in the accent. */
export function BrandNav({ brand, mark, links, cta }: { brand: string; mark: ReactNode; links: string[]; cta: string }) {
  return (
    <header className="flex items-center justify-between gap-4 py-4">
      <a href="#ozellikler" className="flex min-h-11 items-center gap-2 text-read font-bold tracking-tight text-strong outline-none focus-visible:ring-2 focus-visible:ring-line-focus">
        <span aria-hidden className="grid size-8 place-items-center rounded-md bg-brand text-on-brand">
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {mark}
          </svg>
        </span>
        {brand}
      </a>
      <nav aria-label="Ana Menü" className="hidden gap-7 text-base text-body md:flex">
        {links.map((l) => (
          <a key={l} href="#ozellikler" className="inline-flex min-h-11 items-center outline-none hover:text-strong focus-visible:ring-2 focus-visible:ring-line-focus">
            {l}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <a href="#fiyat" className={`${CTA_BTN} max-sm:px-4`}>
          {cta}
        </a>
        <PhoneMenu links={links.map((label) => ({ label, href: "#ozellikler" }))} className="-mr-3 md:hidden" />
      </div>
    </header>
  );
}
