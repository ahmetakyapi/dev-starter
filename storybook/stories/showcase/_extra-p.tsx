"use client";

import { Building2 } from "lucide-react";
import { useState } from "react";
import { AttentionList } from "@/components/ui/attention-list";
import { ContactList } from "@/components/ui/contact-list";
import { DetailPanel, DetailSection } from "@/components/ui/detail-panel";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Money } from "@/components/ui/money";
import { Stamp } from "@/components/ui/stamp";
import { WorkspaceSwitcher } from "@/components/ui/workspace-switcher";
import { CUSTOMERS, DELAYED, ORDERS, PRIORITIES, WORKSPACE, customer, num, type Ticket } from "./_data";
import { Well, WellTitle, href, useApp } from "./_ui";

/**
 * Dördüncü görsel turunun Pusula yerleşimleri (Fixora, Brick, Noticeline ve
 * Clearbill ekranları): her bileşen gerçek bir ihtiyaca bağlı. Sayılar
 * `_data.ts`ten türer; müşteri telefon ve e-postası KURGUDUR (555 numaraları,
 * ayrılmış `.example` alanı).
 */

const DAY = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long" });

/* ── Pano: yanıt bekleyen talepler ────────────────────────────────────── */

/**
 * Bugün bakılacak talepler: gecikme kartındaki siparişlere bağlı olanlar
 * DIŞINDA kalan açık talepler, önceliğe göre. Aynı sipariş panoda iki kez
 * sayılmaz; satırdaki bağlantı talebi açar.
 */
export function OpenTicketsCard({ className }: { className?: string }) {
  const delayedIds = new Set(DELAYED.map((o) => o.id));
  const { tickets } = useApp();
  const rows = tickets.filter((t) => t.status !== "Çözüldü" && (!t.orderId || !delayedIds.has(t.orderId))).sort(
    (a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) || a.date.getTime() - b.date.getTime(),
  );
  return (
    <Well className={className}>
      <AttentionList
        title="Diğer Açık Talepler"
        headingLevel={3}
        emptyText="Açık talep kalmadı."
        items={rows.map((t) => ({
          id: t.id,
          title: t.subject,
          tone: t.firstResponseMin === null || t.priority === "Yüksek" ? ("warning" as const) : ("neutral" as const),
          detail: `${customer(t.customerId).name} · ${t.firstResponseMin === null ? "İlk yanıt bekliyor" : t.status === "Beklemede" ? "Müşteride bekliyor" : `${t.priority} öncelik`}`,
          action: (
            <a href={href("inbox", { ticket: t.id })} aria-label={`Talebi Aç: ${t.subject}`} className="inline-block py-0.5">
              Talebi Aç
            </a>
          ),
        }))}
      />
    </Well>
  );
}

/* ── Gelen Kutusu: müşteri paneli ─────────────────────────────────────── */

const AREA: Readonly<Record<string, string>> = { İstanbul: "212", Bodrum: "252", Muğla: "252", Antalya: "242", Ankara: "312", Eskişehir: "222", İzmir: "232", Trabzon: "462" };

/** Kurgusal iletişim: telefon 555'li, e-posta ayrılmış `.example` alanında. */
const contactOf = (id: string) => {
  const i = Math.max(0, CUSTOMERS.findIndex((c) => c.id === id));
  return { phone: `0 ${AREA[CUSTOMERS[i].city] ?? "212"} 555 01 ${String(10 + i * 7).padStart(2, "0")}`, email: `satinalma@${id}.example` };
};

/** Talebin müşterisi: iletişim, sipariş özeti ve çözüldüyse karar damgası. */
export function TicketCustomerPanel({ t }: { t: Ticket }) {
  const c = customer(t.customerId);
  const mine = ORDERS.filter((o) => o.customerId === c.id);
  const spent = mine.filter((o) => o.status === "Teslim Edildi").reduce((a, o) => a + o.total, 0);
  const late = mine.filter((o) => o.status === "Gecikti").length;
  const contact = contactOf(c.id);
  return (
    <DetailPanel
      title={c.name}
      subtitle={`${c.contact} · ${c.city}`}
      icon={<Building2 />}
      headingLevel={3}
      className="shadow-none ring-1 ring-line"
    >
      <DetailSection title="İletişim" headingLevel={4}>
        <ContactList
          items={[
            { kind: "phone", label: c.contact.split(" ")[0], value: contact.phone },
            { kind: "email", value: contact.email },
            { kind: "address", label: "Teslimat", value: `${c.street}, ${c.district}, ${c.city}` },
          ]}
        />
      </DetailSection>
      <DetailSection title="Sipariş Geçmişi" headingLevel={4}>
        <KeyValueList
          items={[
            { label: "Toplam Sipariş", value: num.format(mine.length) },
            { label: "Teslim Edilen Tutar", value: <Money value={spent} currency="TRY" fractionless /> },
            { label: "Geciken Sipariş", value: num.format(late), tone: late ? "danger" : "neutral" },
          ]}
        />
      </DetailSection>
      {t.status === "Çözüldü" ? (
        <DetailSection title="Karar" headingLevel={4}>
          <div className="grid place-items-center py-2">
            <Stamp tone="success" label="Çözüldü" date={DAY.format(t.date)} />
          </div>
        </DetailSection>
      ) : null}
    </DetailPanel>
  );
}

/* ── Ayarlar: çalışma alanları ────────────────────────────────────────── */

/** Birden çok alanı olan hesaplarda alan değiştirici; seçili alanın özeti yanında. */
export function WorkspaceWell() {
  const [current, setCurrent] = useState("lidya");
  const spaces = [
    { id: "lidya", name: WORKSPACE.name, subtitle: WORKSPACE.plan },
    { id: "deneme", name: `${WORKSPACE.name} Deneme`, subtitle: "Test Ortamı" },
  ];
  const active = spaces.find((s) => s.id === current) ?? spaces[0];
  return (
    <Well labelledBy="ayar-alanlar" className="lg:col-span-2">
      <WellTitle id="ayar-alanlar" hint="Gerçek müşteri verisi yalnız ana alanda; deneme alanı boş başlar.">
        Çalışma Alanları
      </WellTitle>
      <div className="grid gap-6 lg:grid-cols-2">
        <WorkspaceSwitcher workspaces={spaces} value={current} onValueChange={setCurrent} className="h-fit" />
        <KeyValueList
          items={[
            { label: "Açık Alan", value: active.name },
            { label: "Plan", value: active.subtitle },
            { label: "Koltuk", value: current === "lidya" ? `${WORKSPACE.seats.used} / ${WORKSPACE.seats.total}` : "1 / 2", mono: true },
          ]}
        />
      </div>
    </Well>
  );
}
