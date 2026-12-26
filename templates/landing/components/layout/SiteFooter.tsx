import { ArrowUp, Layers } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { footer } from "@/lib/content";
import { SITE_NAME } from "@/lib/site";

/*
 * Footer. The closing gesture is the product in one line: the four sources
 * merge into a single flow that ends at the way back up, and it lights up when
 * that button is pointed at or focused. Below it the link columns and the
 * copyright. Server component: the highlight is CSS only.
 *
 * No giant wordmark or farewell sentence, on purpose (knowledge/decisions.md →
 * "Alt Bilgide Kelime İşareti Yok").
 */

/* Source heights in a 100-unit box; the labels beside it are spread the same way. */
const LINES = [12.5, 37.5, 62.5, 87.5].map((y) => `M0 ${y}C45 ${y} 45 50 90 50H100`);

function Confluence() {
  return (
    <div className="group/flow flex items-center gap-3 sm:gap-4">
      <ul className="flex h-24 shrink-0 flex-col justify-between text-small text-muted">
        {footer.sources.map((source) => (
          <li key={source} className="flex h-6 items-center gap-2">
            <span aria-hidden className="size-1.5 rounded-full bg-primary" />
            {source}
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden className="h-24 min-w-0 flex-1 fill-none">
        {LINES.map((d) => (
          <path key={d} d={d} vectorEffect="non-scaling-stroke" strokeWidth="1.5" className="stroke-line-strong transition-[stroke] duration-500 group-has-[a:focus-visible]/flow:stroke-primary group-has-[a:hover]/flow:stroke-primary" />
        ))}
      </svg>
      <a href="#top" className={buttonClass({ variant: "secondary", size: "md", className: "group/top -ml-3 rounded-full sm:-ml-4" })}>
        <ArrowUp aria-hidden className="transition-transform duration-300 group-hover/top:-translate-y-0.5" />
        {footer.top}
      </a>
    </div>
  );
}

export function SiteFooter() {
  // The page is static: the year is printed at build time, so it stays old until
  // the first deploy of the new year. Computing it on the client would not hydrate.
  const year = new Date().getFullYear();
  const groups = [...footer.columns, { title: footer.legalTitle, links: footer.links }];
  return (
    <footer className="border-t border-line-soft bg-surface pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <Confluence />
        <div className="mt-10 grid gap-10 border-t border-line pt-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <span className="flex items-center gap-2.5">
              <span aria-hidden className="grid size-9 place-items-center rounded-md bg-brand text-on-brand [&_svg]:size-4">
                <Layers />
              </span>
              <span className="text-lead font-semibold text-strong">{SITE_NAME}</span>
            </span>
            <p className="mt-4 max-w-sm text-read text-pretty text-soft">{footer.tagline}</p>
            <p className="mt-6 text-small text-muted">
              © {year} {SITE_NAME}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {groups.map((group) => (
              // On phones an odd last group would sit alone in the second row: it takes the row, links side by side.
              <nav key={group.title} aria-label={group.title} className="group/links max-sm:last:odd:col-span-2">
                <h2 className="text-base font-semibold text-strong">{group.title}</h2>
                <ul className="mt-2 max-sm:group-odd/links:group-last/links:flex max-sm:group-odd/links:group-last/links:flex-wrap max-sm:group-odd/links:group-last/links:gap-x-6">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="inline-flex min-h-11 items-center text-base text-body underline decoration-transparent underline-offset-4 transition-[color,text-decoration-color] hover:text-strong hover:decoration-line-strong pointer-fine:min-h-9"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
