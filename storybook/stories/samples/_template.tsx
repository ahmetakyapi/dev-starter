"use client";

import { ArrowRight, Bell, Bot, Clock, FlaskConical, GitBranch, GitFork, LayoutDashboard, LayoutTemplate, ListChecks, Loader2, Plug, Plus, ScrollText, Settings, Sparkles, Star, Upload, UserCheck, Users, Workflow, Zap, type LucideIcon } from "lucide-react";
import { useMemo, useState, type ReactNode, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { FilterChip } from "@/components/ui/chip";
import { Dialog } from "@/components/ui/dialog";
import { RequirementList, type Requirement } from "@/components/ui/requirement-list";
import { SearchField, matchesTr } from "@/components/ui/search-field";
import { Select } from "@/components/ui/select";
import type { ShellNavGroup } from "@/components/ui/app-shell";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Toaster, toast } from "@/components/ui/toast";
import { APPS, AppGlyph, AppTile, PageHead, SampleNote, SampleShell, type AppId } from "./_p3-shared";
import type { SideView } from "./_live-shell";
import { FLOW_PLACES } from "./_p3-places";
import { FlowDiagram, PlayFlow, useFlowRun, type FlowNode } from "./_template-flow";

/**
 * Şablon galerisi (ad, metin, ikon ve
 * sayılar kurgusal). Kart ızgarası + filtre/arama/sıralama + kartın ayrıntı
 * penceresi: adımlar, gereken bağlantılar, etki ölçüleri. Eksik bağlantı
 * "Bağla" ile bağlanınca özet ve "Şablonu Kullan" durumu güncellenir.
 */

type StepKind = "trigger" | "ai" | "logic" | "action" | "human";

const KIND: Record<StepKind, { label: string; icon: LucideIcon; tile: string }> = {
  trigger: { label: "Tetik", icon: Zap, tile: "bg-warning-wash text-warning" },
  ai: { label: "Yapay Zeka", icon: Sparkles, tile: "bg-primary-wash text-primary-ink" },
  logic: { label: "Mantık", icon: GitBranch, tile: "bg-chart-2/22 text-strong" },
  action: { label: "Eylem", icon: Workflow, tile: "bg-success-wash text-success" },
  human: { label: "İnsan", icon: UserCheck, tile: "bg-chart-4/22 text-strong" },
};

type Step = { kind: StepKind; title: string; detail: string };

type Template = {
  id: string;
  title: string;
  description: string;
  summary: string;
  category: "Finans" | "Destek" | "Satış" | "Operasyon" | "BT";
  apps: readonly [AppId, AppId];
  requires: readonly AppId[];
  teams: number;
  setupMin: number;
  savesHours: number;
  rating: number;
  reviews: number;
  tags: readonly string[];
  isNew?: boolean;
  steps: readonly Step[];
};

