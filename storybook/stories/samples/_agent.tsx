"use client";

import { ArrowLeftRight, ArrowRight, BarChart3, Bot, Download, FileSearch, LayoutGrid, ListChecks, Network, PiggyBank, Plus, ScrollText, ShieldCheck, TriangleAlert, Wallet } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { StatusText } from "@/components/ui/status-icon";
import { Button, buttonClass } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { RecordList } from "@/components/ui/record-list";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Toaster, toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { BrandMark, CARD, Page, PageHead, Panel, SampleStamp, Shell } from "./_dashboards";
import type { SideRow, SideView } from "./_live-shell";

/**
 * Ajan harcamaları panosu (ad, tutar ve satıcılar kurgusal): ölçü karoları, canlı karar akışı, karar dağılımı, onay kuyruğu ve
 * olağan dışı harcama uyarısı. Açık ve koyu tema aynı sayfa: araç çubuğundaki
 * tema anahtarıyla değişir, sayfada `dark:` yok.
 */

type Period = "gun" | "hafta" | "ay";
const PERIODS: readonly { value: Period; label: string }[] = [
  { value: "gun", label: "Bugün" },
  { value: "hafta", label: "Bu Hafta" },
  { value: "ay", label: "Bu Ay" },
];

const TL = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
const nf = new Intl.NumberFormat("tr-TR");

/*
 * One source: "Engellenen" equals the blocked share (`stopped`) and "Bekleyen"
 * is the approval queue (`QUEUE`); tablodaki 8 satır günün işlemlerinden
 * küçük bir kesit (otomatik onaylılarının toplamı günün harcamasını aşmaz).
 */
const METRICS: Record<Period, { of: string; spend: number; change: number; prevented: number; total: number; auto: number; human: number; stopped: number; greeting: string }> = {
  gun: { of: "Bugünkü", spend: 9840, change: 4.1, prevented: 9600, total: 892, auto: 696, human: 134, stopped: 62, greeting: "Bugün 18 ajan çalıştı. 6 cüzdanda ₺9.840 harcandı." },
  hafta: { of: "Bu haftaki", spend: 21300, change: 8.6, prevented: 24300, total: 4120, auto: 3210, human: 640, stopped: 270, greeting: "Bu hafta 18 ajan çalıştı. 6 cüzdanda ₺21.300 harcandı." },
  ay: { of: "Bu ayki", spend: 84420, change: 12.4, prevented: 61800, total: 16900, auto: 13180, human: 2530, stopped: 1190, greeting: "18 ajan etkin. 6 cüzdanda bu ay ₺84.420 harcandı." },
};

type Decision = "auto" | "needs" | "blocked";
const DECISION: Record<Decision, { label: string; tone: "success" | "warning" | "danger" }> = {
  auto: { label: "Otomatik Onaylı", tone: "success" },
  needs: { label: "Onay Bekliyor", tone: "warning" },
  blocked: { label: "Engellendi", tone: "danger" },
};

type Activity = { id: string; agent: string; policy: string; icon: ReactNode; merchant: string; amount: number; decision: Decision; when: string };
const ACTIVITY: readonly Activity[] = [
  { id: "a1", agent: "Araştırma Ajanı", policy: "Araştırma API'leri v1", icon: <Bot />, merchant: "Dil Servisi", amount: 600, decision: "auto", when: "1 dk" },
  { id: "a2", agent: "Pazarlama Ajanı", policy: "Reklam Harcaması v3", icon: <Bot />, merchant: "Reklam Paneli", amount: 4200, decision: "auto", when: "2 dk" },
  { id: "a3", agent: "Araştırma Ajanı", policy: "Araştırma API'leri v1", icon: <Bot />, merchant: "Dil Servisi", amount: 600, decision: "auto", when: "4 dk" },
  { id: "a4", agent: "Tedarik Ajanı", policy: "Tedarik v2", icon: <Bot />, merchant: "Bulut Sunucu Hizmeti", amount: 1840, decision: "needs", when: "16 dk" },
  { id: "a5", agent: "Satış Ajanı", policy: "Satış Araçları v2", icon: <Bot />, merchant: "Müşteri İlişkileri Aracı", amount: 2400, decision: "blocked", when: "22 dk" },
  { id: "a6", agent: "Destek Ajanı", policy: "Destek Araçları v1", icon: <Bot />, merchant: "Destek Masası Aracı", amount: 240, decision: "auto", when: "38 dk" },
  { id: "a7", agent: "Pazarlama Ajanı", policy: "Reklam Harcaması v3", icon: <Bot />, merchant: "Tasarım Platformu", amount: 1800, decision: "needs", when: "42 dk" },
  { id: "a8", agent: "Tedarik Ajanı", policy: "Tedarik v2", icon: <Bot />, merchant: "Not Uygulaması", amount: 4800, decision: "blocked", when: "46 dk" },
];

