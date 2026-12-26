"use client";

import { useState, type ReactNode } from "react";
import { AreaChart } from "@/components/ui/area-chart";
import { BarList } from "@/components/ui/bar-list";
import { ChartCard, ChartLegend } from "@/components/ui/chart-card";
import { FunnelChart } from "@/components/ui/funnel-chart";
import { GaugeChart } from "@/components/ui/gauge-chart";
import { Heatmap } from "@/components/ui/heatmap";
import { SankeyChart } from "@/components/ui/sankey-chart";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";
import { PageHead } from "../samples/_dashboards";
import { BoardShell } from "./_board-shell";
import { OzetKarolari } from "./_stage";
import { GUNLER, gunluk, sayi, toplam, yuzdeDegisim } from "./_data";

/* ── Veri: dönem seçimi bütün panoyu birlikte değiştirir ───────────────── */

type Donem = "hafta" | "ay" | "yil";

const OTUZ_GUN = Array.from({ length: 30 }, (_, i) => `${i + 2} Eki`);
const dalga = (n: number, taban: number, genlik: number, kaydir: number) =>
  Array.from({ length: n }, (_, i) => {
    const gun = i % 7;
    const haftaSonu = gun === 1 || gun === 2 ? 0.68 : 1; // i=0 → 2 Ekim Cuma: 1 ve 2 Cumartesi, Pazar
    return Math.round((taban + Math.sin((i + kaydir) / 3.1) * genlik + i * (taban / 160)) * haftaSonu);
  });

const SERI: Record<Donem, { labels: readonly string[]; bu: readonly number[]; once: readonly number[]; oncekiAd: string; gore: string }> = {
  hafta: {
    labels: GUNLER,
    bu: [1420, 1515, 1488, 1392, 1610, 984, 862],
    once: [1302, 1376, 1410, 1288, 1452, 911, 805],
    oncekiAd: "Geçen Hafta",
    gore: "geçen haftaya göre",
  },
  ay: { labels: OTUZ_GUN, bu: dalga(30, 1380, 220, 0), once: dalga(30, 1210, 190, 2), oncekiAd: "Geçen Ay", gore: "geçen aya göre" },
  // Pano 2 Kasım'da: Yıl son on iki TAM ay (Kasım ve Aralık 2026 henüz gelmedi).
  yil: {
    labels: ["Kas", "Ara", "Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki"],
    bu: [31200, 33850, 38400, 36900, 40120, 43800, 41960, 45230, 48900, 51420, 55680, 59310],
    once: [26400, 27900, 30100, 31240, 30980, 34100, 35620, 35010, 37900, 40150, 42300, 44820],
    oncekiAd: "Önceki 12 Ay",
    gore: "önceki 12 aya göre",
  },
};

const DONEMLER = [
  { value: "hafta", label: "Hafta" },
  { value: "ay", label: "Ay" },
  { value: "yil", label: "Yıl" },
] as const;

const ALT_BASLIK: Record<Donem, string> = {
  hafta: "26 Ekim – 1 Kasım 2026",
  ay: "2 – 31 Ekim 2026",
  yil: "Kasım 2025 – Ekim 2026",
};

const URUN = [
  { label: "Kablosuz Kulak İçi Kulaklık", pay: 0.031 },
  { label: "Paslanmaz Çelik Termos 750 ml", pay: 0.023 },
  { label: "Ergonomik Ofis Sandalyesi", pay: 0.0147 },
  { label: "Organik Pamuk Nevresim Takımı", pay: 0.0132 },
  { label: "Seramik Kahve Fincanı İkili Set", pay: 0.0093 },
  { label: "Keten Masa Örtüsü 160 × 220", pay: 0.0071 },
  { label: "Bambu Banyo Paspası", pay: 0.0054 },
];

const KAYNAK = [
  { id: "arama", label: "Arama", series: 2, pay: 0.38 },
  { id: "sosyal", label: "Sosyal", series: 3, pay: 0.24 },
  { id: "dogrudan", label: "Doğrudan", series: 1, pay: 0.18 },
  { id: "eposta", label: "E-posta", series: 4, pay: 0.11 },
  { id: "reklam", label: "Reklam", series: 5, pay: 0.09 },
] as const;
/* Device mix per source: mail and ads arrive on phones, direct on desktops. */
const CIHAZ_PAY: Record<string, readonly [number, number, number]> = {
  tum: [0.51, 0.34, 0.15],
  arama: [0.49, 0.37, 0.14],
  sosyal: [0.71, 0.17, 0.12],
  dogrudan: [0.36, 0.49, 0.15],
  eposta: [0.44, 0.39, 0.17],
  reklam: [0.62, 0.24, 0.14],
};

type Kaynak = "tum" | (typeof KAYNAK)[number]["id"];
const KAYNAK_SECIM: readonly { value: Kaynak; label: string }[] = [{ value: "tum", label: "Tümü" }, ...KAYNAK.map((k) => ({ value: k.id, label: k.label }))];

