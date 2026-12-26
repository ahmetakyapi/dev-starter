"use client";

import { Check } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { ArtMat } from "@/components/ui/art-mat";
import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/section-heading";
import { Sparkline } from "@/components/ui/sparkline";
import { Stat, StatGrid } from "@/components/ui/stat";
import { Nav } from "./_exhibit-shared";
import { INK_FAMILY } from "./_heroes-shared";

/** One field and one answer: the form checks the address, then the same place says what happens next. */
function DemoRequest() {
  const field = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const mail = field.current!.value.trim();
    if (!/^\S+@\S+\.\S+$/.test(mail)) {
      setError(mail ? "Bu adres eksik görünüyor, örneğin ad@sirket.com." : "Sana dönebilmemiz için e-postanı yaz.");
      field.current!.focus();
      return;
    }
    setError("");
    setSent(mail);
  }

  return (
    <div className="grid w-full max-w-md gap-2">
      {sent ? null : (
        <form noValidate className="flex w-full items-center gap-2 rounded-full bg-surface p-1.5 ring-1 ring-inset ring-line focus-within:ring-2 focus-within:ring-line-focus" onSubmit={submit}>
          <label htmlFor="band-mail" className="sr-only">İş E-Postan</label>
          <input
            ref={field}
            id="band-mail"
            type="email"
            autoComplete="email"
            placeholder="İş e-postan"
            aria-invalid={error ? true : undefined}
            aria-describedby="band-mail-note"
            onChange={() => setError("")}
            className="min-h-11 min-w-0 flex-1 bg-transparent px-3 text-base text-strong outline-none placeholder:text-muted"
          />
          <button type="submit" className="inline-flex h-11 shrink-0 items-center rounded-full bg-cta px-4 text-base font-medium text-on-brand shadow-cta outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2">
            Demo İste
          </button>
        </form>
      )}
      <p id="band-mail-note" role="status" className={error ? "px-4 text-base text-danger" : "text-base text-body"}>
        {sent ? (
          <span className="flex items-start gap-2">
            <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-success" />
            <span>
              <strong className="font-medium text-strong">Demo Talebin Alındı.</strong> Bir iş günü içinde {sent} adresine yazarız.
            </span>
          </span>
        ) : (
          error
        )}
      </p>
    </div>
  );
}

/** The middle card's one action: a real button whose result takes its place. */
function SendPayment() {
  const [sent, setSent] = useState(false);
  return (
    <div role="status" className="mt-4">
      {sent ? (
        <p className="flex h-11 items-center justify-center gap-2 text-base font-medium text-strong">
          <Check aria-hidden className="size-5 text-success" />
          Gönderildi
        </p>
      ) : (
        <button
          type="button"
          onClick={() => setSent(true)}
          className="flex h-11 w-full items-center justify-center rounded-lg bg-cta text-base font-medium text-on-brand shadow-cta outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2"
        >
          Onayla ve Gönder
        </button>
      )}
    </div>
  );
}

/* Daralan Bant */

export function BandHero() {
  return (
    <section className="relative isolate overflow-x-clip pb-24" style={INK_FAMILY}>
      <div className="mx-auto max-w-6xl px-6">
        <Nav brand="Başak" links={["Ürünler", "Kaynaklar", "Mevzuat"]} cta="Bize Ulaş" />
        <div className="grid grid-cols-1 gap-8 pt-16 pb-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="grid gap-4">
            <h1 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.02] font-medium tracking-[-0.04em] text-strong">
              <span className="block">Her Ödemeyi Taşıyan</span>
              <span className="block text-[color-mix(in_srgb,currentColor_55%,transparent)]">Tek Altyapı</span>
            </h1>
            <p className="max-w-[46ch] text-read text-body">Yurt dışına satış yapan ekipler için. Hızlı kurulur, kolay yönetilir.</p>
          </div>
          <DemoRequest />
        </div>
      </div>
      <ArtMat variant="strata" tone="earth" pad="lg" scrollInset bleed={0.07} className="mx-auto max-w-6xl" contentClassName="grid gap-4 py-6 sm:grid-cols-3 sm:items-center">
        <div className="rounded-xl bg-overlay p-4 shadow-floating">
          <StatGrid className="block"><Stat label="Gelen Ödemeler" value="₺18.400" change={4.2} changeLabel="bu hafta" /></StatGrid>
          <Sparkline values={[6, 9, 8, 11, 10, 14, 16]} title="Gelen Ödeme Eğrisi, Örnek" width={220} height={36} className="mt-3" />
        </div>
        <div className="rounded-xl bg-overlay p-5 shadow-modal sm:-my-6">
          <p className="text-small text-muted">Ödeme Gönder</p>
          <p className="mt-1 font-display text-display font-medium tracking-[-0.03em] text-strong">5.000,00 €</p>
          <p className="mt-3 text-small text-muted">Alıcıya Geçen</p>
          <p className="text-title font-medium text-strong tabular-nums">250.000,00 ₺</p>
          <SendPayment />
        </div>
        <div className="rounded-xl bg-overlay p-4 shadow-floating">
          <p className="text-small font-medium text-strong">Son Ödemeler</p>
          <ul className="mt-3 grid gap-2 text-small">
            {[
              ["Tedarikçi A.Ş.", "Bekliyor", "warning"],
              ["Lojistik Ltd.", "Gönderildi", "success"],
              ["Ajans Ortak", "Gönderildi", "success"],
            ].map(([n, s, t]) => (
              <li key={n} className="flex items-center justify-between gap-2">
                <span className="truncate text-body">{n}</span>
                <Badge tone={t as "warning" | "success"}>{s}</Badge>
              </li>
            ))}
          </ul>
        </div>
      </ArtMat>
      <p className="mt-4 px-4 text-center text-small text-muted">Tutarlar ve firma adları örnektir.</p>
      <div className="mx-auto mt-24 grid max-w-6xl gap-10 px-6">
        <Eyebrow>Neden Başak</Eyebrow>
        <h2 className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] font-medium tracking-[-0.035em] text-strong">
          <span className="block">İşin Küresel</span>
          <span className="block text-[color-mix(in_srgb,currentColor_55%,transparent)]">Ödemen de Öyle Olsun</span>
        </h2>
      </div>
    </section>
  );
}
