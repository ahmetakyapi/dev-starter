// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
import type { ReactNode } from "react";
import { cn } from "../utils";

/**
 * Sitenin alt bilgisi: solda marka (logo, tek cümle, sosyal bağlantılar),
 * sağda üç-dört bağlantı sütunu, kıl çizgi, en altta telif + emek satırı.
 * Üç isteğe bağlı katman sayfanın sonunu "bitmiş" gösterir:
 *
 *   - `lead`: üstte büyük kapanış cümlesi + iki eylem ("Kurulumu Başlat" /
 *     "Satışla Konuş"). Sayfayı okuyup sona gelen kararını orada verir.
 *   - `scene`: en altta tam genişlikte resim (manzara, şehir, gravür). Üst
 *     kenarı sayfa zeminine maskeyle solar; alt bilgi bir duvar gibi değil,
 *     ufuk gibi biter. `wallpaper`, `duotone-image` ya da kendi görselin.
 *   - `ruled`: sütunlar ve satırlar KESİK kıl çizgiyle ayrılır (teknik,
 *     plan kağıdı havası); düz sürümde yalnız telif satırının üstünde çizgi.
 *
 * `extra` marka sütununun altına girer: `ask-ai-row`, uyum rozetleri
 * (yalnız gerçekten sahip olduğun belgeler: guides/08 → veri dürüstlüğü),
 * bülten formu.
 *
 * NE ZAMAN DEĞİL: uygulama içi ekran (orada alt bilgi yok ya da tek satır
 * telif), ödeme adımı (dikkat dağıtır). Sahne bir sayfada bir kez: kahraman
 * da manzaralıysa alt bilgiyi düz bırak ya da `duotone-image` ile aynı
 * resmi tek renge indir.
 *
 * KURAL: sütun başlığı Title Case tek kelime ya da iki ("Ürün", "Şirket",
 * "Kaynaklar"); sütun başına en çok altı bağlantı. Telif satırı küçük ama
 * okunur (`text-small` değil `text-base`; metin karşıtlığı AA).
 *
 * ERİŞİLEBİLİRLİK: `<footer>` içinde `<nav aria-label>`; sütun başlıkları
 * `headingLevel` (varsayılan 2) ve listeler `aria-labelledby` ile ona
 * bağlı. Sosyal bağlantılar ikon; adı `label`dan `aria-label` olur, hedef
 * 44 px. Dış bağlantı yeni sekmede açılıyorsa adı bunu söyler. Sahne ve
 * çizgiler `aria-hidden`. Sunucu bileşeni.
 *
 *   <SiteFooter
 *     brand={<span className="font-display text-title text-strong">Kıyı Kahve</span>}
 *     tagline="Ege kıyısında küçük partilerle kavrulan kahve."
 *     social={[{ label: "E-posta", href: "mailto:merhaba@ornek.example", icon: <AtSign /> }]}
 *     columns={[{ title: "Ürün", links: [{ label: "Abonelik", href: "/abonelik" }, { label: "Çekirdekler", href: "/cekirdekler" }] }]}
 *     legal="© 2026 Kıyı Kahve"
 *     credit="İzmir'de yapıldı"
 *     scene={<Wallpaper scene="valley" />}
 *   />
 */

export type FooterLink = { label: string; href: string; external?: boolean };
export type FooterColumn = { title: string; links: readonly FooterLink[] };
export type FooterSocial = { label: string; href: string; icon: ReactNode };

type Heading = 2 | 3 | 4;

function Anchor({ link, className }: { link: FooterLink; className?: string }) {
  return (
    <a
      href={link.href}
      {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "rounded-sm text-base text-body transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus",
        className,
      )}
    >
      {link.label}
      {link.external ? <span className="sr-only"> (yeni sekmede açılır)</span> : null}
    </a>
  );
}

