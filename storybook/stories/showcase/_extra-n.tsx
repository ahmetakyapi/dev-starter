"use client";

import { Globe, Phone, Sparkles, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChartCard } from "@/components/ui/chart-card";
import { ChoiceChips } from "@/components/ui/choice-chips";
import { Dialog } from "@/components/ui/dialog";
import { FactorList, type Severity } from "@/components/ui/factor-list";
import { ForecastChart } from "@/components/ui/forecast-chart";
import { ImpactBar } from "@/components/ui/impact-bar";
import { InsightCallout } from "@/components/ui/insight-callout";
import { LeverCard, LeverGrid } from "@/components/ui/lever-card";
import { OptionCards } from "@/components/ui/option-cards";
import { PolicyChecks } from "@/components/ui/policy-checks";
import { SetupCard } from "@/components/ui/setup-card";
import { Switch } from "@/components/ui/switch";
import { ValueDiff } from "@/components/ui/value-diff";
import { cn } from "@/lib/utils";
import {
  CHANNELS,
  DELAYED,
  MONTHLY_TARGET,
  ORDERS,
  TARGET_SCALE,
  TODAY,
  daysBetween,
  periodStats,
  customer,
  num,
  order,
  tl,
  outcomeOf,
  tlCompact,
  type PeriodStats,
  type Ticket,
  FIRST_REPLY_GOAL,
  TICKET_CHANNELS,
} from "./_data";
import { DEFAULT_MATRIX } from "./_state";
import { CARD, Well, WellTitle, useApp } from "./_ui";

/**
 * Üçüncü görsel turunun Pusula yerleşimleri (Spendix, Fixora, Noticeline,
 * Clearbill ve margin ekranları): her bileşen gerçek bir ihtiyaca bağlı.
 * Sayılar `_data.ts`ten türer; tahmin ve kaldıraç etkileri varsayım yazılı.
 */

const WEEKDAY_ACC = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"] as const;

/* ── Pano: günün önerisi ──────────────────────────────────────────────── */

/** İlk yanıt hedefi (dakika): yandaki "Haftanın Gününe Göre İlk Yanıt" grafiğinin çizgisi. */
const REPLY_GOAL_MIN = 30;

/** En yavaş yanıtlanan güne göre vardiya önerisi; yandaki grafikle aynı ortalama, hedef aşılmıyorsa öneri de yok. */
export function PanoOneriCard({ s, className }: { s: PeriodStats; className?: string }) {
  const { navigate } = useApp();
  const counts = Array.from({ length: 7 }, (_, d) => s.tickets.filter((t) => t.date.getDay() === d).length);
  const busiest = counts.reduce((best, n, d) => (n > counts[best] ? d : best), 0);
  const replies = Array.from({ length: 7 }, (_, d) => {
    const answered = s.tickets.filter((t) => t.date.getDay() === d && t.firstResponseMin !== null);
    return answered.length ? Math.round(answered.reduce((a, t) => a + (t.firstResponseMin ?? 0), 0) / answered.length) : 0;
  });
  const slowest = replies.reduce((worst, n, d) => (n > replies[worst] ? d : worst), 0);
  const late = replies[slowest] > REPLY_GOAL_MIN;
  // Ortalama hedefte olsa da bir kanal geride kalabilir: "Kanala Göre 30 Dakikada Yanıt" kartıyla aynı hesap.
  const channels = TICKET_CHANNELS.map((channel) => {
    const own = s.tickets.filter((t) => t.channel === channel);
    return { channel, share: own.length ? own.filter((t) => (t.firstResponseMin ?? 999) <= REPLY_GOAL_MIN).length / own.length : 1 };
  }).sort((a, b) => a.share - b.share);
  const weak = channels[0].share < FIRST_REPLY_GOAL ? channels[0] : null;
  return (
    <Well labelledBy="pano-oneri" className={className}>
      <WellTitle id="pano-oneri" hint="Dönem verisinden türeyen tek öneri; uygulamak senin kararın.">
        Günün Önerisi
      </WellTitle>
      <InsightCallout title={late ? `${WEEKDAY_ACC[slowest]} Günleri için Yanıt Kapasitesini Artır` : weak ? `Önce ${weak.channel} Taleplerini Yanıtla` : "Vardiya Aynı Kalabilir"} label="Öneri" icon={Sparkles} kind="insight" headingLevel={3}
        actions={
          <Button size="sm" variant="secondary" onClick={() => navigate("inbox")}>
            Gelen Kutusunu Aç
          </Button>
        }
      >
        {late
          ? `${WEEKDAY_ACC[slowest]} günü ilk yanıt ortalama ${replies[slowest]} dakika sürdü; hedef ${REPLY_GOAL_MIN} dakika. O gün bir kişiyi talep kuyruğuna ayırmak yeterli olur.`
          : weak
          ? `${weak.channel} taleplerinde ${REPLY_GOAL_MIN} dakikada yanıt oranı %${Math.round(weak.share * 100)}; hedef %${Math.round(FIRST_REPLY_GOAL * 100)}. Günlük ortalama hedefin içinde, geciken bu kanal.`
          : `İlk yanıt her gün ${REPLY_GOAL_MIN} dakikalık hedefin içinde; en yavaş gün ${WEEKDAY_ACC[slowest]}, ortalama ${replies[slowest]} dakika. En çok talep ${WEEKDAY_ACC[busiest]} günü geldi (${num.format(counts[busiest])}).`}
      </InsightCallout>
    </Well>
  );
}

