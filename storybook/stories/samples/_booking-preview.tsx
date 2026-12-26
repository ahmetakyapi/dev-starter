"use client";

import { m, useReducedMotion } from "motion/react";
import {
  CalendarCheck,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Video,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { DeviceFrame } from "@/components/ui/device-frame";
import { Spinner } from "@/components/ui/spinner";
import { StepCard, StepItem } from "@/components/ui/step-flow";
import { EASE, EASE_MOVE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  BRAND,
  DAYS,
  GUEST,
  MEETING_TYPES,
  OWNER,
  PLACES,
  SLOTS,
  TUESDAY,
  dayBlocks,
  endOf,
  fmtHour,
  type DayHours,
  type DayKey,
  type Duration,
  type MeetingType,
  type Place,
  type Provider,
} from "./_booking-data";

/**
 * Uğrak örneğinin sağ panel önizlemeleri. Hepsi soldaki seçimlerden canlı
 * beslenir; kendi durumları yok (sohbet dizisi hariç: kendi kendine oynar).
 */

/** Marka: kapı biçiminde küçük işaret + ad. "Uğrak" uğranan yer; işaret aralık bir kapı. */
export function Brand() {
  return (
    <span className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-strong">
      <span aria-hidden className="relative size-6 overflow-hidden rounded-md bg-strong">
        <span className="absolute bottom-0 left-1/2 h-3.5 w-2.5 -translate-x-1/2 rounded-t-full bg-page" />
      </span>
      {BRAND.name}
    </span>
  );
}

/** Önizlemenin üstündeki künye satırı: solda ad, sağda soluk not. */
function PreviewLabel({ order = 1, children, note }: { order?: number; children: ReactNode; note?: ReactNode }) {
  return (
    <StepItem order={order} className="mb-3 flex items-baseline justify-between gap-3">
      <p className="text-base font-medium text-strong">{children}</p>
      {note ? <p className="truncate text-small text-muted">{note}</p> : null}
    </StepItem>
  );
}

function AddressBar({ slug, className }: { slug: string; className?: string }) {
  return (
    <div className={cn("flex min-w-0 items-center justify-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-small text-muted", className)}>
      <Lock aria-hidden className="size-3 shrink-0" strokeWidth={2} />
      <span className="shrink-0">{BRAND.domain}/</span>
      {slug ? (
        <m.span key={slug.length > 0 ? "dolu" : "bos"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="truncate rounded-sm bg-primary-wash px-1.5 font-medium text-primary-ink">
          {slug}
        </m.span>
      ) : (
        <span className="truncate italic">adın</span>
      )}
    </div>
  );
}

/* --- 1. Giriş: kendi kendine oynayan sohbet ----------------------------- */

const CHAT_TIMES = [0, 0, 500, 1100, 1700] as const;

function ChatLine({ show, children, className }: { show: boolean; children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  if (!show) return null;
  return (
    <m.div
      initial={reduced ? false : { opacity: 0, y: 6, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
      transition={{ duration: 0.3, ease: EASE }}
      className={className}
    >
      {children}
    </m.div>
  );
}

/** Free times of the sample week; picking one rewrites the confirmation in the chat. */
const OPEN_DAYS = [
  { short: "Pzt", long: "Pazartesi 11 Ocak", times: ["09.30", "14.00"] },
  { short: "Sal", long: "Salı 12 Ocak", times: ["10.30", "16.00"] },
  { short: "Çar", long: "Çarşamba 13 Ocak", times: ["11.00", "15.30"] },
  { short: "Per", long: "Perşembe 14 Ocak", times: ["13.00"] },
  { short: "Cum", long: "Cuma 15 Ocak", times: ["09.00", "11.30"] },
] as const;

function SlotPicker({ picked, onPick }: { picked: string; onPick: (slot: string) => void }) {
  return (
    <div role="group" aria-labelledby="open-times" className="rounded-2xl bg-overlay p-3 shadow-raised ring-1 ring-line-soft">
      <p id="open-times" className="mb-2 text-small font-medium text-muted">
        Bir Boş Saate Dokun, Sohbet Güncellensin
      </p>
      <div className="grid grid-cols-5 gap-1.5">
        {OPEN_DAYS.map((day) => (
          <div key={day.short} className="grid content-start gap-1.5">
            <p aria-hidden className="text-center text-small text-muted">
              {day.short}
            </p>
            {day.times.map((time) => {
              const slot = `${day.long} ${time}`;
              return (
                <button
                  key={time}
                  type="button"
                  aria-label={slot}
                  aria-pressed={picked === slot}
                  onClick={() => onPick(slot)}
                  className="min-h-11 rounded-md bg-primary-wash text-small font-medium text-primary-ink tabular-nums transition-[background-color,color,transform] hover:bg-primary hover:text-on-primary active:scale-95 aria-pressed:bg-primary aria-pressed:text-on-primary"
                >
                  {time}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChatPreview({ slug }: { slug: string }) {
  const [slot, setSlot] = useState("Salı 12 Ocak 10.30");
  const reduced = useReducedMotion() ?? false;
  const [shown, setShown] = useState(0);
  const count = reduced ? CHAT_TIMES.length : shown;

  useEffect(() => {
    if (reduced) return;
    const timers = CHAT_TIMES.map((at, i) => window.setTimeout(() => setShown(i + 1), at));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduced]);

  return (
    <StepItem order={1} className="mx-auto grid w-full max-w-[27rem] gap-4">
      <p className="sr-only">Örnek sohbet: bir müşteri görüşme ister, Ayşe bağlantısını gönderir, görüşme seçilen boş saate ayarlanır.</p>
      <ChatLine show={count >= 1} className="flex items-center gap-2.5">
        <Avatar name={GUEST.name} size="sm" />
        <p className="text-base text-strong">Bu hafta yeni tasarımı konuşabilir miyiz?</p>
      </ChatLine>
      <ChatLine show={count >= 2} className="flex items-center justify-end gap-2.5">
        <p className="rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-base text-on-primary">Elbette, sana uyan saati seç.</p>
        <Avatar name={OWNER.name} size="sm" />
      </ChatLine>
      <ChatLine show={count >= 3} className="ml-auto flex w-[85%] items-center gap-3 rounded-xl bg-overlay p-3 shadow-raised ring-1 ring-line-soft">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-wash text-primary-ink">
          <CalendarClock aria-hidden className="size-4" strokeWidth={1.75} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-medium text-strong">Ayşe ile Tanışma</span>
          <span className="block truncate text-small text-muted">
            {BRAND.domain}/{slug || "aysedemir"}
          </span>
        </span>
        <span className="text-small text-muted tabular-nums">30 dk</span>
      </ChatLine>
      <ChatLine show={count >= 4} className="flex items-center gap-2.5">
        <Avatar name={GUEST.name} size="sm" />
        <p className="text-base text-strong">Tamam, görüşürüz.</p>
      </ChatLine>
      <ChatLine show={count >= 5} className="flex items-center gap-3 rounded-xl bg-overlay p-3.5 shadow-raised ring-1 ring-line-soft">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-success text-page">
          <Check aria-hidden className="size-4" strokeWidth={2.5} />
        </span>
        <span className="min-w-0" aria-live="polite">
          <span className="block text-base font-medium text-strong">{slot} için ayarlandı</span>
          <span className="block text-small text-muted">İki takvime de eklendi, Meet bağlantısıyla</span>
        </span>
      </ChatLine>
      <ChatLine show={count >= 3}>
        <SlotPicker picked={slot} onPick={setSlot} />
      </ChatLine>
    </StepItem>
  );
}

/* --- 2. Bağlantı: sayfanın önizlemesi ----------------------------------- */

export function PagePreview({ slug, name }: { slug: string; name: string }) {
  return (
    <div className="mx-auto w-full max-w-[28rem]">
      <PreviewLabel note="Yazdıkça dolar">Sayfan</PreviewLabel>
      <StepCard order={2} bodyClassName="grid gap-5 p-5">
        <AddressBar slug={slug} />
        <div className="grid justify-items-center gap-2 text-center">
          <Avatar name={name || OWNER.name} size="lg" />
          <p className="text-title font-medium text-strong">{name || OWNER.name}</p>
          <p className="-mt-1.5 text-base text-muted">{OWNER.role}</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { icon: Clock, title: "Açık Saatler", note: "5. adımda" },
            { icon: MessageCircle, title: "İlk Görüşme", note: "6. adımda" },
          ].map(({ icon: Icon, title, note }) => (
            <div key={title} className="grid justify-items-center gap-1 rounded-lg bg-surface px-3 py-4 text-center">
              <Icon aria-hidden className="size-4 text-muted" strokeWidth={1.75} />
              <p className="text-base font-medium text-strong">{title}</p>
              <p className="text-small text-muted">{note}</p>
            </div>
          ))}
        </div>
      </StepCard>
    </div>
  );
}

/* --- 3. Takvim: senin gördüğün ↔ misafirin gördüğü ----------------------- */

const DAY_START = 9;
const DAY_END = 17;
const pct = (h: number, lo = DAY_START, hi = DAY_END) => `${((h - lo) / (hi - lo)) * 100}%`;

function HourRail({ lo = DAY_START, hi = DAY_END }: { lo?: number; hi?: number }) {
  const hours = Array.from({ length: hi - lo }, (_, i) => lo + i);
  return (
    <div aria-hidden className="relative h-full text-micro text-muted tabular-nums">
      {hours.map((h) => (
        <span key={h} className="absolute left-0 -translate-y-px" style={{ top: pct(h, lo, hi) }}>
          {fmtHour(h)}
        </span>
      ))}
    </div>
  );
}

export function CalendarMapPreview({ provider }: { provider: Provider }) {
  const reduced = useReducedMotion() ?? false;
  return (
    <div className="grid grid-cols-2 gap-3">
      {(["mine", "guest"] as const).map((side, s) => (
        <StepCard key={side} order={1 + s} bodyClassName="p-4">
          <p className="text-base font-medium text-strong">{side === "mine" ? "Senin Gördüğün" : "Misafirin Gördüğü"}</p>
          <p className="text-small text-muted">Salı 12 Ocak</p>
          <div className="mt-4 grid h-72 grid-cols-[2.25rem_minmax(0,1fr)] gap-1.5 max-sm:grid-cols-[1.9rem_minmax(0,1fr)]">
            <HourRail />
            <div className="relative">
              {TUESDAY.map((slot, i) => {
                const busy = slot.title !== null;
                const style = { top: pct(slot.start), height: `calc(${pct(slot.end - slot.start + DAY_START)} - 0.25rem)` };
                if (side === "mine") {
                  return busy ? (
                    <div key={i} style={style} className={cn("absolute inset-x-0 overflow-hidden rounded-md px-2 py-1.5 text-small leading-tight font-medium text-strong max-sm:px-1.5 max-sm:py-1 max-sm:text-micro", slot.tone)}>
                      <span className="line-clamp-2">{slot.title}</span>
                    </div>
                  ) : (
                    <div key={i} style={style} className="absolute inset-x-0 px-2 py-1.5 text-small text-muted">
                      <span className="block truncate">Plan Yok</span>
                    </div>
                  );
                }
                return (
                  <m.div
                    key={`${provider}-${i}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={reduced ? { duration: 0.15 } : { duration: 0.32, ease: EASE, delay: 0.45 + i * 0.12 }}
                    style={style}
                    className={cn(
                      "absolute inset-x-0 flex items-start gap-1 overflow-hidden rounded-md px-2 py-1.5 text-small font-medium",
                      busy ? "bg-surface-raised text-body" : "bg-primary-wash text-primary-ink",
                    )}
                  >
                    {busy ? <Lock aria-hidden className="mt-0.5 size-3 shrink-0" strokeWidth={2} /> : null}
                    <span className="truncate">{busy ? "Dolu" : <><span className="sm:hidden">Açık</span><span className="max-sm:hidden">Rezervasyona Açık</span></>}</span>
                  </m.div>
                );
              })}
            </div>
          </div>
        </StepCard>
      ))}
    </div>
  );
}

/* --- 4-5 ve ana sayfa: hafta ızgarası ----------------------------------- */

type WeekGridProps = {
  title: ReactNode;
  note?: ReactNode;
  week: Record<DayKey, DayHours>;
  breakMin: number;
  /** Kaç sütun okundu (öğrenme adımında sütun sütun dolar). */
  reveal?: number;
  /** Şu an okunan sütun: spinner. */
  reading?: number | null;
  /** Salı 10.30'daki yeni görüşme (koyu hap). */
  meeting?: { start: number; end: number } | null;
  order?: number;
};

export function WeekGrid({ title, note, week, breakMin, reveal = DAYS.length, reading = null, meeting = null, order = 1 }: WeekGridProps) {
  const reduced = useReducedMotion() ?? false;
  const on = DAYS.filter((d) => week[d.key].on);
  const lo = Math.min(DAY_START, ...on.map((d) => week[d.key].start));
  const hi = Math.max(DAY_END, ...on.map((d) => week[d.key].end));
  return (
    <StepCard order={order} bodyClassName="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-base font-medium text-strong">{title}</p>
        {note ?? (
          <p className="flex items-center gap-3 text-small text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm bg-primary-wash ring-1 ring-primary/30" />
              Açık
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm bg-surface-raised" />
              Dolu
            </span>
          </p>
        )}
      </div>
      <div className="mt-4 grid grid-cols-[2.25rem_repeat(5,minmax(0,1fr))] gap-x-1.5 max-sm:grid-cols-[1.9rem_repeat(5,minmax(0,1fr))] max-sm:gap-x-1">
        <span aria-hidden />
        {DAYS.map((d) => (
          <p key={d.key} className="pb-2 text-small text-muted">
            {d.short} <span className="font-medium text-strong tabular-nums">{d.date}</span>
          </p>
        ))}
        <div className="h-64">
          <HourRail lo={lo} hi={hi} />
        </div>
        {DAYS.map((d, col) => {
          const blocks = dayBlocks(d.key, week[d.key], breakMin);
          const shown = col < reveal;
          return (
            <div key={d.key} className="relative h-64 rounded-md bg-surface/60">
              {reading === col ? (
                <span className="absolute inset-0 grid place-items-center content-center gap-1 text-micro text-muted">
                  <Spinner size="sm" tone="current" label={null} />
                  Okunuyor
                </span>
              ) : null}
              {shown && !week[d.key].on ? <span className="absolute inset-x-0 top-2 text-center text-micro text-muted">Kapalı</span> : null}
              {shown
                ? blocks.map((b, i) => (
                    <m.div
                      key={`${breakMin}-${b.start}-${b.kind}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={reduced ? { duration: 0.15 } : { duration: 0.3, ease: EASE, delay: i * 0.06 }}
                      style={{ top: pct(b.start, lo, hi), height: `calc(${pct(b.end - b.start + lo, lo, hi)} - 0.2rem)` }}
                      className={cn(
                        "absolute inset-x-0 overflow-hidden rounded-md px-1.5 py-1 text-micro font-medium",
                        b.kind === "busy" ? "bg-surface-raised text-body" : "bg-primary-wash text-primary-ink",
                      )}
                    >
                      {b.end - b.start >= 0.75 ? (b.kind === "busy" ? "Dolu" : "Açık") : null}
                    </m.div>
                  ))
                : null}
              {meeting && d.key === "sal" && shown ? (
                <m.div
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reduced ? { duration: 0.15 } : { duration: 0.5, ease: EASE_MOVE, delay: 0.55 }}
                  style={{ top: pct(meeting.start, lo, hi), height: `calc(${pct(meeting.end - meeting.start + lo, lo, hi)} + 0.5rem)` }}
                  className="absolute -inset-x-0.5 z-10 flex items-center gap-1 overflow-hidden rounded-md bg-strong px-1.5 text-micro font-medium text-page shadow-raised"
                >
                  <Video aria-hidden className="size-3 shrink-0" strokeWidth={2} />
                  <span className="truncate">{GUEST.first}</span>
                </m.div>
              ) : null}
            </div>
          );
        })}
      </div>
    </StepCard>
  );
}

/* --- 6. Görüşme türü: misafirin göreceği sayfa -------------------------- */

const PLACE_ICON = { meet: Video, zoom: Video, telefon: Phone, yuz: MapPin } as const;

/** Ocak 2027: 1 Ocak cuma, pazartesiyle başlayan ızgarada 4 boş hücre. */
function MiniMonth() {
  const cells = [...Array.from({ length: 4 }, () => 0), ...Array.from({ length: 31 }, (_, i) => i + 1)];
  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between">
        <p className="text-base font-medium text-strong">Ocak 2027</p>
        <span aria-hidden className="flex gap-1 text-muted">
          <ChevronLeft className="size-4" strokeWidth={2} />
          <ChevronRight className="size-4" strokeWidth={2} />
        </span>
      </div>
      <div aria-hidden className="mt-3 grid grid-cols-7 gap-y-1 text-center text-small tabular-nums">
        {["P", "S", "Ç", "P", "C", "C", "P"].map((d, i) => (
          <span key={i} className="pb-1 text-micro text-muted">
            {d}
          </span>
        ))}
        {cells.map((day, i) => {
          const weekday = i % 7;
          const open = day >= 12 && weekday < 5;
          return (
            <span key={i} className="grid place-items-center">
              {day ? (
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full",
                    day === 12 ? "bg-strong font-medium text-page" : open ? "bg-primary-wash font-medium text-primary-ink" : "text-muted",
                  )}
                >
                  {day}
                </span>
              ) : null}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function GuestPreview({ slug, type, duration, place }: { slug: string; type: MeetingType; duration: Duration; place: Place }) {
  const reduced = useReducedMotion() ?? false;
  const meeting = MEETING_TYPES.find((t) => t.value === type) ?? MEETING_TYPES[0];
  const where = PLACES.find((p) => p.value === place) ?? PLACES[0];
  const PlaceIcon = PLACE_ICON[place];
  const slots = SLOTS[duration];
  return (
    <div>
      <PreviewLabel note="Seçtikçe güncellenir">Misafirin Gördüğü</PreviewLabel>
      <StepCard order={2} bodyClassName="grid gap-5 p-5">
        <AddressBar slug={slug} className="justify-self-center" />
        <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="min-w-0">
            <Avatar name={OWNER.name} size="md" />
            <p className="mt-3 text-small text-muted">{OWNER.name}</p>
            <m.p key={meeting.value} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-title font-medium text-strong">
              {meeting.title}
            </m.p>
            <p className="mt-1 text-base text-body">{meeting.hint}</p>
            <ul className="mt-4 grid gap-2 text-base text-body">
              <li className="flex items-center gap-2">
                <Clock aria-hidden className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                {duration} dk
              </li>
              <li className="flex items-center gap-2">
                <PlaceIcon aria-hidden className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                <span className="truncate">{where.long}</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe aria-hidden className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                {OWNER.zone} saati
              </li>
            </ul>
          </div>
          <MiniMonth />
        </div>
        <div className="border-t border-line-soft pt-4">
          <div className="flex items-baseline justify-between">
            <p className="text-base font-medium text-strong">Salı 12 Ocak</p>
            <p className="text-small text-muted">{slots.length} boş saat</p>
          </div>
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((time, i) => (
              <m.li
                key={`${duration}-${time}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={reduced ? { duration: 0.15 } : { duration: 0.24, ease: EASE, delay: i * 0.03 }}
                className="rounded-md bg-surface py-2 text-center text-base font-medium text-strong tabular-nums ring-1 ring-line-soft"
              >
                {time}
              </m.li>
            ))}
          </ul>
        </div>
      </StepCard>
    </div>
  );
}

/* --- 7. Yayında: misafirin telefonu -------------------------------------- */

type PhoneBookingProps = {
  slug: string;
  type: MeetingType;
  duration: Duration;
  place: Place;
  booked: string | null;
  onBook: (time: string, el: HTMLElement) => void;
};

export function PhoneBooking({ slug, type, duration, place, booked, onBook }: PhoneBookingProps) {
  const meeting = MEETING_TYPES.find((t) => t.value === type) ?? MEETING_TYPES[0];
  const where = PLACES.find((p) => p.value === place) ?? PLACES[0];
  const slots = SLOTS[duration];
  return (
    <div className="grid justify-items-center">
      <StepItem order={1}>
        <p className="mb-4 text-center text-base text-muted">Misafirin Telefonunda</p>
      </StepItem>
      <StepItem order={2}>
        <DeviceFrame label="Misafirin telefonunda rezervasyon sayfası" time="10.24" size={288}>
          <div className="grid gap-4 px-4 pt-2 pb-8">
            <AddressBar slug={slug} className="justify-self-center" />
            <div className="grid justify-items-center gap-1 text-center">
              <Avatar name={OWNER.name} size="md" />
              <p className="mt-1 text-small text-muted">{OWNER.name}</p>
              <p className="text-title font-medium text-strong">{meeting.title}</p>
              <p className="text-small text-muted">
                {duration} dk · {where.long}
              </p>
            </div>
            <div aria-hidden className="grid grid-cols-5 gap-1.5 text-center">
              {DAYS.map((d) => (
                <span key={d.key} className={cn("grid gap-0.5 rounded-lg py-1.5", d.key === "sal" ? "bg-strong text-page" : "bg-primary-wash text-primary-ink")}>
                  <span className="text-micro">{d.short}</span>
                  <span className="text-base font-medium tabular-nums">{d.date}</span>
                </span>
              ))}
            </div>
            <div>
              <div className="flex items-baseline justify-between">
                <p className="text-small font-medium text-strong">Salı 12 Ocak</p>
                <p className="text-micro text-muted">{slots.length} boş</p>
              </div>
              <div role="group" aria-label="Boş Saatler" className="mt-2 grid grid-cols-2 gap-2">
                {slots.map((time) => {
                  const mine = booked === time;
                  return (
                    <button
                      key={time}
                      type="button"
                      data-slot={time}
                      aria-pressed={mine}
                      aria-disabled={(booked !== null && !mine) || undefined}
                      onClick={(e) => {
                        if (booked !== null) return;
                        onBook(time, e.currentTarget);
                      }}
                      className={cn(
                        "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-base font-medium tabular-nums transition-[background-color,color,scale] duration-150",
                        mine ? "bg-success text-page" : "bg-surface text-strong ring-1 ring-line-soft",
                        booked === null ? "hover:bg-surface-raised active:scale-[0.97]" : !mine && "opacity-50",
                      )}
                    >
                      {mine ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : null}
                      {time}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </DeviceFrame>
      </StepItem>
    </div>
  );
}

/* --- 8. Rezervasyon: gün görünümüne yeni blok kayar ----------------------- */

export function DayView({ time, minutes }: { time: string; minutes: number }) {
  const reduced = useReducedMotion() ?? false;
  const [h, mm] = time.split(".").map(Number);
  const start = h + mm / 60;
  const end = start + minutes / 60;
  const blocks = dayBlocks("sal", { on: true, start: DAY_START, end: DAY_END }, 0);
  return (
    <StepCard order={1} bodyClassName="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-base font-medium text-strong">Salı 12 Ocak</p>
        <p className="inline-flex items-center gap-1.5 text-small text-muted">
          <CalendarCheck aria-hidden className="size-3.5" strokeWidth={2} />
          Google Takvim&apos;e eklendi
        </p>
      </div>
      <div className="mt-4 grid h-[24rem] grid-cols-[2.25rem_minmax(0,1fr)] gap-2">
        <HourRail />
        <div className="relative">
          {blocks.map((b) => (
            <div
              key={`${b.start}-${b.kind}`}
              style={{ top: pct(b.start), height: `calc(${pct(b.end - b.start + DAY_START)} - 0.25rem)` }}
              className={cn(
                "absolute inset-x-0 rounded-md px-2.5 py-1.5 text-small font-medium",
                b.kind === "busy" ? "bg-surface-raised text-body" : "bg-primary-wash text-primary-ink",
              )}
            >
              {b.kind === "busy" ? "Dolu" : "Açık"}
            </div>
          ))}
          <m.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reduced ? { duration: 0.15 } : { duration: 0.52, ease: EASE_MOVE, delay: 0.7 }}
            style={{ top: pct(start), height: `max(2.25rem, calc(${pct(end - start + DAY_START)} - 0.25rem))` }}
            className="absolute -inset-x-1 z-10 flex items-center gap-2 rounded-lg bg-strong px-2.5 text-page shadow-raised"
          >
            <Avatar name={GUEST.name} size="sm" className="size-6" />
            <span className="min-w-0 flex-1 truncate text-small font-medium">
              {GUEST.first} ile Tanışma{" "}
              <span className="font-normal opacity-75 tabular-nums">
                {time} – {endOf(time, minutes)}
              </span>
            </span>
            <Video aria-hidden className="size-4 shrink-0" strokeWidth={1.75} />
          </m.div>
        </div>
      </div>
    </StepCard>
  );
}