const TEMPLATES: readonly Template[] = [
  {
    id: "fatura-yakala",
    title: "Faturayı Yakalayıp Muhasebeye İşle",
    description: "Gelen kutusundaki fatura PDF'lerini siparişle eşleştirir, faturayı kaydeder; emin olmadığını bir insana bırakır.",
    summary: "Gelen kutusundaki fatura PDF'lerini okur, siparişlerle eşleştirir ve faturayı kaydeder. Emin olmadığı her şey için insan kontrolü ister.",
    category: "Finans",
    apps: ["posta", "muhasebe"],
    requires: ["posta", "muhasebe", "sohbet"],
    teams: 2431,
    setupMin: 6,
    savesHours: 11,
    rating: 4.8,
    reviews: 312,
    tags: ["Finans", "Yapay Zeka", "İnsan Kontrolü"],
    steps: [
      { kind: "trigger", title: "PDF Ekli E-posta Gelir", detail: "Tetik · fatura@ornek.example · yalnız ekli iletiler" },
      { kind: "ai", title: "Fatura Alanlarını Çıkar", detail: "Yapay zeka · firma, tutar, sipariş no, vade, kalemler" },
      { kind: "logic", title: "Güven ≥ %92 ve Sipariş Bulundu mu?", detail: "Mantık · iki dal" },
      { kind: "action", title: "Siparişi Eşle ve Faturayı Kaydet", detail: "Eylem · üçlü eşleme, onay bekleyen olarak kaydeder" },
      { kind: "human", title: "İstisnaları İnceleme Sırasına Gönder", detail: "İnsan · 8 saat süre, sorumlu = ön muhasebe" },
      { kind: "action", title: "Günlük Özeti Paylaş", detail: "Eylem · #finans-ops, 17:00" },
    ],
  },
  {
    id: "sozlesme-yenileme",
    title: "Sözleşme Yenileme Hatırlatıcıları",
    description: "Sahiplere yenilemeden 60/30/7 gün önce hazır bir e-posta taslağıyla hatırlatır.",
    summary: "Yenileme tarihi yaklaşan sözleşmelerin sahibine taslak e-postayla birlikte hatırlatma gönderir.",
    category: "Satış",
    apps: ["tablo", "posta"],
    requires: ["tablo", "posta"],
    teams: 870,
    setupMin: 2,
    savesHours: 3,
    rating: 4.6,
    reviews: 140,
    tags: ["Satış", "Zamanlanmış"],
    steps: [
      { kind: "trigger", title: "Her Sabah 08:00", detail: "Tetik · zamanlanmış" },
      { kind: "logic", title: "Yenilemeye 60, 30 ya da 7 Gün mü Var?", detail: "Mantık · üç dal" },
      { kind: "ai", title: "Hatırlatma Taslağını Yaz", detail: "Yapay zeka · sözleşme özetinden" },
      { kind: "action", title: "Sahibe Taslağı Gönder", detail: "Eylem · e-posta" },
    ],
  },
  {
    id: "destek-yonlendir",
    title: "Destek Talebini Etiketle ve Yönlendir",
    description: "Talepleri öncelik ve konuya göre etiketler; acil olanlar nöbetçiye ses getirir.",
    summary: "Gelen destek taleplerini konu ve aciliyete göre etiketler, acil olanları nöbetçi kanalına yazar.",
    category: "Destek",
    apps: ["sohbet", "tablo"],
    requires: ["sohbet", "tablo"],
    teams: 2200,
    setupMin: 9,
    savesHours: 8,
    rating: 4.7,
    reviews: 260,
    tags: ["Destek", "Yapay Zeka"],
    steps: [
      { kind: "trigger", title: "Yeni Talep Açılır", detail: "Tetik · destek kuyruğu" },
      { kind: "ai", title: "Konu ve Aciliyeti Belirle", detail: "Yapay zeka · etiket önerisi" },
      { kind: "logic", title: "Acil mi?", detail: "Mantık · iki dal" },
      { kind: "action", title: "Nöbetçiye Yaz", detail: "Eylem · sohbet kanalı" },
    ],
  },
  {
    id: "maas-banka",
    title: "Bordro Çıktısını Banka Kaydıyla Karşılaştır",
    description: "Bordro dosyasını banka hareketleriyle karşılaştırır ve uyuşmayanları işaretler.",
    summary: "Her bordro çalışmasını banka hareketleriyle kıyaslar, farkları listeler.",
    category: "Finans",
    apps: ["tablo", "rapor"],
    requires: ["tablo", "rapor"],
    teams: 410,
    setupMin: 5,
    savesHours: 5,
    rating: 4.5,
    reviews: 62,
    tags: ["Finans"],
    steps: [
      { kind: "trigger", title: "Bordro Dosyası Yüklenir", detail: "Tetik · tablo" },
      { kind: "action", title: "Banka Hareketlerini Çek", detail: "Eylem · son 3 gün" },
      { kind: "logic", title: "Tutarlar Eşleşiyor mu?", detail: "Mantık · iki dal" },
      { kind: "human", title: "Farkları Ön Muhasebeye Gönder", detail: "İnsan · gün sonu" },
    ],
  },
  {
    id: "iade-bildirim",
    title: "İadeyi Yansıt ve Büyükleri Haber Ver",
    description: "Mağaza iadelerini ödeme kaydına işler; büyük tutarlarda finansa haber verir.",
    summary: "İade olunca ödeme kaydını günceller ve belirlenen tutarın üstündekileri finans kanalına yazar.",
    category: "Operasyon",
    apps: ["site", "odeme"],
    requires: ["site", "odeme", "sohbet"],
    teams: 730,
    setupMin: 7,
    savesHours: 3,
    rating: 4.4,
    reviews: 88,
    tags: ["Operasyon"],
    steps: [
      { kind: "trigger", title: "İade Oluşturulur", detail: "Tetik · site" },
      { kind: "action", title: "Ödeme Kaydını Güncelle", detail: "Eylem · ödeme" },
      { kind: "logic", title: "Tutar Eşiği Aştı mı?", detail: "Mantık · iki dal" },
      { kind: "action", title: "Finans Kanalına Yaz", detail: "Eylem · sohbet" },
    ],
  },
  {
    id: "hata-bildirim",
    title: "Destekten Gelen Hatayı İş Kaydına Çevir",
    description: "Büyüyen talepleri günlük ve müşteri etkisiyle birlikte hata kaydına dönüştürür.",
    summary: "Üst seviyeye çıkan talepleri günlük ve müşteri etkisini ekleyerek hata kaydına çevirir.",
    category: "BT",
    apps: ["notlar", "sohbet"],
    requires: ["notlar", "sohbet"],
    teams: 980,
    setupMin: 4,
    savesHours: 4,
    rating: 4.6,
    reviews: 101,
    tags: ["BT", "Yapay Zeka"],
    isNew: true,
    steps: [
      { kind: "trigger", title: "Talep Üst Seviyeye Çıkar", detail: "Tetik · destek" },
      { kind: "ai", title: "Günlükten Özet Çıkar", detail: "Yapay zeka · hata özeti" },
      { kind: "action", title: "Hata Kaydı Aç", detail: "Eylem · notlar" },
    ],
  },
  {
    id: "satis-skor",
    title: "Yeni Kişiyi Puanla ve Doğru Satışçıya Yönlendir",
    description: "Yeni kayıtları uygunluk ve niyete göre puanlar; sıcak olanı doğru temsilciye atar.",
    summary: "Yeni kişileri uygunluk ve niyete göre puanlar, sıcak olanları doğru temsilciye yönlendirir.",
    category: "Satış",
    apps: ["tablo", "analiz"],
    requires: ["tablo", "analiz", "posta"],
    teams: 760,
    setupMin: 8,
    savesHours: 9,
    rating: 4.7,
    reviews: 119,
    tags: ["Satış", "Yapay Zeka"],
    steps: [
      { kind: "trigger", title: "Yeni Kişi Eklenir", detail: "Tetik · tablo" },
      { kind: "ai", title: "Uygunluk ve Niyeti Puanla", detail: "Yapay zeka · 0-100" },
      { kind: "logic", title: "Puan ≥ 70 mi?", detail: "Mantık · iki dal" },
      { kind: "action", title: "Temsilciye Ata ve Haber Ver", detail: "Eylem · e-posta" },
    ],
  },
  {
    id: "toplanti-ozet",
    title: "Toplantı Notlarından Görev Çıkar",
    description: "Toplantı notlarını okur, karar ve görevleri ayıklayıp takvime ve notlara işler.",
    summary: "Toplantı notundaki karar ve görevleri ayıklar, sahiplerine yazar.",
    category: "Operasyon",
    apps: ["notlar", "takvim"],
    requires: ["notlar", "takvim"],
    teams: 1260,
    setupMin: 3,
    savesHours: 6,
    rating: 4.8,
    reviews: 205,
    tags: ["Operasyon", "Yapay Zeka"],
    steps: [
      { kind: "trigger", title: "Toplantı Biter", detail: "Tetik · takvim" },
      { kind: "ai", title: "Karar ve Görevleri Ayıkla", detail: "Yapay zeka · notlardan" },
      { kind: "action", title: "Görevleri Sahiplerine Yaz", detail: "Eylem · notlar" },
    ],
  },
  {
    id: "erisim-talep",
    title: "Erişim Talebini Onaya Götür",
    description: "Uygulama erişim taleplerini sorumluya onaya gönderir, kararı kayda geçirir.",
    summary: "Erişim taleplerini ilgili sorumluya onaya götürür ve sonucu denetim kaydına yazar.",
    category: "BT",
    apps: ["sohbet", "tablo"],
    requires: ["sohbet", "tablo"],
    teams: 640,
    setupMin: 5,
    savesHours: 2,
    rating: 4.5,
    reviews: 77,
    tags: ["BT", "İnsan Kontrolü"],
    steps: [
      { kind: "trigger", title: "Talep Formu Gönderilir", detail: "Tetik · tablo" },
      { kind: "human", title: "Sorumlu Onaylar", detail: "İnsan · 24 saat süre" },
      { kind: "action", title: "Kararı Kayda Yaz", detail: "Eylem · tablo" },
    ],
  },
];

