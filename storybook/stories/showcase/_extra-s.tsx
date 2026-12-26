"use client";

import { BookOpen, CalendarDays, Inbox, ListChecks, Mail, MessageCircle, PackageX, Repeat, ShoppingBag, Truck, UserPlus } from "lucide-react";
import { useState } from "react";
import { ArcCarousel } from "@/components/ui/arc-carousel";
import { CardFan } from "@/components/ui/card-fan";
import { DocExtract } from "@/components/ui/doc-extract";
import { EclipseHorizon } from "@/components/ui/eclipse-horizon";
import { EdgeBlur } from "@/components/ui/edge-blur";
import { FolderCard } from "@/components/ui/folder-card";
import { OfferCard } from "@/components/ui/offer-card";
import { PromptBar } from "@/components/ui/prompt-bar";
import { QueryDemo } from "@/components/ui/query-demo";
import { Tabs } from "@/components/ui/tabs";
import { Wallpaper } from "@/components/ui/wallpaper";
import { WorkflowTrace } from "@/components/ui/workflow-trace";
import { CUSTOMERS, EVENTS, OPEN_TICKETS, PRODUCT, customer, member } from "./_data";
import { H2, SECTION } from "./_landing-extra";

/**
 * Tanıtım sayfasının otomasyon yarısı (22 Aralık 2026'da toplandı):
 *   1. "Sen Uyurken Akış Yürür": gece ufkunun önünde iş akışı izi, belge
 *      çıkarma ve iş klasörleri. Sayfadaki tek koyu bant.
 *   2. "Hazır Akışlar": şablon kartları, ekibe göre akışlar, anlatarak
 *      kurma ve API; dördü aynı soruyu ("akışı nasıl kurarım?") yanıtladığı
 *      için sekmelerde.
 * Kart görsellerinin üstünde `bg-scrim` perdesi: ad açık sahnede de okunur.
 * Adlar Pusula verisinden (ÖRNEK).
 */

/** Sekmelerdeki iki form da sayfanın eylem rengini taşır: bir yerde siyah, bir yerde mavi buton olmaz. */
const ACCENT_SUBMIT = "[&_button[type=submit]]:bg-primary [&_button[type=submit]]:text-on-primary";

const TEMPLATES = [
  { title: "İade Akışı", tag: "Destek", meta: "12 Adım", price: "5 dk", scene: "lagoon" },
  { title: "Fatura Onayı", tag: "Muhasebe", meta: "8 Adım", price: "3 dk", scene: "dunes" },
  { title: "Yeni Otel Müşterisi", tag: "Satış", meta: "10 Adım", price: "4 dk", scene: "valley" },
  { title: "Haftalık Özet", tag: "Yönetim", meta: "5 Adım", price: "2 dk", scene: "summit" },
] as const;

/** Kavisli galerideki akışlar; kapakları sade ikon karoları. */
const FLOWS = [
  { id: "destek", title: "Destek Kuyruğu", meta: "Öncelik · Süre · Devir", icon: Inbox },
  { id: "satis", title: "Satış Takibi", meta: "Teklif · Sipariş · Hatırlatma", icon: ShoppingBag },
  { id: "etkinlik", title: "Etkinlik Planı", meta: "Takvim · Kayıt · Görev", icon: CalendarDays },
  { id: "iade", title: "İade ve Değişim", meta: "Talep · Onay · Kargo", icon: Repeat },
  { id: "isealim", title: "İşe Alım", meta: "Başvuru · Görüşme · Teklif", icon: UserPlus },
  { id: "tedarik", title: "Tedarik", meta: "Sipariş · Teslim · Fatura", icon: Truck },
  { id: "icerik", title: "İçerik Takvimi", meta: "Taslak · Onay · Yayın", icon: BookOpen },
] as const;

