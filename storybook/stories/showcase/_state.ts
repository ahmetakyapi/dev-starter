"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { MatrixValue } from "@/components/ui/channel-matrix";
import type { Task } from "@/components/ui/task-list";
import { EVENTS, MY_TASKS, TICKETS, TODAY, clock, shortDate, type CalendarEvent, type Ticket } from "./_data";

/**
 * Birden çok ekranın gösterdiği durum tek yerde: talep listesi (Gelen Kutusu,
 * kenar çubuğu, komut paleti), bildirim tercihleri (Bildirimler, Ayarlar) ve
 * kargo bağlantısı. `PusulaApp` bir kez kurar, sayfalar `useApp()` ile okur.
 */

/** Saat noktayla ("10.12"): TDK yazımı. Uygulamanın düz metin saatleri de böyle. */
export const dotClock = (d: Date) => clock.format(d).replace(":", ".");
export const dotDateTime = (d: Date) => `${shortDate.format(d)}, ${dotClock(d)}`;

export type ChannelId = "app" | "mail" | "sms";

export type NotificationPrefs = {
  /** Olay × kanal. Olayın listesi boşsa o olay hiç haber vermez. */
  matrix: MatrixValue;
  /** Kanalın kendisi: kapalıysa hiçbir olay o yoldan gitmez. */
  channels: Readonly<Record<ChannelId, boolean>>;
  quiet: string | null;
  digest: string | null;
  /** Günlük özetin dakikası (08.30 = 510). */
  digestAt: number;
};

export const DEFAULT_MATRIX: MatrixValue = {
  acil: ["app", "mail", "sms"],
  bahsedilme: ["app", "mail"],
  onay: ["app", "mail"],
  gecikme: ["app", "mail"],
  sla: ["app", "sms"],
  baglanti: ["app", "mail"],
  ozet: ["app", "mail"],
  guvenlik: ["app", "mail"],
};

const DEFAULT_PREFS: NotificationPrefs = {
  matrix: DEFAULT_MATRIX,
  channels: { app: true, mail: true, sms: true },
  quiet: "20-08",
  digest: "gunluk",
  digestAt: 8 * 60 + 30,
};

/** Kargo anahtarının süresi bugün 10.00'da doldu; yenilenene dek takip durur. */
export type CarrierStatus = "expired" | "connected";

/** Something that happened to a ticket in this session, appended to its seeded event flow. */
export type TicketLog = { id: string; ticketId: string; title: string; tone: "primary" | "success" | "warning" };
const STATUS_LOG: Record<Ticket["status"], Pick<TicketLog, "title" | "tone">> = {
  Açık: { title: "Yeniden Açıldı", tone: "primary" },
  Beklemede: { title: "Beklemeye Alındı", tone: "warning" },
  Çözüldü: { title: "Çözüldü Olarak Kapatıldı", tone: "success" },
};

/** Tablo yoğunluğu: Ayarlar → Görünüm seçer, Gelen Kutusu uygular. */
export type TableDensity = "comfortable" | "compact";
export const TICKETS_PER_PAGE: Record<TableDensity, number> = { comfortable: 8, compact: 14 };

export function useSharedState() {
  const [overrides, setOverrides] = useState<Readonly<Record<string, Partial<Ticket>>>>({});
  const [archived, setArchived] = useState<readonly string[]>([]);
  const [prefs, setPrefs] = useState<NotificationPrefs>(DEFAULT_PREFS);
  const [carrier, setCarrier] = useState<CarrierStatus>("expired");
  /** Onaylanan taslaklar: talep numarası → gönderilen metin. Gelen Kutusu ve Asistan aynı kaydı okur. */
  const [replies, setReplies] = useState<Readonly<Record<string, string>>>({});
  const [events, setEvents] = useState<readonly CalendarEvent[]>(EVENTS);
  const [tasks, setTasks] = useState<readonly Task[]>(MY_TASKS);
  /** Ekip Kararı anketindeki oy. */
  const [vote, setVote] = useState<string | null>(null);
  const [density, setDensity] = useState<TableDensity>("comfortable");
  const [log, setLog] = useState<readonly TicketLog[]>([]);
  const logSeq = useRef(0);

  const tickets = useMemo(
    () => TICKETS.filter((t) => !archived.includes(t.id)).map((t): Ticket => ({ ...t, ...overrides[t.id] })),
    [overrides, archived],
  );
  const patchTickets = useCallback(
    (ids: readonly string[], change: Partial<Ticket>) => setOverrides((o) => ({ ...o, ...Object.fromEntries(ids.map((id) => [id, { ...o[id], ...change }])) })),
    [],
  );
  /** Records the status change and returns its entry ids, so an undo removes only those. */
  const logStatus = useCallback((ticketIds: readonly string[], status: Ticket["status"]) => {
    const entries = ticketIds.map((ticketId) => ({ id: `log-${++logSeq.current}`, ticketId, ...STATUS_LOG[status] }));
    setLog((l) => [...l, ...entries]);
    return entries.map((e) => e.id);
  }, []);
  const unlog = useCallback((ids: readonly string[]) => setLog((l) => l.filter((e) => !ids.includes(e.id))), []);
  /** Yanıt gidince sıra müşteriye geçer; ilk yanıtsa süresi şu ana kadar geçen dakikadır. */
  const sendReplies = useCallback((list: readonly { ticket: Ticket; body: string }[]) => {
    setReplies((r) => ({ ...r, ...Object.fromEntries(list.map(({ ticket, body }) => [ticket.id, body])) }));
    setOverrides((o) => ({
      ...o,
      ...Object.fromEntries(
        list.map(({ ticket: t }) => [
          t.id,
          { ...o[t.id], status: "Beklemede" as const, messages: t.messages + 1, firstResponseMin: t.firstResponseMin ?? Math.max(1, Math.round((TODAY.getTime() - t.date.getTime()) / 60_000)) },
        ]),
      ),
    }));
    logStatus(list.map(({ ticket }) => ticket.id), "Beklemede");
  }, [logStatus]);
  const archiveTickets = useCallback((ids: readonly string[]) => setArchived((a) => [...a, ...ids]), []);
  const restoreTickets = useCallback((ids: readonly string[]) => setArchived((a) => a.filter((id) => !ids.includes(id))), []);

  return useMemo(
    () => ({
      tickets, patchTickets, archiveTickets, restoreTickets, replies, sendReplies, log, logStatus, unlog,
      prefs, setPrefs, carrier, setCarrier, events, setEvents, tasks, setTasks, density, setDensity, vote, setVote,
    }),
    [tickets, patchTickets, archiveTickets, restoreTickets, replies, sendReplies, log, logStatus, unlog, prefs, carrier, events, tasks, density, vote],
  );
}

export type SharedState = ReturnType<typeof useSharedState>;
