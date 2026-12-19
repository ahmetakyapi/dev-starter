// ÜRETİLDİ: scripts/build-ui-package.mjs — elle düzenleme, kaynak snippets/ui/
/* token-ok-file: renk burada palet VERİSİ (gösterilen ve kopyalanan değer), sistem rengi değil; hex yalnız prop olarak gelir. */

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from "../utils"

/**
 * Renk hapları: bir paletin renkleri cam haplar halinde; solda rengin
 * dairesi, sağda kodu (eş aralıklı, büyük harf). Hap yarı saydam ve
 * bulanık arkalı, bu yüzden degrade bir afişin üstünde de okunur. Tıklayınca
 * (ya da Enter) kod panoya kopyalanır, hap kısa süre "Kopyalandı" der.
 * `PalettePoster` aynı listeyi uzun bir palet afişine yerleştirir.
 * Işıltı turu (10 Aralık 2026), yalnız dil ve davranış.
 *
 * İSTİSNA (`color-picker` gibi): renk burada arayüzün rengi değil, gösterilen
 * VERİ. Hex yalnız `colors[].value` prop'u olarak gelir, dosyada sabit renk
 * yok; dairenin dolgusu bu veriden satır içi `background-color`.
 *
 * NE ZAMAN: tema galerisi, marka sayfası, palet önerisi, tasarım belgesi.
 * NE ZAMAN DEĞİL: renk SEÇTİRMEK için (`color-picker`), arayüzün kendi
 * renklerini anlatmak için (onlar token, kod değil), tek renk için düz
 * `copy-button` yeter.
 *
 * NASIL: hap zemini o anki metin renginin %12'si (`color-mix` +
 * `currentColor`) ve `backdrop-blur`; metin rengini kap belirler
 * (`text-horizon-light` / `-dark`, ya da sayfada `text-strong`). Kod ile
 * "Kopyalandı" aynı ızgara hücresinde üst üste durur: hap genişliği
 * değişmez. Pano izni yoksa sessizce başarılı görünmez, "Kopyalanamadı"
 * der. `orientation`: `vertical` (alt alta, sağa yaslı), `horizontal`
 * (yan yana, sarar), `responsive` (dar kapta yan yana, en yakın
 * `@container` atası 22rem'i geçince alt alta; ata yoksa yan yana kalır).
 *
 * `PalettePoster`: 3/4 (`shape="landscape"`: 5/4) oranlı, `rounded-2xl`
 * afiş; `background` degrade sınıfı (`bg-sheen-ember`, `bg-gradient-*`).
 * İki bölge, iki mürekkep: üst satır (künye + sıra) `inkTop`, alt bölge
 * (başlık + haplar) `ink`; ışık köşesi açık, dibi koyu degradede ikisi
 * farklıdır (`sheens.<ad>.inkTop` / `.ink`). Sol altta iki satırlık büyük
 * başlık, sağ altta haplar; dar afişte haplar başlığın altına iner (afiş
 * kap sorgusuyla ölçülür, ekranla değil). `sheen-grain` ince film greni
 * ekler (varsayılan açık). İçerik sığmazsa afiş uzar, taşmaz.
 *
 * ERİŞİLEBİLİRLİK: liste `label` adlı; her hap bir buton, adı "Kodu
 * kopyala: <ad> <kod>"; görünen kod adın içinde, geri bildirim de ada
 * eklenir. Sonuç ortak, görünmez canlı bölgede (`aria-live` polite) de
 * okunur. Daire süs; renk adı verilmişse buton adında.
 *
 *   <PalettePoster background="bg-sheen-ember" ink="light" inkTop="dark" eyebrow="Sıcak · Gece" index="01 / 05" title={<>Kor<br />Akşamı</>} colors={[{ value: "#…", name: "Şeftali" }]} />
 */

const RESET_AFTER = 1600

const POP = `@keyframes ui-swatch-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { [class*="ui-swatch-in"] { animation: none; } }`

type Status = { index: number; ok: boolean } | null

export type Swatch = { value: string; name?: string }

export type SwatchListProps = {
  colors: readonly Swatch[]
  /** Listenin erişilebilir adı ("Gün Batımı Paleti"). */
  label: string
  orientation?: 'vertical' | 'horizontal' | 'responsive'
  copiedLabel?: string
  failedLabel?: string
  className?: string
}

const ORIENT = {
  vertical: 'flex-col items-end',
  horizontal: 'flex-row flex-wrap',
  // Kap sorgusu: en yakın `@container` atası 22rem'i geçince alt alta (afiş kendisi kaptır).
  responsive: 'flex-row flex-wrap @min-[22rem]:flex-col @min-[22rem]:items-end',
} as const

const code = (v: string) => v.trim().toLocaleUpperCase('en-US')

export function SwatchList({
  colors,
  label,
  orientation = 'vertical',
  copiedLabel = 'Kopyalandı',
  failedLabel = 'Kopyalanamadı',
  className,
}: SwatchListProps) {
  const [status, setStatus] = useState<Status>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy(index: number, value: string) {
    let ok = true
    try {
      if (!navigator.clipboard) throw new Error('Pano yok')
      await navigator.clipboard.writeText(code(value))
    } catch {
      ok = false
    }
    setStatus({ index, ok })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus(null), RESET_AFTER)
  }

  const active = status ? colors[status.index] : undefined
  const announce =
    status && active ? `${code(active.value)} ${status.ok ? copiedLabel : failedLabel}` : ''

  return (
    <div className={className}>
      <ul role="list" aria-label={label} className={cn('flex gap-2', ORIENT[orientation])}>
        {colors.map((c, i) => (
          <li key={`${c.value}-${i}`}>
            <SwatchPill
              value={c.value}
              name={c.name}
              state={status?.index === i ? (status.ok ? copiedLabel : failedLabel) : undefined}
              onCopy={() => copy(i, c.value)}
            />
          </li>
        ))}
      </ul>
      <p role="status" aria-live="polite" className="sr-only">
        {announce}
      </p>
    </div>
  )
}