const CATEGORIES = ["Hepsi", "Finans", "Destek", "Satış", "Operasyon", "BT"] as const;

const SORTS = [
  { value: "used", label: "En Çok Kullanılan" },
  { value: "fast", label: "En Hızlı Kurulum" },
  { value: "rating", label: "En Yüksek Puan" },
] as const;

const NAV: readonly ShellNavGroup[] = [
  {
    label: "Çalışma Alanı",
    items: [
      { href: "/genel", label: "Genel Bakış", icon: <LayoutDashboard /> },
      { href: "/akislar", label: "Akışlar", icon: <Workflow /> },
      { href: "/sablonlar", label: "Şablonlar", icon: <LayoutTemplate />, badge: TEMPLATES.length },
      { href: "/olusturucu", label: "Akış Oluşturucu", icon: <GitFork /> },
      { href: "/yapay-zeka", label: "Yapay Zeka Ayarı", icon: <Bot /> },
      { href: "/test", label: "Deneme Çalıştırması", icon: <FlaskConical /> },
      { href: "/inceleme", label: "İnceleme Sırası", icon: <ListChecks /> },
    ],
  },
  {
    label: "Yönetim",
    items: [
      { href: "/ekip", label: "Ekip", icon: <Users /> },
      { href: "/bildirimler", label: "Bildirimler", icon: <Bell />, badge: 78 },
      { href: "/kayit", label: "Denetim Kaydı", icon: <ScrollText /> },
      { href: "/ayarlar", label: "Ayarlar", icon: <Settings /> },
    ],
  },
];

