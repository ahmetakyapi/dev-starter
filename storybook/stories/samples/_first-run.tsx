"use client";

import { ChevronDown, ChevronUp, FileText, Home, Plus, Receipt, Settings, Users, Wallet } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AccordionItem, Accordion } from "@/components/ui/accordion";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/close-button";
import { DatePicker } from "@/components/ui/date-picker";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { IconButton } from "@/components/ui/icon-button";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Money } from "@/components/ui/money";
import { Progress } from "@/components/ui/progress";
import { RecordList } from "@/components/ui/record-list";
import { Skeleton, SkeletonRow } from "@/components/ui/skeleton";
import { StatusIcon, StatusText } from "@/components/ui/status-icon";
import { cn } from "@/lib/utils";
import { BrandMark, CARD, Page, PageHead, Panel, SampleStamp, Shell, usePending } from "./_dashboards";
import type { SideRow, SideView } from "./_live-shell";
import { GhostCollection, GhostInvoices, StepDone } from "./_first-run-art";

/**
 * First-run home of a brand-new workspace (fictional invoicing product "Defterli"):
 * a setup guide that lives inside the page, and under it the real panels in
 * their first-use empty state.
 */

export type FirstRunState = "default" | "loading" | "partial" | "failed" | "finished";

type StepId = "business" | "customer" | "invoice" | "payment" | "team";

const STEPS: readonly { id: StepId; title: string; description: string; action: string }[] = [
  { id: "business", title: "İşletme Bilgilerini Gir", description: "Unvan ve vergi numarası faturanın üstüne basılır.", action: "Bilgileri Kaydet" },
  { id: "customer", title: "İlk Müşterini Ekle", description: "Ad ve e-posta yeter, gerisini sonra tamamlarsın.", action: "Müşteri Ekle" },
  { id: "invoice", title: "İlk Faturanı Kes", description: "Müşterini seç, tutarı yaz. Fatura aşağıdaki listede görünür.", action: "Fatura Oluştur" },
  { id: "payment", title: "Tahsilat Hesabını Bağla", description: "Müşterin faturadaki bağlantıdan kartla ödeyebilir, tutar hesabına geçer.", action: "Hesabı Bağla" },
  { id: "team", title: "Muhasebecini Davet Et", description: "Faturaları görür ve indirir, değiştiremez.", action: "Davet Gönder" },
];

type Invoice = { id: string; customer: string; due: string; amount: number; status: "paid" | "waiting" | "late" };

const FIRST_INVOICE: Invoice = { id: "DF-0001", customer: "Mavi Kapı Mimarlık", due: "7 Ocak", amount: 18_400, status: "waiting" };

const SAMPLE_INVOICES: readonly Invoice[] = [
  { id: "DF-0005", customer: "Yeşilvadi Pansiyon Turizm ve Gıda Ticaret Limited Şirketi", due: "8 Ocak", amount: 42_750, status: "waiting" },
  { id: "DF-0004", customer: "Ada Kırtasiye", due: "2 Ocak", amount: 3_260, status: "waiting" },
  { id: "DF-0003", customer: "Kuzey Fırın", due: "18 Aralık", amount: 9_800, status: "late" },
  { id: "DF-0002", customer: "Işık Diş Kliniği", due: "15 Aralık", amount: 27_500, status: "paid" },
  { id: "DF-0001", customer: "Mavi Kapı Mimarlık", due: "9 Aralık", amount: 18_400, status: "paid" },
];

const STATUS = {
  paid: { tone: "success", label: "Ödendi" },
  waiting: { tone: "warning", label: "Bekliyor" },
  late: { tone: "danger", label: "Gecikti" },
} as const;

const NAV = [
  {
    items: [
      { href: "#genel", label: "Genel Bakış", icon: <Home /> },
      { href: "#faturalar", label: "Faturalar", icon: <FileText /> },
      { href: "#musteriler", label: "Müşteriler", icon: <Users /> },
      { href: "#tahsilat", label: "Tahsilat", icon: <Wallet /> },
      { href: "#ayarlar", label: "Ayarlar", icon: <Settings /> },
    ],
  },
] as const;

