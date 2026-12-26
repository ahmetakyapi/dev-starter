import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { PhoneMenu } from "./_phone-menu";

export const CTA_BTN =
  "inline-flex h-11 items-center gap-2 rounded-full bg-cta px-5 text-base font-medium text-on-brand shadow-cta outline-none transition-[translate] hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2";
export const GHOST_BTN =
  "inline-flex h-11 items-center gap-2 rounded-full bg-surface px-5 text-base font-medium text-strong ring-1 ring-inset ring-line outline-none hover:bg-surface-raised focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2";

export function Nav({ brand, links, cta, center = false }: { brand: string; links: string[]; cta: string; center?: boolean }) {
  return (
    <header className="flex items-center justify-between gap-6 py-6">
      <a href="#ozellikler" className="flex items-center gap-2 text-read font-bold tracking-tight text-strong outline-none focus-visible:ring-2 focus-visible:ring-line-focus">
        <span aria-hidden className="grid size-7 place-items-center rounded-md bg-strong text-page">
          <Sparkles className="size-4" />
        </span>
        {brand}
      </a>
      <nav aria-label="Ana Menü" className={cn("hidden gap-7 text-base text-body md:flex", center && "absolute left-1/2 -translate-x-1/2")}>
        {links.map((l) => (
          <a key={l} href="#ozellikler" className="outline-none hover:text-strong focus-visible:ring-2 focus-visible:ring-line-focus">
            {l}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <a href="#fiyat" className="inline-flex min-h-11 items-center text-base font-medium text-strong outline-none hover:underline focus-visible:ring-2 focus-visible:ring-line-focus">
          {cta}
        </a>
        <PhoneMenu links={links.map((label) => ({ label, href: "#ozellikler" }))} className="-mr-3 md:hidden" />
      </div>
    </header>
  );
}
