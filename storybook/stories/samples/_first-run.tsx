"use client";

import { ChevronDown, ChevronUp, FileText, Home, Plus, Receipt, Settings, Users, Wallet } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccordionItem, Accordion } from "@/components/ui/accordion";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Button } from "@/components/ui/Button";
import { CloseButton } from "@/components/ui/close-button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { KeyValueList } from "@/components/ui/key-value-list";
import { Money } from "@/components/ui/money";
import { Progress } from "@/components/ui/progress";
import { RecordList } from "@/components/ui/record-list";
import { Skeleton, SkeletonRow } from "@/components/ui/skeleton";
import { StatusIcon, StatusText } from "@/components/ui/status-icon";
import { cn } from "@/lib/utils";
import { BrandMark, CARD, Page, PageHead, Panel, SampleStamp, Shell } from "./_dashboards";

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
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const loading = state === "loading";
  const next = STEPS.find((s) => !done.includes(s.id));
  const guide = Boolean(next) && !dismissed;
  const complete = (id: StepId) => setDone((d) => (d.includes(id) ? d : [...d, id]));

  function retry() {
    setSending(true);
    timer.current = window.setTimeout(() => {
      setSending(false);
      setFailed(false);
      complete("invoice");
    }, 900);
  }

  const full = sample || !next;
  const invoices: readonly Invoice[] = full ? SAMPLE_INVOICES : done.includes("invoice") ? [FIRST_INVOICE] : [];

  return (
    <Shell brand={{ name: "Defterli", href: "#genel", logo: <BrandMark><Receipt /></BrandMark> }} groups={NAV} current="#genel" user={{ name: "Selin Korkmaz", detail: "Çınar Marangozluk" }}>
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
                  <Button>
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
                  {collapsed ? (
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-base text-muted">
                        Sıradaki: <span className="font-medium text-strong">{next.title}</span>
                      </p>
                      <Button onClick={() => complete(next.id)} className="max-sm:w-full">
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
                                <Button className="mt-3 max-sm:w-full" onClick={() => complete(step.id)}>
                                  {step.action}
                                </Button>
                              ) : (
                                <Button variant="secondary" className="mt-3 max-sm:w-full" onClick={() => complete(step.id)}>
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
                      label="Son Faturalar"
                      className="[&>li]:sm:px-5"
                      items={invoices.map((i) => ({
                        id: i.id,
                        title: i.customer,
                        value: <Money value={i.amount} fractionless />,
                        meta: `${i.id} · Vade ${i.due}`,
                        status: <StatusText tone={STATUS[i.status].tone}>{STATUS[i.status].label}</StatusText>,
                      }))}
                    />
                  ) : (
                    <Empty icon={<FileText />} title="Henüz Fatura Yok" hint="Kestiğin faturalar vadesiyle burada listelenir." />
                  )}
                </Panel>
                <Panel id="collection" title="Tahsilat" bodyClassName="flex flex-col">
                  {full ? <Collection invoices={invoices} /> : <Empty icon={<Wallet />} title="Henüz Ödeme Yok" hint="İlk ödeme geldiğinde tahsil edilen ve bekleyen tutar burada görünür." />}
                </Panel>
              </div>
            </>
          )}
        </div>
      </Page>
    </Shell>
  );
}

function Empty({ icon, title, hint }: { icon: ReactNode; title: string; hint: string }) {
  return <EmptyState icon={icon} title={title} hint={hint} titleAs="h3" className="flex-1 justify-center bg-transparent px-4 py-3 sm:py-4 [&>div:first-child]:mb-3" />;
}

function Collection({ invoices }: { invoices: readonly Invoice[] }) {
  const sum = (status: Invoice["status"]) => invoices.filter((i) => i.status === status).reduce((n, i) => n + i.amount, 0);
  const open = sum("waiting") + sum("late");
  const late = invoices.find((i) => i.status === "late");
  const [reminded, setReminded] = useState(false);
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
          <Button variant="secondary" size="sm" aria-disabled={reminded} onClick={() => setReminded(true)}>
            {reminded ? "Hatırlatıldı" : "Hatırlatma Gönder"}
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
