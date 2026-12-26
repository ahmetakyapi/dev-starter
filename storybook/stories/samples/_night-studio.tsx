"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Braces,
  Camera,
  CreditCard,
  FlaskConical,
  Gem,
  Globe,
  Leaf,
  Map,
  Music,
  PenTool,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Target,
  Wallet,
} from "lucide-react";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Avatar } from "@/components/ui/avatar";
import { CaseStudyCard, FannedShots } from "@/components/ui/case-study-card";
import { DeviceFrame } from "@/components/ui/device-frame";
import { Dialog } from "@/components/ui/dialog";
import { EclipseHorizon } from "@/components/ui/eclipse-horizon";
import { FlankCard, FlankShowcase } from "@/components/ui/flank-showcase";
import { IsoGrid } from "@/components/ui/iso-grid";
import { Marquee } from "@/components/ui/marquee";
import { ShowcaseCard, ShowcasePanel, ShowcaseStrip } from "@/components/ui/showcase-strip";
import { SiteFooter } from "@/components/ui/site-footer";
import { Sparkline } from "@/components/ui/sparkline";
import { StatStrip } from "@/components/ui/stat-strip";
import { TrustLine } from "@/components/ui/trust-line";
import { cn } from "@/lib/utils";
import { PhoneMenu } from "./_phone-menu";
import { StudioBuilder } from "./_studio-builder";

/**
 * Gece Stüdyosu (Işıltı turu, 10 Aralık 2026): ürün yapan bir ekibin koyu
 * tanıtım sayfası. Yön `knowledge/design-directions.md` → `gece-studyo`.
 * Kurallar sayfada görünür: tek vurgu rengi bütün asıl eylemlerde, bölüm
 * başlığının ikinci satırı serif italik, teklif bandında gerçek tarih (sayaç
 * yok), doğrulanamayan sayı ve alıntı "ÖRNEK" künyeli. Stüdyo, uygulamalar ve
 * kişiler kurgusal.
 */

const BRAND = { name: "Kıvılcım", domain: "kivilcim.example" } as const;
const SERIF = { fontFamily: "var(--font-serif-face), serif" } as const;
const WRAP = "mx-auto w-full max-w-[76rem] px-5 sm:px-8";
const SECTION = `${WRAP} py-20 sm:py-28`;
const CTA = "inline-flex min-h-11 items-center gap-2 rounded-xl bg-cta px-5 text-base font-medium text-on-brand shadow-cta transition-[filter] hover:brightness-110";
const CARD = "rounded-2xl bg-surface ring-1 ring-line-soft";

function Pill({ children }: { children: ReactNode }) {
  return <p className="mx-auto w-fit rounded-full px-3.5 py-1.5 text-base text-strong ring-1 ring-line">{children}</p>;
}

function Sample() {
  return <span className="rounded-full bg-warning-wash px-2.5 py-0.5 text-small font-medium text-warning">ÖRNEK</span>;
}

/** Bölüm başlığı: ilk satır grotesk, ikinci satır serif italik. */
function TwoLine({ id, first, second, eyebrow, lead }: { id: string; first: ReactNode; second: ReactNode; eyebrow: string; lead?: ReactNode }) {
  return (
    <header className="mx-auto max-w-3xl text-center">
      <Pill>{eyebrow}</Pill>
      <h2 id={id} className="mt-5 text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.04em] text-strong text-balance">
        {first}
        <br />
        <em className="font-normal italic" style={SERIF}>
          {second}
        </em>
      </h2>
      {lead ? <p className="mx-auto mt-5 max-w-xl text-lead text-body text-pretty">{lead}</p> : null}
    </header>
  );
}

/* ── Kabuk ─────────────────────────────────────────────────────────────── */

const NAV = ["Nasıl Çalışır", "Hizmetler", "İşler", "SSS"] as const;

