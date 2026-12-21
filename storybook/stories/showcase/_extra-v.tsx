import { ArrowUpRight, Bell, CalendarDays, Inbox, Mail, MessageSquare, ShieldCheck, Sparkles, Users, Zap } from "lucide-react";
import { CaseStudyCard, FannedShots } from "@/components/ui/case-study-card";
import { DeviceFrame } from "@/components/ui/device-frame";
import { EclipseHorizon } from "@/components/ui/eclipse-horizon";
import { FlankCard, FlankShowcase } from "@/components/ui/flank-showcase";
import { IsoGrid } from "@/components/ui/iso-grid";
import { ShowcaseCard, ShowcasePanel, ShowcaseStrip } from "@/components/ui/showcase-strip";
import { PalettePoster } from "@/components/ui/swatch-list";
import { sheens } from "../../../packages/@ahmet/theme/tokens";
import { PRODUCT, WORKSPACE } from "./_data";
import { H2, SECTION } from "./_landing-extra";

/**
 * Tanıtım sayfası: Işıltı turu (10 Aralık 2026). Altı bölüm:
 *   1. "Pusula'nın İçinden": ışıltı degradeli dört panelde küçük ekranlar.
 *   2. "Telefonda da Yanında": ortada telefon, iki yanında özellik kartları.
 *   3. "Her Yerden Gelen Talep": izometrik kanal ağı (e-posta, sohbet, form).
 *   4. "Müşteri Hikayesi": Lidya Tekstil vaka kartı (ÖRNEK).
 *   5. "Gece Vardiyası": koyu gezegen ufku bandı.
 *   6. "Marka Renkleri": basın kiti yanında palet afişi.
 * Veriler ÖRNEK.
 */

function Screen({ title }: { title: string }) {
  return (
    <div className="grid gap-2.5 p-4 pt-10">
      <p className="text-base font-semibold text-strong">{title}</p>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="size-7 rounded-full bg-primary-wash" />
          <span className="h-2.5 flex-1 rounded-full bg-surface" />
        </div>
      ))}
    </div>
  );
}

