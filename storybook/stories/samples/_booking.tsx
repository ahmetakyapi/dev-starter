"use client";

import { m, useReducedMotion } from "motion/react";
import {
  CalendarDays,
  Check,
  Clock,
  Coffee,
  Globe,
  Lock,
  Mail,
  MessageCircle,
  PenLine,
  Send,
  Share2,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/ui/copy-button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Spinner } from "@/components/ui/spinner";
import { StepAction, StepBack, StepFlow, StepHeading, StepItem, StepLayout, useStepFlow } from "@/components/ui/step-flow";
import { useSuccessBloom } from "@/components/ui/success-bloom";
import { Switch } from "@/components/ui/switch";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Brand, CalendarMapPreview, ChatPreview, DayView, GuestPreview, PagePreview, PhoneBooking, WeekGrid } from "./_booking-preview";
import {
  BRAND,
  BREAKS,
  BUSY_HOURS,
  DAYS,
  DEFAULT_WEEK,
  DURATIONS,
  END_HOURS,
  GUEST,
  HOURS,
  MEETING_TYPES,
  OWNER,
  PLACES,
  PROVIDERS,
  SUGGESTIONS,
  endOf,
  fmtHour,
  fmtNumber,
  bookableHours,
  slugState,
  toSlug,
  type BreakValue,
  type DayHours,
  type DayKey,
  type Duration,
  type MeetingType,
  type Place,
  type Provider,
} from "./_booking-data";

/**
 * Uğrak: randevu bağlantısı kuran kurgusal ürünün sekiz adımlı kurulumu ve
 * ana sayfası (Randevu Akışı turu, 19 Aralık 2026). Kabuk ve geçiş
 * `step-flow`, başarı anları `success-bloom`. Sağ panel soldaki her seçimi
 * canlı gösterir. `autoplay` akışı kendi kendine yürütür (sahte imleç yok;
 * butonlara gerçekten basılır, pano izni hikayede taklit edilir).
 */

const TOTAL = 8;
const HOME = 8;
const pause = () => new Promise<void>((resolve) => window.setTimeout(resolve, 420));
const announce = (step: number, total: number) => (step < total ? `Adım ${step + 1} / ${total}` : "Ana sayfa");

const GHOST =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-base font-medium text-body transition-[color,background-color,scale] duration-150 hover:bg-surface hover:text-strong active:scale-[0.97] pointer-fine:min-h-10";
const NEUTRAL =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-overlay px-4 text-base font-medium text-strong shadow-raised ring-1 ring-line transition-[background-color,scale] duration-150 hover:bg-surface active:scale-[0.97] pointer-fine:min-h-10";
const SMALL =
  "inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-md bg-overlay px-3 text-base font-medium text-strong ring-1 ring-line transition-[background-color,color,scale] duration-150 hover:bg-surface active:scale-[0.97] pointer-fine:min-h-8";
const SECTION_LABEL = "text-small font-medium text-muted";

type FlowState = {
  slug: string;
  name: string;
  zone: string;
  provider: Provider;
  week: Record<DayKey, DayHours>;
  breakMin: BreakValue;
  type: MeetingType;
  duration: Duration;
  place: Place;
  booked: string | null;
  learn: number;
};

const INITIAL: FlowState = {
  slug: "",
  name: OWNER.name,
  zone: "İstanbul",
  provider: "google",
  week: DEFAULT_WEEK,
  breakMin: "15",
  type: "tanisma",
  duration: "30",
  place: "meet",
  booked: null,
  learn: 0,
};

/** Öğrenme adımının zaman çizelgesi: her işaret bir madde ya da sütun. */
const LEARN_AT = [350, 800, 1250, 1700, 2600] as const;
const LEARN_ADVANCE = 3300;

/* --- Küçük parçalar ------------------------------------------------------ */

