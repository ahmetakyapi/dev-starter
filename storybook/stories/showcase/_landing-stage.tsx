"use client";

import { ArrowLeft, Bot, CalendarCheck, ChevronDown, Filter, Inbox, ListChecks, Mail, MessageSquare, NotebookPen, Phone, Search, Sparkles, Truck, Users } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { DigitRoll } from "@/components/ui/digit-roll";
import { GlossTile } from "@/components/ui/gloss-tile";
import { StatusIcon } from "@/components/ui/status-icon";
import { cn } from "@/lib/utils";
import { useSceneLoop } from "../_lib/scenes";
import { DELAYED, EVENTS, OPEN_TICKETS, clock, customer, member } from "./_data";

/**
 * Tanıtım kahramanının vitrini: Pusula gelen kutusu, kendi kendine oynayan
 * "ekran kaydı" (Sakin Akış → akış karesi). Adımlar: sıradaki talep seçilir,
 * asistan yanıt taslağını yazar, gönderilince satır "Yanıtlandı" olur ve
 * sayaç düşer. Görünüm dışında ve hareket azaltmada son karede durur.
 * Ekran görüntüsü değil: katalog bileşenleri ve Pusula verisi (`_data.ts`).
 * İçerik `aria-hidden`; kartın başlığı ne gösterdiğini söyler. `compact`:
 * telefonda okunur kalan dar düzen (liste + taslak, kenar çubuğu yok).
 * Dosyanın sonunda telefon maketlerinin ekranları (`PhoneInbox`…): satırlar
 * boş çubuk değil, aynı gelen kutusunun verisi.
 */

const CHANNEL = { "E-Posta": Mail, Telefon: Phone, "Canlı Sohbet": MessageSquare, "Web Formu": NotebookPen } as const;
const ROWS = OPEN_TICKETS.slice(0, 6).map((t, i) => ({
  id: t.id,
  subject: t.subject,
  message: t.preview,
  assignee: member(t.assignee).name,
  who: customer(t.customerId).contact,
  company: customer(t.customerId).name,
  channel: t.channel,
  sla: ["12 dk", "28 dk", "1 sa", "2 sa", "3 sa", "5 sa"][i],
}));
const DRAFT = "Merhaba, gecikme için özür dileriz. Koliniz aktarma merkezinde; yarın dağıtıma çıkmasını istedik.";

