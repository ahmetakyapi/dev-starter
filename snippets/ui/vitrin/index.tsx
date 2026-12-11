import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { AgentPlan, type PlanStep } from "@/components/ui/agent-plan";
import { AreaChart } from "@/components/ui/area-chart";
import { AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { BannerAlert } from "@/components/ui/banner-alert";
import { Checkbox } from "@/components/ui/checkbox";
import { InputOTP } from "@/components/ui/input-otp";
import { Meter } from "@/components/ui/meter";
import { NumberField } from "@/components/ui/number-field";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Sparkline } from "@/components/ui/sparkline";
import { Stat } from "@/components/ui/stat";
import { Switch } from "@/components/ui/switch";

/**
 * Vitrin giriş sayfası (`app/vitrin/page.tsx`): beş grup, her kartın üstünde
 * o grubun gerçek bileşenlerinden küçültülmüş canlı bir sahne. Sunucu
 * bileşeni; sahnedeki bileşenlere yalnız serileşebilen prop gider (işlev
 * yok). Grup sayfaları içerideki örnek bağlantılarda (`/vitrin?bolum=…`)
 * buraya döner; bu sayfa olmadan o bağlantıların ön yüklemesi 404 alır.
 *
 * Sahne süstür: `aria-hidden` + `inert` (içindeki alanlar sekmeyle
 * gezilmez), `pointer-events-none`; bağlantı sahnenin kardeşidir (bağlantı
 * içinde form öğesi olmaz), başlıktaki bağlantının örtüsü bütün kartı
 * tıklanır yapar. Sahne 0.8 ölçekte, kenarda zemine söner (Aralık 2026,
 * Vitrin turu: eski kartlar yalnız metindi, ekranın üçte biri boştu).
 */

export const metadata: Metadata = {
  title: "Bileşen Vitrini",
  robots: { index: false },
};

const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const THIS_YEAR = [2840, 3120, 3560, 3410, 3980, 4420, 4180, 4650, 5120, 5480, 5890, 6270];
const LAST_YEAR = [2210, 2380, 2590, 2720, 2650, 3010, 3240, 3180, 3460, 3720, 3900, 4110];

const PLAN: readonly PlanStep[] = [
  { id: "oku", title: "Destek Kayıtlarını Oku" },
  { id: "ayikla", title: "Yinelenen Talepleri Ayıkla" },
  { id: "grupla", title: "Talepleri Konuya Göre Grupla" },
  { id: "sec", title: "En Sık Üç Sorunu Seç", detail: "1.284 talep içinde 41 konu kümesi karşılaştırılıyor" },
  { id: "yaz", title: "Özet Raporu Yaz" },
];

const TEAM = [{ name: "Deniz Arslan" }, { name: "Mert Kaya" }, { name: "Ece Yıldız" }, { name: "Can Demir" }, { name: "Selin Ak" }];

/** Temel kütüphane: gösterge, seçim, rozet, avatar, buton; geniş sahne. */
function PolishStage() {
  return (
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
      <div className="grid content-start gap-4 rounded-2xl bg-overlay p-5">
        <Stat label="Aylık Gelir" value="184.200" unit="₺" change={12.4} changeLabel="Geçen Aya Göre" />
        <Sparkline values={[12, 18, 15, 22, 19, 27, 24, 31, 29, 36]} title="Son On Hafta" width={260} height={56} />
      </div>
      <div className="grid content-start gap-1 rounded-2xl bg-overlay p-5">
        <Switch label="Bildirimler" hint="Yeni sipariş gelince haber ver." defaultChecked />
        <Switch label="Sessiz Saatler" />
        <Checkbox label="Haftalık Rapor" defaultChecked />
        <Checkbox label="Fatura Bildirimleri" />
      </div>
      <div className="hidden content-start gap-5 rounded-2xl bg-overlay p-5 lg:grid">
        <div className="flex flex-wrap gap-2">
          <Badge tone="success" dot>Tamamlandı</Badge>
          <Badge tone="warning" dot>Bekliyor</Badge>
          <Badge tone="danger">Gecikti</Badge>
          <Badge tone="primary">Yeni</Badge>
        </div>
        <AvatarGroup people={TEAM} max={4} label="Ekip" />
        <div className="flex gap-2">
          <Button>Kaydet</Button>
          <Button variant="secondary">Vazgeç</Button>
        </div>
      </div>
    </div>
  );
}

function FormStage() {
  return (
    <div className="grid gap-6 rounded-2xl bg-overlay p-6">
      <Slider label="Bildirim Sesi" defaultValue={0.64} format={{ style: "percent" }} min={0} max={1} step={0.01} />
      <InputOTP label="Doğrulama Kodu" defaultValue="4829" />
      <NumberField label="Misafir Sayısı" defaultValue={2} min={1} max={12} />
    </div>
  );
}

function FeedbackStage() {
  return (
    <div className="grid gap-4">
      <BannerAlert tone="success" title="Eylül Kapanışı Tamamlandı" description="214 işlem eşleşti, fark yok." />
      <BannerAlert tone="info" title="Kur Bilgisi 15.30’da Güncellenir" />
      <div className="grid gap-4 rounded-2xl bg-overlay p-6">
        <Progress label="Q3 Raporu Yükleniyor" value={64} hint="Yaklaşık 20 saniye kaldı" />
        <Meter label="Depolama" value={38.4} max={50} valueText="38,4 GB / 50 GB" />
      </div>
    </div>
  );
}