/* The seven jobs of the approval queue; their total is `held`. */
const QUEUE = [
  { id: "w1", agent: "Pazarlama Ajanı", detail: "Tasarım Platformu · yeni satıcı", amount: 1800, risk: "Orta" as const },
  { id: "w2", agent: "Tedarik Ajanı", detail: "Bulut Sunucu Hizmeti · yenileme", amount: 1840, risk: "Düşük" as const },
  { id: "w3", agent: "Satış Ajanı", detail: "Müşteri İlişkileri Aracı · koltuk artışı", amount: 2400, risk: "Orta" as const },
  { id: "w4", agent: "Tedarik Ajanı", detail: "Not Uygulaması · yıllık plan", amount: 4800, risk: "Orta" as const },
  { id: "w5", agent: "Destek Ajanı", detail: "Destek Masası Aracı · ek koltuk", amount: 600, risk: "Düşük" as const },
  { id: "w6", agent: "Araştırma Ajanı", detail: "Veri Servisi · tek seferlik rapor", amount: 900, risk: "Düşük" as const },
  { id: "w7", agent: "Araştırma Ajanı", detail: "Dil Servisi · kota artışı", amount: 900, risk: "Düşük" as const },
];

const SPLIT = (m: (typeof METRICS)[Period]) => [
  { label: "Kendiliğinden Onaylandı", value: m.auto, bg: "bg-chart-2" },
  { label: "İnsan Onayına Gitti", value: m.human, bg: "bg-chart-5" },
  { label: "İlke ile Engellendi", value: m.stopped, bg: "bg-chart-4" },
];

const row = (id: string, title: string, detail: string, value: string, status: string, facts: SideRow["facts"], tone: SideRow["tone"] = "success", open = false): SideRow => ({ id, title, detail, value, status, tone, open, facts });

const AGENTS = [
  row("ag-arastirma", "Araştırma Ajanı", "Araştırma API'leri v1", "₺8.400 bugün", "Etkin", [["Günlük Sınır", "₺1.200"], ["Cüzdan", "Araştırma"]], "warning"),
  row("ag-pazarlama", "Pazarlama Ajanı", "Reklam Harcaması v3", "₺4.200 bugün", "Etkin", [["Günlük Sınır", "₺6.000"], ["Cüzdan", "Büyüme"]]),
  row("ag-tedarik", "Tedarik Ajanı", "Tedarik v2", "₺0 bugün", "Etkin", [["Günlük Sınır", "₺5.000"], ["Cüzdan", "Operasyon"]]),
  row("ag-destek", "Destek Ajanı", "Destek Araçları v1", "₺240 bugün", "Etkin", [["Günlük Sınır", "₺1.000"], ["Cüzdan", "Destek"]]),
  row("ag-satis", "Satış Ajanı", "Satış Araçları v2", "₺0 bugün", "Duraklatıldı", [["Günlük Sınır", "₺3.000"], ["Cüzdan", "Satış"]], "neutral"),
];

