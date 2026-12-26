"use client";

import { Sun, Truck } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { ArtMat } from "@/components/ui/art-mat";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Money } from "@/components/ui/money";
import { NumberField } from "@/components/ui/number-field";
import { PatternBackground } from "@/components/ui/pattern-bg";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TrustLine } from "@/components/ui/trust-line";
import { Wallpaper } from "@/components/ui/wallpaper";
import { cn } from "@/lib/utils";
import { CheckoutPage } from "./_checkout";
import { LampRoom } from "./_lamp-room";
import { PhoneMenu } from "./_phone-menu";
import { BrandMark, COLORS, LampArt, PRODUCT, cartLine, type ColorId } from "./_shop";

/**
 * Landing page that sells one physical product. The buy box holds the single
 * primary action; below `lg` a bottom bar takes over once it scrolls away.
 * Buying opens the checkout example with the chosen colour and quantity.
 */

const VIEWS = [
  { id: "front", name: "Önden" },
  { id: "head", name: "Başlık Yakın Plan" },
  { id: "desk", name: "Akşam Masada" },
  { id: "size", name: "Ölçüler" },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

function Picture({ view, color, level = 65, thumb = false }: { view: ViewId; color: ColorId; level?: number; thumb?: boolean }) {
  if (view === "front") return <LampRoom color={color} level={level} />;
  /* `Wallpaper` wraps its children in an auto height box, so the lamp is layered next to it instead. */
  if (view !== "size")
    return (
      <div className="relative size-full">
        <Wallpaper scene={view === "head" ? "clouds" : "summit"} className="absolute inset-0" />
        {view === "desk" ? <div className="absolute inset-x-0 bottom-0 h-[24%] bg-on-brand/55" /> : null}
        <div className={cn("absolute", view === "head" ? "inset-0" : "inset-x-[14%] top-[14%] bottom-[9%]")}>
          <LampArt color={color} viewBox={view === "head" ? "96 66 208 150" : view === "desk" ? "40 60 320 300" : undefined} />
        </div>
      </div>
    );
  return (
    <div className="relative size-full bg-surface">
      <PatternBackground pattern="grid" size={thumb ? 8 : 32} />
      <svg aria-hidden viewBox="0 0 400 400" className="absolute inset-0 size-full">
        <svg x="0" y="0" width="400" height="400" viewBox="0 0 400 400">
          <g transform="translate(20 0) scale(0.9) translate(0 20)">
            <LampArt color={color} light={false} />
          </g>
        </svg>
        {thumb ? null : (
          <g className="stroke-line-strong text-lead" fill="none" strokeWidth="1.5">
            <path d="M346 88 V328 M338 88 H354 M338 328 H354" />
            <path d="M114 362 H286 M114 354 V370 M286 354 V370" />
            <text x="338" y="208" textAnchor="end" stroke="none" className="fill-strong font-semibold">
              32 cm
            </text>
            <text x="200" y="388" textAnchor="middle" stroke="none" className="fill-strong font-semibold">
              18 cm
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

function Gallery({ color }: { color: ColorId }) {
  const [view, setView] = useState<ViewId>("front");
  const active = VIEWS.find((item) => item.id === view) ?? VIEWS[0];
  const [level, setLevel] = useState(65);
  const lumens = level ? Math.round(20 + 4.3 * level) : 0;
  return (
    <div className="min-w-0">
      <div className="relative">
        <div role="img" aria-label={`Ada 2, ${COLORS[color].name} rengi: ${active.name}`} className={cn("relative overflow-hidden rounded-2xl ring-1 ring-line-soft", view === "front" ? "aspect-square sm:aspect-[4/3]" : "aspect-[4/3]")}>
          <Picture view={view} color={color} level={level} />
        </div>
        {view === "front" ? (
          <label className="absolute inset-x-3 bottom-3 flex min-h-12 items-center gap-3 rounded-2xl bg-horizon-dark/75 px-4 text-small text-horizon-light sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-80">
            <Sun aria-hidden className="size-4 shrink-0" />
            <span className="sr-only">Işık Şiddeti</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={level}
              onChange={(event) => setLevel(Number(event.target.value))}
              aria-valuetext={level ? `${lumens} lümen` : "Kapalı"}
              className="h-11 min-w-0 flex-1 cursor-ew-resize accent-warning-fill"
            />
            <span aria-hidden className="w-16 shrink-0 text-right tabular-nums">
              {level ? `${lumens} lm` : "Kapalı"}
            </span>
          </label>
        ) : null}
      </div>
      {view === "front" ? <p className="mt-2 text-small text-muted">Işığı sürükleyip kıs. Renk değiştikçe duvardaki yansıma da döner.</p> : null}
      <div role="group" aria-label="Ürün Görselleri" className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === view}
            aria-label={item.name}
            onClick={() => setView(item.id)}
            className="relative aspect-square overflow-hidden rounded-lg ring-1 ring-line transition-[box-shadow,scale] duration-150 active:scale-[0.97] aria-pressed:ring-2 aria-pressed:ring-primary sm:aspect-[4/3]"
          >
            <Picture view={item.id} color={color} thumb />
          </button>
        ))}
      </div>
    </div>
  );
}

const SECTIONS = [
  ["kutu", "Kutuda Ne Var"],
  ["ozellikler", "Özellikler"],
  ["sorular", "Sorular"],
] as const;

const SPECS = [
  { label: "Işık Rengi", value: "2700 K, 3500 K, 4500 K" },
  { label: "Parlaklık", value: "20-450 lümen, kademesiz" },
  { label: "Pil Süresi", value: "Kısık ışıkta 40 saat" },
  { label: "Şarj", value: "USB-C, 3 saatte dolar" },
  { label: "Ölçüler", value: "32 cm yükseklik, 18 cm başlık" },
  { label: "Ağırlık", value: "740 g" },
  { label: "Gövde", value: "Alüminyum, toz boya" },
  { label: "Su Dayanımı", value: "IP44, sıçramaya dayanır" },
];

const COMPARISON = [
  { label: "Pil Süresi", now: "40 saat", before: "24 saat" },
  { label: "Parlaklık", now: "450 lümen", before: "300 lümen" },
  { label: "Işık Rengi", now: "3 kademe", before: "Tek renk" },
  { label: "Şarj Girişi", now: "USB-C", before: "Micro USB" },
  { label: "Su Dayanımı", now: "IP44", before: "Yok" },
  { label: "Ağırlık", now: "740 g", before: "690 g" },
];

const QUESTIONS = [
  { q: "Kabloyla Takılıyken Kullanılır mı?", a: "Evet. Şarj olurken lamba yanmaya devam eder." },
  { q: "Dışarıda Bırakabilir miyim?", a: "Sıçramaya dayanır ama yağmur altında ve suyun içinde bırakma." },
  { q: "Pil Değiştirilebiliyor mu?", a: "Evet. Tabandaki iki vidayı sökünce çıkar; yedek pil ayrı satılır." },
  { q: "Kurumsal Fatura Kesiyor musunuz?", a: "Evet. Sipariş onayı e-postasını vergi bilgilerinle yanıtlaman yeterli." },
];

function BoxDrawing() {
  return (
    <svg aria-hidden viewBox="0 0 360 220" className="block w-full text-strong" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M38 92 C38 58 58 42 82 42 C106 42 126 58 126 92 Z M82 92 V170 M52 170 H112 A8 8 0 0 1 112 186 H52 A8 8 0 0 1 52 170 Z" />
      <path d="M190 100 a34 34 0 1 0 0.1 0 M190 112 a22 22 0 1 0 0.1 0 M224 134 C224 168 206 182 178 182 M178 182 h-16 v-8 h-12 v16 h12 v-8" />
      <path d="M262 112 L322 100 L338 166 L278 178 Z M270 122 L318 112" />
    </svg>
  );
}

function Band({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line-soft py-12 sm:py-16">
      <h2 id={`${id}-title`} className="text-heading font-semibold text-strong">
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function ProductPage({ initialColor = "kehribar", soldOut = [] }: { initialColor?: ColorId; soldOut?: ColorId[] }) {
  const [color, setColor] = useState<ColorId>(initialColor);
  const [quantity, setQuantity] = useState(1);
  const [checkout, setCheckout] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string>();
  const [watching, setWatching] = useState<Partial<Record<ColorId, string>>>({});
  const [away, setAway] = useState(false);
  const actionRef = useRef<HTMLDivElement>(null);
  const item = COLORS[color];
  const out = soldOut.includes(color);

  useEffect(() => {
    const node = actionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(node);
    return () => observer.disconnect();
  }, [checkout]);

  if (checkout) return <CheckoutPage lines={[cartLine(color, quantity)]} onBack={() => setCheckout(false)} />;

  function notify(event: FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setEmailError("E-posta adresini ad@alan.example biçiminde yaz.");
      actionRef.current?.querySelector("input")?.focus();
      return;
    }
    setWatching((current) => ({ ...current, [color]: email.trim() }));
  }

  function backToBuyBox() {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    actionRef.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
    actionRef.current?.querySelector("input")?.focus({ preventScroll: true });
  }

  return (
    <div className="min-h-dvh bg-page text-body">
      <header className="border-b border-line-soft">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <BrandMark />
          <nav aria-label="Sayfa Bölümleri" className="flex gap-1 max-md:hidden">
            {SECTIONS.map(([id, name]) => (
              <a key={id} href={`#${id}`} className="inline-flex min-h-11 items-center rounded-md px-3 text-base hover:bg-surface hover:text-strong">
                {name}
              </a>
            ))}
          </nav>
          <PhoneMenu links={SECTIONS.map(([id, label]) => ({ label, href: `#${id}` }))} className="-mr-3 md:hidden" />
        </div>
      </header>

      <main className={cn("mx-auto max-w-6xl px-4 sm:px-6", "max-lg:pb-20")}>
        <div className="grid gap-8 py-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-12">
          <Gallery color={color} />

          <div className="grid min-w-0 content-start md:max-lg:grid-cols-2 md:max-lg:items-start md:max-lg:gap-x-10 lg:sticky lg:top-6">
            <div>
            <h1 className="text-display font-semibold text-strong">{PRODUCT}</h1>
            <p className="mt-3 text-read">Kablosuz, dokunmayla kısılan bir ışık. Masadan balkona elinde taşırsın.</p>
            <p className="mt-5 text-heading" aria-live="polite">
              <Money value={item.price} />
            </p>
            <p className="text-small text-muted">KDV dahil</p>
            </div>

            <div className="min-w-0">

            <div className="mt-6 md:max-lg:mt-0">
              <p className="mb-2 text-small font-semibold text-strong">Renk</p>
              <SegmentedControl
                aria-label="Renk"
                value={color}
                onValueChange={setColor}
                options={(Object.keys(COLORS) as ColorId[]).map((id) => ({
                  value: id,
                  label: (
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden className={cn("size-3 rounded-full", COLORS[id].dot)} />
                      {COLORS[id].name}
                    </span>
                  ),
                }))}
              />
            </div>

            <div ref={actionRef} className="mt-5">
              {out ? (
                <>
                  <p className="text-base font-semibold text-strong">{item.name} rengi şu an tükendi</p>
                  {watching[color] ? (
                    <p role="status" className="mt-2 text-base break-words">
                      Stok gelince {watching[color]} adresine yazacağız.
                    </p>
                  ) : (
                    <form onSubmit={notify} noValidate className="mt-3 grid gap-3">
                      <Input
                        label="E-posta"
                        type="email"
                        autoComplete="email"
                        value={email}
                        error={emailError}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          setEmailError(undefined);
                        }}
                      />
                      <Button type="submit" size="lg" className="sm:justify-self-start">
                        Gelince Haber Ver
                      </Button>
                    </form>
                  )}
                </>
              ) : (
                <>
                  <NumberField label="Adet" value={quantity} onValueChange={(value) => setQuantity(value ?? 1)} min={1} max={5} className="max-w-40" />
                  <p role="status" className="mt-5 flex items-start gap-2.5 text-base text-strong">
                    <Truck aria-hidden className="mt-0.5 size-4 shrink-0 text-muted" />
                    <span className="min-h-11 sm:min-h-0">{item.dispatch}. ₺2.000 üzeri kargo ücretsiz.</span>
                  </p>
                  <Button size="lg" className="mt-4 max-sm:w-full sm:min-w-48" onClick={() => setCheckout(true)}>
                    Satın Al
                  </Button>
                </>
              )}
            </div>
            <TrustLine align="start" className="mt-5" items={["30 gün içinde iade", "2 yıl garanti"]} />
            </div>
          </div>
        </div>

        <Band id="kutu" title="Kutuda Ne Var">
          <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-12">
            <ArtMat variant="grid" pad="md">
              <div className="rounded-xl bg-overlay p-4 sm:p-6">
                <BoxDrawing />
              </div>
            </ArtMat>
            <ul className="divide-y divide-line-soft text-read">
              {[
                ["Ada 2 Lamba", "Pili takılı ve yarı dolu gelir"],
                ["Örgülü USB-C Kablo", "1,5 metre; adaptör kutuda yok"],
                ["Temizlik Bezi", "Toz boyayı çizmeyen mikrofiber"],
              ].map(([name, note]) => (
                <li key={name} className="py-3">
                  <span className="block font-semibold text-strong">{name}</span>
                  <span className="block text-base">{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </Band>

        <Band id="ozellikler" title="Teknik Özellikler">
          <div className="grid gap-x-12 md:grid-cols-2">
            <KeyValueList items={SPECS.slice(0, 4)} />
            <KeyValueList items={SPECS.slice(4)} />
          </div>
        </Band>

        <Band id="karsilastirma" title="Önceki Modelle Karşılaştırma">
          <DataTable
            caption="Ada 2 ile ilk Ada modelinin farkları"
            rows={COMPARISON}
            rowKey={(row) => row.label}
            rowHeader="label"
            minWidth="18rem"
            on="page"
            columns={[
              { key: "label", header: "Özellik", render: (row) => row.label },
              { key: "now", header: "Ada 2", render: (row) => <span className="font-semibold text-strong">{row.now}</span> },
              { key: "before", header: "İlk Ada", render: (row) => row.before },
            ]}
          />
        </Band>

        <Band id="bakim" title="Bakım ve İade">
          <div className="grid gap-8 text-read md:grid-cols-2 md:gap-12">
            <div>
              <h3 className="font-semibold text-strong">Bakım</h3>
              <p className="mt-2">Kuru ya da hafif nemli bezle sil. Aşındırıcı temizleyici kullanma. Uzun süre kaldıracaksan pili yarı dolu bırak.</p>
            </div>
            <div>
              <h3 className="font-semibold text-strong">İade</h3>
              <p className="mt-2">Teslimden sonra 30 gün içinde kutusuyla geri gönderebilirsin. Ücret, ürün bize ulaştıktan sonra aynı karta döner.</p>
            </div>
          </div>
        </Band>

        <Band id="sorular" title="Sorular">
          <Accordion>
            {QUESTIONS.map((entry) => (
              <AccordionItem key={entry.q} title={entry.q}>
                {entry.a}
              </AccordionItem>
            ))}
          </Accordion>
        </Band>

        <footer className="border-t border-line-soft py-8 text-small text-muted">Kandil Atölye kurgusal bir markadır; ürün bilgileri örnek veridir.</footer>
      </main>

      <div
        inert={!away}
        className={cn(
          "fixed inset-x-0 bottom-0 z-20 border-t border-line bg-page px-4 py-3 transition-[translate,opacity] duration-200 motion-reduce:transition-none lg:hidden",
          away ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <p className="min-w-0">
            <span className="block text-read">
              <Money value={out ? item.price : item.price * quantity} />
            </span>
            <span className="block truncate text-small text-muted">
              {item.name} · {out ? "Tükendi" : `${quantity} adet`}
            </span>
          </p>
          {out ? (
            <Button size="lg" onClick={backToBuyBox}>
              Haber Ver
            </Button>
          ) : (
            <Button size="lg" onClick={() => setCheckout(true)}>
              Satın Al
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
