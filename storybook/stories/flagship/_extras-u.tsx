import { Mail, Rss } from "lucide-react";
import { AskAiRow } from "@/components/ui/ask-ai-row";
import { DuotoneImage } from "@/components/ui/duotone-image";
import { FramedHero } from "@/components/ui/framed-hero";
import { SiteFooter } from "@/components/ui/site-footer";
import { TypePoster } from "@/components/ui/type-poster";
import { Wallpaper } from "@/components/ui/wallpaper";
import { BRIDGE } from "../set-u/_scenes";
import { BRAND, CAFES } from "./_data";
import { Cell } from "./_ui";

/**
 * Sayfa sonu ve afiş turunun kuyuları (8 Aralık 2026): alt bilgi, asistana
 * sor, çerçeveli kahraman, yazı posteri, çift tonlu görsel. Kıyı Kahve kurgusu.
 */

export function FramedHeroCell() {
  return (
    <Cell file="framed-hero" name="Çerçeveli Hero" note="İlk ekran sayfa kenarından içeride bir pencere; ortada menü, altta kanıt şeridi." size="lg" span={3} align="fill">
      <FramedHero height="content" className="h-full p-0 sm:p-0 [&>div]:h-full [&>div]:rounded-none sm:[&>div]:rounded-none" contentClassName="py-16 sm:py-16" background={<div className="relative bg-horizon-midnight after:absolute after:inset-x-0 after:bottom-0 after:h-1/2 after:bg-linear-to-t after:from-scrim after:to-transparent" />} strip={<p className="text-center text-base">{BRAND.city}'de {CAFES.length} Kafeye Haftalık Teslimat</p>}>
        <p className="text-display font-semibold tracking-tight text-balance">Kavrulduğu Hafta Kapında</p>
        <p className="mt-3 text-lead opacity-85">Abonelik, toptan ve tek köken tek yerde.</p>
      </FramedHero>
    </Cell>
  );
}

export function TypePosterCell() {
  return (
    <Cell file="type-poster" name="Yazı Posteri" note="Tek kelime kabı kenardan kenara doldurur; geniş kesim, künye ve imza." align="stretch" span={3}>
      <div style={{ ["--font-display-face" as string]: "var(--font-poster-face)" }}>
        <TypePoster word="Kıyı" caption="Kış Harmanı · 2026" handle={`@${BRAND.domain}`} stretch="wide" background={<Wallpaper scene="aurora" />} className="aspect-square w-full sm:aspect-[16/10]" />
      </div>
    </Cell>
  );
}

export function DuotoneImageCell() {
  return (
    <Cell file="duotone-image" name="Çift Tonlu Görsel" note="Fotoğraf iki token rengine iner; gravür tarama çizgisi, JavaScript yok." align="stretch" span={2}>
      <DuotoneImage src={BRIDGE} alt="Sisli vadide taş köprü" tone="cream" engrave contrast={1.3} className="aspect-[4/3] w-full rounded-xl" />
    </Cell>
  );
}

export function AskAiRowCell() {
  return (
    <Cell file="ask-ai-row" name="Asistana Sor" note="Ürün hakkında hazır soruyu, siteyi kaynak göstererek asistanda açar." span={3} size="sm">
      <AskAiRow subject={BRAND.name} url={`https://${BRAND.domain}`} className="justify-center" />
    </Cell>
  );
}

export function SiteFooterCell() {
  return (
    <Cell file="site-footer" name="Alt Bilgi (Footer)" note="Marka, bağlantı sütunları, telif; en altta zemine solan sahne." span={6} align="stretch">
      <SiteFooter
        idPrefix="aio-ft"
        brand={<span className="text-lead font-semibold">{BRAND.name}</span>}
        tagline="Ege kıyısında küçük partilerle kavrulan kahve."
        social={[
          { label: "Bülten", href: "https://example.com/bulten", icon: <Mail /> },
          { label: "Günlük", href: "https://example.com/gunluk", icon: <Rss /> },
        ]}
        columns={[
          { title: "Ürün", links: [{ label: "Abonelik", href: "#b-site-footer" }, { label: "Tek Köken", href: "#b-site-footer" }] },
          { title: "Şirket", links: [{ label: "Hakkımızda", href: "#b-site-footer" }, { label: "Kavurma Evi", href: "#b-site-footer" }] },
          { title: "Kaynaklar", links: [{ label: "Demleme Rehberi", href: "#b-site-footer" }, { label: "Toptan Satış", href: "#b-site-footer" }] },
        ]}
        headingLevel={4}
        label="Örnek Alt Bilgi"
        legal={`© 2026 ${BRAND.name}`}
        credit={`${BRAND.city}'de kavruldu`}
        scene={<Wallpaper scene="valley" />}
        sceneHeight="sm"
        className="rounded-2xl"
      />
    </Cell>
  );
}