/* ── Pano: sipariş hedefine etki ──────────────────────────────────────── */

/**
 * Dönem cirosunun ne kadarı henüz teslim edilmedi. Taban "Dönem Hedefleri"
 * ile aynı: bütün siparişler (iade dahil). Geciken sipariş de yoldadır;
 * ayrı sayılınca iki kart aynı hedef için %91 ve %86 yazıyordu (22 Aralık 2026).
 */
export function OrderImpactCard({ s, className }: { s: PeriodStats; className?: string }) {
  const waiting = s.orders.filter((o) => outcomeOf(o.status) === "Yolda").reduce((a, o) => a + o.total, 0);
  const goal = Math.round(MONTHLY_TARGET * TARGET_SCALE[s.period]);
  const after = Math.round((s.revenue / goal) * 100);
  return (
    <ChartCard className={cn(CARD, className)} id="pano-hedef-etki" label="Yoldaki Siparişlerin Hedefe Etkisi" value={tl.format(waiting)}>
      <div className="grid gap-4 px-3 pb-3">
        <ImpactBar label="Dönem Ciro Hedefi" current={s.revenue - waiting} added={waiting} limit={goal} goal format={(n) => `₺${num.format(Math.round(n / 1000))} bin`} />
        <p className="text-small text-muted">
          Henüz teslim edilmeyen siparişlerin tutarı. Hepsi teslim edilince dönem cirosu {tl.format(s.revenue)} olur, hedefin %{num.format(after)} kadarı.
        </p>
      </div>
    </ChartCard>
  );
}

/* ── Gelen Kutusu: neden öncelikli ────────────────────────────────────── */

const SEVERITY: Record<string, Severity> = { Acil: "critical", Yüksek: "high", Normal: "medium", Düşük: "low" };

