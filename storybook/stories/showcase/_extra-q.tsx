"use client";

import { CalendarDays, Compass, Inbox, ListChecks, PackageCheck, Reply, Truck } from "lucide-react";
import { AppWindow } from "@/components/ui/app-window";
import { Badge } from "@/components/ui/badge";
import { FeatureList } from "@/components/ui/feature-list";
import { HeadMark } from "@/components/ui/head-mark";
import { Orb } from "@/components/ui/orb";
import { SectionHeading } from "@/components/ui/section-heading";
import { SignalHub } from "@/components/ui/signal-hub";
import { StepTabs, type StepTab } from "@/components/ui/step-tabs";
import type { ReactNode } from "react";
import { DELAYED, OPEN_TICKETS } from "./_data";

/**
 * Sergi turu (25 Kasım 2026) Pusula'da: Tanıtım sayfasında "nasıl çalışır"
 * (adım sekmeleri + özellik listesi; 27 Kasım 2026'dan beri Sakin Akış:
 * paspartu yerine sade gri kuyu, noktalı işaret; paspartu Kişiselleştir'de arka plan seçeneği), Asistan'ın boş ekranında
 * arka planda çalışanlar (sinyal göbeği). Sayılar Pusula kurgusundan, ÖRNEK.
 */

function Window({ title, icon, rows }: { title: string; icon: ReactNode; rows: [string, string, "success" | "warning" | "neutral"][] }) {
  return (
    <AppWindow title={title} icon={icon} focused>
      <ul role="list" className="grid gap-1.5 p-3 text-small">
        {rows.map(([a, b, tone]) => (
          <li key={a} className="flex items-center justify-between gap-3 rounded-md bg-surface px-3 py-2">
            <span className="truncate text-strong">{a}</span>
            <Badge tone={tone}>{b}</Badge>
          </li>
        ))}
      </ul>
    </AppWindow>
  );
}

const STEPS: StepTab[] = [
  {
    id: "topla",
    title: "Talebi Topla",
    description: "E-posta, form ve mağaza mesajları tek gelen kutusuna düşer.",
    icon: <Inbox />,
    panel: (
      <div className="grid h-64 place-items-center overflow-hidden rounded-[1.75rem] bg-surface px-6 ring-1 ring-line-soft sm:h-80">
        <div className="w-full max-w-2xl"><Window title="Gelen Kutusu" icon={<Inbox className="size-3.5" />} rows={[["Kargo nerede? · Lavanta Spa", "Yeni", "warning"], ["İade talebi · Nehir Butik Otel", "Yeni", "warning"], ["Fatura kopyası · Defne Otel", "Yanıtlandı", "success"]]} /></div>
      </div>
    ),
  },
  {
    id: "planla",
    title: "İşi Planla",
    description: "Her talep sahibine ve gününe atanır; takvim kendini doldurur.",
    icon: <CalendarDays />,
    panel: (
      <div className="grid h-64 place-items-center overflow-hidden rounded-[1.75rem] bg-surface px-6 ring-1 ring-line-soft sm:h-80">
        <div className="w-full max-w-2xl"><Window title="Takvim" icon={<CalendarDays className="size-3.5" />} rows={[["09.00 · Haftalık özet", "Bugün", "neutral"], ["14.30 · Kargo eşitleme", "Bugün", "neutral"], ["10.00 · Tedarikçi görüşmesi", "Yarın", "neutral"]]} /></div>
      </div>
    ),
  },
  {
    id: "teslim",
    title: "Teslim Et",
    description: "Kargo durumu talebe yazılır, müşteri kendiliğinden bilgilenir.",
    icon: <Truck />,
    panel: (
      <div className="grid h-64 place-items-center overflow-hidden rounded-[1.75rem] bg-surface px-6 ring-1 ring-line-soft sm:h-80">
        <div className="w-full max-w-2xl"><Window title="Siparişler" icon={<PackageCheck className="size-3.5" />} rows={[["SP-3512 · Havlu", "Yolda", "warning"], ["SP-3510 · Nevresim", "Teslim", "success"], ["SP-3508 · Peştemal", "Teslim", "success"]]} /></div>
      </div>
    ),
  },
];

/** Tanıtım sayfası: "nasıl çalışır" bölümü. Künyeli iki bölümden biri (sahne dili 3). */
export function SergiSection() {
  return (
    <section aria-labelledby="tanitim-sergi-baslik" className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-4 pb-28 sm:px-6">
      <SectionHeading
        id="tanitim-sergi-baslik"
        eyebrow="Nasıl Çalışır"
        title={
          <>
            <HeadMark variant="dotted" icon={<Compass />}>
              Talepten
            </HeadMark>{" "}
            Teslime
          </>
        }
        soft="Tek Bir Akışta"
        description="Pusula üç adımı tek ekranda toplar; hangi işin kimde olduğunu sormana gerek kalmaz."
        layout="split"
      />
      <StepTabs label="Pusula nasıl çalışır" steps={STEPS} autoPlay={6000} />
      <FeatureList
        items={[
          { id: "a", title: "Tek Gelen Kutusu", description: "Bütün kanallardan gelen talepler aynı listede, aynı etiketlerle.", icon: <Inbox />, color: 1 },
          { id: "b", title: "Hazır Yanıtlar", description: "Sık sorulan sorulara tek tıkla, markanın sesiyle cevap.", icon: <Reply />, color: 4 },
          { id: "c", title: "Görev Listesi", description: "Talepten doğan iş, sahibi ve tarihiyle görevlere düşer.", icon: <ListChecks />, color: 2 },
        ]}
      />
    </section>
  );
}

/** Asistan'ın boş ekranı: arka planda çalışan ajanlar ve bitirdikleri. */
export function AgentHubPanel() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-8">
      <SignalHub
        label="Arka planda çalışan ajanlar (örnek)"
        mark={<Orb size={56} />}
        nodes={[
          { id: "a", name: "Gelen Kutusu", status: "Etkin", progress: 0.5, detail: `${OPEN_TICKETS.length} açık talep sıralanıyor`, icon: <Inbox /> },
          { id: "b", name: "Takvim", status: "Etkin", progress: 0.75, detail: "Haftanın teslimatları denetleniyor", icon: <CalendarDays /> },
          { id: "c", name: "Kargo", status: "Beklemede", progress: 0.25, detail: `${DELAYED.length} geciken sipariş izleniyor`, icon: <Truck /> },
        ]}
        done={["Sabah özeti hazırlandı", `${DELAYED.length} yanıt taslağı yazıldı`]}
      />
    </div>
  );
}
