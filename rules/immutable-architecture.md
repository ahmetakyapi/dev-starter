# Immutable Architecture Rules

**Bu kurallar tüm agent'lar tarafından her zaman uygulanır. İstisna yoktur.**

---

## 1. Server Component First

- Varsayılan: Server Component
- `'use client'` sadece şu durumlarda: state, effect, browser API, event handler
- Client boundary'yi mümkün olduğunca aşağıda tut (yaprak bileşen)
- Tüm sayfa/layout bileşenleri Server Component olmalı (zorunlu olmadıkça)

## 2. Performance-First Mindset

- Image: Her zaman `next/image` + `width`/`height` veya `fill`
- Font: `next/font` ile self-host (Google Fonts CDN kullanma)
- Dynamic import: Ağır bileşenler (Three.js, editor, chart) `dynamic(() => ..., { ssr: false })`
- Bundle: Kullanılmayan import = CRITICAL ihlal
- DB: Loop içinde query = N+1 bug = CRITICAL

## 3. Database Migrations (Drizzle)

- Her ortamda `drizzle-kit generate` + `drizzle-kit migrate`. `drizzle-kit push` kullanılmaz:
  migration dosyası bırakmadan şemayı değiştirir (ayarlarda deny)
- Bir kez deploy edilmiş migration değiştirilmez: başka ortamda zaten uygulanmıştır
- Drizzle geri alma üretmez; veri silen ya da dönüştüren migration'ın ters SQL'i önceden yazılır
- Schema değişikliği = yeni migration dosyası, mevcut dosya düzenlenmez

## 4. Serverless-Safe Database

- **Zorunlu**: `@neondatabase/serverless` + `drizzle-orm/neon-http`
- **Yasak**: `pg`, `pg-pool`, `postgres` (connection pooling serverless'ta kırılır)
- Her tablo zorunlu alanlar: `id` (uuid), `createdAt`, `updatedAt`
- FK ilişkilerde `onDelete` davranışı belirtilmeli

## 5. Input Validation at Boundaries

- Tüm kullanıcı girdisi Zod ile validate edilmeli
- Server Action = Zod schema zorunlu
- API route = Zod schema zorunlu
- İç fonksiyonlar arası (güvenilir kod) validation gereksiz
- Error mesajları kullanıcı dostu olmalı

## 6. Component Architecture

- Her bileşen tek sorumluluk (Single Responsibility)
- Bileşen prop'ları TypeScript `type` ile tanımlanır
- Renk ve boyut tasarım token'ından gelir, sabit yazılmaz (tema değişince kırılır)
- `cn()` utility ile conditional className
- Yeni bileşen dosyası: `kebab-case.tsx`, bileşen adı `PascalCase`. Şablonla gelen
  `Button.tsx` gibi dosyalar olduğu gibi kalır; yeniden adlandırma ayrı iştir

## 7. State Management

- **Tercih sırası**: Server state (DB) → URL state (searchParams) → React state → Zustand
- Redux kullanılmaz (yukarıdaki sıra yeter)
- Global state sadece gerçekten global olan şeyler için (theme, auth, toast)
- Form state: `useActionState` + Server Action

## 8. Auth Pattern

- next-auth v5 (App Router uyumlu)
- Session kontrolü: `auth()` server-side helper
- Next 16: `proxy.ts` yalnızca çerez varlığına bakan ön eleme (Next ≤15: `middleware.ts` + `auth` wrapper)
- Gerçek yetki her sayfada ve her Server Action'da `auth()` ile yeniden kontrol edilir — Server Action herkese açık bir POST ucudur
- Protected route: redirect her sayfada `auth()` sonrası; layout tek başına kapı değildir
- Token'lar cookie-based (JWT), localStorage'da auth bilgisi durmaz (XSS okuyabilir)

## 9. Error Handling

- Server Action: `try/catch` + structured error return (`{ error: string }`)
- API route: Tutarlı response formatı (`{ data, error, status }`)
- Client: Error boundary + fallback UI
- Hata mesajları loglansın ama kullanıcıya stack trace gösterilmesin

## 10. No Shortcuts, No Workarounds

- `// TODO` bırakılmaz: ya yap ya story oluştur
- `// @ts-ignore` / `// @ts-expect-error` yazılmaz, geçici olarak da: tip hatası bir sorunu gösterir, onu çöz
- `any` kullanılmaz (bilinmeyen → `unknown`, sonra narrow et)
- `!important` kullanılmaz (specificity sorununu kökünden çöz)
- `eslint-disable` yazılmaz, tek satırlık da: kuralın işaret ettiği kodu düzelt

---

## Production Sonrası Ek Kurallar (Maintenance Mode)

Production'a deploy edildikten sonra mimari **dondurulur**:

- API sözleşmesi kırılmaz (sadece additive: yeni endpoint, yeni alan)
- DB sütunu silinmez, adı değişmez (yeni column ekle, eski deprecated işaretle)
- Bileşenin prop'ları kırılmaz (yeni prop ekle, mevcut kaldırma)
- Her fix regression test ile birlikte gelmeli
- Breaking change gerekiyorsa → BA Agent'a escalate, major version kararı