const nf = new Intl.NumberFormat("tr-TR");

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 text-base">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-strong tabular-nums">{value}</dd>
    </div>
  );
}

/** The flow's nodes: the two apps it connects stand at both ends, the steps in between. */
function flowNodes(t: Template): FlowNode[] {
  return t.steps.map((step, i) => {
    const app = i === 0 ? t.apps[0] : i === t.steps.length - 1 ? t.apps[1] : null;
    return {
      icon: app ? APPS[app].icon : KIND[step.kind].icon,
      label: app ? APPS[app].name : KIND[step.kind].label,
      tile: KIND[step.kind].tile,
      shape: i === 0 ? "start" : step.kind === "logic" && !app ? "branch" : step.kind === "human" ? "person" : "step",
    };
  });
}

function Meta({ t }: { t: Template }) {
  return (
    <span className="flex items-center gap-3 text-small text-muted tabular-nums">
      <span className="flex items-center gap-1">
        <Users aria-hidden className="size-3.5" />
        <span className="sr-only">Kullanan ekip: </span>
        {nf.format(t.teams)}
      </span>
      <span className="flex items-center gap-1">
        <Clock aria-hidden className="size-3.5" />
        <span className="sr-only">Kurulum süresi: </span>
        {t.setupMin} dk
      </span>
    </span>
  );
}

