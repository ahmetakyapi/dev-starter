"use client";

import "./pusula.css";
import { ArrowRight, CalendarDays, Compass, Inbox, ListChecks, Sparkles } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { AppWindow, WindowStrip } from "@/components/ui/app-window";
import { AskAiRow } from "@/components/ui/ask-ai-row";
import { BlurIn } from "@/components/ui/blur-in";
import { Button } from "@/components/ui/Button";
import { CornerLabel } from "@/components/ui/corner-label";
import { Dock } from "@/components/ui/dock";
import { DockingNav } from "@/components/ui/docking-nav";
import { DuotoneImage } from "@/components/ui/duotone-image";
import { HandCallout } from "@/components/ui/hand-callout";
import { RulerToc } from "@/components/ui/ruler-toc";
import { ShotCard } from "@/components/ui/shot-card";
import { SiteFooter } from "@/components/ui/site-footer";
import { StatusIcon } from "@/components/ui/status-icon";
import { TrustLine } from "@/components/ui/trust-line";
import { BRIDGE } from "../set-u/_scenes";
import { cn } from "@/lib/utils";
import { EVENTS, OPEN_TICKETS, PRODUCT, customer, shortDate } from "./_data";
import { SergiSection } from "./_extra-q";
import { FlowsSection, NightSection } from "./_extra-s";
import { ResourcesSection } from "./_extra-u";
import { InsideSection } from "./_extra-v";
import { ClosingSection, FaqSection, FeaturesSection, H2, MONTH, ProofSection, SECTION, TRUST } from "./_landing-extra";
import { InboxScene } from "./_landing-stage";
import { GorunumSection } from "./_landing-view";

/**
 * Pusula'nın tanıtım sayfası (oturum açmamış ziyaretçi), Sakin Akış dilinde
 * (27 Kasım 2026, sahibinin isteği: "her ekran her sayfa yeni tasarım diline
 * uygun olsun"; yön: knowledge/design-directions.md → sakin-akis).
 *
 * Akış (22 Aralık 2026, 26 bölümden 12'ye indi): söz ve canlı ekran, demo,
 * kanıt (vaka + sayılar), nasıl çalışır, özellikler, ürünün içi, gece akışı,
 * hazır akışlar, kişiselleştir, kaynaklar, SSS, kapanış. Yan yana duran aynı
 * türden bölümler sekmede birleşti; kapanış kurulum adımlarını taşır.
 *
 * TEK EYLEM: "Ücretsiz Dene" (`TryButton`), baştan sona aynı ad ve aynı vurgu
 * renginde hap. "Giriş Yap" ve "Demoyu Gör" çerçeveli; bölümlerde dolgulu buton yok.
 */

/** Long page: the ruler at the left edge says where the reader is. Only where the page margin leaves room for it. */
const RULER = [
  { id: "tanitim-giris", label: "Giriş" },
  { id: "tanitim-demo", label: "Demo" },
  { id: "tanitim-hikaye", label: "Müşteri Hikayesi" },
  { id: "tanitim-ozellik", label: "Özellikler" },
  { id: "tanitim-akis", label: "Hazır Akışlar" },
  { id: "tanitim-gorunum", label: "Kişiselleştir" },
  { id: "tanitim-kaynak", label: "Kaynaklar" },
  { id: "tanitim-sss", label: "SSS" },
] as const;

type WindowId = "gelen" | "takvim" | "gorevler" | "asistan";

const WINDOWS: readonly { id: WindowId; label: string; icon: typeof Inbox }[] = [
  { id: "gelen", label: "Gelen Kutusu", icon: Inbox },
  { id: "takvim", label: "Takvim", icon: CalendarDays },
  { id: "gorevler", label: "Görevler", icon: ListChecks },
  { id: "asistan", label: "Asistan", icon: Sparkles },
];

