"use client";

import { Bell, CalendarDays, Inbox, Mail, MessageSquare, NotebookPen, Phone, ShieldCheck, Sparkles, Users, Zap } from "lucide-react";
import { DeviceFrame } from "@/components/ui/device-frame";
import { FlankCard, FlankShowcase } from "@/components/ui/flank-showcase";
import { FocusStack } from "@/components/ui/focus-stack";
import { FrameRails, RuledCell, RuledRow } from "@/components/ui/frame-rails";
import { IsoGrid } from "@/components/ui/iso-grid";
import { ScrollFocus } from "@/components/ui/scroll-focus";
import { ShotCard } from "@/components/ui/shot-card";
import { ShowcaseCard, ShowcasePanel, ShowcaseStrip } from "@/components/ui/showcase-strip";
import { Tabs } from "@/components/ui/tabs";
import { MetricsScene, RepliesScene, useNarrow } from "../_lib/scenes";
import { EVENTS, OPEN_TICKETS, PRODUCT, clock, customer, num, pct, periodStats, tl, DELAYED } from "./_data";
import { H2, SECTION } from "./_landing-extra";
import { PhoneAlerts } from "./_landing-stage";

/**
 * Tanıtım sayfası → "Pusula'nın İçinden": ürünün ekranları tek bölümde,
 * sekmelerde (22 Aralık 2026). Önce beş ayrı bölümdü (asistan ekranları, telefon,
 * bildirim panelleri, kanal ağı, odak yığını); aynı "ürünün içine bak"
 * sözünü beş kez söylüyordu. Sayılar ve adlar Pusula verisinden (ÖRNEK).
 */

function AssistantPanel() {
  // Sahne küçültülmez, kuyunun genişliğinde çizilir: metin telefonda da 12 px altına inmez.
  const width = useNarrow() ? 320 : 460;
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 [&>*]:h-full">
      <ScrollFocus>
        <ShotCard title="Yanıt Şablonları" description="Önce hazır seçenek, sonra doğal dil; gönderme kararı sende kalır." titleAs="h3" fit={width} tone="surface">
          <RepliesScene width={width} />
        </ShotCard>
      </ScrollFocus>
      <ScrollFocus>
        <ShotCard title="Ekibin Sayıları" description="Yanıt süresi ve memnuniyet ne durumda, tek bakışta gör." titleAs="h3" fit={width} tone="surface">
          <MetricsScene width={width} />
        </ShotCard>
      </ScrollFocus>
    </div>
  );
}

function PhonePanel() {
  return (
    <FlankShowcase
      glow
      label="Telefon uygulamasının özellikleri"
      media={
        <DeviceFrame size={240}>
          <PhoneAlerts />
        </DeviceFrame>
      }
      left={
        <>
          <FlankCard icon={<Bell />} title="Anında Bildirim">
            Sana atanan talep düştüğü an cebinde.
          </FlankCard>
          <FlankCard icon={<Zap />} title="Hazır Yanıt">
            Şablonlar ve asistan taslağı elinin altında.
          </FlankCard>
        </>
      }
      right={
        <>
          <FlankCard icon={<CalendarDays />} title="Vardiya Takvimi">
            Kim nöbette, kim izinde: ekibin haftası tek ekranda.
          </FlankCard>
          <FlankCard icon={<ShieldCheck />} title="Güvenli Oturum">
            Cihaz kaybolursa oturumu uzaktan kapat.
          </FlankCard>
        </>
      }
    />
  );
}

function ChannelsPanel() {
  return (
    <FrameRails top bottom marks width="max-w-none" className="px-0 sm:px-0">
      <IsoGrid
        className="py-8"
        label="E-posta, telefon, canlı sohbet ve web formu tek gelen kutusuna akar"
        columns={6}
        rows={5}
        flow
        hub={{ icon: <Inbox />, label: PRODUCT.name, x: 3, y: 2 }}
        tiles={[
          { id: "mail", icon: <Mail />, x: 0, y: 0, label: "E-Posta" },
          { id: "chat", icon: <MessageSquare />, x: 2, y: 0, label: "Canlı Sohbet", tone: "accent" },
          { id: "phone", icon: <Phone />, x: 5, y: 1, label: "Telefon" },
          { id: "form", icon: <NotebookPen />, x: 1, y: 4, label: "Web Formu" },
          { id: "team", icon: <Users />, x: 5, y: 4, label: "Ekip", tone: "accent" },
        ]}
        badges={[
          { label: "Atandı", x: 16, y: 20 },
          { label: "Yanıtlandı", x: 80, y: 90 },
        ]}
      />
      <RuledRow label="Bağlanan Kanallar" edges="top">
        <RuledCell icon={<Mail aria-hidden />}>E-Posta</RuledCell>
        <RuledCell icon={<Phone aria-hidden />}>Telefon</RuledCell>
        <RuledCell icon={<MessageSquare aria-hidden />}>Canlı Sohbet</RuledCell>
        <RuledCell icon={<NotebookPen aria-hidden />}>Web Formu</RuledCell>
      </RuledRow>
    </FrameRails>
  );
}