const PLACES: Record<string, SideView> = {
  "#ag": {
    title: "Ajan Ağı",
    note: "Hangi ajan hangi ajana iş veriyor ve parayı kim harcıyor.",
    rows: [
      row("n1", "Araştırma Ajanı → Dil Servisi", "Doğrudan ödeme", "₺8.400", "Yoğun", [["İstek", "142"]], "warning"),
      row("n2", "Pazarlama Ajanı → Reklam Paneli", "Doğrudan ödeme", "₺4.200", "Olağan", [["İstek", "3"]]),
      row("n3", "Satış Ajanı → Araştırma Ajanı", "İş devri, ödeme yok", "₺0", "Olağan", [["Devredilen İş", "8"]]),
    ],
  },
  "#islemler": {
    title: "İşlemler",
    note: "Bugün kaydedilen ödemeler.",
    rows: ACTIVITY.map((a) => row(`t-${a.id}`, a.merchant, a.agent, TL.format(a.amount), DECISION[a.decision].label, [["Politika", a.policy], ["Ne Zaman", `${a.when} önce`]], DECISION[a.decision].tone)),
  },
  "#cuzdanlar": {
    title: "Kartlar ve Cüzdanlar",
    note: "Altı cüzdan, her biri bir ekibe bağlı.",
    rows: [
      row("c1", "Araştırma Cüzdanı", "Sanal kart ··4821", "₺11.400 kaldı", "Açık", [["Aylık Sınır", "₺20.000"]]),
      row("c2", "Büyüme Cüzdanı", "Sanal kart ··1190", "₺22.600 kaldı", "Açık", [["Aylık Sınır", "₺60.000"]]),
      row("c3", "Operasyon Cüzdanı", "Sanal kart ··7734", "₺3.100 kaldı", "Az Kaldı", [["Aylık Sınır", "₺25.000"]], "warning"),
      row("c4", "Satış Cüzdanı", "Sanal kart ··0562", "₺9.000 kaldı", "Donduruldu", [["Aylık Sınır", "₺9.000"]], "neutral"),
    ],
  },
  "#butceler": {
    title: "Bütçeler",
    note: "Bu ayın ekip bütçeleri.",
    rows: [
      row("b1", "Büyüme", "₺60.000 bütçe", "%62", "Yolunda", [["Harcanan", "₺37.400"]]),
      row("b2", "Operasyon", "₺25.000 bütçe", "%88", "Sınıra Yakın", [["Harcanan", "₺21.900"]], "warning"),
      row("b3", "Araştırma", "₺20.000 bütçe", "%43", "Yolunda", [["Harcanan", "₺8.600"]]),
    ],
  },
  "#politikalar": {
    title: "Politikalar",
    note: "Ödemeye karar veren kurallar.",
    rows: [
      row("p1", "Araştırma API'leri v1", "Günlük ₺1.200 sınır", "2 ajan", "Etkin", [["Üstü", "İnsan onayı"]]),
      row("p2", "Reklam Harcaması v3", "Onaylı satıcı listesi", "1 ajan", "Etkin", [["Yeni Satıcı", "İnsan onayı"]]),
      row("p3", "Tedarik v2", "₺2.000 üstü onaylı", "1 ajan", "Etkin", [["Üstü", "İnsan onayı"]]),
    ],
  },
  "#risk": {
    title: "Risk Merkezi",
    note: "Olağanın dışına çıkan harcamalar. İnceleyince kapanır.",
    action: { label: "İncelendi, Sınırı Uygula", done: "Sınır Uygulandı" },
    rows: [
      row("r1", "Araştırma Ajanı Olağan Aralığı Aştı", "Son 42 dakika", "₺8.400", "Açık", [["Olağan", "₺500 – ₺1.200 / gün"], ["Satıcı", "Dil Servisi"]], "danger", true),
      row("r2", "Yeni Satıcıya İlk Ödeme", "Pazarlama Ajanı", "₺1.800", "Açık", [["Satıcı", "Tasarım Platformu"]], "warning", true),
      row("r3", "Gece Saatinde İşlem", "Tedarik Ajanı", "₺240", "Kapandı", [["Saat", "03:12"]]),
    ],
  },
  "#analitik": {
    title: "Analitik",
    note: "Son üç ayın özeti.",
    rows: [
      row("an1", "Kasım", "Onaya giden oran %15", "₺84.420", "Tamam", [["İşlem", "16.900"]]),
      row("an2", "Ekim", "Onaya giden oran %17", "₺75.100", "Tamam", [["İşlem", "15.300"]]),
      row("an3", "Eylül", "Onaya giden oran %21", "₺68.700", "Tamam", [["İşlem", "14.100"]]),
    ],
  },
  "#denetim": {
    title: "Denetim Günlüğü",
    note: "Kimin neyi ne zaman değiştirdiği.",
    rows: [
      row("d1", "Sınır Güncellendi", "Nizam Kaya", "09:40", "Politika", [["Alan", "Günlük sınır"], ["Yeni", "₺1.200"]], "neutral"),
      row("d2", "Satış Ajanı Duraklatıldı", "Nizam Kaya", "Dün 17:05", "Ajan", [["Neden", "Koltuk artışı bekliyor"]], "neutral"),
      row("d3", "Kart Donduruldu", "Sistem", "Dün 08:12", "Cüzdan", [["Kart", "··0562"]], "neutral"),
    ],
  },
};

