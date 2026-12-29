# Öğrenilen Hatalar — Tekrarlama

Her proje sonrası tespit edilen hatalar buraya eklenir.

**Nasıl okunur**: Tamamını değil, İNDEKSİ oku; projenin stack'ine ve işine
değen kategorilerin kayıtlarını aç (`rules/context-curation.md` bütçeleri).
**Numara sözleşmesi**: yeni kayıt = dosyadaki en büyük numara + 1; numara
asla yeniden kullanılmaz (çapraz referanslar `#N`ye bağlıdır). Bayatlayan
kayıt silinmez, başına `> **Durum**: bayat (yerine: #N / guides/X)` notu alır.

## İndeks

| Kategori | Kayıtlar | Etiketler |
|----------|----------|-----------|
| Next.js | 1–4 | next, hydration, tema, dynamic |
| PostgreSQL / Database | 5–7 | db, neon, serverless, migration |
| Motion (eski adıyla Framer Motion) | 8–10 | motion, animasyon |
| TypeScript | 11 | ts |
| Vercel / Deployment | 12–13 | deploy, env |
| Genel | 14–15, 26–27 | süreç |
| Mimio'dan Öğrenilenler | 16–18 | tema, next-themes |
| DigyNotes'tan Öğrenilenler | 19–21 | tema, css |
| Keskealsaydım'dan Öğrenilenler | 22–25 | monorepo, shadcn |
| Landing Template | 28–32, 38–41 | landing, tailwind, hero, seo |
| Server Component & Async Context | 33–37 | next, rsc, async |
| Impeccable Denetiminden | 42–57 | denetim, doğrulama, ci, kilit, hook |
| Agentic UI / AG-UI (önleyici) | 58–73 | agentic, tool, copilotkit, güvenlik |
| Next 16 · Tailwind v4 · motion Dönemi | 74–98 | next16, v4, motion, figür, film |
| Ekosistem Altyapısı (hook, test, script) | 99 | hook, test-fixture, enforcement |
| VPS · Ortam Değişkeni · Yayın | 100–101 | vps, env, seo, robots, e-posta, github-actions |
| Kapsamlı Kod Denetimi (2026-10-20) | 102–106 | hook, cwd, tailwind-source, paket, server-action, tema, form, agentic |
| Geo Tour'dan Öğrenilenler (2026-10-26) | 107–114 | motion, safari, clip-path, view-timeline, og, whatsapp, hydration, intersection-observer, vercel-protection, canlı-önizleme, iframe, güvenlik-başlığı |
| Nimbstia'dan Öğrenilenler (2026-11-03) | 115–119 | tasarım, okunabilirlik, renk-dengesi, font, readme-görseli, i18n, webview |
| Görsel Katalog Turları (2026-11-17) | 120–127 | storybook, kapsam, play, hero, kontrast, koyu-tema, ızgara, a11y |
| Açık Karo Projesinden (2026-12-05) | 128–134 | canlı-önizleme, hedefleme, panel, duyarlılık, üst-çubuk, buton, tarama |
| Sayfa Sonu ve Afiş Turu (2026-12-08) | 135 | storybook, kapsam, ci, ci-local |
| Kırmızı CI Taraması (2026-12-11) | 136–137 | github-actions, npm-yayın, vercel-önizleme, ci-local, e-posta |
| Katalog Telefon Taraması (2026-12-17) | 138 | storybook, taşma, grid, mobil, imleç-katmanı |
| Zanaat Turu Kararları (2026-12-19) | 139 | server-component, onClick, şablon, ci-local, verify-anatomy |
| Kapsamlı Denetim (2026-12-22) | 140 | eval, eval-check, sessiz geçiş, yol |
| Katalog Turu (2026-12-25) | 141–147 | storybook, adres, eval, sızıntı, kopyalama, yayın derlemesi, blok hizası, tanımsız token, yükleme ekranı, boştaki yük |

---

## Next.js

### 1. next-themes Hydration Mismatch

> **2026-10-03:** Yeni projelerde next-themes yok: tema çerezden sunucuda basılır (`guides/03-theming.md`), `mounted` guard gerekmez. Bu kayıt next-themes kullanan eski projeler (ahmetakyapi.com) için geçerli.


**Hata**: `Warning: Text content did not match. Server: "dark" Client: "light"`

**Sebep**: `<html>` tag'ine `suppressHydrationWarning` eklenmemiş

**Çözüm**:

```tsx
// app/layout.tsx
<html lang="tr" suppressHydrationWarning>
```

**Ekstra**: Tema bağımlı UI için `mounted` state bekle:

```tsx
const [mounted, setMounted] = useState(false)
useEffect(() => setMounted(true), [])
if (!mounted) return null  // veya skeleton
```

### 2. Three.js / SSR Çakışması

**Hata**: `ReferenceError: window is not defined` — server-side render sırasında

**Sebep**: Three.js/R3F bileşenleri SSR ile uyumsuz

**Çözüm**:

```tsx
const ThreeBackground = dynamic(() => import('@/components/ThreeBackground'), { ssr: false })
```

**Kural**: Three.js, canvas, WebGL kullanan tüm bileşenler `dynamic` ile import edilmeli.

### 3. App Router'da `params` await Edilmemesi

> **2026-10-03:** Next 16'da senkron erişim tamamen kalktı; `cookies()`, `headers()`, `draftMode()` ve metadata görsel fonksiyonlarının `params`ı da Promise. Tip için global `PageProps<"/r">` (#77).


**Hata**: Next.js 15'te `params` bir Promise oldu

**Çözüm**:

```tsx
// Next.js 15+
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
}
```

### 4. `useSearchParams` Suspense Boundary

**Hata**: `useSearchParams() should be wrapped in a suspense boundary`

**Çözüm**: `useSearchParams` kullanan bileşeni `<Suspense>` ile sar

---

## PostgreSQL / Database

### 5. Serverless'ta pg Pool Sorunu

**Hata**: Vercel'de her request yeni connection açıyor, timeout'lar oluşuyor

**Sebep**: `pg` kütüphanesi serverless için optimize edilmemiş

**Çözüm**: Neon Postgres için `@neondatabase/serverless` kullan:

```ts
import { neon } from '@neondatabase/serverless'
const sql = neon(process.env.DATABASE_URL!)
```

### 6. Migration Sonrası Tip Uyumsuzluğu

**Hata**: DB'ye kolon eklendi ama TypeScript tipler güncellenmedi

**Çözüm**: Her migration sonrası Drizzle/Prisma ile tip yeniden üret:

```bash
npx drizzle-kit generate && npx drizzle-kit migrate
# veya
npx prisma generate
```

### 7. `ON DELETE CASCADE` Unutulması

**Hata**: Parent silince orphan kayıtlar kalıyor

**Kural**: Her foreign key tanımında `ON DELETE` davranışını açıkça belirt

---

## Motion (eski adıyla Framer Motion)

### 8. `layoutId` Key Çakışmaları

**Hata**: Aynı `layoutId`'ye sahip birden fazla element, animasyon bozulması

**Sebep**: Liste öğelerinde unique olmayan `layoutId`

**Çözüm**: `` layoutId={`card-${item.id}`} `` şeklinde unique yap

### 9. `AnimatePresence` mode="wait" Unutulması

**Hata**: Çıkış animasyonu beklenmiyor, yeni eleman üstüne bindirilmiyor

**Çözüm**:

```tsx
<AnimatePresence mode="wait">
  <motion.div key={currentPage} ... />
</AnimatePresence>
```

### 10. Server Component'te Framer Motion

> **2026-10-03:** Paket artık `motion`, import `motion/react`. Kökte `LazyMotion strict` varsa bileşende `m.*` kullanılır; `'use client'` şartı aynen geçerli.


**Hata**: `You're importing a component that needs useState...`

**Çözüm**: Framer Motion kullanan tüm bileşenler `'use client'` direktifi içermeli

---

## TypeScript

### 11. `as const` Olmadan Tuple

**Hata**: `[0.22, 1, 0.36, 1]` tipi `number[]` olarak çıkarılıyor

**Çözüm**:

```ts
const EASE = [0.22, 1, 0.36, 1] as const  // readonly [0.22, 1, 0.36, 1]
```

---

## Vercel / Deployment

### 12. Environment Variable Eksikliği

**Hata**: Build geçiyor, production'da runtime error

**Kural**: Her yeni env var için:

1. `.env.local` — local
2. Vercel dashboard → Settings → Environment Variables
3. `.env.example` dosyasına ekle (değer olmadan)

### 13. `NEXT_PUBLIC_` Prefix Unutulması

**Hata**: Client-side'da env var `undefined`

**Kural**: Client'ta erişilecek env varlar `NEXT_PUBLIC_` ile başlamalı

---

## Genel

### 14. `useCallback`/`useMemo` Bağımlılık Dizisi

**Hata**: Stale closure — eski değerler kullanılıyor

**Kural**: ESLint `exhaustive-deps` uyarılarını asla yoksayma

### 15. Tailwind Dark Mode Sınıf Karışıklığı

> **2026-10-03:** Tailwind v4 + token mimarisinde `dark:` hiç kullanılmaz; tema `data-theme` ile katman 1 token'larını yeniden tanımlayarak döner (`guides/02-design-tokens.md` § 8). `darkMode: 'class'` diye bir ayar da yok.


**Hata**: `dark:bg-gray-900` çalışmıyor

**Sebep**: `tailwind.config` içinde `darkMode: 'class'` yok veya `<html>` üzerinde `.dark` class eksik

**Çözüm**: next-themes + `darkMode: 'class'` kombinasyonu

---

## Mimio'dan Öğrenilenler (next-themes Alternatifleri)

> Bu kategorinin Hata ve Çözüm gövdeleri `knowledge/archive/mistakes-mimio.md`de.

### 16. next-themes Olmadan FOUC Önleme

**Kural**: tema çerezden sunucuda basılır (`guides/03-theming.md`); satır içi script yalnız çerezi okuyamayan statik sitede.

### 17. Tailwind v4: `tailwind.config.ts` Yok

**Kural**: ayar `globals.css` içinde; ham roller `:root[data-theme]`, köprü `@theme inline`.

### 18. `background-attachment: fixed` Mobilde Çalışmaz

**Kural**: mobil genişlikte `background-attachment: scroll`; `fixed` kaydırırken titrer.

---

## DigyNotes'tan Öğrenilenler

### 19. React Quill SSR Sorunu

**Hata**: `react-quill` Next.js'de SSR ile çalışmaz

**Çözüm**: `dynamic` import ile yükle:

```tsx
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false })
```

### 20. Prisma Generate Build'de Unutulması

**Hata**: Vercel build'de `PrismaClientInitializationError`

**Sebep**: `prisma generate` build öncesi çalıştırılmadı

**Çözüm**:

```json
{ "scripts": { "build": "prisma generate && next build" } }
```

### 21. Scroll Lock'ta `position: fixed` ile Scroll Pozisyonu Kaybolması

**Hata**: Modal açıldığında body'e `overflow: hidden` + `position: fixed` eklenince sayfa başa atlar

**Çözüm**: `top: var(--scroll-lock-top, 0)` ile scroll pozisyonunu sakla, kapanışta geri yükle:

```ts
document.documentElement.style.setProperty('--scroll-lock-top', `-${window.scrollY}px`)
// Kapatınca:
const scrollY = parseInt(style.getPropertyValue('--scroll-lock-top') || '0')
window.scrollTo(0, -scrollY)
```

---

## Keskealsaydım'dan Öğrenilenler

### 22. Vite Chunk Boyutu Uyarısı (`> 500kB`)

**Hata**: `Some chunks are larger than 500 kB after minification`

**Çözüm**:

1. Route bazlı lazy loading: `const Page = lazy(() => import('./pages/X'))`
2. `vite.config.ts`'de `manualChunks`:

```ts
build: {
  rollupOptions: {
    output: {
      manualChunks: { vendor: ['react', 'react-dom'] }
    }
  }
}
```

### 23. Go Backend + Frontend Vercel Deploy

**Hata**: Go API + Vite frontend'i Vercel'de nasıl deploy edilir bilinmiyor

**Çözüm**: `vercel.json` ile rewrite kuralları:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/$1" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

**Not**: Go için `api/` dizini Vercel Serverless Functions olarak çalışır.

### 24. ESLint Config Dosyası Bulunamadı

**Hata**: `ESLint couldn't find a configuration file`

**Sebep**: Frontend alt dizininde ayrı eslint config gerekiyor

**Çözüm**: `frontend/.eslintrc.cjs` oluştur ve `@typescript-eslint/*` paketlerini kur

### 25. DB Migration'ları Geri Dönük Değiştirme

**Hata**: Var olan migration dosyasını düzenlemek

**Kural**: Migration dosyaları immutable'dır — değişiklik için her zaman yeni migration dosyası oluştur

---

## Genel (Tüm Projelerden)

### 26. Hardcoded Renk Değerleri Kullanmak

**Hata**: `bg-white`, `text-gray-900`, `border-gray-200`, `rgba(255,255,255,0.04)`

**Kural**: Her zaman CSS variable veya Tailwind token kullan

```tsx
// ❌ Yanlış
<div className="bg-white dark:bg-gray-900">
<div style={{ background: "rgba(255,255,255,0.04)" }}>

// ✅ Doğru (Mimio/ahmetakyapi stili)
<div className="bg-(--color-surface)">
<div className="glass">
```

### 27. `font-variant-numeric` Sayı Gösterimlerinde

**Hata**: Rakamlar satır içinde farklı genişliklerde — tablo hizalama bozulur

**Çözüm**:

```css
.number-ticker { font-variant-numeric: tabular-nums; }
```

Finance/istatistik uygulamalarında her sayı gösterimi için.

---

## Landing Template'ten Öğrenilenler

### 28. `postcss.config.js` Eksikliği — Tailwind Utility'leri Çalışmaz

> **2026-10-03:** v4'te yapılandırma `postcss.config.mjs` → `{ plugins: { "@tailwindcss/postcss": {} } }`, CSS'te `@import "tailwindcss";`. `tailwindcss` + `autoprefixer` eklentisi v3'e özgü. Ders aynı: config yoksa utility sessizce hiç üretilmez.


**Hata**: Sayfada dark background var, gradient text çalışıyor ama flex/grid/padding gibi utility class'ları hiç uygulanmıyor

**Sebep**: Next.js, `postcss.config.js` olmadan `tailwind.config.ts`'i otomatik işlemiyor. `@tailwind base/components/utilities` directive'leri tarayıcıya ham olarak gidiyor ve ignore ediliyor. `@layer` içindeki custom CSS ise native CSS Cascade Layers olarak çalışmaya devam ediyor — bu yüzden `.glass`, `.text-gradient` gibi class'lar çalışıyor ama utility class'lar çalışmıyor.

**Çözüm**: Proje kökünde `postcss.config.js` oluştur:

```js
module.exports = {
  plugins: { tailwindcss: {}, autoprefixer: {} },
}
```

**Kural**: Yeni Next.js + Tailwind kurulumlarında `postcss.config.js`'i kontrol et.

### 29. `enableSystem: true` ile Hydration Mismatch

> **2026-10-03:** next-themes kullanılmayan yeni projelerde bu sorun yok; `enableSystem` yerine varsayılan tema ürün sorusundan seçilir.


**Hata**: `Error: Text content does not match server-rendered HTML`

**Sebep**: `enableSystem: true` olan ThemeProvider — server "light" render eder, client browser'ın `prefers-color-scheme: dark`'ını detect eder ve temayı değiştirir. `suppressHydrationWarning` `<html>` class mismatch'ini susturur ama React virtual DOM ile client DOM arasındaki theme-dependent renderları susturmaz.

**Çözüm**: `enableSystem` kaldır, `disableTransitionOnChange` ekle:

```tsx
<ThemeProvider attribute="class" defaultTheme="light" disableTransitionOnChange>
```

**Kural**: `enableSystem` sadece SSR'siz (pure client-side) projelerde güvenli.

### 30. Dark-Only Tailwind Renkleri Light Temada Görünmez Olur

**Hata**: Light temaya geçince card başlıkları, badge metinleri, metric değerleri kaybolur

