// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import { Laptop, LogOut, MapPin, Smartphone, Tablet } from "lucide-react";
import { useId, useRef, useState } from "react";
import { InlineConfirm } from "./inline-confirm";
import { cn } from "../utils";

/**
 * Açık oturumlar: hesaba girilmiş cihazlar. Güvenlik ayarı; "bu ben miyim?"
 * sorusunu cihaz, yer ve zamanla cevaplar, tanımadığını oracıkta kapatır.
 *
 * NE ZAMAN DEĞİL: kim ne yaptı dökümü `audit-log.tsx`; uygulamaların erişimi
 * `integration-card.tsx` ya da `api-key-list.tsx`.
 *
 * BU CİHAZ en üstte, rozetli ve kapatılamaz: kendini dışarı atmak çıkış
 * butonunun işi. `unusual` yer rozetle ve ikonla ayrılır; kırmızı değil
 * uyarı rengi, çünkü yalnız "alışılmadık", suçlama değil.
 *
 * YER VE CİHAZ TAHMİNDİR (IP ve tarayıcı bilgisinden): altında yazar. İlçe
 * düzeyi gösterilmez, şehir yeter.
 * Oturumu kapatan Server Action oturumun sahibini kendisi doğrular.
 *
 *   import type { Session } from "./session-list";
 *
 *   export function Sessions() {
 *     const [sessions, setSessions] = useState<Session[]>([
 *       { id: "1", device: "Dizüstü Bilgisayar", kind: "computer", client: "Tarayıcı", place: "İstanbul", lastSeen: "Şimdi etkin", current: true },
 *       { id: "2", device: "Telefon", kind: "phone", client: "Mobil Uygulama", place: "İzmir", lastSeen: "2 gün önce", unusual: true },
 *     ]);
 *     return (
 *       <SessionList
 *         sessions={sessions}
 *         onEnd={(id) => setSessions((list) => list.filter((s) => s.id !== id))}
 *         onEndOthers={() => setSessions((list) => list.filter((s) => s.current))}
 *       />
 *     );
 *   }
 */

const ICON = { computer: Laptop, phone: Smartphone, tablet: Tablet } as const;

export type Session = {
  id: string;
  /** "MacBook Pro", "Android Telefon". */
  device: string;
  kind: keyof typeof ICON;
  /** "Chrome", "Pusula iOS". */
  client: string;
  place: string;
  /** "Şimdi açık", "2 saat önce". */
  lastSeen: string;
  current?: boolean;
  unusual?: boolean;
};

type SessionListProps = {
  title?: string;
  titleAs?: "h2" | "h3" | "h4";
  sessions: readonly Session[];
  onEnd: (id: string) => void | Promise<unknown>;
  onEndOthers?: () => void | Promise<unknown>;
  className?: string;
};

export function SessionList({ title = "Açık Oturumlar", titleAs: Title = "h3", sessions, onEnd, onEndOthers, className }: SessionListProps) {
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const [said, setSaid] = useState("");
  const list = [...sessions].sort((a, b) => Number(b.current ?? false) - Number(a.current ?? false) || Number(b.unusual ?? false) - Number(a.unusual ?? false));
  const others = sessions.filter((s) => !s.current).length;

  async function end(run: () => void | Promise<unknown>, text: string) {
    await run();
    setSaid(text);
    heading.current?.focus();
  }

  return (
    <section aria-labelledby={id} className={cn("min-w-0", className)}>
      <header className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="min-w-0">
          <Title ref={heading} id={id} tabIndex={-1} className="text-base font-semibold text-strong">
            {title}
          </Title>
          <p className="text-small text-body">{others ? `Bu cihaz ve ${others} başka oturum` : "Yalnız bu cihazda açık"}</p>
        </div>
        {onEndOthers && others > 1 ? (
          <InlineConfirm tone="neutral" icon={LogOut} question={`${others} Oturum Kapansın mı?`} confirmLabel="Kapat" doneLabel="Kapatıldı" onConfirm={() => end(onEndOthers, "Öteki oturumlar kapatıldı")}>
            Ötekileri Kapat
          </InlineConfirm>
        ) : null}
      </header>
      <ul aria-labelledby={id} className="divide-y divide-line-soft rounded-xl bg-overlay shadow-raised ring-1 ring-line-soft">
        {list.map((session) => {
          const Icon = ICON[session.kind];
          return (
            <li key={session.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3 sm:px-4">
              <span
                aria-hidden
                className={cn(
                  "relative grid size-11 shrink-0 place-items-center rounded-lg",
                  session.current ? "bg-primary-wash text-primary-ink" : session.unusual ? "bg-warning-wash text-warning" : "bg-surface-raised text-body",
                )}
              >
                <Icon className="size-5" strokeWidth={1.75} />
                {session.current ? <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full bg-success ring-2 ring-overlay" /> : null}
              </span>
              <div className="min-w-0 flex-1 basis-32">
                <p className="text-base font-semibold text-strong">{session.device}</p>
                <p className="text-small text-body">
                  {session.client}, {session.place}
                </p>
                {/* The tag opens the line: down the list every tag starts in the same column, whatever the device is called. */}
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-small text-muted">
                  {session.current ? <span className="rounded-sm bg-primary-wash px-1.5 py-0.5 text-micro font-semibold text-primary-ink">Bu Cihaz</span> : null}
                  {session.unusual ? (
                    <span className="inline-flex items-center gap-1 rounded-sm bg-warning-wash px-1.5 py-0.5 text-micro font-semibold text-warning">
                      <MapPin aria-hidden className="size-3" strokeWidth={2.25} />
                      Yeni Konum
                    </span>
                  ) : null}
                  {session.lastSeen}
                </p>
              </div>
              {session.current ? null : (
                <InlineConfirm
                  className="ml-auto"
                  tone="neutral"
                  label={`Kapat: ${session.device}, ${session.place}`}
                  question="Oturum Kapansın mı?"
                  confirmLabel="Kapat"
                  doneLabel="Kapatıldı"
                  onConfirm={() => end(() => onEnd(session.id), `${session.device} oturumu kapatıldı`)}
                >
                  Kapat
                </InlineConfirm>
              )}
            </li>
          );
        })}
      </ul>
      <p className="pt-2 text-small text-muted">Konum internet adresinden tahmin edilir, birkaç şehir şaşabilir.</p>
      <span role="status" className="sr-only">
        {said}
      </span>
    </section>
  );
}
