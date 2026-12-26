"use client";

import { PenLine, Search, GitBranch, Activity, Mail, CalendarClock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BentoGrid, FeatureTile, GlassFrame } from "@/components/ui/feature-tile";
import { Sparkline } from "@/components/ui/sparkline";
import { ToneText } from "@/components/ui/tone-text";
import { Section, row, rows } from "./_sections-shared";

/* Every panel fills its stage and bleeds off the bottom, so paired tiles share both lines. */
const PANEL = "h-full rounded-b-none pb-0 [&>div]:rounded-b-none";

const BOARD = [
  { stage: "Taslak", count: 4, jobs: ["Afiş", "Video"] },
  { stage: "Revizyon", count: 2, jobs: ["Banner", "Metin"] },
  { stage: "Hazır", count: 6, jobs: ["Logo", "Kapak"] },
];

const DECISIONS = [
  { icon: <GitBranch />, title: "Yaz Kampanyası", sub: "Baskıya gönderildi", tone: "success", state: "Onaylandı" },
  { icon: <Mail />, title: "Bülten Kapağı", sub: "Değişiklik istendi", tone: "warning", state: "Revizyon" },
  { icon: <PenLine />, title: "Mağaza Afişi", sub: "Ekibe haber verildi", tone: "neutral", state: "Bekliyor" },
] as const;

export function FeatureTiles() {
  return (
    <Section title={<>Her İş <ToneText.Soft>Brifingden Teslime</ToneText.Soft> Tek Yerde</>} lead="Ekip ne istediğini yazar, işin nerede kaldığını aynı ekrandan görür.">
      <BentoGrid>
        <FeatureTile tone="light" title="Brifing Gönder" description="Tasarım isteğini doğrudan buradan ilet, referans ekle, önceliğini seç." media={<GlassFrame className={PANEL}>{rows([[<PenLine key="a" />, "Brifing Taslağı", "3 iş teslim edilecek"], [<Search key="b" />, "Referanslar", "5 dosya eklendi"], [<CalendarClock key="c" />, "Teslim", "Cuma 17.00"]])}</GlassFrame>} />
        <FeatureTile
          tone="dark"
          title="İlerlemeyi İzle"
          description="Her isteği brifingden teslimata kadar canlı izle."
          media={
            <GlassFrame className={PANEL}>
              <div className="grid grid-cols-3 gap-2">
                {BOARD.map((column) => (
                  <div key={column.stage} className="min-w-0">
                    <p className="flex items-baseline justify-between gap-1 text-small font-medium">
                      <span className="truncate">{column.stage}</span>
                      <span className="text-muted tabular-nums">{column.count}</span>
                    </p>
                    {column.jobs.map((job) => (
                      <div key={job} className="mt-2 rounded-lg bg-surface p-2.5">
                        <p className="truncate text-small">{job}</p>
                        <span className="mt-2 block h-1.5 w-2/3 rounded-full bg-primary-wash" />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </GlassFrame>
          }
        />
        <FeatureTile
          tone="dark"
          title="Taslakları Onayla"
          description="Gelen taslakları vaktin olunca onayla, değişiklik iste ya da geri çevir."
          media={
            <GlassFrame className={PANEL}>
              <div className="grid grid-cols-1 gap-3">
                {DECISIONS.map((item) => (
                  <div key={item.title} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">{row(item.icon, item.title, item.sub)}</div>
                    <Badge tone={item.tone}>{item.state}</Badge>
                  </div>
                ))}
              </div>
            </GlassFrame>
          }
        />
        <FeatureTile
          tone="light"
          title="Dosyaları Teslim Al"
          description="Baskıya hazır dosyalar biter bitmez gelir, kampanyaya göre klasörlenir."
          media={
            <GlassFrame className={PANEL}>
              <p className="flex items-center gap-2 text-small text-muted">
                <Activity aria-hidden className="size-3.5" /> Bu Hafta Teslim Edilen
              </p>
              <p className="mt-1 text-heading font-medium tabular-nums">24 Dosya</p>
              <Sparkline values={[4, 6, 5, 9, 8, 12]} title="Örnek Teslim Eğrisi" width={180} height={56} className="mt-3 w-full" />
            </GlassFrame>
          }
        />
      </BentoGrid>
    </Section>
  );
}