**Sebep**: `text-slate-50`, `text-slate-100` gibi neredeyse-beyaz renkler dark card'larda iyi görünür ama `.glass` bileşeni light modda `rgba(255,255,255,0.84)` background'una döner — bu renklerin üstünde görünmez olurlar.

**Çözüm**: Her text rengi için `dark:` prefix'li alternatif yaz:

```tsx
// ❌ Sadece dark temada çalışır
<h3 className="text-slate-100">
<p className="text-slate-400">

// ✅ Her iki temada da çalışır
<h3 className="text-slate-900 dark:text-slate-100">
<p className="text-slate-600 dark:text-slate-400">
```

**Kural**: Yeni bileşen yazarken mutlaka hem `light` hem `dark` class'larını birlikte tanımla. Sadece `dark:` prefix'li varyant yazmak yetmez.

### 31. Dekoratif UI Mockup'larında Dark-Only Shell Stilleri

**Hata**: Light temaya geçince hero bölümündeki "browser + dashboard" mockup'ı border/shadow olmadan havada asılı görünür; browser bar ve traffic light dots kaybolur

**Sebep**: Browser shell, browser bar ve içindeki elementler `ring-white/[0.06]`, `bg-white/[0.02]`, `border-white/[0.05]` gibi dark background'a göre yazılmış — light temada tamamı şeffaf/görünmez olur

**Çözüm**: Her katman için `dark:` prefix'li çift tanım yaz:

```tsx
{/* Shell */}
<div className="border border-slate-200/80 bg-white/60 shadow-slate-300/50
                dark:border-white/[0.06] dark:bg-transparent dark:shadow-black/50">

{/* Browser bar */}
<div className="border-b border-slate-200/70 bg-slate-100/70
                dark:border-white/[0.05] dark:bg-white/[0.02]">

{/* Address bar */}
<div className="border border-slate-200/80 bg-white/70
                dark:border-white/[0.06] dark:bg-white/[0.04]">
```

**Kural**: `.glass` class'ı zaten light/dark geçişini yönetir ama product screenshot/mockup gibi iç içe dekoratif elementler kendi `dark:` varyantlarını taşımalı. İçerideki dashboard içeriği kasıtlı olarak koyu kalabilir (gerçek ürün UI'ını simüle eder).

### 32. Next.js `.next` Cache — Hydration Mismatch Yanlış Tanı

**Hata**: `Text content did not match. Server: "Pulse" Client: "PROJECT_NAME"` — kod doğru güncellenmiş olmasına rağmen

**Sebep**: `.next` dizinindeki derlenmiş bundle stale kalıyor; hot reload server bundle'ı günceller ama client bundle eski hallini serve etmeye devam edebilir

**Çözüm**:

```bash
pkill -f "next dev"
rm -rf .next
npm run dev
```

Ardından tarayıcıda hard refresh (`Cmd+Shift+R`).

**Kural**: Hydration mismatch'te önce kodu kontrol et, sonra cache'i temizle.

---

## Server Component & Async Context

### 33. Nested Server Component'te Async Context Kaybı

**Hata**: Parent Server Component'teki `await` sonucu child Server Component'e geçemiyor

**Sebep**: Her Server Component kendi async context'inde çalışır, parent'ın scope'unu miras almaz

**Çözüm**: Veriyi prop olarak geç veya ortak data-fetching fonksiyonu kullan:

```tsx
// Parent
export default async function Layout({ children }) {
  const user = await getUser()
  return <Sidebar user={user}>{children}</Sidebar>
}

// Child — kendi fetch'ini yapar (React dedupe eder)
export default async function Page() {
  const user = await getUser() // ayni istek dedupe edilir
}
```

### 34. Drizzle Migration Rollback Yokluğu

**Hata**: Production migration başarısız oldu, geri alınamıyor

**Sebep**: Drizzle ORM'de built-in rollback mekanizması yok

**Çözüm**: Her migration için manuel rollback SQL'i hazırla:

```sql
-- migrations/0005_add_status_column.sql
ALTER TABLE posts ADD COLUMN status text DEFAULT 'draft';

-- migrations/0005_add_status_column.rollback.sql (manuel oluştur)
ALTER TABLE posts DROP COLUMN status;
```

**Kural**: Production migration öncesi rollback planı olmalı. Breaking change'ler iki aşamada yapılmalı (additive → migrate data → remove old).

### 35. Vercel Edge Function Limitleri

**Hata**: Edge Runtime'da `crypto`, `fs`, `path` gibi Node.js API'ları undefined

**Sebep**: Edge Runtime = V8 isolate, tam Node.js değil

**Kural**:
- Edge'de çalışan route'lar: `export const runtime = 'edge'`
- Node.js gerektiren route'lar: `export const runtime = 'nodejs'` (varsayılan)
- Edge limitleri: 128KB bundle, 30s timeout, sınırlı API

### 36. Framer Motion Bundle Size Şişmesi

> **2026-10-03:** Import yolu `motion/react` (+ `motion/react-m`), `framer-motion` değil. `LazyMotion` `strict` ile: yanlışlıkla yazılan `motion.div` çalışma anında hata verir, paketi sessizce büyütmez (`guides/04-motion.md` § 1).


**Hata**: Client bundle'da Framer Motion ~40KB gzip yer kaplıyor

**Çözüm**: Sadece kullanılan modülleri import et:

```tsx
// ❌ Tüm kütüphane import edilir
import { motion } from 'framer-motion'

// ✅ Tree-shake edilebilir (framer-motion v11+)
import { m, LazyMotion, domAnimation } from 'framer-motion'

// Layout'ta bir kez:
<LazyMotion features={domAnimation}>
  {children}
</LazyMotion>

// Bileşende:
<m.div animate={{ opacity: 1 }} />
```

### 37. npm Workspace Dependency Conflict

**Hata**: `ERESOLVE` — workspace paketleri arasında peer dependency çakışması

**Çözüm**:

```bash
# .npmrc dosyasında
legacy-peer-deps=true
# veya
strict-peer-deps=false
```

**Kural**: Workspace paketlerinde ortak bağımlılıklar (react, next) root package.json'da tanımlanmalı.

## Landing Page / Hero Tasarımı

### 38. Gradient Text Satır Kırılması
**Hata**: `<span className="text-gradient">Çiz, Tahmin Et</span>` gibi gradient text'ler responsive'de garip yerlerde kırılıyor (tek kelime alt satıra düşüyor)
**Çözüm**: Gradient text'i kısa tut veya satır kırılmasını kontrol et:
```tsx
// ❌ Yanlış — kırılma noktası öngörülemez
Arkadaşlarınla <span className="text-gradient">Çiz, Tahmin Et</span> ve Eğlen!

// ✅ Doğru — kırılmayı kontrol et
Çiz, Tahmin Et
<br />
<span className="text-gradient">ve Eğlen!</span>
```

### 39. Avatar/Renk Seçici Düzensiz Layout
**Hata**: 12 renk butonu iki satıra bölündüğünde ilk satır input yanında, ikinci satır altında — düzensiz görünüyor
**Çözüm**: Tek satır `overflow-x-auto` ile veya input'tan ayrı bölüm olarak yerleştir:
```tsx
// ✅ Compact single row
<div className="flex items-center gap-1.5 overflow-x-auto py-1">
  {AVATAR_COLORS.map(color => (
    <button className="w-5 h-5 rounded-full shrink-0" style={{ backgroundColor: color }} />
  ))}
</div>
```

### 40. Emoji İkon Kullanımı Landing Page'de
**Hata**: Feature kartlarında 🎨 🇹🇷 📱 gibi emoji'ler profesyonel görünmüyor, platform'lar arası tutarsız
**Çözüm**: SVG ikonlar kullan (lucide-react veya inline SVG). Emoji sadece playful/informal bölümlerde:
```tsx
// ❌ Emoji ikon
<div className="text-xl">🎨</div>

// ✅ SVG ikon
<svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
  <path ... />
</svg>
```

### 41. Hero Form Kartı Çok Kalabalık
**Hata**: Hero'da isim + renk + oda kodu + katıl + oluştur hepsi bir glass card'da — çok kalabalık
**Çözüm**: Avatar preview (seçilen renkle) + divider + mantıksal gruplama ile düzenle. Renk seçiciyi küçük tut (w-5 h-5).

---

## Impeccable Denetiminden Öğrenilenler

> 2026-08-16 — `impeccable` detector'ı (59 kural) dev-starter'a uygulandığında
> çıkan 16 bulgunun kök nedenleri. Tarama: `npm run design:detect`

### 42. Degrade Metin Fallback'siz Bırakılırsa Görünmez Olur
> **Not (2026-08-16)**: Bu kayıt başta "degrade metin yasak" diyordu. Yasak
> kaldırıldı — sorun degradenin kendisi değil, fallback'in eksikliğiymiş.