/* Kaynağa göre sonuç payı: sipariş, sepette kaldı, ayrıldı */
const SONUC: Record<string, readonly [number, number, number]> = {
  // Sipariş payları ağırlıklı toplamı %4,13: panodaki Sipariş kartı ve hunideki %4,12 ile aynı (eskiden %4,69'du).
  arama: [0.046, 0.14, 0.814],
  sosyal: [0.018, 0.09, 0.892],
  dogrudan: [0.054, 0.16, 0.786],
  eposta: [0.065, 0.21, 0.725],
  reklam: [0.029, 0.12, 0.851],
};

/** Son 22 hafta günlük sipariş: dönemden bağımsız (ritim panosu). */
const SIPARIS_GUNLUK = gunluk({ weeks: 22, end: "2026-10-31", peak: 64, seed: 19 });

const GUN_ADI = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

/* ── Pano ───────────────────────────────────────────────────────────────── */

function Kart({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("min-w-0", className)}>{children}</div>;
}

export function AnalyticsBoard({ initialPeriod = "ay" }: { initialPeriod?: Donem }) {
  const [donem, setDonem] = useState<Donem>(initialPeriod);
  const [kaynak, setKaynak] = useState<Kaynak>("tum");
  const secili = KAYNAK.find((k) => k.id === kaynak);
  const tum = SERI[donem];
  const pay = secili?.pay ?? 1;
  const s = { ...tum, bu: tum.bu.map((v) => Math.round(v * pay)), once: tum.once.map((v) => Math.round(v * pay)) };
  // How much better or worse than the shop average this source converts.
  const carpan = secili ? SONUC[secili.id][0] / 0.0413 : 1;
  const ziyaret = toplam(s.bu);
  const ziyaretOnce = toplam(s.once);
  const siparis = Math.round(ziyaret * 0.0412 * carpan);
  const siparisOnce = Math.round(ziyaretOnce * 0.0389 * carpan);
  const donusum = (siparis / ziyaret) * 100;
  const donusumOnce = (siparisOnce / ziyaretOnce) * 100;
  /* One change per number: every card that repeats a figure repeats its change. */
  const ziyaretDegisim = yuzdeDegisim(ziyaret, ziyaretOnce);
  const siparisDegisim = yuzdeDegisim(siparis, siparisOnce);
  const donusumDegisim = yuzdeDegisim(donusum, donusumOnce);
  const iade = donem === "hafta" ? 3.1 : donem === "ay" ? 2.8 : 2.6;

  const [mobil, masa, tablet] = CIHAZ_PAY[kaynak];
  const cihaz = [
    { label: "Mobil", value: Math.round(ziyaret * mobil), series: 2 as const },
    { label: "Masaüstü", value: Math.round(ziyaret * masa), series: 3 as const },
    { label: "Tablet", value: Math.round(ziyaret * tablet), series: 1 as const },
  ];

  const huni = [
    { label: "Ürün Görüntüleme", value: Math.round(ziyaret * 0.64) },
    { label: "Sepete Ekleme", value: Math.round(ziyaret * 0.19 * carpan ** 0.6) },
    { label: "Ödeme Başlatma", value: Math.round(ziyaret * 0.071 * carpan ** 0.85) },
    { label: "Sipariş", value: siparis },
  ];

  const kaynaklar = KAYNAK.map(({ id, label, series }) => ({ id, label, series }));
  const hedefler = [
    { id: "siparis", label: "Sipariş" },
    { id: "sepet", label: "Sepette" },
    { id: "ayrildi", label: "Ayrıldı" },
  ];
  const akis = KAYNAK.filter((k) => !secili || k.id === secili.id).flatMap((k) =>
    hedefler.map((h, i) => ({ source: k.id, target: h.id, value: Math.round(toplam(tum.bu) * k.pay * SONUC[k.id][i]) })),
  );

  const toplamGunluk = toplam(SIPARIS_GUNLUK.map((d) => d.value));
  const ortalama = Math.round(toplamGunluk / SIPARIS_GUNLUK.length);
  const gunToplam = [0, 0, 0, 0, 0, 0, 0];
  for (const d of SIPARIS_GUNLUK) gunToplam[(new Date(`${d.date}T00:00:00Z`).getUTCDay() + 6) % 7] += d.value;
  const yogunGun = GUN_ADI[gunToplam.indexOf(Math.max(...gunToplam))];

  return (
    <BoardShell brand="Pera Market" current="#analitik" groupLabel="Mağaza">
        <PageHead title="Analitik" description={ALT_BASLIK[donem]} actions={<SegmentedControl aria-label="Dönem" options={DONEMLER} value={donem} onValueChange={setDonem} />} />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <SegmentedControl aria-label="Trafik Kaynağı" size="sm" options={KAYNAK_SECIM} value={kaynak} onValueChange={setKaynak} className="max-w-full overflow-x-auto" />
          <p className="text-small text-muted" aria-live="polite">
            {secili ? `Bütün kartlar yalnız ${secili.label} ziyaretlerini gösteriyor.` : "Bir kaynak seç: bütün kartlar ona göre yeniden hesaplanır."}
          </p>
        </div>

        <h2 className="sr-only">Özet Ölçüler</h2>
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat className="rounded-xl bg-surface px-4 py-4 sm:px-5" label="Ziyaretçi" value={sayi(ziyaret)} change={ziyaretDegisim} changeLabel={s.gore} />
          <Stat className="rounded-xl bg-surface px-4 py-4 sm:px-5" label="Sipariş" value={sayi(siparis)} change={siparisDegisim} changeLabel={s.gore} />
          <Stat
            className="rounded-xl bg-surface px-4 py-4 sm:px-5"
            label="Dönüşüm Oranı"
            value={`%${donusum.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}`}
            change={donusumDegisim}
            changeLabel={s.gore}
          />
          <Stat className="rounded-xl bg-surface px-4 py-4 sm:px-5" label="İade Oranı" value={`%${iade.toLocaleString("tr-TR")}`} change={8.3} positiveIsGood={false} changeLabel="hedef %2,5" />
        </dl>

        <h2 className="sr-only">Grafikler</h2>
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
          <Kart className="xl:col-span-8">
            <ChartCard
              id="pano-ziyaret"
              className="h-full"
              label="Ziyaretçi"
              value={sayi(ziyaret)}
              change={ziyaretDegisim}
              changeLabel={s.gore}
              footer={
                <ChartLegend
                  className="px-1 pb-1"
                  items={[
                    { label: "Bu Dönem", value: ziyaret, series: 1, unit: "ziyaret" },
                    { label: s.oncekiAd, value: ziyaretOnce, series: 2, unit: "ziyaret" },
                  ]}
                />
              }
            >
              <AreaChart
                key={`${donem}-${kaynak}`}
                title="Ziyaretçi"
                labels={s.labels}
                unit="ziyaret"
                height="h-56"
                series={[
                  { label: "Bu Dönem", values: s.bu, series: 1 },
                  { label: s.oncekiAd, values: s.once, series: 2 },
                ]}
              />
            </ChartCard>
          </Kart>

          <Kart className="xl:col-span-4">
            <ChartCard
              id="pano-cihaz"
              className="h-full"
              label="Cihaza Göre Ziyaret"
              value={sayi(ziyaret)}
              change={ziyaretDegisim}
              changeLabel={s.gore}
              footer={<ChartLegend columns={3} className="px-1 pb-1" items={cihaz} />}
            >
              <div className="grid h-full place-items-center">
                <GaugeChart title="Cihaza Göre Ziyaret" parts={cihaz} />
              </div>
            </ChartCard>
          </Kart>

          <Kart className="xl:col-span-7">
            <ChartCard
              id="pano-huni"
              className="h-full"
              label="Ödeme Hunisi"
              value={`%${((siparis / huni[0].value) * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`}
              change={donusumDegisim}
              changeLabel={s.gore}
            >
              <FunnelChart title="Ödeme Hunisi" stages={huni} height="h-44" />
            </ChartCard>
          </Kart>

          <Kart className="xl:col-span-5">
            <ChartCard id="pano-urun" className="h-full" label="En Çok Satan Ürünler" value={sayi(siparis)} change={siparisDegisim} changeLabel={s.gore}>
              <BarList
                title="En Çok Satan Ürünler"
                columns={["Ürün", "Adet"]}
                items={URUN.map((u) => ({ label: u.label, value: Math.round(siparis * u.pay * 10) }))}
              />
            </ChartCard>
          </Kart>

          <Kart className="xl:col-span-5">
            <ChartCard id="pano-ritim" className="h-full" label={secili ? "Son 22 Hafta Sipariş, Tüm Kaynaklar" : "Son 22 Hafta Sipariş"} value={sayi(toplamGunluk)} change={9.6} changeLabel="önceki 22 haftaya göre"
              footer={
                <OzetKarolari
                  items={[
                    { label: "Günlük Ortalama", value: `${sayi(ortalama)} sipariş` },
                    { label: "En Yoğun Gün", value: yogunGun },
                  ]}
                />
              }
            >
              <Heatmap title="Son 22 Hafta Sipariş" data={SIPARIS_GUNLUK} weeks={22} unit="sipariş" />
            </ChartCard>
          </Kart>

          <Kart className="xl:col-span-7">
            <ChartCard id="pano-akis" className="h-full" label="Kaynağa Göre Sonuç" value={sayi(ziyaret)} change={ziyaretDegisim} changeLabel={s.gore}>
              <SankeyChart key={`${donem}-${kaynak}`} title="Kaynağa Göre Sonuç" unit="ziyaretçi" height="h-60" sources={secili ? kaynaklar.filter((k) => k.id === secili.id) : kaynaklar} targets={hedefler} links={akis} />
            </ChartCard>
          </Kart>
        </div>
    </BoardShell>
  );
}
