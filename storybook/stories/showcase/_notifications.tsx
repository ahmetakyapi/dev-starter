"use client";

import { useState, type ReactNode } from "react";
import {
  AlarmClock,
  Bell,
  BellOff,
  CalendarPlus,
  Check,
  CircleCheck,
  HardDrive,
  Mail,
  MailOpen,
  MessageSquareReply,
  Moon,
  MoreHorizontal,
  Plug,
  Settings2,
  Smartphone,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { toast } from "@/components/ui/toast";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { ChannelMatrix } from "@/components/ui/channel-matrix";
import { dissolveOut } from "@/components/ui/dissolve";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select } from "@/components/ui/select";
import { Sheet } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import type { NotificationItem } from "@/components/ui/notification-center";
import { cn } from "@/lib/utils";
import { DELAYED, OPEN_TICKETS, TICKETS, WORKSPACE, customer, member, num, pctOf, periodStats, tl } from "./_data";
import { formatClock } from "@/components/ui/time-scrubber";
import { CarrierDialog } from "./_carrier";
import { DEFAULT_MATRIX, type ChannelId, type NotificationPrefs } from "./_state";
import { IconTile, PageBar, useApp } from "./_ui";

/**
 * Bildirimler (2026-11): sekmeli ve gün gün gruplu akış;
 * satırda işin kendisi (İndirimi Onayla, Yanıtla, Yeniden Bağla), ⋯ menüsünde
 * okunma, erteleme ve sessize alma. Sağda teslimat kanalları ve ertelenenler;
 * Tercihler yan panelde olay × kanal tablosu. Bütün sayılar Pusula'nın
 * verisinden: geciken sipariş, dosya alanı, haftalık ciro, indirim sınırı.
 */

export type Kind = "onay" | "bahsedilme" | "sistem" | "bilgi";
/** Uygulamanın TEK bildirim kaydı: zil kutusu da, bu sayfa da, kenar çubuğu rozeti de bunu okur. */
export type FeedItem = {
  id: string;
  kind: Kind;
  day: "bugun" | "dun";
  title: ReactNode;
  /** Ekran okuyucu ve menü için düz ad. */
  label: string;
  meta: string;
  read: boolean;
  /** Satırın solunda: kişi avatarı ya da ikon karosu. */
  actor?: string;
  icon?: ReactNode;
  tone?: "primary" | "success" | "warning" | "danger" | "neutral";
  /** Satırdaki eylem bitince ("Onaylandı", "Bağlandı"). */
  done?: string;
  /** Zil kutusundaki göreli zaman için (ISO). */
  at: string;
};
type Item = FeedItem;

const MAX_DISCOUNT = 12;
const ASKED_DISCOUNT = 15;

const Mono = ({ children }: { children: ReactNode }) => <span className="font-mono text-small text-strong">{children}</span>;

