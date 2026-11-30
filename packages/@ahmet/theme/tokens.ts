/**
 * @ahmetakyapi/theme — Design Tokens (JS tarafı)
 *
 * Kaynak: ahmetakyapi.com (referans görsel dil)
 *
 * v3'ten itibaren stilin tek kaynağı `theme.css` (Tailwind v4; sistem +
 * palet + köprü). Bu dosya CSS'in okunamadığı yerler için duruyor: OG
 * görseli (Satori CSS değişkeni çözmez), Motion eğrisi, e-posta şablonu.
 * `roles` (sistem katmanı) ve `palettes` (palet katmanı) theme.css'teki ham
 * değerlerin aynısıdır; tests/contract.test.ts ikisinin ayrışmadığını ve
 * her paletin WCAG kontrastını doğrular.
 *
 * v2 alanları (`colors.bg/accent/text/border/glass`, `gradients.signature`,
 * `gradients.page*`) indigo/cyan/emerald dönemine ait ve @deprecated: yeni
 * kod `roles`, `palettes`, `colors.brand` ve `gradients.brand` okur.
 */

export const colors = {
  /**
   * Varsayılan marka (signature paleti, Açılış Zili mavi ailesi).
   * Kısayol: `palettes.signature` + sistem zemini. Satori/e-posta için.
   */
  brand: {
    light: { bg: '#ffffff', primary: '#0d74c4', primaryInk: '#0c69b1', onPrimary: '#ffffff' },
    dark: { bg: '#0c0c0d', primary: '#35b8ff', primaryInk: '#35b8ff', onPrimary: '#06121f' },
    displayGradient: {
      light: 'linear-gradient(112deg, #0a2140 0%, #0e4a8f 44%, #1272c9 76%, #2493dd 100%)',
      dark: 'linear-gradient(112deg, #f2f7fc 0%, #b6e2ff 44%, #74caff 76%, #3fbcff 100%)',
    },
  },
  /** @deprecated v2 zemini. v3: `roles.{light,dark}.pageBg` / `colors.brand.*.bg`. */
  bg: {
    dark: '#04070d',
    light: '#f5f7fb',
  },
  /** @deprecated v2 indigo/cyan/emerald vurguları. v3: `palettes.*`. */
  accent: {
    indigo: {
      DEFAULT: 'rgb(79, 70, 229)',
      soft: 'rgba(79, 70, 229, 0.14)',
      glow: 'rgba(99, 102, 241, 0.12)',
    },
    cyan: {
      DEFAULT: 'rgb(34, 211, 238)',
      soft: 'rgba(34, 211, 238, 0.09)',
      glow: 'rgba(56, 189, 248, 0.24)',
      scrollbar: 'rgba(56, 189, 248, 0.28)',
    },
    emerald: {
      DEFAULT: 'rgb(16, 185, 129)',
      soft: 'rgba(16, 185, 129, 0.05)',
    },
    blue: {
      DEFAULT: 'rgb(59, 130, 246)',
      soft: 'rgba(59, 130, 246, 0.12)',
    },
    sky: {
      soft: 'rgba(14, 165, 233, 0.1)',
      shadowSm: 'rgba(125, 211, 252, 0.2)',
      shadowMd: 'rgba(125, 211, 252, 0.4)',
    },
  },
  // Metin
  /** @deprecated v2 değeri. v3: `roles`. */
  text: {
    dark: '#e2e8f0',
    light: '#0f172a',
    mutedDark: 'rgba(148, 163, 184, 0.7)',
    mutedLight: '#334155',
  },
  // Kenarlık
  /** @deprecated v2 değeri. v3: `roles`. */
  border: {
    dark: 'rgba(148, 163, 184, 0.1)',
    light: 'rgba(148, 163, 184, 0.2)',
    focus: 'rgba(99, 102, 241, 0.5)',
  },
  // Glass overlay renkleri
  /** @deprecated v2 değeri. v3: `roles`. */
  glass: {
    dark: 'rgba(8, 12, 22, 0.72)',
    darkAlt: 'rgba(6, 10, 18, 0.46)',
    light: 'rgba(255, 255, 255, 0.84)',
    lightAlt: 'rgba(255, 255, 255, 0.72)',
    chip: 'rgba(7, 11, 20, 0.56)',
    insetHighlight: 'rgba(255, 255, 255, 0.04)',
  },
} as const