export function IsiltiSections() {
  return (
    <>
      <section aria-labelledby="tanitim-ic-baslik" className={SECTION}>
        <h2 id="tanitim-ic-baslik" className={H2}>
          {PRODUCT.name}'nın İçinden
        </h2>
        <p className="mt-3 max-w-lg text-read text-body">Talep, onay, hatırlatma ve haftalık özet: her biri tek dokunuşluk küçük ekranlar.</p>
        <ShowcaseStrip label={`${PRODUCT.name} ekranları`} className="mt-10">
          <ShowcasePanel background="bg-sheen-lagoon" caption="Yeni Talep">
            <ShowcaseCard>
              <p className="flex items-center gap-2 text-base font-medium text-strong">
                <Inbox aria-hidden className="size-4 text-primary-ink" /> Yeni Talep
              </p>
              <p className="mt-1 text-base text-body">Otel Ege · 40 nevresim</p>
            </ShowcaseCard>
          </ShowcasePanel>
          <ShowcasePanel background="bg-sheen-ember" caption="Onay">
            <ShowcaseCard>
              <p className="text-small text-muted">İade Onayı</p>
              <p className="mt-1 text-title font-semibold text-strong">2.450 ₺</p>
              <span className="mt-3 block rounded-lg bg-cta py-2 text-center text-base font-medium text-on-brand">Onayla</span>
            </ShowcaseCard>
          </ShowcasePanel>
          <ShowcasePanel background="bg-sheen-dawn" ink="dark" caption="Hatırlatma">
            <ShowcaseCard>
              <p className="flex items-center gap-2 text-base font-medium text-strong">
                <Bell aria-hidden className="size-4 text-primary-ink" /> Yarın 10:00
              </p>
              <p className="mt-1 text-base text-body">Sevkiyatı müşteriye bildir.</p>
            </ShowcaseCard>
          </ShowcasePanel>
          <ShowcasePanel background="bg-sheen-mint" ink="dark" caption="Haftalık Özet">
            <ShowcaseCard>
              <p className="text-small text-muted">Bu Hafta</p>
              <p className="mt-1 text-title font-semibold text-strong">126 Talep</p>
              <p className="text-base text-body">%94'ü ilk gün yanıtlandı</p>
            </ShowcaseCard>
          </ShowcasePanel>
        </ShowcaseStrip>
      </section>

      <section aria-labelledby="tanitim-tel-baslik" className={SECTION}>
        <h2 id="tanitim-tel-baslik" className={`${H2} text-center`}>
          Telefonda da Yanında
        </h2>
        <FlankShowcase
          className="mt-12"
          glow
          label="Telefon uygulamasının özellikleri"
          media={
            <DeviceFrame size={240}>
              <Screen title="Gelen Kutusu" />
            </DeviceFrame>
          }
          left={
            <>
              <FlankCard icon={<Bell />} title="Anında Bildirim">
                Sana atanan talep düştüğü an cebinde.
              </FlankCard>
              <FlankCard icon={<Zap />} title="Tek Dokunuşla Yanıt">
                Hazır yanıtlar ve asistan taslağı tek dokunuşta.
              </FlankCard>
            </>
          }
          right={
            <>
              <FlankCard icon={<CalendarDays />} title="Vardiya Takvimi">
                Kim nöbette, kim izinde: ekibin haftası tek ekranda.
              </FlankCard>
              <FlankCard icon={<ShieldCheck />} title="Güvenli Oturum">
                Cihaz kaybolursa oturumu uzaktan kapat.
              </FlankCard>
            </>
          }
        />
      </section>

      <section aria-labelledby="tanitim-kanal-baslik" className={SECTION}>
        <h2 id="tanitim-kanal-baslik" className={`${H2} text-center`}>
          Her Yerden Gelen Talep Tek Kutuda
        </h2>
        <IsoGrid
          className="mt-8"
          label="E-posta, sohbet, form ve ekip kanalları tek gelen kutusuna akar"
          columns={6}
          rows={5}
          flow
          hub={{ icon: <Inbox />, label: PRODUCT.name, x: 3, y: 2 }}
          tiles={[
            { id: "mail", icon: <Mail />, x: 0, y: 0, label: "E-posta" },
            { id: "chat", icon: <MessageSquare />, x: 2, y: 0, label: "Canlı Sohbet", tone: "accent" },
            { id: "team", icon: <Users />, x: 5, y: 1, label: "Ekip Kanalı" },
            { id: "ai", icon: <Sparkles />, x: 1, y: 4, label: "Asistan" },
            { id: "cal", icon: <CalendarDays />, x: 5, y: 4, label: "Takvim", tone: "accent" },
          ]}
          badges={[
            { label: "Atandı", x: 16, y: 20 },
            { label: "Yanıtlandı", x: 78, y: 72 },
          ]}
        />
      </section>

      <section aria-labelledby="tanitim-vaka-baslik" className={SECTION}>
        <h2 id="tanitim-vaka-baslik" className={H2}>
          Müşteri Hikayesi
        </h2>
        <CaseStudyCard
          className="mt-10"
          sample
          as="h3"
          icon={<span className="grid size-14 place-items-center rounded-2xl bg-primary-wash text-lead font-semibold text-primary-ink">L</span>}
          name={WORKSPACE.name}
          result="İlk Yanıt Süresi 6 Saatten 40 Dakikaya"
          description={`${WORKSPACE.city}'de otel ve mağazalara ev tekstili satan ekip, e-posta ve telefonla gelen talepleri ${PRODUCT.name}'da tek kutuya topladı.`}
          metrics={[
            { stars: 4.8, value: "4,8", caption: "Ekip memnuniyeti" },
            { label: "Ekip", value: "6 kişi" },
            { label: "Aylık Talep", value: "520" },
          ]}
          action={
            <a href="#hikaye" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cta px-5 text-base font-medium text-on-brand shadow-cta">
              Hikayeyi Oku <ArrowUpRight aria-hidden className="size-4" />
            </a>
          }
          media={
            <FannedShots label={`${WORKSPACE.name} ekranları`}>
              <DeviceFrame size={200}>
                <Screen title="Gelen Kutusu" />
              </DeviceFrame>
              <DeviceFrame size={200}>
                <Screen title="Onaylar" />
              </DeviceFrame>
            </FannedShots>
          }
        />
      </section>

      <section aria-labelledby="tanitim-gece-baslik" className="pb-28">
        <EclipseHorizon rim="mid" contentClassName="pt-20 pb-48 sm:pb-60">
          <h2 id="tanitim-gece-baslik" className="text-display font-medium tracking-[-0.035em] text-balance sm:text-hero">
            Gece Vardiyası Hiç Uyumaz
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-lead opacity-80">Mesai bitince gelen talepler sabaha sıralanmış ve taslağı hazır bekler.</p>
        </EclipseHorizon>
      </section>

      <section aria-labelledby="tanitim-renk-baslik" className={`${SECTION} grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center`}>
        <div>
          <h2 id="tanitim-renk-baslik" className={H2}>
            Marka Renkleri
          </h2>
          <p className="mt-3 max-w-md text-read text-body">Afiş ve sosyal paylaşımlarda yalnız bu dört renk; koda dokununca kopyalanır.</p>
        </div>
        <PalettePoster
          background={sheens.lagoon.css}
          ink={sheens.lagoon.ink}
          eyebrow={`${PRODUCT.name} · Basın Kiti`}
          title={
            <>
              Lagün
              <br />
              Işıltısı
            </>
          }
          colors={sheens.lagoon.stops.map((value) => ({ value }))}
          className="mx-auto max-w-md"
        />
      </section>
    </>
  );
}