export function buildItems(now = Date.now()): Item[] {
  const ago = (min: number) => new Date(now - min * 60_000).toISOString();
  const quote = OPEN_TICKETS.find((t) => t.customerId === "atlas" && t.tags.includes("Teklif")) ?? OPEN_TICKETS[0];
  const late = TICKETS[0];
  const invoice = TICKETS[1];
  const week = periodStats("hafta");
  const storagePct = Math.round((WORKSPACE.storage.usedGb / WORKSPACE.storage.totalGb) * 100);
  return [
    {
      id: "b1",
      at: ago(4),
      kind: "onay",
      day: "bugun",
      actor: "Mert Aksoy",
      label: `Mert Aksoy ${customer(quote.customerId).name} teklifinde %${ASKED_DISCOUNT} indirim için onayını istiyor`,
      title: (
        <>
          <b className="font-medium">Mert Aksoy</b> <Mono>{quote.id}</Mono> teklifinde %{ASKED_DISCOUNT} indirim için onayını istiyor
        </>
      ),
      meta: `Onay · Satış kuralının %${MAX_DISCOUNT} sınırını aşıyor\u00a0· 4\u00a0dk\u00a0önce`,
      read: false,
    },
    {
      id: "b4",
      // Talep 09.47'de geldi, ilk yanıt 18 dk sonra; düzeltme ondan sonra (eskiden "1 sa önce": şikayetten önceydi).
      at: ago(15),
      kind: "bilgi",
      day: "bugun",
      actor: member(invoice.assignee).name,
      label: `${member(invoice.assignee).name} düzeltilmiş proformayı yükledi`,
      title: (
        <>
          <b className="font-medium">{member(invoice.assignee).name}</b> düzeltilmiş proformayı <Mono>{invoice.id}</Mono> talebine yükledi
        </>
      ),
      meta: `Gelen Kutusu · ${customer(invoice.customerId).name}\u00a0· 15\u00a0dk\u00a0önce`,
      read: true,
    },
    {
      id: "b2",
      at: ago(25),
      kind: "bahsedilme",
      day: "bugun",
      actor: "Can Demir",
      label: `Can Demir senden bahsetti: ${late.id}`,
      title: (
        <>
          <b className="font-medium">Can Demir</b> senden bahsetti: “@Deniz {customer(late.customerId).name}’nın kargosu hâlâ aktarmada, müşteriyi sen arar mısın?”
        </>
      ),
      meta: `Gelen Kutusu · ${late.id.replace("-", "\u2011")}\u00a0· 25\u00a0dk\u00a0önce`,
      read: false,
    },
    {
      id: "b3",
      at: ago(40),
      kind: "sistem",
      day: "bugun",
      icon: <Plug />,
      tone: "danger",
      label: `Kargo bağlantısının anahtarının süresi doldu, ${DELAYED.length} siparişin takibi bekliyor`,
      title: (
        <>
          Kargo bağlantısının anahtarının süresi doldu: <b className="font-medium">{num.format(DELAYED.length)} siparişin</b> takibi bekliyor
        </>
      ),
      meta: "Sistem · Entegrasyonlar\u00a0· 40\u00a0dk\u00a0önce",
      read: false,
    },
    {
      id: "b5",
      at: ago(100),
      kind: "sistem",
      day: "bugun",
      icon: <Sparkles />,
      tone: "primary",
      label: `Haftalık özet: ${week.orderCount} sipariş, ${tl.format(week.revenue)} ciro`,
      title: (
        <>
          Haftalık özet: son 7 günde <b className="font-medium">{num.format(week.orderCount)} sipariş</b> ve <b className="font-medium">{tl.format(week.revenue)}</b> ciro
        </>
      ),
      meta: "Özet · Bugün 09.00",
      read: true,
    },
    {
      id: "b6",
      at: ago(1100),
      kind: "bilgi",
      day: "dun",
      icon: <CalendarPlus />,
      tone: "neutral",
      label: "Selin Arslan Bir Randevu Ekledi",
      title: (
        <>
          <b className="font-medium">Selin Arslan</b> bir randevu ekledi: Peştemal kartelası sunumu, 4 Kas 15.30
        </>
      ),
      meta: "Takvim · Dün 16.20",
      read: true,
    },
    {
      id: "b7",
      at: ago(1528),
      kind: "sistem",
      day: "dun",
      icon: <HardDrive />,
      tone: "neutral",
      label: `Dosya alanının ${pctOf(storagePct)} dolu`,
      title: (
        <>
          Dosya alanının <b className="font-medium">{pctOf(storagePct)}</b> dolu ({WORKSPACE.storage.usedGb.toLocaleString("tr-TR")} / {WORKSPACE.storage.totalGb} GB)
        </>
      ),
      meta: `${WORKSPACE.plan} · Dün 09.12`,
      read: true,
    },
  ];
}

export const SNOOZED_START: Item = {
  id: "b0",
  at: new Date().toISOString(),
  kind: "sistem",
  day: "bugun",
  icon: <AlarmClock />,
  tone: "neutral",
  label: "Kargo Bağlantısı Hız Sınırı Uyarıları",
  title: "Kargo Bağlantısı Hız Sınırı Uyarıları",
  meta: "Yarın 09.00",
  read: true,
};

const TABS: readonly { value: "tum" | Kind; label: string; match: (i: Item) => boolean }[] = [
  { value: "tum", label: "Tümü", match: () => true },
  { value: "bahsedilme", label: "Bahsedenler", match: (i) => i.kind === "bahsedilme" },
  { value: "onay", label: "Onaylar", match: (i) => i.kind === "onay" },
  { value: "bilgi", label: "Ekip", match: (i) => i.kind === "bilgi" },
  { value: "sistem", label: "Sistem", match: (i) => i.kind === "sistem" },
];

const CHANNELS = [
  { id: "app", label: "Uygulama İçi" },
  { id: "mail", label: "E-posta" },
  { id: "sms", label: "SMS" },
] as const;