export const fonts = {
  sans: 'Manrope',
  mono: 'IBM Plex Mono',
  fallback: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  /** next/font'un yazdığı CSS değişkenleri — theme.css bunları okur. */
  cssVar: { sans: '--font-sans-face', mono: '--font-mono-face' },
  /**
   * @deprecated Google Fonts CSS @import'u render'ı bloklar ve CLS üretir;
   * fontu next/font ile yükle (`cssVar` adlarıyla). Yalnızca geriye dönük uyum.
   */
  googleUrl:
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap&subset=latin-ext',
} as const

export const spacing = {
  container: {
    maxWidth: '80rem',   // max-w-7xl
    px: '1.5rem',        // px-6
  },
  section: {
    py: '5rem',          // py-20
  },
} as const

export const radii = {
  card: '1rem',          // rounded-2xl
  pill: '999px',         // rounded-full
  logo: '1rem',          // rounded-2xl
} as const

export const shadows = {
  card: '0 14px 34px rgba(2, 6, 23, 0.14)',
  cardLight: '0 16px 44px rgba(148, 163, 184, 0.14)',
  logo: '0 0 0 1px rgba(125, 211, 252, 0.2)',
  logoHover: '0 0 0 1px rgba(125, 211, 252, 0.4)',
  glow: {
    indigo: '0 0 0 1px rgba(99, 102, 241, 0.3), 0 4px 20px rgba(99, 102, 241, 0.2)',
    cyan: '0 0 0 1px rgba(34, 211, 238, 0.3), 0 4px 20px rgba(34, 211, 238, 0.15)',
  },
} as const

export const animation = {
  // Framer Motion ease curve — yumuşak, hızlı başlayıp yavaşlayan
  ease: [0.22, 1, 0.36, 1] as const,
  // Spring presets
  spring: {
    snappy: { stiffness: 300, damping: 30 },
    bouncy: { stiffness: 160, damping: 18 },
    smooth: { stiffness: 140, damping: 16 },
    magnetic: { stiffness: 160, damping: 18 },
  },
  // Stagger
  stagger: {
    fast: 0.07,
    normal: 0.12,
    slow: 0.2,
  },
  // Duration
  duration: {
    fast: 0.2,
    normal: 0.4,
    slow: 0.6,
    theme: 0.25,
  },
} as const

export const gradients = {
  /**
   * Marka karosu degradesi (signature paleti). Üstüne metin yazılmaz: açık
   * ucu beyaz metinle AA'yı geçmez. Birincil eylem `palettes.*.ctaGradient`
   * (CSS `bg-cta text-on-brand`).
   * İki temada aynı: sekme ve ana ekran ikonu temayı bilemez.
   * CSS karşılığı `--brand-gradient` / `bg-brand`.
   */
  brand: 'linear-gradient(150deg, #5cc4ff 0%, #1f86e0 48%, #0b3f86 100%)',
  /** @deprecated v2 indigo köşe ışığı. v3: `.app-bg` (`--app-glow`). */
  pageDark:
    'radial-gradient(circle at 18% 12%, rgba(79, 70, 229, 0.14), transparent 30%), radial-gradient(circle at 82% 10%, rgba(34, 211, 238, 0.09), transparent 24%), radial-gradient(circle at 50% 100%, rgba(16, 185, 129, 0.05), transparent 28%)',
  /** @deprecated v2 köşe ışığı. v3: `.app-bg` (`--app-glow`). */
  pageLight:
    'radial-gradient(circle at 14% 12%, rgba(59, 130, 246, 0.12), transparent 30%), radial-gradient(circle at 82% 8%, rgba(14, 165, 233, 0.1), transparent 24%), radial-gradient(circle at 50% 100%, rgba(16, 185, 129, 0.06), transparent 28%)',
  /**
   * @deprecated v2 indigo→blue→cyan imza degradesi. v3: `gradients.brand`
   * (CSS `bg-signature` sınıfı artık seçili paletin marka degradesine bağlı).
   *
   * İmza degradesi — ekosistemin TEK marka degradesi.
   *
   * Yalnızca üç yerde kullanılır (bkz. `rules/design-tokens.md → Degrade Disiplini`):
   *   1. Birincil eylem (primary CTA)
   *   2. Marka döşemesi (logo tile)
   *   3. Seçili gezinme satırı
   *
   * Violet/purple bu paletin parçası DEĞİLDİR — indigo→violet en tanınır
   * AI-slop tell'i (impeccable `ai-color-palette`). Marka rotası: indigo→blue→cyan.
   */
  signature: 'linear-gradient(135deg, rgb(99,102,241), rgb(59,130,246), rgb(34,211,238))',
  /** @deprecated `brand` kullan — v2 alias'ı, geriye dönük uyumluluk için duruyor. */
  logo: 'linear-gradient(to bottom right, rgb(99,102,241), rgb(59,130,246), rgb(34,211,238))',
  /** @deprecated v2 ızgara dokusu */
  gridDark:
    'linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)',
  gridLight:
    'linear-gradient(rgba(99,102,241,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.07) 1px, transparent 1px)',
} as const

