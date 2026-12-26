"use client";

import { Bus, CarFront, Check, Ship, TrainFront } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input } from "@/components/ui/input";
import { OptionCards } from "@/components/ui/option-cards";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { atTime } from "./_turkish";

/**
 * Landing page of a one day conference: date and place first, the programme by
 * hour in two parallel halls (tabs on a phone), speakers, venue, ticket choice
 * as the single primary action, questions. `state` covers sold out (waiting
 * list) and live (current session marked). Event, people and venue are made up.
 */

export type EventState = "default" | "soldOut" | "live";

type Session = { title: string; who?: string };
type Slot = { start: string; end: string } & ({ shared: Session } | { main: Session; lab: Session });

const HALLS = { main: "Ana Salon", lab: "Atölye Salonu" } as const;

const PROGRAMME: readonly Slot[] = [
  { start: "09:00", end: "09:45", shared: { title: "Kayıt ve Kahve" } },
  { start: "09:45", end: "10:00", shared: { title: "Açılış Konuşması" } },
  { start: "10:00", end: "11:00", main: { title: "Şehrin Tabelaları Ne Anlatıyor", who: "Melis Tunç" }, lab: { title: "Kağıt Üzerinde Arayüz Denemesi", who: "Arda Güneş" } },
  { start: "11:15", end: "12:15", main: { title: "Az Ekranla Çok İş", who: "Cem Bulut" }, lab: { title: "Erişilebilirlik Denetimi Uygulaması", who: "Sude Aktaş" } },
  { start: "12:15", end: "13:30", shared: { title: "Öğle Arası" } },
  { start: "13:30", end: "14:30", main: { title: "Harflerin Ses Tonu", who: "İpek Sönmez" }, lab: { title: "Araştırma Notundan Karara", who: "Kaan Eren" } },
  { start: "14:45", end: "15:45", main: { title: "Yanlış Giden Bir Yeniden Tasarım", who: "Cem Bulut" }, lab: { title: "Hareketi Kodla Çizmek", who: "Arda Güneş" } },
  { start: "16:00", end: "17:00", shared: { title: "Kapanış Söyleşisi ve Soru Cevap" } },
];

const SPEAKERS = [
  { name: "Melis Tunç", role: "Bilgi tasarımcısı", when: "10:00" },
  { name: "Arda Güneş", role: "Etkileşim geliştiricisi", when: "10:00 ve 14:45" },
  { name: "Cem Bulut", role: "Ürün tasarım yöneticisi", when: "11:15 ve 14:45" },
  { name: "Sude Aktaş", role: "Erişilebilirlik uzmanı", when: "11:15" },
  { name: "İpek Sönmez", role: "Yazı karakteri tasarımcısı", when: "13:30" },
  { name: "Kaan Eren", role: "Kullanıcı araştırmacısı", when: "13:30" },
];

const TICKETS = [
  { value: "student", title: "Öğrenci", price: "₺450", description: "Bütün gün, öğle yemeği dahil. Girişte öğrenci belgesi istenir." },
  { value: "full", title: "Tam Bilet", price: "₺1.200", description: "Bütün gün, öğle yemeği ve konuşma kayıtları dahil." },
  { value: "lab", title: "Atölyeli Bilet", price: "₺1.850", description: "Tam bilete ek olarak iki atölyede ayrılmış yer." },
];

const QUESTIONS = [
  { q: "İptal Edersem Param İade Edilir mi?", a: "3 Nisan 2027'ye kadar tamamı iade edilir. Sonrasında biletini başka birine devredebilirsin." },
  { q: "Atölyelere Ayrı Kayıt Gerekiyor mu?", a: "Atölyeli biletle yerin ayrılır. Diğer biletlerle boş kalan yerlere girebilirsin." },
  { q: "Konuşmalar Kayda Alınıyor mu?", a: "Ana salon kaydedilir. Kayıtlar iki hafta sonra Tam ve Atölyeli Bilet sahiplerine gönderilir. Atölyeler kaydedilmez." },
  { q: "Mekan Tekerlekli Sandalyeye Uygun mu?", a: "Giriş düz ayak, iki salon ve tuvaletler aynı katta. Ek ihtiyacın varsa bize yaz." },
];

const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
const WRAP = "mx-auto w-full max-w-6xl px-4 md:px-6";
const H2 = "text-heading font-medium text-balance md:text-display";