function AlertsPanel() {
  const ticket = OPEN_TICKETS[0];
  const late = DELAYED[0];
  const week = periodStats("hafta").quality;
  return (
    <ShowcaseStrip label={`${PRODUCT.name} bildirimleri`}>
      <ShowcasePanel background="bg-sheen-lagoon" caption="Yeni Talep">
        <ShowcaseCard>
          <p className="flex items-center gap-2 text-base font-medium text-strong">
            <Inbox aria-hidden className="size-4 text-primary-ink" /> Yeni Talep
          </p>
          <p className="mt-1 text-base text-body">
            {customer(ticket.customerId).name}: {ticket.subject}
          </p>
        </ShowcaseCard>
      </ShowcasePanel>
      <ShowcasePanel background="bg-sheen-ember" caption="Geciken Sipariş">
        <ShowcaseCard>
          <p className="text-small text-muted">Geciken Sipariş · {late.id}</p>
          <p className="mt-1 text-title font-semibold text-strong tabular-nums">{tl.format(late.total)}</p>
          <p className="mt-1 flex items-center gap-1.5 text-base text-body">
            <Sparkles aria-hidden className="size-4 shrink-0 text-primary-ink" /> Yanıt taslağı hazır
          </p>
        </ShowcaseCard>
      </ShowcasePanel>
      <ShowcasePanel background="bg-sheen-dawn" ink="dark" caption="Hatırlatma">
        <ShowcaseCard>
          <p className="flex items-center gap-2 text-base font-medium text-strong">
            <Bell aria-hidden className="size-4 text-primary-ink" /> Yarın {clock.format(EVENTS[2].date)}
          </p>
          <p className="mt-1 text-base text-body">{EVENTS[2].title}</p>
        </ShowcaseCard>
      </ShowcasePanel>
      <ShowcasePanel background="bg-sheen-mint" ink="dark" caption="Haftalık Özet">
        <ShowcaseCard>
          <p className="text-small text-muted">Son 7 Gün</p>
          <p className="mt-1 text-title font-semibold text-strong tabular-nums">{num.format(week.total)} Talep</p>
          <p className="text-base text-body">%{pct(week.answered, week.total, 0)}&apos;i yanıtlandı</p>
        </ShowcaseCard>
      </ShowcasePanel>
    </ShowcaseStrip>
  );
}

function QueuePanel() {
  const phone = useNarrow();
  const items = OPEN_TICKETS.slice(0, 7).map((t) => ({
    id: t.id,
    icon: phone ? undefined : <Inbox aria-hidden />,
    title: t.subject,
    subtitle: `${customer(t.customerId).name} · ${t.id}`,
  }));
  return (
    <div className="grid gap-8 rounded-[1.75rem] bg-surface p-5 ring-1 ring-line-soft md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:p-10">
      <div>
        <h3 className="text-title font-medium text-strong">Sıradaki Talep Hep Odakta</h3>
        <p className="mt-2 max-w-md text-read text-body">Açık talepler sırayla öne gelir. <span className="pointer-coarse:hidden">Üzerine gelince döngü durur; ok tuşlarıyla sen gezersin.</span></p>
      </div>
      <FocusStack label="Açık talepler" items={items} itemHeight={76} className="mx-auto w-full max-w-md" />
    </div>
  );
}

export function InsideSection() {
  return (
    <section id="tanitim-ekran" aria-labelledby="tanitim-ekran-baslik" className={`${SECTION} scroll-mt-24`}>
      <h2 id="tanitim-ekran-baslik" className={H2}>
        {PRODUCT.name}&apos;nın İçinden
      </h2>
      <p className="mt-3 max-w-lg text-read text-body">Masada, telefonda ve bildirimde aynı talep; hangisinden bakarsan bak iş yarım kalmaz.</p>
      <Tabs
        aria-label={`${PRODUCT.name} ekranları`}
        className="mt-8 max-sm:[&_[role=tab]]:px-2"
        items={[
          { value: "asistan", label: "Asistan", panel: <AssistantPanel /> },
          { value: "telefon", label: "Telefon", panel: <PhonePanel /> },
          { value: "kanallar", label: "Kanallar", panel: <ChannelsPanel /> },
          { value: "bildirimler", label: "Bildirim", panel: <AlertsPanel /> },
          { value: "sira", label: "Sıradaki", panel: <QueuePanel /> },
        ]}
      />
    </section>
  );
}
