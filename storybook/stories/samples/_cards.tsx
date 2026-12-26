"use client";

import { ArrowUp, Check, Sparkles, Ticket } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { DigitRoll } from "@/components/ui/digit-roll";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Eyebrow } from "@/components/ui/section-heading";
import { Wallpaper } from "@/components/ui/wallpaper";
import { cn } from "@/lib/utils";
import { AREAS, AreaArt, EnergyCurve, FieldView, RoadFrame, type Area } from "./_card-art";

/**
 * Card showcase for a made-up research lab (Kuzey Lab): seven cards, each with
 * its own drawn subject and one small control that changes the drawing.
 * Numbers are samples.
 */

const CARD = "relative isolate flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] bg-overlay shadow-raised ring-1 ring-inset ring-line-soft";
/** A card button that opens what it promises in a dialog. */
function ReadMore({ label, title, paragraphs, className }: { label: string; title: string; paragraphs: readonly string[]; className: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      <Dialog open={open} onOpenChange={setOpen} size="md" title={title}>
        <div className="grid gap-3 text-base text-body">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Dialog>
    </>
  );
}

const CTA_BTN = "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-cta px-5 text-base font-medium text-on-brand shadow-cta outline-none transition-[translate] hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2";
const RANGE = "h-11 w-full cursor-grab accent-[var(--primary)] active:cursor-grabbing";
const STAGE = "overflow-hidden rounded-2xl";

/* 1 — Büyük Resim: one slider walks from the valley down to a single leaf. */
export function BigPictureCard() {
  const [level, setLevel] = useState(0);
  const names = ["Vadi", "Tarla", "Yaprak"];
  return (
    <article className={cn(CARD, "gap-4 p-6")}>
      <h3 className="text-title text-body">
        Büyük Resmi <b className="font-semibold text-strong">Gör</b>
      </h3>
      <div className={cn(STAGE, "aspect-[3/2]")}>
        <FieldView level={level} />
      </div>
      <label className="grid">
        <span className="flex justify-between text-small text-muted">
          <span>Yaklaşmak İçin Kaydır</span>
          <span className="font-medium text-strong">{names[level]}</span>
        </span>
        <input type="range" min={0} max={2} value={level} aria-valuetext={names[level]} onChange={(e) => setLevel(Number(e.currentTarget.value))} className={RANGE} />
      </label>
      <p className="text-base text-muted">Uydudan yaprağa: hastalığı tarlanın hangi köşesinde başladığında yakalıyoruz.</p>
      <div className="mt-auto grid">
        <ReadMore
          label="Devamını Oku"
          title="Büyük Resmi Gör"
          className={CTA_BTN}
          paragraphs={["Uydu görüntüsü önce şüpheli tarlayı işaretliyor.", "Ardından tarladaki sıralar taranıyor, rengi dönen küme ayrılıyor.", "Son adımda tek yaprağın lekesi sayılıp yayılma oranı ölçülüyor. Sayılar örnektir."]}
        />
      </div>
    </article>
  );
}