function phaseOf(slot: Slot, now: string | null) {
  if (!now) return "next";
  if (minutes(now) >= minutes(slot.end)) return "past";
  return minutes(now) >= minutes(slot.start) ? "now" : "next";
}

function SessionText({ session, muted }: { session: Session; muted: boolean }) {
  return (
    <>
      <span className={cn("block text-base font-medium", muted ? "text-muted" : "text-strong")}>{session.title}</span>
      {session.who ? <span className="block text-small text-muted">{session.who}</span> : null}
    </>
  );
}

function NowMark() {
  return <span className="mt-1 inline-block rounded-full bg-page px-2 py-0.5 text-micro font-semibold text-primary-ink">Şimdi</span>;
}

function HallList({ hall, now }: { hall: keyof typeof HALLS; now: string | null }) {
  return (
    <ol className="divide-y divide-line-soft border-y border-line-soft">
      {PROGRAMME.map((slot) => {
        const phase = phaseOf(slot, now);
        return (
          <li key={slot.start} data-now={phase === "now" || undefined} aria-current={phase === "now" ? "time" : undefined} className={cn("grid grid-cols-[4rem_minmax(0,1fr)] gap-3 py-3", phase === "now" && "-mx-3 rounded-md bg-primary-wash px-3")}>
            <time className="text-base text-muted tabular-nums">{slot.start}</time>
            <div>
              <SessionText session={"shared" in slot ? slot.shared : slot[hall]} muted={phase === "past" || "shared" in slot} />
              {phase === "now" ? <NowMark /> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Programme({ now }: { now: string | null }) {
  const cols = "grid grid-cols-[6rem_minmax(0,1fr)_minmax(0,1fr)] gap-x-6";
  return (
    <>
      <div className="md:hidden">
        <Tabs aria-label="Salonlar" items={(Object.keys(HALLS) as (keyof typeof HALLS)[]).map((hall) => ({ value: hall, label: HALLS[hall], panel: <HallList hall={hall} now={now} /> }))} />
      </div>
      <div role="table" aria-label="Saat Saat Program" className="hidden md:block">
        <div role="row" className={cn(cols, "border-b border-line-strong pb-2 text-small font-semibold text-strong")}>
          <span role="columnheader">Saat</span>
          <span role="columnheader">{HALLS.main}</span>
          <span role="columnheader">{HALLS.lab}</span>
        </div>
        {PROGRAMME.map((slot) => {
          const phase = phaseOf(slot, now);
          return (
            <div role="row" key={slot.start} data-now={phase === "now" || undefined} className={cn(cols, "border-b border-line-soft py-4", phase === "now" && "-mx-3 rounded-md bg-primary-wash px-3")}>
              <span role="rowheader" className="text-base text-muted tabular-nums">
                <time>{slot.start}</time>
                {phase === "now" ? (
                  <span className="block">
                    <NowMark />
                  </span>
                ) : null}
              </span>
              {"shared" in slot ? (
                <span role="cell" aria-colspan={2} className="col-span-2">
                  <SessionText session={slot.shared} muted />
                </span>
              ) : (
                (["main", "lab"] as const).map((hall) => (
                  <span role="cell" key={hall}>
                    <SessionText session={slot[hall]} muted={phase === "past"} />
                  </span>
                ))
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/** Schematic street plan drawn with tokens; the address beside it is the real content. */
function VenueMap() {
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Kroki: Liman Ambarı, vapur iskelesinin ve tramvay durağının hemen yanında" className="h-64 w-full rounded-xl bg-surface lg:h-full lg:min-h-72">
      <path d="M0 232 Q100 214 200 232 T400 226 V300 H0 Z" className="fill-primary-wash" />
      <g className="stroke-line-strong" strokeWidth="10" fill="none" strokeLinecap="round">
        <path d="M-10 190 H410" />
        <path d="M110 -10 V190" />
        <path d="M290 -10 V190" />
        <path d="M-10 80 H410" />
      </g>
      <path d="M-10 190 H410" className="stroke-page" strokeWidth="2" strokeDasharray="10 8" fill="none" />
      <rect x="160" y="112" width="88" height="56" rx="8" className="fill-primary" />
      <g className="fill-strong text-micro font-semibold" textAnchor="middle">
        <text x="204" y="102">Liman Ambarı</text>
        <text x="90" y="213">Tramvay</text>
        <text x="320" y="262">Vapur İskelesi</text>
      </g>
      <circle cx="90" cy="190" r="7" className="fill-page stroke-strong" strokeWidth="3" />
      <circle cx="320" cy="237" r="7" className="fill-page stroke-strong" strokeWidth="3" />
    </svg>
  );
}

const ROUTES = [
  { icon: Ship, title: "Vapur", text: "İskeleden yürüyerek 3 dakika." },
  { icon: TrainFront, title: "Tramvay", text: "Liman durağında in, 2 dakika yürü." },
  { icon: Bus, title: "Otobüs", text: "Sahil hattı kapının karşısında durur." },
  { icon: CarFront, title: "Araçla", text: "Otopark sınırlı. Toplu taşıma daha rahat." },
];

function Tickets() {
  const [ticket, setTicket] = useState("full");
  const [done, setDone] = useState(false);
  const chosen = TICKETS.find((t) => t.value === ticket) ?? TICKETS[1];
  return (
    <div>
      <OptionCards
        legend="Bilet Türü"
        hideLegend
        value={ticket}
        onValueChange={(next) => {
          setTicket(next);
          setDone(false);
        }}
        options={TICKETS.map((t) => ({
          value: t.value,
          title: (
            <span className="flex w-full items-baseline justify-between gap-3">
              <span>{t.title}</span>
              <span className="text-read font-semibold tabular-nums">{t.price}</span>
            </span>
          ),
          description: t.description,
        }))}
      />
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button size="lg" onClick={() => setDone(true)}>
          Bileti Al
        </Button>
        <p role="status" className="text-small text-muted">
          {done ? `${chosen.title} seçildi. Sırada ad ve ödeme bilgileri var.` : `${chosen.title}, ${chosen.price}. KDV dahil.`}
        </p>
      </div>
    </div>
  );
}

function WaitingList() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [joined, setJoined] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("E-posta adresini ad@alan.example biçiminde yaz.");
    setError(undefined);
    setJoined(true);
  }
  return joined ? (
    <p role="status" className="flex items-start gap-2 rounded-xl bg-surface p-5 text-read text-strong">
      <Check aria-hidden className="mt-1 size-5 shrink-0 text-success" />
      Listedesin. Yer açılırsa {email} adresine yazacağız.
    </p>
  ) : (
    <form noValidate onSubmit={submit} className="grid gap-4 rounded-xl bg-surface p-5 md:p-6">
      <p className="text-read text-strong">Bütün biletler satıldı. İptal olursa sıradakilere e-postayla haber veriyoruz.</p>
      <Input label="E-posta Adresin" type="email" value={email} onChange={(e) => setEmail(e.currentTarget.value)} error={error} autoComplete="email" />
      <Button type="submit" size="lg" className="justify-self-start">
        Bekleme Listesine Katıl
      </Button>
    </form>
  );
}

const NAV = [
  { href: "#program", label: "Program" },
  { href: "#konusmacilar", label: "Konuşmacılar" },
  { href: "#ulasim", label: "Ulaşım" },
  { href: "#sorular", label: "Sorular" },
];

export function EventPage({ state = "default", now = "11:40" }: { state?: EventState; /** Clock used by the live state. */ now?: string }) {
  const clock = state === "live" ? now : null;
  const current = clock ? PROGRAMME.find((slot) => phaseOf(slot, clock) === "now") : undefined;
  const hero = {
    default: { href: "#bilet", action: "Biletini Seç", note: "₺450'den başlayan fiyatlarla." },
    soldOut: { href: "#bilet", action: "Bekleme Listesine Katıl", note: "Biletler tükendi." },
    live: { href: "#program", action: "Programı Aç", note: current ? `Saat ${clock}. Sıradaki ara ${atTime(current.end)} başlıyor.` : `Saat ${clock}.` },
  }[state];

  return (
    <div className="min-h-dvh bg-page text-body">
      <header className={cn(WRAP, "flex flex-wrap items-center justify-between gap-x-6 border-b border-line-soft py-3")}>
        <p className="text-base font-semibold text-strong">Kıyı Tasarım Günü</p>
        <nav aria-label="Sayfa Bölümleri">
          <ul className="-mx-2 flex flex-wrap">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="inline-flex min-h-11 items-center px-2 text-small text-muted transition-colors hover:text-strong md:text-base">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main>
        <section aria-labelledby="event-title" className={cn(WRAP, "py-10 md:py-20")}>
          <p className="text-display font-medium text-strong md:text-hero">
            17 Nisan 2027
            <span className="block text-muted">İzmir Liman Ambarı</span>
          </p>
          <div className="mt-8 flex flex-col gap-6 border-t border-line pt-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <h1 id="event-title" className="text-heading font-medium">
                Kıyı Tasarım Günü
              </h1>
              <p className="mt-2 text-read">Arayüz, yazı ve araştırma üzerine tek günlük buluşma. Cumartesi 09:00 ile 17:00 arası, iki salonda.</p>
              {state === "live" && current ? (
                <p className="mt-4 text-lead font-medium text-strong">Şu an: {"shared" in current ? current.shared.title : `${current.main.title} ve ${current.lab.title}`}</p>
              ) : null}
            </div>
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <ButtonLink variant="primary" size="lg" href={hero.href}>
                {hero.action}
              </ButtonLink>
              <p className="text-small text-muted">{hero.note}</p>
            </div>
          </div>
        </section>

        <section id="program" aria-labelledby="programme-title" className={cn(WRAP, "py-10 md:py-16")}>
          <h2 id="programme-title" className={cn(H2, "mb-6")}>
            Program
          </h2>
          <Programme now={clock} />
        </section>

        <section id="konusmacilar" aria-labelledby="speakers-title" className={cn(WRAP, "py-10 md:py-16")}>
          <h2 id="speakers-title" className={cn(H2, "mb-6")}>
            Konuşmacılar
          </h2>
          <ul className="grid gap-x-8 border-t border-line-soft md:grid-cols-2">
            {SPEAKERS.map((speaker) => (
              <li key={speaker.name} className="flex items-center gap-4 border-b border-line-soft py-4">
                <Avatar name={speaker.name} size="lg" />
                <span className="min-w-0 flex-1">
                  <span className="block text-read font-medium text-strong">{speaker.name}</span>
                  <span className="block text-small text-muted">{speaker.role}</span>
                </span>
                <span className="shrink-0 text-right text-small text-muted tabular-nums">{speaker.when}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="ulasim" aria-labelledby="venue-title" className={cn(WRAP, "py-10 md:py-16")}>
          <div className="grid items-stretch gap-6 lg:grid-cols-2 lg:gap-10">
            <div>
              <h2 id="venue-title" className={H2}>
                Nasıl Gelinir
              </h2>
              <address className="mt-3 text-read text-body not-italic">Liman Ambarı Kültür Merkezi, Kordon Boyu No: 12, Konak, İzmir</address>
              <ul className="mt-5 divide-y divide-line-soft border-y border-line-soft">
                {ROUTES.map(({ icon: Icon, title, text }) => (
                  <li key={title} className="flex items-start gap-3 py-3">
                    <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" strokeWidth={1.75} />
                    <p className="text-base">
                      <span className="font-medium text-strong">{title}. </span>
                      {text}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <VenueMap />
          </div>
        </section>

        {state === "live" ? null : (
          <section id="bilet" aria-labelledby="ticket-title" className={cn(WRAP, "py-10 md:py-16")}>
            <div className="grid gap-6 border-t border-line pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
              <div>
                <h2 id="ticket-title" className={H2}>
                  {state === "soldOut" ? "Biletler Tükendi" : "Biletini Seç"}
                </h2>
                <p className="mt-2 max-w-xs text-base text-muted">17 Nisan 2027 Cumartesi, Liman Ambarı.</p>
              </div>
              {state === "soldOut" ? <WaitingList /> : <Tickets />}
            </div>
          </section>
        )}

        <section id="sorular" aria-labelledby="faq-title" className={cn(WRAP, "py-10 md:py-16")}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
            <h2 id="faq-title" className={H2}>
              Sık Sorulanlar
            </h2>
            <Accordion>
              {QUESTIONS.map((item) => (
                <AccordionItem key={item.q} title={item.q} exclusive="event-faq">
                  {item.a}
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>

      <footer className={cn(WRAP, "border-t border-line-soft py-8 text-small text-muted")}>Kıyı Tasarım Günü kurgusal bir etkinliktir; kişiler, mekan ve fiyatlar örnektir.</footer>
    </div>
  );
}
