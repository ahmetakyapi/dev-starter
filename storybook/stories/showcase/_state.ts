"use client";

import { useCallback, useMemo, useState } from "react";
import type { MatrixValue } from "@/components/ui/channel-matrix";
import { TICKETS, clock, shortDate, type Ticket } from "./_data";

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

export function useSharedState() {
  const [overrides, setOverrides] = useState<Readonly<Record<string, Partial<Ticket>>>>({});
  const [archived, setArchived] = useState<readonly string[]>([]);
  const [prefs, setPrefs] = useState<NotificationPrefs>(DEFAULT_PREFS);
  const [carrier, setCarrier] = useState<CarrierStatus>("expired");

  const tickets = useMemo(
    () => TICKETS.filter((t) => !archived.includes(t.id)).map((t): Ticket => ({ ...t, ...overrides[t.id] })),
    [overrides, archived],
  );
  const patchTickets = useCallback(
    (ids: readonly string[], change: Partial<Ticket>) => setOverrides((o) => ({ ...o, ...Object.fromEntries(ids.map((id) => [id, { ...o[id], ...change }])) })),
    [],
  );
  const archiveTickets = useCallback((ids: readonly string[]) => setArchived((a) => [...a, ...ids]), []);
  const restoreTickets = useCallback((ids: readonly string[]) => setArchived((a) => a.filter((id) => !ids.includes(id))), []);

  return useMemo(
    () => ({ tickets, patchTickets, archiveTickets, restoreTickets, prefs, setPrefs, carrier, setCarrier }),
    [tickets, patchTickets, archiveTickets, restoreTickets, prefs, carrier],
  );
}

export type SharedState = ReturnType<typeof useSharedState>;