function placesFor(invoices: readonly Invoice[], done: readonly StepId[]): Record<string, SideView> {
  const tl = (n: number) => `₺${n.toLocaleString("tr-TR")}`;
  const rowOf = (i: Invoice): SideRow => ({ id: i.id, title: i.customer, detail: `${i.id} · Vade ${i.due}`, value: tl(i.amount), status: STATUS[i.status].label, tone: STATUS[i.status].tone, facts: [["Vade", i.due], ["Fatura No", i.id]] });
  const names = [...new Set([...(done.includes("customer") ? ["Mavi Kapı Mimarlık"] : []), ...invoices.map((i) => i.customer)])];
  return {
    "#faturalar": { title: "Faturalar", note: "Kestiğin faturalar ve vadeleri.", rows: invoices.map(rowOf), empty: { title: "Henüz Fatura Yok", hint: "Genel Bakış'taki Fatura Oluştur ile ilkini kes." } },
    "#musteriler": {
      title: "Müşteriler",
      note: "Fatura kestiğin ya da eklediğin kişiler.",
      rows: names.map((name, i) => ({ id: `musteri-${i}`, title: name, detail: `${invoices.filter((x) => x.customer === name).length} fatura`, facts: [["Açık Alacak", tl(invoices.filter((x) => x.customer === name && x.status !== "paid").reduce((n, x) => n + x.amount, 0))]] })),
      empty: { title: "Henüz Müşteri Yok", hint: "Kurulum rehberindeki ilk müşteri adımıyla ekle." },
    },
    "#tahsilat": { title: "Tahsilat", note: "Ödemesi gelen faturalar.", rows: invoices.filter((i) => i.status === "paid").map((i) => ({ ...rowOf(i), id: `t-${i.id}` })), empty: { title: "Henüz Ödeme Yok", hint: "İlk ödeme geldiğinde burada görünür." } },
    "#ayarlar": {
      kind: "settings",
      title: "Ayarlar",
      note: "Fatura ve hatırlatma tercihleri.",
      groups: [{ title: "Faturalar", items: [{ label: "Vade Gelince Hatırlat", on: true }, { label: "Ödemede Bana Haber Ver", on: true }, { label: "Faturaya Banka Bilgisi Ekle" }] }],
    },
  };
}

/** The sample's "today" and the default due date, 14 days later. */
const TODAY = "2026-12-26";
const DEFAULT_DUE = "2027-01-09";
/** Calendar days: local midnight for the picker, "YYYY-MM-DD" for the record. */
const day = (iso: string) => new Date(`${iso}T00:00:00`);
const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dayMonth = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });

function NewInvoice({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (customer: string, amount: number, due: string) => void }) {
  const [customer, setCustomer] = useState("Mavi Kapı Mimarlık");
  const [amount, setAmount] = useState("");
  const [due, setDue] = useState(DEFAULT_DUE);
  const [errors, setErrors] = useState<{ customer?: string; amount?: string; due?: string }>({});
  const formId = useId();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = {
      customer: customer.trim().length < 2 ? "Müşteri adını yaz." : undefined,
      amount: Number(amount) > 0 ? undefined : "Tutarı yaz.",
    };
    setErrors(found);
    const first = found.customer ? "customer" : found.amount ? "amount" : null;
    if (first) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }
    onCreate(customer.trim(), Number(amount), dayMonth.format(new Date(due)));
    setAmount("");
    setDue(DEFAULT_DUE);
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setErrors({});
        onOpenChange(next);
      }}
      title="Fatura Oluştur"
      description="Müşteri, tutar ve vade yeter; gerisini sonra eklersin."
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            İptal
          </Button>
          <Button type="submit" form={formId}>Faturayı Kes</Button>
        </>
      }
    >
      <form id={formId} noValidate className="grid gap-4" onSubmit={submit}>
        <Input label="Müşteri" name="customer" value={customer} onChange={(e) => setCustomer(e.target.value)} error={errors.customer} />
        <Input label="Tutar (₺)" name="amount" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} error={errors.amount} placeholder="12500" />
        <DatePicker label="Vade Tarihi" min={day(TODAY)} value={day(due)} onValueChange={(date) => setDue(isoDay(date))} />
      </form>
    </Dialog>
  );
}