export function NightSection() {
  const late = OPEN_TICKETS[0];
  const [first, second] = CUSTOMERS;
  return (
    <div className="pb-28">
      <EclipseHorizon rim="low" className="min-h-0" contentClassName="max-w-6xl px-4 pt-20 pb-10 sm:px-6 sm:pt-28 sm:pb-10">
        <h2 className="font-display text-display font-semibold tracking-[-0.035em] text-balance sm:text-hero">Sen Uyurken Akış Yürür</h2>
        <p className="mx-auto mt-4 max-w-lg text-lead text-pretty">Gecikmeyi görür, faturayı okur, taslağı hazırlar. Sabah yalnız onaylarsın.</p>
        <div className="mt-12 grid w-full gap-4 text-left text-strong lg:grid-cols-2">
          <WorkflowTrace
            title="Teslimat Gecikmesi Algılandı"
            subtitle={`${late.orderId ?? late.id} · ${customer(late.customerId).name}`}
            icon={<PackageX aria-hidden className="size-4" />}
            steps={[
              { title: "Sorun Algılandı", detail: "Kargo kaydı dört gündür değişmedi", time: "02.14", tone: "danger" },
              { title: "Asistan İnceledi", detail: "Sipariş, stok ve kargo okundu", time: "02.14", tone: "primary" },
              { title: "Taslak Yazıldı", detail: "Müşteriye özür ve yeni teslim günü", time: "02.15", tone: "primary" },
              { title: "Gün Önerildi", detail: "Yeni teslimat takvime taslak düştü", time: "02.15", tone: "success" },
            ]}
            result={{ title: "Onayını Bekliyor", detail: "Sabah ilk sırada görünür", time: "1 dk" }}
            animate
            className="h-full"
          />
          <div className="grid content-between gap-6 rounded-xl bg-overlay p-4 ring-1 ring-line-soft sm:p-5">
            <DocExtract
              title="Tedarikçi Faturası"
              fields={[
                { label: "Tedarikçi", value: "Buldan Dokuma" },
                { label: "Fatura No", value: "BD-2026-0388" },
                { label: "Tutar", value: "₺64.250" },
              ]}
              animate
            />
            <div className="grid grid-cols-2 gap-4 border-t border-line-soft pt-6 sm:px-6">
              <FolderCard title={first.name} subtitle={member("mert").name.split(" ")[0]} status="Teklif" tone="chart-1" papers={3} decorative className="w-full max-w-44 justify-self-center" />
              <FolderCard title={second.name} subtitle={member("burak").name.split(" ")[0]} status="Fatura" tone="chart-5" papers={2} decorative className="w-full max-w-44 justify-self-center" />
            </div>
          </div>
        </div>
      </EclipseHorizon>
    </div>
  );
}

function TemplatesPanel() {
  return (
    <EdgeBlur scrollable label="Hazır Akış Şablonları" listClassName="gap-4 pb-1 lg:w-full" itemClassName="w-64 shrink-0 lg:w-auto lg:min-w-0 lg:flex-1">
      {TEMPLATES.map((t) => (
        <OfferCard
          key={t.title}
          title={t.title}
          tag={t.tag}
          headingLevel={3}
          media={
            <div className="relative">
              <Wallpaper scene={t.scene} className="absolute inset-0 size-full" />
              <div className="absolute inset-0 bg-scrim" />
            </div>
          }
          meta={[t.meta]}
          price={t.price}
          priceUnit="kurulum"
        />
      ))}
    </EdgeBlur>
  );
}

function TeamsPanel() {
  return (
    <ArcCarousel
      label="Ekibine Göre Akışlar"
      visible={2}
      items={FLOWS.map((flow) => {
        const Icon = flow.icon;
        return {
          id: flow.id,
          title: flow.title,
          meta: flow.meta,
          media: (
            <span className="flex size-full flex-col justify-between bg-overlay p-3 text-start ring-1 ring-line ring-inset md:p-4">
              <span className="grid size-10 place-items-center rounded-xl bg-primary-wash text-primary-ink md:size-12">
                <Icon aria-hidden className="size-5 md:size-6" strokeWidth={1.75} />
              </span>
              <span aria-hidden className="text-base leading-tight font-medium text-strong md:text-read">
                {flow.title}
              </span>
            </span>
          ),
        };
      })}
    />
  );
}