/** Talebin sırasını açıklayan etkenler: öncelik, bekleme, ilk yanıt, müşteri. */
export function TicketPriorityFactors({ t }: { t: Ticket }) {
  const age = Math.max(0, daysBetween(t.date, TODAY));
  const c = customer(t.customerId);
  const open = ORDERS.filter((o) => o.customerId === c.id && (o.status === "Gecikti" || o.status === "Yolda")).length;
  const late = ORDERS.filter((o) => o.customerId === c.id && o.status === "Gecikti").length;
  const first = t.firstResponseMin;
  return (
    <FactorList
      title="Neden Öncelikli"
      severity={SEVERITY[t.priority] ?? "medium"}
      severityLabel={t.priority}
      headingLevel={3}
      // Çekmecedeki öteki bölümlerle aynı genişlik.
      className="max-w-none"
      factors={[
        { label: "Öncelik", value: t.priority, tone: t.priority === "Acil" ? "danger" : t.priority === "Yüksek" ? "warning" : "neutral" },
        { label: "Bekleme", value: age === 0 ? "Bugün geldi" : `${num.format(age)} gündür açık`, tone: age >= 3 ? "warning" : "neutral" },
        { label: "İlk Yanıt", value: first === null ? "Yanıtlanmadı" : `${first} dk`, hint: "Hedef 30 dakika", tone: first === null || first > 30 ? "danger" : "neutral" },
        { label: "Müşteri Siparişleri", value: `${num.format(open)} açık sipariş`, hint: late ? `${late} tanesi gecikmiş` : undefined, tone: late ? "warning" : "neutral" },
      ]}
    />
  );
}

/* ── Gelen Kutusu: sonuçlandırma penceresi ────────────────────────────── */

export type CloseOutcome = "cozuldu" | "beklemede" | "ustlen";

/** Onay butonu seçilen sonucun adını taşır. */
const OUTCOME_ACTION: Record<CloseOutcome, string> = { cozuldu: "Talebi Kapat", beklemede: "Beklemeye Al", ustlen: "Talebi Üstlen" };