const DONE_AT: Record<FirstRunState, readonly StepId[]> = {
  default: ["business", "customer"],
  loading: ["business", "customer"],
  partial: ["business", "customer", "invoice"],
  failed: ["business", "customer"],
  finished: STEPS.map((s) => s.id),
};

export function FirstRunPage({ state = "default" }: { state?: FirstRunState }) {
  const [done, setDone] = useState<readonly StepId[]>(DONE_AT[state]);
  const [collapsed, setCollapsed] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [sample, setSample] = useState(false);
  const [failed, setFailed] = useState(state === "failed");
  const [sending, setSending] = useState(false);
  const [created, setCreated] = useState<readonly Invoice[]>([]);
  const [creating, setCreating] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const loading = state === "loading";
  const next = STEPS.find((s) => !done.includes(s.id));
  const guide = Boolean(next) && !dismissed;
  /** The step finished last in this visit: its moment is shown once. */
  const [justDone, setJustDone] = useState<StepId | null>(null);
  const complete = (id: StepId) => {
    setJustDone(id);
    setDone((d) => (d.includes(id) ? d : [...d, id]));
  };
  const finishedTitle = STEPS.find((s) => s.id === justDone)?.title;

  function retry() {
    setSending(true);
    timer.current = window.setTimeout(() => {
      setSending(false);
      setFailed(false);
      complete("invoice");
    }, 900);
  }

  const full = sample || !next;
  // The user's own invoices. Sample rows are shown beside them under their own numbers
  // and never replace or renumber these.
  const own: readonly Invoice[] = !next ? [...created, ...SAMPLE_INVOICES] : created.length ? created : done.includes("invoice") ? [FIRST_INVOICE] : [];
  const examples = next && sample ? SAMPLE_INVOICES.map((i) => ({ ...i, id: i.id.replace("DF", "ÖRNEK") })) : [];
  const invoices: readonly Invoice[] = [...own, ...examples];
  function create(customer: string, amount: number, due: string) {
    const invoice: Invoice = { id: `DF-${String(own.length + 1).padStart(4, "0")}`, customer, due, amount, status: "waiting" };
    // The invoice cut before stays in the list when the next one arrives.
    setCreated(next ? [invoice, ...own] : [invoice, ...created]);
    complete("invoice");
  }
  /** The invoice step asks for the invoice; the other steps are marked done by their button. */
  const run = (id: StepId) => (id === "invoice" ? setCreating(true) : complete(id));

  return (
    <>
    <Shell
      brand={{ name: "Defterli", href: "#genel", logo: <BrandMark><Receipt /></BrandMark> }}
      groups={NAV}
      current="#genel"
      views={placesFor(invoices, done)}
      commands={[{ id: "yeni", label: "Fatura Oluştur", group: "İşlemler", icon: <Plus />, onSelect: () => setCreating(true) }]}
      user={{ name: "Selin Korkmaz", detail: "Çınar Marangozluk" }}
    >
      <Page>
        <div className="mx-auto flex w-full max-w-[60rem] flex-col gap-5">
          <PageHead
            title="Genel Bakış"
            badge={full ? <SampleStamp /> : null}
            description="Çınar Marangozluk"
            actions={
              !loading && !guide ? (
                <>
                  {next ? (
                    <Button variant="ghost" onClick={() => setDismissed(false)}>
                      Kurulum Rehberi {done.length} / {STEPS.length}
                    </Button>
                  ) : null}
                  <Button onClick={() => setCreating(true)}>
                    <Plus aria-hidden /> Fatura Oluştur
                  </Button>
                </>
              ) : null
            }
          />

          {loading ? (
            <Loading />
          ) : (
            <>
              {guide && next ? (
                <section aria-labelledby="guide-title" className={cn(CARD, "px-4 pt-3 sm:px-5", collapsed ? "pb-4" : "pb-1")}>
                  <h2 id="guide-title" className="sr-only">
                    Kurulum Rehberi
                  </h2>
                  <div className="flex items-center gap-2">
                    <Progress className="min-w-0 flex-1" size="sm" label="Kurulum Rehberi" value={done.length} max={STEPS.length} valueText={`${done.length} / ${STEPS.length}`} />
                    <IconButton
                      icon={collapsed ? ChevronDown : ChevronUp}
                      aria-label={collapsed ? "Rehberi Aç" : "Rehberi Daralt"}
                      aria-expanded={!collapsed}
                      className="aria-expanded:bg-transparent"
                      onClick={() => setCollapsed((c) => !c)}
                    />
                    <CloseButton aria-label="Rehberi Kapat" bleed={false} onClick={() => setDismissed(true)} />
                  </div>
                  {finishedTitle ? <StepDone key={justDone} title={finishedTitle} next={next.title} className="mt-3" /> : null}
                  {collapsed ? (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-base text-muted">
                        Sıradaki: <span className="font-medium text-strong">{next.title}</span>
                      </p>
                      <Button onClick={() => run(next.id)} className="max-sm:w-full">
                        {next.action}
                      </Button>
                    </div>
                  ) : (
                    <Accordion key={next.id} className="mt-3 border-b-0">
                      {STEPS.map((step) => {
                        const isDone = done.includes(step.id);
                        const current = step.id === next.id;
                        return (
                          <AccordionItem
                            key={step.id}
                            exclusive="first-run-step"
                            defaultOpen={current}
                            title={
                              <span className={cn("flex items-center gap-3 text-base", isDone ? "font-medium text-muted" : "font-semibold")}>
                                <StatusIcon status={isDone ? "done" : "todo"} size={18} label={isDone ? "Tamamlandı" : "Yapılacak"} />
                                {step.title}
                              </span>
                            }
                          >
                            <div className="sm:pl-[1.875rem]">
                              <p className="max-w-prose">{step.description}</p>
                              {current && failed ? (
                                <BannerAlert
                                  className="mt-3"
                                  tone="danger"
                                  title="Fatura Kaydedilemedi"
                                  description="Bağlantı koptu. Girdiğin müşteri ve tutar duruyor."
                                  actions={
                                    <Button onClick={retry} aria-disabled={sending}>
                                      {sending ? "Kaydediliyor" : "Yeniden Dene"}
                                    </Button>
                                  }
                                />
                              ) : isDone ? null : current ? (
                                <Button className="mt-3 max-sm:w-full" onClick={() => run(step.id)}>
                                  {step.action}
                                </Button>
                              ) : (
                                <Button variant="secondary" className="mt-3 max-sm:w-full" onClick={() => run(step.id)}>
                                  {step.action}
                                </Button>
                              )}
                            </div>
                          </AccordionItem>
                        );
                      })}
                    </Accordion>
                  )}
                </section>
              ) : null}

              {!next && finishedTitle ? <StepDone title={finishedTitle} /> : null}

              {next ? (
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                  <p className="text-base text-muted" role="status">
                    {sample ? "Örnek kayıtlar gösteriliyor, hesabına yazılmadı." : "Paneller kayıt girdikçe dolar."}
                  </p>
                  <Button variant="secondary" size="sm" onClick={() => setSample((s) => !s)}>
                    {sample ? "Örnek Veriyi Kaldır" : "Örnek Veriyle Dene"}
                  </Button>
                </div>
              ) : null}

              <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <Panel id="invoices" title="Son Faturalar" bodyClassName="flex flex-col px-0 sm:px-0 pb-1">
                  {invoices.length ? (
                    <RecordList
                      key={justDone === "invoice" ? "fresh" : "rest"}
                      label="Son Faturalar"
                      className={cn("[&>li]:sm:px-5", justDone === "invoice" && "first-run-fresh")}
                      items={invoices.map((i) => ({
                        id: i.id,
                        title: i.customer,
                        value: <Money value={i.amount} fractionless />,
                        meta: `${i.id} · Vade ${i.due}`,
                        status: <StatusText tone={STATUS[i.status].tone}>{STATUS[i.status].label}</StatusText>,
                      }))}
                    />
                  ) : (
                    <Empty art={<GhostInvoices customer={done.includes("customer") ? FIRST_INVOICE.customer : undefined} />} title="Henüz Fatura Yok" hint="Kestiğin faturalar vadesiyle burada listelenir." />
                  )}
                </Panel>
                <Panel id="collection" title="Tahsilat" bodyClassName="flex flex-col">
                  {full ? <Collection invoices={invoices} /> : <Empty art={<GhostCollection />} title="Henüz Ödeme Yok" hint="İlk ödeme geldiğinde tahsil edilen ve bekleyen tutar burada görünür." />}
                </Panel>
              </div>
            </>
          )}
        </div>
      </Page>
    </Shell>
    <style href="first-run-fresh" precedence="default">{`
      @keyframes first-run-in { from { opacity: 0; transform: translateY(-10px); background: var(--success-wash); } 60% { background: var(--success-wash); } to { opacity: 1; transform: none; } }
      .first-run-fresh > li:first-child { animation: first-run-in 1.2s var(--ease-brand) both; }
      @media (prefers-reduced-motion: reduce) { .first-run-fresh > li:first-child { animation: none; } }
    `}</style>
    <NewInvoice open={creating} onOpenChange={setCreating} onCreate={create} />
    </>
  );
}