/**
 * Ufuk degradeleri — gökyüzü tonunda geniş zemin (kahraman, kapak, vitrin
 * kartı, OG görseli). Palet ve temadan bağımsız, iki temada aynı. Kimlik
 * degradesi değil: birincil eylem ve marka karosu paletten gelir.
 * CSS karşılığı `--horizon-<ad>` / `bg-horizon-<ad>`. Metin yalnız üst
 * bölgede; rengi `ink`: `light` → `text-horizon-light`, `dark` →
 * `text-horizon-dark` (oran tests/contract.test.ts'te ölçülür).
 */
export const horizons = {
  sunrise: {
    title: 'Gündoğumu',
    css: 'bg-horizon-sunrise',
    value: 'linear-gradient(180deg, #4a52a3 0%, #6a68a8 14%, #8f86a6 26%, #b4a5a2 38%, #d0b49d 47%, #e7cba1 56%, #eed7b3 66%, #f2e4cb 78%, #f6eee2 88%, #f9f8f6 100%)',
    ink: 'light',
    use: 'Kahraman, kapak, karşılama',
  },
  midnight: {
    title: 'Gece Yarısı',
    css: 'bg-horizon-midnight',
    value: 'linear-gradient(180deg, #121721 0%, #161b26 28%, #1c2336 40%, #2a3158 52%, #3c4385 64%, #4f56a3 72%, #6e74b9 80%, #a1a5d6 89%, #d2d4ec 95%, #eceef8 100%)',
    ink: 'light',
    use: 'Koyu kahraman, gece modu kapağı',
  },
  faraday: {
    title: 'Faraday',
    css: 'bg-horizon-faraday',
    value: 'linear-gradient(165deg, #b2b2b2 0%, #b8b7b2 25%, #bfb8a9 45%, #c6b99f 62%, #cdbd98 80%, #ddcdaf 100%)',
    ink: 'dark',
    use: 'Sakin vitrin kartı, ürün sahnesi',
  },
  dusk: {
    title: 'Alacakaranlık',
    css: 'bg-horizon-dusk',
    value: 'linear-gradient(180deg, #2b2645 0%, #4c3d63 25%, #82597a 48%, #c27d78 70%, #e7ad8c 88%, #f3d3b5 100%)',
    ink: 'light',
    use: 'Hikaye, blog kapağı',
  },
  fjord: {
    title: 'Fiyort',
    css: 'bg-horizon-fjord',
    value: 'linear-gradient(180deg, #0e2427 0%, #1d4446 28%, #3f6f6c 52%, #86a8a0 76%, #d3e2dc 92%, #eef4f1 100%)',
    ink: 'light',
    use: 'Doğa, sağlık, sakin pano',
  },
  lavender: {
    title: 'Lavanta',
    css: 'bg-horizon-lavender',
    value: 'linear-gradient(180deg, #5d5b9e 0%, #8a83b8 30%, #b8a9cc 58%, #dccbdc 80%, #f3ebef 100%)',
    ink: 'light',
    use: 'Boş durum, karşılama kartı',
  },
  dune: {
    title: 'Kumul',
    css: 'bg-horizon-dune',
    value: 'linear-gradient(180deg, #6e5440 0%, #9c7856 30%, #c9a47e 58%, #e5ccaa 80%, #f6ecdd 100%)',
    ink: 'light',
    use: 'Seyahat, sıcak kapak',
  },
  deepSea: {
    title: 'Derin Deniz',
    css: 'bg-horizon-deep-sea',
    value: 'linear-gradient(180deg, #0a1430 0%, #13285a 30%, #2b5c96 56%, #6f9fcc 78%, #c5ddef 94%, #eaf3fa 100%)',
    ink: 'light',
    use: 'Teknik kapak, OG görseli',
  },
} as const