function NewAgent({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (name: string, policy: string, limit: number) => void }) {
  const [name, setName] = useState("");
  const [policy, setPolicy] = useState("Tedarik v2");
  const [limit, setLimit] = useState("1000");
  const [errors, setErrors] = useState<{ name?: string; limit?: string }>({});

  function submit() {
    const found = { name: name.trim().length < 3 ? "En az 3 harflik bir ad yaz." : undefined, limit: Number(limit) > 0 ? undefined : "Günlük sınır sıfırdan büyük olmalı." };
    setErrors(found);
    if (found.name || found.limit) return;
    onCreate(name.trim(), policy, Number(limit));
    setName("");
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Yeni Ajan"
      description="Ajan bu politikayla çalışır; sınır üstü her ödeme sana gelir."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            İptal
          </Button>
          <Button onClick={submit}>Ajanı Ekle</Button>
        </>
      }
    >
      <div className="grid gap-4">
        <Input label="Ajan Adı" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} placeholder="Örnek: Lojistik Ajanı" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Politika" value={policy} onValueChange={(v) => v && setPolicy(v)} items={["Tedarik v2", "Araştırma API'leri v1", "Destek Araçları v1"].map((v) => ({ value: v, label: v }))} />
          <Input label="Günlük Sınır (₺)" inputMode="numeric" value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, ""))} error={errors.limit} />
        </div>
      </div>
    </Dialog>
  );
}

function downloadActivity() {
  const csv = [["Ajan", "Satıcı", "Tutar", "Karar"], ...ACTIVITY.map((a) => [a.agent, a.merchant, a.amount, DECISION[a.decision].label])].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "ajan-hareketi.csv";
  a.click();
  URL.revokeObjectURL(url);
}

const NAV = [
  { items: [{ href: "#ozet", label: "Genel Bakış", icon: <LayoutGrid /> }] },
  {
    label: "Ajanlar",
    items: [
      { href: "#ajanlar", label: "Ajanlar", icon: <Bot /> },
      { href: "#ag", label: "Ajan Ağı", icon: <Network /> },
    ],
  },
  {
    label: "Para",
    items: [
      { href: "#islemler", label: "İşlemler", icon: <ArrowLeftRight /> },
      { href: "#onaylar", label: "Onaylar", icon: <ListChecks /> },
      { href: "#cuzdanlar", label: "Kartlar ve Cüzdanlar", icon: <Wallet /> },
      { href: "#butceler", label: "Bütçeler", icon: <PiggyBank /> },
    ],
  },
  {
    label: "Kurallar",
    items: [
      { href: "#politikalar", label: "Politikalar", icon: <ScrollText /> },
      { href: "#risk", label: "Risk", icon: <ShieldCheck /> },
    ],
  },
  {
    label: "Kayıt",
    items: [
      { href: "#analitik", label: "Analitik", icon: <BarChart3 /> },
      { href: "#denetim", label: "Denetim Günlüğü", icon: <FileSearch /> },
    ],
  },
] as const;

function Kpi({ icon, label, children, note }: { icon: ReactNode; label: string; children: ReactNode; note: ReactNode }) {
  return (
    <div className={cn(CARD, "flex min-w-0 flex-col gap-1.5 p-3 sm:gap-2 sm:p-4")}>
      <p className="flex items-center gap-2 text-small text-muted">
        <span aria-hidden className="inline-grid size-7 place-items-center rounded-md bg-surface text-body ring-1 ring-line ring-inset [&_svg]:size-4">
          {icon}
        </span>
        {label}
      </p>
      <p className="text-title font-semibold tracking-tight text-strong tabular-nums sm:text-display">{children}</p>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-muted">{note}</p>
    </div>
  );
}