/* 2 — Four research areas, the chosen one drawn large. */
export function FrontierCard() {
  const [area, setArea] = useState<Area>("Model");
  const notes: Record<Area, string> = {
    "Görsel Veri": "Milyarlarca karenin içinden işe yarayan parçayı buluyoruz.",
    Model: "Küçük modellerin uzun belgede nerede zorlandığını ölçüyoruz.",
    Dünya: "Dört sahada kurduğumuz istasyonlardan veri topluyoruz.",
    Ses: "Makine sesinden arızayı durmadan önce duyuyoruz.",
  };
  return (
    <article className={cn(CARD, "gap-4 p-6")}>
      <Eyebrow line="none" upper={false} className="font-sans text-base tracking-normal text-strong">
        Araştırma Sahaya İniyor
      </Eyebrow>
      <div className={cn(STAGE, "min-h-52 flex-1 bg-surface p-4")}>
        <AreaArt area={area} />
      </div>
      <div role="group" aria-label="Araştırma Alanları" className="grid grid-cols-2 gap-2">
        {AREAS.map((name) => (
          <button key={name} type="button" aria-pressed={name === area} onClick={() => setArea(name)} className="h-11 rounded-xl px-2 text-base font-medium text-body ring-1 ring-inset ring-line outline-none transition-colors hover:bg-surface aria-pressed:bg-primary-wash aria-pressed:text-primary-ink aria-pressed:ring-primary focus-visible:ring-2 focus-visible:ring-line-focus">
            {name}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="min-h-12 text-base text-muted">{notes[area]}</p>
    </article>
  );
}

/* 3 — Impact: the same frame raw and labelled. */
export function ImpactCard() {
  const [view, setView] = useState<"raw" | "tagged">("tagged");
  return (
    <article className={cn(CARD, "gap-4 p-6")}>
      <Eyebrow line="none" upper={false} className="font-sans text-base tracking-normal text-strong">
        Etki
      </Eyebrow>
      <div className={cn(STAGE, "aspect-[4/3]")}>
        <RoadFrame labelled={view === "tagged"} />
      </div>
      <SegmentedControl aria-label="Kare Görünümü" options={[{ value: "raw", label: "Ham Kare" }, { value: "tagged", label: "Etiketli" }]} value={view} onValueChange={setView} />
      <dl className="grid grid-cols-3 gap-2">
        {[["1,3 Milyar", "kare işlendi"], ["12 Milyon", "etiket üretildi"], ["1,5 sn", "ortalama yanıt"]].map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-small text-muted">{label}</dt>
            <dd className="text-read font-semibold text-strong tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto grid">
        <ReadMore
          label="Çalışmayı İncele"
          title="Kuzey Lab Çalışması"
          className={CTA_BTN}
          paragraphs={["1,3 milyar video karesi 12 milyon etikete indirildi.", "Etiketleme önce otomatik yapılıyor, güveni düşük kareler insana gidiyor.", "Kurulum iki haftada tamamlandı. Sayılar örnektir."]}
        />
      </div>
    </article>
  );
}

/* 4 — Sixteen jobs as tiles: what is still waiting on the old and the new setup. */
export function NotchGridCard() {
  const [setup, setSetup] = useState<"old" | "new">("new");
  const waiting = setup === "old" ? 13 : 2;
  return (
    <article className={cn(CARD, "min-h-[30rem] justify-between gap-6 bg-surface p-6")}>
      <p className="max-w-[24ch] text-title text-strong">
        <span className="text-muted">Altyapıyı yeniledik,</span> bekleyen işler artık daha kısa sürede bitiyor.
      </p>
      <div role="img" aria-label={`16 işten ${waiting} tanesi sırada bekliyor`} className="grid grid-cols-4 gap-1.5">
        {Array.from({ length: 16 }, (_, i) => {
          const done = i < 16 - waiting;
          return (
            <span key={i} style={{ transitionDelay: `${i * 30}ms` }} className={cn("grid aspect-square place-items-center transition-colors duration-300 motion-reduce:transition-none", i % 3 === 0 ? "rounded-[1.5rem_0.4rem]" : i % 3 === 1 ? "rounded-[0.4rem_1.5rem]" : "rounded-2xl", done ? "bg-primary text-on-primary" : "bg-overlay ring-1 ring-inset ring-line")}>
              {done ? <Check aria-hidden className="size-4" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-line-strong" />}
            </span>
          );
        })}
      </div>
      <div className="grid gap-3">
        <p className="flex items-baseline gap-2">
          <DigitRoll value={setup === "old" ? 38 : 6} className="text-display font-medium text-strong" />
          <span className="text-base text-muted">dakika, kuyruğun bitiş süresi (örnek)</span>
        </p>
        <SegmentedControl aria-label="Altyapı" options={[{ value: "old", label: "Eski Altyapı" }, { value: "new", label: "Yeni Altyapı" }]} value={setup} onValueChange={setSetup} />
        <p className="flex items-center gap-1.5 text-small font-bold tracking-tight text-strong">
          <Sparkles aria-hidden className="size-4" />
          KUZEY LAB
        </p>
      </div>
    </article>
  );
}

/* 5 — A small simulation you can steer: the curve and its lowest point follow the coupling. */
export function ThinkingCard() {
  const [coupling, setCoupling] = useState(4);
  return (
    <article className={cn(CARD, "bg-cta p-1.5")}>
      <div className="grid gap-1 px-5 pt-4 pb-5">
        <p className="flex items-center gap-2 text-base font-medium text-on-brand">
          <Sparkles aria-hidden className="size-4" />
          Hamilton Simülasyonu
        </p>
        <p className="text-small text-on-brand">Etkileşimi değiştir, en düşük enerji noktasını gör.</p>
      </div>
      <div className="grid flex-1 content-between gap-3 rounded-[1.3rem] bg-overlay p-5">
        <EnergyCurve coupling={coupling} />
        <label className="grid">
          <span className="flex justify-between text-small text-muted">
            <span>Etkileşim Gücü</span>
            <span className="font-medium text-strong tabular-nums">{(coupling / 10).toLocaleString("tr-TR", { minimumFractionDigits: 1 })}</span>
          </span>
          <input type="range" min={0} max={10} value={coupling} onChange={(e) => setCoupling(Number(e.currentTarget.value))} className={RANGE} />
        </label>
      </div>
    </article>
  );
}

/* 6 — Cam soru kutusu: koyu, akışkan dokunun üstünde buzlu cam giriş. */
export function AskCard() {
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<{ asked: string; done: boolean } | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ask = (text: string) => {
    setQuestion("");
    setReply({ asked: text, done: false });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setReply({ asked: text, done: true }), 900);
  };
  return (
    <article className={cn(CARD, "min-h-64 justify-end gap-3 bg-cta-deep p-4")}>
      <Wallpaper scene="silk" className="absolute inset-0 -z-10 size-full" />
      <span aria-hidden className="absolute inset-0 -z-10 bg-scrim" />
      <p role="status" className="my-auto px-2 text-center text-base text-on-brand">
        {reply ? (reply.done ? `“${reply.asked}” için kısa yanıt: ekip bu konuyu haftalık notlarda ele aldı.` : "Yanıt hazırlanıyor…") : "Araştırma notlarına sor."}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {["Yaprak Lekesi", "Uzun Belge"].map((topic) => (
          <button key={topic} type="button" onClick={() => ask(topic)} className="h-11 rounded-full px-4 text-small font-medium text-on-brand ring-1 ring-inset ring-[color-mix(in_srgb,var(--on-brand)_40%,transparent)] outline-none hover:bg-[color-mix(in_srgb,var(--on-brand)_14%,transparent)] focus-visible:ring-2 focus-visible:ring-on-brand">
            {topic}
          </button>
        ))}
      </div>
      <form className="flex w-full items-center gap-2 rounded-full bg-[color-mix(in_srgb,var(--on-brand)_16%,transparent)] py-1 pr-1 pl-5 ring-1 ring-inset ring-[color-mix(in_srgb,var(--on-brand)_30%,transparent)] backdrop-blur-md focus-within:ring-2 focus-within:ring-on-brand" onSubmit={(e) => {
          e.preventDefault();
          const asked = question.trim();
          if (!asked) return field.current?.focus();
          ask(asked);
        }}>
        <label htmlFor="kart-sor" className="sr-only">
          Asistana sor
        </label>
        <input ref={field} id="kart-sor" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Bir şey sor…" className="min-w-0 flex-1 bg-transparent text-read text-on-brand outline-none placeholder:text-[color-mix(in_srgb,var(--on-brand)_70%,transparent)]" />
        <button type="submit" aria-label="Gönder" className="grid size-11 shrink-0 place-items-center rounded-full bg-on-brand text-primary outline-none focus-visible:ring-2 focus-visible:ring-line-focus">
          <ArrowUp aria-hidden className="size-4" />
        </button>
      </form>
    </article>
  );
}

/* 7 — Summit invitation: choose the day, keep a seat; the ticket stub follows. */
export function SummitCard() {
  const [day, setDay] = useState<"12" | "13">("12");
  const [kept, setKept] = useState(false);
  const talks = day === "12" ? [["10.00", "Açılış Konuşması"], ["11.30", "Kuantum ve Tarım"], ["14.00", "Sahadan Ölçümler"]] : [["10.00", "Küçük Modeller"], ["11.30", "Uzun Belge Atölyesi"], ["14.00", "Kapanış"]];
  return (
    <article className={cn(CARD, "min-h-[30rem] gap-4 bg-surface p-4")}>
      <p className="px-2 pt-2 text-read leading-tight font-medium text-strong">
        KUZEY LAB
        <span className="block text-body">Zirve 2026</span>
      </p>
      <SegmentedControl aria-label="Zirve Günü" options={[{ value: "12", label: "12 Mayıs" }, { value: "13", label: "13 Mayıs" }]} value={day} onValueChange={(next) => { setDay(next); setKept(false); }} />
      <div className="flex flex-1 flex-col rounded-2xl bg-overlay shadow-raised">
        <ul className="grid flex-1 content-evenly gap-4 p-5">
          {talks.map(([time, title]) => (
            <li key={title} className="flex gap-3 text-base">
              <span className="shrink-0 text-muted tabular-nums">{time}</span>
              <span className="font-medium text-strong">{title}</span>
            </li>
          ))}
        </ul>
        {/* Perforation with a notch on each side. */}
        <div aria-hidden className="relative border-t-2 border-dashed border-line">
          <span className="absolute -top-2.5 -left-2.5 size-5 rounded-full bg-surface" />
          <span className="absolute -top-2.5 -right-2.5 size-5 rounded-full bg-surface" />
        </div>
        <p role="status" className="px-5 py-4 text-small text-muted">
          {kept ? `Yerin ayrıldı: ${day} Mayıs, koltuk B-14.` : "Salonda 80 koltuk. Sayılar örnektir."}
        </p>
      </div>
      <button type="button" aria-pressed={kept} onClick={() => setKept(!kept)} className={CTA_BTN}>
        {kept ? <Check aria-hidden className="size-4" /> : <Ticket aria-hidden className="size-4" />}
        {kept ? "Yerin Ayrıldı" : "Yer Ayır"}
      </button>
    </article>
  );
}

export function CardShowcase() {
  return (
    <div className="min-h-dvh bg-page px-5 py-14 text-body sm:px-10">
      <div className="mx-auto grid max-w-6xl gap-14">
        <section aria-labelledby="kartlar-1" className="grid gap-6">
          <h2 id="kartlar-1" className="font-display text-heading font-semibold tracking-tight text-strong">
            Araştırma Kartları
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            <BigPictureCard />
            <FrontierCard />
            <ImpactCard />
          </div>
        </section>
        <section aria-labelledby="kartlar-2" className="grid gap-6">
          <h2 id="kartlar-2" className="font-display text-heading font-semibold tracking-tight text-strong">
            Ürün Kartları
          </h2>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <NotchGridCard />
            <div className="grid grid-rows-[auto_1fr] gap-5">
              <ThinkingCard />
              <AskCard />
            </div>
            <SummitCard />
          </div>
        </section>
      </div>
    </div>
  );
}