export function InboxScene({ compact = false }: { compact?: boolean }) {
  // 0: ilk satır seçili · 1-3: taslak yazılır · 4: gönderildi · 5: sıradaki seçilir · 6: bekleme.
  const { ref, step } = useSceneLoop(7, 1100, 4);
  const sent = step >= 4;
  const active = step >= 5 ? 1 : 0;
  const words = DRAFT.split(" ");
  // Sıradaki talebe geçince taslak alanı boşalır: önceki müşterinin yanıtı burada kalmaz.
  const shown = step === 0 || active === 1 ? 0 : step >= 3 ? words.length : Math.round((words.length * step) / 3);
  const row = ROWS[active];
  const answered = sent && active === 0;
  const draftState = answered ? "Gönderildi" : active === 1 || step === 0 ? "Talebi Okuyor" : step >= 3 ? "Taslak Hazır" : "Yazıyor";
  const list = (
    <ul className="grid">
      {ROWS.slice(0, compact ? 3 : ROWS.length).map((r, i) => {
        const Icon = CHANNEL[r.channel];
        const done = i === 0 && sent;
        return (
          <li key={r.id} className={cn("grid gap-0.5 border-b border-line-soft px-3 py-3 transition-colors duration-300", i === active ? "bg-primary-wash" : "")}>
            <span className="flex items-center gap-2">
              <StatusIcon status={done ? "done" : i < 2 ? "progress" : "todo"} size={14} />
              <span className="min-w-0 flex-1 truncate font-medium text-strong">{r.company}</span>
              <span className={cn("text-[12px] tabular-nums", done ? "text-success" : i === 0 ? "text-danger" : "text-muted")}>{done ? "Yanıtlandı" : r.sla}</span>
            </span>
            <span className="flex items-center gap-2 pl-[22px] text-[12px] text-muted">
              <Icon className="size-3 shrink-0" />
              <span className="truncate">{r.subject}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
  /* Asistan taslağı: kelime kelime yazılır, göndermeden önce insan okur. */
  const draft = (
    <div className="grid gap-2 rounded-xl bg-overlay p-3 ring-1 ring-line">
      <span className="flex items-center gap-1.5 text-[12px] text-primary-ink">
        <Sparkles className="size-3.5" /> Hazırlayan: Asistan
        <span className="ml-auto text-muted">{draftState}</span>
      </span>
      <p className={cn("text-strong", compact ? "min-h-[80px]" : "min-h-[60px]")}>
        {words.slice(0, shown).join(" ")}
        {!sent && step > 0 && step < 3 && <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-strong motion-reduce:animate-none" />}
      </p>
      <div className="flex items-center gap-2">
        <span className="rounded-full px-3 py-1 text-muted ring-1 ring-line">Düzenle</span>
        <span className={cn("ml-auto rounded-full px-3.5 py-1 transition-colors duration-300", answered ? "bg-success-wash text-success" : step >= 3 && active === 0 ? "bg-strong text-page" : "bg-surface text-muted")}>
          {answered ? "Gönderildi" : "Yanıtı Gönder"}
        </span>
      </div>
    </div>
  );

  if (compact) {
    return (
      <div ref={ref} aria-hidden className="grid w-[340px] overflow-hidden rounded-[14px] bg-page text-[14px] leading-5 text-body ring-1 ring-line">
        <div className="flex items-center gap-2 border-b border-line-soft px-3 py-3">
          <Inbox className="size-4 text-muted" />
          <span className="font-medium text-strong">Gelen Kutusu</span>
          <span className="ml-auto text-[12px] text-muted tabular-nums">
            <DigitRoll value={sent ? OPEN_TICKETS.length - 1 : OPEN_TICKETS.length} /> açık
          </span>
        </div>
        {list}
        <div className="p-3">{draft}</div>
      </div>
    );
  }

  return (
    <div ref={ref} aria-hidden className="grid h-[496px] w-[1040px] grid-cols-[180px_340px_minmax(0,1fr)] overflow-hidden rounded-[14px] bg-page text-[13px] leading-5 text-body ring-1 ring-line">
      {/* Kenar çubuğu */}
      <aside className="flex flex-col gap-0.5 bg-surface p-2">
        <div className="flex items-center gap-1.5 px-1.5 py-1 text-strong">
          <span className="grid size-5 place-items-center rounded-md bg-strong text-[10px] font-medium text-page">P</span>
          Pusula <ChevronDown className="size-3 text-soft" />
        </div>
        {[
          [Inbox, "Gelen Kutusu", sent ? OPEN_TICKETS.length - 1 : OPEN_TICKETS.length],
          [ListChecks, "Görevler", 8],
          [Users, "Müşteriler"],
          [Bot, "Asistan"],
        ].map(([Icon, label, n], i) => {
          const I = Icon as typeof Inbox;
          return (
            <span key={label as string} className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5", i === 0 ? "bg-overlay text-strong shadow-raised" : "text-muted")}>
              <I className="size-3.5" /> {label as string}
              {n !== undefined && (
                <span className="ml-auto rounded bg-primary-wash px-1 text-[11px] text-strong tabular-nums">
                  <DigitRoll value={n as number} />
                </span>
              )}
            </span>
          );
        })}
        <div className="mt-auto grid gap-1 rounded-lg bg-overlay p-2 ring-1 ring-line-soft">
          <span className="text-[12px] text-muted">Bu Hafta</span>
          <span className="text-[18px] leading-6 text-strong tabular-nums">
            <DigitRoll value={sent ? 43 : 42} /> <span className="text-[12px] text-soft">yanıt</span>
          </span>
        </div>
      </aside>

      {/* Liste */}
      <section className="flex min-w-0 flex-col border-x border-line-soft">
        <div className="flex items-center gap-2 border-b border-line-soft px-3 py-2.5">
          <span className="text-[14px] font-medium text-strong">Gelen Kutusu</span>
          <span className="ml-auto flex items-center gap-1 rounded-md px-1.5 text-muted ring-1 ring-line">
            <Filter className="size-3" /> Öncelik
          </span>
          <Search className="size-3.5 text-muted" />
        </div>
        {list}
      </section>

      {/* Konuşma */}
      <section className="flex min-w-0 flex-col">
        <div className="flex items-center gap-2 border-b border-line-soft px-4 py-2.5 text-muted">
          <ArrowLeft className="size-3.5" />
          <span className="truncate text-strong">{row.subject}</span>
          <span className="ml-auto font-mono text-[11px] text-soft">{row.id}</span>
        </div>
        <div className="flex flex-1 flex-col gap-3 overflow-hidden p-4">
          <div className="flex items-start gap-2.5">
            <Avatar name={row.who} size="sm" className="size-7 text-[10px]" />
            <div className="grid gap-1 rounded-xl bg-surface px-3 py-2">
              <span className="text-[12px] text-muted">
                {row.who} · {row.company}
              </span>
              <span className="text-strong">{row.message}</span>
            </div>
          </div>
          <span className="mx-auto rounded-full bg-surface px-2.5 py-0.5 text-[11px] text-muted">{row.assignee} talebi üstlendi</span>
          <div className="mt-auto">{draft}</div>
        </div>
      </section>
    </div>
  );
}

/* --- Telefon maketlerinin ekranları (süs; çağıran `aria-hidden` verir) --- */

function PhoneHead({ title, note }: { title: string; note: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 px-1 pt-3 pb-2">
      <p className="text-base font-semibold text-strong">{title}</p>
      <p className="text-micro text-muted tabular-nums">{note}</p>
    </div>
  );
}

export function PhoneInbox() {
  return (
    <div className="grid px-3 pb-6 text-left">
      <PhoneHead title="Gelen Kutusu" note={`${OPEN_TICKETS.length} açık`} />
      {OPEN_TICKETS.slice(0, 7).map((t) => (
        <div key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 border-t border-line-soft px-1 py-2">
          <Avatar name={customer(t.customerId).contact} size="sm" className="size-7 text-[10px]" />
          <span className="min-w-0">
            <span className="block truncate text-micro font-medium text-strong">{customer(t.customerId).name}</span>
            <span className="block truncate text-micro text-muted">{t.subject}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export function PhoneOrders() {
  return (
    <div className="grid gap-2 px-3 pb-6 text-left">
      <PhoneHead title="Geciken Siparişler" note={String(DELAYED.length)} />
      {DELAYED.map((o) => (
        <div key={o.id} className="grid gap-0.5 rounded-lg bg-surface px-3 py-2.5">
          <span className="truncate text-micro font-medium text-strong">{customer(o.customerId).name}</span>
          <span className="truncate text-micro text-muted">{o.items}</span>
          <span className="text-micro text-primary-ink">Yanıt taslağı hazır</span>
        </div>
      ))}
    </div>
  );
}

export function PhoneAlerts() {
  const rows = [
    { icon: Inbox, tone: "chart-1", title: "Yeni Talep", text: `${customer(OPEN_TICKETS[0].customerId).name}: ${OPEN_TICKETS[0].subject}` },
    { icon: Truck, tone: "chart-3", title: "Geciken Sipariş", text: `${customer(DELAYED[0].customerId).name}: ${DELAYED[0].items}` },
    { icon: CalendarCheck, tone: "chart-2", title: `Bugün ${clock.format(EVENTS[1].date)}`, text: EVENTS[1].title },
    { icon: MessageSquare, tone: "chart-5", title: "Taslak Hazır", text: "Göndermeden önce oku ve onayla" },
    { icon: ListChecks, tone: "chart-4", title: `Yarın ${clock.format(EVENTS[2].date)}`, text: EVENTS[2].title },
  ] as const;
  return (
    <div className="grid gap-2 px-3 pb-6 text-left">
      <PhoneHead title="Bildirimler" note="Bugün" />
      {rows.map((r) => (
        <div key={r.title} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 rounded-xl bg-surface p-2.5">
          <GlossTile icon={r.icon} tone={r.tone} size="sm" />
          <span className="min-w-0">
            <span className="block text-small font-medium text-strong">{r.title}</span>
            <span className="line-clamp-2 text-micro text-muted">{r.text}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