export function CloseTicketDialog({
  t,
  open,
  onOpenChange,
  onConfirm,
  mine,
}: {
  t: Ticket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (outcome: CloseOutcome, notify: boolean) => void;
  mine: boolean;
}) {
  // Seçim yapılmadıysa öneri geçerli; öneri talebin durumundan çıkar, sabit değil.
  const [outcome, setOutcome] = useState<CloseOutcome | null>(null);
  const [notify, setNotify] = useState(true);
  const unanswered = t.firstResponseMin === null;
  const linked = t.orderId ? order(t.orderId) : undefined;
  const lateOrder = linked?.status === "Gecikti" ? linked.id : undefined;
  const waiting = t.status === "Beklemede";
  const locks: Partial<Record<CloseOutcome, string>> = {
    ...(unanswered ? { cozuldu: "Müşteriye henüz yanıt verilmedi; önce yanıtla." } : {}),
    ...(waiting ? { beklemede: "Talep zaten beklemede." } : {}),
    ...(mine ? { ustlen: "Talep zaten sende." } : {}),
  };
  // Yanıtsız ya da siparişi hala yolda kalan talep kapatılmaz: önce beklemeye alınır.
  const ranked: readonly CloseOutcome[] = unanswered || lateOrder ? ["beklemede", "ustlen", "cozuldu"] : ["cozuldu", "beklemede", "ustlen"];
  // Yanıt müşteride ya da sipariş yoldaysa kapatmayı önermeyiz: seçim kullanıcının.
  const best = ranked.find((o) => !locks[o]);
  const suggested = best === "cozuldu" && (waiting || lateOrder) ? null : (best ?? null);
  const effective = outcome && !locks[outcome] ? outcome : suggested;
  const extras = (value: CloseOutcome) => {
    const reason = locks[value];
    return { badge: value === suggested && !reason ? "Önerilen" : undefined, locked: reason ? { reason } : undefined };
  };
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Talebi Sonuçlandır"
      description={`${t.id} · ${t.subject}`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Vazgeç
          </Button>
          <Button
            disabled={!effective}
            onClick={() => {
              if (!effective) return;
              onConfirm(effective, notify);
              onOpenChange(false);
            }}
          >
            {effective ? OUTCOME_ACTION[effective] : "Sonuç Seç"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <OptionCards
          legend="Bu Talep Ne Olsun?"
          value={effective ?? ""}
          onValueChange={(v) => setOutcome(v as CloseOutcome)}
          options={[
            { value: "cozuldu", title: "Çözüldü Olarak Kapat", description: lateOrder ? `${lateOrder} henüz teslim edilmedi; kapatırsan talep bekleyenlerden çıkar.` : "Talep kapanır, bekleyenler listesinden çıkar.", ...extras("cozuldu") },
            { value: "beklemede", title: "Beklemeye Al", description: "Müşteriden ya da kargodan haber bekleniyor; talep listede kalır.", ...extras("beklemede") },
            { value: "ustlen", title: "Üstlen ve Açık Tut", description: "Talep sana atanır, durum değişmez.", ...extras("ustlen") },
          ]}
        />
        <Switch label="Müşteriyi bilgilendir" hint="Seçtiğin sonuç müşteriye e-postayla gider" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
      </div>
    </Dialog>
  );
}

/* ── Görevler: fiyat listesi taslağı ──────────────────────────────────── */

/** Ekip kararı verilen kış sezonu fiyat listesinin yürürlükteki listeden farkı ve ön kontrolleri. */
export function PriceListWell() {
  const [channels, setChannels] = useState<string[]>(["Bayi"]);
  return (
    <Well labelledBy="gorev-fiyat">
      <WellTitle id="gorev-fiyat" hint="Ekip kararı verilmeden önce taslağın neyi değiştirdiğini ve hangi kuralları zorladığını gör.">
        Fiyat Listesi Taslağı
      </WellTitle>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid content-start gap-4">
          <ValueDiff
            // Kod değil ad: eş aralıklı yazı burada yanlış ses verir.
            className="[&_.font-mono]:font-sans"
            rows={[
              { label: "Yürürlükteki Liste", groups: ["Kış 2025-26", "Bayi indirimi %10"], tone: "neutral", note: "Bugün bütün bayilere uygulanıyor" },
              { label: "Taslak Liste", groups: ["Kış 2026-27", "Bayi indirimi %12"], tone: "good", note: "İndirim oranı ekip kararına bağlı" },
            ]}
          />
          <ChoiceChips
            legend="Hangi Kanallara Uygulansın"
            options={CHANNELS.map((c) => ({ value: c, label: c }))}
            value={channels}
            onValueChange={setChannels}
          />
        </div>
        <PolicyChecks
          title="Ön Kontroller"
          headingLevel={3}
          checks={[
            { id: "sinir", label: "İndirim sınırı içinde", detail: "%12, satış kuralının sınırı", state: "pass" },
            { id: "onay", label: "Yönetici onayı gerekli", detail: "6 Kasım'a kadar", state: "warn" },
            { id: "kanal", label: channels.length ? "Kanallar seçildi" : "Kanal seçilmedi", detail: channels.length ? channels.join(", ") : "En az bir kanal seç", state: channels.length ? "pass" : "fail" },
          ]}
        />
      </div>
    </Well>
  );
}

/* ── Raporlar: gelir tahmini ve senaryo ───────────────────────────────── */

const MONTHS = new Intl.DateTimeFormat("tr-TR", { month: "short" });
const MONTH_YEAR = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric" });
/** Grafikte gösterilen tamamlanmış ay sayısı; ardından üç ay tahmin gelir. */
const ACTUAL_MONTHS = 9;

/** Son on iki ayın cirosundan üç aylık tahmin; kaldıraçlar ek etkiyi açıp kapatır. */
export function RevenueScenarioWell({ className }: { className?: string }) {
  const year = useMemo(() => periodStats("yil"), []);
  const [phone, setPhone] = useState(false);
  const [late, setLate] = useState(false);
  const [web, setWeb] = useState(false);

  // Değer ve ay etiketi aynı dilimden: "Yıl" penceresi son on iki TAM ay, yani son nokta Ekim.
  const actual = year.revenueSeries.slice(-ACTUAL_MONTHS);
  const firstMonth = year.window.buckets.slice(-ACTUAL_MONTHS)[0].start;
  const last = actual.at(-1) ?? 0;
  const trend = actual.length > 3 ? (actual.at(-1)! - actual[0]) / (actual.length - 1) : 0;
  const path = [1, 2, 3].map((i) => Math.max(0, Math.round(last + trend * i)));

  const phoneRevenue = year.orders.filter((o) => o.channel === "Telefon").reduce((a, o) => a + o.total, 0) / 12;
  const webRevenue = year.orders.filter((o) => o.channel === "Web Mağaza").reduce((a, o) => a + o.total, 0) / 12;
  const delayedTotal = DELAYED.reduce((a, o) => a + o.total, 0);
  const levers = {
    phone: Math.round(phoneRevenue * 0.05),
    late: Math.round(delayedTotal / 3),
    web: Math.round(webRevenue * 0.04),
  };
  const extra = (phone ? levers.phone : 0) + (late ? levers.late : 0) + (web ? levers.web : 0);
  const anyOn = phone || late || web;

  const monthAt = (i: number) => new Date(firstMonth.getFullYear(), firstMonth.getMonth() + i, 1);
  const labels = Array.from({ length: ACTUAL_MONTHS + path.length }, (_, i) => MONTHS.format(monthAt(i)));
  const blank: (number | null)[] = Array(ACTUAL_MONTHS).fill(null);
  const currentLine = [...actual.map((_, i) => (i === actual.length - 1 ? actual[i] : null)), ...path];
  const withLine = [...actual.map((_, i) => (i === actual.length - 1 ? actual[i] : null)), ...path.map((v) => v + extra)];
  const high = [...blank, ...path.map((v, i) => Math.round(v * (1.06 + i * 0.02)))];
  const low = [...blank, ...path.map((v, i) => Math.round(v * (0.94 - i * 0.02)))];
  const target = Math.round(MONTHLY_TARGET);
  const finalNow = path[2];
  // Kaldıracın çubuğu bugünkü açığa göre: tahmin hedefi geçince fark eksiye düşüyor, üç çubuk da %100 görünüyordu.
  const gap = Math.max(1, target - last);
  const finalWith = finalNow + extra;
  const fmt = (v: number) => tlCompact.format(v);

  return (
    <section aria-labelledby="rapor-senaryo" className={cn(CARD, "flex flex-col gap-4", className)}>
      <header className="px-3 pt-3">
        <h3 id="rapor-senaryo" className="text-small font-medium text-muted">
          Gelir Tahmini ve Senaryo
        </h3>
        <p className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-heading font-semibold tracking-tight text-strong tabular-nums">{fmt(anyOn ? finalWith : finalNow)}</span>
          <span className="text-small text-muted">{MONTH_YEAR.format(monthAt(labels.length - 1))} tahmini{anyOn ? `, ${fmt(extra)} ek etkiyle` : ""}</span>
        </p>
      </header>
      {/* Tek veri çizgisi soluk seriyle 3:1'in altında kalıyordu: burada ikinci seri de ana seri renginde. */}
      <div className="px-3 [--chart-2:var(--chart-1)]">
        <ForecastChart
          title="Aylık Ciro Tahmini"
          labels={labels}
          actual={[...actual, null, null, null]}
          current={currentLine}
          withChanges={anyOn ? withLine : undefined}
          range={{ low, high }}
          target={{ value: target, label: "Aylık Hedef" }}
          format={fmt}
          actualUntil={ACTUAL_MONTHS - 1}
        />
      </div>
      <div className="px-3 pb-3">
        <LeverGrid label="Senaryo Kaldıraçları" className="xl:grid-cols-3">
          <LeverCard
            icon={<Truck />}
            title="Geciken Siparişleri Teslim Et"
            effect={`+${fmt(levers.late)}`}
            effectNote="aylık, üç aya yayılır"
            progress={Math.min(1, levers.late / gap)}
            checked={late}
            onCheckedChange={setLate}
            description="Gecikmiş siparişlerin toplamı üç ayda tahsil edilir."
          />
          <LeverCard
            icon={<Phone />}
            title="Telefon Sepetini %5 Büyüt"
            effect={`+${fmt(levers.phone)}`}
            effectNote="aylık"
            progress={Math.min(1, levers.phone / gap)}
            checked={phone}
            onCheckedChange={setPhone}
            description="Varsayım: telefon siparişlerinde ortalama tutar %5 artar."
          />
          <LeverCard
            icon={<Globe />}
            title="Web Dönüşümünü %4 Artır"
            effect={`+${fmt(levers.web)}`}
            effectNote="aylık"
            progress={Math.min(1, levers.web / gap)}
            checked={web}
            onCheckedChange={setWeb}
            description="Varsayım: web mağaza cirosu %4 büyür."
          />
        </LeverGrid>
      </div>
    </section>
  );
}

/* ── Ayarlar: hesap kurulumu ──────────────────────────────────────────── */

const SETUP_STEPS = [
  { title: "Ekibi Davet Et", action: "Davet Gönder", description: "Ekip arkadaşların katılınca talepler otomatik dağılır." },
  { title: "Kargo Takibini Bağla", action: "Kargoyu Bağla", description: "Sipariş durumu taleplerin yanında görünür." },
  { title: "Yanıt Hedefini Belirle", action: "Hedefi Belirle", description: "İlk yanıt süresi hedefin panoda izlenir." },
  { title: "Bildirimleri Seç", action: "Konuları Seç", description: "Hangi olaylarda haber alacağını seç." },
] as const;

/** Kurulumdaki konular Bildirimler → Tercihler satırlarının kendisi: burada açılan orada da açılır. */
const NOTICE_TOPICS = [
  { value: "acil", label: "Acil Talep" },
  { value: "gecikme", label: "Geciken Sipariş" },
  { value: "sla", label: "Süre Aşımı" },
  { value: "onay", label: "Onay İsteği" },
  { value: "ozet", label: "Haftalık Özet" },
] as const;

export function SetupWell() {
  const [step, setStep] = useState(2);
  const { prefs, setPrefs } = useApp();
  const topics = NOTICE_TOPICS.map((t) => t.value).filter((id) => (prefs.matrix[id] ?? []).length > 0);
  const setTopics = (next: string[]) =>
    setPrefs((p) => ({
      ...p,
      matrix: { ...p.matrix, ...Object.fromEntries(NOTICE_TOPICS.map(({ value: id }) => [id, !next.includes(id) ? [] : p.matrix[id]?.length ? p.matrix[id] : DEFAULT_MATRIX[id]])) },
    }));
  const current = SETUP_STEPS[Math.min(step, SETUP_STEPS.length - 1)];
  return (
    <Well labelledBy="ayar-kurulum" className="lg:col-span-2">
      <WellTitle id="ayar-kurulum" hint="Kurulum adımları sırayla ilerler; atladığın adıma sonra dönebilirsin.">
        Hesap Kurulumu
      </WellTitle>
      <div className="grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <SetupCard
          title={step >= SETUP_STEPS.length ? "Kurulum Tamam" : current.title}
          description={step >= SETUP_STEPS.length ? undefined : current.description}
          step={step}
          total={SETUP_STEPS.length}
          nextLabel={current.action}
          onSkip={() => setStep((n) => Math.min(n + 1, SETUP_STEPS.length))}
          onNext={() => setStep((n) => Math.min(n + 1, SETUP_STEPS.length))}
        />
        <ChoiceChips legend="Bildirim Konuları" options={NOTICE_TOPICS.map((t) => ({ value: t.value, label: t.label }))} value={topics} onValueChange={setTopics} className="content-start" />
      </div>
    </Well>
  );
}
