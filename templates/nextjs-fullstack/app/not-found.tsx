import type { Metadata } from "next";
import { CornerDownLeft, Link2Off, SearchX, Type } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Sayfa Bulunamadı" };

const TIPS = [
  { icon: Type, text: "Adresi elle yazdıysan harfleri bir kez daha kontrol et." },
  { icon: Link2Off, text: "Eski bir bağlantıdan geldiysen sayfa taşınmış olabilir." },
  { icon: CornerDownLeft, text: "Ana sayfadan aradığın yere iki adımda ulaşırsın." },
] as const;

/**
 * 404. Geniş ekranda küçük bir kart boş bir sayfada kaybolmasın diye sayfanın
 * kendisi: üstte hafif marka ışığı, büyük başlık, tek eylem ve ne yapılabileceğini
 * söyleyen üç kısa satır (2026-12-17, katalog incelemesi: "sistem sayfaları çok boş").
 */
export default function NotFound() {
  return (
    <main id="icerik" className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-6 py-20">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-2/3 bg-linear-to-b from-primary-wash to-transparent" />
      <div className="w-full max-w-2xl text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-overlay text-primary-ink shadow-raised [&_svg]:size-6">
          <SearchX aria-hidden />
        </span>
        <p className="mt-6 font-mono text-small tracking-wide text-muted">Hata 404</p>
        <h1 className="mt-2 text-hero font-bold text-balance text-strong">Sayfa Bulunamadı</h1>
        <p className="mx-auto mt-4 max-w-md text-lead text-pretty text-soft">
          Aradığın adres taşınmış ya da hiç var olmamış olabilir.
        </p>
        <div className="mt-8 flex justify-center">
          <ButtonLink href="/" variant="primary">
            Ana Sayfaya Dön
          </ButtonLink>
        </div>
        <ul className="mx-auto mt-14 grid max-w-xl gap-3 border-t border-line pt-8 text-left sm:grid-cols-3">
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