function Empty({ art, title, hint }: { art: ReactNode; title: string; hint: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-4 text-center">
      {art}
      <div>
        <h3 className="text-base font-semibold text-strong">{title}</h3>
        <p className="mt-1 text-small text-pretty text-muted">{hint}</p>
      </div>
    </div>
  );
}

function Collection({ invoices }: { invoices: readonly Invoice[] }) {
  const sum = (status: Invoice["status"]) => invoices.filter((i) => i.status === status).reduce((n, i) => n + i.amount, 0);
  const open = sum("waiting") + sum("late");
  const late = invoices.find((i) => i.status === "late");
  const [reminded, setReminded] = useState(false);
  const [busy, run] = usePending();
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p>
        <span className="block text-small text-muted">Açık Alacak</span>
        <Money value={open} fractionless className="text-title" />
      </p>
      <KeyValueList
        items={[
          { label: "Vadesi Gelmemiş", value: <Money value={sum("waiting")} fractionless /> },
          { label: "Vadesi Geçmiş", value: <Money value={sum("late")} fractionless /> },
          { label: "Tahsil Edilen", value: <Money value={sum("paid")} fractionless /> },
        ]}
      />
      {late ? (
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line-soft pt-3">
          <p className="text-small text-muted">
            <span className="block font-medium text-strong">{late.customer}</span>
            Vadesi {late.due} günü doldu
          </p>
          <Button variant="secondary" size="sm" aria-disabled={reminded || busy !== null} onClick={() => run("remind", () => setReminded(true))}>
            {reminded ? "Hatırlatıldı" : busy ? "Gönderiliyor" : "Hatırlatma Gönder"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function Loading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      <p className="sr-only" role="status">
        Çalışma alanı yükleniyor
      </p>
      <div className={cn(CARD, "px-4 py-4 sm:px-5")}>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-1.5 w-full" />
        {STEPS.map((s) => (
          <SkeletonRow key={s.id} avatar={false} value={false} className="min-h-12" />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {[0, 1].map((panel) => (
          <div key={panel} className={cn(CARD, "px-4 py-4 sm:px-5")}>
            <Skeleton className="h-4 w-32" />
            <SkeletonRow avatar={false} />
            <SkeletonRow avatar={false} />
            <SkeletonRow avatar={false} />
          </div>
        ))}
      </div>
    </div>
  );
}