function ChartsStage() {
  return (
    <div className="rounded-2xl bg-overlay p-6">
      <AreaChart
        title="Aylık Ziyaretçi"
        labels={MONTHS}
        unit="ziyaret"
        height="h-56"
        series={[
          { label: "Bu Yıl", values: THIS_YEAR, series: 1 },
          { label: "Geçen Yıl", values: LAST_YEAR, series: 2 },
        ]}
      />
    </div>
  );
}

function BlocksStage() {
  return (
    <div className="rounded-2xl bg-overlay p-6">
      <AgentPlan steps={PLAN} activeIndex={3} stepLabels={PLAN.map((s) => String(s.title))} />
    </div>
  );
}

const GROUPS: readonly { href: string; title: string; note: string; count: number; stage: ReactNode }[] = [
  { href: "/vitrin/polish", title: "Temel Kütüphane", note: "Menü, seçim, onay kutusu, anahtar, sekmeler, rozet, tablo ve 25 bileşen daha.", count: 33, stage: <PolishStage /> },
  { href: "/vitrin/form", title: "Form Girişleri", note: "Kaydırıcı, sayı alanı, doğrulama kodu, renk seçici, takvim, tarih ve saat.", count: 9, stage: <FormStage /> },
  { href: "/vitrin/feedback", title: "Katman ve Geri Bildirim", note: "Bağlam menüsü, bildirim merkezi, uyarı satırı, ilerleme, ölçer, atlıkarınca.", count: 10, stage: <FeedbackStage /> },
  { href: "/vitrin/charts", title: "Grafikler", note: "Alan, gösterge, huni, ısı haritası, radar, sankey; ekrana girince çizilir.", count: 11, stage: <ChartsStage /> },
  { href: "/vitrin/blocks", title: "Bloklar", note: "Uygulama kabuğu ve yapay zeka sohbeti, giriş kartı, ayarlar, palet seçici.", count: 7, stage: <BlocksStage /> },
];

/**
 * Sahne kuyusu: sabit oran, içerik 0.8 ölçekte ve %125 genişlikte (ölçek
 * sonrası kuyuyu tam doldurur), alt ve sağ kenar zemine söner.
 */
function Stage({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <div
      aria-hidden
      inert
      className={`pointer-events-none relative overflow-hidden rounded-2xl bg-surface-sunken select-none ${wide ? "aspect-[16/10] sm:aspect-[2/1] lg:aspect-auto lg:h-full lg:min-h-72" : "aspect-[16/10]"}`}
    >
      <div className="absolute inset-0 [mask-image:linear-gradient(to_bottom,black_72%,transparent)]">
        {/* Geniş sahne telefonda 0.6 ölçekte: iki karo yan yana sığar. */}
        <div className={`origin-top-left p-6 sm:p-8 ${wide ? "w-[166.667%] scale-[0.6] sm:w-[125%] sm:scale-[0.8]" : "w-[125%] scale-[0.8]"}`}>{children}</div>
      </div>
    </div>
  );
}

export default function VitrinPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      {/* Başlık ölçeği katalogdaki bütün bölüm kapaklarıyla aynı (Storybook tema/_lib/doc.tsx → PageHero). */}
      <p className="font-mono text-base text-muted">dev-starter · Sakin Akış</p>
      <h1 className="mt-4 max-w-3xl text-[clamp(2.25rem,5vw,3.25rem)] leading-[1.04] font-medium tracking-[-0.035em] text-balance text-strong">
        Bileşen Vitrini <span className="text-muted">Beş Grup</span>
      </h1>
      <p className="mt-5 max-w-2xl text-lead text-body text-pretty">
        Sakin yüzey, renkli veri. Her parça kendi token&apos;larımızla, iki temada ve klavyeyle çalışır.
      </p>
      {/* İlk grup tam genişlik (sahne sağda), kalan dört grup ikili ızgara: boş hücre kalmaz. */}
      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {GROUPS.map((g, i) => {
          const wide = i === 0;
          return (
            <li
              key={g.href}
              className={`group relative grid gap-5 rounded-[1.75rem] bg-surface edge-lit p-3 transition-colors hover:bg-surface-raised ${
                wide ? "md:col-span-2 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2fr)] lg:gap-8" : "content-start"
              }`}
            >
              <div className={`flex flex-col px-3 pb-3 ${wide ? "lg:justify-end lg:py-5 lg:pl-5" : ""}`}>
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-title font-semibold text-strong">
                    {/* Örtü bütün kartı tıklanır yapar; sahne bağlantının dışında. */}
                    <Link
                      href={g.href}
                      className="rounded-sm outline-none before:absolute before:inset-0 before:rounded-[inherit] focus-visible:before:ring-2 focus-visible:before:ring-line-focus"
                    >
                      {g.title}
                    </Link>
                  </h2>
                  <span
                    aria-hidden
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-overlay shadow-raised transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  >
                    <ArrowUpRight className="size-4 text-strong" />
                  </span>
                </div>
                <p className="mt-2 text-base text-body">{g.note}</p>
                <p className="mt-4 text-base text-muted tabular-nums">{g.count} bileşen</p>
              </div>
              <div className={`order-first ${wide ? "lg:order-last" : ""}`}>
                <Stage wide={wide}>{g.stage}</Stage>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