function DescribePanel() {
  const [asked, setAsked] = useState("");
  return (
    <div className="grid grid-cols-1 gap-8 rounded-[1.75rem] bg-surface p-5 ring-1 ring-line-soft md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:p-10">
      <div className="min-w-0">
        <h3 className="text-title font-medium text-strong">Sen Anlat Akış Kurulsun</h3>
        <p className="mt-2 max-w-lg text-read text-body">Ne olmasını istediğini yaz; {PRODUCT.name} adımları kurar, sen yalnız onaylarsın.</p>
        <PromptBar
          className={`mt-6 w-full max-w-xl items-start ${ACCENT_SUBMIT}`}
          placeholder="Ör. iadeleri yönlendir"
          submitLabel="Akışı Kur"
          scopes={[
            { value: "e-posta", label: "E-posta", icon: <Mail aria-hidden /> },
            { value: "form", label: "Form", icon: <ListChecks aria-hidden /> },
            { value: "sohbet", label: "Sohbet", icon: <MessageCircle aria-hidden /> },
          ]}
          defaultScopes={["e-posta"]}
          onSubmit={({ text }) => setAsked(text)}
        />
        <p role="status" className="mt-4 min-h-6 text-base text-body">
          {asked ? `"${asked}" için üç adım hazır: yakala, yönlendir, haber ver.` : ""}
        </p>
      </div>
      <CardFan
        // Kartlar açık durur: örtülen kartın adı ve künyesi kesilmesin.
        className="max-lg:hidden [--open-r:10]! [--open-x:0.62]! [--rest-r:7]! [--rest-x:0.62]!"
        label="Üç Alan: Talepler, Takvim, Raporlar"
        cards={[
          { title: "Talepler", meta: `${OPEN_TICKETS.length} Açık`, tone: "chart-1" },
          { title: "Takvim", meta: `${EVENTS.length} Kayıt`, tone: "chart-5" },
          { title: "Raporlar", meta: "Haftalık", tone: "chart-6" },
        ]}
      />
    </div>
  );
}

function ApiPanel() {
  const status = ["Gecikme bildirildi", "Fatura düzeltiliyor", "Teklif bekliyor"];
  return (
    <div className="grid justify-items-center gap-6 rounded-[1.75rem] bg-surface p-5 ring-1 ring-line-soft md:p-10">
      <div className="text-center">
        <h3 className="text-title font-medium text-strong">Kendi Sisteminden Sor</h3>
        <p className="mt-2 max-w-xl text-read text-body">Bir ekip ve bir soru seç; isteğin nasıl gittiğini ve ne döndüğünü gör.</p>
      </div>
      <QueryDemo
        className={`w-full max-w-4xl min-w-0 text-left ${ACCENT_SUBMIT}`}
        fields={{ label: "Ekip", placeholder: "Ör. Destek", defaultValue: "Destek" }}
        presetsLabel="Hazır Bir Soru"
        presets={[
          { value: "acik talep", label: "Açık Talep" },
          { value: "bekleyen teklif", label: "Bekleyen Teklif" },
          { value: "geciken kargo", label: "Geciken Kargo" },
        ]}
        request={{ method: "GET", path: "/api/v1/talepler", params: [{ key: "q", value: "{preset}" }, { key: "ekip", value: "{input}" }, { key: "adet", value: "3" }] }}
        results={OPEN_TICKETS.slice(0, 3).map((t, i) => ({ title: `${t.id} · ${customer(t.customerId).name}`, detail: status[i], value: ["%94 eşleşme", "%87 eşleşme", "%70 eşleşme"][i] }))}
      />
    </div>
  );
}

export function FlowsSection() {
  return (
    <section id="tanitim-akis" aria-labelledby="tanitim-akis-baslik" className={`${SECTION} scroll-mt-24`}>
      <h2 id="tanitim-akis-baslik" className={H2}>
        Ekibine Uyan Akışla Başla
      </h2>
      <p className="mt-3 max-w-lg text-read text-body">Her akış kendi etiketleri, kuralları ve panosuyla gelir; ilk gün değiştirebilirsin.</p>
      <Tabs
        aria-label="Akış Kurma Yolları"
        className="mt-8"
        items={[
          { value: "sablon", label: "Şablonlar", panel: <TemplatesPanel /> },
          { value: "ekip", label: "Ekibine Göre", panel: <TeamsPanel /> },
          { value: "anlat", label: "Anlat", panel: <DescribePanel /> },
          { value: "api", label: "API", panel: <ApiPanel /> },
        ]}
      />
    </section>
  );
}
