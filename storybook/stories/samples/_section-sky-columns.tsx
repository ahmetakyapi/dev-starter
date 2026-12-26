"use client";

import { ShieldCheck, CalendarClock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { FeatureTile, GlassFrame } from "@/components/ui/feature-tile";
import { Sparkline } from "@/components/ui/sparkline";
import { ToneText } from "@/components/ui/tone-text";
import { rows } from "./_sections-shared";

const BTN =
  "inline-flex h-10 items-center rounded-full px-4 text-small font-medium outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2";

/* 5 — Üç sütun gökyüzü ---------------------------------------------------- */

const LEADS = [
  { name: "Poyraz Gıda", signal: "Fiyat sayfasını 3 kez açtı", tone: "success", state: "Sıcak" },
  { name: "Çınar Yazılım", signal: "Yeni satış direktörü işe aldı", tone: "success", state: "Sıcak" },
  { name: "Lodos Mimarlık", signal: "Demo kaydını yarıda bıraktı", tone: "warning", state: "Takip" },
  { name: "Mavi Kıyı Lojistik", signal: "Bülteni iki kez ilettiler", tone: "neutral", state: "Yeni" },
] as const;

const SUPPORT = [
  { icon: <CalendarClock />, title: "Sabah Her Şey Hazır", description: "Asistanın, sen uyurken yeni günü hazırlar: araştırma, takip taslakları, görüşme özetleri.", sub: "Özetler Hazır" },
  { icon: <ShieldCheck />, title: "CRM Kendiliğinden Dolsun", description: "Her arama, e-posta ve toplantı otomatik kaydedilir; satış aşaması kendiliğinden ilerler.", sub: "CRM Güncellendi" },
];

export function SkyColumns() {
  const [dialog, setDialog] = useState<"request" | "watch" | null>(null);
  const [sent, setSent] = useState("");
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
      {/* One wide card with the product view, two supporting ones beside it. */}
      <div className="mt-10 grid grid-cols-1 gap-x-4 gap-y-8 @3xl:grid-cols-5 @3xl:grid-rows-2">
        <FeatureTile
          tone="sky"
          className="@3xl:col-span-3 @3xl:row-span-2"
          mediaHeight="min-h-120 flex-1"
          title="Doğru Kişileri Bul"
          description="Yapay zeka hesapları araştırır, satın alma sinyallerini izler ve sıcak fırsatları en üste koyar."
          media={
            <GlassFrame className="h-full rounded-b-none pb-0 [&>div]:flex [&>div]:flex-col [&>div]:rounded-b-none">
              <p className="flex items-center justify-between gap-3 text-small font-medium">
                Öne Çıkan Fırsatlar <span className="text-muted">Örnek Veri</span>
              </p>
              <ul className="mt-2">
                {LEADS.map((lead) => (
                  <li key={lead.name} className="flex items-center justify-between gap-3 border-b border-line-soft py-3">
                    <div className="min-w-0">
                      <p className="truncate text-base font-medium">{lead.name}</p>
                      <p className="truncate text-small text-muted">{lead.signal}</p>
                    </div>
                    <Badge tone={lead.tone}>{lead.state}</Badge>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-4 pb-4">
                <p className="text-small text-muted">Haftalık güçlü fırsatlar</p>
                <Sparkline values={[3, 5, 4, 7, 8, 11, 13]} title="Örnek Haftalık Fırsat Eğrisi" width={240} height={48} className="mt-2 w-full" />
              </div>
            </GlassFrame>
          }
        />
        {SUPPORT.map((item) => (
          <FeatureTile
            key={item.title}
            tone="sky"
            className="@3xl:col-span-2"
            mediaHeight="min-h-36 flex-1"
            mediaAlign="center"
            title={item.title}
            description={item.description}
            media={<GlassFrame className="w-full">{rows([[item.icon, item.sub, "2 dakika önce"]])}</GlassFrame>}
          />
        ))}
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