export function AjanHarcamalariPage({ initialPeriod = "ay" }: { initialPeriod?: Period }) {
  const [period, setPeriod] = useState<Period>(initialPeriod);
  const [approved, setApproved] = useState<ReadonlySet<string>>(new Set());
  const [added, setAdded] = useState<readonly SideRow[]>([]);
  const [creating, setCreating] = useState(false);
  const m = METRICS[period];
  const queue = QUEUE.filter((q) => !approved.has(q.id));
  const held = queue.reduce((n, q) => n + q.amount, 0);
  const views: Record<string, SideView> = {
    ...PLACES,
    "#ajanlar": { title: "Ajanlar", note: "Harcama yetkisi olan ajanlar ve günlük sınırları.", rows: [...added, ...AGENTS] },
    "#onaylar": {
      title: "Onaylar",
      note: "İlke motorunun sana bıraktığı ödemeler.",
      action: { label: "Ödemeyi Onayla", done: "Onaylandı" },
      rows: QUEUE.map((q) => row(q.id, q.agent, q.detail, TL.format(q.amount), "Onay Bekliyor", [["Risk", q.risk]], "warning", true)),
    },
  };
  const create = (name: string, policy: string, limit: number) => {
    setAdded((a) => [row(`ag-${Date.now()}`, name, policy, "₺0 bugün", "Etkin", [["Günlük Sınır", TL.format(limit)]]), ...a]);
    toast.success("Ajan Eklendi", { description: `${name} artık etkin.` });
  };
  const pct = (n: number) => `%${Math.round((n / m.total) * 100)}`;

  const columns: Column<Activity>[] = [
    {
      key: "agent",
      header: "Ajan ve Politika",
      render: (a) => (
        <div className="min-w-0">
          <p className="font-medium text-strong">{a.agent}</p>
          <p className="font-mono text-micro text-muted">{a.policy}</p>
        </div>
      ),
    },
    {
      key: "merchant",
      header: "Satıcı",
      render: (a) => (
        <span className="flex items-center gap-2">
          <Avatar name={a.merchant} size="sm" className="!size-6" />
          {a.merchant}
        </span>
      ),
    },
    { key: "amount", header: "Tutar", numeric: true, render: (a) => <span className="font-mono text-strong">{TL.format(a.amount)}</span> },
    {
      key: "decision",
      header: "Karar",
      render: (a) => (
        <StatusText tone={DECISION[a.decision].tone}>
          {DECISION[a.decision].label}
        </StatusText>
      ),
    },
    { key: "when", header: "Ne Zaman", numeric: true, render: (a) => <span className="font-mono text-muted">{a.when}</span> },
  ];

  return (
    <>
    <Shell
      brand={{ name: "AjanKasa", href: "#ozet", logo: <BrandMark><Wallet /></BrandMark> }}
      groups={NAV}
      current="#ozet"
      views={views}
      onSettle={(id) => setApproved((s) => new Set(s).add(id))}
      commands={[
        { id: "yeni", label: "Yeni Ajan", group: "İşlemler", icon: <Plus />, onSelect: () => setCreating(true) },
        { id: "disa", label: "Dışa Aktar", group: "İşlemler", icon: <Download />, onSelect: downloadActivity },
      ]}
      user={{ name: "Nizam Kaya", detail: "Yapay zeka operasyonları" }}
    >
      <Page>
        <PageHead
          title="Günaydın Nizam"
          badge={<SampleStamp />}
          description={m.greeting}
          actions={
            <>
              <SegmentedControl<Period> aria-label="Dönem" size="sm" options={PERIODS} value={period} onValueChange={setPeriod} />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  downloadActivity();
                  toast.success("CSV İndirildi", { description: "Ajan hareketi, 8 satır." });
                }}
              >
                <Download aria-hidden /> Dışa Aktar
              </Button>
            </>
          }
          primary={
            <Button variant="brand" size="sm" onClick={() => setCreating(true)}>
              <Plus aria-hidden /> Yeni Ajan
            </Button>
          }
        />

        <section aria-label="Özet Ölçüler" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Kpi icon={<Wallet />} label="Toplam Ajan Harcaması" note={<><span className="font-medium text-success">+%{String(m.change).replace(".", ",")}</span> önceki dönem</>}>
            {TL.format(m.spend)}
          </Kpi>
          <Kpi icon={<Bot />} label="Etkin Ajan" note="6 duraklatıldı">
            {18 + added.length} <span className="text-read font-normal text-muted">/ {24 + added.length}</span>
          </Kpi>
          <Kpi icon={<ListChecks />} label="Bekleyen Onay" note={<><Badge tone="warning" dot>Sana İhtiyaç Var</Badge> <span>{TL.format(held)} bekliyor</span></>}>
            {queue.length}
          </Kpi>
          <Kpi icon={<ShieldCheck />} label="Engellenen" note={`${TL.format(m.prevented)} önlendi`}>
            {nf.format(m.stopped)}
          </Kpi>
        </section>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Panel
            id="hareket"
            title="Ajan Hareketi"
            note="Her cüzdandaki canlı karar akışı"
            actions={<Badge tone="success" dot>Canlı</Badge>}
            bodyClassName="px-0 sm:px-0 pt-2 pb-0"
          >
            <DataTable caption="Ajan Hareketi" columns={columns} rows={ACTIVITY} rowKey={(a) => a.id} on="page" stickyFirst={false} minWidth="44rem" className="max-md:hidden" />
            <RecordList
              className="md:hidden"
              label="Ajan Hareketi"
              items={ACTIVITY.map((a) => ({
                id: a.id,
                title: a.agent,
                subtitle: a.merchant,
                value: TL.format(a.amount),
                meta: `${a.when} önce`,
                status: (
                  <StatusText tone={DECISION[a.decision].tone}>
                    {DECISION[a.decision].label}
                  </StatusText>
                ),
              }))}
            />
            <p className="border-t border-line-soft px-4 py-3 text-small text-muted sm:px-5">{m.of} {nf.format(m.total)} işlemin 8'i gösteriliyor</p>
          </Panel>

          <div className="flex min-w-0 flex-col gap-5">
            <Panel id="karar" title="Karar Dağılımı" note="İlke motorundan geçen ödemeler">
              <p className="flex items-baseline gap-2">
                <span className="text-display font-semibold tracking-tight text-strong tabular-nums">{nf.format(m.total)}</span>
                <span className="text-small text-muted">ödeme ilke motorundan geçti</span>
              </p>
              <div aria-hidden className="mt-3 flex h-3 gap-1">
                {SPLIT(m).map((p) => (
                  <span key={p.label} className={cn("rounded-full", p.bg)} style={{ flexGrow: p.value }} />
                ))}
              </div>
              <dl className="mt-4 divide-y divide-line-soft text-base">
                {SPLIT(m).map((p) => (
                  <div key={p.label} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
                    <dt className="flex min-w-0 flex-1 items-center gap-2 text-body">
                      <span aria-hidden className={cn("size-2 shrink-0 rounded-full", p.bg)} />
                      {p.label}
                    </dt>
                    <dd className="flex items-baseline gap-3 tabular-nums">
                      <span className="font-medium text-strong">{nf.format(p.value)}</span>
                      <span className="w-10 text-right text-small text-muted">{pct(p.value)}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </Panel>

            <Panel id="bekleyen" title="Sende Bekleyenler" note={queue.length > 2 ? `${queue.length} işten ilk ikisi` : "Sırada kalanlar"} actions={<Badge tone={queue.length ? "warning" : "success"} dot>{queue.length} bekliyor</Badge>}>
              <ul className="divide-y divide-line-soft">
                {queue.slice(0, 2).map((w) => (
                  <li key={w.id} className="flex items-center gap-3 py-3 first:pt-0">
                    <Avatar name={w.agent} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-strong">{w.agent}</p>
                      <p className="truncate text-small text-muted">{w.detail}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-mono text-strong">{TL.format(w.amount)}</span>
                      <StatusText tone={w.risk === "Orta" ? "warning" : "success"}>
                        {w.risk}
                      </StatusText>
                    </div>
                  </li>
                ))}
              </ul>
              {queue.length ? null : <p className="py-3 text-base text-muted">Bekleyen ödeme kalmadı.</p>}
              <a data-go href="#onaylar" className={buttonClass({ variant: "ghost", size: "sm", className: "mt-2 -ml-3" })}>
                Onay Merkezini Aç <ArrowRight aria-hidden />
              </a>
            </Panel>

            <section aria-labelledby="uyari" className="rounded-xl bg-warning-wash p-4 ring-1 ring-warning/20 ring-inset">
              <div className="flex items-start gap-3">
                <span aria-hidden className="mt-0.5 text-warning [&_svg]:size-5">
                  <TriangleAlert />
                </span>
                <div className="min-w-0">
                  <h2 id="uyari" className="text-base font-semibold text-strong">
                    Olağan Dışı Harcama
                  </h2>
                  <p className="text-small text-body">Araştırma Ajanı · son 42 dakika</p>
                  <dl className="mt-3 grid grid-cols-2 gap-3 text-small">
                    <div>
                      <dt className="text-muted">Normal Aralık</dt>
                      <dd className="font-mono text-strong">₺500 – ₺1.200 / gün</dd>
                    </div>
                    <div>
                      <dt className="text-muted">Bugün</dt>
                      <dd className="font-mono font-semibold text-danger">₺8.400</dd>
                    </div>
                  </dl>
                  <a data-go href="#risk" className={buttonClass({ variant: "ghost", size: "sm", className: "mt-2 -ml-3" })}>
                    Risk Merkezinde İncele <ArrowRight aria-hidden />
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </Page>
    </Shell>
    <NewAgent open={creating} onOpenChange={setCreating} onCreate={create} />
    <Toaster />
    </>
  );
}
