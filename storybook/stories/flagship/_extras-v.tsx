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

function Screen({ title, status, detail, rows }: { title: string; status: string; detail: string; rows: readonly string[] }) {
  return (
    <div className="grid gap-2 p-3 pt-9">
      <p className="text-base font-semibold text-strong">{title}</p>
      <div className="rounded-lg bg-primary-wash p-3">
        <p className="text-base font-semibold text-strong">{status}</p>
        <p className="text-micro text-body">{detail}</p>
      </div>
      {rows.map((row) => (
        <p key={row} className="truncate rounded-md bg-surface px-2.5 py-2 text-micro text-body">
          {row}
        </p>
      ))}
    </div>
  );
}

export function EclipseHorizonCell() {
  return (
    <Cell file="eclipse-horizon" name="Tutulma Ufku" note="Koyu kahraman zemini: yıldız tozu ve altta dev gezegen ufku." size="lg" span={3} align="fill">
      <EclipseHorizon rim="mid" className="h-full min-h-0 [--eclipse-fade-to:var(--color-horizon-dark)]" contentClassName="py-12 sm:pt-16 sm:pb-12">
        <p className="text-display font-medium tracking-tight text-balance">Gece Kavrulur Sabah Kapında</p>
      </EclipseHorizon>
    </Cell>
  );
}

export function SwatchListCell() {
  return (
    <Cell file="swatch-list" name="Renk Hapları" note="Paletin renkleri cam haplar halinde; dokununca kod kopyalanır." align="stretch" span={3}>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <PalettePoster
          background={sheens.dawn.css}
          ink={sheens.dawn.ink}
          eyebrow={`${BRAND.name} · Kış Harmanı`}
          title={
            <>
              Pastel
              <br />
              Şafak
            </>
          }
          colors={sheens.dawn.stops.map((value) => ({ value }))}
          className="max-w-xs"
        />
        <SwatchList className="max-sm:[&>ul]:flex-row max-sm:[&>ul]:flex-wrap max-sm:[&>ul]:items-start" label="Nane Esintisi renkleri" colors={sheens.mint.stops.map((value) => ({ value }))} />
      </div>
    </Cell>
  );
}

export function FlankShowcaseCell() {
  return (
    <Cell file="flank-showcase" name="Kanatlı Vitrin" note="Ortada tek büyük görsel, iki yanında hizmet kartları." align="stretch" span={6}>
      <FlankShowcase
        glow
        label="Kıyı Kahve hizmetleri"
        media={
          <DeviceFrame size={200}>
            <Screen title="Siparişim" status="Yolda" detail="Yarın 11.00'de kapında" rows={["Kıyı Harmanı · 1 kg", "Guji · 250 g", "Kağıt Filtre V60", "Kargo Ücretsiz"]} />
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
            <FlankCard icon={<Truck />} title="Hızlı Kargo">
              {BRAND.city} içinde aynı gün, diğer illerde ertesi gün.
            </FlankCard>
          </>
        }
      />
    </Cell>
  );
}

export function CaseStudyCardCell() {
  return (
    <Cell file="case-study-card" name="Vaka Çalışması Kartı" note="Ürünün sonucu, puanı ve ekranları tek kartta; sayılar örnekse künyeli." align="stretch" span={6}>
      <CaseStudyCard
        sample
        icon={<span className="grid size-12 place-items-center rounded-2xl bg-primary-wash text-primary-ink [&_svg]:size-6"><Coffee /></span>}
        name={`${BRAND.name} Uygulaması`}
        result="Abonelerin %62'si Uygulamadan Sipariş Veriyor"
        description="Abonelik, kafe siparişi ve kargo takibini tek uygulamada topladık."
        metrics={[
          { stars: 4.8, value: "4,8", caption: "App Store" },
          { label: "Yaş", value: "4+" },
          { label: "Değerlendirme", value: "1,2 bin" },
        ]}
        action={
          <a href="#b-case-study-card" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cta px-5 text-base font-medium text-on-brand shadow-cta">
            Uygulamayı İncele <ArrowUpRight aria-hidden className="size-4" />
          </a>
        }
        media={
          <FannedShots label="Uygulama ekranları">
            <DeviceFrame size={180}>
              <Screen title="Abonelik" status="Aylık 1 kg" detail="Sonraki teslimat 9 Kasım" rows={["Kıyı Harmanı", "Orta kavrum", "Çekirdek", "İstediğin ay dondur"]} />
            </DeviceFrame>
            <DeviceFrame size={180}>
              <Screen title="Kargo" status="Yolda" detail="Yarın 11.00" rows={["Paketlendi", "Kargoya verildi"]} />
            </DeviceFrame>
          </FannedShots>
        }
      />
    </Cell>
  );
}

export function IsoGridCell() {
  return (
    <Cell file="iso-grid" name="İzometrik Ağ" note="Karolar kesik çizgilerle merkeze bağlanır; durum hapları düzlemin dışında." align="stretch" span={3}>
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
  );
}

export function ShowcaseStripCell() {
  return (
    <Cell file="showcase-strip" name="Vitrin Şeridi" note="Işıltı degradeli panellerde ürünün küçük arayüz parçaları." align="stretch" span={3}>
      <ShowcaseStrip label="Kıyı Kahve ekranları">
        <ShowcasePanel background="bg-sheen-ember" caption="Sipariş">
          <ShowcaseCard>
            <p className="text-small text-muted">Kış Harmanı</p>
            <p className="mt-1 text-lead font-semibold text-strong">₺340</p>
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
  );
}