function RadioCard({
  name,
  value,
  checked,
  onChange,
  icon: Icon,
  tone,
  title,
  hint,
  compact = false,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  icon: LucideIcon;
  tone?: string;
  title: string;
  hint: string;
  compact?: boolean;
}) {
  return (
    <label
      className={cn(
        "relative flex cursor-pointer gap-3 rounded-xl bg-overlay p-3.5 ring-1 transition-[box-shadow,background-color,scale] duration-150 active:scale-[0.98]",
        "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-line-focus",
        checked ? "ring-2 ring-strong" : "ring-line hover:bg-surface",
        compact ? "flex-col" : "items-center",
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg text-strong", tone ?? "bg-surface")}>
        <Icon aria-hidden className="size-4" strokeWidth={1.75} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium text-strong">{title}</span>
        <span className="block text-small text-muted">{hint}</span>
      </span>
      <span
        aria-hidden
        className={cn(
          "grid size-5 shrink-0 place-items-center rounded-full bg-strong text-page transition-[opacity,scale] duration-150",
          checked ? "scale-100 opacity-100" : "scale-[0.85] opacity-0",
          compact && "absolute top-3 right-3",
        )}
      >
        <Check className="size-3" strokeWidth={3} />
      </span>
    </label>
  );
}

function TimeSelect({ label, value, options, onChange }: { label: string; value: number; options: readonly number[]; onChange: (v: number) => void }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-9 min-h-11 rounded-md border border-line bg-surface-sunken px-2 text-base text-strong tabular-nums shadow-well pointer-fine:min-h-9"
    >
      {options.map((h) => (
        <option key={h} value={h}>
          {fmtHour(h)}
        </option>
      ))}
    </select>
  );
}

function EditRow({ icon, title, hint, editor }: { icon: ReactNode; title: string; hint: string; editor: (close: () => void) => ReactNode }) {
  const [editing, setEditing] = useState(false);
  return (
    <li className="flex min-h-14 items-center gap-3 px-3 py-2">
      {icon}
      {editing ? (
        <div className="min-w-0 flex-1">{editor(() => setEditing(false))}</div>
      ) : (
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-medium text-strong">{title}</span>
          <span className="block text-small text-muted">{hint}</span>
        </span>
      )}
      <button type="button" onClick={() => setEditing((v) => !v)} className={cn(GHOST, "-mr-1 px-2.5")}>
        {editing ? "Tamam" : "Düzenle"}
      </button>
    </li>
  );
}

function ShareRow({ icon: Icon, title, hint, action, done }: { icon: LucideIcon; title: string; hint: string; action: string; done: string }) {
  const [on, setOn] = useState(false);
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2">
      <span className="grid size-9 place-items-center rounded-lg bg-surface text-strong">
        <Icon aria-hidden className="size-4" strokeWidth={1.75} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-base font-medium text-strong">{title}</span>
        <span className="block text-small text-muted">{hint}</span>
      </span>
      <button type="button" aria-pressed={on} onClick={() => setOn((v) => !v)} className={cn(SMALL, "min-w-24", on && "text-success")}>
        {on ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : null}
        {on ? done : action}
      </button>
    </li>
  );
}

/* --- Adım 3: öğrenme listesi (madde madde, son madde spinner) ------------ */

