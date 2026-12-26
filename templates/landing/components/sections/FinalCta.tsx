import { ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import { Phrases } from "@/components/text/Phrases";
import { buttonClass } from "@/components/ui/Button";
import { CtaGather } from "./CtaGather";
import { finalCta, hero } from "@/lib/content";

/*
 * The closing moment: the same action and label as the hero (one intent, one
 * label), next to the product's promise acted out (`CtaGather`).
 */
export function FinalCta() {
  return (
    <section aria-labelledby="kapanis-baslik" className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 sm:pb-28">
      <div className="edge-lit grid items-center gap-12 rounded-2xl bg-surface px-4 py-12 sm:px-12 sm:py-16 lg:grid-cols-2 lg:gap-16">
        <div className="text-center lg:text-left">
          <h2 id="kapanis-baslik" className="mx-auto max-w-xl text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-semibold tracking-[-0.035em] lg:mx-0">
            <Phrases text={finalCta.title} heading />
          </h2>
          <p className="mx-auto mt-5 max-w-md text-lead text-soft lg:mx-0">{finalCta.description}</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Magnetic>
              <a href={finalCta.primary.href} className={buttonClass({ variant: "brand", size: "lg" })}>
                {finalCta.primary.label}
                <ArrowRight aria-hidden />
              </a>
            </Magnetic>
            <a href={finalCta.secondary.href} className={buttonClass({ variant: "secondary", size: "lg" })}>
              {finalCta.secondary.label}
            </a>
          </div>
          {hero.meta ? <p className="mt-5 text-small text-muted">{hero.meta}</p> : null}
        </div>
        <CtaGather flow={finalCta.flow} />
      </div>
    </section>
  );
}
