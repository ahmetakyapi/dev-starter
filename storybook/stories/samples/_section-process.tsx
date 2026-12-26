"use client";

import { BarChart3, CreditCard, Link2, PenLine, Search } from "lucide-react";
import { StepRail } from "@/components/ui/step-rail";

/* 3 — Süreç --------------------------------------------------------------- */

/* A deliberate dark band: ink-coloured in the light theme, a slightly raised
   surface in the dark theme. `light-dark()` follows the theme's color-scheme.
   The inner wrapper remaps the two roles `StepRail tone="dark"` paints with, so
   "page" is the light ink and "strong" is the band in both themes. */
export function Process() {
  return (
    <section className="@container bg-[var(--band)] [--band-ink:light-dark(var(--page-bg),var(--text-strong))] [--band:light-dark(var(--text-strong),var(--surface-solid))]">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-20 text-page [--page-bg:var(--band-ink)] [--text-strong:var(--band)] @3xl:grid-cols-2 @3xl:items-center">
        <div>
          <h2 className="max-w-md text-display font-medium text-balance text-page">Paranın Hesabını Tek Yerden Tut</h2>
          <p className="mt-4 max-w-md text-lead text-page/70">Hesaplarını bağla, harcamanı gör, ödemeni yap. Hepsi aynı ekranda dursun.</p>
        </div>
        <StepRail
          tone="dark"
          current={2}
          steps={[
            { icon: <PenLine />, title: "Kaydol", description: "Hesabını dakikalar içinde aç." },
            { icon: <Link2 />, title: "Hesapları Bağla", description: "Banka ve kart hesaplarını güvenle ekle." },
            { icon: <Search />, title: "Harcamanı Gör", description: "Neye ne gittiğini tek tabloda gör." },
            { icon: <CreditCard />, title: "Para Gönder", description: "Ödemeni yap, gelen parayı aynı yerden gör." },
            { icon: <BarChart3 />, title: "Birikime Başla", description: "Hedef koy, ay sonunda farkı gör." },
          ]}
        />
      </div>
    </section>
  );
}
