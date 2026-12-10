import type { ReactNode } from "react";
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
  Rocket,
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
import { CaseStudyCard, FannedShots } from "@/components/ui/case-study-card";
import { DeviceFrame } from "@/components/ui/device-frame";
import { EclipseHorizon } from "@/components/ui/eclipse-horizon";
import { FlankCard, FlankShowcase } from "@/components/ui/flank-showcase";
import { IsoGrid } from "@/components/ui/iso-grid";
import { Marquee } from "@/components/ui/marquee";
import { ShowcaseCard, ShowcasePanel, ShowcaseStrip } from "@/components/ui/showcase-strip";
import { SiteFooter } from "@/components/ui/site-footer";
import { StatStrip } from "@/components/ui/stat-strip";
import { TrustLine } from "@/components/ui/trust-line";
import { cn } from "@/lib/utils";

/**
 * Gece Stüdyosu (Işıltı turu, 10 Aralık 2026): ürün yapan bir ekibin koyu
 * tanıtım sayfası. Yön `knowledge/design-directions.md` → `gece-studyo`.
 * Kurallar sayfada görünür: tek vurgu rengi bütün asıl eylemlerde, bölüm
 * başlığının ikinci satırı serif italik, teklif bandında gerçek tarih (sayaç
 * yok), doğrulanamayan sayı ve alıntı "ÖRNEK" künyeli. Stüdyo, uygulamalar ve
 * kişiler kurgusal.
 */

const BRAND = { name: "Kıvılcım", domain: "kivilcim.studio" } as const;
const SERIF = { fontFamily: "var(--font-serif-face), serif" } as const;
const WRAP = "mx-auto w-full max-w-[76rem] px-5 sm:px-8";
const SECTION = `${WRAP} py-20 sm:py-28`;
const CTA = "inline-flex min-h-11 items-center gap-2 rounded-xl bg-cta px-5 text-base font-medium text-on-brand shadow-cta transition-[filter] hover:brightness-110";
const CARD = "rounded-3xl bg-surface ring-1 ring-line-soft";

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

