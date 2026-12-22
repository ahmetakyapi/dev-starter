"use client";

import { CalendarDays, Inbox, Link2, Pencil, Reply, Sparkles, Users } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import { Avatar } from "@/components/ui/avatar";
import { CaseStudyCard, FannedShots } from "@/components/ui/case-study-card";
import { DeviceFrame } from "@/components/ui/device-frame";
import { BentoGrid, FeatureTile } from "@/components/ui/feature-tile";
import { Kbd } from "@/components/ui/kbd";
import { MarkAnnotate } from "@/components/ui/mark-annotate";
import { StatStrip } from "@/components/ui/stat-strip";
import { StatusIcon } from "@/components/ui/status-icon";
import { StepRail } from "@/components/ui/step-rail";
import { StoryCard, StoryGrid } from "@/components/ui/story-card";
import { ToneText } from "@/components/ui/tone-text";
import { TrustLine } from "@/components/ui/trust-line";
import { DELAYED, EVENTS, OPEN_TICKETS, PRODUCT, TEAM, WORKSPACE, clock, customer, num, pct, periodStats, shortDate } from "./_data";
import { PhoneInbox, PhoneOrders } from "./_landing-stage";

/**
 * Pusula tanıtım sayfasının bölümleri, Sakin Akış dilinde (27 Kasım 2026;
 * yön: knowledge/design-directions.md → sakin-akis). Kural: kart gri kuyu +
 * beyaz karo, gölge yerine kıl halka, hiyerarşi tonla (güçlü / soluk),
 * renk yalnız bilgi taşır, başlıklar Title Case ve virgülsüz. Rakamlar elle
 * yazılmaz, Pusula verisinden türetilir (guides/08 → veri dürüstlüğü);
 * müşteri sözleri örnek veridir ve "ÖRNEK" künyelidir.
 * 22 Aralık 2026: vaka, sayı şeridi ve sözler tek "kanıt" bölümünde;
 * kısayollar özelliklerin, kurulum adımları kapanışın içinde.
 */

export const SECTION = "mx-auto max-w-6xl px-4 pb-28 sm:px-6";
export const H2 = "font-display text-heading font-semibold tracking-[-0.03em] text-strong sm:text-display";
export const TRUST = ["Kart gerekmez", "2 dakikada kurulum", "Verini istediğin an dışa aktar"];
const TILE = "rounded-xl bg-overlay p-3 ring-1 ring-line-soft";

/** Kanıt: tek müşteri vakası, onun kendi sayıları ve ekipten iki söz (ÖRNEK). Sayılar Pusula verisinden türer. */
const YEAR = periodStats("yil").quality;
export const MONTH = periodStats("ay").quality;

export function ProofSection() {
  const [support, operations] = [TEAM[1], TEAM[4]];
  return (
    <section id="tanitim-hikaye" aria-labelledby="tanitim-hikaye-baslik" className={`${SECTION} scroll-mt-24`}>
      <Reveal className="max-w-2xl">
        <ToneText as="h2" className={H2}>
          <span id="tanitim-hikaye-baslik">
            Altı Kişilik Ekip <ToneText.Soft>Tek Gelen Kutusu</ToneText.Soft>
          </span>
        </ToneText>
      </Reveal>
      <Reveal delay={0.08} className="mt-8 grid gap-3 sm:gap-4">
        <CaseStudyCard
          sample
          as="h3"
          className="rounded-[1.75rem]"
          icon={<span className="grid place-items-center bg-primary-wash text-title font-semibold text-primary-ink">L</span>}
          name={WORKSPACE.name}
          result={`Talepler Ortalama ${MONTH.avgFirst} Dakikada Yanıtlanıyor`}
          description={`${WORKSPACE.city}'de otel ve mağazalara ev tekstili satan ekip, e-posta, telefon ve sohbetten gelen talepleri ${PRODUCT.name}'da tek kutuya topladı.`}
          action={
            <StatStrip
              numberClassName="font-medium"
              className="w-full border-t border-line-soft pt-8 [&>div:first-child]:pl-0 max-sm:grid-cols-3 max-sm:[&>div]:justify-end max-sm:[&>div]:px-1 max-sm:[&_dd]:text-title max-sm:[&_dt]:text-small"
              items={[
                { value: num.format(YEAR.resolved), label: "çözülen talep, son 12 ay" },
                { value: `${MONTH.avgFirst} dk`, label: "ortalama ilk yanıt, son 30 gün" },
                { value: `%${pct(YEAR.satisfied, YEAR.resolved, 0)}`, label: "memnun kapanan talep" },
              ]}
            />
          }
          media={
            <FannedShots>
              <DeviceFrame size={210}>
                <PhoneInbox />
              </DeviceFrame>
              <DeviceFrame size={210}>
                <PhoneOrders />
              </DeviceFrame>
            </FannedShots>
          }
        />
        <StoryGrid>
          <StoryCard sample tone="plain" className="min-h-56" logo="Destek" quote="Talepler artık kaybolmuyor; her yanıtın bir sahibi ve bir saati var." author={{ name: support.name, role: support.role, avatar: <Avatar name={support.name} size="sm" /> }} />
          <StoryCard sample tone="plain" className="min-h-56" logo="Teslimat" quote="Teslimat ve görüşme aynı takvimde; birbirimizi aramıyoruz." author={{ name: operations.name, role: operations.role, avatar: <Avatar name={operations.name} size="sm" /> }} />
        </StoryGrid>
      </Reveal>
    </section>
  );
}