function LearnList({ tick, provider }: { tick: number; provider: Provider }) {
  const reduced = useReducedMotion() ?? false;
  const providerName = PROVIDERS.find((p) => p.value === provider)?.name ?? "Takvim";
  const items = [
    { title: `${providerName} Bağlandı`, hint: OWNER.email },
    { title: `${BUSY_HOURS} Dolu Saat Bulundu`, hint: "Sayfanda zaten kapalı" },
    { title: "Genelde 09.00–17.00 Çalışıyorsun", hint: "Son 30 güne göre" },
    { title: tick >= 5 ? "Cuma okundu" : "Cuma okunuyor", hint: tick >= 5 ? "Hafta hazır" : "Birkaç saniye" },
  ];
  const visible = Math.min(items.length, tick >= 4 ? 4 : tick);
  return (
    <ul aria-live="polite" className="grid gap-4">
      {items.slice(0, visible).map((item, i) => {
        const done = i < 3 || tick >= 5;
        return (
          <m.li
            key={i}
            initial={reduced ? false : { opacity: 0, y: 4, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
            transition={{ duration: reduced ? 0.15 : 0.32, ease: EASE }}
            className="flex items-start gap-3"
          >
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center">
              {done ? (
                <m.span
                  initial={reduced ? false : { scale: 0.82, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  className="grid size-5 place-items-center rounded-full bg-strong text-page"
                >
                  <Check aria-hidden className="size-3" strokeWidth={3} />
                </m.span>
              ) : (
                <Spinner size="sm" tone="current" label={null} className="text-muted" />
              )}
            </span>
            <span>
              <span className="block text-base font-medium text-strong">{item.title}</span>
              <span className="block text-small text-muted">{item.hint}</span>
            </span>
          </m.li>
        );
      })}
    </ul>
  );
}

/* --- Ana sayfa ----------------------------------------------------------- */

const NAV = ["Ana Sayfa", "Görüşmeler", "Saatler", "Ayarlar"] as const;

function HomeNav({ tab, onTab }: { tab: string; onTab: (t: string) => void }) {
  return (
    <nav aria-label="Uğrak" className="max-w-full">
      <ul className="flex flex-wrap gap-0.5">
        {NAV.map((item) => (
          <li key={item}>
            <button
              type="button"
              aria-current={tab === item ? "page" : undefined}
              onClick={() => onTab(item)}
              className={cn(
                "min-h-11 rounded-md px-2.5 text-base font-medium whitespace-nowrap transition-colors duration-150 pointer-fine:min-h-9",
                tab === item ? "bg-surface text-strong" : "text-muted hover:text-strong",
              )}
            >
              {item}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function TodoRow({ title, hint, action, initiallyDone = false }: { title: string; hint: string; action: string; initiallyDone?: boolean }) {
  const [done, setDone] = useState(initiallyDone);
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
      <span
        aria-hidden
        className={cn(
          "grid size-5 place-items-center rounded-full transition-[background-color,color] duration-150",
          done ? "bg-strong text-page" : "text-transparent ring-1 ring-line-strong",
        )}
      >
        <Check className="size-3" strokeWidth={3} />
      </span>
      <span className="min-w-0">
        <span className={cn("block truncate text-base font-medium", done ? "text-muted line-through decoration-line-strong" : "text-strong")}>{title}</span>
        <span className="block text-small text-muted">{hint}</span>
      </span>
      {done ? (
        <span className="min-w-20 text-right text-base text-muted">Bitti</span>
      ) : (
        <button type="button" onClick={() => setDone(true)} className={cn(SMALL, "min-w-20")}>
          {action}
        </button>
      )}
    </li>
  );
}

/* --- Akış ---------------------------------------------------------------- */

type RandevuFlowProps = {
  /** Kendi kendine yürüsün (gösterim). */
  autoplay?: boolean;
  /** Açılış adımı (hikaye kısayolu). */
  initialStep?: number;
  /** Açılış durumu (hikaye kısayolu). */
  initial?: Partial<FlowState>;
};

export function RandevuFlow({ autoplay = false, initialStep = 0, initial }: RandevuFlowProps) {
  const [step, setStep] = useState(initialStep);
  const [s, setS] = useState<FlowState>(() => ({ ...INITIAL, ...initial }));
  const [tab, setTab] = useState<string>(NAV[0]);
  const [prepared, setPrepared] = useState(false);
  /** Where the profile on the next step came from: a sign-in service or a typed address. */
  const [source, setSource] = useState<{ label: string; email: string }>({ label: "Google Hesabından Dolduruldu", email: OWNER.email });
  const [emailError, setEmailError] = useState<string>();
  const root = useRef<HTMLDivElement>(null);
  const celebrate = useSuccessBloom(root);
  const set = <K extends keyof FlowState>(key: K, value: FlowState[K]) => setS((prev) => ({ ...prev, [key]: value }));

  const slug = s.slug || "aysedemir";
  const url = `https://${BRAND.domain}/${slug}`;
  const provider = PROVIDERS.find((p) => p.value === s.provider) ?? PROVIDERS[0];
  const breakMin = Number(s.breakMin);
  const open = bookableHours(s.week, breakMin);
  const minutes = Number(s.duration);
  const status = slugState(s.slug);

  function book(time: string, el: HTMLElement) {
    set("booked", time);
    celebrate(el);
    window.setTimeout(() => setStep(7), 1100);
  }

  // Adım 3 kendi kendine ilerler: maddeler ve sütunlar sırayla, sonra 4. adım.
  useEffect(() => {
    if (step !== 3) return;
    setS((prev) => ({ ...prev, learn: 0 }));
    const timers = LEARN_AT.map((at, i) => window.setTimeout(() => setS((prev) => ({ ...prev, learn: i + 1 })), at));
    timers.push(window.setTimeout(() => setStep(4), LEARN_ADVANCE));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [step]);

  // Otomatik oynatma: her adımda gerçek butonlara basar, yazıyı harf harf yazar.
  useEffect(() => {
    if (!autoplay) return;
    const el = root.current;
    const press = (selector: string) => el?.querySelector<HTMLElement>(`[data-step-layer="current"] ${selector}`)?.click();
    const primary = () => press("[data-step-primary]");
    const plan: [number, () => void][] = [];
    if (step === 0) plan.push([4200, primary]);
    if (step === 1) {
      const word = "aysedemir";
      for (let i = 1; i <= word.length; i++) plan.push([700 + i * 110, () => set("slug", word.slice(0, i))]);
      plan.push([700 + word.length * 110 + 1000, primary]);
    }
    if (step === 2) plan.push([1800, primary]);
    if (step === 4) {
      plan.push([1200, () => set("breakMin", "30")]);
      plan.push([2900, primary]);
    }
    if (step === 5) {
      plan.push([900, () => set("type", "kahve")]);
      plan.push([1700, () => set("type", "tanisma")]);
      plan.push([2400, () => set("duration", "45")]);
      plan.push([3100, () => set("duration", "30")]);
      plan.push([4000, primary]);
    }
    if (step === 6) {
      plan.push([1300, () => press("[data-copy-link] button")]);
      plan.push([3600, () => press('[data-slot="10.30"]')]);
    }
    if (step === 7) plan.push([3400, primary]);
    if (step === HOME) {
      plan.push([2200, () => press("[data-copy-link] button")]);
      plan.push([5600, () => {
        setS(INITIAL);
        setTab(NAV[0]);
        setPrepared(false);
        setStep(0);
      }]);
    }
    const timers = plan.map(([at, fn]) => window.setTimeout(fn, at));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [autoplay, step]);

  let aside: ReactNode = null;
  let main: ReactNode = null;
  let preview: ReactNode = null;
  let bar: ReactNode = null;

  switch (step) {
    case 0:
      main = (
        <>
          <StepHeading description="Kurulum yaklaşık iki dakika sürer.">Her Görüşme için Tek Bağlantı</StepHeading>
          <div className="mt-8 grid gap-2.5">
            <StepAction
              to={1}
              task={() => {
                setSource({ label: "Google Hesabından Dolduruldu", email: OWNER.email });
                return pause();
              }}
              arrow={false}
              order={1}
              className="w-full"
            >
              Google ile Devam Et
            </StepAction>
            <Secondary to={1} order={2} onGo={() => setSource({ label: "Outlook Hesabından Dolduruldu", email: OWNER.email })}>
              Outlook ile Devam Et
            </Secondary>
            <Secondary to={1} order={2} onGo={() => setSource({ label: "Apple Hesabından Dolduruldu", email: OWNER.email })}>
              Apple ile Devam Et
            </Secondary>
          </div>
          <StepItem order={3} className="mt-8">
            <EmailSignIn
              error={emailError}
              onError={setEmailError}
              onGo={(email) => setSource({ label: "Bilgilerini Kontrol Et", email })}
            />
            <p className="mt-4 text-small text-muted">Devam ederek kullanım koşullarını ve gizlilik politikasını kabul edersin.</p>
          </StepItem>
        </>
      );
      preview = <ChatPreview slug={s.slug} />;
      bar = (
        <>
          <p className="text-base text-muted">Hesabın var mı?</p>
          <Secondary to={HOME} order={6} ghost>
            Giriş Yap
          </Secondary>
        </>
      );
      break;

    case 1:
      main = (
        <>
          <StepHeading description="Her yerde paylaşabilirsin; sonra da değiştirebilirsin.">Bağlantını Seç</StepHeading>
          <StepItem order={1} className="mt-8">
            <Input
              label="Bağlantı Adresi"
              prefix={`${BRAND.domain}/`}
              placeholder="adın"
              value={s.slug}
              onChange={(e) => set("slug", toSlug(e.target.value))}
              autoComplete="off"
              spellCheck={false}
              error={status === "taken" ? "Bu ad alınmış; aşağıdakilerden birini dene." : undefined}
              hint={status === "short" ? "En az üç karakter." : "Harf, rakam ve tire."}
              suffix={
                status === "ok" ? (
                  <Badge tone="success" className="gap-1">
                    <Check aria-hidden className="size-3" strokeWidth={3} />
                    Uygun
                  </Badge>
                ) : null
              }
              size="lg"
            />
            <p aria-live="polite" className="sr-only">
              {status === "ok" ? `${s.slug} adresi boşta.` : ""}
            </p>
          </StepItem>
          <StepItem order={2} className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-base text-muted">Ayrıca boş:</span>
            {SUGGESTIONS.filter((sug) => sug !== s.slug).map((sug) => (
              <button
                key={sug}
                type="button"
                onClick={() => set("slug", sug)}
                className="min-h-11 rounded-full px-3 text-base text-strong ring-1 ring-line transition-[background-color,scale] duration-150 hover:bg-surface active:scale-[0.97] pointer-fine:min-h-8"
              >
                {sug}
              </button>
            ))}
          </StepItem>
          <StepItem order={3} className="mt-8">
            <p className={SECTION_LABEL}>{source.label}</p>
            <ul className="mt-2 rounded-xl ring-1 ring-line-soft">
              <EditRow
                icon={<Avatar name={s.name || OWNER.name} size="sm" />}
                title={s.name || OWNER.name}
                hint={source.email}
                editor={() => <Input label="Ad" hideLabel size="sm" value={s.name} onChange={(e) => set("name", e.target.value)} autoFocus />}
              />
              <EditRow
                icon={
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-muted">
                    <Globe aria-hidden className="size-4" strokeWidth={1.75} />
                  </span>
                }
                title={`${s.zone} Saati`}
                hint="Şu an 10.24"
                editor={() => (
                  <select
                    aria-label="Saat Dilimi"
                    value={s.zone}
                    onChange={(e) => set("zone", e.target.value)}
                    className="h-9 w-full rounded-md border border-line bg-surface-sunken px-2 text-base text-strong"
                  >
                    {["İstanbul", "Berlin", "Londra"].map((z) => (
                      <option key={z}>{z}</option>
                    ))}
                  </select>
                )}
              />
            </ul>
          </StepItem>
        </>
      );
      preview = <PagePreview slug={s.slug} name={s.name} />;
      bar = (
        <>
          <p className="text-base text-muted">Yaklaşık 2 dakika</p>
          <StepAction to={2} task={pause} disabled={status !== "ok"}>
            Bağlantımı Al
          </StepAction>
        </>
      );
      break;

    case 2:
      main = (
        <>
          <StepHeading description="Önce takvimine bakarız; kimse çakışan saate yer ayıramaz.">Takvimini Bağla</StepHeading>
          <StepItem order={1} className="mt-8">
            <fieldset className="grid gap-2.5">
              <legend className="sr-only">Takvim</legend>
              {PROVIDERS.map((p) => (
                <RadioCard
                  key={p.value}
                  name="takvim"
                  value={p.value}
                  checked={s.provider === p.value}
                  onChange={() => set("provider", p.value)}
                  icon={CalendarDays}
                  title={p.name}
                  hint={p.hint}
                />
              ))}
            </fieldset>
          </StepItem>
          <StepItem order={2} className="mt-6 flex gap-2.5 text-base text-muted">
            <Lock aria-hidden className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            <p>Yalnız dolu ya da boş olduğunu okuruz. Başlıklar, katılımcılar ve notlar takviminde kalır.</p>
          </StepItem>
        </>
      );
      preview = <CalendarMapPreview provider={s.provider} />;
      bar = (
        <>
          <StepBack />
          <div className="flex items-center gap-1">
            <Secondary to={4} order={5} ghost className="whitespace-nowrap max-sm:hidden">
              Saatleri Elle Gir
            </Secondary>
            <StepAction to={3} task={pause}>
              {provider.action}
            </StepAction>
          </div>
        </>
      );
      break;

    case 3:
      main = (
        <>
          <StepHeading description="Saatlerini sıfırdan yazmana gerek yok.">Haftanı Öğreniyoruz</StepHeading>
          <StepItem order={1} className="mt-8">
            <LearnList tick={s.learn} provider={s.provider} />
          </StepItem>
        </>
      );
      preview = (
        <WeekGrid
          title="11 Ocak Haftası"
          week={DEFAULT_WEEK}
          breakMin={0}
          reveal={Math.min(5, s.learn >= 5 ? 5 : s.learn)}
          reading={s.learn >= 4 && s.learn < 5 ? 4 : null}
        />
      );
      bar = (
        <>
          <StepBack />
          <StepAction to={4} disabled={s.learn < 5}>
            Saatlerini Ayarla
          </StepAction>
        </>
      );
      break;

    case 4:
      main = (
        <>
          <StepHeading description="Son 30 güne bakarak doldurduk; istediğini değiştir.">Açık Saatlerini Kontrol Et</StepHeading>
          <StepItem order={1} className="mt-6">
            <ul className="grid">
              {DAYS.map((d) => {
                const h = s.week[d.key];
                const update = (next: Partial<DayHours>) => set("week", { ...s.week, [d.key]: { ...h, ...next } });
                return (
                  <li key={d.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <Switch label={d.long} placement="start" checked={h.on} onChange={(e) => update({ on: e.target.checked })} />
                    {h.on ? (
                      <span className="flex items-center gap-1.5">
                        <TimeSelect label={`${d.long} başlangıç saati`} value={h.start} options={HOURS} onChange={(v) => update({ start: v })} />
                        <span aria-hidden className="text-muted">
                          –
                        </span>
                        <TimeSelect label={`${d.long} bitiş saati`} value={h.end} options={END_HOURS} onChange={(v) => update({ end: v })} />
                      </span>
                    ) : (
                      <span className="text-base text-muted">Kapalı</span>
                    )}
                  </li>
                );
              })}
              <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <Switch label="Hafta Sonu" placement="start" defaultChecked={false} />
                <span className="text-base text-muted">Kapalı</span>
              </li>
            </ul>
          </StepItem>
          <StepItem order={2} className="mt-6 grid gap-2">
            <p className={SECTION_LABEL}>Görüşmeler Arası Mola</p>
            <SegmentedControl aria-label="Görüşmeler Arası Mola" options={BREAKS} value={s.breakMin} onValueChange={(v) => set("breakMin", v)} />
          </StepItem>
        </>
      );
      preview = <WeekGrid title={`Bu Hafta ${fmtNumber(open)} Açık Saat`} week={s.week} breakMin={breakMin} />;
      bar = (
        <>
          <StepBack />
          <StepAction to={5} task={pause}>
            Doğru Görünüyor
          </StepAction>
        </>
      );
      break;

    case 5: {
      const icons: Record<MeetingType, LucideIcon> = { tanisma: MessageCircle, kahve: Coffee, grup: Users, calisma: PenLine };
      main = (
        <>
          <StepHeading description="Birini seç; yenilerini ana sayfandan eklersin.">İlk Ne Rezerve Edilsin?</StepHeading>
          <StepItem order={1} className="mt-8">
            <fieldset className="grid grid-cols-2 gap-2.5">
              <legend className="sr-only">Görüşme Türü</legend>
              {MEETING_TYPES.map((t) => (
                <RadioCard
                  key={t.value}
                  compact
                  name="tur"
                  value={t.value}
                  checked={s.type === t.value}
                  onChange={() => set("type", t.value)}
                  icon={icons[t.value]}
                  tone={t.tone}
                  title={t.title}
                  hint={t.hint}
                />
              ))}
            </fieldset>
          </StepItem>
          <StepItem order={2} className="mt-6 grid gap-2">
            <p className={SECTION_LABEL}>Ne Kadar Sürsün</p>
            <SegmentedControl aria-label="Süre" options={DURATIONS} value={s.duration} onValueChange={(v) => set("duration", v)} />
          </StepItem>
          <StepItem order={3} className="mt-5 grid gap-2">
            <p className={SECTION_LABEL}>Nerede</p>
            <SegmentedControl aria-label="Yer" options={PLACES} value={s.place} onValueChange={(v) => set("place", v)} />
          </StepItem>
        </>
      );
      preview = <GuestPreview slug={slug} type={s.type} duration={s.duration} place={s.place} />;
      bar = (
        <>
          <StepBack />
          <StepAction to={6} task={pause}>
            Kurulumu Bitir
          </StepAction>
        </>
      );
      break;
    }

    case 6:
      main = (
        <>
          <StepHeading description="Bağlantıyı gönder; insanlar hemen yer ayırsın.">Sayfan Yayında</StepHeading>
          <StepItem order={1} className="mt-8">
            <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border border-line bg-surface-sunken p-1.5 pl-3 shadow-well max-sm:pt-3">
              <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
              <p className="min-w-0 flex-1 truncate text-base max-sm:pr-2">
                <span className="text-muted">{BRAND.domain}/</span>
                <span className="font-medium text-strong">{slug}</span>
              </p>
              <span data-copy-link="" className="contents">
                <CopyButton value={url} tone="primary" copiedFill resetAfter={2000} onCopied={(button) => celebrate(button)} className="max-sm:w-full">
                  Bağlantıyı Kopyala
                </CopyButton>
              </span>
            </div>
          </StepItem>
          <StepItem order={2} className="mt-8">
            <p className={SECTION_LABEL}>Paylaşabileceğin Yerler</p>
            <ul className="mt-2 grid">
              <ShareRow icon={Mail} title="E-posta İmzası" hint="Adının altına tek satır ekler" action="Ekle" done="Eklendi" />
              <ShareRow icon={Share2} title="Profil Sayfan" hint="Bağlantılar bölümüne randevu ekler" action="Ekle" done="Eklendi" />
              <ShareRow icon={Send} title="Birine Gönder" hint="Ad ya da e-posta yaz" action="Gönder" done="Gönderildi" />
            </ul>
          </StepItem>
        </>
      );
      preview = <PhoneBooking slug={slug} type={s.type} duration={s.duration} place={s.place} booked={s.booked} onBook={book} />;
      bar = (
        <>
          <StepBack />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => root.current?.querySelector<HTMLElement>('[data-step-layer="current"] [data-slot]')?.click()}
              className={cn(GHOST, "max-sm:hidden")}
            >
              Misafir Olarak Dene
            </button>
            <StepAction to={HOME} task={pause} arrow={false}>
              Bitti
            </StepAction>
          </div>
        </>
      );
      break;

    case 7: {
      const time = s.booked ?? "10.30";
      aside = (
        <StepItem order={1}>
          <Badge tone="success" dot>
            Yeni Rezervasyon
          </Badge>
        </StepItem>
      );
      main = (
        <>
          <StepHeading description="İki takvime de eklendi; başka bir şey yapmana gerek yok.">{GUEST.first} İlk Görüşmeni Ayarladı</StepHeading>
          <StepItem order={1} className="mt-8">
            <dl className="grid gap-1">
              {[
                { icon: <Avatar name={GUEST.name} size="sm" className="size-7" />, label: "Misafir", value: GUEST.name, meta: "2 dakika önce" },
                { icon: <CalendarDays aria-hidden className="size-4" strokeWidth={1.75} />, label: "Gün", value: "Salı 12 Ocak", meta: "4 gün sonra" },
                { icon: <Clock4 />, label: "Saat", value: `${time} – ${endOf(time, minutes)}`, meta: `${minutes} dk` },
                { icon: <Globe aria-hidden className="size-4" strokeWidth={1.75} />, label: "Yer", value: PLACES.find((p) => p.value === s.place)?.long ?? "Google Meet", meta: "Bağlantı ikinize de gitti" },
              ].map((row) => (
                <div key={row.label} className="grid min-h-11 grid-cols-[1.75rem_minmax(0,1fr)_auto] items-center gap-3">
                  <dt className="grid place-items-center text-muted">
                    {row.icon}
                    <span className="sr-only">{row.label}</span>
                  </dt>
                  <dd className="truncate text-base font-medium text-strong">{row.value}</dd>
                  <dd className="text-right text-small text-muted">{row.meta}</dd>
                </div>
              ))}
            </dl>
          </StepItem>
          <StepItem order={2} className="mt-6">
            <p className={SECTION_LABEL}>{GUEST.first}&apos;nin Notu</p>
            <p className="mt-2 rounded-xl bg-surface p-4 text-base text-body">Yeni tasarımın üstünden geçmek ve şubatta yer var mı bakmak istiyorum.</p>
          </StepItem>
        </>
      );
      preview = <DayView time={time} minutes={minutes} />;
      bar = (
        <>
          <p className="min-w-0 truncate text-base text-muted max-sm:hidden">Taşımak ya da iptal etmek için görüşmeyi aç.</p>
          <StepAction to={HOME} task={pause} className="ml-auto">
            Ana Sayfaya Git
          </StepAction>
        </>
      );
      break;
    }

    default: {
      const booked = s.booked;
      aside = (
        <StepItem order={1} className="min-w-0">
          <HomeNav tab={tab} onTab={setTab} />
        </StepItem>
      );
      const meetingHours = booked ? minutes / 60 : 0;
      main =
        tab === NAV[0] ? (
          <>
            <StepHeading description={`${booked ? "Gelecek hafta bir görüşmen var" : "Bu hafta henüz görüşme yok"}; ${fmtNumber(open - meetingHours)} saat hâlâ açık.`}>
              Günaydın Ayşe
            </StepHeading>
            <StepItem order={1} className="mt-8">
              <p className={SECTION_LABEL}>Sıradaki</p>
              {booked ? (
                <div className="mt-2 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl p-3 ring-1 ring-line-soft">
                  <Avatar name={GUEST.name} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-base font-medium text-strong">{GUEST.first} ile Tanışma</span>
                    <span className="block text-small text-muted">
                      Salı 12 Ocak, {booked} – {endOf(booked, minutes)}
                    </span>
                  </span>
                  <button type="button" aria-pressed={prepared} onClick={() => setPrepared((v) => !v)} className={cn(SMALL, prepared && "text-success")}>
                    {prepared ? <Check aria-hidden className="size-4" strokeWidth={2.5} /> : null}
                    {prepared ? "Hazır" : "Hazırlan"}
                  </button>
                </div>
              ) : (
                <p className="mt-2 rounded-xl bg-surface p-4 text-base text-muted">Bağlantını paylaşınca ilk görüşmen burada görünür.</p>
              )}
            </StepItem>
            <StepItem order={2} className="mt-8">
              <p className={SECTION_LABEL}>Sırada Yapılacaklar</p>
              <ul className="mt-1 grid">
                <TodoRow title="Bağlantını Paylaş" hint={booked ? `${GUEST.first} ilk görüşmeni ayarladı` : "İlk misafirini bekliyor"} action="Paylaş" initiallyDone={booked !== null} />
                <TodoRow title="Hatırlatma Ekle" hint="Misafirler bir gün önce e-posta alır" action="Aç" />
                <TodoRow title="İkinci Görüşme Türü Ekle" hint="Kahve sohbeti, 15 dakika" action="Ekle" />
                <TodoRow title="Ekibini Davet Et" hint="Ortak bir sayfa paylaşın" action="Davet Et" />
              </ul>
            </StepItem>
          </>
        ) : (
          <>
            <StepHeading>{tab}</StepHeading>
            <StepItem order={1}>
              <p className="mt-10 text-center text-base text-muted">Bu örnekte {tab.toLocaleLowerCase("tr-TR")} sayfası boş.</p>
            </StepItem>
          </>
        );
      preview = (
        <WeekGrid
          title="11 Ocak Haftası"
          note={<p className="text-small text-muted tabular-nums">{fmtNumber(open - meetingHours)} açık saat</p>}
          week={s.week}
          breakMin={breakMin}
          meeting={booked ? { start: Number(booked.split(".")[0]) + Number(booked.split(".")[1]) / 60, end: Number(booked.split(".")[0]) + Number(booked.split(".")[1]) / 60 + minutes / 60 } : null}
        />
      );
      bar = (
        <>
          <p className="min-w-0 truncate text-base text-muted">
            <span className="max-sm:hidden">{BRAND.domain}/</span><span className="text-strong">{slug}</span>
          </p>
          <span data-copy-link="" className="contents">
            <CopyButton value={url} tone="primary" copiedFill resetAfter={2000} onCopied={(button) => celebrate(button)}>
              Bağlantıyı Kopyala
            </CopyButton>
          </span>
        </>
      );
    }
  }

  return (
    <div ref={root}>
      <StepFlow step={step} total={TOTAL} onStepChange={setStep} label="Uğrak Kurulumu" announce={announce} animateFirst>
        <StepLayout brand={<Brand />} aside={aside} preview={preview} previewLabel={step === HOME ? "Bu Hafta" : "Önizleme"} bar={bar}>
          {main}
        </StepLayout>
      </StepFlow>
    </div>
  );
}

/** Saat simgesi (dl satırında, adı `dt` taşır). */
function Clock4() {
  return <Clock aria-hidden className="size-4" strokeWidth={1.75} />;
}

/** Sign in with an address: the step changes only when the address can receive a link. */
function EmailSignIn({ error, onError, onGo }: { error?: string; onError: (error?: string) => void; onGo: (email: string) => void }) {
  const { goTo, busy } = useStepFlow();
  return (
    <form
      noValidate
      className="grid grid-cols-1 items-start gap-2 min-[22.5rem]:grid-cols-[minmax(0,1fr)_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        if (busy) return;
        const field = event.currentTarget.querySelector("input")!;
        const email = field.value.trim();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          onError("Adresi ad@sirket.example biçiminde yaz.");
          field.focus();
          return;
        }
        onError(undefined);
        onGo(email);
        void goTo(1);
      }}
    >
      <Input label="Ya da E-posta Adresinle" name="email" type="email" placeholder="ad@sirket.example" leadingIcon={Mail} autoComplete="email" error={error} />
      <button type="submit" aria-disabled={busy || undefined} className={cn(NEUTRAL, "min-[22.5rem]:mt-6")}>
        Bağlantı Gönder
      </button>
    </form>
  );
}

/** İkincil eylem: aynı adıma gider ama beklemesiz; birincil renk taşımaz. */
function Secondary({
  to,
  order,
  ghost = false,
  inline = false,
  className,
  onGo,
  children,
}: {
  to: number;
  order: number;
  onGo?: () => void;
  ghost?: boolean;
  inline?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { goTo, busy } = useStepFlow();
  const button = (
    <button type="button" aria-disabled={busy || undefined} onClick={() => {
        onGo?.();
        void goTo(to);
      }} className={cn(ghost ? GHOST : NEUTRAL, !inline && !ghost && "w-full", className)}>
      {children}
    </button>
  );
  if (inline) return button;
  return (
    <StepItem order={order} className={cn(!ghost && "w-full", className)}>
      {button}
    </StepItem>
  );
}
