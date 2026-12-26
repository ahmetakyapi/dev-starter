"use client";

import { Check } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";
import { BrandNav } from "./_hero-brand-nav";
import { PaintedPaper, Piece, type PieceId } from "./_hero-pottery";
import { CTA_BTN } from "./_exhibit-shared";

/* Boya Katmanı: a ceramics workshop's shop front. Pick a glaze and the piece, the paper frame and the till follow. */

const mix = (a: string, pct: number, b = "var(--page-bg)") => `color-mix(in oklab, ${a} ${pct}%, ${b})`;
const GLAZES = [
  { name: "Deniz", color: "var(--chart-2)", note: "Mavi, fırında koyulaşan kenarlı." },
  { name: "Çam", color: "var(--chart-1)", note: "Mat yeşil, benekli." },
  { name: "Bal", color: "var(--chart-5)", note: "Sıcak sarı, parlak." },
  { name: "Gül Kurusu", color: "var(--chart-4)", note: "Yumuşak kızıl, ipek dokulu." },
  { name: "Lavanta", color: "var(--chart-3)", note: "Açık mor, süt gibi akışkan." },
];
const PIECES: { id: PieceId; name: string; price: number }[] = [
  { id: "mug", name: "Kupa", price: 420 },
  { id: "bowl", name: "Kase", price: 360 },
  { id: "vase", name: "Vazo", price: 680 },
];
const METHODS = ["Kart", "Havale", "Taksit"];
const tl = (value: number) => value.toLocaleString("tr-TR");
const CHIP = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-4 text-base font-medium text-body ring-1 ring-line ring-inset has-checked:bg-primary has-checked:text-on-primary has-checked:ring-primary has-focus-visible:ring-2 has-focus-visible:ring-line-focus";

function Awning() {
  return (
    <div aria-hidden className="flex h-9 sm:h-11">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} className={cn("flex-1 rounded-b-full", i > 9 && "max-sm:hidden")} style={{ background: i % 2 ? mix("var(--accent-warm)", 16) : "var(--primary)" }} />
      ))}
    </div>
  );
}

function Shop() {
  const uid = useId().replace(/:/g, "");
  const [glaze, setGlaze] = useState(0);
  const [piece, setPiece] = useState(0);
  const [method, setMethod] = useState(0);
  const [paid, setPaid] = useState(false);
  const g = GLAZES[glaze]!;
  const p = PIECES[piece]!;
  const pick = (set: (i: number) => void, i: number) => {
    set(i);
    setPaid(false);
  };

  return (
    <div className="relative isolate p-4 sm:p-9">
      <PaintedPaper glaze={g.color} />
      <div className="overflow-hidden rounded-xl bg-overlay shadow-floating">
        <Awning />
        <div className="grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="grid content-between gap-4 p-4 sm:p-6">
            <div className="relative h-60 rounded-lg sm:h-80" style={{ background: mix("var(--accent-warm)", 9) }}>
              <div aria-hidden className="absolute inset-x-4 bottom-6 h-3 rounded-sm sm:inset-x-10" style={{ background: mix("var(--accent-warm)", 52) }} />
              <div className="absolute inset-x-0 top-2 bottom-6" data-glaze={g.name} data-piece={p.id}>
                <Piece id={p.id} glaze={g.color} clip={`${uid}-clip`} />
              </div>
              <p className="absolute top-3 left-3 rounded-sm bg-overlay px-2 py-1 text-small text-muted shadow-raised">Elde Şekillendi · 1.240 °C</p>
            </div>
            <fieldset>
              <legend className="text-small text-muted">Sır Rengi</legend>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {GLAZES.map((x, i) => (
                  <label key={x.name} className="grid cursor-pointer justify-items-center gap-1 rounded-lg py-2 text-center text-small text-body has-checked:font-semibold has-checked:text-strong has-checked:ring-2 has-checked:ring-primary has-focus-visible:ring-2 has-focus-visible:ring-line-focus">
                    <input type="radio" name={`${uid}-glaze`} className="sr-only" checked={i === glaze} onChange={() => pick(setGlaze, i)} />
                    <span aria-hidden className="size-9 sm:size-11" style={{ background: x.color, borderRadius: "46% 54% 50% 50% / 55% 48% 52% 45%" }} />
                    {x.name}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="grid content-start gap-4 border-t border-line p-4 sm:p-6 lg:border-t-0 lg:border-l">
            <div>
              <h2 className="text-heading font-medium text-strong">
                {g.name} {p.name}
              </h2>
              <p className="text-base text-body">{g.note}</p>
            </div>
            <fieldset>
              <legend className="sr-only">Parça</legend>
              <div className="grid grid-cols-3 gap-2">
                {PIECES.map((x, i) => (
                  <label key={x.id} className={CHIP}>
                    <input type="radio" name={`${uid}-piece`} className="sr-only" checked={i === piece} onChange={() => pick(setPiece, i)} />
                    {x.name}
                  </label>
                ))}
              </div>
            </fieldset>
            <dl className="grid gap-1 border-y border-dashed border-line-strong py-3 text-base">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{g.name} {p.name}</dt>
                <dd className="text-strong tabular-nums">₺{tl(p.price)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Sarma ve Kargo</dt>
                <dd className="text-strong tabular-nums">₺60</dd>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-3">
                <dt className="font-medium text-strong">Toplam</dt>
                <dd className="text-title font-semibold text-strong tabular-nums">₺{tl(p.price + 60)}</dd>
              </div>
            </dl>
            <fieldset>
              <legend className="text-small text-muted">Ödeme Yöntemi</legend>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {METHODS.map((x, i) => (
                  <label key={x} className={CHIP}>
                    <input type="radio" name={`${uid}-method`} className="sr-only" checked={i === method} onChange={() => pick(setMethod, i)} />
                    {x}
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="button" aria-disabled={paid} onClick={() => setPaid(true)} className={cn(CTA_BTN, "w-full justify-center")}>
              {paid ? <Check aria-hidden className="size-5" /> : null}
              {paid ? "Siparişin Alındı" : `₺${tl(p.price + 60)} Öde`}
            </button>
            <p role="status" className="text-small text-muted">
              {paid ? `${g.name} ${p.name} sıraya girdi, on iki gün içinde kapında.` : "Her parça sipariş üzerine sırlanır. Fiyatlar örnektir."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StrataHero() {
  return (
    <section className="relative isolate overflow-x-clip pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <BrandNav brand="Tortu Atölye" mark={<path d="M6 8h12l-1 9q-1 3-5 3t-5-3zM5 8h14M9 5q1-2 3 0t3 0" />} links={["Koleksiyon", "Atölye", "Kargo"]} cta="Sepetim" />
        <div className="grid justify-items-center gap-3 pt-2 pb-6 text-center">
          <h1 className="font-display text-[clamp(2.25rem,4.6vw,3.5rem)] leading-[1.02] font-medium tracking-[-0.04em] text-balance text-strong">
            Rengini Sen Seç <em className="block font-normal text-primary-ink italic">Biz Fırınlayalım</em>
          </h1>
          <p className="max-w-[48ch] text-read text-body">Küçük bir atölyeden sipariş üzerine seramik. Sırı seç, parçanı gör, aynı yerden öde.</p>
        </div>
        <Shop />
      </div>
    </section>
  );
}