export function StudioHeader() {
  return (
    <>
      <a href="#teklif" className="block bg-cta px-4 py-2.5 text-center text-base font-medium text-on-brand">
        Lansman Desteği: 31 Aralık'a kadar imzalanan projelerde ilk ayın reklam bütçesi bizden <ArrowRight aria-hidden className="inline size-4" />
      </a>
      <header className="border-b border-line-soft">
        <nav aria-label="Ana Menü" className={cn(WRAP, "flex min-h-18 items-center justify-between gap-6 py-3")}>
          <span className="flex items-center gap-2 text-lead font-semibold tracking-tight text-strong">
            <Sparkles aria-hidden className="size-5 text-primary-ink" />
            {BRAND.name}
          </span>
          <ul role="list" className="hidden items-center gap-7 text-base text-body lg:flex">
            {["Nasıl Çalışır", "Hizmetler", "İşler", "SSS"].map((item) => (
              <li key={item}>
                <a href={`#${item}`} className="hover:text-strong">
                  {item}
                </a>
              </li>
            ))}
          </ul>
          <a href="#gorusme" className={cn(CTA, "max-sm:hidden")}>
            Görüşme Planla <ArrowUpRight aria-hidden className="size-4" />
          </a>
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
      <EclipseHorizon rim="low" contentClassName="pt-20 pb-56 sm:pt-28 sm:pb-72">
        <p className="mx-auto w-fit rounded-full px-3.5 py-1.5 text-base ring-1 ring-horizon-light/25">Mobil Uygulama Stüdyosu</p>
        <h1 id="gs-hero" className="mx-auto mt-6 max-w-3xl text-[clamp(2.5rem,6.4vw,4.25rem)] leading-[1.08] font-medium tracking-[-0.045em] text-balance">
          Uygulamanı Yapalım ve Para Kazandıralım
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lead opacity-80">Tasarım, geliştirme, ödeme duvarı ve büyüme bizde. Uygulama senin.</p>
        <a href="#gorusme" className={cn(CTA, "mt-8")}>
          Görüşme Planla <ArrowUpRight aria-hidden className="size-4" />
        </a>
      </EclipseHorizon>
      <div className={cn(WRAP, "-mt-10 pb-6 text-center")}>
        <p className="flex items-center justify-center gap-2 text-base text-body">
          Bu ekiple yayımlanan uygulamalardan birkaçı <Sample />
        </p>
        <Marquee label="Yayımlanan uygulamalar" duration={36} className="mt-6">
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
  { title: "Tasarla ve Kur", text: "Doğrulanan kapsamı cilalı ekranlara, ölçeklenen akışlara ve iOS ile Android'de yayına hazır koda çeviririz." },
  { title: "Yayımla ve Büyüt", text: "Mağaza başvurusunu, ilk geri bildirimi ve sonraki büyüme adımlarını birlikte planlarız." },
] as const;

export function StudioOffer() {
  return (
    <section id="teklif" aria-labelledby="gs-teklif" className={SECTION}>
      <TwoLine
        id="gs-teklif"
        eyebrow="Sınırlı Teklif · 31 Aralık'a Kadar"
        first="İlk Ayın Reklamı"
        second="bizden olsun."
        lead="31 Aralık'a kadar imzalanan projelerde geliştirme bedelinin %10'u kadar lansman bütçesini biz karşılıyoruz."
      />
      <dl className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-3">
        {[
          { value: "%10", label: "geliştirme bedelinden" },
          { value: "100.000 ₺", label: "en yüksek destek" },
          { value: "31 Aralık", label: "son imza günü" },
        ].map((item) => (
          <div key={item.label} className={cn(CARD, "flex flex-col-reverse items-center gap-2 px-6 py-8 text-center shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--primary)_28%,transparent),0_0_48px_-12px_color-mix(in_oklab,var(--primary)_45%,transparent)]")}>
            <dt className="text-base text-body">{item.label}</dt>
            <dd className="text-display font-medium tracking-tight text-strong">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function StudioProcess() {
  return (
    <section id="Nasıl Çalışır" aria-labelledby="gs-surec" className={SECTION}>
      <TwoLine id="gs-surec" eyebrow="Nasıl Çalışır" first="Dağınıklığı Atla" second="netlikle yayına çık." lead="Dağınık fikirden cilalı yayına götüren net bir sprint süreci." />
      <ol className="mt-14 grid gap-6 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className={cn(CARD, "relative px-6 pt-12 pb-7")}>
            <span aria-hidden className="absolute -top-4 left-1/2 grid size-8 -translate-x-1/2 place-items-center rounded-full bg-page text-base font-medium text-strong ring-1 ring-line">
              {index + 1}
            </span>
            <div aria-hidden className="mb-8 grid h-32 place-items-center rounded-2xl bg-surface-sunken text-muted [&_svg]:size-10">
              {[<Target key="t" />, <PenTool key="p" />, <Rocket key="r" />][index]}
            </div>
            <h3 className="text-lead font-medium text-strong">
              <span className="sr-only">Adım {index + 1}: </span>
              {step.title}
            </h3>
            <p className="mt-2 text-base text-body">{step.text}</p>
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
            { value: "45+", label: "Desteklenen kurucu" },
            { value: "12 M ₺", label: "Etkilenen gelir" },
            { value: "5 gün", label: "Ortalama sprint" },
            { value: "112", label: "Yayımlanan uygulama" },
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
      <TwoLine id="gs-hizmet" eyebrow="Hizmetler" first="Uygulamana Gereken Her Şey" second="fikirden yayına kadar." />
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
              Sade, keskin ve dönüşüme odaklı premium ekranlar tasarlarız.
            </FlankCard>
            <FlankCard icon={<Braces />} title="iOS ve Android">
              Büyümeye dayanıklı, yayına hazır uygulamalar kurarız.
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

function Screen({ title, rows = 3 }: { title: string; rows?: number }) {
  return (
    <div className="grid gap-3 p-4 pt-10">
      <p className="text-base font-semibold text-strong">{title}</p>
      <div className="h-24 rounded-xl bg-primary-wash" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="size-8 rounded-lg bg-surface" />
          <span className="h-2.5 flex-1 rounded-full bg-surface" />
        </div>
      ))}
    </div>
  );
}

const WORKS = [
  {
    icon: <ScanLine />,
    name: "Kartlık",
    result: "Aylık 900 Bin ₺ Yinelenen Gelir",
    description: "Spor kartlarını tarayıp tanıyan, değerini izleyen ve koleksiyonu düzenleyen uygulamayı sıfırdan tasarlayıp kurduk; büyümede hâlâ birlikteyiz.",
    metrics: [
      { stars: 4.6, value: "4,6", caption: "App Store" },
      { stars: 4.0, value: "4,0", caption: "Google Play" },
      { label: "Yaş", value: "4+" },
      { label: "Değerlendirme", value: "10 B+" },
    ],
    screens: ["Koleksiyonum", "Tara", "Değer"],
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
    screens: ["Akış", "İlanlar", "Sohbet"],
  },
] as const;

export function StudioWorks() {
  return (
    <section id="İşler" aria-labelledby="gs-isler" className={SECTION}>
      <TwoLine id="gs-isler" eyebrow="Seçilmiş İşler" first="Söz Değil" second="kanıt." lead="Farklı pazarlarda kurucularla tasarladığımız, kurduğumuz ve büyüttüğümüz ürünlerden bir seçki." />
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
              <a href={`#${work.name}`} className={CTA}>
                {work.name} Uygulamasını İncele <ArrowUpRight aria-hidden className="size-4" />
              </a>
            }
            media={
              <FannedShots label={`${work.name} ekranları`}>
                {work.screens.map((s) => (
                  <DeviceFrame key={s} size={210} tone="light">
                    <Screen title={s} />
                  </DeviceFrame>
                ))}
              </FannedShots>
            }
          />
        ))}
      </div>
    </section>
  );
}

/* ── Bağlantılar ve uygulamanın içi ────────────────────────────────────── */

export function StudioConnect() {
  return (
    <section aria-labelledby="gs-bag" className={SECTION}>
      <TwoLine id="gs-bag" eyebrow="Entegrasyonlar" first="Mağazadan Ödemeye" second="hepsi bağlı gelir." lead="Mağaza, ödeme, analitik ve bildirim servisleri ilk sürümde kurulu ve test edilmiş olur." />
      <IsoGrid
        className="mt-10"
        label="Uygulamanın bağlandığı servisler"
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
      <TwoLine id="gs-ic" eyebrow="Uygulamanın İçinden" first="Kazandıran Ekranlar" second="ilk günden hazır." />
      <ShowcaseStrip label="Hazır gelen ekranlar" className="mt-14">
        <ShowcasePanel background="bg-sheen-ember" caption="Ödeme Duvarı">
          <ShowcaseCard>
            <p className="text-small text-muted">Yıllık Plan</p>
            <p className="mt-1 text-title font-semibold text-strong">899 ₺</p>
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
              <Bell aria-hidden className="size-4 text-primary-ink" /> Serin 7 Gün Oldu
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
  ["Lansman desteği nedir?", "31 Aralık'a kadar imzalanan projelerde geliştirme bedelinin %10'u kadar ilk ay reklam bütçesini biz karşılarız; üst sınır 100.000 ₺."],
  ["Küçük bir ilk sürüm de yapıyor musunuz?", "Evet. Çoğu proje tek bir ana akışı olan, iki-üç haftada yayımlanan bir sürümle başlar."],
  ["Var olan uygulamayı iyileştirebilir misiniz?", "Tasarım denetimi, ödeme duvarı ve karşılama akışı gibi tek bir alandan başlayabiliriz."],
  ["Yayından sonra ne oluyor?", "Ürün iyileştirmesi, yeni özellik, büyüme deneyleri ve mağaza dönüşümü için birlikte çalışmaya devam ederiz."],
] as const;

export function StudioFaq() {
  return (
    <section id="SSS" aria-labelledby="gs-sss" className={cn(SECTION, "max-w-3xl")}>
      <TwoLine id="gs-sss" eyebrow="Sık Sorulan Sorular" first="Merak Edilenler" second="cevaplarıyla." />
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
          Aklında Bir Uygulama mı Var
          <br />
          <em className="font-normal italic" style={SERIF}>
            büyümeye hazır ürüne çevirelim.
          </em>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lead text-body">Kısa bir tanışma görüşmesinde fikrini nasıl şekillendirip yayımlayacağımızı konuşalım.</p>
        <a href="#takvim" className={cn(CTA, "mt-8")}>
          Görüşme Planla <ArrowUpRight aria-hidden className="size-4" />
        </a>
        <TrustLine className="mt-4" icon={null} items={["Hızlı sprintler", "Kıdemli ekip", "Büyümeye odaklı yayın"]} />
      </section>
      <SiteFooter
        idPrefix="gs-ft"
        brand={
          <span className="flex items-center gap-2 text-lead font-semibold text-strong">
            <Sparkles aria-hidden className="size-5 text-primary-ink" />
            {BRAND.name}
          </span>
        }
        tagline="Mobil tasarım, geliştirme, yayın ve büyüme üzerine kurucu notları; ayda bir e-posta."
        columns={[
          { title: BRAND.name, links: ["Nasıl Çalışır", "Hizmetler", "İşler"].map((label) => ({ label, href: `#${label}` })) },
          { title: "Bilgi", links: ["SSS", "Hakkımızda", "İletişim"].map((label) => ({ label, href: `#${label}` })) },
        ]}
        legal={`© 2026 ${BRAND.name} Stüdyo`}
      />
    </>
  );
}