/** Öne çıkan kart: kendi akış diyagramını oynatır. The week's pick is large (`lead`); the others are rows beside it. */
function FeaturedCard({ t, lead, missing, onOpen }: { t: Template; lead?: boolean; missing: number; onOpen: () => void }) {
  const { run, play, card } = useFlowRun();
  const titleId = `featured-${t.id}`;
  return (
    <article {...card} className={cn("relative flex min-w-0 overflow-hidden rounded-xl border border-line bg-overlay shadow-raised transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-line-focus focus-within:outline-solid hover:bg-surface", lead ? "flex-col @4xl:row-span-2" : "flex-col")}>
      <div className={cn("order-2 flex min-w-0 flex-col gap-2 p-4", lead ? "@4xl:p-5" : "flex-1")}>
        <h3 id={titleId} className={cn("flex items-center gap-2 font-semibold text-strong", lead ? "text-title" : "text-read")}>
          <button type="button" onClick={onOpen} className="text-left outline-none after:absolute after:inset-0">
            {t.title}
          </button>
          {t.tags.includes("Yapay Zeka") ? (
            <Badge tone="primary" className="shrink-0">
              Yapay Zeka
            </Badge>
          ) : null}
        </h3>
        <p className="line-clamp-2 text-small leading-relaxed text-muted">{t.description}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-2">
          <Meta t={t} />
          {/* Says what a press on the card does; using it happens in the detail. */}
          <span className="ml-auto flex shrink-0 items-center gap-2.5 text-small">
            {missing > 0 ? <span className="text-muted">{missing} Bağlantı Eksik</span> : null}
            <span className="flex items-center gap-1 font-semibold text-primary-ink">
              İncele <ArrowRight aria-hidden className="size-3.5" />
            </span>
          </span>
        </div>
      </div>
      <div className={cn("order-1 flex items-center gap-3 bg-primary-wash", lead ? "min-h-40 px-6 pt-6 pb-10 @4xl:flex-1" : "h-20 px-4")}>
        <FlowDiagram nodes={flowNodes(t)} run={run} size={lead ? "lg" : "sm"} className="min-w-0 flex-1" />
        <PlayFlow onPlay={play} describedBy={titleId} className={lead ? "absolute top-3 right-3" : ""} />
      </div>
    </article>
  );
}

function GridCard({ t, onOpen }: { t: Template; onOpen: () => void }) {
  const { run, play, card } = useFlowRun();
  const titleId = `template-${t.id}`;
  return (
    <article {...card} className="relative flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-overlay p-4 shadow-raised transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-line-focus focus-within:outline-solid hover:bg-surface">
      <div className="order-2 min-w-0">
        <h3 id={titleId} className="flex items-start gap-2 text-read font-semibold text-strong">
          <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left outline-none after:absolute after:inset-0">
            {t.title}
          </button>
        </h3>
        <p className="mt-1 line-clamp-2 text-small leading-relaxed text-muted">{t.description}</p>
      </div>
      <div className="order-1 flex items-center gap-3 rounded-lg bg-surface p-3">
        <FlowDiagram nodes={flowNodes(t)} run={run} size="md" className="min-w-0 flex-1" />
        <PlayFlow onPlay={play} describedBy={titleId} />
      </div>
      <div className="order-3 mt-auto flex items-center justify-between gap-3 pt-1">
        <span className="flex flex-wrap gap-1.5">
          <Badge tone="neutral">{t.category}</Badge>
          {t.isNew ? <Badge tone="success">Yeni</Badge> : null}
        </span>
        <Meta t={t} />
      </div>
    </article>
  );
}