/** Özellikler: dört sakin karo (gri kuyu), içinde beyaz karoda gerçek Pusula verisi; altında üç kısayol. */
export function FeaturesSection() {
  const tickets = OPEN_TICKETS.slice(0, 3);
  const events = EVENTS.slice(0, 3);
  return (
    <section id="tanitim-ozellik" aria-labelledby="tanitim-ozellik-baslik" className={`${SECTION} scroll-mt-24`}>
      <Reveal className="max-w-2xl">
        <ToneText as="h2" className={H2}>
          <span id="tanitim-ozellik-baslik">
            Bütün İş <ToneText.Soft>Tek Şeritte Toplanır</ToneText.Soft>
          </span>
        </ToneText>
      </Reveal>
      <Reveal delay={0.08} className="mt-8">
        <BentoGrid>
          <FeatureTile
            tone="light"
            mediaAlign="center"
            title="Gelen Kutusu"
            description="Talepler önceliğe göre sıralanır; müşterisi her satırda görünür."
            media={
              <ul className={`grid w-full gap-2.5 ${TILE}`}>
                {tickets.map((t) => (
                  <li key={t.id} className="flex items-center gap-2.5">
                    <Inbox aria-hidden className="size-4 shrink-0 text-muted" />
                    <span className="min-w-0">
                      <span className="block truncate text-small font-medium text-strong">{t.subject}</span>
                      <span className="block truncate text-micro text-muted">
                        {t.id} · {customer(t.customerId).name}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            }
          />
          <FeatureTile
            tone="light"
            mediaAlign="center"
            title="Takvim"
            description="Teslimat, görüşme ve numune aynı ajandada; çakışanlar yan yana durur."
            media={
              <ul className={`grid w-full gap-3 ${TILE}`}>
                {events.map((e, i) => (
                  <li key={e.id} className="grid grid-cols-[auto_3.5rem_minmax(0,1fr)_auto] items-center gap-2.5 text-small text-strong">
                    <span aria-hidden className={`h-4 w-0.5 rounded-full ${["bg-chart-1", "bg-chart-4", "bg-chart-2"][i]}`} />
                    <span className="text-muted tabular-nums">{shortDate.format(e.date)}</span>
                    <span className="truncate font-medium">{e.title}</span>
                    <span className="text-muted tabular-nums">{clock.format(e.date)}</span>
                  </li>
                ))}
              </ul>
            }
          />
          <FeatureTile
            tone="light"
            mediaAlign="center"
            title="Görevler"
            description="Talepten doğan iş, sahibi ve son tarihiyle listeye düşer."
            media={
              <ul className={`grid w-full gap-3 ${TILE}`}>
                {FEATURE_TASKS.map((t) => (
                  <li key={t.title} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5 text-small text-strong">
                    <StatusIcon status={t.status} size={14} />
                    <span className="truncate font-medium">{t.title}</span>
                    <span className="text-muted">{t.owner}</span>
                  </li>
                ))}
              </ul>
            }
          />
          <FeatureTile
            tone="light"
            mediaAlign="center"
            title="Asistan"
            description="Geciken sipariş için müşteriye yanıt taslağı yazar; göndermeden önce sen okursun."
            media={
              <div className={`grid w-full gap-1.5 ${TILE}`}>
                <p className="flex items-center gap-2 text-small font-medium text-strong">
                  <Sparkles aria-hidden className="size-4 shrink-0 text-primary-ink" />
                  <span className="truncate">Taslak Hazır: {customer(DELAYED[0].customerId).name}</span>
                </p>
                <p className="text-small text-body">Merhaba, gecikme için özür dileriz. Koliniz yarın dağıtıma çıkıyor.</p>
              </div>
            }
          />
        </BentoGrid>
      </Reveal>

      <div id="tanitim-kisayol" className="scroll-mt-24">
      <Reveal className="mt-3 grid gap-5 rounded-2xl bg-surface p-6 ring-1 ring-line-soft sm:mt-4 sm:p-7 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center lg:gap-12">
        <h3 className="text-title font-medium text-strong">
          Fareye <MarkAnnotate type="underline">Uzanmadan</MarkAnnotate>
        </h3>
        <ul className="grid gap-4 sm:grid-cols-3">
          {SHORTCUTS.map((k) => (
            <li key={k.label} className="flex items-center gap-3">
              <span className="flex shrink-0 gap-1">
                {k.keys.map((key) => (
                  <Kbd key={key} aria-hidden>
                    {key}
                  </Kbd>
                ))}
              </span>
              <span className="text-base text-body">
                <span className="sr-only">{k.label}: </span>
                {k.text}
              </span>
            </li>
          ))}
        </ul>
      </Reveal>
      </div>
    </section>
  );
}

const FEATURE_TASKS = [
  { title: "Atlas teklif tablosu", owner: TEAM[2].name, status: "progress" },
  { title: "Lavanta kartelası", owner: TEAM[3].name, status: "todo" },
  { title: "Kış fiyat listesi", owner: TEAM[2].name, status: "todo" },
] as const;

const SHORTCUTS = [
  { keys: ["⌘", "K"], label: "Command K", text: "Talep ya da müşteri ara" },
  { keys: ["⌥", "→"], label: "Option sağ ok", text: "Sonraki pencere" },
  { keys: ["⌘", "Z"], label: "Command Z", text: "Son işlemi geri al" },
];

/** Sık sorulanlar: kuyu içinde akordeon; Ctrl+F kapalı yanıtı da bulur. */
export function FaqSection() {
  const faq: [string, string][] = [
    ["Kurulum Ne Kadar Sürer?", "E-posta ve web formunu bağlamak yaklaşık 2 dakika sürer; ekip aynı gün gelen kutusuna girer."],
    ["Verilerim Kimde Kalır?", "Talepler ve müşteriler senin hesabında; istediğin an CSV ya da JSON olarak dışa aktarırsın."],
    ["Asistan Benim Yerime Gönderir mi?", "Hayır. Asistan taslak yazar ve önerir; gönderme ve onay kararı her zaman insanda."],
    ["Ekip Büyüyünce Ne Olur?", "Yeni kişiyi eklersin, rolünü ve kuyruğunu seçersin; ücret kişi başınadır."],
  ];
  return (
    <section id="tanitim-sss" aria-labelledby="tanitim-sss-baslik" className={`${SECTION} grid scroll-mt-24 gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
      <Reveal>
        <h2 id="tanitim-sss-baslik" className={H2}>
          Aklındaki Sorular
        </h2>
      </Reveal>
      <Accordion variant="well">
        {faq.map(([q, a], i) => (
          <AccordionItem key={q} title={q} defaultOpen={i === 0} exclusive="tanitim-sss">
            <p className="pb-3 text-base text-body">{a}</p>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

/** Kapanış: solda söz ve sayfanın tek eylemi, sağda eylemden sonra ne olacağı (beş kurulum adımı). */
export function ClosingSection({ action }: { action: ReactNode }) {
  return (
    <section aria-labelledby="tanitim-kapanis-baslik" className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
      <Reveal className="grid gap-12 rounded-[1.75rem] bg-surface px-6 py-12 ring-1 ring-line-soft sm:px-12 sm:py-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-center">
        <div className="grid justify-items-start gap-6">
          <ToneText as="h2" className="font-display text-display font-semibold tracking-[-0.04em] text-balance text-strong sm:text-hero">
            <span id="tanitim-kapanis-baslik">
              İlk Talebi <ToneText.Soft>Bugün Yanıtla</ToneText.Soft>
            </span>
          </ToneText>
          <p className="max-w-md text-lead text-body">Çalışma alanını aç, kanalını bağla; ilk yanıtı hazır bir şablonla yaz.</p>
          {action}
          <TrustLine items={TRUST} align="start" className="max-w-none text-base text-body" />
        </div>
        <StepRail
          tone="light"
          aria-label="Pusula kurulum adımları"
          steps={[
            { icon: <Pencil />, title: "Kaydol", description: "Çalışma alanını aç." },
            { icon: <Link2 />, title: "Kanalları Bağla", description: "E-posta, telefon ve web formu." },
            { icon: <Reply />, title: "İlk Talebi Yanıtla", description: "Şablonlardan başla." },
            { icon: <CalendarDays />, title: "Takvime İşle", description: "Teslimat ve görüşmeler." },
            { icon: <Users />, title: "Ekibi Ekle", description: "Rol ver, kuyruğu paylaş." },
          ]}
        />
      </Reveal>
    </section>
  );
}
