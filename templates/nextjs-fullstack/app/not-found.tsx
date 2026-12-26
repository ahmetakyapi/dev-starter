import type { Metadata } from "next";
import { CornerDownLeft, Link2Off, Type } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { NotFoundPath } from "./not-found-path";

export const metadata: Metadata = { title: "Sayfa Bulunamadı" };

const TIPS = [
  { icon: Type, text: "Adresi elle yazdıysan harfleri bir kez daha kontrol et." },
  { icon: Link2Off, text: "Eski bir bağlantıdan geldiysen sayfa taşınmış olabilir." },
  { icon: CornerDownLeft, text: "Ana sayfadan aradığın yere iki adımda ulaşırsın." },
] as const;

/**
 * 404. The page itself instead of a small card: title, a short path the visitor
 * can walk back home, one action and three lines on what to do.
 */
export default function NotFound() {
  return (
    <main id="icerik" className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-6 py-14">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-2/3 bg-linear-to-b from-primary-wash to-transparent" />
      <div className="w-full max-w-2xl text-center">
        <p className="font-mono text-small tracking-wide text-muted">Hata 404</p>
        <h1 className="mt-2 text-hero font-bold text-balance text-strong">Sayfa Bulunamadı</h1>
        <p className="mx-auto mt-4 max-w-md text-lead text-pretty text-soft">
          Aradığın adres taşınmış ya da hiç var olmamış olabilir.
        </p>
        <div className="mt-8">
          <NotFoundPath />
        </div>
        <div className="mt-4 flex justify-center">
          <ButtonLink href="/" variant="primary">
            Ana Sayfaya Dön
          </ButtonLink>
        </div>
        <ul className="mx-auto mt-12 grid max-w-xl gap-3 border-t border-line pt-8 text-left sm:grid-cols-3">
          {TIPS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-3 text-small text-soft sm:flex-col sm:gap-2">
              <Icon aria-hidden className="size-4 shrink-0 translate-y-0.5 text-muted" />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