const EVENTS = [
  { id: "acil", label: "Acil Talep", hint: "Öncelik Acil olan yeni talep" },
  { id: "bahsedilme", label: "Senden Bahsedildiğinde", hint: "@deniz yorumlarda ve notlarda" },
  { id: "onay", label: "Onay İstekleri", hint: "İndirim ve iade onayları" },
  { id: "gecikme", label: "Geciken Sipariş", hint: "Kargo teslim tarihini geçince" },
  { id: "sla", label: "Yanıt Süresi Doluyor", hint: "İlk yanıt hedefine 10 dakika kala" },
  { id: "baglanti", label: "Bağlantı Sorunları", hint: "Süresi dolan ya da hata veren entegrasyon" },
  { id: "ozet", label: "Haftalık Özet", hint: "Pazartesi 09.00" },
  { id: "guvenlik", label: "Güvenlik", hint: "Yeni cihazdan giriş; kapatılamaz", locked: true },
] as const;

const QUIET = [
  { value: "kapali", label: "Kapalı" },
  { value: "20-08", label: "20.00 – 08.00" },
  { value: "22-08", label: "22.00 – 08.00" },
];
const digestItems = (at: number) => [
  { value: "aninda", label: "Anında" },
  { value: "gunluk", label: `Günlük ${formatClock(at)}` },
  { value: "haftalik", label: "Haftalık, Pazartesi" },
];

/** Zil kutusunun satırı: aynı kayıt, düz başlıkla. */
export function toBell(item: Item): NotificationItem {
  return { id: item.id, title: item.label, body: item.meta.replace(/(^|\s· )[^·]*önce$/, ""), at: item.at, read: item.read, actor: item.actor };
}

