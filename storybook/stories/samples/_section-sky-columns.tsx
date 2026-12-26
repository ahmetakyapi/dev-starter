"use client";

import { Moon, Pause, Play, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FeatureTile, GlassFrame } from "@/components/ui/feature-tile";
import { ToneText } from "@/components/ui/tone-text";
import { DraftPreview, LEADS, LeadList, MORNING, Pipeline, Sky, clock } from "./_night-shift";

const BTN =
  "inline-flex h-11 items-center rounded-full px-5 transition-[scale,filter,box-shadow] duration-150 active:scale-[0.97] hover:brightness-95 text-small font-medium outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2";

/* 5 — Üç sütun gökyüzü: one slider drives the whole night. ----------------- */

export function SkyColumns() {
  const [dialog, setDialog] = useState<"request" | "watch" | null>(null);
  const [sent, setSent] = useState("");
  const [hour, setHour] = useState(MORNING);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    if (hour >= MORNING) return setPlaying(false);
    const timer = setTimeout(() => setHour(hour + 1), 450);
    return () => clearTimeout(timer);
  }, [playing, hour]);
  const found = LEADS.filter((lead) => hour >= lead.at).length;
  const drafts = LEADS.filter((lead) => hour >= lead.draft).length;
  const summary = hour === MORNING ? "Günün hazır" : "Asistan çalışıyor";
  return (
    <section className="@container mx-auto max-w-6xl px-6 py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <ToneText as="h2" className="max-w-lg text-display font-medium">
          Satış Ekibin <em>Güne Hazır</em> Başlasın
        </ToneText>
        <div className="flex gap-2">
          <button type="button" className={`${BTN} bg-cta text-on-brand shadow-cta`} onClick={() => setDialog("request")}>
            {sent ? "Demo İstendi" : "Demo İste"}
          </button>
          <button type="button" className={`${BTN} border border-line bg-overlay text-strong shadow-raised`} onClick={() => setDialog("watch")}>
            Demoyu İzle
          </button>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl bg-surface px-5 py-4">
        <button
          type="button"
          aria-label={playing ? "Geceyi Duraklat" : "Geceyi Oynat"}
          onClick={() => {
            if (!playing && hour === MORNING) setHour(0);
            setPlaying(!playing);
          }}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-cta text-on-brand shadow-cta outline-none transition-[scale] active:scale-95 focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2"
        >
          {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
        </button>
        <p className="min-w-0 flex-1 @2xl:flex-none">
          <span className="block text-title font-medium text-strong tabular-nums">{clock(hour)}</span>
          <span className="block text-small text-muted">{summary}</span>
        </p>
        <label className="flex min-h-11 w-full items-center gap-3 @2xl:w-auto @2xl:flex-1">
          <span className="sr-only">Gecenin saati. Sürükle, asistanın hazırladıklarını saat saat gör.</span>
          <Moon aria-hidden className="size-4 shrink-0 text-muted" />
          <input
            type="range"
            min={0}
            max={MORNING}
            value={hour}
            aria-valuetext={clock(hour)}
            onChange={(e) => {
              setPlaying(false);
              setHour(Number(e.currentTarget.value));
            }}
            className="h-11 w-full min-w-0 cursor-grab accent-[var(--primary)] active:cursor-grabbing"
          />
          <Sun aria-hidden className="size-4 shrink-0 text-muted" />
        </label>
        <p role="status" className="text-small text-muted tabular-nums">
          {found} fırsat · {drafts} taslak
        </p>
      </div>
      {/* One wide card with the product view, two supporting ones beside it. */}
      <div className="mt-6 grid grid-cols-1 gap-x-4 gap-y-8 @3xl:grid-cols-5">
        <FeatureTile
          tone="sky"
          className="@3xl:col-span-3 @3xl:row-span-2"
          mediaHeight="min-h-[42rem] flex-1 @3xl:min-h-[33rem]"
          mediaHidden={false}
          title="Doğru Kişileri Bul"
          description="Yapay zeka hesapları araştırır, satın alma sinyallerini izler ve her biri için ilk mesajı yazar."
          media={
            <GlassFrame className="h-full rounded-b-none pb-0 [&>div]:rounded-b-none">
              <p className="flex items-center justify-between gap-3 text-small font-medium">
                Sabah Listesi <span className="text-muted">Örnek Veri</span>
              </p>
              <LeadList hour={hour} />
              <DraftPreview hour={hour} />
            </GlassFrame>
          }
        />
        <FeatureTile
          tone="sky"
          className="@3xl:col-span-2"
          mediaHeight="min-h-44 flex-1"
          mediaAlign="center"
          title="Sabah Her Şey Hazır"
          description="Asistanın, sen uyurken yeni günü hazırlar: araştırma, takip taslakları, görüşme özetleri."
          media={
            <>
              <Sky hour={hour} />
              <p className="relative mt-auto rounded-full bg-overlay px-4 py-2 text-base font-medium text-strong shadow-raised">
                {hour === MORNING ? "Günaydın, 4 taslak seni bekliyor" : `${drafts} taslak yazıldı`}
              </p>
            </>
          }
        />
        <FeatureTile
          tone="sky"
          className="@3xl:col-span-2"
          mediaHeight="min-h-44 flex-1"
          mediaAlign="center"
          title="CRM Kendiliğinden Dolsun"
          description="Her arama ve e-posta kaydedilir; satış aşaması kendiliğinden ilerler."
          media={
            <GlassFrame className="w-full [&>div]:p-2">
              <Pipeline hour={hour} />
            </GlassFrame>
          }
        />
      </div>
      <Dialog open={dialog === "request"} onOpenChange={(open) => !open && setDialog(null)} size="sm" title="Demo İste" description={sent ? undefined : "20 dakikalık görüşme için adresini yaz."}>
        {sent ? (
          <p role="status" className="text-base text-strong">
            İsteğin alındı. {sent} adresine iki gün içinde saat önerisi göndereceğiz.
          </p>
        ) : (
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              setSent(String(new FormData(event.currentTarget).get("email")));
            }}
          >
            <Input label="E-posta" name="email" type="email" required />
            <Button type="submit" variant="brand">
              Gönder
            </Button>
          </form>
        )}
      </Dialog>
      <Dialog open={dialog === "watch"} onOpenChange={(open) => !open && setDialog(null)} size="sm" title="Demo Akışı" description="Üç dakikalık turda göreceklerin.">
        <ol className="grid list-decimal gap-2 ps-5 text-base text-body">
          <li>Sabah listesi: kim aranacak, neden.</li>
          <li>Görüşme notundan kendiliğinden açılan görev.</li>
          <li>Gün sonu özeti ve ertesi günün hazırlığı.</li>
        </ol>
      </Dialog>
    </section>
  );
}