export function StudioHeader() {
  return (
    <>
      <a href="#teklif" className="block bg-cta px-4 py-2.5 text-center text-base font-medium text-on-brand">
        Lansman Desteği: 31 Aralık'a kadar imzalanan projelerde ₺100.000'ye kadar reklam bütçesi&nbsp;bizden <ArrowRight aria-hidden className="inline size-4" />
      </a>
      <header className="border-b border-line-soft">
        <nav aria-label="Ana Menü" className={cn(WRAP, "flex min-h-18 items-center justify-between gap-6 py-3")}>
          <span className="flex items-center gap-2 text-lead font-semibold tracking-tight text-strong">
            <Sparkles aria-hidden className="size-5 text-primary-ink" />
            {BRAND.name}
          </span>
          <ul role="list" className="hidden items-center gap-7 text-base text-body lg:flex">
            {NAV.map((item) => (
              <li key={item}>
                <a href={`#${item}`} className="hover:text-strong">
                  {item}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a href="#gorusme" className={cn(CTA, "whitespace-nowrap max-sm:px-4 max-[22.5rem]:hidden")}>
              Görüşme Planla <ArrowUpRight aria-hidden className="size-4 max-sm:hidden" />
            </a>
            <PhoneMenu links={[...NAV.map((label) => ({ label, href: `#${label}` })), { label: "Görüşme Planla", href: "#gorusme" }]} className="-mr-3 lg:hidden" />
          </div>
        </nav>
      </header>
    </>
  );
}

/* ── Kahraman ──────────────────────────────────────────────────────────── */

const APPS: { icon: ReactNode; name: string }[] = [
  { icon: <ScanLine />, name: "Kartlık" },
  { icon: <Gem />, name: "Antika Göz" },
  { icon: <Leaf />, name: "Cilt Defteri" },
  { icon: <Map />, name: "Yakın Rehber" },
  { icon: <Music />, name: "Ritim" },
  { icon: <Wallet />, name: "Kumbara" },
  { icon: <Camera />, name: "Kare" },
  { icon: <Target />, name: "Hedef" },
  { icon: <Globe />, name: "Gurbet" },
  { icon: <PenTool />, name: "Taslak" },
];

export function StudioHero() {
  return (
    <section aria-labelledby="gs-hero">
      <EclipseHorizon rim="low" contentClassName="max-w-[76rem] pt-12 pb-20 sm:pt-16 sm:pb-24">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12 lg:text-left">
          <div>
            <p className="mx-auto w-fit rounded-full px-3.5 py-1.5 text-base ring-1 ring-horizon-light/25 lg:mx-0">Mobil Uygulama Stüdyosu</p>
            <h1 id="gs-hero" className="mx-auto mt-6 max-w-2xl text-[clamp(2.5rem,5.6vw,4.25rem)] leading-[1.08] font-medium tracking-[-0.045em] text-balance lg:mx-0">
              Uygulamanı Yapalım ve Para Kazandıralım
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lead opacity-80 lg:mx-0">Tasarım, geliştirme, ödeme duvarı ve büyüme bizde. Uygulama senin.</p>
            <a href="#gorusme" className={cn(CTA, "mt-8")}>
              Görüşme Planla <ArrowUpRight aria-hidden className="size-4" />
            </a>
          </div>
          <StudioBuilder />
        </div>
      </EclipseHorizon>
      <div className={cn(WRAP, "-mt-10 pb-6 text-center")}>
        <p className="flex items-center justify-center gap-2 text-base text-body">
          Bu ekiple yayımlanan uygulamalardan birkaçı <Sample />
        </p>
        <Marquee label="Yayımlanan Uygulamalar" duration={36} className="mt-6">
          {APPS.map((app) => (
            <span key={app.name} className="grid size-16 place-items-center rounded-2xl bg-surface text-strong ring-1 ring-line-soft [&_svg]:size-7" title={app.name}>
              {app.icon}
              <span className="sr-only">{app.name}</span>
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}

/* ── Teklif ve süreç ───────────────────────────────────────────────────── */

const STEPS = [
  { title: "Tanımla ve Doğrula", text: "Fikri, kitleyi, ana değeri ve ilk sürümün kapsamını ilk ekran çizilmeden netleştiririz." },
  { title: "Tasarla ve Kur", text: "Doğrulanan kapsamı ekranlara döker, kullanıcı arttıkça aksamayan bir iOS ve Android uygulaması olarak kurarız." },
  { title: "Yayımla ve Büyüt", text: "Mağaza başvurusunu, ilk geri bildirimi ve sonraki büyüme adımlarını birlikte planlarız." },
] as const;

export function StudioOffer() {
  return (
    <section id="teklif" aria-labelledby="gs-teklif" className={SECTION}>
      <TwoLine
        id="gs-teklif"
        eyebrow="Sınırlı Teklif · 31 Aralık 2026'ya Kadar"
        first="İlk Ayın Reklamı"
        second="Bizden Olsun"
        lead="31 Aralık 2026'ya kadar imzalanan projelerde geliştirme bedelinin %10'u kadar lansman bütçesini biz karşılıyoruz."
      />
      <dl className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-3">
        {[
          { value: "%10", label: "geliştirme bedeline göre reklam desteği" },
          { value: "₺100.000", label: "en yüksek destek" },
          { value: "31 Aralık 2026", label: "son imza günü" },
        ].map((item) => (
          <div key={item.label} className={cn(CARD, "flex flex-col-reverse items-center gap-2 px-6 py-8 text-center shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_28%,transparent),0_0_48px_-12px_color-mix(in_oklab,var(--primary)_45%,transparent)]")}>
            <dt className="text-base text-body">{item.label}</dt>
            <dd className="text-display font-medium tracking-tight text-strong">{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-center">
        <Sample />
      </p>
    </section>
  );
}

export function StudioProcess() {
  return (
    <section id="Nasıl Çalışır" aria-labelledby="gs-surec" className={SECTION}>
      <TwoLine id="gs-surec" eyebrow="Nasıl Çalışır" first="Karmaşayı Bırak" second="Planla ve Yayına Çık" lead="Fikirden mağazaya üç adımda ilerleyen, kısa ve net bir çalışma düzeni." />
      {/* One ruled list read top to bottom: the steps follow each other, three equal cards did not say so. */}
      <ol className="mx-auto mt-14 max-w-4xl border-b border-line">
        {STEPS.map((step, index) => (
          <li key={step.title} className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 border-t border-line py-8 md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,1.3fr)] md:py-10">
            <span aria-hidden className="text-display leading-none text-primary-ink italic" style={SERIF}>
              {index + 1}
            </span>
            <h3 className="text-title font-medium text-strong">
              <span className="sr-only">Adım {index + 1}: </span>
              {step.title}
            </h3>
            <p className="text-read text-pretty text-body max-md:col-start-2">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function StudioQuote() {
  return (
    <section aria-label="Kurucu Görüşü" className={SECTION}>
      <figure className="mx-auto max-w-4xl text-center">
        <p role="img" aria-label="5 üzerinden 5" className="flex justify-center gap-1 text-primary-ink">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} aria-hidden className="size-5 fill-current" />
          ))}
        </p>
        <blockquote className="mt-6 text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.15] font-medium tracking-[-0.03em] text-strong text-balance">
          Elimizde yalnız bir fikir vardı. Kıvılcım onu{" "}
          <em className="font-normal italic" style={SERIF}>
            insanların kullandığı ve para ödediği bir ürüne çevirdi.
          </em>
        </blockquote>
        <figcaption className="mt-6 flex items-center justify-center gap-2 text-lead text-body">
          Deniz Arslan · Kurucu <Sample />
        </figcaption>
      </figure>
      <div className={cn(CARD, "mx-auto mt-14 max-w-5xl py-8")}>
        <StatStrip
          items={[
            { value: "45+", label: "Desteklenen Kurucu" },
            { value: "12 M ₺", label: "Katkı Sağlanan Gelir" },
            { value: "5 gün", label: "Ortalama Sprint" },
            { value: "112", label: "Yayımlanan Uygulama" },
          ]}
        />
        <p className="mt-6 text-center">
          <Sample />
        </p>
      </div>
    </section>
  );
}

/* ── Hizmetler ─────────────────────────────────────────────────────────── */

function HomeScreen() {
  return (
    <div className="grid grid-cols-4 gap-2.5 p-4 pt-10">
      {APPS.concat(APPS.slice(0, 6)).map((app, i) => (
        <span key={i} className="grid aspect-square place-items-center rounded-xl bg-primary-wash text-primary-ink [&_svg]:size-5">
          {app.icon}
        </span>
      ))}
    </div>
  );
}

export function StudioServices() {
  return (
    <section id="Hizmetler" aria-labelledby="gs-hizmet" className={SECTION}>
      <TwoLine id="gs-hizmet" eyebrow="Hizmetler" first="Uygulamana Gereken Her Şey" second="Fikirden Yayına Kadar" />
      <FlankShowcase
        className="mt-14"
        glow
        label="Hizmetler"
        media={
          <DeviceFrame size={250}>
            <HomeScreen />
          </DeviceFrame>
        }
        left={
          <>
            <FlankCard icon={<Target />} title="Ürün Stratejisi">
              Ana değeri, kullanıcı yolculuğunu, özellik önceliğini ve yayın yol haritasını tanımlarız.
            </FlankCard>
            <FlankCard icon={<PenTool />} title="Mobil Tasarım">
              Kullanıcının ne yapacağını ilk bakışta anladığı ekranlar tasarlarız.
            </FlankCard>
            <FlankCard icon={<Braces />} title="iOS ve Android">
              Kullanıcı arttıkça aksamayan, yayına hazır uygulamalar kurarız.
            </FlankCard>
          </>
        }
        right={
          <>
            <FlankCard icon={<Sparkles />} title="Yapay Zeka Özellikleri">
              Asistan, görsel, metin ve otomasyonu gerçek değer kattığı yere koyarız.
            </FlankCard>
            <FlankCard icon={<FlaskConical />} title="Test ve Kalite">
              Ana akışları, uç durumları ve performansı kullanıcıdan önce sınarız.
            </FlankCard>
            <FlankCard icon={<BarChart3 />} title="Yayın ve Büyüme">
              Mağaza yayını, karşılama, ödeme duvarı ve analitikte yanında oluruz.
            </FlankCard>
          </>
        }
      />
    </section>
  );
}

/* ── İşler ─────────────────────────────────────────────────────────────── */

function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col gap-2.5 px-3 pt-2 pb-6">
      <p className="text-base font-semibold text-strong">{title}</p>
      {children}
    </div>
  );
}

function ListRow({ lead, title, sub, trail }: { lead: ReactNode; title: string; sub: string; trail?: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {lead}
      <div className="min-w-0 flex-1">
        <p className="truncate text-small font-medium text-strong">{title}</p>
        <p className="truncate text-micro text-muted">{sub}</p>
      </div>
      {trail ? <span className="shrink-0 text-small font-medium text-strong tabular-nums">{trail}</span> : null}
    </div>
  );
}

const TILE = "grid size-8 shrink-0 place-items-center rounded-lg bg-surface text-primary-ink [&_svg]:size-4";

/* Card collector: a grid of cards, a scanner, a value chart. */
const COLLECTION = (
  <Screen title="Koleksiyonum">
    <p className="text-micro text-muted">128 kart · 3 yeni</p>
    <div className="grid grid-cols-2 gap-2">
      {["Kaleci 1998", "Forvet 2004", "Kaptan 2011", "Çaylak 2023"].map((card) => (
        <div key={card} className="rounded-lg bg-surface p-1.5">
          <div className="grid aspect-[3/4] place-items-center rounded-md bg-primary-wash text-primary-ink">
            <Star aria-hidden className="size-5" />
          </div>
          <p className="mt-1 truncate text-micro text-strong">{card}</p>
        </div>
      ))}
    </div>
  </Screen>
);

const SCANNER = (
  <Screen title="Kart Tara">
    <div className="grid h-52 place-items-center rounded-xl bg-surface-sunken p-5">
      <div className="grid size-full place-items-center rounded-lg border-2 border-dashed border-primary text-primary-ink">
        <ScanLine aria-hidden className="size-8" />
      </div>
    </div>
    <p className="text-center text-small text-muted">Kartı çerçevenin içine tut.</p>
    <span className="mx-auto mt-auto grid size-12 place-items-center rounded-full bg-cta text-on-brand">
      <Camera aria-hidden className="size-5" />
    </span>
  </Screen>
);

const VALUE = (
  <Screen title="Koleksiyon Değeri">
    <p className="text-title font-semibold text-strong tabular-nums">₺48.250</p>
    <Sparkline values={[12, 14, 13, 18, 21, 20, 27]} title="Koleksiyon Değeri Eğrisi" width={180} height={56} className="w-full" />
    <ListRow lead={<span className={TILE}><Star /></span>} title="Kaptan 2011" sub="Nadir" trail="₺9.400" />
    <ListRow lead={<span className={TILE}><Star /></span>} title="Forvet 2004" sub="İmzalı" trail="₺6.150" />
    <ListRow lead={<span className={TILE}><Star /></span>} title="Kaleci 1998" sub="İyi Durumda" trail="₺2.800" />
  </Screen>
);

/* Expat community: a feed, listings, a chat. */
const FEED = (
  <Screen title="Akış">
    {[
      { name: "Elif Kaya", place: "Berlin", text: "Oturum randevusu için hangi belgeler istendi?" },
      { name: "Can Demir", place: "Londra", text: "Cumartesi kahvaltısına iki kişilik yer var." },
    ].map((post) => (
      <div key={post.name} className="rounded-xl bg-surface p-2.5">
        <ListRow lead={<Avatar name={post.name} size="sm" />} title={post.name} sub={post.place} />
        <p className="mt-2 text-small text-body">{post.text}</p>
      </div>
    ))}
  </Screen>
);

const LISTINGS = (
  <Screen title="İlanlar">
    <ListRow lead={<span className={TILE}><Store /></span>} title="Kiralık Oda" sub="Kreuzberg" trail="620 €" />
    <ListRow lead={<span className={TILE}><Braces /></span>} title="Yazılım Stajı" sub="Uzaktan" />
    <ListRow lead={<span className={TILE}><Music /></span>} title="Saz Dersi" sub="Hafta Sonu" trail="25 €" />
    <ListRow lead={<span className={TILE}><Leaf /></span>} title="Ev Yemeği" sub="Neukölln" trail="12 €" />
    <span className="mt-auto rounded-lg bg-cta py-2 text-center text-small font-medium text-on-brand">İlan Ver</span>
  </Screen>
);

const CHAT = (
  <Screen title="Berlin Sohbet Odası">
    <p className="w-4/5 rounded-xl bg-surface p-2.5 text-small text-body">Konsolosluk yarın açık mı?</p>
    <p className="ml-auto w-4/5 rounded-xl bg-cta p-2.5 text-small text-on-brand">Açık, ama randevuyla.</p>
    <p className="w-4/5 rounded-xl bg-surface p-2.5 text-small text-body">Teşekkürler, hemen alıyorum.</p>
    <span className="mt-auto rounded-full px-3 py-2 text-small text-muted ring-1 ring-line">Mesaj Yaz</span>
  </Screen>
);

const WORKS = [
  {
    icon: <ScanLine />,
    name: "Kartlık",
    result: "Ayda 900 Bin ₺ Abonelik Geliri",
    description: "Spor kartlarını tarayıp tanıyan, değerini izleyen ve koleksiyonu düzenleyen uygulamayı sıfırdan tasarlayıp kurduk; büyümede hâlâ birlikteyiz.",
    metrics: [
      { stars: 4.6, value: "4,6", caption: "App Store" },
      { stars: 4.0, value: "4,0", caption: "Google Play" },
      { label: "Yaş", value: "4+" },
      { label: "Değerlendirme", value: "10 bin+" },
    ],
    screens: [COLLECTION, SCANNER, VALUE],
  },
  {
    icon: <Globe />,
    name: "Gurbet",
    result: "İlk Ayda 12.400 İndirme",
    description: "Yurt dışında yaşayanlar için sohbet odaları, ilanlar, hizmetler ve yerel desteği tek uygulamada buluşturan topluluk platformu.",
    metrics: [
      { stars: 4.7, value: "4,7", caption: "Google Play" },
      { label: "Yaş", value: "4+" },
      { label: "Değerlendirme", value: "138" },
    ],
    screens: [FEED, LISTINGS, CHAT],
  },
] as const;

export function StudioWorks() {
  const [open, setOpen] = useState<string | null>(null);
  const study = WORKS.find((work) => work.name === open);
  return (
    <section id="İşler" aria-labelledby="gs-isler" className={SECTION}>
      <TwoLine id="gs-isler" eyebrow="Seçilmiş İşler" first="Yaptıklarımız" second="Sözümüzün Kanıtı" lead="Farklı pazarlarda kurucularla tasarladığımız, kurduğumuz ve büyüttüğümüz ürünlerden bir seçki." />
      <div className="mt-14 grid gap-6">
        {WORKS.map((work, index) => (
          <CaseStudyCard
            key={work.name}
            sample
            reverse={index % 2 === 1}
            icon={<span className="grid size-14 place-items-center rounded-2xl bg-primary-wash text-primary-ink [&_svg]:size-7">{work.icon}</span>}
            name={work.name}
            result={work.result}
            description={work.description}
            metrics={work.metrics}
            action={
              <button type="button" className={CTA} onClick={() => setOpen(work.name)}>
                {work.name} Uygulamasını İncele <ArrowUpRight aria-hidden className="size-4" />
              </button>
            }
            media={
              <FannedShots label={`${work.name} ekranları`}>
                {work.screens.map((screen, i) => (
                  <DeviceFrame key={i} size={210} tone="light">
                    {screen}
                  </DeviceFrame>
                ))}
              </FannedShots>
            }
          />
        ))}
      </div>
      <Dialog open={!!study} onOpenChange={(next) => !next && setOpen(null)} size="md" title={study?.name ?? ""} description={study?.result}>
        {study ? (
          <div className="grid gap-4">
            <p className="text-base text-body">{study.description}</p>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2 text-base">
              {study.metrics.map((metric) => {
                const label = "label" in metric ? metric.label : "caption" in metric ? metric.caption : "";
                return (
                  <div key={label} className="contents">
                    <dt className="text-muted">{label}</dt>
                    <dd className="text-end font-medium text-strong">{metric.value}</dd>
                  </div>
                );
              })}
            </dl>
            <a href="#gorusme" onClick={() => setOpen(null)} className={cn(CTA, "justify-self-start")}>
              Benzerini Konuşalım
            </a>
          </div>
        ) : null}
      </Dialog>
    </section>
  );
}

/* ── Bağlantılar ve uygulamanın içi ────────────────────────────────────── */

export function StudioConnect() {
  return (
    <section aria-labelledby="gs-bag" className={SECTION}>
      <TwoLine id="gs-bag" eyebrow="Entegrasyonlar" first="Mağazadan Ödemeye" second="Hepsi Bağlı Gelir" lead="Mağaza, ödeme, analitik ve bildirim servisleri ilk sürümde kurulu ve test edilmiş olur." />
      <IsoGrid
        className="mt-10"
        label="Uygulamanın Bağlandığı Servisler"
        columns={6}
        rows={5}
        flow
        hub={{ icon: <Smartphone />, label: "Uygulaman", x: 3, y: 2 }}
        tiles={[
          { id: "store", icon: <Store />, x: 0, y: 0, label: "Uygulama Mağazası" },
          { id: "pay", icon: <CreditCard />, x: 2, y: 0, label: "Ödeme", tone: "accent" },
          { id: "chart", icon: <BarChart3 />, x: 5, y: 1, label: "Analitik" },
          { id: "bell", icon: <Bell />, x: 0, y: 3, label: "Bildirim" },
          { id: "shield", icon: <ShieldCheck />, x: 5, y: 4, label: "Güvenlik", tone: "accent" },
          { id: "ai", icon: <Sparkles />, x: 2, y: 4, label: "Yapay Zeka" },
        ]}
        badges={[
          { label: "Bağlandı", x: 14, y: 22 },
          { label: "Test Edildi", x: 80, y: 70 },
        ]}
      />
    </section>
  );
}

export function StudioInside() {
  return (
    <section aria-labelledby="gs-ic" className={SECTION}>
      <TwoLine id="gs-ic" eyebrow="Uygulamanın İçinden" first="Kazandıran Ekranlar" second="İlk Günden Hazır" />
      <ShowcaseStrip label="Hazır Gelen Ekranlar" className="mt-14">
        <ShowcasePanel background="bg-sheen-ember" caption="Ödeme Duvarı">
          <ShowcaseCard>
            <p className="text-small text-muted">Yıllık Plan</p>
            <p className="mt-1 text-title font-semibold text-strong">₺899</p>
            <span className="mt-3 block rounded-lg bg-cta py-2 text-center text-base font-medium text-on-brand">Ücretsiz Dene</span>
          </ShowcaseCard>
        </ShowcasePanel>
        <ShowcasePanel background="bg-sheen-lagoon" caption="Karşılama">
          <ShowcaseCard>
            <p className="text-base font-medium text-strong">Hoş Geldin</p>
            <p className="mt-1 text-base text-body">Üç adımda hesabını kur.</p>
            <span className="mt-3 flex gap-1.5" aria-hidden>
              <span className="h-1.5 flex-1 rounded-full bg-cta" />
              <span className="h-1.5 flex-1 rounded-full bg-surface" />
              <span className="h-1.5 flex-1 rounded-full bg-surface" />
            </span>
          </ShowcaseCard>
        </ShowcasePanel>
        <ShowcasePanel background="bg-sheen-dawn" ink="dark" caption="Bildirim">
          <ShowcaseCard>
            <p className="flex items-center gap-2 text-base font-medium text-strong">
              <Bell aria-hidden className="size-4 text-primary-ink" /> 7 Günlük Seri
            </p>
            <p className="mt-1 text-base text-body">Bugünkü dersi kaçırma.</p>
          </ShowcaseCard>
        </ShowcasePanel>
        <ShowcasePanel background="bg-sheen-mint" ink="dark" caption="Analitik">
          <ShowcaseCard>
            <p className="text-small text-muted">Bu Hafta</p>
            <p className="mt-1 text-title font-semibold text-strong">+%18</p>
            <p className="text-base text-body">deneme → abonelik</p>
          </ShowcaseCard>
        </ShowcasePanel>
      </ShowcaseStrip>
    </section>
  );
}

/* ── SSS, kapanış, alt bilgi ───────────────────────────────────────────── */

const FAQ = [
  ["Lansman Desteği Nedir?", "31 Aralık'a kadar imzalanan projelerde geliştirme bedelinin %10'u kadar ilk ay reklam bütçesini biz karşılarız; üst sınır ₺100.000."],
  ["Küçük Bir İlk Sürüm de Yapıyor musunuz?", "Evet. Çoğu proje tek bir ana akışı olan, iki-üç haftada yayımlanan bir sürümle başlar."],
  ["Var Olan Uygulamayı İyileştirebilir misiniz?", "Tasarım denetimi, ödeme duvarı ve karşılama akışı gibi tek bir alandan başlayabiliriz."],
  ["Yayından Sonra Ne Oluyor?", "Ürün iyileştirmesi, yeni özellik, büyüme deneyleri ve mağaza dönüşümü için birlikte çalışmaya devam ederiz."],
] as const;

export function StudioFaq() {
  return (
    <section id="SSS" aria-labelledby="gs-sss" className={cn(SECTION, "max-w-3xl")}>
      <TwoLine id="gs-sss" eyebrow="Sık Sorulan Sorular" first="Merak Edilenler" second="Cevaplarıyla" />
      <Accordion variant="well" className="mt-12">
        {FAQ.map(([q, a], i) => (
          <AccordionItem key={q} title={q} exclusive="gs-sss" defaultOpen={i === 0}>
            <p className="pb-4 text-base text-body">{a}</p>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

export function StudioClosing() {
  return (
    <>
      <section id="gorusme" aria-labelledby="gs-kapanis" className={cn(SECTION, "text-center")}>
        <Sparkles aria-hidden className="mx-auto size-10 text-primary-ink" />
        <h2 id="gs-kapanis" className="mx-auto mt-6 max-w-3xl text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.04em] text-strong text-balance">
          Aklında Bir Uygulama mı Var?
          <br />
          <em className="font-normal italic" style={SERIF}>
            Onu Yayına Hazır Bir Ürüne&nbsp;Çevirelim
          </em>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lead text-body">Kısa bir tanışma görüşmesinde fikrini nasıl şekillendirip yayımlayacağımızı konuşalım.</p>
        <a href="#takvim" className={cn(CTA, "mt-8")}>
          Görüşme Planla <ArrowUpRight aria-hidden className="size-4" />
        </a>
        <TrustLine className="mt-4" icon={null} items={["5 günlük sprintler", "Tek ekip", "Yayından sonra da destek"]} />
      </section>
      <SiteFooter
        idPrefix="gs-ft"
        brand={
          <span className="flex items-center gap-2 text-lead font-semibold text-strong">
            <Sparkles aria-hidden className="size-5 text-primary-ink" />
            {BRAND.name}
          </span>
        }
        tagline="Mobil uygulama tasarlar, geliştirir, yayımlar ve büyütürüz."
        columns={[
          { title: BRAND.name, links: ["Nasıl Çalışır", "Hizmetler", "İşler"].map((label) => ({ label, href: `#${label}` })) },
          { title: "Bilgi", links: [{ label: "SSS", href: "#SSS" }, { label: "İletişim", href: "#gorusme" }] },
        ]}
        legal={`© 2026 ${BRAND.name} Stüdyo`}
      />
    </>
  );
}

/* The page is dark in every project theme, so the browser chrome around it
   (overscroll, scrollbars) has to follow: `Canvas` resolves through color-scheme. */
const DARK_ROOT = ":root:has([data-studio-page]), :root:has([data-studio-page]) body { color-scheme: dark; background-color: Canvas; }";

/** The whole page. Dark and iris on purpose: the direction lives in the dark theme. */
export function StudioPage() {
  return (
    <div data-studio-page data-ds-theme="dark" data-ds-palette="iris" className="min-h-dvh bg-page text-body">
      <style href="studio-dark-root" precedence="default">
        {DARK_ROOT}
      </style>
      <StudioHeader />
      <main>
        <StudioHero />
        <StudioOffer />
        <StudioProcess />
        <StudioQuote />
        <StudioServices />
        <StudioWorks />
        <StudioInside />
        <StudioConnect />
        <StudioFaq />
        <StudioClosing />
      </main>
    </div>
  );
}