export type SwatchPillProps = {
  value: string
  name?: string
  /** Doluysa kodun yerine yazılan geri bildirim ("Kopyalandı"). */
  state?: string
  onCopy?: () => void
  className?: string
}

/** Tek hap. `SwatchList` dışında da kullanılır; kopyalamayı `onCopy` yapar. */
export function SwatchPill({ value, name, state, onCopy, className }: SwatchPillProps) {
  const hex = code(value)
  return (
    <>
      <style href="ui-swatch-list" precedence="default">
        {POP}
      </style>
      <button
        type="button"
        onClick={onCopy}
        title={name}
        className={cn(
          'inline-flex min-h-11 items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 text-base backdrop-blur-md transition-[background-color,scale] duration-150 active:scale-[0.97]',
          'bg-[color-mix(in_oklab,currentColor_12%,transparent)] ring-1 ring-inset ring-[color-mix(in_oklab,currentColor_22%,transparent)] hover:bg-[color-mix(in_oklab,currentColor_18%,transparent)]',
          className,
        )}
      >
        <span
          aria-hidden
          className="size-7 shrink-0 rounded-full ring-1 ring-inset ring-[color-mix(in_oklab,currentColor_28%,transparent)]"
          style={{ backgroundColor: value }}
        />
        <span className="sr-only">{`Kodu kopyala: ${name ? `${name} ` : ''}`}</span>
        {/* Kod ve geri bildirim aynı hücrede: hap genişliği değişmez. Ad görünen metni içerir (axe: label-content-name-mismatch). */}
        <span className="grid font-mono font-medium tracking-wide tabular-nums">
          <span className={cn('col-start-1 row-start-1', state && 'opacity-0')}>{hex}</span>
          {state ? (
            <span className="col-start-1 row-start-1 animate-[ui-swatch-in_180ms_ease-out] font-sans">
              {' '}
              {state}
            </span>
          ) : (
            <span aria-hidden className="invisible col-start-1 row-start-1 font-sans">
              Kopyalandı
            </span>
          )}
        </span>
      </button>
    </>
  )
}

export type PalettePosterProps = {
  /** Degrade zemin sınıfı: `bg-sheen-ember`, `bg-gradient-coral-reef`… */
  background: string
  /** Alt bölgenin (başlık + haplar) metin rengi (`knowledge/gradient-palettes.md` → Metin Kuralı). */
  ink: 'light' | 'dark'
  /** Üst satırın metin rengi; ışık köşesi açık olan degradede alttan farklıdır (`sheens.<ad>.inkTop`). Verilmezse `ink`. */
  inkTop?: 'light' | 'dark'
  /** Sol üstteki kısa künye ("Sıcak · Gece"). */
  eyebrow?: string
  /** Sağ üstteki sıra ("01 / 05"); süs değil, dizideki yer. */
  index?: string
  /** İki satırlık başlık (satır sonu `<br />` ile). */
  title: ReactNode
  colors: readonly Swatch[]
  /** Hap listesinin adı; verilmezse "Renk Kodları". */
  label?: string
  headingLevel?: 2 | 3
  /** `portrait` 3:4 afiş (varsayılan), `landscape` 5:4 vitrin afişi. */
  shape?: 'portrait' | 'landscape'
  /** Film greni (`sheen-grain`): degradenin bantlaşmasını kırar. Varsayılan açık. */
  grain?: boolean
  className?: string
}

const INK = { light: 'text-horizon-light', dark: 'text-horizon-dark' } as const

export function PalettePoster({
  background,
  ink,
  inkTop,
  eyebrow,
  index,
  title,
  colors,
  label = 'Renk Kodları',
  headingLevel = 3,
  shape = 'portrait',
  grain = true,
  className,
}: PalettePosterProps) {
  const H = headingLevel === 2 ? 'h2' : 'h3'
  const top = INK[inkTop ?? ink]
  return (
    <article
      className={cn(
        '@container flex w-full flex-col justify-between gap-8 overflow-hidden rounded-2xl p-6 sm:p-8',
        shape === 'landscape' ? 'aspect-[5/4]' : 'aspect-[3/4]',
        grain && 'sheen-grain',
        background,
        className,
      )}
    >
      {/* Mürekkep her metin öğesinin kendisinde: belge sayfası başlık rengini ezse de afiş doğru kalır. */}
      {eyebrow || index ? (
        <div className={cn('flex items-baseline justify-between gap-4 text-small font-medium', top)}>
          <p className={top}>{eyebrow}</p>
          {index ? <p className={cn('font-mono tabular-nums opacity-80', top)}>{index}</p> : null}
        </div>
      ) : (
        <span aria-hidden />
      )}
      <div className={cn('flex flex-col gap-6 @min-[22rem]:flex-row @min-[22rem]:items-end @min-[22rem]:justify-between', INK[ink])}>
        <H className={cn('text-display leading-[0.95] font-semibold tracking-tight text-balance @min-[26rem]:text-hero', INK[ink])}>
          {title}
        </H>
        <SwatchList colors={colors} label={label} orientation="responsive" className="shrink-0" />
      </div>
    </article>
  )
}