/** Ufuk zemininin üstündeki metin renkleri (`text-horizon-light` / `-dark`). */
export const horizonInk = { light: '#ffffff', dark: '#15171f' } as const

/**
 * Sistem katmanı — theme.css bölüm 1'in JS aynası (gölgeler hariç).
 * CSS'te `bg-page`, `text-strong` olarak kullanılır; buradaki değerler
 * yalnızca CSS değişkeni çözülemeyen yüzeyler (OG görseli) içindir.
 */
export const roles = {
  light: {
    pageBg: '#ffffff',
    surface: 'rgb(0 0 0 / 0.03)',
    surfaceRaised: 'rgb(0 0 0 / 0.06)',
    surfaceSunken: 'rgb(0 0 0 / 0.045)',
    overlay: '#ffffff',
    scrim: 'rgb(0 0 0 / 0.4)',
    textStrong: '#0a0a0a',
    textBody: '#525252',
    textSoft: '#525252',
    textMuted: '#6b6b6b',
    line: 'rgb(0 0 0 / 0.08)',
    lineSoft: 'rgb(0 0 0 / 0.05)',
    lineStrong: 'rgb(0 0 0 / 0.14)',
    success: '#0c7350',
    successWash: 'rgb(12 115 80 / 0.1)',
    warning: '#965600',
    warningWash: 'rgb(150 86 0 / 0.1)',
    danger: '#c01a3d',
    dangerWash: 'rgb(192 26 61 / 0.08)',
    accentWarm: '#a4720f',
  },
  dark: {
    pageBg: '#0c0c0d',
    surface: 'rgb(255 255 255 / 0.035)',
    surfaceRaised: 'rgb(255 255 255 / 0.07)',
    surfaceSunken: 'rgb(0 0 0 / 0.3)',
    overlay: '#18181a',
    scrim: 'rgb(0 0 0 / 0.6)',
    textStrong: '#f5f5f5',
    textBody: '#a1a1a1',
    textSoft: '#a1a1a1',
    textMuted: '#8a8a8a',
    line: 'rgb(255 255 255 / 0.08)',
    lineSoft: 'rgb(255 255 255 / 0.05)',
    lineStrong: 'rgb(255 255 255 / 0.15)',
    success: '#3ddc97',
    successWash: 'rgb(61 220 151 / 0.12)',
    warning: '#ff9f0a',
    warningWash: 'rgb(255 159 10 / 0.14)',
    danger: '#ff5c7a',
    dangerWash: 'rgb(255 92 122 / 0.12)',
    accentWarm: '#d3a04a',
  },
} as const

/**
 * Grafik serileri — theme.css `--chart-*` aynası. Veri rengi, metin değil.
 * Sıra sabit: birinci seri hep `1`. `track` çubuğun boş kısmı.
 */
export const chart = {
  light: { 1: '#a3e635', 2: '#3b82f6', 3: '#c084fc', 4: '#f472b6', 5: '#facc15', 6: '#34d399', track: 'rgb(0 0 0 / 0.06)', ink: '#0a0a0a' },
  dark: { 1: '#a3e635', 2: '#60a5fa', 3: '#c084fc', 4: '#f472b6', 5: '#facc15', 6: '#34d399', track: 'rgb(255 255 255 / 0.08)', ink: '#0a0a0a' },
} as const

/**
 * Palet katmanı — theme.css bölüm 2'nin JS aynası (`--palette-*`).
 * `signature` varsayılan; `<html data-palette="...">` ile seçilir.
 * `ctaGradient` birincil eylem zemini: üstündeki metin `#ffffff`
 * (theme.css `--on-brand`), her durağı AA ölçülür.
 */