/** Adım listesi: numara + tür karosu + dikey çizgi. `<ol>`, tür ve numara metinle de yazılı. */
function StepList({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="relative">
      {steps.map((step, i) => {
        const kind = KIND[step.kind];
        const Icon = kind.icon;
        const last = i === steps.length - 1;
        return (
          <li key={i} className={cn("relative flex gap-3", last ? "" : "pb-4")}>
            {last ? null : <span aria-hidden className="absolute top-9 bottom-0 left-4 w-px -translate-x-1/2 bg-line" />}
            <span aria-hidden className={cn("relative grid size-8 shrink-0 place-items-center rounded-md [&_svg]:size-4", kind.tile)}>
              <Icon />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-base font-semibold text-strong">
                <span className="mr-1.5 font-mono text-small font-normal text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {step.title}
              </p>
              <p className="mt-0.5 text-small text-muted">
                <span className="sr-only">{kind.label}: </span>
                {step.detail}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function TemplateDialog({
  t,
  connected,
  onConnect,
  onUse,
  onClose,
}: {
  t: Template | null;
  connected: ReadonlySet<AppId>;
  onConnect: (id: AppId) => void;
  onUse: (t: Template) => void;
  onClose: () => void;
}) {
  const items: Requirement[] = (t?.requires ?? []).map((id) => ({
    id,
    name: APPS[id].name,
    icon: <AppGlyph id={id} />,
    status: connected.has(id) ? "connected" : "missing",
  }));
  const next = items.find((i) => i.status === "missing");
  const missing = items.filter((i) => i.status === "missing").length;
  return (
    <Dialog
      open={t !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      size="lg"
      title={t?.title ?? ""}
      description={t?.summary}
      footer={
        <>
          {/* İlk odak footer'daki Kapat'a: tarayıcı varsayılanı gövdedeki ilk butona (Gerekenler → Bağla) gidip telefonda gövdeyi aşağı kaydırıyordu. */}
          <Button variant="secondary" onClick={onClose} data-autofocus>
            Kapat
          </Button>
          {/* While something is missing, the main action is the way to fix it, not a dead button. */}
          {next ? (
            <Button variant="brand" aria-describedby="sablon-eksik" onClick={() => onConnect(next.id as AppId)}>
              <Plug aria-hidden />
              {next.name} Bağlantısını Kur
            </Button>
          ) : (
            <Button variant="brand" aria-describedby="sablon-eksik" onClick={() => t && onUse(t)}>
              <ArrowRight aria-hidden />
              Şablonu Kullan
            </Button>
          )}
        </>
      }
    >
      {t ? (
        <div className="grid gap-6 md:grid-cols-[1.35fr_1fr]">
          <section aria-labelledby="sablon-adimlar">
            <h3 id="sablon-adimlar" className="mb-3 text-small font-medium text-muted">
              Adımlar
            </h3>
            <StepList steps={t.steps} />
          </section>
          <div className="min-w-0 md:border-l md:border-line-soft md:pl-6">
            <RequirementList items={items} onConnect={(id) => onConnect(id as AppId)} title="Gerekenler" />
            <p id="sablon-eksik" className="mt-2 text-small text-muted">
              {missing > 0 ? `${missing} bağlantı eksik: hepsi bağlanınca şablon kullanılabilir.` : "Bütün bağlantılar hazır."}
            </p>
            <section aria-labelledby="sablon-etki" className="mt-5">
              <h3 id="sablon-etki" className="text-small font-medium text-muted">
                Etki
              </h3>
              <dl className="mt-1 divide-y divide-line-soft">
                <Stat label="Kullanan Ekip" value={nf.format(t.teams)} />
                <Stat label="Ort. Kurulum" value={`${t.setupMin} dk`} />
                <Stat label="Haftalık Kazanç" value={`~${t.savesHours} sa`} />
                <Stat
                  label="Puan"
                  value={
                    <span className="inline-flex items-center gap-1">
                      <Star aria-hidden className="size-3.5 fill-current" />
                      {t.rating.toLocaleString("tr-TR", { minimumFractionDigits: 1 })} ({nf.format(t.reviews)})
                    </span>
                  }
                />
              </dl>
            </section>
            <ul aria-label="Etiketler" className="mt-4 flex flex-wrap gap-1.5">
              {t.tags.map((tag) => (
                <li key={tag}>
                  <Badge tone={tag === "Yapay Zeka" ? "primary" : tag === "İnsan Kontrolü" ? "warning" : "neutral"}>{tag}</Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

type Creating = "submit" | "flow";

const CREATE_COPY: Record<Creating, { title: string; description: string; submit: string }> = {
  submit: { title: "Şablon Gönder", description: "Ekip inceler; onaylanınca galeriye eklenir.", submit: "İncelemeye Gönder" },
  flow: { title: "Akış Oluştur", description: "Boş bir akış taslak olarak açılır.", submit: "Akışı Oluştur" },
};

function CreateDialog({ kind, onClose, onDone }: { kind: Creating | null; onClose: () => void; onDone: (kind: Creating, name: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const close = () => {
    clearTimeout(timer.current);
    setBusy(false);
    setError("");
    onClose();
  };
  const copy = CREATE_COPY[kind ?? "flow"];
  return (
    <Dialog
      open={!!kind}
      onOpenChange={(open) => !open && close()}
      size="sm"
      title={copy.title}
      description={copy.description}
      footer={
        <Button type="submit" form="template-create" variant="brand" aria-disabled={busy}>
          {busy ? <Loader2 aria-hidden className="animate-spin motion-reduce:hidden" /> : null}
          {busy ? "Kaydediliyor" : copy.submit}
        </Button>
      }
    >
      <form
        id="template-create"
        key={kind}
        noValidate
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (busy || !kind) return;
          const name = String(new FormData(event.currentTarget).get("name") ?? "").trim();
          if (!name) return setError("Bir ad yaz.");
          setError("");
          setBusy(true);
          timer.current = setTimeout(() => {
            close();
            onDone(kind, name);
          }, 900);
        }}
      >
        <Input label={kind === "submit" ? "Şablon Adı" : "Akış Adı"} name="name" error={error || undefined} />
        {kind === "submit" ? <Textarea label="Adımlar" name="steps" hint="Her satıra bir adım yaz." /> : null}
      </form>
    </Dialog>
  );
}

export function SablonGalerisiPage({ initialOpen }: { initialOpen?: string }) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Hepsi");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<(typeof SORTS)[number]["value"]>("used");
  const [openId, setOpenId] = useState<string | null>(initialOpen ?? null);
  const [connected, setConnected] = useState<ReadonlySet<AppId>>(new Set<AppId>(["posta", "muhasebe", "tablo", "takvim"]));

  const [creating, setCreating] = useState<Creating | null>(null);
  const [flows, setFlows] = useState<readonly { id: string; name: string }[]>([]);
  const [submitted, setSubmitted] = useState<readonly { id: string; name: string }[]>([]);
  const addFlow = (name: string) => {
    setFlows((list) => [{ id: `f${list.length + 4}`, name }, ...list]);
    toast.success("Akış Oluşturuldu", { description: `${name} · Akışlar listesinde.` });
  };
  const views: Record<string, SideView> = {
    ...FLOW_PLACES,
    "/akislar": {
      title: "Akışlar",
      note: "Çalışma alanındaki akışlar.",
      rows: [
        ...flows.map((f) => ({ id: f.id, title: f.name, detail: "Az önce oluşturuldu", status: "Taslak", tone: "neutral" as const, facts: [["Adım", "Henüz yok"]] as const })),
        { id: "f1", title: "Fatura Yakalama", detail: "Muhasebe ve Tablo", value: "412 çalıştırma", status: "Yayında", tone: "success", facts: [["Son hata", "09:02"]] },
        { id: "f2", title: "İade Onayı", detail: "Ödeme ve Sohbet", value: "96 çalıştırma", status: "Yayında", tone: "success", facts: [["Onaycı", "Kerem Yalçın"]] },
        { id: "f3", title: "İşe Alım Karşılama", detail: "Posta ve Takvim", value: "Durduruldu", status: "Durduruldu", tone: "warning", facts: [["Durduran", "Selin Ortaç"]] },
      ],
    },
    "/inceleme": {
      ...(FLOW_PLACES["/inceleme"] as Extract<SideView, { rows: unknown }>),
      rows: [
        ...submitted.map((t) => ({ id: t.id, title: t.name, detail: "Şablon başvurusu · az önce", status: "Bekliyor", tone: "warning" as const, open: true })),
        ...(FLOW_PLACES["/inceleme"] as Extract<SideView, { rows: unknown }>).rows,
      ],
    },
  };

  const counts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c, c === "Hepsi" ? TEMPLATES.length : TEMPLATES.filter((t) => t.category === c).length])),
    [],
  );

  const list = useMemo(() => {
    const filtered = TEMPLATES.filter(
      (t) => (category === "Hepsi" || t.category === category) && (query.trim() === "" || matchesTr(`${t.title} ${t.description}`, query, { fold: true })),
    );
    return [...filtered].sort((a, b) =>
      sort === "fast" ? a.setupMin - b.setupMin : sort === "rating" ? b.rating - a.rating : b.teams - a.teams,
    );
  }, [category, query, sort]);

  const featured = TEMPLATES.slice(0, 3);
  const open = TEMPLATES.find((t) => t.id === openId) ?? null;

  return (
    <SampleShell
      brand="Akışhane"
      logo={<Workflow />}
      nav={NAV}
      current="/sablonlar"
      user={{ name: "Ayşe Demir", detail: "Operasyon" }}
      crumbs={["Çalışma Alanı", "Şablonlar"]}
      views={views}
      commands={[
        { id: "new-flow", group: "İşlemler", label: "Akış Oluştur", onSelect: () => setCreating("flow") },
        { id: "submit-template", group: "İşlemler", label: "Şablon Gönder", onSelect: () => setCreating("submit") },
        ...TEMPLATES.map((t) => ({ id: t.id, group: "Şablonlar", label: t.title, onSelect: () => setOpenId(t.id) })),
      ]}
    >
      <PageHead
        title="Şablonlar"
        subtitle={`${TEMPLATES.length} sınanmış şablon, kategoriye ve uygulamaya göre`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setCreating("submit")}>
              <Upload aria-hidden />
              Şablon Gönder
            </Button>
            <Button variant="brand" onClick={() => setCreating("flow")}>
              <Plus aria-hidden />
              Akış Oluştur
            </Button>
          </>
        }
      />

      <section aria-labelledby="sablon-one" className="mt-8">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="sablon-one" className="text-read font-semibold text-strong">
            Bu Hafta Öne Çıkanlar
          </h2>
          <a href="#sablon-tum" className="text-small font-medium text-primary-ink underline-offset-4 hover:underline">
            Hepsini Gör ({TEMPLATES.length})
          </a>
        </div>
        <div className="@container mt-3">
          <div className="grid gap-3 @4xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
            {featured.map((t, i) => (
              <FeaturedCard key={t.id} t={t} lead={i === 0} missing={t.requires.filter((id) => !connected.has(id)).length} onOpen={() => setOpenId(t.id)} />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="sablon-tum" className="mt-8">
        <h2 id="sablon-tum" className="sr-only">
          Bütün Şablonlar
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Kategori" className="flex min-w-0 flex-wrap gap-1.5">
            {CATEGORIES.map((c) => (
              <FilterChip key={c} selected={category === c} count={counts[c]} onClick={() => setCategory(c)}>
                {c}
              </FilterChip>
            ))}
          </div>
          <div className="ml-auto flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <SearchField
              label="Şablon Ara"
              placeholder="Şablon Ara"
              value={query}
              onValueChange={setQuery}
              resultCount={list.length}
              className="w-full sm:w-64"
            />
            <Select
              label="Sırala"
              hideLabel
              items={SORTS}
              value={sort}
              onValueChange={(v) => setSort((v ?? "used") as typeof sort)}
              className="w-full sm:w-48"
            />
          </div>
        </div>

        {list.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((t) => (
              <GridCard key={t.id} t={t} onOpen={() => setOpenId(t.id)} />
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-xl bg-surface p-6 text-center text-base text-muted">Eşleşen şablon yok. Aramayı ya da kategoriyi değiştir.</p>
        )}
      </section>

      <SampleNote className="mt-8" />

      <TemplateDialog
        t={open}
        connected={connected}
        onConnect={(id) => setConnected((prev) => new Set(prev).add(id))}
        onUse={(t) => {
          setOpenId(null);
          addFlow(t.title);
        }}
        onClose={() => setOpenId(null)}
      />
      <CreateDialog
        kind={creating}
        onClose={() => setCreating(null)}
        onDone={(kind, name) => {
          if (kind === "flow") return addFlow(name);
          setSubmitted((list) => [{ id: `p${list.length + 1}`, name }, ...list]);
          toast.success("Şablon Gönderildi", { description: `${name} inceleme sırasında.` });
        }}
      />
      <Toaster />
    </SampleShell>
  );
}

