"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import { ArrowRight, Building2, CalendarDays, Clock, FileText, House, ListChecks, Package, Truck, Undo2, Users, Wifi, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { StatusIcon } from "@/components/ui/status-icon";
import { StepAction, StepBack, StepFlow, StepHeading, StepItem, StepLayout, useStepFlow } from "@/components/ui/step-flow";
import { useSuccessBloom } from "@/components/ui/success-bloom";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Route } from "./_moving-route";
import { MOVE, PHASES, SLOTS, START_DONE, TASKS, VISIT_DAYS, isReady, nextTask, type DayId, type MovingTask, type SlotId, type TaskId } from "./_moving-data";

/**
 * Eşik: taşınma yardımcısı. `designer-eye` skill'inin örnek ekranı.
 *
 * Kim            : bir hafta sonra taşınan kişi, akşam, telefonda, yorgun
 * Tek İş         : sıradaki işi bitirmek
 * Kalıp          : Sıradaki Adım + Görev Listesi; uzun iş Adım Akışı'na açılır
 * Birincil Eylem : işin kendi adı ("Nakli Başlat"), ekranda bir tane
 * Durumlar       : başlangıç · bekleyen (neyi beklediği yazar) · ertelenen · bitti
 */

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus";
const NAV: readonly { label: string; icon: LucideIcon; current?: boolean }[] = [
  { label: "Bugün", icon: ListChecks, current: true },
  { label: "Takvim", icon: CalendarDays },
  { label: "Belgeler", icon: FileText },
  { label: "Kişiler", icon: Users },
];
const pause = () => new Promise<void>((resolve) => window.setTimeout(resolve, 420));

function Brand() {
  return (
    <span className="inline-flex items-center gap-2 text-read font-semibold text-strong">
      <span className="grid size-7 place-items-center rounded-md bg-primary text-on-primary">
        <House aria-hidden className="size-4" strokeWidth={2} />
      </span>
      Eşik
    </span>
  );
}

/* --- Kabuk --------------------------------------------------------------- */

const NAV_PAGES: Record<string, { note: string; rows: readonly { title: string; detail: string; tel?: string; file?: string }[] }> = {
  Takvim: {
    note: "Taşınmaya kadar tarihli işler.",
    rows: [
      { title: "29 Aralık Salı", detail: "Doğalgaz aboneliğini yeni adrese taşı" },
      { title: "31 Aralık Perşembe", detail: "Koli teslimi, 14.00 ile 17.00 arası" },
      { title: MOVE.day, detail: "Taşınma günü, nakliye 09.00" },
      { title: "4 Ocak Pazartesi", detail: "Eski evin anahtar teslimi" },
    ],
  },
  Belgeler: {
    note: "Taşınma boyunca lazım olacak dosyalar. Her biri metin dosyası olarak iner.",
    rows: [
      { title: "Nakliye Sözleşmesi", detail: "Poyraz Nakliyat", file: "nakliye-sozlesmesi.txt" },
      { title: "Eşya Listesi", detail: "42 koli, 11 parça mobilya", file: "esya-listesi.txt" },
      { title: "Yeni Kira Sözleşmesi", detail: MOVE.to, file: "kira-sozlesmesi.txt" },
    ],
  },
  Kişiler: {
    note: "Aramak için adına dokun.",
    rows: [
      { title: "Poyraz Nakliyat", detail: "0 (216) 000 00 01", tel: "+902160000001" },
      { title: "Yeni Ev Yöneticisi", detail: "0 (532) 000 00 02", tel: "+905320000002" },
      { title: "Eski Ev Sahibi", detail: "0 (533) 000 00 03", tel: "+905330000003" },
    ],
  },
};

