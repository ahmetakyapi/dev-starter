import { Plus } from "lucide-react";
import { Portrait } from "@/components/demos/Portrait";
import { buttonClass } from "@/components/ui/Button";
import { faq } from "@/lib/content";
import { SectionHeading } from "./SectionHeading";

/*
 * FAQ: native `<details>` with a shared `name`, so one answer is open at a time
 * without JavaScript; keyboard, screen readers and Ctrl+F come from the
 * browser. The second answer starts open so the list shows what it holds.
 * The answer fades in (`.faq-answer`, app/landing.css); where the browser can
 * transition `::details-content`, closing fades too. Height is not animated.
 *
 * Questions sit on separate quiet rows; the open one lifts to a white tile. On
 * the left the person who answers, so the list is not a dead end.
 */
const STYLE = `
@media (prefers-reduced-motion: no-preference) {
  .faq-item::details-content { opacity: 0; transition: opacity .18s var(--ease-brand-in), content-visibility .18s allow-discrete; }
  .faq-item[open]::details-content { opacity: 1; transition-duration: .3s; transition-timing-function: var(--ease-brand); }
}`;

export function Faq() {
  const { answerer } = faq;
  return (
    <section aria-labelledby="sss-baslik" id="sss" className="mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-28">
      <style href="faq-motion" precedence="default">{STYLE}</style>
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading id="sss-baslik" title={faq.title} description={faq.description} />
          <div className="mt-8 flex max-w-sm flex-wrap items-center gap-4 rounded-2xl bg-surface p-4">
            <Portrait look={answerer.look} className="size-14 rounded-full" />
            <p className="min-w-0 flex-1">
              <span className="block text-base font-semibold text-strong">{answerer.name}</span>
              <span className="block text-small text-pretty text-muted">{answerer.role}</span>
            </p>
            <a href={faq.contact.href} className={buttonClass({ variant: "primary", size: "md", className: "max-sm:w-full" })}>
              {faq.contact.label}
            </a>
          </div>
        </div>
        <div className="space-y-2 self-start lg:col-span-7">
          {faq.items.map((item, index) => (
            <details
              key={item.question}
              name="sss"
              open={index === 1}
              className="faq-item group rounded-2xl bg-surface px-5 transition-[background-color,box-shadow] duration-300 open:bg-overlay open:shadow-floating sm:px-6"
            >
              <summary className="-mx-2 flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-2 py-4 text-read font-semibold text-pretty text-strong focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
                {item.question}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-overlay shadow-raised transition-[background-color,color,rotate] duration-300 ease-brand group-open:rotate-45 group-open:bg-primary group-open:text-on-primary">
                  <Plus aria-hidden className="size-4" />
                </span>
              </summary>
              <p className="faq-answer max-w-xl pb-6 text-read text-pretty text-soft">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
