"use client";

import { ArrowLeft, Check, ChevronDown, CreditCard, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { BannerAlert } from "@/components/ui/banner-alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Money } from "@/components/ui/money";
import { OptionCards } from "@/components/ui/option-cards";
import { PhoneField } from "@/components/ui/phone-field";
import { normalizeTr } from "@/components/ui/search-field";
import { Skeleton } from "@/components/ui/skeleton";
import { StatefulButton } from "@/components/ui/stateful-button";
import { TrustLine } from "@/components/ui/trust-line";
import { cn } from "@/lib/utils";
import { DELIVERY, DeliveryWeek, LampRoom, PaidScene } from "./_checkout-art";
import { PayCard, type CardSpot } from "./_checkout-card";
import { BrandMark, COLORS, FREE_SHIPPING_FROM, LampArt, cartLine, lira, type CartLine } from "./_shop";

/**
 * Single page checkout: form on the left, sticky order summary on the right.
 * Below `lg` the summary is a closed row on top that keeps the total visible.
 * No site menu. A card ending in 0002 is declined (sample rule).
 */

export type CheckoutForm = {
  email: string;
  phone: string;
  fullName: string;
  address: string;
  city: string;
  district: string;
  zip: string;
  card: string;
  expiry: string;
  cvc: string;
  cardName: string;
};

const BLANK: CheckoutForm = { email: "", phone: "", fullName: "", address: "", city: "", district: "", zip: "", card: "", expiry: "", cvc: "", cardName: "" };

export const SAMPLE_FORM: CheckoutForm = {
  email: "deniz.aksoy@ornek.example",
  phone: "+905321234567",
  fullName: "Deniz Aksoy",
  address: "Çınar Mahallesi, Lale Sokak No: 12, Daire 5",
  city: "İzmir",
  district: "Karşıyaka",
  zip: "35580",
  card: "4242 4242 4242 4242",
  expiry: "12/29",
  cvc: "123",
  cardName: "Deniz Aksoy",
};

const CITIES =
  "Adana Adıyaman Afyonkarahisar Ağrı Aksaray Amasya Ankara Antalya Ardahan Artvin Aydın Balıkesir Bartın Batman Bayburt Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Düzce Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Iğdır Isparta İstanbul İzmir Kahramanmaraş Karabük Karaman Kars Kastamonu Kayseri Kırıkkale Kırklareli Kırşehir Kilis Kocaeli Konya Kütahya Malatya Manisa Mardin Mersin Muğla Muş Nevşehir Niğde Ordu Osmaniye Rize Sakarya Samsun Siirt Sinop Sivas Şanlıurfa Şırnak Tekirdağ Tokat Trabzon Tunceli Uşak Van Yalova Yozgat Zonguldak".split(" ");

const digits = (value: string) => value.replace(/\D/g, "");
/** The province's proper name for any casing, with or without Turkish letters ("mugla", "Izmir"). */
const cityKey = (value: string) => normalizeTr(value.trim(), { fold: true });
const sameCity = (value: string) => CITIES.find((city) => cityKey(city) === cityKey(value));

function luhn(number: string) {
  let sum = 0;
  for (let i = 0; i < number.length; i += 1) {
    let n = Number(number[number.length - 1 - i]);
    if (i % 2 === 1) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return sum % 10 === 0;
}

function expiryError(value: string) {
  const [month, year] = value.split("/").map(Number);
  if (digits(value).length !== 4 || month < 1 || month > 12) return "Ay ve yılı AA/YY biçiminde yaz.";
  return new Date(2000 + year, month, 1) <= new Date() ? "Kartın süresi dolmuş." : undefined;
}

const RULES: Record<keyof CheckoutForm, (value: string) => string | undefined> = {
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? undefined : "E-posta adresini ad@alan.example biçiminde yaz."),
  phone: (v) => (digits(v).length >= 12 ? undefined : "Telefon numaranı eksiksiz yaz."),
  fullName: (v) => (v.trim().split(/\s+/).length >= 2 ? undefined : "Adını ve soyadını yaz."),
  address: (v) => (v.trim().length >= 10 ? undefined : "Mahalle, sokak ve kapı numarasını yaz."),
  city: (v) => (sameCity(v) ? undefined : "Listeden bir il seç."),
  district: (v) => (v.trim() ? undefined : "İlçeni yaz."),
  zip: (v) => (digits(v).length === 5 ? undefined : "Posta kodu 5 rakam olmalı."),
  card: (v) => (digits(v).length === 16 && luhn(digits(v)) ? undefined : "Kart numarasını kontrol et."),
  expiry: expiryError,
  cvc: (v) => (digits(v).length === 3 ? undefined : "Kartın arkasındaki 3 rakamı yaz."),
  cardName: (v) => (v.trim() ? undefined : "Kartın üzerindeki adı yaz."),
};

const groupCard = (value: string) => digits(value).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
const groupExpiry = (value: string) => {
  const d = digits(value).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

/**
 * Formats while typing and keeps the caret after the same digit. Deleting only a
 * separator removes the neighbouring digit, otherwise the field would stick.
 */
function reformat(event: ChangeEvent<HTMLInputElement>, previous: string, format: (value: string) => string) {
  const input = event.currentTarget;
  const raw = input.value;
  const caret = input.selectionStart ?? raw.length;
  const kind = (event.nativeEvent as InputEvent).inputType;
  let before = digits(raw.slice(0, caret)).length;
  let next = digits(raw);
  if (kind?.startsWith("delete") && next === digits(previous) && raw.length < previous.length) {
    const at = kind === "deleteContentForward" ? before : before - 1;
    next = next.slice(0, at) + next.slice(at + 1);
    before = Math.max(0, at);
  }
  const text = format(next);
  let position = 0;
  for (let seen = 0; position < text.length && seen < before; position += 1) if (/\d/.test(text[position])) seen += 1;
  input.value = text;
  input.setSelectionRange(position, position);
  return text;
}

const SHIPPING = [
  { value: "standart", name: "Standart Teslimat", time: "2-4 iş günü", price: 49 },
  { value: "hizli", name: "Hızlı Teslimat", time: "Ertesi iş günü", price: 99 },
];

export type CheckoutPhase = "form" | "processing" | "declined" | "success";

export function CheckoutPage({
  lines: initialLines = [cartLine("kehribar", 1)],
  initial,
  initialPhase = "form",
  showErrors = false,
  calculating = false,
  onBack,
}: {
  lines?: CartLine[];
  initial?: Partial<CheckoutForm>;
  initialPhase?: CheckoutPhase;
  /** Opens as if the form had been submitted with these values. */
  showErrors?: boolean;
  /** Keeps the shipping price in its loading state. */
  calculating?: boolean;
  onBack?: () => void;
}) {
  const [lines, setLines] = useState(initialLines);
  // Without a host page the sample carries its own product view to go back to.
  const [browsing, setBrowsing] = useState(false);
  const back = onBack ?? (() => setBrowsing(true));
  const [form, setForm] = useState<CheckoutForm>({ ...BLANK, ...initial });
  const [touched, setTouched] = useState<Partial<Record<keyof CheckoutForm, boolean>>>({});
  const [submitted, setSubmitted] = useState(showErrors);
  const [attempt, setAttempt] = useState(0);
  const [phase, setPhase] = useState<CheckoutPhase>(initialPhase);
  const [method, setMethod] = useState("standart");
  const [quoted, setQuoted] = useState(() => (calculating ? "" : (sameCity(initial?.city ?? "") ?? "")));
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [spot, setSpot] = useState<CardSpot>(null);
  const [turned, setTurned] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const busy = useRef(false);
  const paid = useRef(false);

  const city = sameCity(form.city);
  const shippingState = calculating ? "calculating" : !city ? "waiting" : quoted === city ? "ready" : "calculating";

  useEffect(() => {
    if (calculating || !city || quoted === city) return;
    const id = window.setTimeout(() => setQuoted(city), 900);
    return () => window.clearTimeout(id);
  }, [calculating, city, quoted]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (attempt) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempt]);

  useEffect(() => {
    if (!paid.current) return;
    if (phase === "declined") alertRef.current?.focus();
    if (phase === "success") doneRef.current?.focus();
  }, [phase]);

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const free = subtotal >= FREE_SHIPPING_FROM;
  const options = SHIPPING.map((option) => ({ ...option, price: free && option.value === "standart" ? 0 : option.price }));
  const picked = options.find((option) => option.value === method) ?? options[0];
  const fee = shippingState === "ready" ? picked.price : null;
  const total = subtotal + (fee ?? 0);

  // The four parts of the order; each finished one brightens the lamp.
  const parts = [
    { label: "İletişim", done: !RULES.email(form.email) && !RULES.phone(form.phone) },
    { label: "Adres", done: (["fullName", "address", "city", "district", "zip"] as const).every((key) => !RULES[key](form[key])) },
    { label: "Teslimat", done: shippingState === "ready" },
    { label: "Kart", done: (["card", "expiry", "cvc", "cardName"] as const).every((key) => !RULES[key](form[key])) },
  ];
  const level = parts.filter((part) => part.done).length / parts.length;
  const lampColor = lines[0]?.color ?? "kehribar";
  const spotProps = (key: Exclude<CardSpot, null>) => ({
    onFocus: () => {
      setSpot(key);
      setTurned(key === "cvc");
    },
  });

  const errorOf = (key: keyof CheckoutForm) => (submitted || (touched[key] && form[key]) ? RULES[key](form[key]) : undefined);
  const set = (key: keyof CheckoutForm, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const field = (key: keyof CheckoutForm) => ({
    name: key,
    value: form[key],
    error: errorOf(key),
    onChange: (event: ChangeEvent<HTMLInputElement>) => set(key, event.target.value),
    onBlur: () => setTouched((current) => ({ ...current, [key]: true })),
  });
  const formatted = (key: "card" | "expiry", format: (value: string) => string) => ({
    ...field(key),
    onChange: (event: ChangeEvent<HTMLInputElement>) => set(key, reformat(event, form[key], format)),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (busy.current || phase === "processing") return;
    setSubmitted(true);
    const invalid = (Object.keys(RULES) as (keyof CheckoutForm)[]).some((key) => RULES[key](form[key]));
    if (invalid) return setAttempt((n) => n + 1);
    if (shippingState !== "ready") return;
    busy.current = true;
    setPhase("processing");
    timer.current = window.setTimeout(() => {
      busy.current = false;
      paid.current = true;
      setPhase(digits(form.card).endsWith("0002") ? "declined" : "success");
    }, 1400);
  }

  const header = (
    <header className="border-b border-line-soft">
      <div className="mx-auto flex min-h-16 w-full max-w-[66rem] items-center justify-between gap-3 px-4 sm:px-6">
        <BrandMark />
        {browsing ? null : (
          <Button variant="ghost" onClick={back}>
            <ArrowLeft aria-hidden />
            <span className="max-[24rem]:sr-only">Alışverişe Dön</span>
          </Button>
        )}
      </div>
    </header>
  );

  if (browsing) {
    return (
      <div className="min-h-dvh bg-page text-body">
        {header}
        <main className="mx-auto grid max-w-3xl items-center gap-6 px-4 py-10 sm:grid-cols-2">
          <div className="rounded-xl bg-surface p-4">
            <LampArt color="kehribar" light={false} />
          </div>
          <div>
            <h1 className="text-heading font-semibold text-strong">Kavis Masa Lambası</h1>
            <p className="mt-2 text-read">Kehribar gövde, kısılabilir sıcak ışık. 2 yıl garanti.</p>
            <p className="mt-4 text-title font-semibold text-strong">{lira(cartLine("kehribar", 1).price)}</p>
            <Button
              size="lg"
              className="mt-5 max-sm:w-full"
              onClick={() => {
                if (phase === "success" || lines.length === 0) {
                  setLines([cartLine("kehribar", 1)]);
                  setPhase("form");
                  setSubmitted(false);
                  setForm((current) => ({ ...current, card: "", expiry: "", cvc: "" }));
                }
                setBrowsing(false);
              }}
            >
              {lines.length && phase !== "success" ? "Ödemeye Dön" : "Sepete Ekle"}
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="min-h-dvh bg-page text-body">
        {header}
        <main className="mx-auto max-w-md px-4 py-10">
          <EmptyState
            variant="scene"
            titleAs="h1"
            scene={<LampArt color="kehribar" light={false} />}
            title="Sepetin Boş"
            hint="Ödeme adımına geçmek için sepete bir ürün ekle."
            action={
              <Button size="lg" className="mt-5" onClick={back}>
                Lambayı İncele
              </Button>
            }
          />
        </main>
      </div>
    );
  }

  if (phase === "success") {
    const window_ = DELIVERY[method as keyof typeof DELIVERY];
    return (
      <div className="min-h-dvh bg-page text-body">
        {header}
        <main className="mx-auto grid max-w-[66rem] items-start gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-2 lg:gap-14 max-lg:max-w-lg">
          <div>
            <PaidScene color={lampColor} />
            <div className="mt-5">
              <p className="mb-2 text-base">
                Lamban <strong className="font-semibold text-strong">{window_.label}</strong> tarihinde kapında olacak.
              </p>
              <DeliveryWeek method={method as keyof typeof DELIVERY} />
            </div>
          </div>
          <div>
            <h1 ref={doneRef} tabIndex={-1} className="text-heading font-semibold text-strong">
              Siparişin Alındı
            </h1>
            <p className="mt-2 text-read break-words">Makbuz {form.email || "e-posta"} adresine gönderildi.</p>
            <div className="mt-6 rounded-xl bg-surface p-5">
              <LineList lines={lines} />
              <div className="mt-4 border-t border-line pt-2">
                <KeyValueList
                  layout="stacked"
                  items={[
                    { label: "Sipariş Numarası", value: "KA-20418", mono: true },
                    { label: "Teslimat", value: `${picked.name}, ${picked.time}` },
                    { label: "Adres", value: `${form.address}, ${form.district} / ${city ?? form.city}` },
                    { label: "Kart", value: `•••• ${digits(form.card).slice(-4)}` },
                    { label: "Ödenen Tutar", value: <Money value={total} /> },
                  ]}
                />
              </div>
            </div>
            <Button size="lg" className="mt-6 max-sm:w-full" onClick={back}>
              Alışverişe Dön
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const processing = phase === "processing";

  return (
    <div className="min-h-dvh bg-page text-body">
      {header}
      <main className="mx-auto grid w-full max-w-[66rem] gap-x-14 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_23.75rem] max-lg:max-w-[40rem]">
        <aside aria-label="Sipariş Özeti" className="min-w-0 lg:order-2 lg:sticky lg:top-6 lg:self-start lg:pt-8 max-lg:-mx-4 max-lg:border-b max-lg:border-line-soft max-lg:bg-surface max-lg:px-4 sm:max-lg:-mx-6 sm:max-lg:px-6">
          <button
            type="button"
            aria-expanded={summaryOpen}
            aria-controls="order-summary"
            onClick={() => setSummaryOpen((open) => !open)}
            className="flex min-h-14 w-full items-center gap-2 text-base font-semibold text-strong lg:hidden"
          >
            <ShoppingBag aria-hidden className="size-4 shrink-0" />
            Sipariş Özeti
            <ChevronDown aria-hidden className={cn("size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none", summaryOpen && "rotate-180")} />
            <span className="ml-auto text-read">
              <Money value={total} />
            </span>
          </button>
          <div id="order-summary" className={cn("lg:block lg:rounded-xl lg:bg-surface lg:p-5 max-lg:pb-4", !summaryOpen && "max-lg:hidden")}>
            <h2 className="text-read font-semibold text-strong max-lg:sr-only">Sipariş Özeti</h2>
            <div className="mt-3 max-lg:hidden">
              <LampRoom color={lampColor} level={level} className="h-44 w-full" />
              <ol aria-label="Sipariş Adımları" className="mt-2 flex justify-between gap-1">
                {parts.map((part) => (
                  <li key={part.label} className={cn("flex items-center gap-1 text-small transition-colors duration-300", part.done ? "font-semibold text-strong" : "text-muted")}>
                    <span aria-hidden className={cn("grid size-4 place-items-center rounded-full transition-colors duration-300", part.done ? "bg-success text-on-primary" : "ring-1 ring-line-strong")}>
                      {part.done ? <Check className="size-3" strokeWidth={3} /> : null}
                    </span>
                    {part.label}
                    <span className="sr-only">{part.done ? " tamam" : " eksik"}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="lg:mt-4">
              <LineList lines={lines} />
            </div>
            <dl className="mt-4 grid gap-2 border-t border-line pt-4 text-base" aria-busy={shippingState === "calculating"}>
              <div className="flex justify-between gap-4">
                <dt>Ara Toplam</dt>
                <dd>
                  <Money value={subtotal} />
                </dd>
              </div>
              <div className="flex min-h-6 justify-between gap-4">
                <dt>Kargo</dt>
                <dd className="text-right">
                  {shippingState === "calculating" ? (
                    <>
                      <Skeleton className="h-4 w-16" />
                      <span className="sr-only">Kargo ücreti hesaplanıyor</span>
                    </>
                  ) : fee === null ? (
                    <span className="text-muted">İl seçince hesaplanır</span>
                  ) : fee === 0 ? (
                    <span className="font-semibold text-success">Ücretsiz</span>
                  ) : (
                    <Money value={fee} />
                  )}
                </dd>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-line pt-3">
                <dt className="font-semibold text-strong">Toplam</dt>
                <dd className="text-title">
                  <Money value={total} />
                </dd>
              </div>
            </dl>
            <p className="mt-1 text-small text-muted">Fiyatlara KDV dahildir.</p>
          </div>
        </aside>

        <form ref={formRef} onSubmit={submit} noValidate className="min-w-0 pt-8 lg:order-1">
          <h1 className="text-heading font-semibold text-strong">Ödeme</h1>
          {phase === "declined" ? (
            <div ref={alertRef} tabIndex={-1} className="mt-4 rounded-lg">
              <BannerAlert
                tone="danger"
                announce
                title="Kartın Onaylanmadı"
                description="Bankan ödemeyi reddetti ve tutar çekilmedi. Bilgilerin duruyor: kartı kontrol et ya da başka bir kart dene."
              />
            </div>
          ) : null}

          <fieldset disabled={processing} className="min-w-0">
            <Section title="İletişim">
              <Input label="E-posta" type="email" autoComplete="email" inputMode="email" spellCheck={false} {...field("email")} />
              <PhoneField label="Telefon" countries={["TR"]} name="phone" value={form.phone} error={submitted ? RULES.phone(form.phone) : undefined} onValueChange={(phone) => set("phone", phone.e164)} />
            </Section>

            <Section title="Teslimat Adresi">
              <Input label="Ad Soyad" autoComplete="name" {...field("fullName")} />
              <Input label="Açık Adres" autoComplete="street-address" {...field("address")} />
              <div className="grid grid-cols-2 items-start gap-4 sm:grid-cols-[1fr_1fr_8rem]">
                <Input
                  label="İl"
                  autoComplete="address-level1"
                  list="checkout-cities"
                  {...field("city")}
                  onBlur={() => {
                    setTouched((current) => ({ ...current, city: true }));
                    if (city) set("city", city);
                  }}
                />
                <Input label="İlçe" autoComplete="address-level2" {...field("district")} />
                <Input className="max-sm:col-span-2" label="Posta Kodu" autoComplete="postal-code" inputMode="numeric" maxLength={5} {...field("zip")} onChange={(event) => set("zip", digits(event.target.value).slice(0, 5))} />
              </div>
              <datalist id="checkout-cities">
                {CITIES.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </Section>

            <Section title="Teslimat">
              {shippingState === "ready" ? (
                <OptionCards
                  legend="Teslimat Seçeneği"
                  hideLegend
                  name="shipping"
                  value={method}
                  onValueChange={setMethod}
                  options={options.map((option) => ({
                    value: option.value,
                    title: option.name,
                    description: `${DELIVERY[option.value as keyof typeof DELIVERY].label} · ${option.price ? lira(option.price) : "Ücretsiz"}`,
                  }))}
                />
              ) : (
                <p role="status" className="text-base text-muted">
                  {shippingState === "calculating" ? "Kargo seçenekleri hesaplanıyor…" : "İlini seçince teslimat seçenekleri burada görünür."}
                </p>
              )}
              {shippingState === "ready" ? <DeliveryWeek method={method as keyof typeof DELIVERY} /> : null}
            </Section>

            <Section title="Kart Bilgileri">
              <div className="@container">
                <PayCard
                  number={form.card}
                  expiry={form.expiry}
                  cvc={form.cvc}
                  name={form.cardName}
                  spot={spot}
                  declined={phase === "declined"}
                  flipped={turned}
                  onFlip={() => setTurned((value) => !value)}
                />
              </div>
              <Input label="Kart Numarası" autoComplete="cc-number" inputMode="numeric" leadingIcon={CreditCard} {...formatted("card", groupCard)} {...spotProps("card")} />
              <div className="grid grid-cols-2 items-start gap-4">
                <Input label="Son Kullanma" placeholder="AA/YY" autoComplete="cc-exp" inputMode="numeric" {...formatted("expiry", groupExpiry)} {...spotProps("expiry")} />
                <Input label="CVC" autoComplete="cc-csc" inputMode="numeric" maxLength={3} {...field("cvc")} onChange={(event) => set("cvc", digits(event.target.value).slice(0, 3))} {...spotProps("cvc")} />
              </div>
              <Input label="Kart Üzerindeki Ad" autoComplete="cc-name" {...field("cardName")} {...spotProps("cardName")} />
            </Section>
          </fieldset>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base">
              Kartından çekilecek: <strong className="font-semibold text-strong tabular-nums">{lira(total)}</strong>
              {fee === null ? " + kargo" : ""}
            </p>
            <StatefulButton type="submit" status={processing ? "loading" : "idle"} aria-disabled={shippingState === "calculating" || undefined} loadingLabel="Ödeme Alınıyor" className="min-h-12 px-6 max-sm:w-full">
              Siparişi Tamamla
            </StatefulButton>
          </div>
          <TrustLine className="mt-4 sm:mr-0 sm:justify-end" items={["30 gün içinde iade", "2 yıl garanti"]} />
        </form>
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 grid gap-4">
      <h2 className="text-read font-semibold text-strong">{title}</h2>
      {children}
    </section>
  );
}

function LineList({ lines }: { lines: CartLine[] }) {
  return (
    <ul className="grid gap-3">
      {lines.map((line) => (
        <li key={line.id} className="flex items-center gap-3">
          <span className="size-14 shrink-0 rounded-md bg-overlay p-1 ring-1 ring-line-soft">
            <LampArt color={line.color} light={false} viewBox="70 60 260 300" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base font-medium break-words text-strong">{line.name}</span>
            <span className="block text-small text-muted">
              {COLORS[line.color].name} · {line.quantity} adet
            </span>
          </span>
          <span className="shrink-0 text-base">
            <Money value={line.price * line.quantity} />
          </span>
        </li>
      ))}
    </ul>
  );
}