export function BildirimPage() {
  const { navigate, notify, feed: items, setFeed: setItems, snoozed, setSnoozed, prefs: saved, setPrefs: setSaved } = useApp();
  const [tab, setTab] = useState<string>("tum");
  const [prefsOpen, setPrefsOpen] = useState(false);
  // Kaydedilen tercih ve paneldeki taslak ayrı: Vazgeç ya da kapatma taslağı atar, yalnız Kaydet uygular.
  // Kaydedilen tercih uygulama durumunda: Ayarlar da aynı kaydı gösterir.
  const [draft, setDraft] = useState<NotificationPrefs>(saved);
  const { quiet, digest, channels, digestAt } = saved;
  const openChannels = new Intl.ListFormat("tr", { type: "conjunction" }).format(
    [channels.app && "Uygulama İçi", channels.mail && "E-posta", channels.sms && "SMS"].filter((c): c is string => Boolean(c)),
  );
  const setChannel = (id: ChannelId) => (on: boolean) => setSaved((p) => ({ ...p, channels: { ...p.channels, [id]: on } }));
  const openPrefs = () => {
    setDraft(saved);
    setPrefsOpen(true);
  };

  const unread = items.filter((i) => !i.read).length;
  const readAll = () => {
    const ids = new Set(items.filter((i) => !i.read).map((i) => i.id));
    setItems((list) => list.map((i) => ({ ...i, read: true })));
    // A toast, not a record: marking the list as read must not add to the list.
    toast.undo("Bildirimler Okundu Sayıldı", () => setItems((list) => list.map((i) => (ids.has(i.id) ? { ...i, read: false } : i))), { description: `${num.format(ids.size)} bildirim okundu.` });
  };
  const patch = (id: string, change: Partial<Item>) => setItems((list) => list.map((i) => (i.id === id ? { ...i, ...change } : i)));
  const quote = OPEN_TICKETS.find((t) => t.customerId === "atlas" && t.tags.includes("Teklif")) ?? OPEN_TICKETS[0];

  const approve = (item: Item) => {
    patch(item.id, { done: "Onaylandı", read: true });
    notify({
      tone: "success",
      title: `%${ASKED_DISCOUNT} İndirim Onaylandı`,
      body: `${quote.id} · ${customer(quote.customerId).name}; teklif Mert’e döndü.`,
      undo: () => patch(item.id, { done: undefined, read: false }),
    });
  };
  // Yeniden bağlama penceresi Ayarlar ile ortak (`_carrier.tsx`).
  const [connectOpen, setConnectOpen] = useState(false);
  const snooze = (item: Item, when: string) => {
    setItems((list) => list.filter((i) => i.id !== item.id));
    setSnoozed((list) => [{ ...item, meta: when }, ...list]);
    notify({ tone: "info", title: "Bildirim Ertelendi", body: `${when} yeniden gelecek.`, undo: () => unsnooze(item.id, item) });
  };
  /** Ertelemeyi geri al: kayıt akışın başına okunmamış döner. Güncelleyicide yan etki yok (katı modda iki kez çalışmasın). */
  const unsnooze = (id: string, original?: Item) => {
    const found = original ?? snoozed.find((i) => i.id === id);
    setSnoozed((list) => list.filter((i) => i.id !== id));
    if (!found) return;
    const back = id === "b0" ? { ...found, meta: "Sistem · Entegrasyonlar · ertelemeden döndü" } : found;
    setItems((all) => [{ ...back, read: false }, ...all.filter((i) => i.id !== id)]);
  };

  const actions = (item: Item): ReactNode => {
    if (item.done) {
      return (
        <Badge tone="success" dot>
          {item.done}
        </Badge>
      );
    }
    if (item.id === "b1") {
      return (
        <>
          <Button size="sm" onClick={() => approve(item)}>
            <Check aria-hidden />
            İndirimi Onayla
          </Button>
          <Button size="sm" variant="secondary" onClick={() => navigate("inbox", { ticket: quote.id })}>
            Teklifi Aç
          </Button>
        </>
      );
    }
    if (item.id === "b2") {
      return (
        <Button size="sm" variant="secondary" onClick={() => navigate("inbox", { ticket: TICKETS[0].id })}>
          <MessageSquareReply aria-hidden />
          Yanıtla
        </Button>
      );
    }
    if (item.id === "b3") {
      return (
        <Button size="sm" variant="secondary" onClick={() => setConnectOpen(true)}>
          <Plug aria-hidden />
          Yeniden Bağla
        </Button>
      );
    }
    return null;
  };

  const feed = (filter: (i: Item) => boolean) => {
    const shown = items.filter(filter);
    if (!shown.length) {
      return (
        <div className="grid place-items-center gap-2 px-6 py-14 text-center">
          <IconTile tone="neutral">
            <CircleCheck />
          </IconTile>
          <p className="text-base font-medium text-strong">Burada Okunacak Bir Şey Yok</p>
          <p className="text-small text-muted">Yeni bildirim gelince bu sekmede görünür.</p>
        </div>
      );
    }
    return (
      <div className="grid gap-4 pt-3">
        {(["bugun", "dun"] as const).map((day) => {
          const list = shown.filter((i) => i.day === day);
          if (!list.length) return null;
          const head = `feed-${day}`;
          return (
            <section key={day} aria-labelledby={head}>
              <h3 id={head} className="px-3 pb-1 text-small font-medium text-muted">
                {day === "bugun" ? "Bugün" : "Dün"}
              </h3>
              <ul className="grid gap-0.5">
                {list.map((item) => (
                  <Row key={item.id} item={item} actions={actions(item)}>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label={`${item.label}: eylemler`}
                        className="inline-grid size-11 place-items-center pointer-fine:size-9 rounded-md text-muted transition-colors hover:bg-surface-raised hover:text-strong [&_svg]:size-4"
                      >
                        <MoreHorizontal aria-hidden />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                          <DropdownMenuItem icon={item.read ? <Mail /> : <MailOpen />} onClick={() => patch(item.id, { read: !item.read })}>
                            {item.read ? "Okunmadı Say" : "Okundu Say"}
                          </DropdownMenuItem>
                          <DropdownMenuItem icon={<AlarmClock />} onClick={() => snooze(item, "1 saat sonra")}>
                            1 Saat Ertele
                          </DropdownMenuItem>
                          <DropdownMenuItem icon={<AlarmClock />} onClick={() => snooze(item, "Yarın 09.00")}>
                            Yarına Ertele
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                          <DropdownMenuItem
                            icon={<BellOff />}
                            onClick={async () => {
                              // Kalıcı kaldırma: satır dağılarak gider (dissolve), sonra listeden çıkar.
                              const row = [...document.querySelectorAll<HTMLElement>(`[data-feed-row="${item.id}"]`)].find((el) => el.offsetParent);
                              if (row) await dissolveOut(row);
                              setItems((list) => list.filter((i) => i.id !== item.id));
                              notify({
                                tone: "info",
                                title: "Bu Konu Sessize Alındı",
                                body: "Yeni gelişmeler akışa düşmez.",
                                undo: () => setItems((list) => [item, ...list].sort((a, b) => b.at.localeCompare(a.at))),
                              });
                            }}
                          >
                            Bu Konuyu Sessize Al
                          </DropdownMenuItem>
                          <DropdownMenuItem icon={<Settings2 />} onClick={openPrefs}>
                            Bildirim Tercihleri…
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </Row>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex min-h-full flex-col">
      <PageBar
        title="Bildirimler"
        description={`${num.format(unread)} Okunmamış · ${openChannels || "Bütün Kanallar Kapalı"}`}
        actions={
          <>
            <Button variant="secondary" size="sm" disabled={!unread} onClick={readAll}>
              <MailOpen aria-hidden />
              Tümünü Okundu Say
            </Button>
            <Button variant="secondary" size="sm" onClick={openPrefs}>
              <Settings2 aria-hidden />
              Tercihler
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label="Bildirim Akışı" className="rounded-xl bg-overlay p-3 shadow-raised ring-1 ring-line sm:p-4">
          <Tabs
            aria-label="Bildirim Türü"
            value={tab}
            onValueChange={setTab}
            items={TABS.map((t) => ({
              value: t.value,
              label: (
                <span className="inline-flex items-center gap-1.5">
                  {t.label}
                  <span className="text-small text-muted tabular-nums">{num.format(items.filter(t.match).length)}</span>
                </span>
              ),
              panel: feed(t.match),
            }))}
          />
        </section>

        {/* Sağ sütun akışla aynı boyda: kalan pay Teslimat satırlarına dağılır, boş kuyu kalmaz; Özet sayıları akıştaki bildirimlerden. */}
        <div className="flex flex-col gap-4">
          <section aria-labelledby="bildirim-ozet" className="rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line">
            <h2 id="bildirim-ozet" className="text-base font-semibold text-strong">
              Özet
            </h2>
            <p className="mt-0.5 text-small text-muted">
              {unread ? `${num.format(unread)} okunmamış bildirim` : "Hepsi okundu"}
            </p>
            <ul className="mt-3 grid gap-1">
              {TABS.filter((t) => t.value !== "tum").map((t) => {
                const n = items.filter(t.match).length;
                const open = items.filter((i) => t.match(i) && !i.read).length;
                return (
                  <li key={t.value}>
                    <button
                      type="button"
                      onClick={() => setTab(t.value)}
                      aria-pressed={tab === t.value}
                      className="-mx-2 flex min-h-11 w-[calc(100%+1rem)] items-center gap-3 rounded-lg px-2 text-start text-small transition-colors hover:bg-surface"
                    >
                      <span className="min-w-0 flex-1 truncate text-strong">{t.label}</span>
                      {open ? <span className="text-muted tabular-nums">{num.format(open)} yeni</span> : null}
                      <span className="w-8 text-end font-medium text-strong tabular-nums">{num.format(n)}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="bildirim-teslim" className="flex flex-1 flex-col rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line">
            <h2 id="bildirim-teslim" className="text-base font-semibold text-strong">
              Teslimat
            </h2>
            <p className="mt-0.5 text-small text-muted">Bildirimler nereye gitsin</p>
            <div className="mt-3 flex flex-1 flex-col divide-y divide-line-soft [&>*]:flex-1">
              <Channel icon={<Bell />} label="Uygulama İçi" hint="Her şey" checked={channels.app} onCheckedChange={setChannel("app")} />
              <Channel icon={<Mail />} label="E-posta" hint={digest === "aninda" ? "Anında" : digest === "haftalik" ? "Haftalık özet, Pazartesi" : `Günlük özet ${formatClock(digestAt)}`} checked={channels.mail} onCheckedChange={setChannel("mail")} />
              <Channel icon={<Smartphone />} label="SMS" hint="Acil talep ve yanıt süresi" checked={channels.sms} onCheckedChange={setChannel("sms")} />
              <Channel icon={<Moon />} label="Sessiz Saatler" hint={quiet === "kapali" ? "Kapalı" : `${QUIET.find((q) => q.value === quiet)?.label} · yalnız acil`} checked={quiet !== "kapali"} onCheckedChange={(on) => setSaved((p) => ({ ...p, quiet: on ? "20-08" : "kapali" }))} />
            </div>
          </section>

          <section aria-labelledby="bildirim-erteleme" className="rounded-xl bg-overlay p-4 shadow-raised ring-1 ring-line">
            <h2 id="bildirim-erteleme" className="text-base font-semibold text-strong">
              Ertelenenler
            </h2>
            <p className="mt-0.5 text-small text-muted">
              {snoozed.length ? `${num.format(snoozed.length)} bildirim sonra yeniden gelecek` : "Ertelenmiş bildirim yok"}
            </p>
            {snoozed.length ? (
              <ul className="mt-3 grid gap-1">
                {snoozed.map((s) => (
                  <li key={s.id} className="flex items-center gap-2.5 rounded-lg bg-surface px-3 py-2 ring-1 ring-inset ring-line-soft">
                    <AlarmClock aria-hidden className="size-4 shrink-0 text-muted" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-small text-pretty text-strong">{s.label}</span>
                      <span className="block text-micro text-muted">{s.meta}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => unsnooze(s.id)}
                      aria-label={`${s.label}: ertelemeyi geri al`}
                      className="-mr-2 inline-flex min-h-11 shrink-0 items-center rounded-md px-2 text-small pointer-fine:min-h-9 font-medium text-primary-ink transition-colors hover:bg-primary-wash"
                    >
                      Geri Al
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </div>
      </div>

      <CarrierDialog open={connectOpen} onOpenChange={setConnectOpen} />

      <Sheet
        open={prefsOpen}
        onOpenChange={setPrefsOpen}
        side="right"
        size="lg"
        icon={<Settings2 />}
        title="Bildirim Tercihleri"
        description="Yalnız senin için; çalışma alanı varsayılanını yöneticiler belirler."
        footerStart={
          <Button variant="ghost" className="text-primary-ink" onClick={() => setDraft((d) => ({ ...d, matrix: DEFAULT_MATRIX }))}>
            Varsayılanlara Dön
          </Button>
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setPrefsOpen(false)}>
              Vazgeç
            </Button>
            <Button
              onClick={() => {
                setSaved(draft);
                setPrefsOpen(false);
                notify({ tone: "success", title: "Bildirim Tercihleri Kaydedildi" });
              }}
            >
              Tercihleri Kaydet
            </Button>
          </>
        }
      >
        <div className="grid gap-6">
          <ChannelMatrix caption="Olaylara Göre Bildirim Kanalları" channels={CHANNELS} rows={EVENTS} value={draft.matrix} onValueChange={(matrix) => setDraft((d) => ({ ...d, matrix }))} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Sessiz Saatler" items={QUIET} value={draft.quiet} onValueChange={(v) => setDraft((d) => ({ ...d, quiet: v }))} />
            <Select label="E-posta Özeti" items={digestItems(draft.digestAt)} value={draft.digest} onValueChange={(v) => setDraft((d) => ({ ...d, digest: v }))} />
          </div>
          <Switch label="Acil Talepler Sessiz Saatlerde de Gelir" hint="İlk yanıt hedefine 10 dakikadan az kalan Acil talepler SMS’le gelir." defaultChecked />
        </div>
      </Sheet>
    </div>
  );
}

function Row({ item, actions, children }: { item: Item; actions: ReactNode; children: ReactNode }) {
  return (
    <li
      data-feed-row={item.id}
      className={cn(
        "relative flex gap-3 rounded-lg px-3 py-3 transition-colors duration-200",
        item.done ? "bg-success-wash" : "hover:bg-surface",
      )}
    >
      {/* Okunmadı noktası: renk tek işaret değil, metin ekran okuyucuda. */}
      <span className="flex w-2 shrink-0 justify-center pt-3">
        {item.read ? null : (
          <>
            <span aria-hidden className="size-2 rounded-full bg-primary" />
            <span className="sr-only">Okunmadı:</span>
          </>
        )}
      </span>
      <span className="shrink-0 pt-0.5">
        {item.actor ? (
          <Avatar name={item.actor} size="sm" />
        ) : (
          <IconTile tone={item.tone ?? "neutral"}>{item.icon ?? <TriangleAlert />}</IconTile>
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn("text-base text-body", !item.read && "text-strong")}>{item.title}</p>
        <p className="mt-0.5 text-small text-muted">{item.meta}</p>
        {actions ? <div className="mt-2.5 flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </li>
  );
}

function Channel({ icon, label, hint, checked, onCheckedChange }: { icon: ReactNode; label: string; hint: string; checked: boolean; onCheckedChange: (on: boolean) => void }) {
  return (
    <div className="flex items-center gap-3">
      <IconTile tone="neutral">{icon}</IconTile>
      <Switch label={label} hint={hint} checked={checked} onChange={(event) => onCheckedChange(event.target.checked)} className="min-w-0 flex-1" />
    </div>
  );
}