export const palettes = {
  signature: {
    light: {
      primary: '#0d74c4',
      primaryHover: '#0a5a9a',
      primarySoft: '#3a93d6',
      primaryWash: 'rgb(13 116 196 / 0.1)',
      primaryInk: '#0c69b1',
      onPrimary: '#ffffff',
      appGlow: 'rgb(13 116 196 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #0a2140 0%, #0e4a8f 44%, #1272c9 76%, #2493dd 100%)',
      displayGradientTight: 'linear-gradient(100deg, #0a2547 0%, #1e6fbe 100%)',
      brandGradient: 'linear-gradient(150deg, #5cc4ff 0%, #1f86e0 48%, #0b3f86 100%)',
      ctaGradient: 'linear-gradient(150deg, #1673c4 0%, #0b3f86 100%)',
    },
    dark: {
      primary: '#35b8ff',
      primaryHover: '#7fd2ff',
      primarySoft: '#6bc9ff',
      primaryWash: 'rgb(53 184 255 / 0.14)',
      primaryInk: '#35b8ff',
      onPrimary: '#06121f',
      appGlow: 'rgb(53 184 255 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #f2f7fc 0%, #b6e2ff 44%, #74caff 76%, #3fbcff 100%)',
      displayGradientTight: 'linear-gradient(100deg, #eef5fc 0%, #58c4ff 100%)',
      brandGradient: 'linear-gradient(150deg, #5cc4ff 0%, #1f86e0 48%, #0b3f86 100%)',
      ctaGradient: 'linear-gradient(150deg, #1673c4 0%, #0b3f86 100%)',
    },
  },
  verdant: {
    light: {
      primary: '#0f7a5a',
      primaryHover: '#0b5f46',
      primarySoft: '#3a9b7c',
      primaryWash: 'rgb(15 122 90 / 0.1)',
      primaryInk: '#0d6e51',
      onPrimary: '#ffffff',
      appGlow: 'rgb(15 122 90 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #062a1f 0%, #0b5a42 44%, #0f7a5a 76%, #1f9a74 100%)',
      displayGradientTight: 'linear-gradient(100deg, #06301f 0%, #137a5c 100%)',
      brandGradient: 'linear-gradient(150deg, #6ee7b7 0%, #14a37a 48%, #08523c 100%)',
      ctaGradient: 'linear-gradient(150deg, #0f7a5a 0%, #08523c 100%)',
    },
    dark: {
      primary: '#34d399',
      primaryHover: '#6ee7b7',
      primarySoft: '#4fdcaa',
      primaryWash: 'rgb(52 211 153 / 0.14)',
      primaryInk: '#34d399',
      onPrimary: '#04140e',
      appGlow: 'rgb(52 211 153 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #f0faf6 0%, #b4f0d8 44%, #6ee0b4 76%, #34d399 100%)',
      displayGradientTight: 'linear-gradient(100deg, #eefaf5 0%, #4fdcaa 100%)',
      brandGradient: 'linear-gradient(150deg, #6ee7b7 0%, #14a37a 48%, #08523c 100%)',
      ctaGradient: 'linear-gradient(150deg, #0f7a5a 0%, #08523c 100%)',
    },
  },
  ember: {
    light: {
      primary: '#b45309',
      primaryHover: '#8f4207',
      primarySoft: '#d97706',
      primaryWash: 'rgb(180 83 9 / 0.1)',
      primaryInk: '#a14a08',
      onPrimary: '#ffffff',
      appGlow: 'rgb(180 83 9 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #3b1a04 0%, #7a3606 44%, #b45309 76%, #d97706 100%)',
      displayGradientTight: 'linear-gradient(100deg, #431d05 0%, #a14a08 100%)',
      brandGradient: 'linear-gradient(150deg, #fcd34d 0%, #e07a0c 48%, #7a3306 100%)',
      ctaGradient: 'linear-gradient(150deg, #b45309 0%, #7a3306 100%)',
    },
    dark: {
      primary: '#fbbf24',
      primaryHover: '#fcd34d',
      primarySoft: '#fcd062',
      primaryWash: 'rgb(251 191 36 / 0.14)',
      primaryInk: '#fbbf24',
      onPrimary: '#1a1002',
      appGlow: 'rgb(251 191 36 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #fdf8ee 0%, #fde3a7 44%, #fcd062 76%, #fbbf24 100%)',
      displayGradientTight: 'linear-gradient(100deg, #fdf6e8 0%, #fbbf24 100%)',
      brandGradient: 'linear-gradient(150deg, #fcd34d 0%, #e07a0c 48%, #7a3306 100%)',
      ctaGradient: 'linear-gradient(150deg, #b45309 0%, #7a3306 100%)',
    },
  },
  iris: {
    light: {
      primary: '#5b4bd6',
      primaryHover: '#4636b8',
      primarySoft: '#7d70e0',
      primaryWash: 'rgb(91 75 214 / 0.1)',
      primaryInk: '#5243c8',
      onPrimary: '#ffffff',
      appGlow: 'rgb(91 75 214 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #1b1550 0%, #3a2d9e 44%, #5b4bd6 76%, #7d70e0 100%)',
      displayGradientTight: 'linear-gradient(100deg, #1e1858 0%, #5243c8 100%)',
      brandGradient: 'linear-gradient(150deg, #c7d2fe 0%, #6d5fe0 48%, #2e2490 100%)',
      ctaGradient: 'linear-gradient(150deg, #5b4bd6 0%, #2e2490 100%)',
    },
    dark: {
      primary: '#a5b4fc',
      primaryHover: '#c7d2fe',
      primarySoft: '#b4c0fd',
      primaryWash: 'rgb(165 180 252 / 0.14)',
      primaryInk: '#a5b4fc',
      onPrimary: '#0c0e24',
      appGlow: 'rgb(165 180 252 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #f4f5fe 0%, #d9defe 44%, #bcc6fd 76%, #a5b4fc 100%)',
      displayGradientTight: 'linear-gradient(100deg, #f1f3fe 0%, #a5b4fc 100%)',
      brandGradient: 'linear-gradient(150deg, #c7d2fe 0%, #6d5fe0 48%, #2e2490 100%)',
      ctaGradient: 'linear-gradient(150deg, #5b4bd6 0%, #2e2490 100%)',
    },
  },
  /** cobalt — parlak mavi; SaaS, pano, üretkenlik aracı */
  cobalt: {
    light: {
      primary: '#2563eb',
      primaryHover: '#1d4ed8',
      primarySoft: '#3b82f6',
      primaryWash: 'rgb(37 99 235 / 0.1)',
      primaryInk: '#1d4ed8',
      onPrimary: '#ffffff',
      appGlow: 'rgb(37 99 235 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #172554 0%, #1e40af 44%, #2563eb 76%, #3b82f6 100%)',
      displayGradientTight: 'linear-gradient(100deg, #172554 0%, #2563eb 100%)',
      brandGradient: 'linear-gradient(150deg, #93c5fd 0%, #3b82f6 48%, #1e40af 100%)',
      ctaGradient: 'linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)',
    },
    dark: {
      primary: '#60a5fa',
      primaryHover: '#93c5fd',
      primarySoft: '#93c5fd',
      primaryWash: 'rgb(96 165 250 / 0.14)',
      primaryInk: '#60a5fa',
      onPrimary: '#172554',
      appGlow: 'rgb(96 165 250 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #eff6ff 0%, #bfdbfe 44%, #93c5fd 76%, #60a5fa 100%)',
      displayGradientTight: 'linear-gradient(100deg, #eff6ff 0%, #60a5fa 100%)',
      brandGradient: 'linear-gradient(150deg, #93c5fd 0%, #3b82f6 48%, #1e40af 100%)',
      ctaGradient: 'linear-gradient(180deg, #2563eb 0%, #1d4ed8 100%)',
    },
  },
  /** violet — menekşe; yaratıcı araç, yapay zeka, topluluk */
  violet: {
    light: {
      primary: '#7c3aed',
      primaryHover: '#6d28d9',
      primarySoft: '#8b5cf6',
      primaryWash: 'rgb(124 58 237 / 0.1)',
      primaryInk: '#6d28d9',
      onPrimary: '#ffffff',
      appGlow: 'rgb(124 58 237 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #2e1065 0%, #5b21b6 44%, #7c3aed 76%, #8b5cf6 100%)',
      displayGradientTight: 'linear-gradient(100deg, #2e1065 0%, #7c3aed 100%)',
      brandGradient: 'linear-gradient(150deg, #c4b5fd 0%, #8b5cf6 48%, #5b21b6 100%)',
      ctaGradient: 'linear-gradient(180deg, #7c3aed 0%, #6d28d9 100%)',
    },
    dark: {
      primary: '#a78bfa',
      primaryHover: '#c4b5fd',
      primarySoft: '#c4b5fd',
      primaryWash: 'rgb(167 139 250 / 0.14)',
      primaryInk: '#a78bfa',
      onPrimary: '#2e1065',
      appGlow: 'rgb(167 139 250 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #f5f3ff 0%, #ddd6fe 44%, #c4b5fd 76%, #a78bfa 100%)',
      displayGradientTight: 'linear-gradient(100deg, #f5f3ff 0%, #a78bfa 100%)',
      brandGradient: 'linear-gradient(150deg, #c4b5fd 0%, #8b5cf6 48%, #5b21b6 100%)',
      ctaGradient: 'linear-gradient(180deg, #7c3aed 0%, #6d28d9 100%)',
    },
  },
  /** rose — pembe; tüketici uygulaması, sosyal, yaşam tarzı */
  rose: {
    light: {
      primary: '#db2777',
      primaryHover: '#be185d',
      primarySoft: '#ec4899',
      primaryWash: 'rgb(219 39 119 / 0.1)',
      primaryInk: '#be185d',
      onPrimary: '#ffffff',
      appGlow: 'rgb(219 39 119 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #500724 0%, #9d174d 44%, #db2777 76%, #ec4899 100%)',
      displayGradientTight: 'linear-gradient(100deg, #500724 0%, #db2777 100%)',
      brandGradient: 'linear-gradient(150deg, #f9a8d4 0%, #ec4899 48%, #9d174d 100%)',
      ctaGradient: 'linear-gradient(180deg, #db2777 0%, #be185d 100%)',
    },
    dark: {
      primary: '#f472b6',
      primaryHover: '#f9a8d4',
      primarySoft: '#f9a8d4',
      primaryWash: 'rgb(244 114 182 / 0.14)',
      primaryInk: '#f472b6',
      onPrimary: '#500724',
      appGlow: 'rgb(244 114 182 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #fdf2f8 0%, #fbcfe8 44%, #f9a8d4 76%, #f472b6 100%)',
      displayGradientTight: 'linear-gradient(100deg, #fdf2f8 0%, #f472b6 100%)',
      brandGradient: 'linear-gradient(150deg, #f9a8d4 0%, #ec4899 48%, #9d174d 100%)',
      ctaGradient: 'linear-gradient(180deg, #db2777 0%, #be185d 100%)',
    },
  },
  /** ruby — kırmızı; medya, spor, etkinlik (danger ile karışmasın: yıkıcı eylem yine `danger`) */
  ruby: {
    light: {
      primary: '#dc2626',
      primaryHover: '#b91c1c',
      primarySoft: '#ef4444',
      primaryWash: 'rgb(220 38 38 / 0.1)',
      primaryInk: '#b91c1c',
      onPrimary: '#ffffff',
      appGlow: 'rgb(220 38 38 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #450a0a 0%, #991b1b 44%, #dc2626 76%, #ef4444 100%)',
      displayGradientTight: 'linear-gradient(100deg, #450a0a 0%, #dc2626 100%)',
      brandGradient: 'linear-gradient(150deg, #fca5a5 0%, #ef4444 48%, #991b1b 100%)',
      ctaGradient: 'linear-gradient(180deg, #dc2626 0%, #b91c1c 100%)',
    },
    dark: {
      primary: '#f87171',
      primaryHover: '#fca5a5',
      primarySoft: '#fca5a5',
      primaryWash: 'rgb(248 113 113 / 0.14)',
      primaryInk: '#f87171',
      onPrimary: '#450a0a',
      appGlow: 'rgb(248 113 113 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #fef2f2 0%, #fecaca 44%, #fca5a5 76%, #f87171 100%)',
      displayGradientTight: 'linear-gradient(100deg, #fef2f2 0%, #f87171 100%)',
      brandGradient: 'linear-gradient(150deg, #fca5a5 0%, #ef4444 48%, #991b1b 100%)',
      ctaGradient: 'linear-gradient(180deg, #dc2626 0%, #b91c1c 100%)',
    },
  },
  /** tangerine — turuncu; yemek, alışveriş, enerjik tanıtım */
  tangerine: {
    light: {
      primary: '#c2410c',
      primaryHover: '#9a3412',
      primarySoft: '#ea580c',
      primaryWash: 'rgb(194 65 12 / 0.1)',
      primaryInk: '#9a3412',
      onPrimary: '#ffffff',
      appGlow: 'rgb(194 65 12 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #431407 0%, #9a3412 44%, #c2410c 76%, #ea580c 100%)',
      displayGradientTight: 'linear-gradient(100deg, #431407 0%, #c2410c 100%)',
      brandGradient: 'linear-gradient(150deg, #fdba74 0%, #f97316 48%, #9a3412 100%)',
      ctaGradient: 'linear-gradient(180deg, #c2410c 0%, #9a3412 100%)',
    },
    dark: {
      primary: '#fb923c',
      primaryHover: '#fdba74',
      primarySoft: '#fdba74',
      primaryWash: 'rgb(251 146 60 / 0.14)',
      primaryInk: '#fb923c',
      onPrimary: '#431407',
      appGlow: 'rgb(251 146 60 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #fff7ed 0%, #fed7aa 44%, #fdba74 76%, #fb923c 100%)',
      displayGradientTight: 'linear-gradient(100deg, #fff7ed 0%, #fb923c 100%)',
      brandGradient: 'linear-gradient(150deg, #fdba74 0%, #f97316 48%, #9a3412 100%)',
      ctaGradient: 'linear-gradient(180deg, #c2410c 0%, #9a3412 100%)',
    },
  },
  /** jade — yeşim; finans, sağlık, sürdürülebilirlik */
  jade: {
    light: {
      primary: '#047857',
      primaryHover: '#065f46',
      primarySoft: '#059669',
      primaryWash: 'rgb(4 120 87 / 0.1)',
      primaryInk: '#065f46',
      onPrimary: '#ffffff',
      appGlow: 'rgb(4 120 87 / 0.06)',
      displayGradient: 'linear-gradient(112deg, #022c22 0%, #065f46 44%, #047857 76%, #059669 100%)',
      displayGradientTight: 'linear-gradient(100deg, #022c22 0%, #047857 100%)',
      brandGradient: 'linear-gradient(150deg, #6ee7b7 0%, #10b981 48%, #065f46 100%)',
      ctaGradient: 'linear-gradient(180deg, #047857 0%, #065f46 100%)',
    },
    dark: {
      primary: '#34d399',
      primaryHover: '#6ee7b7',
      primarySoft: '#6ee7b7',
      primaryWash: 'rgb(52 211 153 / 0.14)',
      primaryInk: '#34d399',
      onPrimary: '#022c22',
      appGlow: 'rgb(52 211 153 / 0.12)',
      displayGradient: 'linear-gradient(112deg, #ecfdf5 0%, #a7f3d0 44%, #6ee7b7 76%, #34d399 100%)',
      displayGradientTight: 'linear-gradient(100deg, #ecfdf5 0%, #34d399 100%)',
      brandGradient: 'linear-gradient(150deg, #6ee7b7 0%, #10b981 48%, #065f46 100%)',
      ctaGradient: 'linear-gradient(180deg, #047857 0%, #065f46 100%)',
    },
  },
} as const

export type PaletteName = keyof typeof palettes

/**
 * Motion sözleşmesi (v3). `animation` v2 değerlerini geriye dönük uyum için
 * taşır; yeni kod bunu okur. @ahmetakyapi/ui `DUR` / `SPRING` ile aynı sayılar.
 */
export const motion = {
  ease: [0.22, 1, 0.36, 1] as const,
  dur: { fast: 0.16, base: 0.28, slow: 0.5, page: 0.6 },
  spring: {
    snappy: { type: 'spring', stiffness: 500, damping: 40 },
    soft: { type: 'spring', stiffness: 120, damping: 22, mass: 0.8 },
  },
  stagger: 0.06,
} as const

export const theme = {
  colors,
  fonts,
  spacing,
  radii,
  shadows,
  animation,
  motion,
  gradients,
  horizons,
  roles,
  palettes,
  chart,
} as const

export default theme
