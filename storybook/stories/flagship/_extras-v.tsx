import { ArrowUpRight, Coffee, CupSoda, Leaf, Package, Store, Truck } from "lucide-react";
import { CaseStudyCard, FannedShots } from "@/components/ui/case-study-card";
import { DeviceFrame } from "@/components/ui/device-frame";
import { EclipseHorizon } from "@/components/ui/eclipse-horizon";
import { FlankCard, FlankShowcase } from "@/components/ui/flank-showcase";
import { IsoGrid } from "@/components/ui/iso-grid";
import { ShowcaseCard, ShowcasePanel, ShowcaseStrip } from "@/components/ui/showcase-strip";
import { PalettePoster, SwatchList } from "@/components/ui/swatch-list";
import { sheens } from "../../../packages/@ahmet/theme/tokens";
import { BRAND, CAFES } from "./_data";
import { Cell } from "./_ui";

/**
 * Işıltı turunun kuyuları (10 Aralık 2026): gezegen ufku, kanatlı vitrin,
 * vaka kartı, izometrik ağ, vitrin şeridi, renk hapları. Kıyı Kahve kurgusu;
 * sayılar ÖRNEK.
 */

function Screen({ title }: { title: string }) {
  return (
    <div className="grid gap-2 p-3 pt-9">
      <p className="text-base font-semibold text-strong">{title}</p>
      <div className="h-16 rounded-lg bg-primary-wash" />
      <span className="h-2.5 rounded-full bg-surface" />
      <span className="h-2.5 w-2/3 rounded-full bg-surface" />
    </div>
  );
}

export function TanitimV() {
  return (
    <>
      <Cell file="eclipse-horizon" name="Tutulma Ufku" note="Koyu kahraman zemini: yıldız tozu ve altta dev gezegen ufku." span={3} size="lg" align="stretch" className="overflow-hidden p-0">
        <EclipseHorizon rim="mid" contentClassName="pt-12 pb-36">
          <p className="text-display font-medium tracking-tight text-balance">Gece Kavrulur Sabah Kapında</p>
        </EclipseHorizon>
      </Cell>
      <Cell file="swatch-list" name="Renk Hapları" note="Paletin renkleri cam haplar halinde; dokununca kod kopyalanır." span={3} size="lg" align="stretch">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <PalettePoster
            background={sheens.ember.css}
            ink={sheens.ember.ink}
            eyebrow={`${BRAND.name} · Kış Harmanı`}
            title={
              <>
                Kor
                <br />
                Akşamı
              </>
            }
            colors={sheens.ember.stops.map((value) => ({ value }))}
            className="max-w-xs"
          />
          <SwatchList label="Nane Esintisi renkleri" colors={sheens.mint.stops.map((value) => ({ value }))} />
        </div>
      </Cell>
      <Cell file="flank-showcase" name="Kanatlı Vitrin" note="Ortada tek büyük görsel, iki yanında hizmet kartları." span={6} size="lg" align="stretch">
        <FlankShowcase
          glow
          label="Kıyı Kahve hizmetleri"
          media={
            <DeviceFrame size={200}>
              <Screen title="Siparişim" />
            </DeviceFrame>
          }
          left={
            <>
              <FlankCard icon={<Coffee />} title="Haftalık Abonelik">
                Her pazartesi taze kavrulmuş çekirdek.
              </FlankCard>
              <FlankCard icon={<Store />} title="Kafelere Toptan">
                {CAFES.length} kafeye düzenli teslimat.
              </FlankCard>
            </>
          }
          right={
            <>
              <FlankCard icon={<Leaf />} title="Tek Köken">
                Çiftliği belli, hasadı tarihli kahveler.
              </FlankCard>
              <FlankCard icon={<Truck />} title="Ertesi Gün Kargo">
                {BRAND.city} içinde aynı gün.
              </FlankCard>
            </>
          }
        />
      </Cell>
      <Cell file="case-study-card" name="Vaka Çalışması Kartı" note="Ürünün sonucu, puanı ve ekranları tek kartta; sayılar örnekse künyeli." span={6} size="lg" align="stretch">
        <CaseStudyCard
          sample
          icon={<span className="grid size-12 place-items-center rounded-2xl bg-primary-wash text-primary-ink [&_svg]:size-6"><Coffee /></span>}
          name={`${BRAND.name} Uygulaması`}
          result="Abonelerin %62'si Uygulamadan Sipariş Veriyor"
          description="Abonelik, kafe siparişi ve kargo takibini tek uygulamada topladık."
          metrics={[
            { stars: 4.8, value: "4,8", caption: "App Store" },
            { label: "Yaş", value: "4+" },
            { label: "Değerlendirme", value: "1,2 B" },
          ]}
          action={
            <a href="#b-case-study-card" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cta px-5 text-base font-medium text-on-brand shadow-cta">
              Uygulamayı İncele <ArrowUpRight aria-hidden className="size-4" />
            </a>
          }
          media={
            <FannedShots label="Uygulama ekranları">
              <DeviceFrame size={180}>
                <Screen title="Abonelik" />
              </DeviceFrame>
              <DeviceFrame size={180}>
                <Screen title="Kargo" />
              </DeviceFrame>
            </FannedShots>
          }
        />
      </Cell>
      <Cell file="iso-grid" name="İzometrik Ağ" note="Karolar kesik çizgilerle merkeze bağlanır; durum hapları düzlemin dışında." span={3} size="lg" align="stretch">
        <IsoGrid
          label="Kavurma evinden kafelere ve abonelere giden teslimat"
          columns={5}
          rows={4}
          flow
          hub={{ icon: <Coffee />, label: "Kavurma Evi", x: 2, y: 1 }}
          tiles={[
            { id: "cup", icon: <CupSoda />, x: 0, y: 0, label: "Kafe" },
            { id: "box", icon: <Package />, x: 4, y: 0, label: "Abone", tone: "accent" },
            { id: "truck", icon: <Truck />, x: 0, y: 3, label: "Kargo" },
            { id: "store", icon: <Store />, x: 4, y: 3, label: "Mağaza" },
          ]}
          badges={[{ label: "Yolda", x: 72, y: 18 }]}
        />
      </Cell>
      <Cell file="showcase-strip" name="Vitrin Şeridi" note="Işıltı degradeli panellerde ürünün küçük arayüz parçaları." span={3} size="lg" align="stretch">
        <ShowcaseStrip label="Kıyı Kahve ekranları">
          <ShowcasePanel background="bg-sheen-ember" caption="Sipariş">
            <ShowcaseCard>
              <p className="text-small text-muted">Kış Harmanı</p>
              <p className="mt-1 text-lead font-semibold text-strong">340 ₺</p>
            </ShowcaseCard>
          </ShowcasePanel>
          <ShowcasePanel background="bg-sheen-mist" ink="dark" caption="Kargo">
            <ShowcaseCard>
              <p className="text-base font-medium text-strong">Yarın Kapında</p>
            </ShowcaseCard>
          </ShowcasePanel>
          <ShowcasePanel background="bg-sheen-lagoon" caption="Abonelik">
            <ShowcaseCard>
              <p className="text-base font-medium text-strong">4. Hafta</p>
            </ShowcaseCard>
          </ShowcasePanel>
        </ShowcaseStrip>
      </Cell>
    </>
  );
}