**Hata**: `bg-clip-text` + `-webkit-text-fill-color: transparent` (veya Tailwind'in
`text-transparent`'ı) **koşulsuz** yazılıyordu. `background-clip: text` desteklenmeyen
bir yerde harfin dolgusu şeffaf kalır ama arkasına degrade basılmaz — metin
**tamamen kaybolur**. Üç projede birden bulundu: `ahmetakyapi.com`, `onepiece-hub`,
ve `dev-starter` template'leri.

**Çözüm**: Önce solid renk, kırpma `@supports` içinde:
```css
.display-ink { color: var(--text-strong); }        /* fallback ÖNCE */

@supports (background-clip: text) or (-webkit-background-clip: text) {
  .display-ink {
    background-image: var(--display-gradient);
    background-clip: text;
    -webkit-text-fill-color: transparent;
    padding-bottom: 0.06em;   /* g, y, ş kırpılmasın */
  }
}
```
Bu deseni `acilis-zili` zaten uyguluyordu — descender düzeltmesi dahil.

**Ayrıca**: Uzun cümleyi degrade span'e koyma, satır kırılması öngörülemez olur
(#23). Kısa vurgu kelimesi ve display metni sorunsuz.

### 43. Token Doğru, Kullanım Sapmış — Degrade Çoğalması
**Hata**: `tokens.ts → gradients.logo` zaten doğru marka rotasını (indigo→blue→cyan)
tanımlıyordu, ama **hiçbir template onu kullanmıyordu**. Bunun yerine her dosyada elle
yazılmış varyantlar birikmişti:

| Yer | Yazılan |
|-----|---------|
| landing/Header | `from-indigo-500 via-violet-500 to-cyan-400` |
| fullstack/Header | `from-indigo-500 via-blue-500 to-cyan-400` |
| Hero/CTA butonu | `from-indigo-600 to-violet-600` |
| Hero sidebar | `from-indigo-500 to-violet-600` |
| Testimonial avatar | 3 ayrı degrade |

Beşi de "marka degradesi" olduğunu sanıyordu; hiçbiri aynı değildi. Üstelik `violet`
marka paletinde **hiç yoktu** — indigo→violet en tanınır AI tell'i.

**Kök neden**: Token tanımlıydı ama *utility olarak açığa çıkarılmamıştı*. Tanımlamak
yetmiyor — `bg-signature` gibi tek satırlık bir kullanım yolu olmazsa herkes elle yazar.

**Çözüm**: `gradients.signature` + `backgroundImage.signature` → `bg-signature`.
Degrade yalnızca 3 yerde: birincil eylem, marka döşemesi, seçili gezinme satırı.
Bkz. `rules/design-tokens.md → Degrade Kuralları`.

### 44. `width`/`height` Animasyonu — Layout Thrash
**Hata**: CustomCursor üç dosyada da `transition: 'width 0.2s, height 0.2s'` kullanıyordu.
Layout property'leri animate etmek her karede reflow tetikler.

**İnce nokta**: Naif düzeltme (transition'ı `transform`'a çevirmek) imleci bozar —
framer-motion konumu da `transform` ile yazdığı için x/y takibi de gecikir ve imleç
fareden geri kalır. Ölçek **iç katmana** alınmalı:
```tsx
// ✅ Dış katman konum (transition yok) — iç katman ölçek
<motion.div style={{ x, y, translateX: '-50%', translateY: '-50%', transition: 'opacity 0.2s' }}>
  <div className="h-8 w-8 transition-transform duration-200"
       style={{ transform: `scale(${isHover ? 1.25 : 1})` }} />
</motion.div>
```

### 45. Detector Kendi Yorumunu Yakalar
**Hata**: `background-clip:text` ifadesini bir CSS *yorumunda* açıklarken detector onu
gerçek kullanım sandı ve bulgu üretti.
**Çözüm**: Yasaklı kalıbı yorumda birebir yazma — tarif et ("metne degrade kırpmak").
Gerçekten gerekiyorsa satır içi istisna: `/* impeccable-disable <rule>: gerekçe */`

### 46. Kural Kağıtta, İhlal Kodda
**Hata**: `uiux-agent.md` "Emoji icon kullanma — lucide-react kullan" diyordu, ama
`templates/nextjs-fullstack/app/page.tsx` emoji ikon kullanıyordu (#40 zaten kayıtlıydı).
Kural yazılmıştı, template'e uygulanmamıştı.
**Çözüm**: Her kural için çalıştırılabilir bir kontrol olmalı. `scripts/health-check.sh`
12. kategori + `hooks/quality-scan.sh` 6. adım bu kuralları commit anında zorlar.

### 47. Impeccable — npm CLI ile Plugin Versiyonu Aynı Değil

> **2026-10-03:** impeccable 3.0.0'da ekosistemden kaldırıldı (`design:detect`, hook adımı ve `.impeccable/` silindi). Kayıt tarihçe olarak duruyor.

**Hata**: Claude Code plugin'i GitHub'dan geliyor ve `4.1.1`; npm'deki `impeccable` CLI ise
`3.6.0`. `"impeccable": "^4.1.1"` yazınca `npm install` → `ETARGET no matching version`.
**Çözüm**: devDependency'yi npm'deki sürüme pinle (`^3.6.0`), plugin'i ayrı güncelle:
```bash
npm view impeccable version          # npm CLI sürümü
claude plugin update impeccable      # plugin sürümü (ayrı kanal)
```

### 48. npm Paketi Kırık Yayınlandı — Entry Point Uyuşmazlığı
**Hata**: `tsup tokens.ts --format esm,cjs --dts` çıktıyı `dist/tokens.*` olarak üretiyordu,
ama `package.json` `main`/`module`/`types`/`exports` alanları `dist/index.*` işaret ediyordu.
Paket npm'e yayınlandı ve 5 ay boyunca import edilemez halde kaldı — build başarılı olduğu
için kimse fark etmedi.
**Çözüm**: Entry'yi isimlendir, ve yayın öncesi `npm pack --dry-run` ile içeriği doğrula:
```jsonc
// ✅ çıktı dist/index.* olur
"build": "tsup --entry.index=tokens.ts --format esm,cjs --dts"
```
```bash
npm pack --dry-run --workspace=packages/@ahmet/theme   # tarball içeriğini listele
```
**Kural**: `npm publish` öncesi `files` listesi ile gerçek build çıktısı birebir eşleşmeli.

**Neden CI yakalamadı**: `ci.yml`'deki doğrulama adımı `dist/tokens.js`'i require
ediyordu — yani build'in *ürettiği* dosyayı. `package.json`'un *işaret ettiği*
`dist/index.js`'e hiç bakmadı. Artefaktı test etmek sözleşmeyi test etmek değildir.
Artık `scripts/verify-package-exports.mjs` manifest'in vaat ettiği her yolu
(`main`, `module`, `types`, `exports`, `files`) kontrol edip giriş noktalarını
gerçekten yüklüyor:
```bash
npm run verify:exports
```

### 49. Template'de Lint Script Var, Config Yok

> **2026-10-03:** Next 16'da `next lint` kaldırıldı ve `.eslintrc.json` artık doğru çözüm değil: şablonlar flat config `eslint.config.mjs` (`eslint-config-next/core-web-vitals` + `/typescript`) ve `"lint": "eslint"` taşır. `next build` lint çalıştırmaz; CI'da ayrı adım. Genel kural aynen geçerli.

**Hata**: Her iki şablonda da `"lint": "next lint"` script'i ve `eslint` +
`eslint-config-next` bağımlılıkları vardı, ama **ESLint config dosyası yoktu**.
Sonuç: üretilen her projede `npm run lint` linting yapmak yerine interaktif kurulum
sihirbazına düşüyordu — yani CI'da asılı kalır, yerelde sessizce atlanır.
**Çözüm**: `.eslintrc.json` şablona dahil edilmeli:
```json
{ "extends": "next/core-web-vitals" }
```
**Genel kural**: Bir script `package.json`'da varsa, çalıştığı doğrulanmış olmalı.
Bağımlılığı eklemek yetmez — konfigürasyonu da şablonla birlikte gelmeli.

### 50. Bozuk `eslint-disable` Açıklaması
**Hata**: Açıklama tire ile eklenmişti; ESLint tireden sonrasını **ek kural adı** sandı:
```tsx
// ❌ "static decorative list" ve "order never changes" kural adı sanılır
// eslint-disable-next-line react/no-array-index-key — static decorative list, order never changes
```
İki adet `Definition for rule ... was not found` hatası üretiyordu — yani disable
satırının kendisi lint'i kırıyordu.
**Çözüm**: Açıklama `--` ile ayrılır. Ama repo kuralı "disable yazma, sorunu çöz"
olduğu için doğrusu key'i index'ten kurtarmaktır:
```tsx
// ✅ index'e dayanmayan stabil key — disable'a gerek yok
const track = ['a', 'b'].flatMap((lap) => LOGOS.map((name) => ({ id: `${lap}-${name}`, name })))
{track.map(({ id, name }) => <span key={id}>{name}</span>)}
```

### 51. `npm ci --omit=optional` Build'i Kırar

> **2026-10-03:** impeccable kaldırıldığı için CI'daki `PUPPETEER_SKIP_DOWNLOAD` de kalktı; `--omit=optional` dersi geçerli.

**Hata**: impeccable puppeteer'ı opsiyonel bağımlılık olarak çekiyor (~150MB Chrome).
CI'da atlamak için `npm ci --omit=optional` denendi — build şu hatayla kırıldı:
```
Error: Cannot find module @rollup/rollup-darwin-arm64
```
**Sebep**: Rollup'ın platforma özel native binary'si de bir `optionalDependency`.
`--omit=optional` onu da atıyor, `tsup --dts` rollup'a dayandığı için build ölüyor.
Aynısı esbuild ve swc için de geçerli — hepsi platform binary'sini optional tutar.
**Çözüm**: Optional'ları toptan atma; sadece asıl ağır olan indirmeyi atla:
```yaml
- run: npm ci
  env:
    PUPPETEER_SKIP_DOWNLOAD: 'true'
```
**Kural**: `--omit=optional` modern JS toolchain'inde neredeyse her zaman yanlıştır —
platform binary'leri optional olarak dağıtılır.

### 52. Claude Code Hook'ları Girdiyi STDIN'den JSON Alır — `TOOL_INPUT` Diye Bir Şey Yok
**Hata**: `gate-guard.sh` ve `quality-scan.sh` şöyle başlıyordu:
```bash
TOOL_INPUT="${TOOL_INPUT:-}"
if ! echo "$TOOL_INPUT" | grep -qE 'git\s+commit'; then exit 0; fi
```
Claude Code hook'a girdiyi **stdin'den JSON** olarak verir:
`{"tool_name":"Bash","tool_input":{"command":"git commit -m ..."}}`.
`TOOL_INPUT` hiçbir zaman set edilmedi, hep boş geldi, her çağrı ilk satırda
`exit 0` verdi. Yani secret taraması, `.env` kontrolü, `@ts-ignore` ve impeccable
taramaları **5 ay boyunca bir kez bile çalışmadı**.
İkinci hata: `awk -F'|' '{print $NF}'` — markdown tablo satırının son alanı kapanış
borusundan sonraki BOŞ dizedir, `$(NF-1)` olmalı. Hook çalışsaydı bile Gate PASSED
olan story'yi bloklayacaktı.
**Neden fark edilmedi**: `health-check.sh` dosyanın VARLIĞINI test ediyordu
(`[ -f hooks/gate-guard.sh ]` → "✅ mevcut"). 58 başarılı, 0 hata raporluyordu.
**Çözüm**: stdin okuma `hooks/lib/hook-input.sh`'e alındı (jq → python3 fallback).
`scripts/test-hooks.sh` eklendi: gerçek payload verip **exit kodunu** doğrulayan
9 davranış testi. health-check artık bu testi çalıştırıyor.
**Kural**: Bir enforcement katmanını **davranışla** doğrula, varlıkla değil.
Testin geçerli olduğunu, düzeltmeden önce çalıştırıp KIRMIZI gördüğünde bilirsin —
bu suite eski kodda 3/9 başarısız veriyor.

### 53. Template'de `postcss.config.js` Yoksa Tailwind Sessizce Hiç Derlenmez

> **2026-10-03:** v4'te aynı invaryant: `@import "tailwindcss"` varsa `postcss.config.mjs` ve `@tailwindcss/postcss` VAR olmalı.

**Hata**: `templates/nextjs-fullstack`'te `postcss.config.js` hiç var olmamıştı.
`globals.css` `@tailwind` direktiflerini içeriyor, `tailwindcss` devDependency
kurulu — ama PostCSS yapılandırması olmayınca **tek bir utility bile üretilmiyor**.
Proje açılıyor, çalışıyor, sadece tamamen stilsiz.
**Neden fark edilmedi**: `next build`, `tsc --noEmit` ve `next lint` ÜÇÜ DE yeşil
verir. Bu sınıf hata hiçbir derleyici kontrolüne takılmaz.
(Aynı ders `templates/landing`'de öğrenilmiş — bkz. #28 — ama buraya taşınmamıştı.)
**Çözüm**: Yapısal invaryant — `health-check.sh` artık şunu zorunlu kılıyor:
bir template'in `globals.css`'i `@tailwind` içeriyorsa `postcss.config.*` VAR olmalı.
**Kural**: Derleyicinin göremediği hatayı invaryantla yakala. "Build geçiyor"
bir stil hattının çalıştığının kanıtı değildir.

### 54. `! grep ... || echo "temiz"` Ters Çalışır
**Hata**: CI'ın güvenlik taraması bu idiomu kullanıyordu:
```bash
! grep -rnE '(password|secret|api_key)\s*[:=]\s*"[^"]{8,}' . || echo "No secrets found"
```
Sızıntı **varken** çıktı şu oluyordu:
```
leak.ts:1:const api_key = "SUPERSECRETVALUE123"
No secrets found
exit=0
```
Yani eşleşen satırı basıp hemen ardından "temiz" diyor ve **yeşil geçiyordu**.
Temiz koşuda ise hiçbir şey basmıyordu — "No secrets found" satırının görünmesi
zaten sızıntı işaretiydi, tam tersi okunuyordu.
**Çözüm**: Açık `if` + `exit 1`:
```bash
if grep -rnE '...' .; then echo "❌ secret"; exit 1; fi
echo "✅ temiz"
```
**Kural**: Güvenlik kontrolünü `!` ve `||` ile kurma. Her tarayıcıyı bilinen-kötü
bir fixture ile bir kez kırmızıya düşür — geçtiğini görmek yetmez.

### 55. Maskelenmiş CI Adımı = Olmayan CI Adımı
**Hata**: CI'da `npx eslint packages/ snippets/ --max-warnings 0 || true`.
`|| true` yüzünden adım hiçbir koşulda kırmızıya düşemiyordu. Dahası, `eslint` ve
`typescript-eslint` **devDependencies'te hiç yoktu** — `eslint.config.js` onları
import ediyordu ama kurulu değillerdi. Yani lint diye bir şey yoktu; ne yerelde
ne CI'da. health-check ise config dosyasının varlığını görüp ✅ diyordu.
İlk gerçek `npm run lint` koşusu 128 bulgu verdi.
**Çözüm**: `|| true` kaldırıldı, bağımlılıklar eklendi ve **v9'a pinlendi**
(`npx` 10.x çekiyordu; sürüm her koşuda değişince sonuç deterministik olmuyor).
**Kural**: `|| true` taşıyan bir CI adımı dokümantasyondur, kontrol değildir.
Bir kontrolün gerçekten çalıştığını, onu bilerek kırmızıya düşürerek kanıtla.

### 56. Flat ESLint Config'te `dist/` İç İçe Dizinleri Kapsamaz
**Hata**: `ignores: ['dist/']` yazıldı, ama flat config'te bu YALNIZCA kök seviyedeki
`dist/`'i eşleştirir. `packages/@ahmet/ui/dist` lint'lendi ve derlenmiş bundle
üzerinden 57 sahte hata üretti (`'window' is not defined`, `'prop' is already defined`).
**Çözüm**: İç içe dizinler için `**/` öneki şart — `'**/dist/**'`.
**Kural**: Flat config'te her ignore kalıbını en az bir iç içe dizinle test et.

### 57. Kilit Dosyasını Üreten npm ile CI'ın npm'i Aynı Major Olmalı
**Hata**: `package-lock.json` yerelde **Node 24 / npm 11** ile üretildi; CI `.nvmrc`
üzerinden **Node 22 / npm 10** kullanıyordu. `chromium-bidi` şunu bildiriyor:
```json
"peerDependencies": { "devtools-protocol": "*" }
```
npm 11 bu peer için tepe seviye kilit girdisi **yazmıyor**, npm 10 ise onu **şart
koşuyor**. Sonuç: kilit yerelde tamamen geçerli, CI'da geçersiz.
```
npm error `npm ci` can only install packages when your package.json and
npm error package-lock.json are in sync.
npm error Missing: devtools-protocol@0.0.1680125 from lock file
```
Her iki iş de **ilk adımda** (`npm ci`) öldü — lint, typecheck, test, build,
verify:exports, design:detect, security scan: hiçbiri çalışmadı. CI 14 saniyede
kırmızıya düştü ve o commit'ten sonra hiçbir şey yayınlanamadı.

**Neden yerelde görünmedi**: `npm install` kilidi kendi npm sürümüne göre yazar ve
tabii ki kendi yazdığını kabul eder. Yerelde `npm ci` hiç çalıştırılmadığı için
uyuşmazlığın commit anında hiçbir belirtisi yoktu.

**Çözüm — üç katman**:
1. `.nvmrc` yerel geliştirme major'ıyla eşitlendi (22 → 24). Kilidi yazan npm ile
   okuyan npm artık aynı.
2. `scripts/verify-lockfile.mjs` — kilitteki her bağımlılık kenarını (dependencies,
   optionalDependencies **ve peerDependencies**) çevrimdışı çözer. `npm ci`nin
   göreceği hatayı ağa çıkmadan, milisaniyede bulur.
3. Üç yerde zorlanır: `hooks/quality-scan.sh` (package.json/package-lock.json
   stage'lendiyse commit'i **bloklar**), `scripts/health-check.sh`, ve CI'da
   `npm ci`den **önce** çalışan `verify:lock` adımı.

**Kural**: Bir kilit dosyası, onu üreten araç sürümüyle birlikte bir sözleşmedir.
`.nvmrc` yerel sürümden farklıysa, kilidin CI'da geçerli olduğunu **hiçbir yerel
komut kanıtlamaz**. `npm install` çalıştı diye kilit doğru değildir; doğrulaması
`npm ci`dir ve o yalnızca CI'da çalışır — o yüzden çevrimdışı bir eşdeğeri lazım.

**Genel ders — bu dosyadaki 6. tekrar**: Bir kontrolün yeşil olması, kontrolün
çalıştığı anlamına gelmez. Burada yerel `npm install` "başarılı" diyordu ama
sorulan soru yanlıştı: soru "kurulabiliyor mu" değil, "**CI'ın npm'i bu kilidi
kabul eder mi**" idi.

---

## Agentic UI / AG-UI (önleyici — henüz yaşanmadı)

> **Bu bölüm diğerlerinden farklı.** Buradaki kayıtlar bu ekosistemde yaşanmış
> hatalar değil; Manfred Steyer'in *Agentic UI with Angular* (v1.0.0, Ağustos
> 2026) kitabından çıkarılan, **başkasının yaşadığı** tuzaklar. Amaç bir kez
> yaşayıp öğrenmek yerine hiç yaşamamak. Agentic bir özelliğe başlamadan önce
> okunmalı; ilk POC'den sonra hangilerinin gerçekten geçerli olduğu
> işaretlenmeli.

> Bu kategorinin Hata, Sebep ve Çözüm gövdeleri `knowledge/archive/mistakes-agentic.md`de;
> burada başlık ve Kural durur.

### 58. Tool Sonucunu Tipli Sanmak

**Kural**: Tool argümanlarının tipi yalnız derleme zamanındadır; CopilotKit
şemayı modele gönderir ama gelen argümanı doğrulamaz (yalnız `JSON.parse`)
→ handler ve render'da `safeParse`. **Tool sonucu hiç tipli değildir.**
Asimetri buradadır ve kolayca gözden kaçar (`rules/agentic-ui.md` § 5).

### 59. `followUp: false` Bayrağını Yeterli Sanmak

**Kural**: İstemci davranışı ile model davranışı ayrı iki dünya. Birine
söylediğin diğerine söylenmiş sayılmaz.

### 60. İstemciden Agent'a Serbest Metin Göndermek (Prompt Injection)

**Kural**: İstemciden gelen hiçbir metin doğrudan system prompt'a girmez.
Instruction hierarchy (system > developer > tool sonucu > kullanıcı) ilk
savunma hattıdır ama **tek başına yeterli değildir**.

### 61. Guardrail'in Teknik Gerekçesini Kullanıcıya Göstermek

Ayrıntı arşivde.

### 62. Ham Görseli Olduğu Gibi Modele Göndermek

**Kural**: Cosmetic değil, maliyet kontrolü.

### 63. Base64'ü `data:` Öneki ile Göndermek

Ayrıntı arşivde.

### 64. Node `randomUUID`'yi Tarayıcıda Kullanmak

**Kural**: Agent SDK'ları Node ekosisteminden geliyor. İstemcide kullanılan her
yardımcının tarayıcı-güvenli olduğunu **varsayma, doğrula**.

### 65. `subscribe()` / `onAction`'ı RxJS Sanmak

**Kural**: İsim benzerliği sözleşme benzerliği değildir.

### 66. Developer Mesajını Sohbette Göstermek

**Kural**: Fark teknik değil, **yazarlıkla** ilgili. User Message kişinin
yazdığı; Developer Message uygulamanın beslediğidir. İkisi de modele gider,
ama sadece biri kullanıcıdan gelir. Aynısı A2UI form gönderimleri için de
geçerli — makine iletişiminin görünür geçmişte yeri yok.

### 67. Threshold'u Kurcalayarak Prompt Injection Çözmeye Çalışmak

**Kural**: Bir eşiği iki yönde de yanlış sonuç verecek şekilde ayarlıyorsan,
sorun eşikte değil — kontrol katmanı yanlış soruyu soruyor.

### 68. Model Aritmetiğine Güvenmek

**Kural**: Üretilen kod **asla** host'ta çalışmaz. Kod kullanıcı girdisinden
doğdu; prompt'u kontrol eden kodu etkiler.

### 69. Üretilen Görseli/Belgeyi Byte Olarak Döndürmek

Ayrıntı arşivde.

### 70. CopilotKit v2: `useRenderTool` string literal, `useFrontendTool` enum verir

**Kural**: Bu alandaki kütüphanelerde tip tutarlılığını **varsayma**. Snippet'i
yazmadan önce `tsc --noEmit` çalıştır — bu hata tam olarak öyle bulundu.

### 71. `@ag-ui/client` `latest` Kurmak Tipleri Kırar

**Kural**: Bir kütüphane bir bağımlılığı **tam sürüme** sabitliyorsa (`^` veya
`~` yok), bu bir tercih değil **sözleşmedir**. Aynı paketi üst seviyeye
kurarken o sürümü kullan. Aynı ders `mistakes.md #57`de kilit dosyası için
öğrenilmişti — burada tip sistemi için tekrar ediyor.

### 72. Agentic Kodu Test Ederken `.css` Çözümleme Hatası

**Kural**: Test edilebilirlik bir dosya düzeni kararıdır. Handler'ı hook'un
içine gömmek onu React'e rehin verir.

### 73. Yeni Şeyi Doğrulamak, Bozduğunu Doğrulamak Değildir

**Kural**: Bir değişiklikten sonra **projenin kendi tam doğrulama komutlarını**
çalıştır, sadece yeni yazdığının testini değil. Somut olarak: `npm test`,
`npm run lint`, `npm run typecheck` — CI ne çalıştırıyorsa o.

---

## Next 16 · Tailwind v4 · motion Dönemi (Açılış Zili, ElevenForge, Mimio, simayahi)

> 2026 projelerinden toplanan kayıtlar. Her birinin rehberdeki karşılığı
> parantez içinde; rehber "ne yap"ı, bu dosya "neden"i taşır.

### 74. Katmansız CSS Kuralı Tailwind Utility'sini Ezer

**Hata**: `a { color: var(--primary) }` ya da `h2 { font-size: ... }` yazılınca
sayfadaki `text-strong`, `text-title` sınıfları hiç uygulanmadı.

**Sebep**: Tailwind v4 yardımcıları `@layer utilities` içinde. Cascade
Layers kuralı: katmansız her bildirim, katmandaki her bildirimden güçlüdür;
özgüllük bakılmaz.

**Çözüm**: Element varsayılanları `@layer base`, bileşen sınıfları
`@layer components` içinde. (Açılış Zili `globals.css` "Temel" bölümü;
`guides/02-design-tokens.md` § 9)

**Kural**: `globals.css`te katmansız kalan her kural bilerek her şeyi ezmesi
gereken bir kuraldır (ör. reduced-motion kısaltması) ve yorumunda öyle yazar.

### 75. `twMerge` Özel Punto Adlarını Renk Sanar

**Hata**: Çipler, rozetler, künyeler olması gerekenden büyük çizildi; kodda
`text-small` yazıyordu.

**Sebep**: `cn("text-small font-semibold", "text-body")` →
`"font-semibold text-body"`. `tailwind-merge` tanımadığı `text-*` adını renk
sayar; iki "renk"ten sonuncusu kazanır ve punto sessizce silinir.

**Çözüm**: `extendTailwindMerge({ extend: { classGroups: { "font-size": [{ text: [...TEXT_SIZES] }] } } })`.
Renkler listeye eklenmez. (Açılış Zili `lib/utils.ts`; `guides/02-design-tokens.md` § 3)

### 76. `--text-*` Ad Alanı Çakışması

**Hata**: Gövde puntosuna `--text-body` adı verilince renk token'ı
`--text-body` ile çakıştı; `text-body` sınıfı ya punto ya renk oldu.

**Sebep**: Tailwind v4'te `@theme` içindeki `--text-*` PUNTO demektir.

**Çözüm**: Gövde puntosu `--text-read`; renkler katman 2'de `--color-*`
olarak köprülenir (`--color-body: var(--text-body)`).

### 77. Temiz Kopyada "Cannot find name 'PageProps'"

**Hata**: `npm run typecheck` onlarca `PageProps` / `RouteContext` hatası verdi.

**Sebep**: Next 16 global rota tiplerini `.next/types` altına build ya da
`next typegen` sırasında üretir; `.next` gitignore'da. Kod sağlam, tip yok.

**Çözüm**: Önce `npm run build` (ya da `npx next typegen`), sonra typecheck.
CI'da sıra build → typecheck. Rota tipleri bozulursa `rm -rf .next`.
(`guides/06-nextjs-16.md` § 3)

### 78. `next/font` Değişken Adı `@theme` Token'ıyla Aynı Olamaz

**Hata**: Font yüklenmedi, sistem fontuna düştü.

**Sebep**: `Manrope({ variable: "--font-sans" })` ile `@theme { --font-sans: var(--font-sans), ... }`
öz-referans oldu.

**Çözüm**: Font değişkenine ayrı ad (`--font-body-face`), köprüde bağla:
`--font-sans: var(--font-body-face), system-ui`. (Açılış Zili `app/layout.tsx`)

### 79. Segment `loading.tsx` → Soft 404

**Hata**: Olmayan bir şirket sayfası "bulunamadı" yazdı ama HTTP 200 döndü;
arama motoru boş sayfayı dizine aldı.

**Sebep**: `loading.tsx` sayfayı Suspense içinde akış olarak gönderir;
başlıklar ilk baytla 200 olarak gider, sonradan çağrılan `notFound()` durum
kodunu değiştiremez.

**Çözüm**: Segmentte `loading.tsx` yok; yavaş parça kendi `<Suspense>`inde.
Smoke script'i olmayan adresin 404 döndüğünü her koşuda doğrular.
(`guides/06-nextjs-16.md` § 9)

### 80. `unstable_cache` İçinde Yakalanan Hata Önbelleğe Girer

**Hata**: Veritabanı kısa bir süre düştü; tatil listesi bir gün boyunca boş kaldı.

**Sebep**: `try/catch` önbelleğe alınan fonksiyonun içindeydi; hata yakalanıp
`[]` döndü ve boş liste "başarılı sonuç" olarak saklandı.

**Çözüm**: Hata önbelleğin DIŞINDA yakalanır: `unstable_cache` ham sorguyu
sarar, `try/catch` onu çağıran fonksiyonda. (Açılış Zili `lib/data.ts`)

### 81. Kökte `html:has()` — Her DOM Değişikliğinde Tüm Belge

**Hata**: Ana sayfa 4x yavaş CPU'da yükleme boyunca 126 tam belge stil
hesabı yaptı, 2,1 saniye (24 Eylül 2026, ölçüldü).

**Sebep**: `html:has(.page)` belgedeki her DOM değişikliğinde yeniden
değerlendirilir ve kökten bütün belgenin stilini geçersiz kılar. Geri sayım
her saniye bir rakam ekliyordu.

**Çözüm**: Köke bağlı kural gerekiyorsa sayfa `<html>`e öznitelik basar
ya da kural sayfanın kendi kabına bağlanır. (Açılış Zili)

### 82. Bulunmayan Kullanıcıda bcrypt Atlanırsa Kullanıcı Adları Sızar

**Hata**: `authorize()` kullanıcıyı bulamayınca hemen dönüyordu; var olan
kullanıcıda cost 12 bcrypt çalışıyordu. Fark ~216 ms (ölçüldü).

**Sebep**: Zamanlama orakülü: tek istekle "bu ad kayıtlı mı" okunur.

**Çözüm**: Kullanıcı yoksa sabit bir `DUMMY_HASH` ile `compare` çalıştır,
sonucu at. Hız sınırı `authorize` içinde, bcrypt'ten önce.
(Açılış Zili `auth.ts`; `guides/07-data-auth-security.md` § 3)

### 83. Sır Tanımsızken Korumalı Uç Herkese Açık Kaldı

**Hata**: `if (secret && auth !== \`Bearer ${secret}\`) return 401` —
`CRON_SECRET` tanımsızken koşul hiç çalışmadı; veritabanına yazan cron ucu açıktı.

**Çözüm**: `checkBearer`: geliştirmede sırsız açık, **üretimde sır yoksa 503**;
karşılaştırma `timingSafeEqual`. Yanlış yapılandırma sessiz bir açık kapı
değil görünür bir hata olur. (Açılış Zili `lib/api-auth.ts`)

### 84. `"use client"` Modülden Dışa Aktarılan Değer Sunucuda Referansa Döner

**Hata**: Sunucu bileşeni, istemci bileşen dosyasından import ettiği renk
sabitini okuyamadı; ne derleme ne çalışma zamanı hata verdi.

**Sebep**: Next, `"use client"` modülünün dışa aktardığı her şeyi istemci
referansına çevirir; bileşen dışındaki değerler sunucuda gerçek değer değildir.

**Çözüm**: Paylaşılan sabitler nötr modülde (`lib/chart-series.ts`,
`lib/motion.ts`), `"use client"` olmadan.

### 85. `history.replaceState` Uçuştaki Gezinmeyi Öldürür

**Hata**: Kullanıcı bir bağlantıya bastı, sayfa hiç değişmedi.

**Sebep**: Aynı anda bir denetim adresi sığ güncelledi; Next'in yamalı
`replaceState`i bekleyen gezinmeyi sessizce iptal eder (hata yok, yeniden
deneme yok).

**Çözüm**: Sığ güncelleme yapan denetim gezinme sürerken kendini kapatır
(`useRouteNavigating`). Ayrıca: sığ güncelleme geçmiş girdisini tazelemez,
adresten okunan durum adresten başlatılır. (Açılış Zili `RouteProgress.tsx`)

### 86. Yapıya Uymayan İskelet — CLS 0,25

**Hata**: Genel bir iskelet bloğu içerik gelince farklı yükseklikte kaldı;
CLS 0,25 (eşik 0,1).

**Çözüm**: İskelet içeriğin yapısını taklit eder: aynı satır sayısı, aynı
yükseklik, aynı ızgara. (`guides/05-components.md` § 1)

### 87. Reduced-Motion'da `initial={false}` → İçerik Kalıcı Görünmez

**Hata**: Hareketi azaltan kullanıcıda bölümler hiç görünmedi.

**Sebep**: SSR HTML'i `opacity: 0` ile geldi; `initial={false}` kütüphaneye
"zaten hedefte" dedirtti ve `whileInView` hiç tetiklenmedi.

**Çözüm**: `initial` hedefini değiştir: `initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y }}`.
(simayahi `components/Reveal.tsx`, Playwright ile teşhis; `guides/04-motion.md` § 4)

### 88. Sayfa Girişinde `fill-mode: both` → Modallar Yanlış Yerde

**Hata**: Uygulamadaki bütün diyaloglar görünümün değil `<main>`in içinde
konumlandı; sayfanın aşağısında açıldı.

**Sebep**: Animasyonun son karesi `transform: translateY(0)` kalıcı uygulandı.
Sıfır bile olsa bir transform, içindeki `position: fixed` öğeler için
kapsayıcı blok oluşturur.

**Çözüm**: Sayfa giriş animasyonunda fill-mode yok. `filter`,
`backdrop-filter`, `perspective`, `will-change: transform`, `contain: paint`
aynı hatayı geri getirir. (ElevenForge `globals.css`)

### 89. `background-attachment: fixed` Yerine `position: fixed` Katman

**Hata**: Zemin degradesi iOS'ta kaydırırken titredi ve her tema için
yeniden yazılması gerekti.

**Çözüm**: Zemin `body::before` / `body::after` üzerinde `position: fixed;
inset: 0; z-index: -1`. Zemin RENGİ `html`de: `z-index: -1` pseudo-element
kendi elemanının arka planının arkasına düşer. (Mimio; #18'in kalıcı hali)

### 90. Tam Ekran Grain'de `mix-blend-mode` Kaydırmayı Kasar

**Hata**: Zayıf makinelerde kaydırma takıldı.

**Sebep**: Sabit, tam ekran ve harmanlanan katman compositor'ı her karede
tüm görünümü geri okumaya zorlar; altındaki aurora animasyonlu olduğu için
hiçbir karede atlanamaz.

**Çözüm**: Harmanlama yok; tema başına tek renk gürültü (koyuda beyaz,
açıkta siyah tane), alfa gürültünün kendisinden. Aurora yalnızca kahraman
ekrandayken sürüklenir. (Mimio)

### 91. iCloud Kopyaları (`alpaca 2.ts`) — TS6200

**Hata**: Kodda değişiklik yokken derleme `TS6200: Definitions … conflict` ile kırıldı.

**Sebep**: Depo iCloud ile eşitlenen Masaüstü'nde; eşitleme iki yerde
değişmiş gördüğü dosyanın ikinci kopyasını bıraktı. `.next/types` altındaki
kopya TypeScript'e girdi.

**Çözüm**: typecheck/build öncesi kopyaları silen script + `.gitignore`
deseni; kalıcısı: "Masaüstü ve Belgeler Klasörleri" eşitlemesini kapat.
(Açılış Zili `scripts/clean-sync-dupes.mjs`)

### 92. Vercel Görsel Optimizasyonu Kotası → 402

**Hata**: Görseller bir anda kırıldı; `/_next/image` 402 döndü.

**Sebep**: Ücretsiz plandaki görsel optimizasyon kotası doldu.

**Çözüm**: Kullanıcı ya da harici kaynaklı yoğun görselde
`images.unoptimized: true` ya da kaynağında boyutlandırılmış dosya. Uzak
görseller için `remotePatterns`a `hostname: "**"` yazma: `/_next/image`
herkesin kullanabileceği bir görsel vekiline döner.

---

### 93. Kök Layout'ta `cookies()` → Bütün Site Dinamik

**Hata**: ahmetakyapi.com Next 16'ya taşınınca build çıktısında her rota `ƒ`
(dinamik) oldu; daha önce statikti.

**Sebep**: Tema çerezini sunucuda okumak için kök layout `await cookies()`
çağırıyordu. Kök layout'taki bir dinamik API, altındaki her rotayı dinamik
yapar.

**Çözüm**: İçeriği kullanıcıya göre değişmeyen sitede tema `<head>`'deki
küçük bir script'le çerezden okunur, layout statik kalır (bkz.
`guides/03-theming.md` § 2b). Proje: ahmetakyapi.com, 3 Ekim 2026.

---

### 94. Telefonda Sayfanın Üstü Buğulu ("Kenar Efekti" ve Takılı Spotlight)

**Hata**: Derinay'da iPhone'da sayfanın en üstü, durum çubuğundan başlığın
altına kadar sisli ve bulanık görünüyordu.

**Sebep**: Üç şey üst üste biniyordu:
1. Sabit başlık en üstte `bg-transparent` başlıyordu. iOS 26 Safari saydam
   üst katmanda durum çubuğunun altına kendi yumuşak bulanıklık efektini
   uyguluyor ve altından geçen içeriği bulanıklaştırıyor.
2. Fareyi izleyen spotlight (`useSpotlight`) kaba imleçte de dinliyordu. iOS
   dokunuşta da `mousemove` gönderdiği için ışık dokunulan yerde takılı
   kalıyordu. Başlangıç konumu -600 olduğundan 620 piksellik ışığın kenarı
   köşeye taşabiliyordu.
3. Hero'nun üstündeki `blur-3xl` renk lekeleri telefonda başlığın arkasına
   düşüyordu.

**Çözüm**:
- Sabit/yapışkan başlık telefonda en üstte de **opak sayfa zemininde**
  (`bg-page md:bg-transparent`); saydamlık yalnız masaüstünde.
- İmleç izleyen her efekt yalnız `(hover: hover) and (pointer: fine)` ise
  dinler; başlangıç konumu ekranın çok dışında (-10000).
- Dekoratif bulanık lekeler telefonda gizli ya da başlığın altında başlar.
- `scripts/audit-project.sh` § 9 bu iki deseni her projede yakalar.

Kaynak: `packages/@ahmet/ui/src/hooks/useSpotlight.ts` (Derinay ve One
Piece Hub'a buradan kopyalanmıştı), landing şablonu `SiteHeader.tsx`.

### 95. Kinetik Başlık Görünmüyor (Degrade Metin + Ayrı Taşınan Harfler)

**Hata**: Açılış Zili'nde harf harf yükselen dev başlık ekranda hiç
görünmüyordu; yer kaplıyor, metin yok.

**Sebep**: Sitenin başlıkları varsayılan olarak degrade mürekkeple
(`background-clip: text` + `-webkit-text-fill-color: transparent`)
basılıyor. Degrade ebeveyne uygulanınca `inline-block` + `translate` ile ayrı
taşınan harflere boyanmıyor; dolgu rengi ise mirasla saydam kalıyor.

**Çözüm**: Kinetik başlıkta degradeyi kapat (Açılış Zili: `data-ink="plain"`),
düz renk kullan. Ayrıntı: `machine/skills/motion-film/reference/kinetic-type.md`.

---

### 96. `aspect-ratio` + `min-height` Genişliği de Büyütür

**Hata**: Telefonda film kutusu ekranın sağından taşıyordu.

**Sebep**: Kutuya hem `aspect-ratio: 4 / 5` hem de ölçülen `min-height`
verilince tarayıcı oranı tersine işletip asgari GENİŞLİĞİ de büyütüyor.

**Çözüm**: Boy elle verildiğinde `aspect-ratio: auto`. Her yeni sabit kutuyu
390 genişlikte `scrollWidth > innerWidth` ile ölç.

---

### 97. Takip Kamerası Hızlı Nesneyi Kaçırır (Boş Kare)

**Hata**: Bekleme filminde 3,4–3,6 sn arası kare bomboştu.

**Sebep**: 2,6 kat yakınlıkta damla saniyede ~2000 ekran pikseli gidiyordu;
geniş pencereli (−0,55…+0,4 sn) ortalamayla izleyen kamera hem geride kaldı
hem önden kaçtı.

**Çözüm**: Hızlı yolda pencereyi daralt (−0,12…+0,08 sn) ve kamerayı aç
(z 2,6 → 1,6); kamera nesnenin yolunu nesneyle AYNI formülle (kavis dahil)
hesaplasın. Ayrıntı: `machine/skills/motion-film/reference/camera.md`.

---

### 98. anatomy Figür Kiti Next 16 Şablonunda Lint'ten Düşer

**Hata**: anatomy kiti ve örnek figür şablona kopyalandı; `next build` ve
`tsc` temizdi, `npm run lint` 28 hatayla düştü. CI kırmızıya döner.

**Sebep**: `eslint-config-next` 16, `react-hooks` 7'nin derleyici kurallarını
getiriyor (`react-hooks/refs`, `immutability`, `set-state-in-effect`).
Figürün canlı bileşeni bilerek React'in dışında hareket eder: kare başına
ref'e yazar, yeniden çizmez. Kural bu deseni hata sayar.

**Çözüm**: İki şablonun `eslint.config.mjs`inde yalnız `components/iso/**` ve
`components/figures/**` için bu dört kural kapalı (satır içi `eslint-disable`
yok). React Compiler açılırsa figürün canlı bileşenine `"use no memo"`.
Kurulum `scripts/add-figure-kit.mjs`, kanıt `npm run verify:anatomy` (build +
typecheck + uyarısız lint + test, iki şablonda). Ders: "derlendi" ile "CI
yeşil" aynı şey değil; kopyalanan kodu şablonun KENDİ CI sırasından geçir.

---

## Ekosistem Altyapısı (hook, test, script)

### 99. Hook Yanlış Kolonu Okudu, Test Fixture'ı Şablondan Saptığı İçin Görünmedi

**Hata**: `hooks/gate-guard.sh` Gate durumunu `awk $(NF-1)` ile (son dolu
kolon) okuyordu. Resmi `ROUTEMAP.template.md` story tablosu 7 kolon ve son
dolu kolon **Assign** — hook Gate yerine Assign'ı okuyor, "FE" ≠ "PASSED"
olduğu için şablona uyan her projede commit'i yanlış gerekçeyle bloklayacaktı
(ya da Assign'a PASSED yazılırsa yanlış açacaktı). Ayrıca `IN_PROGRESS`
grep'i Faz Durumu tablosundaki `| Development | IN_PROGRESS |` satırını da
story sanıyordu.

**Sebep**: İki katmanlı: (1) kolon konumdan okunuyordu, adından değil;
(2) `scripts/test-hooks.sh`teki fixture 4 kolonlu UYDURMA bir düzendi —
davranış testi vardı ama yanlış gerçekliği test ediyordu. #52'nin dersi
("varlık testi yetmez, davranışı test et") eksik kalmış: davranış testinin
fixture'ı da GERÇEK formatla aynı olmalı.

**Çözüm**: `hooks/lib/routemap.sh` — kolonlar başlık satırından ada göre
bulunur; story tablosu "Durum" ve "Gate" kolonlarını birlikte taşıyan tablo
olarak tanınır. gate-guard, routemap-sync ve session-brief aynı ayrıştırıcıyı
paylaşır. test-hooks.sh fixture'ları artık şablonun birebir kolon düzenini
kullanır (+ faz tablosu yanlış-pozitif testi).

**Kural**: Bir dosya formatını ayrıştıran her kontrol, O FORMATIN ŞABLONUYLA
test edilir; fixture şablondan saparsa test "geçiyor" demek hiçbir şey demek
değildir. Ayrıştırıcı birden fazla hook'ta gerekiyorsa `hooks/lib/`te tek
kopya yaşar.

---

## VPS · Ortam Değişkeni · Yayın

### 100. Canlı Site Arama Motorlarına Kapalı Derlendi, Kimse Görmedi

**Hata**: aciliszili.com canlıda `robots.txt` → `Disallow: /` ve her
sayfada `<meta name="robots" content="noindex, nofollow">` basıyordu. Site
Google'a fiilen kapalıydı; fark, Search Console kurulumuna hazırlanırken
dışarıdan `curl` ile bakınca ortaya çıktı (Açılış Zili, 2026-10-15).

**Sebep**: Sunucudaki `/etc/acilis-zili.env` içinde `SITE_INDEXABLE=false`
duruyordu (ikinci kopya için doğru değer, asıl alan adında yanlış). Bayrak
**derlemede** okunuyor: `robots.ts` statik üretiliyor. `deploy/update.sh` bu
durumu uyarı olarak basıyordu ama uyarı Actions logunda, kimse okumuyordu.
Bootstrap var olan değeri bilerek koruduğu için yanlış değer kendiliğinden
düzelmedi.

**Çözüm**: Değer GitHub **Variables**'a taşındı (`SITE_INDEXABLE=true`),
deploy derlemeden önce sunucuya yazıyor (izin listesinde yalnız
`true|false`). Yeniden deploy → `Allow: /`, `index, follow`, site haritası
1732 URL.

**Kural**: Siteyi dizinden çekebilen her bayrak (a) versiyonlanan bir
yerde durur (repo değişkeni), sunucuda elle değil; (b) deploy sonrası
dışarıdan doğrulanır (`curl robots.txt`). Log'a basılan uyarı kontrol
değildir. Derleme anı değişkeni değişince yeniden başlatma değil yeniden
deploy gerekir. Rehber: `guides/11-vps-email-push.md § 3–4`.

### 101. Sunucuya Elle Konan Anahtar Servise Ulaşmadı

**Hata**: E-posta anahtarları (`RESEND_API_KEY`, `EMAIL_FROM`) sunucudaki
ortam dosyasına elle eklendi ve servis yeniden başlatıldı; buna rağmen
`/sifremi-unuttum` 404 dönmeye devam etti (özellik iki anahtar birden
doluysa açılıyor). Ardından bir gönderen adres değişikliği daha geldi —
yine sunucuya girmek gerekiyordu.

**Sebep**: Dosyanın içi dışarıdan görülemiyor; olası nedenler `export`
önekli satır (systemd `EnvironmentFile` tanımaz), tekrarlanan satır, ya da
yanlış dosya. "Koydum, yeniden başlattım" doğrulama değildi. Ayrıca GitHub'a
eklenen bir değişken önce yanlış sekmeye (Secrets ↔ Variables) gitti ve iş
akışında "tanımsız" göründü.

**Çözüm**: Tek yazma yolu — GitHub Secrets/Variables → deploy (ya da
"Sync App Env") → izin listeli script satırları temiz biçimde yeniden yazar
(`export`li ve tekrarlı satırlar dahil), servisi yeniden başlatır. Aynı
koşumdan sonra `/sifremi-unuttum` 200 döndü, canlı formla gönderilen
sıfırlama postası Gmail'e ulaştı.

**Kural**: Sunucu ortamı elle düzenlenmez; değerler tek yerden, script'le ve
biçim denetimiyle yazılır, tanımsız olan sunucudakine dokunmaz. Her özellik
dışarıdan görünen bir "açık mı" işareti taşır ve deploy sonrası o işarete
bakılır. Servisin gördüğü değişken ADLARI değer basılmadan
`/proc/<pid>/environ`dan okunur. Rehber: `guides/11-vps-email-push.md § 3`;
desen: `patterns.md → GitHub Secrets → Sunucu Ortamı`.

---

## Kapsamlı Kod Denetimi (2026-10-20)

Depo genelinde 173 bulgunun her biri çekişmeli doğrulamadan geçti; aşağıdakiler
bir sonraki projede de yaşanacak türden olanlar.

### 102. Hook Claude'un `cd`sini İzledi, Commit Kapısı Sessizce Açıldı

**Hata**: Oturumda bir kez `cd components` (ya da `cd packages/@ahmet/ui &&
npm run build`) yapıldıktan sonra her commit denetimsiz geçti: gate-guard
"ROUTEMAP bulunamadı" deyip çıktı, quality-scan staged dosyaların hiçbirini
açamadı ve AWS anahtarı içeren dosya geçti. dev-starter'ın kendi
`.claude/settings.json`'u hook'u göreli yolla (`bash hooks/...`) çağırdığı
için alt klasörde hook hiç başlamadı (exit 127, commit geçti). Ayrıca çift
tırnak içindeki apostrof (`"Ahmet'in"`) sonraki `<<'EOF'` tırnağıyla eşleşip
normalizasyonda `git commit`i siliyordu.

**Sebep**: Claude Code hook'u Claude'un O ANKİ dizininde çalıştırır ve bu
dizin her `cd`yi izler; `CLAUDE_PROJECT_DIR` ise oturumun başladığı kökte
sabit kalır (worktree'de bile). `git diff --cached --name-only` kök-göreli
yol verir; cwd'ye göre grep'lenince her dosya "yok" çıkar ve `2>/dev/null`
bunu "temiz"e çevirir. Tırnaklar iki ayrı sed geçişinde siliniyordu.

**Çözüm**: Kayıt `bash "$CLAUDE_PROJECT_DIR"/hooks/<ad>.sh` (health-check
göreli kaydı FAIL sayar). Her hook işe başlamadan köke sabitlenir
(`hooks/lib/routemap.sh` → `routemap_project_root`, quality-scan git köküne);
ekosistem kökü `cd`den ÖNCE `BASH_SOURCE`tan. Tırnaklar tek geçişte, en soldaki
açılış kazanır. Testler hook'u alt klasörden ve apostroflu komutla çağırır.

**Kural**: Hook yol çözen hiçbir şeyi cwd'ye bırakmaz. Hata akışını yutan
tarama "dosya açılamadı"yı "temiz"den ayırmalı. Türkçe metin (apostrof) her
ayrıştırıcının test girdisinde bulunur.

### 103. Tailwind v4 Paketin Sınıflarını Hiç Derlemedi

**Hata**: `@ahmetakyapi/ui`'nin Button, Surface, CustomCursor ve Chip'i
belgelenen kurulumla stilsiz çizildi; `bg-primary`, `h-11`, `fixed` gibi
sınıflar CSS'te yoktu. build, tsc ve `verify:exports` yeşildi. Aynı paketten
sunucu bileşeninde `cn()` çağrısı prerender'da kırıldı, `DUR.fast` sessizce
`undefined` okundu.

**Sebep**: v4'ün otomatik kaynak taraması `node_modules`a girmez; paket bir
`@source` kaydı göndermiyordu. Paket tek bundle ve `'use client'` banner'lı:
saf değerler de istemci referansına dönüşüyordu (#84).

**Çözüm**: `@ahmetakyapi/ui/source.css` (`@source "./dist"`) — tüketici tema
importlarından sonra içe aktarır; `@ahmetakyapi/ui/core` banner'sız
sunucu-güvenli giriş (varyantlar, sabitler, `cn`). `verify:exports` ikisini de
denetler.

**Kural**: Sınıf adı taşıyan paket kaynağını tüketicinin Tailwind'ine kendisi
kaydettirir. "Derlendi" ile "stillendi" aynı şey değil: paket, gerçek bir
tüketici derlemesinde render edilip CSS çıktısına bakılarak doğrulanır.

### 104. Tema Çerezini Server Action'la Yazmak Her Tıklamada Sayfayı Yeniden Çizdirdi

**Hata**: ThemeToggle her tıklamada POST atıp 33–49 KB'lık bir RSC yeniden
çizimi indirdi ve istemcinin ön yükleme önbelleği boşaldı (`/feed`ta veritabanı
sorguları da yeniden koştu). landing şablonu her ziyarette sunucuda çizildi
(`ƒ /`, `Cache-Control: no-store`), oysa içeriği herkes için aynıydı.

**Sebep**: Next 16'da action içinde `cookies().set()` yolu "yeniden doğrulandı"
sayar: yanıt sayfayı yeniden çizer (`x-action-revalidated: 1`), istemci bütün
prefetch önbelleğini atar. Yorum bunu "çerez arkada yazılır" diye ucuz
sanıyordu. landing kök layout'ta `cookies()` okuyordu; `guides/03 § 2b` ve #93
kuralı yazıldığı gün şablona uygulanmamıştı.

**Çözüm**: Çerez istemcide (`document.cookie`) yazılır, `theme-color` meta'sı
elle güncellenir; fullstack çerezi `lib/theme.server.ts`ten okur
(`lib/theme.ts` istemci-güvenli). landing statik: `data-theme` varsayılanla
basılır, `<head>`deki `THEME_SCRIPT` ilk boyamadan önce çerezi uygular
(`○ /`, `s-maxage=31536000`).

**Kural**: Kozmetik tercih server action'a gitmez. Bir rehber kuralı
yazıldığında onu ihlal eden şablon aynı commit'te düzeltilir.

### 105. React 19 Formu Doğrulama Hatasında Kullanıcının Yazdığını Sildi

**Hata**: `snippets/form.tsx` ile kurulan formda tek alan hatalı olunca bütün
alanlar boşaldı. Gönderirken `disabled` olan buton odaktayken devre dışı
kaldı, klavye kullanıcısı `<body>`'ye düştü.

**Sebep**: React 19 `<form action>` eylem bitince kontrolsüz alanları sıfırlar
(başarılı ya da başarısız); eylem girilen değerleri geri döndürmüyordu.
Odaktaki öğeyi `disabled` yapmak odağı belgeye atar.

**Çözüm**: Eylem hata dönerken `values`ı da döndürür, alan
`defaultValue={state.values?.ad}` ile geri alır. Buton `aria-disabled` +
`onSubmit`te bekleme koruması; hata dönünce odak ilk `aria-invalid` alana
(`ExampleForm.tsx`, `snippets/form.tsx`, `guides/05`).

**Kural**: Her form "hata dön, yazılanlar yerinde mi, odak nerede" diye
klavyeyle denenir.

### 106. Onay Kartında Butonun Anlamını Model Seçiyordu

**Hata**: `snippets/agent-approval.tsx` seçenekleri (`id` + etiket) modelin
tool argümanlarından çiziyordu. Model ya da modeli yönlendiren bir enjeksiyon
`accept` id'sini "Vazgeç" etiketinin arkasına koyabilir, ret seçeneğini hiç
vermeyebilirdi; kullanıcı vazgeçtiğini sanırken geri alınamaz işi onaylardı.

**Sebep**: `useHumanInTheLoop` render'ına gelen `args` modelin yazdığı JSON'dur;
CopilotKit zod şemasını modele gönderir ama gelen argümanı doğrulamaz (yalnız
`JSON.parse`). 2026-10-15'teki "anlam sunucuda" önlemi yükü kaldırmış,
id → etiket eşlemesini modelde bırakmıştı.

**Çözüm**: Model yalnız `{ flightId, message }` yazar; buton seti ve
id → anlam tablosu kodda sabit; argüman `safeParse`, geçersizse kart `decline`
ile kapanır. Sunucu yalnız aynı `toolCallId`nin sonucu `accept` çözülürse ve
sahiplik doğrulanırsa iş yapar.

**Kural**: İnsan onayı arayüzünde onayın ANLAMI ile görünen etiketi aynı
güvenilmeyen kaynaktan gelmez. Modelin yazdığı her argüman çalışma anında
doğrulanır (#58).

---

## Geo Tour'dan Öğrenilenler (2026-10-26)

### 107. Bulanıktan Netleşen Giriş Her Karede Sayfayı Yeniden Boyadı

**Hata**: Kelime ve fotoğraf girişleri `filter: blur(8px) → 0` ile açılıyordu;
telefonda kaydırırken kasılma ve ısınma vardı.

**Sebep**: `filter` animasyonu birleştirici (compositor) dışında kalır: öğe her
karede yeniden rasterleştirilir. Tam ekran fotoğrafta ve dev başlıkta bu, her
karede megapiksellerce boyama demek.

**Çözüm**: Girişler yalnız `opacity` + `transform`. Bulanıklık gerekiyorsa küçük
öğede (satır, rozet, ikon) ve ≤ 4 px.

**Kural**: Fotoğrafa, büyük başlığa ve kart boyu yüzeye `filter` animasyonu
verilmez (`guides/04-motion.md` § 12, § 14).

### 108. Safari'de Kaydırmaya Bağlı `clip-path` Bölümü Kaybettirdi

**Hata**: Renkli ve fotoğraflı panolar kaydırmayla `clip-path: inset(...)`
açılıyordu. Safari'de kaydırırken bölüm bir kare kaybolup yeniden çiziliyordu.

**Sebep**: Her karede değişen büyük kırpma alanı, katmanın yeniden boyanmasını
tetikler; WebKit bunu kaydırma sırasında geç yetiştirir.

**Çözüm**: Pano sabit yuvarlak levha (`border-radius` + `overflow: clip`);
hareket `transform` ile, kırpma yalnız tek seferlik açılışta.

**Kural**: Kaydırmaya bağlı sürekli animasyon büyük yüzeyde yalnız `transform`
ve `opacity` kullanır.

### 109. `overflow: hidden` Kap `view()` Çizelgesini ve Paralaksı Öldürdü

**Hata**: `animation-timeline: view()` ile yazılan görsel paralaksı hiç
oynamıyordu; hata yok, uyarı yok.

**Sebep**: `overflow: hidden` öğeyi bir kaydırma kabı yapar; `view()` en yakın
kaydırma kabını izler ve o kap hiç kaymaz. Aynı sebep `position: sticky`yi de
bozar.

**Çözüm**: Kırpması gereken kapta `overflow: clip`: taşanı keser, kaydırma kabı
kurmaz.

**Kural**: Paralaks, `view()`/`scroll()` çizelgesi ya da sticky içeren kapta
`overflow: hidden` değil `overflow: clip`.

### 110. Fotoğraflı Paylaşım Görseli WhatsApp'ta Hiç Görünmedi

**Hata**: Her sayfanın `next/og` görseli X ve LinkedIn'de görünüyor, WhatsApp
bağlantı önizlemesinde görsel çıkmıyordu.

**Sebep**: Satori PNG üretir; fotoğraflı 1200×630 PNG 1-2 MB tutar. WhatsApp
büyük görselde önizlemeyi sessizce atlar.

**Çözüm**: `ImageResponse` çıktısı sharp ile JPEG'e çevrilir (kalite ~80,
50-120 KB), `contentType = "image/jpeg"`. Görseller derlemede hazırlanır.

**Kural**: Fotoğraf içeren paylaşım görseli JPEG ve 300 KB altı; yayından önce
gerçek bir WhatsApp sohbetinde denenir (`guides/08` § 3).

### 111. Görseli Önden Yüklemek Hidrasyon Uyuşmazlığı Üretti

**Hata**: Kaydırmadan önce aşağıdaki görselleri `img.loading = "eager"` ile
öne alan kod, konsola hidrasyon uyuşmazlığı uyarısı bastı.

**Sebep**: Suspense sınırı sonra hidrate olan bir alt ağaçtaki `<img>`, React
onu bağlamadan değiştirildi; sunucu HTML'i ile istemci ağacı ayrıştı. Aynı
sınıftan: "görünme işareti" sınıfı hidrasyondan önce eklenince de oldu.

**Çözüm**: Yalnız React'in bağladığı öğeye dokun (fiber anahtarı ya da
`useEffect` sonrası); bağlanmamışsa kısa aralıkla yeniden dene. Görünme
işaretini hidrasyondan sonra ekle.

**Kural**: Hidrasyon bitmeden sunucu HTML'indeki özniteliğe ve sınıfa
dokunulmaz.

### 112. Tam Kırpılan Gözlemci Hedefi Sıfır Kesişim Verdi, Fotoğraf Gizli Kaldı

**Hata**: Maskeyle açılan görseller bazen hiç açılmadı; fotoğraf sonsuza dek
gizli kaldı.

**Sebep**: `IntersectionObserver` başlangıçta `clip-path: inset(100% ...)` ile
tamamen kırpılmış öğeyi izliyordu; kırpılmış alanın kesişimi sıfır sayılır,
geri çağırma "görünür" demez.

**Çözüm**: Kırpma iç görsele taşındı; gözlemci kırpılmayan dış kutuyu izler.

**Kural**: Görünme gözlemcisi hiçbir zaman başlangıçta gizli, kırpılmış ya da
`scale(0)` öğeyi izlemez; dış kabı izler, içeriği hareket ettirir.

### 113. Site "Açılmıyor": Ad Başkasındaydı, Kendi Adresi Korumalıydı

**Hata**: geo-tour Vercel'de başarıyla dağıtıldı ("Deployment has completed")
ama ziyaretçi siteye giremedi. `geo-tour.vercel.app` başka bir şirketin tur
sitesini açıyordu; projenin kendi adresi `geo-tour-ahmetakyapis-projects.vercel.app`
ise `302 → vercel.com/sso-api` ile Vercel girişine yönlendiriyordu.

**Sebep**: İki ayrı durum üst üste. (1) `<ad>.vercel.app` ilk alan projeye
verilir; ad alınmışsa proje yalnız takım ekli adresi alır. (2) Vercel
Authentication (Standard Protection) varsayılan olarak açık ve takım ekli
`.vercel.app` adreslerini de korur; yalnız Domains'e eklenen üretim alan
adları açıktır. Sahibi Vercel'e girişli olduğu için kendi tarayıcısında her
şey çalışıyor görünür.

**Çözüm**: Vercel → proje → Settings → Deployment Protection → Vercel
Authentication kapalı (ya da yalnız önizlemeler), ya da Settings → Domains'e
üretim alan adı (gerçek alan adı ya da boş bir `*.vercel.app`) eklenir ve
`NEXT_PUBLIC_SITE_URL` ona ayarlanıp yeniden dağıtılır. Teşhis tek komut:
`curl -sI https://<adres> | grep -i location` → `sso-api` görünüyorsa korumadır.

**Kural**: Yayın kontrolü gizli pencereden ve `curl` ile yapılır; "bende
açılıyor" kanıt değildir. Proje adı seçilirken `<ad>.vercel.app` boş mu bakılır.

### 114. Canlı Önizleme Boş Kaldı: Kendi Sitemizi Çerçeveye Almayı Yasaklamıştık

**Hata**: `snippets/live-preview` kiti şablon kopyasına kuruldu; panel açıldı,
önizleme sonsuza dek "Önizleme Hazırlanıyor" dedi. Konsolda hata yok gibiydi,
köprü hiç `ready` göndermedi.

**Sebep**: Şablonların `next.config.ts`i her yola `X-Frame-Options: DENY` ve
`Content-Security-Policy: frame-ancestors 'none'` basar (clickjacking
koruması). Bu, aynı kökenden iframe'i de engeller. Geo Tour'da bu başlıklar
olmadığı için kit orada çalışıyordu; ekosistem şablonuna taşınınca kırıldı.

**Çözüm**: Genel kuraldan SONRA yalnız önizleme yoluna `SAMEORIGIN` +
`frame-ancestors 'self'` (Next aynı anahtarda son eşleşeni uygular). Sitenin
geri kalanı `DENY` kalır. İki Next şablonu istisnayı `/admin/onizleme/:path*`
için hazır taşır (2026-10-27); kod: `snippets/live-preview/README.md` § 4.

**Kural**: iframe'de kendi sayfasını gösteren her özellik (önizleme, gömülü
demo) önce `curl -sI <yol> | grep -i frame` ile denetlenir. Güvenlik başlığı
gevşetilmez, yola özel istisna yazılır.

## Nimbstia'dan Öğrenilenler (2026-11-03)

### 115. "Kağıt-Mürekkep" Yönü Reddedildi: Siyah Birincil Buton + Büyük Harf Mono Etiket

**Hata**: Referans siteden (shojimac.com) alınan dil bire bir panellere taşındı: açık temada siyah
"ink" birincil butonlar, siyah ölçü çubukları, 10–10.5px büyük harf ve geniş aralıklı Geist Mono
etiketler, siyaha yakın (`#0f0f11`) koyu tema. Sahibi: "çok siyah ve koyu hissettiriyor, etiketler
göze hitap etmiyor".

**Sebep**: Bir pazarlama sitesinin dili (büyük tuval, az öğe) yoğun bir araç paneline uygulandı.
Küçük puntoda büyük harf + mono + geniş aralık okuma hızını düşürür; küçük yüzeyde siyah dolgu
ağır görünür.

**Çözüm**: Birincil eylem marka mavisi degrade; etiketler cümle düzeninde ≥ 11.5px, 550–650;
mono yalnız veri (sha, yol, port); koyu tema grafit (`#1f2024` / kart `#26272c`). Açık temada
ipucu ve bildirim beyaz kart.

**Kural**: Referanstan **yapı** alınır (hiyerarşi, numaralandırma, iki tonlu başlık), yoğun araç
arayüzüne siyah dolgu ve büyük harf mono etiket taşınmaz. İlk turdan önce bir paneli iki temada
ekran görüntüsüyle sahibine göster.

### 116. Aydınlatınca Fazla Renk: Her Widget Doygun Degrade

**Hata**: #115'in düzeltmesinde merkez panel iOS widget'ı gibi boyandı: yeşil degrade VPN kartı,
beş doygun degrade uygulama ikonu, renkli başlık ikonları. Geri bildirim: "fazla renkli oldu,
dengeyi sağla".

**Çözüm**: Kartlar nötr; renk yalnız sinyal: durum çipi (`Bağlı 18 ms`), ikon glifi (kimlik
renginin %7→%17 tonu üstünde), Claude halkaları, sistem halkaları. Tek doygun yüzey birincil
eylem. Boş alan dekoratif ama anlamlı öğeyle doldu (bağlıyken nabız atan radar).

**Kural**: Renk bütçesi: ekran başına bir doygun birincil + anlam taşıyan küçük sinyaller.
"Daha canlı" isteği doygun zemin değil, ölçü/hareket/ikon detayıyla karşılanır.

### 117. README Görselleri: Sistem Fontu ve Türkçe Arayüz Gerçeği Göstermiyordu

**Hata**: README İngilizce, ekran görüntülerindeki arayüz Türkçe; görüntüler yalnız Mac'te
Hammerspoon betiğiyle üretilebiliyordu ve `-apple-system` fontu Linux/CI'da başka çıkıyordu.

**Çözüm**: (1) UI fontu gömüldü (Inter, OFL, alt küme 210 KB, panel.lua data URI ile satır içine
alır); (2) `scripts/preview/shoot.js`: köprüyü (`webkit.messageHandlers`) taklit eden, demo veriyle
her paneli açık/koyu çizen Playwright aracı, `--readme` ile tüm görselleri üretir; (3) `i18n.js`:
DOM'da Türkçe→İngilizce çeviri katmanı (`language = "en"`), kullanıcı verisini çevirmez; demo
verisi İngilizce ve marka adı büyük harfle ("Nimbstia").

**Kural**: README görseli README'nin dilinde olur ve Mac'e/özel ortama bağlı olmadan yeniden
üretilebilir. Font gömülmeden görsel üretilmez. Desen: `patterns.md` → Nimbstia Desenleri.

### 118. Dar Döşemede Uzun Türkçe Etiket Kesildi

**Hata**: 80px genişlikteki araç döşemesinde "Ekran Al" → "Ekran Görüntüsü" yapılınca
"Ekran Görü…" diye kesildi; iki satıra bölmek de satır ritmini bozdu.

**Çözüm**: `canvas.measureText` ile ölçüldü (11.5px'te 91px, 10.5px'te bile 83px > 80px).
Sahibi doğru kelimeyi ("Ekran Görüntüsü") istedi; panel 450 → 480px genişletildi, döşeme iç
boşluğu sıfırlandı, etiket 11px / `-0.01em` ile tek satıra sığdı.

**Kural**: Sabit genişlikli döşemeye yazılacak etiket önce ölçülür. Doğru kelime kısaltılmaz;
önce alan (konteyner genişliği, iç boşluk) açılır, sonra punto en fazla bir adım küçülür. İki
satıra bölmek satır ritmini bozar. Türkçe karşılıklar İngilizceden ortalama %30 uzundur.

### 119. Ekosistem Kuralı Web Dışı Projeye Taşınmadı: Title Case ve Em Dash

**Hata**: Nimbstia (Hammerspoon + HTML paneller) Next şablonundan doğmadığı için `guides/05 § 6`
hiç uygulanmadı: başlık ve butonların bir kısmı cümle düzenindeydi ("Son kontrol", "filtresinde
öğe yok"), İngilizce çevirilerde "Multi-line Text", arayüzde em dash. Sahibi iki ayrı turda
düzeltme istedi. `slop-scan.sh` 8 dosyayı taradı ve 0 bulgu verdi; degrade başlık, renkli
parıltı gölgeleri ve dekoratif radar gibi izleri yakalayacak kuralı yoktu.

**Çözüm**: Tüm panellerde başlık, buton, sekme, rozet, künye etiketi Title Case (bağlaçlar
küçük), yer tutucu ve meta satırı cümle; em dash yerine ` · `; çeviri tablosu (`i18n.js`)
İngilizce Title Case ile. slop-scan'e `capitalize` kuralı eklendi (#16).

**Kural**: Ekosistem rehberleri (`guides/05`, `rules/design-tokens.md`) framework'e değil
**her arayüze** uygulanır; web dışı projede ilk tasarım turundan önce § 6 kontrol listesi
okunur. slop-scan temiz çıktısı "AI izi yok" demek değildir: degrade metin, renkli gölge ve
bilgi taşımayan süs gözle de denetlenir.

## Görsel Katalog Turları (2026-11-17)

### 120. Yeni Bileşen Pusula'ya Girdi, "Her Şey Bir Arada"ya Girmedi: Kapsam Testi Kırık Kaldı

**Hata**: Üç referans turunda eklenen 12 bileşen (paylaşım paneli, bağlantı başlığı, hızlı
oylama, dağılarak çıkış…) Pusula'da kullanıldı, `coverage--table` yeşil kaldı; ama "Her Şey Bir
Arada" sayfasının kendi kapsam testi (`showcase--all-in-one`: "141 bileşenin hepsi bu sayfada")
129'da kırıldı ve main'e öyle gitti. Tur sonunda yalnız değişen hikayelerin play'i koşuldu.

**Sebep**: Kataloğun İKİ kapsam sayfası var (Pusula: uygulamada kullanım, Her Şey Bir Arada:
tek sayfalık vitrin); tur kontrol listesi yalnız birini söylüyordu. Sayılar kaynaktan sayıldığı
için kırılma ancak o sayfanın play'i koşunca görünür.

**Çözüm**: Eksik 12 bileşen `flagship/_extras.tsx`te kendi gruplarına kuyu olarak girdi,
`_data.ts` → `GROUP_OF`a eklendi; `/harvest` kontrol listesine ikinci kuyu ve iki kapsam testi
yazıldı.

**Kural**: Yeni snippet = iki kuyu (Pusula'da gerçek kullanım + Her Şey Bir Arada'da gösterim).
Tur bitmeden `coverage--table` VE `showcase--all-in-one` play'leri koşulur; "değişen hikayeler
geçti" yetmez, sayıyı kaynaktan sayan sayfalar her yeni dosyadan etkilenir.

### 121. Renkli Kahramanda Aynı Tonda Buton, Koyu Temada Açık Zemin

**Hata**: Pusula tanıtım sayfasının kahramanı `bg-primary` zemindi; üstündeki birincil eylem cam
(aynı mavi), yanındaki plan hapı buton gibi görünüp hiçbir şey yapmıyordu. Koyu temada
`--primary` açık camgöbeğine (`#35b8ff`) döndüğü için beyaz başlık ve butonlar zeminde kayboldu.
Sahibi: "mavi bir heroda butonlar var, çok kötü duruyor".

**Sebep**: `--primary` iki temada aynı rolde değil: açıkta koyu, koyuda açık (koyu zeminde
okunsun diye). Renkli zemin olarak kullanılınca koyu temada beyaz metin AA'yı kaybeder.
Basılmayan hap, buton diliyle konuşan süs.

**Çözüm**: Kahraman zemini `bg-cta` (her palette, iki temada da koyu; beyaz metin AA); birincil
eylem beyaz hap (yazısı CTA degradesi), ikincil eylem çizgili hayalet ve gerçekten demoya iner;
plan hapı kalktı, yerine demoya inen cam duyuru bağlantısı.

**Kural**: Renkli zemin `bg-primary` değil `bg-cta` (ya da ölçülmüş koyu ton); üstündeki birincil
eylem zeminle ZIT (beyaz). Buton gibi görünen her şey basılır; basılmıyorsa hap biçiminde olmaz.
Renkli bölüm iki temada ekran görüntüsüyle denetlenir.

### 122. Örnek Uygulamada Gerçek Şifre Formu: Tarayıcı "Şifre Kaydedilsin mi?" Sordu

**Hata**: Pusula'nın giriş ekranında e-posta + şifre formu vardı; şifre yazılıp "Giriş Yap"a
basılınca form kayboldu, Chrome bunu gerçek giriş sayıp şifreyi kaydetmeyi teklif etti. "Örnek
Hesapla Gir" butonu bu yüzden eklenmişti ama asıl buton hala tetikliyordu. Sahibi: "burası için
gerek yok, bu bir Storybook".

**Sebep**: Tarayıcının şifre yöneticisi, KULLANICININ yazdığı şifre içeren form gönderilip sayfadan
kaybolunca (ya da sayfa gezinince) girişi başarılı sayar. Örnek uygulamada başarılı giriş tam
olarak budur: form gider, pano gelir. Kısmi çözüm (yan yola ikinci buton) asıl yolu düzeltmedi.

**Çözüm**: Pusula girişinde şifre alanı yok: bu cihazda kayıtlı hesapla tek dokunuş ve
`AuthCard method="link"` (e-postaya giriş bağlantısı; gönderilince "Bağlantıyı Gönderdik"
paneli, "Bağlantıyı Aç" panoyu açar). Play testi sayfada `input[type=password]` olmadığını sınar.

**Kural**: Örnek uygulamada ve Storybook'ta başarıda kaybolan form şifre alanı taşımaz. Şifre
alanını göstermek gereken bileşen hikayesinde form başarıda yerinde kalır (tarayıcı başarısız
giriş sayar, sormaz). Gerçek projede `AuthCard` şifreli haliyle ve doğru `autoComplete`le kalır.

### 123. Main'e Seçilmiş Kontrollerle Gidildi; CI'da Slop Taraması ve Health-Check Kırıldı

**Hata**: "düğme → buton" değişikliğinden sonra main'e gönderilen commit CI'da iki işte kırmızıya
düştü (5/7). Dört yorumda TAMAMI BÜYÜK "DÜĞME/DÜĞMESİ" kalmıştı; CI'daki slop taraması bunu yeni
kuralla YÜKSEK saydı. Aynı tarama health-check'in içinde de çağrılıyordu ve betik `set -e` altında
AÇIKLAMA YAZMADAN çıktı (CI'da yalnız "exit code 1"). Sahibi kırmızı commit'i GitHub'da gördü.

**Sebep**: (1) Değiştirme betiği yalnız `d`/`D` ile başlayıp küçük harfle süren biçimleri
tanıyordu. (2) Yereldeki doğrulama `grep -i` ile yapıldı; `grep -i` Türkçe Ü/Ğ'yi her yerelde
katlamaz, "DÜĞME" yerelde görünmedi. (3) Main'e göndermeden önce CI'ın adımları değil, "değişene
göre seçilmiş" kontroller koşuldu (slop taraması yalnız iki dizinde, health-check yalnız SONUC
satırına bakılarak). (4) health-check `SLOP_OUT=$(...)` atamasında `|| true` yoktu.

**Çözüm**: Büyük harfli biçimler düzeldi; kural Türkçe büyük harfleri açıkça yazar
(`[dD](ü|u|Ü|U)(ğ|Ğ)…`) ve `test-slop-scan.sh`te üç biçimli örnekle sınanır; health-check
taramayı `|| true` ile çağırıp bulguyu raporlar. `npm run ci:local` (`scripts/ci-local.sh`): CI'ın
yerelde koşabilen bütün adımları aynı komut ve sırayla, kırılan adımın kaydıyla.

**Kural**: main'e göndermeden önce `npm run ci:local` temiz (Storybook değiştiyse `-- --build`).
Toplu metin değişikliğinde büyük harf, Başta-büyük ve küçük biçim ayrı ayrı aranır; Türkçe
karakterli aramada `grep -i`e güvenilmez (Python ya da açık karakter sınıfı).

### 124. Storybook Hikaye Testleri Yerelde Koşulmadan Main'e Gidildi (4 Kırmızı CI)

**Hata**: Sakin Akış turunun dört commit'i main'e gitti, dördünde de CI'ın "Storybook Tests" işi
kırmızıydı (11 test: a11y ve play). `ci:local` temizdi; hikaye testleri onun varsayılanında yok.

**Sebep**: Bulut kabında Storybook'un Playwright sürümüne uyan tarayıcı yok sanıldı ve testler
atlandı. Oysa `storybook/vitest.config.ts` kurulu Chromium için `SB_CHROMIUM` kaçışını veriyordu.

**Çözüm**: `SB_CHROMIUM=/opt/pw-browsers/chromium npm run test:stories` ile 981/981; düşen testler
gerçek sorunlardı (aria-hidden içinde odaklanabilir buton, 2.5.3 ad uyuşmazlığı, gri zeminde
kontrast, sentetik Escape'in yerel dialog'u kapatmaması).

**Kural**: Hikaye, bileşen ya da ekran değiştiyse main'den önce `npm run ci:local -- --tests`
(tarayıcı uyuşmuyorsa `SB_CHROMIUM=<chromium yolu>`). "Yerelde koşmuyor" bir gerekçe değil, kaçış yolunu ara.

### 125. Gri Kuyu Zemini Yarı Saydam Token'ların Kontrastını Düşürdü

**Hata**: Portal içerik zemini çok açık griye (%4,5) çekilince `text-muted` gri kuyu ve sekme haplarında
4,34:1'e, yarı saydam durum yıkaması (`success-wash` %10 alfa) üstündeki rozet metni 4,3:1'e düştü.

**Sebep**: `--surface`, `--*-wash` ve sunken yüzeyler alfa ile tanımlı; zemin koyulaşınca hepsi
birlikte koyulaşır, metin rengi aynı kalır. Açık temada düzelten değişiklik koyu temanın eşini unuttu (4,02:1).

**Çözüm**: Gri zeminli kapsamda `--text-muted` bir ton koyu (açık) / açık (koyu) ve durum yıkamaları
opak (`color-mix(... var(--page-bg))`) — `kuzeyova.css` → SAKİN AKIŞ.

**Kural**: Sayfa zeminini değiştiren her değişiklikte, o zeminde duran yarı saydam token'lar (yüzey,
yıkama) iki temada ölçülür; düzeltme iki temaya birden yazılır.

### 126. Tek Sütunlu Izgarada `col-span-2` Gerçek Sütunu Sıfıra Ezdi

**Hata**: Pusula Görevler 1440'ta sayfanın yarısı 0-32 px'lik sütuna sıkıştı, başlıklar harf harf
kırıldı; Pano Destek'te 3 sütunlu ızgarada `col-span-6` çocuklar ilk üç kartı 80 px'e indirdi;
`step-tabs` kökü sütun tanımsız `grid` olduğu için 390'da içerik kadar genişleyip metni kesti.

**Sebep**: CSS grid, tanımdan fazla span gören çocuk için örtük sütun açar; `minmax(0,1fr)` sütunu
sıfıra iner. Sütun tanımsız `grid`de örtük sütun `auto`dur ve geniş içeriğe (yatay kaydırmalı şerit) uyar.

**Çözüm**: Span'ler ızgaranın sütun sayısına eşitlendi (6 sütun + 2/4/6 span); tek sütunlu ızgaraya
span veren çağıranlar temizlendi; bileşen kökleri `grid min-w-0 grid-cols-1`.

**Kural**: Bileşen kökü `grid` ise `grid-cols-1` (ya da açık sütun) yazar. Span veren çocuk, ızgaranın
sütun sayısını bilen yerde (çağıran) verilir; Well/kart kendi içinde `col-span` taşımaz.

### 127. `aria-label`'lı Butonda Yuvarlanan Sayı CI'da Üç Kez Düştü (Yerelde Geçti)

**Hata**: `like-button` "Kaydedilemeyen Beğeni" hikayesi main'de üç çalıştırma üst üste
(153-155) axe `label-content-name-mismatch` ile düştü; yerelde `test:stories` her seferinde geçti.

**Sebep**: Buton adı `aria-label="Beğen, 6 beğeni"`, içinde ise `DigitRoll` şeritleri (her rakam
için 0-9 sütunu) vardı. Kural görünen metni hesaplarken şeritlerin o anki kaydırma durumuna ve
yazı tipi ölçüsüne bağlı; CI tarayıcısında ara rakamlar "görünür metin" sayıldı.

**Çözüm**: `aria-label` kaldırıldı; ad içerikten (gizli metin "Beğen, 6 beğeni" + sayı `aria-hidden`).
Kural yalnız `aria-label`/`aria-labelledby` taşıyan öğeye uygulandığı için koşul ortadan kalktı.
`scripts/check-label-content.mjs` (health-check ve dolayısıyla CI içinde): `aria-label`'lı buton/
bağlantı içinde `DigitRoll`/`SlotText` görürse hata verir.

**Kural**: Değeri değişen ya da animasyonlu metin taşıyan butonun adı `aria-label` ile değil
içerikten kurulur (gizli metin + görsel kısım `aria-hidden`). Yerelde geçip CI'da düşen a11y testi
"kararsız" diye geçiştirilmez: koşulu bul ve kaldır.

**Ek (2026-12-24)**: Aynı kural Türkçe `İ`de de düşer: görünen "İptal Et", ad "… anahtarını iptal et".
Küçültmede `İ` iki karaktere (`i` + nokta) döner, eşleşmez. `aria-label` görünen metinle birebir
başlar: "İptal Et: Üretim Sunucusu".

## Açık Karo Projesinden (2026-12-05)

### 128. Boş Seçici Önizleme Hedeflemesini Tümden Öldürdü

**Hata**: Panelde alana tıklayınca önizleme hiçbir yere kaymıyordu; konsolda
`querySelectorAll: The provided selector is empty`.

**Sebep**: Bölüm → seçici haritasında karşılığı olmayan bölüm için `""` dönüyordu ve yardımcı
fonksiyon bunu doğrudan `querySelector`'a veriyordu. Tek istisna bütün odak etkisini durdurdu.

**Çözüm**: Seçici yardımcıları boş girdide `null` döner; hedef bulunamazsa önizleme yerinde kalır.

**Kural**: Haritadan gelen seçici DOM'a verilmeden önce boşluk için sınanır. Önizleme köprüsündeki
hiçbir hata sayfayı düşürmez: hedef yoksa sessizce "hedef yok" sayılır.

### 129. Metinle Hedef Bulma Yanlış Bölümü Çerçeveledi

**Hata**: Menü alanındaki "Süreç" yazısı düzenlenirken önizleme alt bilgideki bağlantıya kaydı;
"Söz" bölümü seçilince açılış kartındaki aynı adlı parça çerçevelendi.

**Sebep**: Alan değeri sayfada birden çok yerde geçiyor; arama `document.body`den başlıyordu ve
ilk eşleşeni alıyordu.

**Çözüm**: Arama önce bölümün "evinde" (kendi `section`/`footer`/üst çubuk öğesi) yapılır, yalnız
bulunamazsa sayfanın tamamına genişler. Eşleşmede "metni içeren en küçük görünür öğe" seçilir.

**Kural**: Alan düzeyinde hedefleme sırası: açık seçici haritası → bölümün evinde metin/görsel
eşleşmesi → sayfa geneli. Kaydırma yalnız hedef anahtarı değişince yapılır; her tuşta değil.

### 130. Açma Kapama Ayarı Veri Eksikken Önizlemede Hiçbir Şey Göstermedi

**Hata**: "WhatsApp Düğmesi: Açık" seçildi, önizlemede düğme çıkmadı; kullanıcı ayarı bozuk sandı.

**Sebep**: Düğme `ayar açık VE numara dolu` koşuluyla çiziliyordu; numara boştu. Koşul canlı site
için doğru, önizleme için yanıltıcı.

**Çözüm**: Önizlemede ayar açıksa öğe her zaman çizilir; formda "Numara Girilmediği İçin Sitede
Görünmez" notu ve eksik alana götüren düğme durur. Kapalı bölümler için de aynı not.

**Kural**: Bir ayarın etkisi başka bir alana bağlıysa önizleme etkiyi gösterir, form eksiği söyler
ve tek tıkla o alana götürür. Sessiz "hiçbir şey olmadı" durumu yoktur.

### 131. Öge Ekran Görüntüsündeki Artık Hata Sanıldı

**Hata**: Telefon taramasında bölüm görüntülerinin üstünde sabit üst çubuk ve "İçeriğe Geç"
bağlantısı, bazılarında boş alan vardı; düzeltilecek hata listesine girdiler.

**Sebep**: Öge ekran görüntüsü sayfayı kaydırıp yakalar; sabit öğeler karenin içine düşer,
görünüme girince açılan bölümler henüz açılmamış olur. Sitede böyle bir sorun yoktu.

**Çözüm**: Ölçüm görüntüden değil DOM'dan yapılır (`scripts/responsive-scan.mjs`): yatay kaydırma,
ekran dışı öğe, kesik metin, kırılan kısa etiket, küçük yazı. Şüpheli görüntü gerçek kaydırmayla
tam ekran yeniden çekilir.

**Kural**: Görüntüde görülen sorun, düzeltilmeden önce ölçümle ya da gerçek kaydırmayla doğrulanır.
Tarama önce sayfayı baştan sona kaydırır, sonra ölçer.

### 132. Telefonda Üst Çubuk Dört Düğmeyle Sıkıştı

**Hata**: 320-390 px'te üst çubukta logo + dil + tema + menü düğmesi yan yanaydı; logo ezildi,
çubuk kalabalık durdu.

**Sebep**: Masaüstü çubuğu olduğu gibi küçültüldü; ikincil ayarlar (dil, görünüm) asıl gezinmeyle
aynı satırda kaldı.

**Çözüm**: ≤ 900 px'te çubukta yalnız logo ve menü düğmesi kalır. Dil ve görünüm tam ekran menünün
altında "Ayarlar" kartına iner (iki parçalı seçici, seçili olan belirgin). Masaüstünde ikisi tek
kapsülde, arada kıl çizgiyle durur.

**Kural**: Telefon üst çubuğunda en çok iki öğe: kimlik ve menü (gerekirse tek asıl eylem). Dil,
tema, hesap gibi ikincil ayarlar menünün içindedir. Aynı durumu iki ayrı bileşen tutmaz; ikisi tek
kancadan (`useMode` gibi) okur.

### 133. Aynı Eylem Sitede İki Renkte Butonla Durdu

**Hata**: "Teklif Alın" üst çubukta ve açılışta siyah, telefonda ve formda maviydi; "Bize Ulaşın"
siyahtı. Site sahibi tutarsızlığı kendisi fark etti.

**Sebep**: Taban `.btn` sınıfı mürekkep rengindeydi, vurgu ayrı bir varyanttı. Her bölüm yazılırken
o an uygun görünen seçildi; "asıl eylem hangi varyant" kararı yazılı değildi.

**Çözüm**: Asıl eylem (teklif, iletişim) her yerde vurgu renginde; ikincil eylem çerçeveli. Panelde
"Çıkış" kırmızı çerçeveli. Tarama betiği sayfadaki dolgulu buton renklerini sayar, ikiden çoksa
`BUTON-RENGI` bulgusu verir.

**Kural**: Buton rolleri proje başında sabitlenir ve `docs/DESIGN.md`ye yazılır: asıl = vurgu,
ikincil = çerçeveli, yıkıcı ya da oturum kapatan = kırmızı. Taban sınıfın rengi asıl eylemin
rengidir; "siyah da olur" diye ikinci bir dolgu açılmaz.

### 134. Kaydırılabilir Tam Ekran Menüde Buton Çizgiye Dönüştü

**Hata**: 320×640 ekranda menüye ayar kartı eklenince "Teklif Alın" butonu birkaç piksellik şeride
ezildi.

**Sebep**: Menü `display: flex; flex-direction: column` ve `overflow-y: auto`. İçerik sığmayınca
çocuklar varsayılan `flex-shrink: 1` ile küçüldü; sabit yüksekliği olan buton bile.

**Çözüm**: `.mobile-menu > * { flex: none }`; menü kendi içinde kayar.

**Kural**: Dikey esnek kutu kaydırılabiliyorsa çocukları küçülmez (`flex: none`). Tam ekran menü
en kısa telefonda (320×568-640) açılıp sonuna kadar kaydırılarak denenir.

---

## Sayfa Sonu ve Afiş Turu (2026-12-08)

### 135. Yeni Bileşenler Pusula'ya Konmadan Main'e Gidildi; CI'da Kapsam Testi Kırıldı

**Hata**: Beş yeni bileşen Her Şey Bir Arada'ya kondu, Pusula örnek uygulamasına konmadı. `ci:local`
temizdi, main'e gönderildi; CI'ın "Storybook Tests" işinde `Kapsam Tablosu` %98 ile kırıldı.

**Sebep**: Storybook'ta İKİ kapsam testi var (Pusula ve Her Şey Bir Arada, ikisi de %100 bekler).
İkisi de yalnız tarayıcılı hikaye testlerinde koşar; `ci:local` onları varsayılanda çalıştırmıyordu
(`--tests` bayrağı vardı, kullanılmadı). Elle yalnız yeni hikayelerin klasörü ve `amiral/` test
edildi, `showcase/` atlandı: #123'teki "seçilmiş kontroller" hatasının tekrarı.

**Çözüm**: Pusula'nın Tanıtım sayfasına gerçek yerleşim (alt bilgi + asistana sor, Sürüm 3 bandı,
basın kiti afişleri). `scripts/verify-story-coverage.mjs` (`npm run verify:coverage`) iki kapsam
kuralını tarayıcısız saniyede denetler ve `ci:local`in her koşusunda çalışır; bileşen ya da
hikaye değiştiyse `ci:local` hikaye testlerini kendiliğinden açar.

**Kural**: Yeni bileşen iki yere yerleşir: Her Şey Bir Arada kuyusu VE Pusula'da gerçek bir yer.
Main'e gitmeden önce `npm run ci:local` olduğu gibi koşar, test alt kümesi seçilmez; kırmızı
adım varken "bu benimle ilgili değil" denmez.

---

## Kırmızı CI Taraması (2026-12-11)

### 136. Paket Yayını Birleşmemiş Daldan Tetiklendi, npm E404 Verdi

**Hata**: 5 Aralık'ta Release iş akışı Actions → Run workflow ile bir `claude/*`
dalından iki kez tetiklendi. Testler ve derleme geçti, `npm publish` adımı
`E404 Not Found - PUT @ahmetakyapi/ui` ile düştü; iki "Run failed" e-postası
geldi. Aynı commit 50 dakika sonra `main`den yayınlandı ve geçti.

**Sebep**: İş akışı hangi daldan koştuğunu denetlemiyordu. npm'in neden reddettiği
günlükte görünmüyor (Trusted Publishing tarafı), ama asıl yanlış birleşmemiş
daldan yayın denemesiydi: geçseydi npm'de `main`de olmayan kod kalırdı.

**Çözüm**: `release.yml`nin ilk adımı "Yayın main'den mi": elle tetikleme yalnız
`refs/heads/main`ten, etiket yalnız `main`e birleşmiş commit'te (`git merge-base
--is-ancestor`); değilse yayına gelmeden anlaşılır bir hatayla durur.

**Kural**: Yayın ve dağıtım iş akışları ilk adımda dalı denetler. Paket önce
`main`e birleşir, sonra yayınlanır.

### 137. Ajan Oturumları Yarım İşi Push'ladı; Kırmızı E-postalar Birikti

**Hata**: 24 Kasım ile 4 Aralık arasında Sek-Sek'ten 14 "Preview deployment
failed" e-postası, 11 Aralık'ta Son Vapur ve Sek-Sek'ten dört "Run failed"
geldi. Hepsi bir sonraki commit'le yeşile döndü.

**Sebep**: İki ayrı yol. (1) Oturumlar "ara kayıt" commit'lerini çalışma dalına
push'ladı; Vercel her dalı önizleme olarak derlediği için yarım kod ERROR oldu.
(2) CI'da koşan bir adım (Playwright e2e, konsol hatası denetimi) yerelde hiç
çalışmadı: bulut konteyneri tarayıcı indiremiyor, hata ancak CI'da görüldü.

**Çözüm**: Sek-Sek'te `vercel.json` `claude/**` dallarının önizlemesini kapattı
ve CLAUDE.md'ye "ara kayıt push'lama" kuralı girdi. Global CLAUDE.md'ye (Commit
ve Push) aynı kural ve `ci-failure` skill'i eklendi: günlüğü oku, sınıfla,
düzelt, kuralı projeye yaz. `game-dev` iskeletindeki `vercel.json` zaten
önizlemeyi kapatıyordu.

**Kural**: Push'tan önce CI'ın yerelde koşabilen bütün adımları; tarayıcı
gerektiren adım yerelde koşmuyorsa push'tan sonra CI beklenir ve kırmızı aynı
turda kapatılır. Vercel'e bağlı her projede ajan dalları önizleme derlemez.

## Katalog Telefon Taraması (2026-12-17)

### 138. Masaüstünde Sığan Parça Telefonda Taştı; Tarama Göstermeden Kimse Görmedi

**Hata**: 1.129 hikaye 390 pikselde tarandı (görünür öğe ekranın dışında mı):
24'ü taşıyordu. Paylaşım panelinin bağlantı satırı 445'e, yay şeridi 520'ye,
yelpaze kartlar iki yana, ısı haritası ipucu sağ kenardan; üç grafikte imleç
katmanı (görünmez kutu) sayfanın dışına uzanıyordu.

**Sebep**: Üç kalıp. (1) Storybook'un ortalanmış düzeninde kök içerik kadar
genişler, `max-w-lg` kart 390'a inmez. (2) Sütun vermeyen `grid`: örtük sütun
en uzun içeriğe göre büyür, `truncate` hiç devreye girmez. (3) `inset-0` +
`translateX(%)` ile kayan tam genişlik katman, sağ uçta kutunun tamamını
dışarı iter; kutu boş olsa da yatay kaydırma açabilir.

**Çözüm**: `preview.css` → `.sb-main-centered #storybook-root { max-width:
100%; min-width: 0 }`; tek sütunlu yığınlar `grid-cols-1`; imleç katmanları
`inset-y-0 w-0` + `left: %` (area, line, forecast, candlestick). Yelpaze
kart genişliği `clamp()`, ipucu kenardan ≥ 80 px. Yeniden tarama: 390 ve
1440'ta 0 bulgu.

**Kural**: Yeni bileşen hikayesi 390'da da açılıp bakılır; taşma tarafı tek
ölçüyle denetlenir (görünür öğenin `getBoundingClientRect` sağ ucu ≤ ekran).
Rehber: `guides/05-components.md` § 3 (ızgara ve kayan katman).

---
### 139. Şablon Butonuna Eklenen Sarmalayıcı `onClick` Sunucu Sayfasının Derlemesini Kırdı

**Hata**: Devre dışı kararıyla (`pointer-events-none` kalktı) şablon `Button`,
`ButtonLink` ve `icon-button` `aria-disabled` tıklamayı yutsun diye her zaman
bir `onClick` sarmalayıcısı bağladı. `ci:local` ve 1.137 hikaye testi geçti;
PR'da "Figure Kit Verification" kırmızı: "Event handlers cannot be passed to
Client Component props" (`/` önceden çizilirken).

**Sebep**: Dosyalarda `"use client"` yok, sunucu bileşeni `ButtonLink`i
kullanıyor; sunucudan `next/link`e (client) fonksiyon geçemez. Storybook her
şeyi istemcide çizdiği için yakalamadı; şablonu gerçekten derleyen tek adım
ağ isteyen `verify:anatomy`, `ci:local`in dışında.

**Çözüm**: Sarmalayıcı kalktı: `aria-disabled` iken işleyici hiç bağlanmaz,
tür `"button"` olur; devre dışı `ButtonLink` `href`siz, odaklanabilir
`role="link"` span. `npm run verify:anatomy` iki şablonda temiz.

**Kural**: `"use client"` taşımayan bileşene fonksiyon prop'u (sarmalayıcı
dahil) eklenmez. Şablon bileşenine dokunan değişiklik main'den önce
`npm run verify:anatomy` ile şablonda derlenir (`.claude/rules/verification.md`
→ CI Paritesi).

---
### 140. Sınav Betiği Bulamadığı Ölçütü Atlayıp "Geçti" Dedi

**Hata**: `eval-check.mjs` kısa örnek adıyla (`03-keep-identity`) çağrıldı,
örneğin `expect.json`ını bulamadı ve hiçbir şey denetlemeden `pass: true` verdi.
Altı tur boyunca puan tablosuna olduğundan yüksek betik puanı yazıldı.

**Sebep**: "Dosya yoksa o kontrolü atla" kuralı, yanlış yol ile gerçekten
ölçütsüz örneği ayırmıyordu.

**Çözüm**: Örnek yolu yoksa betik `exit 2` ile durur; eski turlar yeniden koşuldu.

**Kural**: Denetim betiği girdisini bulamazsa düşer, geçmez. Yeni denetim
yazılınca bir kez de yanlış yol ve bozuk girdiyle koşulur.

---

### 141. Katalog Adresindeki `tab` Anahtarı Sayfayı Boşalttı

**Hata**: Örnek sahnesi seçili sekmeyi adrese `?tab=code` diye yazdı. Tıklayınca
çalışıyordu; aynı adres yeniden açılınca Storybook boş sayfa gösterdi.

**Sebep**: `tab`, Storybook kabuğunun kendi anahtarı: o adda bir eklenti sekmesi
arar, bulamazsa hiçbir şey çizmez. Deneme yalnız tıklayarak yapılmıştı.

**Çözüm**: Anahtar `view` oldu. `examples.test.ts` kabuğun ayırdığı adları reddeder.

**Kural**: Adreste saklanan her durum, o adresi yeni sekmede açarak denenir.
Başka bir kabuğun içindeki sayfa, anahtar eklemeden önce kabuğunkilere bakar.

---
### 142. Skill Kuralının Örneği Sınav Sorusundan Alındı

**Hata**: `interaction-craft`a eklenen kapsam kuralının "kötü" örneği, düşen sınav
sorusunun ta kendisiydi. Puan 65'ten 69'a çıktı; artışın yarısı cevabı kurala
yazmaktan geliyordu.

**Sebep**: Kural, düşen soruya bakılarak yazıldı; en yakın örnek de oydu.

**Çözüm**: Örnek sınavda olmayan bir durumla değişti, etkilenen sorular yeniden
koşuldu; yalnız ikinci ölçüm kayda geçti.

**Kural**: Sınavdan öğrenilen kural genel yazılır, örneği `cases/` ve `holdout/`
dışından seçilir. Kuralı ekleyen, `evals/<ad>/`de aynı durumu arar.

---

### 143. Belgeden Kopyalanan Kod Projede Çalışmıyordu

**Hata**: "Kodu Kopyala" yaklaşık 40 bileşende yalnız katalogda olan sarmalayıcıyı
(`<Frame>`), UTC tarih metnini ya da küçültülmüş bileşen adını veriyor, `import`
satırı hiç yazmıyordu.

**Sebep**: Storybook hikayeyi çizildiği gibi basar. Düğmenin çalıştığı denendi,
panodaki metin hiç okunmadı.

**Çözüm**: `docs-source.ts` metni temizler, `import` ekler; olmazsa bileşenin baş
yorumundaki örneğe (`usage`) düşer. Bütün belge sayfalarının ilk kodu betikle okundu.

**İkinci tur**: "`import` satırıyla başlıyor" kanıt sayılmıştı; tip denetimine verilince
262 kullanım örneğinin 167'si derlenmedi (eksik prop, eksik veri, tanımsız ad).
**Üçüncü tur**: `shadcn init`li temiz projede derlenen tarih seçicinin köşesi 0 px, günleri ve soluk yazısı
görünmezdi (yarıçap, `muted` adı, `LazyMotion`): `verify-install.mjs <bileşen>` kurar, açar, görüntü alır.

**Kural**: Kopyalama düğmesi panodaki metinle denenir ve metin **derlenir**:
`npm run verify:usages` (baş yorumdaki örnekler) ve `cd storybook && npm run check:copies`
(sayfadan gerçekten kopyalanan metin). "Kopyalandı" yazısı ya da doğru görünen ilk satır
kanıt değildir.

---
### 144. Yayın Derlemesinde Kenar Çubuğu Araçları Kayboldu

**Hata**: Test eklentisi yayından çıkarılınca (ziyaretçi axe indirmesin diye)
"Tümünü Daralt" ve "Menüyü Gizle" de yok oldu. Geliştirme sunucusunda yerindeydi.

**Sebep**: Araçlar o eklentinin kutusuna yerleşiyordu; bağ kodda yazmıyordu.

**Çözüm**: Kutu yoksa kenar çubuğu kendi yuvasını açar (`manager.ts` → `ownSlot`).

**Kural**: Yalnız yayında farklı olan her ayar, yayın derlemesinin ekran
görüntüsüyle öncekine karşılaştırılır.

---

### 145. `block` Verilen Hücrede İçerik 0 Piksele İndi

**Hata**: Galeri hücresi `place-items-center`, hikaye `block` ekliyordu; güncel Chromium
`justify-items`i blok kutunun çocuklarına da uygular, iskelet satırları 0 px genişledi.
**Kural**: Izgara hizası ızgarada kalır: `display` değişince hizayı da sıfırla
(`[&.block]:justify-items-stretch`). Görünmeyen içerik ekran görüntüsünde aranır, testte değil.

### 146. Tanımsız Token Bütün Bildirimi Sessizce Düşürdü

**Hata**: `var(--page)` yazıldı, token'ın adı `--page-bg`. Yapışkan sütun zeminsiz kaldı,
altından kayan yazı üstüne bindi; cam butonun kenarı da aynı nedenle hiç çizilmiyordu.
**Sebep**: Tanımsız değişken o satırı geçersiz sayar; hata, uyarı ya da tip denetimi yok.
**Kural**: `tests/css-variables.test.ts` kullanılan her değişkenin tanımını arar. Kaydırınca
beliren stil, kaydırılmış hâlde ekran görüntüsüyle bakılır.

### 147. Yükleme Ekranı Takıldı, Ekran Dışındaki Animasyonlar Çalıştı

**Hata**: Yükleme taslağının ışığı `background-position` ile oynuyordu; sayfa betikleri işlemciyi
doldurunca kendisi de donuyordu. 440 KB stil dosyası ve yazı tipi bağlantısı `<head>`de olduğu
için taslak zaten geç çiziliyordu. Uzun sayfa boştayken bir çekirdeği dolduruyordu.
**Sebep**: Arka plan konumu ana iş parçacığında çizilir. `<head>`deki stil bağlantısı ilk çizimi
bekletir. Ekran dışındaki sonsuz animasyon da her karede stil ve yerleşim hesaplatır.
**Kural**: Yükleme hareketi yalnız `transform` ve `opacity`. Taslak, ağır stil bağlantısından önce
gövdede durur. Canlı parçaları çok olan uzun sayfa `stories/_lib/near.tsx` kullanır (`useNear`,
`useRest`). Boştaki yük ölçülür: 3 saniyede `TaskDuration` sıfıra yakın olmalı.

---

*Son güncelleme: 2026-12-29*
*Yeni hata eklemek için bu dosyayı düzenle (önce indeks satırını güncelle).*