/** Kahramanın ekranı iki boyda: geniş masaüstü karesi telefonda okunmaz, orada dar düzen çizilir. */
const SCREENS = [
  { compact: false, fit: 1040, className: "max-sm:hidden" },
  { compact: true, fit: 340, className: "sm:hidden" },
] as const;

const PILL = "inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-base font-medium transition-[translate,scale,background-color] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-line-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page";

/** Sayfanın tek birincil eylemi: ortak `Button`, uygulama kabuğundaki vurgu renginde hap; kahramanda ve kapanışta aynı ad, renk ve boy. */
function TryButton({ onClick }: { onClick: () => void }) {
  return (
    <Button onClick={onClick} className="min-h-12 rounded-full px-6 shadow-none">
      Ücretsiz Dene <ArrowRight aria-hidden />
    </Button>
  );
}

export function TanitimPage({ onSignIn, onTry = onSignIn }: { onSignIn: () => void; /** "Ücretsiz Dene": a newcomer has no account to pick. */ onTry?: () => void }) {
  const [focus, setFocus] = useState<WindowId>("gelen");
  const tickets = OPEN_TICKETS.slice(0, 3);
  const events = EVENTS.slice(0, 5);
  // Dar ekranda şerit taşar: seçilen pencere başa gelir, yoksa raftaki seçim görünmezdi.
  const windowClass = (id: WindowId) => cn("w-72 lg:w-auto lg:flex-1", id === focus && "max-lg:order-first");

  return (
    <div className="min-h-dvh bg-page text-body">
      <DockingNav
        yieldTo="#tanitim-alt"
        brand={
          <span className="flex items-center gap-2 text-read font-semibold tracking-tight text-strong">
            <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-strong text-page">
              <Compass className="size-4" />
            </span>
            {PRODUCT.name}
          </span>
        }
        links={[
          { href: "#tanitim-demo", label: "Demo" },
          { href: "#tanitim-ozellik", label: "Özellikler" },
          { href: "#tanitim-akis", label: "Akışlar" },
          { href: "#tanitim-sss", label: "SSS" },
        ]}
        action={
          <button type="button" onClick={onSignIn} className="hidden min-h-11 items-center rounded-full px-4 text-small font-medium text-strong ring-1 ring-line ring-inset transition-colors hover:bg-surface md:inline-flex pointer-fine:min-h-9 pointer-coarse:min-h-11 pointer-coarse:min-w-11">
            Giriş Yap
          </button>
        }
      />

      <RulerToc sections={RULER} label="Bu Sayfada" className="max-xl:hidden" />

      <main>
        {/* Kahraman: beyaz sayfa, iki tonlu büyük başlık, vurgu renginde hap eylem; altında geniş vitrin. */}
        <section id="tanitim-giris" className="mx-auto grid max-w-6xl grid-cols-1 gap-14 px-4 pt-32 pb-24 sm:px-6 sm:pt-40">
          <div className="mx-auto grid max-w-4xl justify-items-center gap-7 text-center">
            <CornerLabel>Pusula · Destek Masası</CornerLabel>
            <BlurIn as="h1" by="block" className="font-display text-[clamp(2.5rem,7vw,5.25rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance text-strong">
              Talepleri Kaybetmeden{" "}
              <br className="max-sm:hidden" />
              <span className="text-muted">Yanıtla</span>
            </BlurIn>
            <p className="max-w-xl text-[clamp(1.0625rem,1.6vw,1.25rem)] leading-[1.6] text-body text-pretty">
              Destek, satış, görev ve takvim tek şeritte. Yeni talep açık işin yanına gelir; asistan taslağı yazar, gönderme kararı sende kalır.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <TryButton onClick={onTry} />
              <a href="#tanitim-demo" className={`${PILL} bg-surface text-strong ring-1 ring-inset ring-line hover:bg-surface-raised`}>
                Demoyu Gör
              </a>
            </div>
            <TrustLine items={TRUST} className="max-w-none text-base max-sm:[&_svg]:hidden" />
            {/* Telefonda üst çubuk yalnız logo + menü: giriş buraya iner. */}
            <p className="-my-3 text-base text-body md:hidden">
              Hesabın var mı?{" "}
              <button type="button" onClick={onSignIn} className="min-h-11 rounded-md px-1 font-medium text-strong underline underline-offset-4 active:opacity-70 focus-visible:outline-2 focus-visible:outline-line-focus">
                Giriş Yap
              </button>
            </p>
          </div>

          <div className="relative">
            {SCREENS.map(({ compact, fit, className }) => (
              <ShotCard
                key={fit}
                className={className}
                title="Gelen Kutusu"
                description="Sıradaki talep seçilir, asistan yanıtı yazar; gönderilince satır Yanıtlandı olur ve sayaç düşer."
                titleAs="h2"
                fit={fit}
                inset={0.04}
                tone="surface"
              >
                <InboxScene compact={compact} />
              </ShotCard>
            ))}
            {/* Yüzen bildirim kuyunun üst kenarına oturur; sayfa genişliğini aşmaz, dar ekranda gizli. */}
            <div aria-hidden inert className="pointer-events-none absolute inset-x-0 top-0 hidden lg:block">
              <div className="absolute -top-6 right-10 flex items-center gap-2 rounded-2xl bg-overlay px-4 py-3 text-base text-strong shadow-floating ring-1 ring-line">
                <StatusIcon status="done" /> Ortalama İlk Yanıt {MONTH.avgFirst} dk
              </div>
            </div>
          </div>
        </section>

        <section id="tanitim-demo" aria-labelledby="tanitim-demo-baslik" className={`${SECTION} scroll-mt-24`}>
          <div className="max-w-2xl">
            <h2 id="tanitim-demo-baslik" className={H2}>
              Bir Gün Tek Şeritte
            </h2>
            <p className="mt-3 text-read text-body">Alttaki raftan bir uygulama seç; penceresi şeritte öne gelir.</p>
          </div>

          <Reveal delay={0.08} className="relative">
            <div className="mt-8 rounded-[1.75rem] bg-surface p-3 ring-1 ring-line-soft sm:p-6">
              <WindowStrip role="img" aria-label={`Pusula pencereleri, odakta ${WINDOWS.find((w) => w.id === focus)?.label}`} className="h-60 gap-3 p-1 lg:[mask-image:none]">
                <AppWindow title="Gelen Kutusu" icon={<Inbox />} focused={focus === "gelen"} className={windowClass("gelen")}>
                  <ul className="divide-y divide-line-soft">
                    {tickets.map((t) => (
                      <li key={t.id} className="px-3 py-2.5">
                        <p className="truncate text-small font-medium text-strong">{t.subject}</p>
                        <p className="truncate text-micro text-muted">
                          {t.id} · {customer(t.customerId).name}
                        </p>
                      </li>
                    ))}
                  </ul>
                </AppWindow>
                <AppWindow title="Takvim" icon={<CalendarDays />} focused={focus === "takvim"} className={windowClass("takvim")}>
                  <ul className="grid gap-3 p-3.5">
                    {events.map((e, i) => (
                      <li key={e.id} className="grid grid-cols-[auto_3rem_minmax(0,1fr)] items-center gap-2 text-small">
                        <span aria-hidden className={`h-4 w-0.5 rounded-full ${["bg-chart-1", "bg-chart-4", "bg-chart-2"][i % 3]}`} />
                        <span className="text-muted tabular-nums">{shortDate.format(e.date)}</span>
                        <span className="truncate font-medium text-strong">{e.title}</span>
                      </li>
                    ))}
                  </ul>
                </AppWindow>
                <AppWindow title="Görevler" icon={<ListChecks />} focused={focus === "gorevler"} className={windowClass("gorevler")}>
                  <ul className="grid gap-3 p-3.5 text-small font-medium text-strong">
                    {["Atlas Teklif Tablosu", "Lavanta Kartelası", "Kış Fiyat Listesi", "Eksik Ürün Gönderimi", "Bayi Görüşmesi Notları"].map((t, i) => (
                      <li key={t} className="flex items-center gap-2">
                        <StatusIcon status={i === 0 ? "progress" : "todo"} size={14} /> <span className="truncate">{t}</span>
                      </li>
                    ))}
                  </ul>
                </AppWindow>
                <AppWindow title="Asistan" icon={<Sparkles />} focused={focus === "asistan"} className={windowClass("asistan")}>
                  <div className="grid gap-2.5 p-3.5 text-small">
                    <p className="font-medium text-strong">Taslak Hazır: {customer(tickets[0].customerId).name}</p>
                    <p className="rounded-lg bg-surface p-2.5 text-body">Merhaba, gecikme için özür dileriz. Koliniz yarın dağıtıma çıkıyor.</p>
                    <p className="text-muted">Göndermeden önce oku.</p>
                  </div>
                </AppWindow>
              </WindowStrip>
              <div className="mt-6 flex justify-center pointer-coarse:[&_button]:min-h-11 pointer-coarse:[&_button]:min-w-11">
                <Dock
                  label="Pusula Uygulamaları"
                  onSelect={(id) => setFocus(id as WindowId)}
                  items={WINDOWS.map((w) => {
                    const Icon = w.icon;
                    return { id: w.id, label: w.label, icon: <Icon className="text-body" />, active: w.id === focus };
                  })}
                />
              </div>
            </div>
            {/* Not seçilecek yeri gösterir; tek el yazısı, sayfada başka yok. */}
            <HandCallout direction="up-left" delay={500} className="absolute bottom-4 left-[calc(50%+7.5rem)] hidden sm:flex">
              buradan seç
            </HandCallout>
          </Reveal>
        </section>

        <ProofSection />
        <SergiSection />
        <FeaturesSection />
        <InsideSection />
        <NightSection />
        <FlowsSection />
        <GorunumSection />
        <ResourcesSection />
        <FaqSection />
        <ClosingSection action={<TryButton onClick={onTry} />} />
      </main>

      <div id="tanitim-alt">
        <SiteFooter
          className="pointer-coarse:[&_nav_a]:min-h-11 pointer-coarse:[&_nav_a]:min-w-11"
          brand={
            <span className="flex items-center gap-2 text-read font-semibold text-strong">
              <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-strong text-page">
                <Compass className="size-4" />
              </span>
              {PRODUCT.name}
            </span>
          }
          tagline="Destek, satış, görev ve takvim tek şeritte."
          columns={[
            { title: "Ürün", links: [{ label: "Demo", href: "#tanitim-demo" }, { label: "Özellikler", href: "#tanitim-ozellik" }, { label: "Kısayollar", href: "#tanitim-kisayol" }] },
            { title: "Başla", links: [{ label: "Hazır Akışlar", href: "#tanitim-akis" }, { label: "Kişiselleştir", href: "#tanitim-gorunum" }, { label: "Müşteri Hikayesi", href: "#tanitim-hikaye" }] },
            { title: "Destek", links: [{ label: "Kaynaklar", href: "#tanitim-kaynak" }, { label: "SSS", href: "#tanitim-sss" }] },
          ]}
          extra={<AskAiRow subject={PRODUCT.name} url={`https://${PRODUCT.domain}`} />}
          legal={`© 2026 ${PRODUCT.name}`}
          credit="Denizli'de kuruldu"
          scene={<DuotoneImage src={BRIDGE} alt="" colors={{ shadow: "var(--color-primary)", highlight: "var(--color-page)" }} engrave contrast={1.3} imgClassName="object-bottom" />}
          sceneHeight="md"
        />
      </div>
    </div>
  );
}