/** Saves a small text file, so "download" really downloads something. */
function saveText(name: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

function NavPage({ name }: { name: keyof typeof NAV_PAGES }) {
  const page = NAV_PAGES[name];
  const [saved, setSaved] = useState<readonly string[]>([]);
  return (
    <div className="max-w-2xl p-5 sm:p-7">
      <h1 className="text-heading font-semibold text-strong">{name}</h1>
      <p className="mt-2 text-read text-muted">{page.note}</p>
      <ul className="mt-5 divide-y divide-line-soft border-y border-line-soft">
        {page.rows.map((row) => (
          <li key={row.title} className="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2">
            <span className="min-w-0">
              <span className="block text-base font-medium text-strong">{row.title}</span>
              <span className="block text-small text-muted">{row.detail}</span>
            </span>
            {row.tel ? (
              <a href={`tel:${row.tel}`} className={cn("inline-flex min-h-11 items-center rounded-md px-3 text-base font-medium text-primary-ink hover:underline", FOCUS)}>
                Ara
              </a>
            ) : null}
            {row.file ? (
              <button
                type="button"
                onClick={() => {
                  saveText(row.file ?? "belge.txt", `${row.title}\n${row.detail}\nÖrnek belge.`);
                  setSaved((list) => [...list, row.title]);
                }}
                className={cn("inline-flex min-h-11 items-center rounded-md px-3 text-base font-medium text-primary-ink hover:underline", FOCUS)}
              >
                {saved.includes(row.title) ? "İndirildi" : "İndir"}
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const [at, setAt] = useState(NAV[0].label);
  const items = NAV.map(({ label, icon: Icon }) => (
    <li key={label}>
      <button
        type="button"
        aria-current={at === label ? "page" : undefined}
        onClick={() => setAt(label)}
        className={cn("flex min-h-11 w-full items-center gap-2.5 rounded-md px-2 text-base transition-colors duration-150 lg:min-h-9", at === label ? "bg-surface-raised font-medium text-strong" : "text-body hover:bg-surface-raised", FOCUS)}
      >
        <Icon aria-hidden className="size-4 text-muted max-sm:hidden" strokeWidth={1.75} />
        {label}
      </button>
    </li>
  ));
  return (
    <div className="min-h-dvh bg-surface lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <header className="grid gap-2 px-4 py-3 lg:hidden">
        <Brand />
        <nav aria-label="Ana Menü">
          <ul className="grid grid-cols-4 gap-1">{items}</ul>
        </nav>
      </header>
      <aside className="hidden lg:flex lg:flex-col lg:px-3 lg:py-5">
        <div className="px-2">
          <Brand />
        </div>
        <nav aria-label="Ana Menü" className="mt-6">
          <ul className="grid gap-0.5">{items}</ul>
        </nav>
        <div className="mt-auto flex items-center gap-2.5 px-2 text-base text-body">
          <Avatar name={MOVE.person} size="sm" />
          {MOVE.person}
        </div>
      </aside>
      <main className="min-w-0 bg-page lg:my-2 lg:mr-2 lg:rounded-xl lg:ring-1 lg:ring-line-soft">
        {at === NAV[0].label ? children : <NavPage key={at} name={at} />}
      </main>
    </div>
  );
}

/* --- Sıradaki adım ------------------------------------------------------- */

function NextCard({ task, onDone, onLater, canPostpone, takeFocus }: { task: MovingTask; onDone: (from: HTMLElement) => void; onLater: () => void; canPostpone: boolean; takeFocus: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion() ?? false;
  // Kart değişince odak yeni işin adına geçer; ilk açılışta geçmez.
  useEffect(() => {
    if (takeFocus) heading.current?.focus({ preventScroll: true });
  }, [takeFocus]);
  return (
    <m.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: reduced ? 0.15 : 0.32, ease: EASE }}
      className="flex flex-col gap-5 p-5 sm:p-7"
    >
      <div>
        <p className="text-base font-medium text-primary-ink">Sıradaki Adım</p>
        <h2 ref={heading} tabIndex={-1} className="mt-1 text-heading font-semibold text-balance text-strong outline-none">
          {task.title}
        </h2>
        <p className="mt-2 max-w-[34rem] text-read text-pretty text-body">{task.why}</p>
      </div>
      <dl className="flex flex-wrap gap-x-8 gap-y-3 text-base">
        <div className="flex items-center gap-2">
          <dt>
            <Clock aria-hidden className="size-4 text-muted" />
            <span className="sr-only">Süre</span>
          </dt>
          <dd className="text-body">Yaklaşık {task.minutes} dakika</dd>
        </div>
        <div className="flex items-center gap-2">
          <dt>
            <Package aria-hidden className="size-4 text-muted" />
            <span className="sr-only">Yanında Olsun</span>
          </dt>
          <dd className="text-body">{task.need}</dd>
        </div>
      </dl>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={(e) => onDone(e.currentTarget)} className={cn("inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg bg-cta px-5 text-base font-medium text-on-brand shadow-cta transition-[filter,scale] duration-150 hover:brightness-110 active:scale-[0.97]", FOCUS)}>
          {task.action}
          {task.id === "internet" ? <ArrowRight aria-hidden className="size-4" /> : null}
        </button>
        {canPostpone ? (
          <button type="button" onClick={onLater} className={cn("inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-base font-medium text-body transition-[background-color,color,scale] duration-150 hover:bg-surface hover:text-strong active:scale-[0.97]", FOCUS)}>
            Sonra Yap
          </button>
        ) : null}
      </div>
    </m.div>
  );
}

function AllDone({ takeFocus }: { takeFocus: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (takeFocus) heading.current?.focus({ preventScroll: true });
  }, [takeFocus]);
  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.32, ease: EASE }} className="flex flex-col gap-5 p-5 sm:p-7">
      <div>
        <p className="text-base font-medium text-success">Hepsi Tamam</p>
        <h2 ref={heading} tabIndex={-1} className="mt-1 text-heading font-semibold text-strong outline-none">
          Yeni Evine Hoş Geldin
        </h2>
        <p className="mt-2 max-w-[34rem] text-read text-pretty text-body">Yapman gereken bir şey kalmadı. Depozito iadesi hesabına geçince sana haber vereceğiz.</p>
      </div>
      <button
        type="button"
        onClick={() => {
          saveText("tasinma-ozeti.txt", `Taşınma Özeti\n${MOVE.from} - ${MOVE.to}\n${MOVE.day}`);
          setSaved(true);
        }}
        className={cn("inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg bg-overlay px-4 text-base font-medium text-strong shadow-raised ring-1 ring-line transition-[background-color,scale] duration-150 hover:bg-surface active:scale-[0.97]", FOCUS)}>
        <FileText aria-hidden className="size-4" />
        {saved ? "Özet İndirildi" : "Taşınma Özetini İndir"}
      </button>
    </m.div>
  );
}

/* --- Görev listesi ------------------------------------------------------- */

function TaskRow({ task, done, current, later, ready }: { task: MovingTask; done: boolean; current: boolean; later: boolean; ready: boolean }) {
  const waits = TASKS.find((t) => t.id === task.after);
  const note = done ? null : !ready && waits ? `${waits.short} tamamlanınca açılır` : current ? "Şimdi" : later ? "Sonraya bırakıldı" : `${task.minutes} dk`;
  return (
    <li className="flex min-h-11 items-center gap-3 py-1.5">
      <StatusIcon status={done ? "done" : current ? "progress" : ready ? "todo" : "triage"} className={done ? "opacity-55" : current ? "text-primary-ink" : undefined} />
      <span className={cn("min-w-0 flex-1 text-base transition-colors duration-300", done || !ready ? "text-muted" : "text-strong", current && "font-medium")}>
        {task.title}
        <span className="sr-only">{done ? ", bitti" : ""}</span>
      </span>
      {note ? <span className={cn("shrink-0 text-small tabular-nums", current ? "font-medium text-primary-ink" : "text-muted")}>{note}</span> : null}
    </li>
  );
}

function Today({ done, later, last, focusCard, onComplete, onLater, onUndo }: { done: ReadonlySet<TaskId>; later: readonly TaskId[]; last: MovingTask | null; focusCard: boolean; onComplete: (task: MovingTask, from: HTMLElement) => void; onLater: (id: TaskId) => void; onUndo: () => void }) {
  const next = nextTask(done, later);
  const openReady = TASKS.filter((t) => !done.has(t.id) && isReady(t, done)).length;
  return (
    <Shell>
      <div className="mx-auto grid w-full max-w-[68rem] gap-x-10 gap-y-8 px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_17rem] lg:py-10">
        <div className="lg:col-span-2">
          <h1 className="text-heading font-semibold text-balance text-strong">{next ? `Taşınmana ${MOVE.left} Gün Var` : "Taşınma Bitti"}</h1>
          <p className="mt-1 text-read text-muted">
            {done.size} iş tamam, {TASKS.length - done.size} iş kaldı
          </p>
        </div>

        <div className="min-w-0">
          <section aria-label="Sıradaki Adım" className="overflow-hidden rounded-2xl bg-overlay shadow-raised ring-1 ring-line-soft">
            <div className="bg-primary-wash pt-3">
              <Route done={done.size} total={TASKS.length} />
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {next ? (
                <NextCard key={next.id} task={next} takeFocus={focusCard} canPostpone={openReady > 1} onLater={() => onLater(next.id)} onDone={(from) => onComplete(next, from)} />
              ) : (
                <AllDone key="all-done" takeFocus={focusCard} />
              )}
            </AnimatePresence>
          </section>
          <div className="mt-2 flex min-h-11 items-center gap-2 px-1 text-base text-muted">
            <p aria-live="polite">{last ? `${last.short} tamam.` : ""}</p>
            {last ? (
              <button type="button" onClick={onUndo} className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 font-medium text-body hover:text-strong", FOCUS)}>
                <Undo2 aria-hidden className="size-4" />
                Geri Al
              </button>
            ) : null}
          </div>

          <section aria-labelledby="all-tasks" className="mt-4">
            <h2 id="all-tasks" className="text-title font-semibold text-strong">
              Bütün İşler
            </h2>
            <div className="mt-4 grid gap-6">
              {PHASES.map((phase) => (
                <div key={phase.id}>
                  <h3 className="text-base text-muted">{phase.label}</h3>
                  <ul className="mt-1">
                    {TASKS.filter((t) => t.phase === phase.id).map((t) => (
                      <TaskRow key={t.id} task={t} done={done.has(t.id)} current={next?.id === t.id} later={later.includes(t.id)} ready={isReady(t, done)} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside aria-label="Taşınma Bilgileri" className="self-start rounded-2xl bg-surface p-5">
          <h2 className="text-read font-semibold text-strong">Taşınma Günü</h2>
          <dl className="mt-4 grid gap-4 text-base">
            <Fact icon={CalendarDays} label="Tarih" value={MOVE.day} />
            <Fact icon={Truck} label="Nakliye" value="Poyraz Nakliyat, 09.00" />
            <Fact icon={Building2} label="Eski Ev" value={MOVE.from} />
            <Fact icon={House} label="Yeni Ev" value={MOVE.to} />
          </dl>
        </aside>
      </div>
    </Shell>
  );
}

function Fact({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="relative pl-7">
      <dt className="text-small text-muted">
        <Icon aria-hidden className="absolute top-0.5 left-0 size-4" strokeWidth={1.75} />
        {label}
      </dt>
      <dd className="text-strong">{value}</dd>
    </div>
  );
}

/* --- İnternet nakli: ekran başına tek soru ------------------------------- */

function Choice<T extends string>({ name, value, label, hint, badge, checked, onChange }: { name: string; value: T; label: string; hint: string; badge?: string; checked: boolean; onChange: (v: T) => void }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-xl bg-overlay p-4 ring-1 transition-[box-shadow,background-color,scale] duration-150 active:scale-[0.99]",
        "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-line-focus",
        checked ? "bg-primary-wash ring-2 ring-primary" : "ring-line hover:bg-surface",
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="sr-only" />
      <span className="min-w-0 flex-1">
        <span className="block text-read font-medium text-strong">{label}</span>
        <span className="block text-base text-body">{hint}</span>
      </span>
      {badge ? <span className="shrink-0 text-small font-medium text-primary-ink">{badge}</span> : null}
    </label>
  );
}

function VisitPreview({ day, slot, note }: { day: DayId; slot: SlotId | null; note: string }) {
  const chosen = VISIT_DAYS.find((d) => d.id === day);
  return (
    <div className="rounded-2xl bg-overlay p-5 shadow-raised ring-1 ring-line-soft sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-primary-wash text-primary-ink">
          <Wifi aria-hidden className="size-5" strokeWidth={1.75} />
        </span>
        <div>
          <p className="text-read font-semibold text-strong">Bağlantı Randevusu</p>
          <p className="text-base text-muted">{note}</p>
        </div>
      </div>
      <ol aria-hidden className="mt-6 grid grid-cols-5 gap-2 text-center">
        {[
          { id: "sat", num: "2", name: "Cmt" },
          { id: "sun", num: "3", name: "Paz" },
          { id: "mon", num: "4", name: "Pzt" },
          { id: "tue", num: "5", name: "Sal" },
          { id: "wed", num: "6", name: "Çar" },
        ].map((d) => (
          <li key={d.id} className={cn("relative rounded-lg py-3 transition-colors duration-200", d.id === day ? "bg-primary text-on-primary" : "bg-surface text-muted")}>
            <span className="block text-small">{d.name}</span>
            <span className="block text-title font-semibold tabular-nums">{d.num}</span>
          </li>
        ))}
      </ol>
      <dl className="mt-6 grid gap-4 text-base">
        <Fact icon={CalendarDays} label="Gün" value={chosen?.label ?? ""} />
        <Fact icon={Clock} label="Saat" value={slot ? (SLOTS.find((s) => s.id === slot)?.label ?? "") : "Sonraki adımda"} />
        <Fact icon={House} label="Adres" value={MOVE.to} />
      </dl>
    </div>
  );
}

function SummaryRow({ label, value, to }: { label: string; value: string; to: number }) {
  const { goTo } = useStepFlow();
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-3">
      <dt className="text-base text-muted">{label}</dt>
      <dd className="text-read font-medium text-strong">{value}</dd>
      <dd className="col-start-2 row-span-2 row-start-1">
        <button type="button" aria-label={`Değiştir: ${label}`} onClick={() => void goTo(to)} className={cn("min-h-11 rounded-md px-2 text-base font-medium text-primary-ink underline-offset-4 hover:underline", FOCUS)}>
          Değiştir
        </button>
      </dd>
    </div>
  );
}

const INTERNET_STEPS = 4;
const REVIEW = 2;

function InternetFlow({ initialStep = 0, onClose, onFinish }: { initialStep?: number; onClose: () => void; onFinish: () => void }) {
  const [step, setStep] = useState(initialStep);
  const [day, setDay] = useState<DayId>("sat");
  const [slot, setSlot] = useState<SlotId>("noon");
  /** Kontrol ekranından düzeltmeye gelindiyse sonraki durak yine kontrol. */
  const [reviewed, setReviewed] = useState(initialStep >= REVIEW);
  const bloom = useSuccessBloom();
  const mark = useRef<HTMLSpanElement>(null);
  const sent = step === INTERNET_STEPS - 1;
  const dayLabel = VISIT_DAYS.find((d) => d.id === day)?.label ?? "";
  const slotLabel = SLOTS.find((s) => s.id === slot)?.label ?? "";

  useEffect(() => {
    if (!sent) return;
    const timer = window.setTimeout(() => bloom(mark.current), 260);
    return () => window.clearTimeout(timer);
  }, [sent, bloom]);

  const change = (to: number) => {
    if (to === REVIEW) setReviewed(true);
    setStep(to);
  };

  const close = (
    <button type="button" onClick={onClose} className={cn("min-h-11 rounded-md px-2 text-base font-medium text-body hover:text-strong", FOCUS)}>
      Listeye Dön
    </button>
  );
  const bar = sent ? (
    <StepAction onClick={onFinish} className="w-full sm:ml-auto sm:w-auto">
      Sıradaki Adıma Geç
    </StepAction>
  ) : (
    <>
      {step === 0 ? close : <StepBack />}
      <StepAction to={step === 0 && !reviewed ? 1 : step === REVIEW ? REVIEW + 1 : REVIEW} task={step === REVIEW ? pause : undefined} arrow={step !== REVIEW}>
        {step === REVIEW ? "Talebi Gönder" : reviewed ? "Değişikliği Kaydet" : step === 0 ? "Saati Seç" : "Bilgileri Kontrol Et"}
      </StepAction>
    </>
  );

  return (
    <StepFlow step={step} total={INTERNET_STEPS} onStepChange={change} label="İnternet Nakli">
      <StepLayout brand={<Brand />} preview={<VisitPreview day={day} slot={step === 0 && !reviewed ? null : slot} note={sent ? "Talebin alındı" : step === REVIEW ? "Göndermeye hazır" : "Seçtikçe burada görünür"} />} previewLabel="Randevu Özeti" bar={bar}>
        {step === 0 ? (
          <>
            <StepHeading description="Teknisyen yeni evine gelecek, birinin evde olması gerekiyor.">İnternet Hangi Gün Bağlansın?</StepHeading>
            <StepItem order={1} className="mt-6">
              <div role="radiogroup" aria-label="Bağlantı Günü" className="grid gap-2.5">
                {VISIT_DAYS.map((d) => (
                  <Choice key={d.id} name="visit-day" value={d.id} label={d.label} hint={d.hint} badge={d.id === "sat" ? "Önerilen" : undefined} checked={day === d.id} onChange={setDay} />
                ))}
              </div>
            </StepItem>
          </>
        ) : null}
        {step === 1 ? (
          <>
            <StepHeading description="Teknisyen bu aralıkta gelir, yola çıkınca mesaj atar.">Hangi Saat Aralığı Uygun?</StepHeading>
            <StepItem order={1} className="mt-6">
              <div role="radiogroup" aria-label="Saat Aralığı" className="grid gap-2.5">
                {SLOTS.map((s) => (
                  <Choice key={s.id} name="visit-slot" value={s.id} label={s.label} hint={s.hint} badge={s.id === "noon" ? "Önerilen" : undefined} checked={slot === s.id} onChange={setSlot} />
                ))}
              </div>
            </StepItem>
          </>
        ) : null}
        {step === REVIEW ? (
          <>
            <StepHeading description="Gönderdikten sonra da randevudan bir gün öncesine kadar değiştirebilirsin.">Bilgileri Kontrol Et</StepHeading>
            <StepItem order={1} className="mt-6">
              <dl className="divide-y divide-line-soft border-y border-line-soft">
                <SummaryRow label="Gün" value={dayLabel} to={0} />
                <SummaryRow label="Saat" value={slotLabel} to={1} />
              </dl>
            </StepItem>
          </>
        ) : null}
        {sent ? (
          <>
            <StepItem order={0}>
              <span ref={mark} className="mb-5 inline-grid size-12 place-items-center rounded-full bg-success-wash text-success">
                <Wifi aria-hidden className="size-6" strokeWidth={1.75} />
              </span>
            </StepItem>
            <StepHeading description={`Teknisyen ${dayLabel} günü ${slotLabel} arasında gelecek.`}>Nakil Talebin Alındı</StepHeading>
            <StepItem order={1} className="mt-6">
              <p className="text-read text-body">Şimdi yapman gereken bir şey yok. Bir gün önce hatırlatacağız, eski evdeki internetin taşınana kadar açık kalacak.</p>
            </StepItem>
          </>
        ) : null}
      </StepLayout>
    </StepFlow>
  );
}

/* --- Uygulama ------------------------------------------------------------ */

export type MovingGuideProps = {
  /** Açılışta bitmiş işler. */
  initialDone?: readonly TaskId[];
  /** Verilirse internet nakli bu adımda açılır (0-3). */
  internetStep?: number;
};

export function MovingGuide({ initialDone = START_DONE, internetStep }: MovingGuideProps) {
  const [doneList, setDoneList] = useState<readonly TaskId[]>(initialDone);
  const [later, setLater] = useState<readonly TaskId[]>([]);
  const [last, setLast] = useState<TaskId | null>(null);
  const [open, setOpen] = useState(internetStep !== undefined);
  /** İlk açılışta odak çalınmaz; bir işten sonra kart başlığına geçer. */
  const [touched, setTouched] = useState(false);
  const bloom = useSuccessBloom();
  const done = useMemo(() => new Set(doneList), [doneList]);

  function complete(id: TaskId, from?: HTMLElement) {
    // Kutlama yalnız son işte: her satırda kutlanan liste kalanı gizler.
    if (from && doneList.length + 1 === TASKS.length) bloom(from);
    setTouched(true);
    setDoneList((list) => (list.includes(id) ? list : [...list, id]));
    setLast(id);
  }

  if (open) {
    return (
      <InternetFlow
        initialStep={internetStep}
        onClose={() => {
          setTouched(true);
          setOpen(false);
        }}
        onFinish={() => {
          complete("internet");
          setOpen(false);
        }}
      />
    );
  }
  return (
    <Today
      done={done}
      later={later}
      last={TASKS.find((t) => t.id === last) ?? null}
      focusCard={touched}
      onComplete={(task, from) => (task.id === "internet" ? setOpen(true) : complete(task.id, from))}
      onLater={(id) => {
        setTouched(true);
        setLater((list) => [...list.filter((x) => x !== id), id]);
      }}
      onUndo={() => {
        setTouched(true);
        setDoneList((list) => list.filter((x) => x !== last));
        setLater((list) => list.filter((x) => x !== last));
        setLast(null);
      }}
    />
  );
}