export function SiteFooter({
  brand,
  tagline,
  social,
  columns,
  extra,
  lead,
  legal,
  credit,
  legalLinks,
  scene,
  sceneHeight = "md",
  ruled = false,
  headingLevel = 2,
  label = "Alt Bilgi",
  idPrefix = "ft",
  className,
}: {
  brand: ReactNode;
  tagline?: ReactNode;
  social?: readonly FooterSocial[];
  columns: readonly FooterColumn[];
  /** Marka sütununun altı: asistana sor satırı, rozetler, bülten. */
  extra?: ReactNode;
  /** Kapanış cümlesi + eylemler (iki buton). */
  lead?: { title: ReactNode; description?: ReactNode; actions?: ReactNode };
  legal: ReactNode;
  credit?: ReactNode;
  /** Telif satırındaki küçük bağlantılar (Gizlilik, Koşullar). */
  legalLinks?: readonly FooterLink[];
  /** En alttaki tam genişlik resim; `aria-hidden` sarılır. */
  scene?: ReactNode;
  sceneHeight?: "sm" | "md" | "lg";
  /** Kesik kıl çizgili ızgara. */
  ruled?: boolean;
  headingLevel?: Heading;
  /** `nav` adı. */
  label?: string;
  /** Sütun başlıklarının kimlik öneki (sayfada iki alt bilgi varsa değiştir). */
  idPrefix?: string;
  className?: string;
}) {
  const H = `h${headingLevel}` as const;
  const SubH = `h${Math.min(headingLevel + 1, 4)}` as "h3" | "h4";
  const line = ruled ? "border-dashed border-line" : "border-line-soft";
  const sceneH = { sm: "h-40 sm:h-56", md: "h-52 sm:h-80", lg: "h-64 sm:h-[26rem]" }[sceneHeight];
  const ColH = lead ? SubH : H;

  return (
    <footer className={cn("relative isolate overflow-hidden bg-page text-body", className)}>
      <div className={cn("mx-auto max-w-6xl px-4 sm:px-6", ruled && "sm:border-x sm:border-dashed sm:border-line")}>
        {lead ? (
          <div className={cn("grid gap-6 border-b py-14 sm:py-20 md:grid-cols-[1fr_auto] md:items-end", line)}>
            <div className="max-w-2xl">
              <H className="text-display font-semibold tracking-tight text-balance text-strong">{lead.title}</H>
              {lead.description ? <p className="mt-3 text-lead text-pretty text-body">{lead.description}</p> : null}
            </div>
            {lead.actions ? <div className="flex flex-wrap gap-3">{lead.actions}</div> : null}
          </div>
        ) : null}

        <nav
          aria-label={label}
          className={cn(
            "grid gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16",
            ruled && "lg:gap-0",
          )}
        >
          <div className={cn("grid content-start gap-5", ruled && "lg:border-r lg:border-dashed lg:border-line lg:pr-12")}>
            <div className="text-strong">{brand}</div>
            {tagline ? <p className="max-w-xs text-base text-pretty text-body">{tagline}</p> : null}
            {social?.length ? (
              <ul role="list" className="-ml-3 flex flex-wrap items-center gap-0.5">
                {social.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${s.label}, yeni sekmede açılır`}
                      className="grid size-11 place-items-center rounded-full text-body transition-colors hover:bg-surface-sunken hover:text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus [&_svg]:size-5"
                    >
                      <span aria-hidden>{s.icon}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
            {extra ? <div className="grid gap-3">{extra}</div> : null}
          </div>

          <div
            className={cn(
              "grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3",
              columns.length >= 4 && "md:grid-cols-4",
              ruled && "lg:pl-12",
            )}
          >
            {columns.map((col, i) => {
              const id = `${idPrefix}-col-${i}`;
              return (
                <div key={col.title} className={cn("min-w-0", ruled && i > 0 && "sm:border-l sm:border-dashed sm:border-line sm:pl-6")}>
                  <ColH id={id} className="text-base font-semibold text-strong">
                    {col.title}
                  </ColH>
                  <ul role="list" aria-labelledby={id} className="mt-4 grid gap-1">
                    {col.links.map((link) => (
                      <li key={link.href + link.label}>
                        <Anchor link={link} className="inline-flex min-h-11 items-center pointer-fine:min-h-9" />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </nav>

        <div className={cn("flex flex-col gap-3 border-t py-6 sm:flex-row sm:items-center sm:justify-between", line)}>
          <p className="text-base text-muted">{legal}</p>
          {legalLinks?.length || credit ? (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {legalLinks?.map((link) => <Anchor key={link.href} link={link} className="text-muted" />)}
              {credit ? <p className="text-base text-muted">{credit}</p> : null}
            </div>
          ) : null}
        </div>
      </div>

      {scene ? (
        <div aria-hidden inert className={cn("ui-footer-scene pointer-events-none relative -mt-2 w-full overflow-hidden", sceneH)}>
          <style href="ui-site-footer" precedence="default">{`
.ui-footer-scene {
  -webkit-mask-image: linear-gradient(to bottom, transparent, black 38%);
  mask-image: linear-gradient(to bottom, transparent, black 38%);
}
.ui-footer-scene > * { position: absolute; inset: 0; width: 100%; height: 100%; }
`}</style>
          {scene}
        </div>
      ) : null}
    </footer>
  );
}
