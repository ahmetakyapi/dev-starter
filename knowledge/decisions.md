# Mimari Kararlar

Her teknoloji seçiminin gerekçesi. Yeni bir projede alternatif önermeden önce bu dosyayı oku.

---

## Framework — Next.js 14+ (App Router)

**Tercih edildi:** Next.js 14+ App Router
**Alternatifler:** Remix, Vite+React, Astro, SvelteKit

**Gerekçe:**
- Vercel ile birinci sınıf entegrasyon (sıfır config deploy)
- Server Component'ler → daha az client JS, daha iyi ilk yükleme
- App Router → layout nesting, parallel routes, intercepting routes
- `next/image`, `next/font`, `next/og` built-in optimizasyonlar
- Edge runtime desteği (middleware, API routes) — *16'da proxy yalnız Node, bkz. aşağı*
- Geniş ekosistem → next-auth, next-themes, @vercel/og

**Ne zaman değişir:** Sadece içerik ağırlıklı site → Astro. Full SPA → Vite.

### Değişti (2026-10-03) — Next.js 16

**Önceki karar:** Next.js 14+. **Yeni karar:** Next.js ^16.3 + React 19.2,
şablonların hepsi bu sürümde.

**Neden değişti:** Açılış Zili (16.3) ve ElevenForge (16.2) bir yıldır 16'da
canlı; şablonlar 14'te kaldığı için her yeni proje ilk gün yükseltme
yapıyordu. 16'nın getirdikleri doğrudan kullanılıyor: `proxy.ts`, global
`PageProps`/`RouteContext` tipleri, varsayılan Turbopack, `updateTag` /
`refresh`. Bedeli: `next lint` yok (ESLint CLI + flat config), senkron
`params`/`cookies()` tamamen kalktı, `middleware` adı kullanımdan kalktı ve
proxy edge'de çalışmıyor. Ayrıntı: `guides/06-nextjs-16.md`.

Eski projeler (14/15) toplu yükseltilmez; dokunulduğunda yükseltilir.

---

## ORM — Drizzle ORM

**Tercih edildi:** Drizzle ORM
**Alternatifler:** Prisma, Kysely, raw SQL

**Gerekçe:**
- TypeScript-first — schema = tip tanımı, ayrı tip üretimi yok
- Serverless uyumlu — Neon HTTP driver ile sorunsuz çalışır
- SQL'e yakın söz dizimi — magic yok, ne ürettiğini biliyorsun
- Hafif bundle — Prisma client'ın aksine runtime'da şişirmiyor
- Migration workflow sade: `generate` → `migrate`

**Ne zaman değişir:** Çok karmaşık ilişkiler / raw SQL ihtiyacı arttıkça Kysely düşünülebilir.

---

## Veritabanı — Neon Postgres (Serverless)

**Tercih edildi:** Neon (`@neondatabase/serverless`)
**Alternatifler:** Supabase, PlanetScale, Railway, Vercel Postgres

**Gerekçe:**
- Serverless-first bağlantı modeli — Vercel'de connection pool sorunu yok
- HTTP üzerinden sorgu → soğuk başlatma cezası minimumd
- `@neondatabase/serverless` paketi Vercel Edge Runtime ile uyumlu
- Ücretsiz tier geliştirme için yeterli
- Branch özelliği → staging DB'si kolayca

**Kritik not:** `pg` veya `pg-pool` KULLANMA. Serverless ortamda her request yeni connection açar, timeout'a yol açar. → `mistakes.md #5`

---

## Animasyon — Framer Motion

**Tercih edildi:** Framer Motion
**Alternatifler:** GSAP, React Spring, CSS transitions, Motion One

**Gerekçe:**
- React-native — `motion.div` ile doğrudan JSX
- Declarative variants sistemi → stagger, orchestration kolaylığı
- `AnimatePresence` → mount/unmount animasyonları
- `useSpring`, `useMotionValue` → fizik tabanlı interaktif animasyon
- Layout animation → `layoutId` ile shared element transitions
- Lisans sorunu yok (GSAP'ın aksine)

**Temel sabit:** `EASE = [0.22, 1, 0.36, 1]` — tüm projelerde bu ease eğrisi.

### Değişti (2026-10-03) — `motion` paketi, LazyMotion, basit şey CSS

**Önceki karar:** Framer Motion (`framer-motion` paketi), her bileşende `motion.div`.
**Yeni karar:** `motion` ^13 (`motion/react`), `LazyMotion features={domAnimation} strict`
+ `m.*`, `MotionConfig reducedMotion="user"`. Basit hareket (hover, giriş,
kaydırmaya bağlı belirme) **CSS ile**; kütüphane yalnızca orkestrasyon, jest,
`layoutId`, değere bağlı kaydırma için.

**Neden değişti:**
- Kütüphanenin asıl adı artık `motion`; `framer-motion` aynı ekibin eski
  paket adı. Belgeler ve yeni API'ler `motion/react` üzerinden. Açılış Zili 13'te.
- `motion.div` tüm özellikleri her bileşenle indiriyordu (`mistakes.md` #36);
  `strict` LazyMotion yanlış kullanımı çalışma anında yakalıyor.
- ahmetakyapi.com bütün reveal'lerini kütüphanesiz (`animation-timeline: view()`)
  yapıyor ve en hızlı açılan proje; ElevenForge da CSS keyframe ağırlıklı.
  Kütüphane her hareket için gerekli değil.

Sabitler `lib/motion.ts`te (`EASE`, `DUR`, `SPRING`, `STAGGER`), `"use client"`
olmadan. Ayrıntı: `guides/04-motion.md`.

---

## Auth — next-auth v5

**Tercih edildi:** next-auth v5 (Auth.js)
**Alternatifler:** Clerk, Supabase Auth, Lucia, custom JWT

**Gerekçe:**
- Ücretsiz, self-hosted → kullanıcı verisi üçüncü tarafa gitmiyor
- App Router için sıfırdan yazılmış (v5)
- Provider desteği geniş: GitHub, Google, Discord, email, credentials
- Drizzle adapter mevcut
- Middleware ile route koruma kolaylığı

**Ne zaman değişir:** Hızlı prototip / enterprise SSO → Clerk. Multi-tenant → Clerk Organizations.

---

## Stil — Tailwind CSS v3

**Tercih edildi:** Tailwind CSS 3 (`darkMode: 'class'`)
**Alternatifler:** CSS Modules, styled-components, Stitches, UnoCSS, Tailwind v4

**Gerekçe:**
- Utility-first → tasarım sistemi tokenlara doğrudan map edilir
- Purge ile minimal production bundle
- `darkMode: 'class'` → next-themes ile mükemmel uyum
- JIT → her değer dinamik olarak üretilir
- Geniş IDE desteği (IntelliSense)

**Tailwind v4 notu:** v4, `tailwind.config.ts` yerine `globals.css` içinde `@theme {}` bloğu kullanır. Mimio bu pattern'i kullanıyor. Yeni projeler için henüz v3 tercih ediliyor — ekosistem (özellikle plugin'ler) tam olgunlaşmadı.

### Değişti (2026-10-03) — Tailwind v4, iki katmanlı token

**Önceki karar:** Tailwind v3, `darkMode: 'class'`, `tailwind.config.ts` +
preset. **Yeni karar:** Tailwind ^4 + `@tailwindcss/postcss`, config dosyası
yok. Token'lar iki katman: ham rol değişkenleri `:root[data-theme]` içinde,
Tailwind köprüsü `@theme inline` içinde. `dark:` varyantı kullanılmaz.

**Neden değişti:** "Plugin'ler olgunlaşmadı" gerekçesi geçerliliğini yitirdi:
Açılış Zili, Mimio ve ElevenForge v4'te ve hiçbiri v3'e özgü bir plugine
ihtiyaç duymadı. Asıl kazanç tema: `@theme inline` `var()` referansını
koruduğu için tema yalnızca katman 1 yeniden tanımlanarak döner, her satıra
`dark:` eşi yazmak gerekmez ve üçüncü bir tema (yüksek kontrast) tek blokla
eklenir. `@ahmetakyapi/theme` 3.0.0 ile v4 için `theme.css` getiriyor
(`@import "@ahmetakyapi/theme/theme.css";`). Ayrıntı: `guides/02-design-tokens.md`.

---

## Deployment — Vercel

**Tercih edildi:** Vercel
**Alternatifler:** Netlify, Railway, Fly.io, AWS, Render

**Gerekçe:**
- Next.js'in birinci sınıf deploy platformu
- Edge Network → global CDN, düşük latency
- Preview deployments → her PR'a otomatik URL
- Analytics, Speed Insights built-in
- Serverless Functions → API routes otomatik ölçeklenir
- Domain yönetimi ve SSL otomatik

---

## Paket Yöneticisi — npm

**Tercih edildi:** npm (workspaces)
**Alternatifler:** pnpm, yarn, bun

**Gerekçe:**
- Herhangi bir ortamda ek kurulum gerektirmez
- npm workspaces → monorepo yönetimi yeterince iyi
- Bun henüz production'da tam olgun değil

---

## Tema Sistemi — next-themes

**Tercih edildi:** next-themes (`attribute: 'class'`)
**Alternatifler:** Custom ThemeProvider, CSS media query, data-theme attribute

**Gerekçe:**
- Hydration mismatch'i otomatik çözer (`suppressHydrationWarning` ile)
- SSR-safe: server'da tema bilinmeden render, client'ta sync
- System preference desteği
- `resolvedTheme` hook'u ile anlık tema değeri

**Kritik:** `mounted` guard olmadan `resolvedTheme` sunucuda `undefined` döner. → `mistakes.md #1`

### Değişti (2026-10-03) — `data-theme` + çerez + sunucuda çizim

**Önceki karar:** next-themes (`attribute: 'class'`).
**Yeni karar:** tema `theme` çerezinde; kök layout `cookies()` ile okuyup
`<html data-theme>` olarak basar, istemci DOM'u anında değiştirip çerezi bir
server action ile yazar. next-themes yalnızca onu zaten kullanan eski
projelerde (ahmetakyapi.com) kalır.

**Neden değişti:**
- İlk kare HTML'de doğru; satır içi script yok, FOUC yok, `mounted` guard yok.
- `themeColor` ve OG görseli ürünün temasını sunucuda bilir. next-themes ile
  işletim sistemi koyu, ürün açık varsayılanlıyken tarayıcı çubuğu yanlış
  renkte kalıyordu (Açılış Zili).
- Açılış Zili ve Mimio kendi sistemlerine geçmişti; ekosistem varsayılanı
  gerçek projelerin gerisinde kalmıştı.

**Bedel (bilerek kabul):** kök layout çerez okuduğu için dinamik.

**Varsayılan tema projeye göre:** gündüz kullanılan araç/veri ürünü açık
(Açılış Zili, Mimio), portfolyo/oyun koyu. Ayrıntı: `guides/03-theming.md`.

### Değişti (2026-10-20) — tema çerezi istemcide yazılır

**Önceki karar:** istemci DOM'u değiştirir, çerezi bir server action
(`app/actions/theme.ts`) "arkadan" yazar.
**Yeni karar:** çerezi ThemeToggle `document.cookie` ile yazar ve
`meta[name=theme-color]`ı kendisi günceller; tema için server action yok.
`lib/theme.ts` iki taraftan okunan sabitler + `isTheme` (next/headers YOK),
çerezi okuyan `getTheme()` `lib/theme.server.ts`te.

**Neden değişti:**
- Varsayım yanlıştı: Next 16'da action içinde `cookies().set()` isteği
  "veri değişti" sayar. Yanıt bütün sayfayı sunucuda yeniden çizer
  (`x-action-revalidated: 1`, sayfadaki sorgular dahil) ve istemci bütün ön
  yükleme önbelleğini boşaltır. Şablonda ölçüldü: her tıklama bir POST ve
  ana sayfanın tam RSC'si. Kozmetik bir tıklamanın bedeli değil.
- `lib/theme.ts` `next/headers` içe aktardığı için istemci ondan değer
  alamıyordu; buton tema ayrıştırmayı elle kopyalıyordu (üçüncü tema
  sessizce "light"a düşerdi).
- Çerez gizli değil, `httpOnly` gerekmez; sunucu onu bir sonraki istekte
  okur. FOUC'suz ilk kare kararı aynen duruyor.

**Bedel:** tarayıcı çubuğunun rengi elle güncelleniyor; tıklamadan önce
önbelleğe alınmış bir sayfa başı geri gelirse çubuk kısa süre eski renkte
kalabilir, sonraki sunucu çizimi düzeltir.

### Değişti (2026-10-20) — landing şablonu statik + çerez script'i

**Önceki karar:** iki şablon da temayı kök layout'ta `cookies()` ile okur;
`landing` dahil satır içi script yok.
**Yeni karar:** `landing` `<html data-theme={DEFAULT_THEME}>` basar;
`<head>`deki `THEME_SCRIPT` (`lib/theme.ts`) ilk boyamadan önce çerezdeki
temayı ve `theme-color`ı yazar. Viewport statik, tema için server action
yok. `nextjs-fullstack` çerezi sunucuda okumaya devam eder.

**Neden değişti:**
- Vitrinin içeriği her ziyaretçiye aynı; `cookies()` her rotayı dinamik
  (`ƒ`) yapıp CDN önbelleğini kapatıyordu. Şablonda ölçüldü: `ƒ /` → `○ /`,
  `/` yanıtı `no-store` → `s-maxage=31536000` (`guides/03-theming.md` § 2b,
  `mistakes.md` #93).
- Oturumlu üründe sayfa zaten dinamik; orada script'in kazandıracağı bir şey
  yok, ilk karenin sunucudan doğru gelmesi daha değerli.

**Bedel:** satır içi script geri geldi; tam CSP açılırsa `script-src` onun
hash'ini ister ("Güvenlik Başlıkları" kararı). JavaScript kapalıyken
çerezdeki tema uygulanmaz, varsayılan tema görünür.

---

## Palet — Varsayılan Renk Ailesi

**Önceki karar (örtük, ahmetakyapi.com'dan):** koyu zemin `#04070d`, köşelerde
indigo/emerald/cyan radial gradient üçlüsü, glass kartlar.

### Değişti (2026-10-03) — Lacivert → Mavi Tek Aile

**Yeni karar — kimlik ortak, palet projeye göre:** token mimarisi, ton
farkıyla derinlik, degrade disiplini, tipografi ve hareket kuralları her
projede aynı (kimlik); renk ailesi `data-palette` ile seçilir. Varsayılan
palet `signature`, Açılış Zili'nin mavi ailesi: açık `--primary #0d74c4`, koyu `#35b8ff`; zemin açıkta `#f7f9fb`,
koyuda `#070d16`; sıcak ikincil vurgu `--accent-warm` seyrek. Değerlerin
tamamı `guides/02-design-tokens.md` § 1.

- Degrade yalnızca üç yerde: kısa display başlık (`.display-ink`, `@supports`
  korumalı, solid fallback, descender payı), birincil eylem, marka karosu.
  Veri gösteren paneller ve gövde metni degrade taşımaz.
- Derinlik gölgeyle değil ton farkıyla; glass opt-in.
- Şablon varsayılanı açık tema (`DEFAULT_THEME = "light"`); ürün sorusuna
  göre değişir.
- `.app-bg` isteğe bağlı: köşelerde `--primary`nin çok düşük opaklıklı radial'ı.
- Alternatif paletler aynı kurallarla: `verdant` (çam yeşili; sağlık/terapi),
  `ember` (bakır; oyun/topluluk), `iris` (mor-indigo; yaratıcı/yapay zeka).
  Değerler kontrast ölçülerek üretilir, uydurulmaz.

**Neden değişti:** kullanıcı kararı. Açılış Zili'nin tek aileden kurulan
paleti ekosistemin en okunaklı ve en tutarlı sonucunu verdi: iki temada
ölçülmüş kontrast, tek vurgu, degrade disiplini. Ama her projenin aynı
renkte olması istenmedi: "uygun projeler o renkte olsun, mantık ve görsel
kimlik benzer olsun". Ayrım bu yüzden kimlik/palet olarak yapıldı.

**Kapsam:** yalnızca yeni projelerin varsayılanı. Mevcut projeler
(Mimio, Keskealsaydım, ahmetakyapi.com, Ramazan Vakitleri) kendi temalarıyla
kalır; `knowledge/themes/*.md` onların kaynağıdır.

---

## Kart Zemini — Glass Opt-In, Varsayılan Ton Farkı (2026-10-03)

**Önceki karar (örtük):** her kartta `.glass` (`backdrop-filter: blur(16px)`).
**Yeni karar:** varsayılan kart zemini `.surface` (ton farkı + hairline). `.glass`
yalnızca altından içerik geçen öğede (yapışkan başlık, aurora üstündeki
kahraman), `@supports` korumalı, `prefers-reduced-transparency` altında opak.
Blur 12–16 px.

**Neden:** düz zemin üstündeki bulanıklık görünmez, yalnızca GPU maliyeti ve
kontrast belirsizliği ekler. Açılış Zili hiç glass kullanmıyor ve ekosistemin
en okunaklı projesi.

---

## Güvenlik Başlıkları — Tam CSP Ya Hiç (2026-10-03)

**Karar:** şablonlarda nosniff, Referrer-Policy, Permissions-Policy, HSTS,
`X-Frame-Options: DENY` + `frame-ancestors 'none'`. Tam `script-src` CSP yok.

**Neden:** Next'in satır içi script'leri yüzünden sıkı CSP yalnızca istek
başına nonce ile mümkün, o da her sayfayı dinamik yapar. `'unsafe-inline'`
taşıyan yarım CSP koruma vaat eder ama sağlamaz. Nonce'un bedeli kabul
edilen projede (ahmetakyapi.com) tam CSP yazılır.

---

## Auth Kapsamı (2026-10-03)

next-auth v5 (JWT) çok kullanıcılı ve OAuth'lu projelerde. Tek yöneticili
kişisel panelde HMAC imzalı çerez oturumu yeterli (Mimio); next-auth'un
getirdiği karmaşıklık orada karşılığını vermiyor.

## Agentic UI — AÇIK KARAR (benimsenmedi)

**Tercih edildi:** Henüz yok — bu bir karar değil, karar için hazırlık
**Alternatifler:** AG-UI + CopilotKit · Vercel AI SDK (`useChat` + tool calling) · doğrudan sağlayıcı SDK'sı · hiç girmemek

**Bağlam:** Manfred Steyer'in *Agentic UI with Angular* kitabı (Ağustos 2026)
okundu ve çıkarılabilir desenler `knowledge/patterns.md → Agentic UI` ile
`rules/agentic-ui.md` altına işlendi. Kod yazılmadı.

**Kararı bekleten dört soru:**

1. **Vercel süre limiti.** Agent run'ları saniyelerden dakikalara sürebiliyor.
   Next.js Route Handler SSE stream'leyebilir ama serverless fonksiyonun bir
   maksimum süresi var. `maxDuration` ve hesap limiti **ölçülmeden** protokol
   seçimi yapılamaz — yoksa protokolün faydası değil, deploy sorunu tartışılır.
2. **AG-UI mı, AI SDK mı?** AG-UI'ın vaadi sunucu bağımsızlığı: agent
   framework'ünü değiştirdiğinde istemci değişmez. Bu vaat ancak **birden fazla
   sunucu implementasyonu ihtimali varsa** değer taşır. Tek bir Next.js
   backend'i için Vercel AI SDK daha az katman olabilir.
3. **Hangi proje?** En düşük riskli giriş noktası **belgeden veri çıkarma**:
   chat yok, agent döngüsü yok, protokol yok. Bir vision çağrısı, bir Zod
   şeması, bir form ön doldurma ve **insan onayı**. Adayları: DigyNotes'ta
   not/görsel içe aktarma, keskealsaydim'de portföy ekran görüntüsü içe aktarma.
4. **CopilotKit lisans katmanı (2026-10-20).** 1.69.2, `selfManagedAgents`
   için "Enterprise Intelligence" uyarısı basar ve üretimde
   `publicLicenseKey` ister. Paket MIT, bugün hiçbir şey kilitlenmiyor; ama
   yayından önce seçilmeli: lisans anahtarı, `runtimeUrl` + CopilotRuntime ya
   da CopilotKit'in React katmanı olmadan `@ag-ui/client`.
   → `templates/agentic-chat/README.md` → Lisans notu

**Not (2026-10-03):** `templates/agentic-chat` overlay'i ve `/agentic` komutu
POC için hazır; karar hala açık.

**Karar verilirse güncellenecek:** bu bölüm + `rules/agentic-ui.md`nin başındaki
"benimsenmedi" notu + `CLAUDE.md` tech stack.

**Ne zaman değişir:** Yukarıdaki 1. soru bir POC ile ölçüldüğünde.

---

## Orkestrasyon Modeli — Kayıtlı Subagent + Ana Oturum Orkestratörü (2026-10-14)

**Tercih edildi:** Ana oturum (BA rolü) orkestratör; uygulayıcılar
(`frontend`, `backend`, `qa`, `researcher` + mevcut 5) kayıtlı subagent.
Dağıtım **Görev Tanımı** ile, dönüş **referansla** (dosya + üç satır özet),
durum ROUTEMAP'te (dosya tabanlı paylaşılan bellek).
**Alternatifler:** her rolü subagent yapmak; hiçbirini yapmayıp tek oturum;
harici orkestrasyon çatısı (claude-flow tarzı SQLite hive-mind).

**Gerekçe:**
- Anthropic'in orchestrator-worker deseni: lider bağlamı tutar, işçiler kendi
  penceresinde çalışır, yoğunlaştırılmış sonuç döndürür
- BA/UI/AG ana oturumda kalır: karar rolleri bağlamın TAMAMINI görmeli;
  uygulayıcılar görmemeli (context curation zaten bunu istiyordu)
- Dosya tabanlı durum (ROUTEMAP + docs/gate + docs/research) session resume
  ve compaction'a dayanıklı; SQLite'lı dış çatıya gerek bırakmıyor
- Gate'in Write yetkisizliği KORUNDU ve gerekçeye bağlandı: denetleyen,
  denetlediği kaydı değiştirmez; PASSED'i ROUTEMAP'e ana oturum işler

**Ne zaman değişir:** Paralel dalgalar pratikte 3-4 subagent sınırını
zorlarsa ya da görev tanımı/teslim disiplini elle taşınamaz hale gelirse — o zaman
durum deposu yapılandırılmış dosyaya (JSON) taşınır.

> **Değişti (2026-11-08):** wrapper deseni korundu; bootstrap kullanıcı
> ayarına `Read(~/dev-starter/**)` ekliyor, wrapper'lar rol dosyasını ilk
> turda paralel okuyor, frontmatter'a `model`/`color`/`disallowedTools`
> geldi. Gerekçe: aşağıda "Bağlam Dosyaları".

**Bilinçli ertelenenler (2026-10-14):** şablonlara Playwright E2E iskeleti,
auth dikey dilimi (giriş sayfası + korunan rota), `scripts/seed.ts`, e-posta
katmanı (Resend), Upstash rate-limit adaptörü, Lighthouse CI. Hepsi şablon
KODU değiştirir ve `verify:*` zinciriyle (npm install + build + test)
doğrulanmadan girmez — "kanıtsız değişiklik yok" kuralı şablonlar için de
geçerli. Sırası gelince `/evolve` listesinden tek tek, doğrulanarak.

**Ertelenenlere ek (2026-10-15, güvenlik review'u):** şablon sertleştirme
adayları — `trustHost: true`un üretimde Host başlığına güveni,
`x-forwarded-for`dan okunan istemci IP'sinin rate-limit anahtarı olması,
şablon CI workflow'larına açık `permissions` bloğu, bootstrap'taki `npx -y
skills` tedarik zinciri pin'i. Hook'ların her Bash çağrısında fork edilmesi
(performans) da burada. Aynı kural: şablon/altyapı değişikliği doğrulanarak,
`/evolve` sırasından.

> **Girdi (2026-10-15):** bu beş madde aynı gün doğrulanarak kapandı —
> CI `permissions` + `persist-credentials` üç workflow'da, bootstrap pin'i,
> trustHost/XFF kod içi karar kaydı + `AUTH_URL`; hook fork maliyeti ölçüldü
> (~17 ms/çağrı, iş yok). Ayrıntı CHANGELOG → "ikinci geçiş". Liste tarihçe
> olarak kalıyor.

---

*Yeni bir teknoloji benimsendiğinde bu dosya güncellenir. Eski karar silinmez;
altına "Değişti (tarih)" başlığıyla yenisi ve gerekçesi yazılır.*

*Son güncelleme: 2026-11-08*

---

## AI Slop Taraması — Dış Skill'den Seçerek Uyarlama (2026-10-26)

**Kaynak:** [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills)
(`landing-page-design`, `design-to-motion`; MIT). Metin kopyalanmadı, kurallar
bizim token, punto ve hareket sistemimize çevrildi.

**Alındı:**
- **Ölçülebilir kalıplar → `scripts/slop-scan.sh`** (davranış testi
  `test-slop-scan.sh`; CI, health-check, audit-project § 11, Gate Pass 6,
  `/review-ui`): tek taraflı vurgu şeridi, ölü bağlantı, `alert()`,
  `transition-all`, `font-black`, yer tutucu metin, pazarlama dolgusu,
  gökkuşağı degrade, emoji, `scale(0)`, keyfi punto, sevimli mesaj, şüpheli
  yuvarlak sayı, Material ikonları. Kural yazılı kaldıkça uygulanmıyordu;
  hook'larda olduğu gibi (`mistakes.md` #52) davranışla doğrulanır.
- **İç içe radius formülü** (`iç = dış − boşluk`, boşluk < 32 px) →
  `guides/02` § 4; göz kararı "bir basamak küçült"ün yerine.
- **Görsel hikayesi** (bento kartının görseli işini oynar, tasarımda başlar
  ve biter, ekran dışında durur) → `guides/04` § 14.
- **Örnek içerik gerçekçiliği ve sistem mesajı** → `guides/05` § 7.

**Bilerek alınmadı (bizim kuralımız kalır):**

| Onların kuralı | Neden almadık |
|----------------|---------------|
| Sentence case başlık ve buton | Türkçe arayüzde Title Case kimlik değişmezi (00 § 1, #7) |
| Inter/Roboto yasağı, Geist/Manrope/Poppins listesi | Aile seçimi `snippets/fonts` preset'leriyle ve ürünle yapılır; tek bir yasaklı ad listesi ürün kararını ezmez |
| İtalik tamamen yasak | Editoryal preset'lerde (Instrument Serif) kasıtlı vurgu |
| Kahraman başlığında beyaz → gri degrade | Bizde display degradesi tek renk ailesinden, palet token'ı (`--display-gradient`) |
| Sabit koyu zemin listesi (#181818…) | Zemin palet ve tema token'ından; açık tema yeniden tasarlanır |
| Arka planda degrade hiç yok | `.app-bg` köşe ışıması kasıtlı ve tek; kural "üç yer + tek aile" |
| Her sayfada zorunlu "kelime kelime aydınlanan slogan" bölümü | Zorunlu bölüm, kendisi şablon izi olur; desen kataloğunda (04 § 13) seçenek olarak kalabilir |
| Metinde hiç kısa çizgi (-) yok | Türkçede "E-posta", "Wi-Fi" gibi yazımlarda zorunlu; bizde yasak yalnızca em dash |
| Sabit 4 px'lik aralık tablosu dışına çıkmama | Tailwind'in 4 px ızgarası zaten aynı işi görüyor (02 § 4) |

**Ne zaman değişir:** Tarayıcı bir projede sürekli `slop-ok` ile
susturuluyorsa kural yanlıştır: desen daraltılır ya da kaldırılır, kayıt
buraya "Değişti" alt başlığıyla düşer.

---

## Canlı Önizleme Zorunlu (2026-10-27)

**Karar:** Sitede görünen bir şeyi (metin, görsel, sıra, yazı tipi, punto,
renk) düzenleyen her yönetim paneli ekranının yanında sitenin kendisi durur:
masaüstü + telefon, açık + koyu, yazdıkça güncellenir; yazı tipi ve punto
anında. Kural `rules/live-preview.md`, kit `snippets/live-preview/`, Gate Pass 6
denetler, P4 planlar.

**Neden:** Geo Tour panelinde önizleme geldikten sonra "kaydet → siteye git →
bak → geri dön" döngüsü bitti; düzenleyen kişi telefonda satırın nasıl
kırıldığını, koyu temada görselin nasıl durduğunu yazarken görüyor. Her
projede sıfırdan yazılırsa sahte bir önizleme bileşenine kayıyor ve siteden
ayrışıyor; tek kaynak kit bunu önler.

**Alternatifler:** (1) Formun içinde siteyi taklit eden önizleme bileşeni:
siteden ayrışır, reddedildi. (2) "Önizle" butonuyla yeni sekmede taslak
sayfası: yazarken göremez, telefon ve koyu tema ayrı iş, reddedildi.
(3) Draft Mode (`draftMode()`) + iframe: çerez tüm siteyi taslağa açar ve
oturuma özel değil; kitteki `?oturum=` + ayrı tablo daha dar.

**Ne zaman değişir:** Bir projede içerik bir başlık CMS'te (Sanity, Payload)
duruyorsa onun kendi canlı önizlemesi kullanılır; değişmezler (gerçek sayfa,
iki cihaz, iki tema, anında font) aynı kalır.

## Board Görsel Dili — Nötr Sistem, Parlak Paletler, Grafik Token'ları (2026-11-01)

**Karar:** Board turunda incelenen bir bileşen ve grafik vitrininin görsel dilinden ÖĞRENİLDİ, kodu alınmadı.
Ekosistemin sistem katmanı nötr griye geçti, altı parlak palet ve altı
grafik rengi eklendi, `board` font preseti (Inter + JetBrains Mono) geldi.

**Neden:** eski sistem grileri mavi tonluydu (`#f7f9fb`, `#54677c`): her
palet mavinin içinde duruyordu ve "her şey mavi" hissi buradan geliyordu.
Nötr griyle renk yalnızca paletten ve veriden gelir; yeşim ya da pembe bir
ürün de kendi rengini temiz taşır.

**Ne alındı (dil, değer değil):** saf beyaz zemin + gri kuyu kart + beyaz
karo; kısa, katmanlı gölge; yukarıdan aşağı tek aile CTA degradesi ve üst
kenar ışığı; pastel ve eşit parlaklıkta grafik serileri; iz (track) üstünde
çubuk; fareyle seri yalıtımı.

**Lisans:** kaynağın ücretsiz katmanı MIT, grafikler ve şablonlar ücretli
lisanslı. Kendi stack'i (react-aria-components, Remix Icon) bizimkiyle
(Base UI, lucide) aynı değil; doğrudan kurmak ikinci bir bileşen sistemi
getirirdi. Ücretli grafiklerin kodu görülmedi; `chart-card`, `stage-bars`,
`track-bar-chart`, `ring-chart` sıfırdan, kendi token'larımızla yazıldı.

**Değişmeyen:** `signature` varsayılan palet ve değerleri, durum renkleri,
degrade disiplini (üç yer, tek aile), punto ölçeği, imza eğrisi.

**Etkisi:** `@ahmetakyapi/theme` kullanan proje yükseltince zemin `#f7f9fb`
→ `#ffffff` (koyu `#070d16` → `#0c0c0d`) olur. `@ahmetakyapi/ui` `Button`
`primary` artık `bg-cta` (degrade) + `shadow-cta`; yeni `soft` varyantı.

**Değişti (2026-12-23):** koyu temada `bg-cta` (koyu mavi, beyaz metin) ile
`bg-primary` (parlak mavi, koyu metin) yan yana iki ayrı buton rengi veriyordu.
Ahmet tek ton istedi: koyuda `bg-cta` artık `--primary` düz tonunu ve
`--on-primary` metnini alır (`--cta-face`, `--on-cta`). Açık tema değişmedi.
Buton olmayan geniş marka yüzeyleri (`feature-tile`, `story-card`, `book-cover`)
`bg-cta-deep` ile koyu yarıda, beyaz metinle kalır.

## İşçilik Turu — Gölge Merdiveni, Işıklı Kenar, Kuyu (2026-11-03)

**Karar:** ui.wensity.com'un derinlik dilinden ÖĞRENİLDİ, kodu alınmadı.
Sitenin hesaplanmış stilleri (tarayıcıda `getComputedStyle`) ölçüldü;
değerler kendi token'larımıza uyarlandı. Board dili (kuyu + karo, nötr
sistem, degrade disiplini) DEĞİŞMEDİ; yalnızca derinliğin işçiliği arttı.

**Ne alındı (dil, değer değil):**

- **Gölge merdiveni:** her basamak katmanlı ve negatif yayılmalı (kıl
  kenar + içeri çekilmiş yumuşak düşüş); koyuda üst kenarda ışık çizgisi
  ve %4'lük beyaz halka. `raised` açıkta da %3,5'lik halka taşır: beyaz
  karo beyaz sayfada ayrışır.
- **Basılabilir buton:** üstte ışık, altta gölge çizgisi, dış kıl halka ve
  dolgunun kendi renginde (`color-mix`, `--primary`) kısa düşüş. Gri gölge
  dolguyu kirli gösterir; renkli düşüş butonu zemine bağlar.
- **Kuyu ve odak halesi:** giriş alanları ve bölümlü denetim rayı içe
  oyulur (`shadow-well`); odakta 2 px çizginin yanına vurgunun %18'iyle
  4 px hale (`shadow-focus`). Çizgi WCAG'i tutar, hale yalnızca yumuşatır.
- **Üstten ışıklı kenar (`edge-lit`):** vitrin kartı, panel, landing
  panosu, özellik kartı, fiyat, SSS ve kapanış kuyusu. Koyuda düz çizgi
  yerine yukarıdan sönen kenar.
- **Sıkı display:** harf aralığı punto basamağıyla gelir (hero −0.035em).

**Alınmayan:** kırmızı marka, WebGL sıvı metal buton, imleci izleyen
etiket ve reklam alanları (bizim paletimiz ve "nedeni tek cümleyle
yazılamayan hareket eklenmez" kuralı). Açık temada `#fafafa` zemin:
board dilinin saf beyaz sayfa + gri kuyu ayrımını bozardı.

**Etkisi:** token adları aynı, değerler değişti; mevcut proje `globals.css`
sistem bloklarını şablondan alınca bütün bileşenler yeni derinliği alır.
Yeni sınıflar (`shadow-well`, `shadow-focus`, `edge-lit`) yükseltilmemiş
projede derlenmez; `scripts/add-ui.mjs` eksik token'ı uyarır.

## Uyarı Tonu Tek Aile, Dolgu İki Temada Aynı (2026-11-03)

**Karar:** `--warning` açıkta `#825a0a` → `#965600`, koyuda `#d3a04a` →
`#ff9f0a`; yeni `--warning-fill: #ff9f0a` + `--on-warning-fill: #1f1300`
iki temada AYNI.

**Neden:** eski çift iki ayrı renk gibi okunuyordu: açıkta 40° zeytinimsi
kahverengi, koyuda soluk altın; tam genişlikte wash zeminle birleşince
"kirli turuncu" şerit. Apple'ın sistem turuncusu gibi canlı ton DOLGU
olarak her iki temada aynı kalır; metin gerektiğinde temaya göre koyulaşır
ama aynı hue ailesinde (34-36°). AA değişmedi: açık 5,79 sayfa, 4,72 kart +
wash; dolgu üstü mürekkep 9,6:1 (`tests/palette.test.ts`, `contract.test.ts`).

**Etkisi:** Pano'nun gecikme şeridi yerine `_delay.tsx` kartı (nötr kuyu,
tek renk noktası, sipariş başına yolculuk çizgisi). `banner-alert` warning
tonu yeni renkleri kendiliğinden alır.

## Bencho Turu — Kota Kartı, Kişi Seçici, Basılı Tut Onayı (2026-11-04)

**Karar:** bencho.dev'in mikro etkileşim kataloğundan üç desen alındı (kod
değil, davranış). Görsel dili zaten board diliyle aynı (gri kuyu + beyaz
karo, hap çipler); yeni olan ETKİLEŞİM.

- **SegmentedMeter `lg`** ("Context meter"): büyük rakam, ayrık kalın
  bölümler, lejant hapına gelince bölüm öne çıkar ve rakam ona döner.
- **AssigneePicker** ("Assignees"): avatar yığını tetikleyici, Türkçe
  aramalı listbox. Pusula talep detayında Atanan ve İzleyenler.
- **HoldButton** ("Slide to confirm" yerine): kaydırma yerine basılı tutma,
  çünkü klavyede doğal karşılığı var (Boşluk basılı) ve WCAG 2.5.1 yol
  hareketi istemez. Yalnız geri alınabilir eylemde.

**Devamı (aynı gün):** `reactions` (Emoji reactions, ikonla), `time-scrubber`
(Time scrubber), `signature-pad` (Signature pad, "Yazarak" yoluyla). Label
input ve Create menu alınmadı: `input` ve `dropdown-menu` zaten karşılıyor.

**Alınmayan:** ses efektleri (Sounds), göz takibi, sapan, jöle kaydırıcı
gibi "oyuncak" etkileşimler; nedeni tek cümleyle yazılamıyor
(`guides/04-motion.md`). Tepki emojileri: arayüzde emoji yasak (slop).

**Yan bulgu:** `dialog` ve `sheet` alt çubuğundaki `sm:[&>*]:w-auto` ikon
butonun `size-11` genişliğini eziyordu; yanına `flex-1` buton gelince 20
piksele düşüyordu (Pusula talep çekmecesi, "Bana Ata"). Kural yalnız
telefonda tam genişlik (`max-sm:[&>*]:w-full`) oldu.

## Bencho Turu — Sakin Sayı, Nesne Kahraman, Küçük Kesin Etkileşim (2026-11-04)

**Karar:** bencho.dev'in mikro etkileşim dilinden ÖĞRENİLDİ; kod, metin,
renk ve görsel alınmadı (freemium, `design-references.md` → "Bilinçli
Olarak Dışarıda"). Üç bileşen kendi token'larımızla yazıldı ya da
genişletildi: `tick-ruler` ve `digit-roll`. Aynı gün açılan `SegmentedMeter
size="lg"` kota kartını karşıladığı için ikinci bir "display" boyu
eklenmedi (bir iş için iki boy kütüphaneyi bulandırır).

**Ne alındı (dil, değer değil):**

- **Sakin sayı:** büyük değer 500 ağırlık ve sıkı aralık (`text-display
  font-medium tracking-tight`), birim ya da "/ 200 B" küçük ve sönük
  (`text-muted`). Kalın sayı bağırır; ince ve büyük sayı kendinden emin
  okunur, birim sayıyla yarışmaz.
- **Nesne kahraman:** tek beyaz nesne yumuşak kuyunun ortasında
  (`bg-overlay shadow-raised` karo, `bg-surface` kuyu). Board dilimiz
  zaten buydu; bencho bunun etkileşimli tek nesneyle de çalıştığını
  gösterdi: vitrin hücresi bir "örnek" değil, kendisi denenen nesne.
- **Küçük kesin etkileşim:** basınca 0.97, bırakınca yayla oturma, değer
  değişince yalnız değişen rakamın yuvarlanması. Her biri bir şeyi söyler
  (basıldı, yerine oturdu, şu basamak değişti); süs değil geri bildirim.

**Alınmayan:** ses (isteğe bağlı bile: çoğu çalışma ortamında sessiz,
açılınca rahatsız eder), 3B nesneler ve noktalı küre (nedeni tek cümleyle
yazılamayan hareket), reklam/sponsor kartları, İngilizce "of" eki.

**Etkisi:** `rolling-number` (yüklemede) ve
`animated-number` (ara değerden sayan) yerinde; üç sayının işi
`guides/10` § "Bencho Turu"nda ayrıldı.

## EasyUI Turu — Toplu İşlem, Bölünmüş Buton, Tur, İçindekiler (2026-11-04)

**Karar:** easyui.site'nin 132 bileşenlik kataloğu kütüphanemizle tek tek
karşılaştırıldı; çoğunun karşılığı zaten var. Karşılığı OLMAYAN ve iş
ekranında değer üreten dört desen sıfırdan, kendi token'larımızla yazıldı
(kod alınmadı): `selection-bar`, `split-button`, `product-tour`, `toc-nav`.

**Yan bulgu (kabuk):** `app-shell` kökü `min-h-dvh`, içerik karosu her boyda
`overflow-y-auto` idi: karo hiç kaymıyor ama kaydırma kabı olduğu için
içerideki `sticky` öğeler yapışmıyordu ve uzun sayfada kenar çubuğu
kayboluyordu. Masaüstünde kabuk `lg:h-dvh`, karo `lg:overflow-y-auto`;
telefonda pencere kayar. Bölüm gezintisinde `scrollIntoView` ile şeridi
kaydırmak sayfanın yumuşak kaydırmasını kesiyordu; şerit yalnız yatayda
`scrollTo` ile kayar.

**Alınmayan:** gösteri efektleri (Dynamic island, Glitch, Meteors, Rocket
popper) ve taşan diyalog açılışı (Settle modal): taşma yalnız küçük tek
öğenin geri bildiriminde.

**Örnek veri:** Pusula'nın kurgusal firması "Kervan Tekstil" kaldırıldı;
çalışma alanının adı doğrudan Pusula, adresler `pusula.app` (sahibinin
isteği).

## Secki Turu — Hareket ve Doku, Yapay Zeka Bileşenleri, Paket Kiti, Storybook Kabuğu (2026-11-06)

**Karar:** secki.dev'in 332 bağlantısı tarandı; bileşen, hareket, desen ve
skill kaynaklarından kütüphanemizde karşılığı olmayan 17 desen sıfırdan,
token'larımızla yazıldı (kod alınmadı). İki yeni grup:

- **Hareket ve Doku** (13): `border-beam`, `slot-text`, `scramble-text`,
  `animated-icon`, `morph-icon`, `pixel-loader`, `terminal`, `dial`,
  `book-cover`, `pattern-bg`, `halftone-image`, `mark-annotate`,
  `expandable-card`.
- **Yapay Zeka** (4): `thinking-orb`, `tool-call`, `reasoning`,
  `stream-text`. Ajan arayüzünde "model ne yaptı"yı gösteren eksik parçalar
  (`rules/agentic-ui.md`: şeffaflık).

Her hareket bir şey söyler (çalışıyor, değişti, burası önemli), hareket
azaltmada durur ve bilgi durağan bir kanalda da kalır. Işık ve desen tek renk
ailesi; desen zemini bölüm arkasında, veri panelinde değil.

**Desen kütüphanesi (patterncraft.fun'dan):** kullanıcı arayüzünü beğendi.
Alınan deneyim (kategori, arama, Önizle ile bütün sayfaya uygula, Kopyala,
favoriler); onların 250+ sabit renkli deseni yerine 35 token'lı birleşim:
10 palet × 2 temada kendiliğinden doğru.

**Paket kiti:** `@ahmetakyapi/ui` 3.1.0 artık 86 bileşen taşır.
`scripts/build-ui-package.mjs` snippet'lerden ÜRETİR (tek kaynak
`snippets/ui`); `next/*` ya da Base UI isteyen 32 bileşen pakette yok, onlar
`add-ui` ile kopyalanır (paket Next'e ve headless kütüphaneye bağlanmaz).
`verify:kit` CI'da bayatlığı yakalar. `lucide-react` peer bağımlılık oldu.

**Storybook kabuğu:** yönetici teması `tokens.ts`ten (elle hex kopyası
bitti), araç çubuğundaki Tema ve Palet'i izler: sidebar seçimi, marka karosu,
odak halkası ve belge sayfası paletle döner (incelenen hiçbir Storybook bunu
yapmıyordu). Seçili satır dolu mavi blok değil, yıkama + mürekkep + 2 px
çizgi (ton farkı). Display rolü Schibsted Grotesk (amiral projenin ailesi);
gövde Inter, kod JetBrains Mono kalır (board kararına ekleme). Yeni "Kapak":
canlı palet karoları, gerçek bileşenlerden örnek sahne, raf ve kurulum.

**Alınmayan / karar bekleyen:** ses (`ui-sound` yazıldı, iki eski kararla
çeliştiği için çıkarıldı; kullanıcıya soruldu), WebGL süsleri, Lenis.
Dış skill'lerin bizden ayrıldığı beş nokta `guides/04` § 15 "Açık kararlar"da.

## cinecode — MP4 Filmleri Dış Kitle, Sayfa İçi Film motion-film'le (2026-11-07)

**Karar:** Teslimi bir dosya olan her film (kısa film, tanıtım ve reklam,
müzik videosu, çekim kurgusu) `sarpstar/cinecode` skill'iyle yapılır.
`motion-film` sayfanın içinde oynayan filmlerin (Açılış Zili mürekkep
sahneleri, bekleme filmleri) ve iki kitin ortak sayılarının kaynağı kalır.

**Neden:** cinecode bizim video yarımızın yapmadığını uçtan uca yürütüyor:
onaylı adımlar (senaryo, stil karesi, animatik, taslak), katmanlı ses ve
−14 LUFS master, lisans kaydı, bağlam bütçesi. Aynısını `motion-film`e
yazmak ikinci, bayatlayacak bir kaynak açardı.

**Nasıl kurulur:** vendor edilmedi (depo 30 MB, 11 MB'lık tanıtım GIF'i;
kitin kendi güncelleme yolu git). anatomy gibi SABİT commit: skill her araç
çağrısında koşan bir koruma kancası taşıyor, HEAD içeriği denetlenmeden
talimat olmaz. bootstrap'te anatomy ile ortak `pinned_skill` fonksiyonu;
health-check `CINECODE_REF`'i denetler.

**Marka filmleri:** projenin film kimliği belgesiyle başlar (Açılış Zili
`docs/film-kimligi.md`); cinecode'un "varsayılan font/palet yok, kartta
gerekçesi olsun" kuralına gerekçeyi o belge verir. Mod ve kapılar değişmez.

## Bağlam Dosyaları — Kısa CLAUDE.md, Yol Kapsamlı Kurallar, Wrapper İzni (2026-11-08)

**Karar:** Her oturumda yüklenen dosyalar (kök `CLAUDE.md`, global
`machine/CLAUDE.md` = `~/.claude/CLAUDE.md`, iki Next şablonunun
`CLAUDE.md`si) ~200 satırın altına indi. Yalnız belirli dosyalara ait
kurallar `paths:` frontmatter'lı kural dosyalarına taşındı; eşleşen dosya
okununca yüklenirler. Uzun harita ve örnekler `docs/ECOSYSTEM.md`de
(otomatik yüklenmez). Hiçbir kural silinmedi; her taşınan bölüm yeni
yerinde bir "nereden geldi" notu taşır.

**Neden:** Claude Code'un güncel resmi önerisi (code.claude.com/docs, 8
Kasım 2026'da doğrulandı): CLAUDE.md dosya başına ~200 satır; uzun dosya
bağlamı yer ve uyumu düşürür. `@path` içe aktarma bağlamı AZALTMAZ
(başlangıçta yüklenir), bu yüzden kullanılmadı. Global dosya 17 KB'tı ve
Açılış Zili'nden bir CSS düzeltmesine kadar HER projede, HER işte
yükleniyordu; React/Next, veritabanı ve görsel dil ayrıntısı backend ya da
belge işinde boşa bağlam yiyordu. Kök dosya kendi tavanını (520) da
aşmıştı (526).

**Ölçüm (satır / bayt):** kök `CLAUDE.md` 526 → 169; `machine/CLAUDE.md`
324 / 17,3 KB → 183 / 9,0 KB; `templates/landing/CLAUDE.md` 228 → 160;
`templates/nextjs-fullstack/CLAUDE.md` 213 → 135. health-check tavanı dört
dosyada 200.

**Taşınanlar (eski → yeni):**

| Eski yer | Yeni yer | Yüklenme |
|---|---|---|
| `machine/CLAUDE.md` → Kod Standartları → React / Next.js | `machine/rules/nextjs-react.md` | `*.tsx`, `app/`, `components/`, `hooks/`, `proxy.ts` |
| `machine/CLAUDE.md` → Dosya Yapısı Tercihleri | `machine/rules/nextjs-react.md` | aynı |
| `machine/CLAUDE.md` → Öğrenilen Hatalar 1, 2, 4, 6, 7, 8 | `machine/rules/nextjs-react.md` (numaralar korundu) | aynı |
| `machine/CLAUDE.md` → Veritabanı, Environment Variables, Hatalar 3, 5, 9 | `machine/rules/data-env.md` | `lib/db*`, şema, migration, `.env.example`, API, action |
| `machine/CLAUDE.md` → Görsel Dil (DNA, palet, notlar, tema tablosu), Hata 10 | `machine/rules/visual-language.md` | `*.css`, `*.tsx`, `THEME.md`, tema belgeleri |
| `machine/CLAUDE.md` → Tasarım Skill'leri (tablo, mod tespiti, öncelik, çakışmalar) | `machine/rules/design-skills.md` | `*.css`, `*.tsx`, `app/`, `components/` |
| `machine/CLAUDE.md` → Yönetim Paneli — Canlı Önizleme | `machine/rules/admin-live-preview.md` | `admin/`, `panel/`, `yonetim/` |
| kök `CLAUDE.md` → Ekosistem Yapısı (tam ağaç), Proje Yaşam Döngüsü (faz ayrıntısı), Hızlı Başlangıç | `docs/ECOSYSTEM.md` | elle okunur |
| kök `CLAUDE.md` → Enforcement Hook'ları (tablo, entegrasyon) | `.claude/rules/hooks.md` | `hooks/`, ayarlar, `test-hooks.sh` |
| kök `CLAUDE.md` → Ecosystem Health Check, verify:agentic, anatomy, cinecode, AI Slop, Canlı Proje Denetimi | `.claude/rules/verification.md` | `scripts/`, bootstrap, `package.json`, CI |
| kök `CLAUDE.md` → Açık kararlar | bu dosya → "Açık Kararlar" (aşağıda) | elle okunur |
| kök `CLAUDE.md` → Kayıtlı Subagent tablosu, Context Curation, komut tablosunun Dosya sütunu | `.claude/rules/orchestration.md` | `.claude/`, `agents/`, `machine/`, `rules/`, `phases/` |
| kök `CLAUDE.md` → Paket Kullanımı | `.claude/rules/packages.md` | `packages/`, `snippets/`, `storybook/`, `templates/` |
| şablon `CLAUDE.md` → Kimlik ortak/palet + Token kuralları (tema satırı hariç) | `templates/*/.claude/rules/tokens.md` (iki şablonda bayt bayt aynı) | `*.tsx`, `*.css` |
| şablon `CLAUDE.md` → Hareket kuralları | `templates/*/.claude/rules/motion.md` (ortak) | `*.tsx`, `lib/motion.ts`, `hooks/` |
| şablon `CLAUDE.md` → Açıklayıcı figür (ayrıntı) | `templates/*/.claude/rules/figures.md` (ortak) | `components/iso/`, `components/figures/` |
| landing `CLAUDE.md` → Parçacık sahnesi (R3F) | `templates/landing/.claude/rules/scene.md` | `components/scene/`, `components/heroes/` |
| fullstack `CLAUDE.md` → AI akışı (`/feed`) | `templates/nextjs-fullstack/.claude/rules/feed.md` | `app/feed/`, `components/feed/`, `lib/feed*.ts` |

Global dosyada KALAN her projeye ait kurallar: kimlik, tech stack,
TypeScript, üç kritik kural özeti (Server Action, migration, canlı
önizleme), Title Case ve çeviri kokan ifade (yanıtlarda da geçerli),
yasaklı yaklaşımlar, commit + push + yazar kuralı, `design-taste-frontend`
VARSAYILAN kuralı (tek paragraf), cmux önerisi, yeni proje komutları.

**`machine/rules/` nasıl yüklenir:** `bootstrap.sh` klasörü tek symlink'le
`~/.claude/rules/dev-starter/`e bağlar (Claude Code `~/.claude/rules/`
altını özyinelemeli tarar; kullanıcının kendi kural dosyaları yanında
kalır, yeni kural bootstrap'sız gelir). Bulut oturumunda bootstrap
koşmadığı için tıpkı global CLAUDE.md gibi bu kurallar da orada yoktur —
değişen bir şey yok.

**Wrapper'ın rol dosyasını okuması — seçilen: izin, seçilmeyen: derleme.**
Wrapper'lar rol tanımını `~/dev-starter/agents/...` mutlak yolundan okur;
başka projeden çağrılan subagent için bu yol çalışma dizini dışındadır ve
izin kuralı yoksa ilk `Read` izin istemine/redde düşüp bir tur yakar.
İki çözüm tartıldı:
- *Rol içeriğini wrapper'a derleyen üretim adımı* (health-check
  tutarlılığı denetler): rol okuma turunu kaldırır, ama rol dosyaları da
  `rules/`, `guides/`, `knowledge/`a okuma listesi veriyor — izin YİNE
  gerekiyor. Üstüne ikinci kaynak, üretim betiği ve `--check` bakımı.
- *Kullanıcı ayarına `Read(~/dev-starter/**)`* — SEÇİLDİ. Tek kaynak
  bozulmaz, rol dosyası ve okuma listesindeki her dosya aynı kuralla açılır.
  `bootstrap.sh` yalnız bu kuralı ekler (depo başka yerdeyse gerçek yolu da),
  dosyayı önce yedekler, geçersiz JSON'a dokunmaz. Read kuralları Grep ve
  Glob'a da uygulanır. Kalan tur maliyeti tek: wrapper gövdesi rol dosyası
  ve okuma listesini İLK turda, paralel `Read` ile açtırır.

**Wrapper frontmatter'ı:** dokuzuna `model: inherit` ve `color`; kod yazmayan
dört role (`gate`, `deploy`, `design-reviewer`, `researcher`)
`disallowedTools` ile Edit/NotebookEdit (gate ve deploy'da Write da) açıkça
kapalı; açıklamalar "ne zaman"ı söyler, otomatik devir istenenlerde
"PROAKTİF kullan" (gate, qa, design-reviewer, researcher). `isolation:
worktree` frontmatter'a konmadı: paralel dalgada orkestratör çağrı başına
seçiyor. health-check frontmatter'ı denetler (name = dosya adı, açıklama,
model).

**Hook'lar:** iki commit hook'una handler düzeyinde `"if": "Bash(git *)"`.
`Bash(git commit*)` seçilmedi (lib'in tanıdığı ve testlediği `git -C yol
commit`, `git -c k=v commit` kaçardı). Bilinen ve kabul edilen boşluk: `env
git commit`, `command git commit`, `/usr/bin/git commit` alt komut adı `git`
olmadığı için filtrede kalır (`if` "best-effort"tur; sert sınır izin
sistemi). Kancalar zaten exit 2 ile engelliyordu (exit 1 engellemez);
doğrulandı. `Edit|Write` matcher'ı tam ad listesi, NotebookEdit'i bilerek
yakalamaz. SessionStart'a `if` konmaz (araç olayı değil, hook hiç koşmaz).

**Sır dosyaları:** proje ve şablon ayarlarına `permissions.deny`:
`Read(**/.env)`, `Read(**/.env.local)`, `Read(**/.env.*.local)`,
`Read(**/.env.production)`. `Read(./.env*)` SEÇİLMEDİ: `.env.example`ı da
kapatır, şablon ve `/new-project` onu okuyup düzenliyor. Bash kuralları metin
eşler, güvenlik sınırı değildir; `cat .env.local` bununla kapanmaz — asıl
koruma `quality-scan` (commit) ve `.gitignore`. `.claudeignore` etkisiz,
kullanılmadı.

### Komut mu Skill mi — Değerlendirme (toplu taşıma YOK)

`.claude/commands/*.md` hala çalışıyor ve skill listesinde açıklamasıyla
görünüyor (model çağırabilir); yeni iş için resmi öneri skill. Toplu
taşıma yapılmadı: bootstrap komutları tek tek `~/.claude/commands/`a
bağlıyor, health-check `COMMANDS` listesi, kök CLAUDE.md tablosu ve README
sayacı (`.claude/commands` sayısı, "Komut") aynı evreni sayıyor; taşıma
dördünü birden değiştirir ve kazanç ancak skill'e özgü bir alan
(yan dosya, `context: fork`, `paths`, `allowed-tools`) gerektiğinde gerçek.

Bu turda yapılan tek komut değişikliği: geri alınması zor yan etkili
`/deploy` ve `/release`e `disable-model-invocation: true` (model kendi
kararıyla çağıramaz). `/new-project` bilerek açık: `/kickoff` onaydan sonra
akışı ona devrediyor.

**Ölçüt:** komut skill olur, eğer (1) 150 satırı aşıp yan dosyaya bölünmek
istiyorsa, (2) betik/şablon taşıyorsa, (3) açıklamasından otomatik
tetiklenmesi gerçekten isteniyorsa ya da (4) `paths`/`context: fork` gibi
skill alanına ihtiyaç duyuyorsa.

**Aday sırası:** 1) `/new-project` (184 satır, bash adımları; şablon/overlay
seçimi ve doğrulama yan dosyaya), 2) `/reference` (104 satır, galeri
kataloğu yan dosya olarak skill'in yanına), 3) `/agentic` (karar ağacı,
`paths: lib/agent/**` gibi bir kapsamla kendiliğinden yüklenebilir).
Kalanlar komut kalır: kısa, kullanıcının bilinçli tetiklediği akışlar
(`/status`, `/story`, `/gate` — rapor ve ROUTEMAP yazımı ana oturumda
olduğundan `context: fork` uygun değil — `/fix`, `/retro` …).

**Taşıma reçetesi (tek tek, doğrulanarak):** `machine/skills/<ad>/SKILL.md`
(< 500 satır; frontmatter `name`, `description` + `when_to_use`, gerekiyorsa
`disable-model-invocation`, `allowed-tools`; ayrıntı yan dosyada) — bootstrap
`machine/skills/*`i zaten bağlıyor; komut dosyası silinir; health-check'e
`SKILLS` listesi, README sayacına skill sayısı, kök CLAUDE.md tablosunda
dosya notu; `bash scripts/health-check.sh` + `npm run readme:assets`.

**Ne zaman değişir:** Claude Code komut desteğini kaldırır ya da skill'e
özgü bir alan bir komut için gerçekten gerekirse — o komut tek başına taşınır.

### Değişti (2026-11-08) — Orkestrasyon Modeli: wrapper izni

"Orkestrasyon Modeli" kararındaki ince wrapper deseni KORUNDU; eklenen tek
şey okuma izni (`Read(~/dev-starter/**)`, bootstrap) ve wrapper gövdesinin
ilk turda paralel okuma talimatı. Gerekçe yukarıda.

## Uzun Oturum Kurulumu — Ret Kuralı, Stop Hook'u, Taze İnceleme (2026-12-19)

Kaynak: Claude Code ekibinin "en iyi uygulamaları yeniden düşünmek" yazısı
(16 Aralık 2026). Model güçlendikçe insanın işi yönlendirmekten denetime
kayıyor: onay → auto mod, "hayır" → deny kuralı ve ortam, kontrol → test,
hook, CI ve taze gözden inceleme. Prosedür `machine/skills/setup-audit/`.

- **Deny**: geri alınmayan komutlar (`git reset --hard`, `git clean`,
  `git restore`, `gh pr merge`, `drizzle-kit push`) depoda ve şablonlarda deny.
  Gerekçe: auto modda onay sorusu gelmez; tek fren kuraldır.
- **Koruyucu dosyalar `ask`, deny değil**: hook'lar, ayarlar, `check.sh`,
  kabul testleri. Ahmet ajanların kendi kurulumunu iyileştirmesini istiyor;
  deny bunu kapatırdı, `ask` her değişikliği görünür kılar.
- **Stop hook'u yalnız bulutta** (`CLAUDE_CODE_REMOTE`), boş turda koşmaz,
  aynı ağaç geçtiyse tekrar koşmaz, 3 düşüşte vazgeçer. Gerekçe: soru-cevap
  turunda derleme beklemek ve sonsuz döngü.
- **Build `check.sh`te değil, CI'da**: tur sonu 10 dakikayı aşmasın.
- **Taze inceleme + `REVIEW.md`** (en çok beş ufak not): yazan ajan kendi
  işini onaylamaz.
- **Seçilmedi**: CODEOWNERS ve dal koruması (sahibin kararı, tek kişilik
  depolar); `CLAUDE.md`yi kökten silmek (her oturum haritası hâlâ işe yarıyor,
  yalnız klasör turu kısaltıldı).


### Değişti (2026-12-19): bu depoda `gh pr merge` yasağı kalktı

Ahmet açıkça istedi ("yasağı kaldır ve mergele"): bu depodaki ajan, CI yeşilken
PR'ı main'e alabilir. Şablonların `settings.json`undaki yasak ve
`setup-audit` önerisi yeni projeler için aynen duruyor.
## Yeni Model Geçişi — Eskiyen Talimat Ayıklama (2026-12-22)

Kaynak: Claude Code ekibinin yeni model rehberi (21 Aralık 2026) ve
`/doctor prompt-audit` koşusu. Rehberin özü: işi bütün olarak ver, kendini
ölçeceği bir yol ver, kontrolün miktarını söyle, eski üslup kurallarını sil.

- **Yeni bölüm "Çalışma Biçimi"** (`machine/CLAUDE.md`): bitti ölçüsü, kontrolün
  sınırı, isteneni yapma, başka ajanın sözünü doğrulama. Bulutta global dosya
  yüklenmediği için özü kök ve şablon `CLAUDE.md`lerinde de var.
- **`ci:local` kuralı değişmedi.** Rehber testi azaltmayı öneriyor; azaltılan ara
  adımlardaki tekrar, main öncesi tam kontrol değil (mistakes #123, #135).
- **Sohbet kısalığı** `voice.md`de yeniden tarif edildi: madde azalır, cümle
  budanmaz. Depoda "dilbilgisinden kıs" türü kural yoktu.
- **Çelişkiler giderildi**: `drizzle-kit push` ayarda yasakken dört belgede
  öneriliyordu; şablon `AGENTS.md`si typecheck'i build'den önce koşturuyordu;
  `/eval iyilestir` yasak bir komutla geri alıyordu.
- **Büyük harfli YASAK/ASLA** `immutable-architecture.md`de düz cümle ve neden oldu;
  kurallar aynı.

**Uygulanmayan:** `/clone-website`te parça başına ajan kuralını gevşetmek. Çalışan
akış; değişiklik aynı siteyi önce ve sonra klonlayıp ölçmeyi ister.

## Açık Kararlar

> 8 Kasım 2026'ya dek kök `CLAUDE.md`nin "Ecosystem Health Check" bölümünün
> sonundaydı; karar listesi olduğu için buraya taşındı.

1. ~~**Referans çelişkisi**~~ → ✅ 2026-10-03: ekosistemin görsel referansı
   artık Açılış Zili (`signature` paleti, token mimarisi). ahmetakyapi.com
   kendi eski paletinde kalır, dokunuldukça `signature`a yaklaşır.
2. ~~**`gradient-text` yasağı fazla katı**~~ → ✅ 2026-08-16, yasak kaldırıldı;
   2026-10-03'te yeni projeler için "üç yer + tek aile" kimlik kuralı geldi.
3. **Palet istisnaları**: `onepiece-hub` ✅ çözüldü. `ramazan-vakitleri`
   (mor+pembe+mavi) `iris`e yakın; hala açık.
4. ~~**`eslint-disable` ve `@ts-ignore`**~~ → ✅ 2026-12-22: Ahmet tam yasağı
   seçti; tek satırlık ve geçici kullanım da yok, `@ts-expect-error` dahil.
   `rules/immutable-architecture.md` § 10 global kuralla hizalandı. Aynı gün
   14 eski yorum kökten düzeltildi; yasağı üç yer tutar: `quality-scan` (yalnız yeni
   satır, eski dosyaya dokunmak durdurmaz), lint (`noInlineConfig` + `ban-ts-comment`),
   health-check (bütün depo, Storybook dahil: orası lint'lenmiyor).

## Zanaat Turu — Davranış Skill'i ve Taraması (2026-12-19)

Ahmet'in tasarım görüşlerini beğendiği bir tasarım mühendisinin açık skill
deposu dört paralel incelemeyle okundu (ad ve adres depoya yazılmaz; kayıt
`references.md` § 4). On üç skill'in on biri davranış: yüzey, durum, niyet,
sürükleme, liste, metin, bekleme, bildirim, tablo, yazım büyüklüğü, ikisi
görsel üretim (çizgi illüstrasyon, boyutlu ikon).

**Seçilen:**

- On bir ayrı skill yerine **tek skill + dokuz referans dosyası**
  (`machine/skills/interaction-craft/`). Neden: bizde skill listesi her oturumda
  yükleniyor; dokuz açıklama yerine tek açıklama, yönlendirme tablosuyla yalnız
  ilgili dosya açılır. İş yine tek: "arayüz kullanımda doğru davransın".
- **Kod ve metin alınmadı,** yalnız karar ve sayı; her şey kendi cümlemizle ve
  kendi stack'imizle (Base UI, `motion/react`). Neden: kaynağın adı depoya
  yazılmıyor, MIT atfı bununla çelişirdi; kaynak kendisi de aynı ilkeyle yazılmış.
- **Kendi taramamız** `scripts/behavior-scan.mjs`: 26 kural, `✗` (kesin) /
  `?` (bak), `--check`, `--json`, `--only`, `--self-test` (her kuralın kötü ve
  iyi örneği betikte). `snippets` + `templates` koşusunda
  düzeltilen: `data-table` çökmüş kenarlık + yapışkan kolon, `pagination`
  çift tooltip; bilinçli bırakılan: `wheel-picker` (`davranis-ok`). Açık kalan
  7 kesin bulgu: `site-preview` araç çubuğunda 6 `title` + `aria-label`
  (karar 7), `channel-matrix` çökmüş kenarlık + yapışkan kolon (kenarlık
  hücreye taşınmalı). Şablon `Button.tsx`teki `pointer-events-none` `?`.
- **Ajanlar ve komutlar:** `frontend` teslimden önce taramayı koşar ve
  "Doğrulayamadıklarım" yazar; `design-reviewer`a Davranış ekseni ve raporuna
  aynı bölüm; `/review-ui` § 7b. Skill yazım kuralına biçim dersi
  (`orchestration.md` → Davranış skill'i biçimi).
- **Snippet düzeltmeleri** (yalnız kuralı kendi kuralımızla çakışmayanlar):
  `data-table` (sayısal sıralama `Intl.Collator numeric`, boş hücre "—" +
  "Değer Yok", `border-separate`), `stream-text` (yarım sözcük bekletilir,
  imleç gelirken sabit), `selection-bar` (sayı 400 ms durulunca bir kez
  okunur), `toast` (`readTime`: 4-10 sn, uyarı ×1,5, eylemli ≥ 6 sn; promise
  yükleniyor en az 600 ms), `notice-deck` (gizli sekmede dönmez).

**Seçilmeyen:**

- **Cümle düzeni varsayılanı** (kaynak "Türkçede Title Case alışılmadık"
  diyor): bizim kimlik kuralımız Title Case (`machine/CLAUDE.md` → Metin
  Yazımı). Kaynağın yazım taraması alınmadı; mekanizması (rol başına kural,
  %75'in altında "karar yok, sor") Title Case taraması için aday.
  Değişti (2026-12-19): tarayıcı Title Case için kendi yazımımızla kuruldu,
  `scripts/scan-casing.mjs` (`npm run scan:casing`); küçük sözcükler
  `snippets/tr-text.ts`ten okunur, son sözcük büyütülmez, `aria-label`
  (karar 8) ve `placeholder` taranmaz, kararsız ilgeçler (`kadar`, `göre`,
  `sonra`…) iki yazımda da geçer. Yazılı kural kodu yendiği için "karar yok"
  satırı tek tek `✗`'leri düşürmez.
- **Son kelimeyi büyütme kuralı:** Türkçede "Hazır mı", "Sen de" bozulur.
- **Hata bildiriminin ×1,5 süreyle kapanması:** bizde hata kapanmaz (WCAG 2.2.1).
- **Dokunmada tooltip/hover kart hiç açılmasın:** bizim `InfoTip` dokun-aç
  yedeği ve hover kartın ilk dokunuşta açılması bilinçli, korunur.
- **Fotoğrafta 700 ms bulanıktan netleşme:** `guides/04` kontrol listesi büyük
  fotoğrafta `filter` animasyonunu yasaklıyor; kural kalır.

**Ahmet'in kararını bekleyen** (kapandı: aşağıda "açık kararlar kapandı"):

1. Butonun açtığı diyalog butondan mı büyüsün (bizde merkezde doğar)?
2. Devre dışı imleç `not-allowed` mı `default` mı (17 dosyada `not-allowed`)?
   Devre dışı butonda `pointer-events-none` kalsın mı (nedeni anlatan tooltip
   açılamıyor)?
3. `stateful-button` "Kaydediliyor" diye etiket değiştirsin mi, yoksa sabit
   etiket + üstte spinner mı (genişlik zıplıyor, `width` anime ediliyor)?
4. Beğeni pop'u .82 → 1.18 → 1.04 mü, 1 → 1.12 → 1 mi (yalnız açarken)?
5. Basış ölçeği boyla bağlansın mı (.92 / .97 / .98); `guides/04` § 15'teki
   açık kararı kapatır.
6. `guides/04` § 2'nin andığı `--ease-brand-in`, `--ease-loop`, `--ease-move`
   ve `exitOf` kodda yok: pakete ve şablonlara mı girsin, rehber mi düzelsin?
7. `site-preview` araç çubuğundaki `title` + `aria-label` çifti (kısayol ipucu) kalksın mı?
8. `aria-label` Title Case mi cümle mi: rehber cümle diyor, `snippets/ui`deki
   çok kelimeli 45 etiketin ~36'sı Title Case.

### Değişti (2026-12-19): açık kararlar kapandı

Ahmet kararları "doğru ve gerçekten iyi olacak olanı düşünerek" bana bıraktı.
Her biri gerekçesiyle:

1. **Modal diyalog merkezde doğar** (ölçek .96 → 1 + saydamlık, merkezden).
   Modal yeni bir bağlamdır, butonun parçası değil; butondan büyüme ekranı
   boydan boya geçen uzun bir uçuş olur, buton kaydırılıp görünmez olunca da
   kırılır. **Bağlı yüzeyler** (popover, menü, select, tooltip, hover kart)
   tetikleyiciden açılır: `transform-origin: var(--transform-origin)`.
2. **Devre dışı imleç `default`, `pointer-events-none` yok.** Yasak işaretli
   imleç hata gibi okunur, düşük saydamlık zaten "kapalı" der. Yerli
   `disabled` tıklamayı kendisi keser; `aria-disabled` öğe odaklanabilir kalır,
   işleyici kendini korur ve nedenini anlatan tooltip açılabilir.
3. **`stateful-button` etiketi değişir, genişliği değişmez.** "Kaydediliyor",
   "Kaydedildi" ne olduğunu spinner'dan iyi anlatır; zıplayan genişlik
   komşuları ve tıklama hedefini kaydırır. Bütün etiketler aynı ızgara
   hücresinde üst üste durur (etkin olmayanlar `invisible`), en genişi boyu
   belirler; genişlik anime edilmez, durum `sr-only` `role="status"`ta okunur.
4. **Beğeni pop'u yalnız açarken 1 → 1.15 → 1** (~300 ms, yaysız). Önceden
   küçülme basış ölçeğini (.92) tekrarlar; 1.18 Sakin Akış için fazla çizgi
   film; 1.04'te bitmek ikonu kalıcı büyük bırakır. Kapatırken yalnız renk;
   hareket azaltmada yalnız renk.
5. **Basış ölçeği boya bağlı:** ikon ve küçük kontrol (≤ 40 px) .92, normal
   buton .97, büyük kart/yüzey .98. Aynı ölçek kartta büyük bir sıçrama,
   ikonda görünmez; algılanan yer değiştirmeyi eşitler. `guides/04` § 15'teki
   açık karar bununla kapandı.
6. **`--ease-brand-in`, `--ease-loop`, `--ease-move` ve `exitOf` koda girdi**
   (tema, paket, iki şablon). Rehber niyeti anlatıyordu ve skill'ler onlara
   dayanıyor (`spot-art` `--ease-move`); rehberden silmek yer değiştirme
   eğrisini kaybettirirdi.
7. **`site-preview` araç çubuğunda `title` kalktı**, `aria-label` kaldı;
   Küçült `aria-keyshortcuts="Escape"` taşır. Yerli `title` geç açılır,
   dokunmada ve klavye odağında hiç açılmaz, bazı ekran okuyucularda adı iki
   kez okutur.
8. **`aria-label` bir buton ya da kontrolü adlandırıyorsa Title Case**
   (görünen etiketle aynı ad; uygulamanın ~%80'i zaten böyle). `placeholder`
   ve açıklama metni cümle düzeni.
9. **`kadar`, `göre`, `sonra`, `önce`, `gibi` başlıkta büyük yazılır**: anlamlı
   sözcüklerdir (TDK başlık kuralında küçük kalanlar yalnız bağlaç ve
   ekler). `için` Ahmet'in yazılı kuralı gereği küçük kalır.
10. Buton içindeki sahte arama alanının metni ("Komut ya da sayfa ara") yer
    tutucudur, cümle düzeni; tarayıcıda `yazim-ok`.

**Sonraki tur adayları:** çizgi illüstrasyon, boyutlu ikon seti, Title Case
taraması ve bileşen davranışları aynı gün ikinci turda yapıldı (aşağıda).

### Değişti (2026-12-19, ikinci tur): kalan skill'ler de uyarlandı

- **`pen-illustration`** (çizgi illüstrasyon): plan JSON'undan 2:1 izometrik,
  `currentColor` + üç tonlu SVG üreten bağımlılıksız `draw.mjs`; bileşen
  `snippets/ui/spot-art.tsx` (7 hazır çizim, `draw` ile kendini çizer, hareket
  azaltmada durağan). health-check bileşen verisinin örnek planlarla güncel
  olduğunu denetler. Nokta matrisi animasyonları alınmadı.
- **`miniature-icons`** (boyutlu ikon): Ahmet'in onayladığı ilk ikon çapa olur,
  ötekiler ona göre üretilir; `cut-icons.mjs` (köşeden zemin, haleyi
  izdüşümle çözer, görsel ağırlığı eşitler) ve `check-icons.mjs`. Yalnız node
  yerleşikleri; WebP için ffmpeg/ImageMagick yolu, `sharp` eklenmedi.
- **Title Case taraması** `scripts/scan-casing.mjs` (yukarıdaki not).
  Ahmet'e: `kadar`, `göre`, `sonra` gibi ilgeçler küçük sözcük listesine girsin
  mi? Şimdilik iki yazım da geçer.
- **Bileşen davranışları:** ayrıntı CHANGELOG ve skill'in "Bizde" bölümleri.
## Ribbon Turu — Tanıtım Bileşenleri (2026-11-07)

**Karar:** meetribbon.app (Mac pencere yöneticisi) bölüm bölüm tarandı
(Playwright: 1440 ve 390 piksel ekran görüntüleri, hesaplanmış stiller, DOM,
etkileşimler). Kütüphanede karşılığı olmayan sekiz desen sıfırdan, token'la
yazıldı ve yeni **Tanıtım** grubunu kurdu: `liquid-glass`, `blur-in`,
`hand-callout`, `app-window` (+ `WindowStrip`), `dock`, `docking-nav`,
`corner-mascot`, `trust-line`. Hepsi pakete girdi (kit 86 → 94).

**Zaten vardı, alınmadı:** cam hapa toplanan başlık (`SiteHeader`), iki
sütunlu SSS (`Faq`), tuş kapağı (`kbd`), kalem vurgusu (`mark-annotate`),
Instrument Sans + Instrument Serif eşi (`editorial` preset: Ribbon'ın gövdesi
de Instrument Sans).

**Sitenin asıl dersi (desen değil, strateji):**

- **Deneme yerine canlı demo.** Ücretsiz deneme yok; bütün kısayollar
  sayfadaki sahte masaüstünde denenir ("satın almadan önce burada dene").
  Ürün maketi ekran görüntüsü değil, token'la çizilmiş, temayla dönen
  parçalar (`app-window`, `dock`). Pusula Tanıtım Sayfası bunu gösterir:
  dock'tan seçilen pencere şeritte odağa gelir.
- **Güvenceyi tıklamanın dibine koy.** Her indirme butonunun altında aynı
  güven satırı. "Güvenli mi?" sorusu SSS'ye kadar beklemez (`trust-line`).
- **Tek oyunbaz öğe.** Ciddi bir araç sitesinde sıcaklık tek yerden gelir:
  maskot ve el yazısı not. Sayfada bir maskot, bir-iki not; fazlası oyuncak.
- **Karşılaştırma SEO'su.** Alt bilgide "Ribbon vs yabai/AeroSpace…" ve
  rehber sütunları: arama trafiği rakip adıyla gelir. Kendi ürünlerimizde
  sitemap'e karşılaştırma ve rehber sayfaları planlanabilir (`guides/11`
  SEO açılışı).

**Teknik kararlar:**

- `blur-in` CSS animasyonu: kahraman başlığı çoğu zaman LCP; hidrasyonu
  bekleyen Motion girişi başlığı JS inene kadar gizlerdi. Reveal'in "LCP
  öğesi sarılmaz" kuralı korunur, bu tek istisna JS'siz.
- `liquid-glass` üç katman: kenar (iç gölgeler, token'dan), buğu (her
  tarayıcı), bükülme (`backdrop-filter: url(#svg)`, yalnız Chromium).
  Desteklemeyen tarayıcı bildirimi atlar, buton sadeleşir ama kırılmaz.
  `prefers-reduced-transparency`de opak.
- `docking-nav` kaydırmayı `useSyncExternalStore` ile boole okur: yalnız
  eşikte çizim, sayfa ortasında yenilenince ilk karede doğru, efektte
  setState yok (React Compiler lint kuralı).
- `dock` büyümesi yalnız CSS (`:has()` ile komşular); ölçüm yok.
- `handFont` (Caveat) preset'lerin parçası değil, isteğe bağlı yükleyici:
  tanımlı her next/font yükleyicisi sayfaya bağlanır (fonts.ts ölçümü).
- `app-window` ve maskotta pencere butonları durum token'larından (danger,
  warning, success); sabit kırmızı-sarı-yeşil yok, paletle döner.

**Alınmayan:** varlıklar ve marka (piksel sanatı kahraman, suluboya kapanış,
Apple logosu, maskot çizimi, rozetler), sistem serif'i, ham sky/zinc paleti,
kıtlık sayacı ("10 kişiden 10'u kaldı": doğrulanamayan aciliyet, veri
dürüstlüğü). Ayrıntı `references.md` → Değerlendirilip Alınmayanlar.

## Offscreen Turu — Duvar Kağıtları, Süzülen Sütunlar, Duyuru Destesi (2026-11-07)

**Karar:** offscreen.wtf (duvar kağıdı galerisi) ilk `/harvest` turuyla
tarandı. Tıklanan noktadan daire açılan tema geçişi (`theme-toggle`) ve kumlu
doku (`pattern-bg` → noise) bizde vardı. Üç yeni bileşen: `drift-columns`
(zıt yönde süzülen sütunlar, yalnız CSS), `notice-deck` (köşede dönen duyuru
destesi; sitedeki sponsor kartının duyuru karşılığı), `wallpaper`.

**Duvar kağıtları:** sitedeki görseller sanatçıların eseri, alınmadı. İlk
sürüm altı sahneyi paletin tonunu beyaz/siyahla karıştırarak çiziyordu;
kullanıcı "güzel durmuyor" dedi (haklıydı: oklab karışımı bulanık ve
kahverengiye çalan sahneler veriyordu). **Değişti (2026-11-07):** sekiz
illüstrasyon sahnesi, elle seçilmiş renk setleriyle (`token-ok-file`
gerekçeli istisna: arayüz rengi değil resim rengi) ve gerçek işçilikle:
katman başına ışık degradesi, katmanlar arası sis, güneşte geniş hale, kumda
aydınlık/gölge yüzü ve sırt çizgisi, düzensiz kayalık zirveler, kutup
ışığında yüzlerce dikey huzme, ipek çizgileri, kağıt kesiminde gölge.
`downloadWallpaper()` Retina masaüstü (2880×1800) ve telefon (1290×2796)
PNG'si üretir. Ders: illüstrasyonda token disiplini güzelliği öldürür;
sınır arayüz ile resim arasında çizilir.

**Erişilebilirlik kararı:** iki bileşen de kendiliğinden hareket eder; WCAG
2.2.2 gereği üzerine gelme ve odak durdurur, hareketi azaltan kullanıcıda
hiç oynamaz, kendiliğinden değişen içerik ekran okuyucuya duyurulmaz.

**Alınmayan:** açılış yükleyicisi (içeriği geciktirir), reklam/sponsor
yerleri, Cormorant Garamond + Anton eşi (serif vurgu `editorial` presetiyle).

## Scrolltide Turu — Renk Zemini, Biçim Değiştiren Menü, Kavisli Galeri, Kurallı Şifre (2026-11-11)

**Karar:** scrolltide.co (kaydırma odaklı site promptları ve bileşen
kütüphanesi; 2026-10-16'da ücretli olduğu için bölüm galerisine
ALINMAMIŞTI) `/harvest` ile tarandı. Galeri kararı değişmedi: sitenin
prompt'u, kodu, videosu kopyalanmaz. Alınan yalnız dört davranış; hepsi
token'la sıfırdan yazıldı:

- `mesh-gradient`: "Motion behind everything" rafının (24 gradyan, 5
  yarım ton, 4 sarmal, alev) CSS karşılığı. Onlar shader + MP4; biz dört
  bulanık leke + `transform`. Kimlik kuralı 5 gereği renk TEK aile
  (`primary` ya da `neutral`), raflarındaki çok renkli "Neon/Candy"
  karışımları alınmadı. Görünümden çıkınca durur (guides/04 → Ortam).
  İlk sürüm tam doygun lekelerle "kötü duruyor" dendi (haklıydı: koyu
  temada birincil renk açık, açık temada koyu; başlık ve gri güven satırı
  zeminle çatışıyordu). **Değişti (2026-11-11):** varsayılan `soft` (lekeler
  zeminle karışık) + daha geniş örtü; başlık ≥ 7,8:1, küçük metin `text-body`
  ile ≥ 4,7:1 (piksel piksel ölçüldü). Tam doygun `intensity="vivid"`.
- `morph-nav`: tek kabuğun paneller arasında esnemesi. Kabuğun eni/boyu
  canlanan TEK öğe; içerik mutlak konumlu olduğu için akış yeniden
  dizilmez (Base UI NavigationMenu aynı yolu kullanır). "Yalnız bileşimci"
  kuralına bilinçli, dosyada yazılı istisna.
- `arc-carousel`: Arc Wave/Flow Tunnel'ın WebGL'siz hali. Ders: aynı öğede
  `rotate` + `scale` uzak `transform-origin`den ölçekler, kart yaydan
  düşer; dönüş dış, küçülme iç katmanda (ölçümle bulundu: kart altı 615 px
  → 475 px, sahne 491 px).
- `password-field`: Turtle Password'ün özü (her kural görünür ilerleme),
  kaplumbağasız. Varsayılan kurallar uzunluğu öne alır (NIST 800-63B).

**Strateji dersleri:** (1) Kütüphane sayfası türlere göre raflanmış
(bileşen, bölüm, ekran, zemin), her rafın kendi filtre çipi ve "Hepsini
Gör (95)" bağlantısı var; Storybook kapağımızın kapı kartlarıyla aynı
fikir. (2) Katalog kartında hareketli önizleme yalnız üzerine gelince
oynar, durağan kapak her zaman var (LCP). (3) "No AI tells" konumlanması:
ürün doğrudan AI kokusunu reddederek satıyor; bizim `slop-scan`imizin
pazardaki karşılığı. (4) Açılışta abonelik penceresi ve kıtlık sayacı
içeriği örtüyor: yapma (references → Değerlendirilip Alınmayanlar).

**Zaten vardı:** tema anahtarı (`theme-toggle`), basılı tut (`hold-button`),
sıvı cam (`liquid-glass`), cetvel seçici (Tuner ↔ `tick-ruler`), sekme
(Glass Tabs ↔ `tabs` well), sohbet kutusu (`chat-composer`), adım listesi
(`HowItWorks`), dosya ağacı (`tree-view`), yarım ton (`halftone-image`).

## Ajan Katmanı — Onay Sınırı, Depoya Özgü Komutlar, Terminal Commit'leri (2026-11-10)

**Karar 1 — "Commitle = push" ile "onaysız deploy yok" çatışmaz.** Onay
kuralı AÇIKÇA çalıştırılan geri alınması zor komutlar içindir: `vercel --prod`,
`npm publish`, üretim veritabanında migration, `git push --force`. Bunlar proje
ve şablon ayarlarında `permissions.ask` ile her modda sorulur. Kullanıcının
"commitle" dediği düz push o onayın kendisidir (`main` push'u deploy tetiklese
bile) ve listede yoktur.
*Alternatif:* düz push'u da sormak — reddedildi (sahibin açık tercihi: "SORMA").
*Ne zaman değişir:* depoya ikinci bir kişi girerse ya da üretim verisi olan bir
projede push'tan kaynaklı bir kaza yaşanırsa `main`e push da `ask`e alınır.

**Karar 2 — Yalnız dev-starter'da anlamlı komutlar global bağlanmaz.**
`/harvest` ve `/evolve` `REPO_ONLY_COMMANDS`ta; proje kapsamında yüklü kalır.
*Alternatif:* ikisini `.claude/skills/`e taşımak — "toplu taşıma yok" kararı ve
dört sayacın (COMMANDS, CLAUDE.md tablosu, README, bootstrap) birlikte değişmesi
yüzünden seçilmedi; liste tek satır.

**Karar 3 — `~/dev-starter` yoksa şablon hook'ları commit'i BLOKLAMAZ, SÖYLER.**
SessionStart yolu sınar ve "KAPALI" uyarısını bağlama basar.
*Alternatif:* `onFailure: "block"` ya da exit 2 — `if: Bash(git *)` filtresiyle
her git komutunu durdurur, bulut oturumu hiç commit atamazdı.
*Ne zaman değişir:* bulut ortamının kurulum betiği depoyu `~/dev-starter`a
klonlamaya başlarsa engelleme yeniden değerlendirilir.

**Karar 4 — Terminal commit'leri için kopya değil köprü.**
`hooks/git-pre-commit.sh --install` `.git/hooks/pre-commit`e ince bir köprü
yazar; aynı iki script koşar. husky/`core.hooksPath` seçilmedi: şablona
bağımlılık ve versiyonlanan ikinci bir kanca dizini getirirdi.
*Sınır:* `--no-verify` atlar; mesaj biçimi o aşamada bilinmez.

**Karar 5 — Subagent slash komutu çağırmaz; rol dosyası komutu doğrudan yazar.**
Açık `tools` listesi `Skill`i ve MCP araçlarını dışarıda bırakır (resmi belge).
Wrapper'lara `Skill` eklemek yerine rol dosyalarındaki "Kullandığı Skills"
tabloları kaldırıldı: komutlar orkestrasyon adımıdır, subagent'a verilirse iç
içe dağıtım başlar. MCP gereken tek rol (`design-reviewer`) sunucuyu adıyla sayar.

**Karar 6 — `hotfix` commit tipi değildir.** Tip listesi üç yerde aynıdır
(kural tablosu, global CLAUDE.md, `quality-scan` → `CC_TYPES`) ve health-check
eşitliği denetler.

## Kapak ve README Yüzü (2026-11-10)

- Kapağın konusu kimliktir, pano değil: Her Şey Bir Arada zaten ürün panosunu
  gösteriyor; kapak token sistemini çalışırken gösterir (rol renkleri, ölçülen
  kontrast, tema anahtarı).
- Kapakta sayı ve oran elle yazılmaz: kontrast render anında `tokens.ts`ten
  ölçülür, desen sayısı `PATTERN_PRESETS`ten gelir.
- Marka işareti (degrade karo + kısalan üç çubuk) sidebar, kapak künyesi ve
  README'de aynıdır.
- Sayfa niteliğindeki hikayede eklenti paneli kapanır; yalnız biz kapattıysak
  geri açılır.
- Play fonksiyonu sayfayı kaydırmaz ve ziyaretçinin globalini değiştirip
  bırakmaz.
- README görselleri palet sayısından bağımsız çizilir (beşli sıralar, numune
  yelpazesi).
- Kapakta yeni Tanıtım bileşenleri bilerek yok (yığılma olurdu); Pusula
  Tanıtım Sayfası'nda sergileniyorlar.

### Değişti (26 Aralık 2026): README'nin Yüzü Gerçek Ekranlar

Sahibi README kapağını "tek düze" buldu: palet kartları ve maketler ürünü anlatmıyordu.

- Kapak, katalogdaki gerçek örneklerden eğik bir duvar; her karo ayrı palet ve temada.
  Bir görsel tek başına "ne kadar çeşitli" sorusunu cevaplar.
- Hareketli tur kısa ve iki kez oynar, sonra durur (WCAG 2.2.2); hareketi azaltana durağan kare.
- Sıra: ne olduğu, 60 saniyede kullanmak, örnekler, bileşenler, kimlik, şablon, agent.
  Komut ve rehber tabloları açılır bölümde; ilk okuyan onlarla karşılaşmaz.
- Görsel elle hazırlanmaz: `npm run og` ve `npm run tour`. Katalog belirgin değişince ikisi koşulur;
  CI görselin tazeliğini denetlemez, çünkü tarayıcı çizimi makineden makineye değişir.

## Sorgu Komutu — `/grill` (2026-11-15)

**Karar:** Kodlamadan önce planı sorguya çeken görüşme döngüsü ayrı bir komut
(`/grill`) olarak eklendi. Matt Pocock'un `grilling` skill'inin yöntemi
alındı (MIT): karar ağacı, her turda yalnız sınırdaki kararlar, her soruda
önerilen cevap, bilgiyi ajan arar, kararı kullanıcı verir. Eksik olan buydu:
`dev-cycle` VALIDATE bir kontrol listesiydi, BA rolü kapsamı sorguluyordu
ama gizli bağımlılığı (çağrı sırası, yan etki) koddan bulup soran bir döngü
yoktu.
*Alternatifler:* (1) skill'i olduğu gibi kurmak — İngilizce, akışımıza
(story, ROUTEMAP, Teknik Notlar) bağlı değil, reddedildi; (2) skill olarak
`machine/skills/`e yazmak — yan dosya/betik gerektirmiyor, "Komut mu Skill
mi" ölçütüne göre komut; (3) her işte otomatik koşturmak — küçük işleri
uzatır, yalnız ORTA/BÜYÜK'te önerilir.
*Ne zaman değişir:* `/story` akışında kullanıcı onu çoğunlukla geçiyorsa
öneri kaldırılır; hep kullanılıyorsa VALIDATE'in zorunlu adımı olur.

## Ingot Turu — Pusula'nın Kendi Ürün Kimliği (2026-11-16)

**Karar:** Pusula (Storybook'taki örnek uygulama) board dilinin "beyaz karo
içinde gri kuyu" katmanını bırakıp kendi ürün kimliğine geçti; ölçü ve
yöntem ingotui.com önizlemelerinden (dil, kod değil). Kataloğun genel
token'ları ve `snippets/ui` bileşenleri DEĞİŞMEDİ; kimlik ürün kökünde
(`[data-product="pusula"]`, `storybook/stories/showcase/pusula.css`) ve
Pusula'nın ortak parçalarında (`_ui.tsx`) yaşıyor:

- **Grafik paleti paletten türer:** seri 1 vurgu, 2 vurgunun yıkanmışı
  (önceki dönem), 3 mürekkep (nötr), 4-6 yardımcı. Genel dizi (limon, mavi,
  mor, pembe) on iki grafik yan yana gelince renk kataloğu gibi okunuyordu.
  Palet değişince grafikler de döner.
- **Mürekkep buton (`INK`):** sayfa başlığındaki birincil eylem (Takvim →
  Randevu Oluştur) koyu degrade hap; logo karosu da aynı mürekkep.
  Panodaki gecikme kartının "Talepleri Gör" butonu sahibinin isteğiyle
  paletin mavi birincil butonu kaldı (2026-11-16): uyarı kartındaki tek
  eylem renkli olunca daha çok çağırıyor.
- **İki katlı sayfa başlığı:** ekmek kırıntısı (Pusula › Genel/Yönetim ›
  sayfa) + verinin güncellendiği an + zil; altında büyük başlık, tek satır bağlam,
  sağda eylemler. Kenar çubuğu grupları "Genel" ve "Yönetim".
- **Kart:** beyaz zemin + kıl halkası + en hafif gölge (`CARD`, `Well`);
  kartın içindeki panel gri ve gölgesiz (gömük), kart içinde kart yok.
- **Ölçü şeridi:** dört ölçü tek kartın kıl çizgiyle bölünmüş hücreleri,
  altta kesik çizgiyle ayrılmış eğilim ve bir satır anlam ("Hedefin %91'i").
- **Gelen Kutusu:** filtre çubuğu, tablo (gri başlık satırı) ve sayfalama tek
  kartta; talep numaraları eşaralıklı.
- **Raporlar:** özet kartlarındaki süs ızgara yerine payı gösteren nokta-çubuk
  ölçek ve ne ölçtüğünü yazan çip.

*Alternatifler:* (1) `--chart-*` ve kart dilini genel token'larda değiştirmek —
bütün kataloğu ve şablonları etkiler, board dili ekosistemin varsayılanı
kalsın diye reddedildi; (2) Ingot'un turuncu vurgusunu ve Geist fontunu almak —
kimlik taklidi olur, palet ve Inter kaldı.
*Ne zaman değişir:* Bu dil başka bir projede de tutarsa `CARD`/`INK`/ölçü
şeridi `snippets/ui`ye bileşen olarak taşınır (`/harvest` adım 3).

### Değişti (2026-11-17) — Mürekkep buton kalktı

Sahibi: "sol menü ve ekranlar tutarlı değil". Pano'da birincil eylem mavi
(`Talepleri Gör`, sahibinin isteği), Takvim'de siyah mürekkep hapı: aynı
uygulamada iki ayrı "birincil" dili. Sayfa eylemi artık her ekranda paletin
mavi `Button`ı, ikinciller `secondary` (Pano'nun "Tanıtım Turu" da hayaletten
ikincile geçti). `.pusula-ink` yalnız marka karosunda kaldı; `INK` sabiti silindi.

## Assetora Turu — Dönem Bantları, Kayıt Listesi, Filtre Çekmecesi, Tarih Filtresi (2026-11-16)

**Karar:** assetora.vercel.app'ten (tek sayfalık gayrimenkul paneli) dört
davranış alındı, hepsi token'la sıfırdan yazıldı:
`area-chart` → `bands` (kalıcı işaretli dönemler), `record-list` (tablonun
telefondaki kart hali), `filter-sheet` (sonuç sayılı filtre çekmecesi),
`date-range-presets` (hazır aralık + özel aralık tek kutuda). Pusula'da
Pano ciro grafiği (en iyi/en zayıf gün) ve Gelen Kutusu'nda (Geldi filtresi,
telefonda kart listesi ve filtre çekmecesi) gerçek veriyle çalışıyorlar.

- **Bant ayrı grafik değil `area-chart`ın özelliği:** ayrı dosya aynı
  çizimin ikinci kopyası olurdu.
- **Tarih filtresinde tek tetikleyici:** kaynakta hazır menü ve takvim iki
  ayrı butondu; ikisi aynı değeri değiştirdiği için "hangisi geçerli?"
  sorusu doğuyordu.
- **Filtre çekmecesinde seçim anında uygulanır,** ana buton yalnız kapatır;
  sayı gerçek kalır ("0" iken "Uyan Talep Yok").

*Alınmayanlar:* grafik çizgileri (kaynakta veri değil, tasarım aracından
dışa aktarılmış sabit SVG — veri dürüstlüğü), kenar çubuğu genişliğinin
animasyonu (`app-shell` bilerek yapmıyor), degradeli kabartma anahtar
(degrade disiplini).
*Strateji dersi:* kaynakta iki paralel token sistemi var ve koyu tema
tanımlı ama bağlı değil; örnek veride 2023 tarih seçicisi 2026 satışlarının
yanında. İkisi de "tek kaynak" ve tutarlı örnek veri kararlarımızı doğruluyor.
*Ne zaman değişir:* `record-list` + `filter-sheet` ikilisi üç projede aynı
kurulursa `data-table`a hazır "telefon modu" olarak birleşir.

## Storybook Kenar Çubuğu — Üç Bölüm, Anlamlı İkonlar, Türkçe Kabuk (2026-11-16)

**Karar:** Kenar çubuğu üç bölüme ayrıldı ve her bölüm küçük, soluk, Title
Case bir etiket taşıyor: **Başla** (Kapak, Başlangıç, Vitrin) · **Kütüphane**
(Tema, Bileşenler, Grafikler, Bloklar) · **Uygulamada** (Ekranlar, Örnek
Tasarım). Sıra `preview.tsx → storySort`, etiketler `manager-head.html`.

- Üst düzey dokuz öğenin her biri anlamını söyleyen tek çizgi ikon taşıyor
  (lucide, uygulamayla aynı aile; CSS maskesi, rengi paletle döner).
  Storybook'un düğüm türüne göre verdiği yer imi / klasör / ızgara karışıklığı
  kalktı; açma oku olmayan sayfalar ikon sütununa hizalandı.
- Bileşenler alt grupları temelden karmaşığa sıralı (Temel → … → Yapay Zeka);
  önceden dosya sırasıyla rastgeleydi.
- Kabuk Türkçe: marka alt satırı "Görsel Katalog" (Inter; eşaralıklı küçük
  harf kod gibi okunuyordu), belge sayfaları "Belge" (yalnız görünen ad,
  adres `…--docs` kalır: README bağlantıları ve İngilizce adres denetimi
  bozulmaz), arama "Ara".
- Başlangıç sayfası Kapak'ın hemen altında; önceden Örnek Tasarım'ın
  arkasında kalıyordu.

*Bilinen sınır:* seçiciler Storybook'un resmi API'si değil (`data-item-id`,
`.sidebar-item`); SB yükseltmesinden sonra kenar çubuğu gözle denetlenir.
Yeni bir üst düzey bölüm eklenirse ikonu ve sırası iki dosyaya birden yazılır.

## Bildirimler Sayfası ve Kanal Tablosu (2026-11-16)

**Karar:** Pusula'ya zil kutusundan ayrı bir **Bildirimler** sayfası
(Yönetim grubunda) eklendi; yöntem Axon referansından (dil ve davranış).
Sekmeli (Tümü · Bahsedenler · Onaylar · Sistem) ve gün gün gruplu akış;
satırda işin kendisi (Onayla, Teklifi Aç, Yanıtla, Yeniden Bağla), ⋯
menüsünde okunma, erteleme, sessize alma; sağda Teslimat ve Ertelenenler;
Tercihler yan panelde (`sheet` → `icon`, `footerStart`) yeni `channel-matrix`
ile olay × kanal tablosu.

- **Sayılar uydurma değil:** onay isteği Ayarlar'daki %12 indirim sınırını
  aşan teklif, sistem uyarısı geciken sipariş sayısı, dosya alanı
  `WORKSPACE.storage`, haftalık özet panonun son 7 günü.
- **Tercih paneli taslakla çalışır:** Vazgeç ve kapatma taslağı atar,
  yalnız Kaydet uygular; Teslimat kartı kaydedileni gösterir. (İlk sürümde
  Vazgeç değişikliği bırakıyordu; play testi yeniden açıp denetliyor.)
- **Sütun kutusu üç durumlu,** kilitli satırı (Güvenlik) etkilemez.

### Değişti (2026-11-16) — Tek bildirim kaydı

İlk sürümde zil kutusu ve bu sayfa ayrı listeler tutuyordu (birinde
okunan ötekinde okunmamış görünüyordu). Kayıt uygulama düzeyine taşındı
(`_app.tsx` → `feed`): zil kutusu `toBell()` ile ondan türer, kenar çubuğu
rozeti canlı okunmamış sayısını gösterir, işlem bildirimleri ("Randevu
Oluşturuldu") da akışa düşer, ertelenenler sayfa değişince kaybolmaz. Eski
`notifications()` örnek verisi kaldırıldı. Play testi "Tümünü Okundu Say"
sonrası zilin sıfırlandığını denetliyor.

## Pusula Koyu Tema — Katman Merdiveni (2026-11-17)

**Karar:** Pusula'nın koyu temasına Solid Glass referansındaki katman
merdiveni alındı (ölçülen hedef: sayfa #0d0d0d → kart #1d1d1d → kart içi
#313131, kenar #2b2b2b). Yalnız ürün kökünde (`pusula.css`,
`[data-product="pusula"]`); kataloğun genel koyu teması değişmedi.

- Dört basamak: kabuk `#0c0c0d` (sayfa rengi) → içerik karosu `#121214`
  (`--pusula-tile`) → kart `#1c1c1e` (`--overlay`) → kart içi `#29292b`
  (`--surface`, beyazın %6'sı). Önceden kart ile içerik karosu aynı renkti,
  kartlar yalnız çizgiyle ayrışıyordu.
- Kenar çizgisi %8 → %10 beyaz (koyu zeminde erimesin).
- **Soluk metin `#8a8a8a` → `#949496`:** açılan kart içi zeminde 4,21:1'e
  düşüyordu (küçük metinde AA 4,5). Yeni değer karo 6,18 · kart 5,62 ·
  kart içi 4,80.
- Giriş alanları ve sekme yuvaları bilerek gömük kaldı (`--surface-sunken`):
  açılırsa seçili sekmenin karosu yuvadan koyu düşer, seçim tersine okunur.
- Referanstan ALINMAYAN: tamamen gri grafik (vurgu bilgisini siler),
  çok büyük köşe yarıçapları (yoğun ekranda yer kaplar), eşik altı soluk metin.

**Değişti (2026-12-22):** soluk metin genel temada da bir basamak
güçlendi: açık `#6b6b6b` → `#636363`, koyu `#8a8a8a` → `#949496` (tema paketi
ve iki şablon). Tek yüzeyde eski değerler yetiyordu; saydam yüzeyler üst üste
binince (gömük sekme yuvası, seçili kart içi) oran 4,5'in altına iniyordu.

*Ne zaman değişir:* bu merdiven bir projede daha tutarsa genel koyu
temaya (`globals.css` → `--overlay`, `--surface`, `--line`) taşınır; o
zaman bütün kataloğun kontrastı yeniden ölçülür.

## Takvim — Kart Görünümü ve Bugün Paneli (2026-11-17)

**Karar:** `week-calendar` geriye uyumlu `variant="card"` aldı; Pusula
Takvim sayfası referanstaki düzene geçti: solda **Bugün** paneli (aralık
seçen ay takvimi, Yapılacaklar / Etkinlikler sekmeleri), sağda kart
görünümlü iş haftası; ikisi tek kartta.

- **Kart süreyle zenginleşir, eşikler piksel ölçüsüyle:** başlık + saat
  (≈52 px) → iki satır başlık (≈76) → ikon (≈108) → katılımcılar (≈140) →
  tam genişlikte "Görüşmeye Katıl" (≈172); daha kısa kartta eylem sağ üstte
  ikon butonu. Çakışan dar şeritte yalnız başlık ve saat. Başlık ve saat
  `shrink-0`: sabit boylu dikey düzende iki satıra kırpılan başlık sıfıra
  büzülüyordu (ilk denemede kartlar başlıksız göründü).
- **Tüm Gün satırı uydurma etkinlik değil:** Pusula'da "Son Tarih"
  etiketiyle ekip panosundaki bitmemiş işlerin son tarihleri (Görevler ile
  aynı kayıt). Yapılacaklar Ahmet'in görev listesinden, son tarihe göre
  gruplu (Bugün · Bu Hafta · Daha Sonra · Planlanmamış); grup açılır/kapanır,
  "+" ile o gruba iş eklenir.
- **İş haftası (`weekdaysOnly`):** hafta sonu boş; beş sütun kartları
  okunur genişliğe çıkarır. Izgara 09–17, saat 112 px.
- Emoji yerine tür ikonu (lucide; Görüşme, Teslimat, Numune, İç Toplantı).

## Hizalama Kuralı (2026-11-17)

**Karar:** Alt alta tekrar eden satırlarda aynı türden öğe (rozet, durum,
çip, sayı, eylem) her satırda aynı sütunda durur; kural
`rules/design-tokens.md` → "Hizalama Kuralı", ölçüm
`storybook/scripts/check-alignment.mjs` (`npm run check:align`).

İlk taramanın bulduğu ve düzeltilenler: Pano gecikme kartı "+N Gün"
(34 px kayma → rozet kendi sütununda), Görevler son tarih çipi (16 px →
öncelik çipi `min-w-18`, `task-list.tsx`), Gelen Kutusu telefon kart listesi
durum rozeti (59 px → öncelik rozeti `min-w-18`).

*Ölçüm dersleri:* (1) Denetim ilk sürümde sayfa hiç çizilmediğinde de
"hizalı" diyordu; artık h1 yoksa HATA. (2) Sınıf adına göre gruplamak farklı
sütunlardaki aynı renkli rozetleri karıştırıyordu; gruplama yapısal yola
göre. (3) Serbest etiket akışı (aynı biçimde çipler art arda) muaf. Betik
eski hatayı geri koyunca yakaladığı doğrulandı.

## Paylaşım, Bağlantı Başlığı, Tik Ölçek (2026-11-17)

**Karar:** Dört referanstan üçü uygulandı (dil ve davranış):

- **`share-panel`** (yeni): bağlantı + kopyala, kitle düzeyinde erişim
  satırları (ekip / bağlantıya sahip herkes) aç/kapa; satırın tamamı
  anahtarın etiketi. Pusula Raporlar → Hazır Raporlar → Paylaş: önizleme
  kartı gömük sahnede, erişim rapor başına tutulur.
- **`connection-hero`** (yeni): iki uygulama karosu, aralarında DURUM
  söyleyen üç nokta (bağlı değil / bağlanıyor / bağlandı / hata), arkada
  `mesh-gradient`. Pusula Bildirimler → "Yeniden Bağla" artık önce izinleri
  gösteren pencere açar, sonra bağlar.
- **`meter` → `look="ticks"`, `series`:** ince (4 px sabit) sık tikler;
  kategori kırılımı. Pusula: Ayarlar → Dosya Alanı (kategoriye göre), Raporlar
  → Ekip Yükü. İlk sürümde tikler alanı bölüşüp 8 px'e kalınlaşıyordu.

*Alınmayan:* plan ve fiyat kartları — tanıtım şablonunda zaten var
(`PricingPlans`); referanstaki çizim maskotlar alınmadı (görsel kopyalanmaz).

## Dissolve, Allo, x6sense Turu + Gecikme Kartı (2026-11-17)

**Alınanlar (dil ve davranış, kod değil):**
- **`dissolve`** (yeni): onaylanmış kaldırmada öğe tanecik tanecik dağılır.
  Kaynak (dissolve.rselmi.com) her bileşeni kanvasa elle yeniden çiziyordu;
  genellenemez. Bizde gerçek öğeye `feTurbulence` → alfa maskesi, eşik
  zamanla kayar; hareket azaltmada ve filtre desteklenmezse solma.
  Pusula: Bildirimler → Bu Konuyu Sessize Al.
- **`quick-poll`** (yeni, Allo): sonuç oy verince görünür (sürü etkisi
  yok), kendi seçimine yeniden basmak geri alır; `aria-pressed` butonlar.
  Pusula: Görevler → Ekip Kararı (panodaki fiyat listesi işine bağlı,
  seçenekler %12 indirim sınırıyla tutarlı).
- **`date-calendar` → `markedDates`** (Allo): etkinlik günü noktası.
- **`chat-composer` → `look="halo"`** (x6sense): boş başlangıç ekranında
  hale çerçevesi; degrade kenar yerine düz ton (degrade disiplini).

**Alınmayanlar:** tutar tuş takımı, kayan vitrin rafı, etiket anahtarı,
seçilebilir avatar grubu (Pusula'da yeri yok ya da küçük getiri); kayan
yazma kutusu, medya karosu, bölüm kartı (x6sense: Pusula'nın işi değil);
ember/vortex/goo gibi dekoratif tanecik efektleri, ses, çizimler, yazı
tipleri (amacı tek cümleyle söylenemeyen hareket, varlık kopyalama).

**Gecikme kartı (sahibinin isteği):** "3" başlığın üstünde tek başına
duruyordu; artık başlık ne olduğunu söylüyor ("Teslim Tarihi Geçen
Siparişler"), sayı birimiyle aynı satırda ("3 sipariş"), altında en uzun
gecikme ve bekleyen tutar. Satır düzeni ekran değil KART genişliğine göre
(container query): 1024 px'te müşteri adı kayboluyor, "+N Gün" iki satıra
kırılıyordu. Rozetler 1440/1280/1024/768/390'da ölçüyle aynı hizada.

## Katalog Haritası, Kenar Çubuğu ve Pusula Tutarlılığı (2026-11-17)

**Bağlam:** Sahibi: "sol menü ve ekranlar tutarlı değil, bazı fonksiyonlar
saçma duruyor, ilk ekranda her şeyin olduğu güzel bir ekranda karşılayalım,
mavi heroda butonlar çok kötü duruyor, kullanımı kolay değil".

**Karar:**
- **Kenar çubuğu:** "Örnek Tasarım" klasörü kalktı; her öğe kendi adıyla üst
  düzeyde. Başla (Kapak, Başlangıç, Vitrin, Her Şey Bir Arada) · Kütüphane
  (Tema, Bileşenler, Grafikler, Bloklar, Desenler) · Uygulamada (Pusula,
  Ekranlar, Arşiv: Bileşen Kapsamı + Referanslar). Adresler (`id`) değişmedi;
  yalnız başlıklar taşındı, eski bağlantılar çalışır. Yanlış raftaki sekiz
  bileşen yerine taşındı (Avatar, Rozet, Ayırıcı → Temel; Bölmeli Seçici,
  Aç-Kapa Grubu → Seçim; Dosya Bırakma → Form; Kod Bloğu → Veri; Duyuru →
  Geri Bildirim). Açılış sayfası üst bölüm varyantları Türkçe adlandı.
  Geliştirme sunucusundaki "+" (yeni hikaye) ve "Show modified stories"
  gizlendi: kataloğu gezen kişiye anlamsız.
- **Kapak = katalog haritası:** ilk ekranın sağ yarısı kenar çubuğunun üç
  bölümü ve on bir kapısı; her satır ne içerdiğini ve kaç parça olduğunu
  söyler. Sayılar ve bağlantılar hikaye dosyalarından sayılır
  (`stories/cover/_map.ts`; 779 hikaye adresinin hepsi Storybook'un
  kuralıyla doğru türetildi). Solda kabuğun aramasını açan arama kutusu.
  Altında on üç bileşen rafı (ad, sayı, içindeki ilk parçalar). Numune föyü
  palet bölümüne indi; dört sayaç kalktı (harita aynı bilgiyi veriyor).
- **Pusula tanıtım kahramanı:** zemin degrade ya da `bg-primary` değil,
  koyulaştırılmış birincil (`.pusula-hero`, 10 palette iki temada beyaz ≥
  5,5:1 ölçüldü); birincil eylem beyaz hap, ikincil "Demoyu Gör" gerçekten
  demoya iner. Basılmayan plan hapı kalktı, yerine demoya inen cam duyuru
  bağlantısı. Sabit duyuru destesi bölüm başlığının yanına (başlığa
  biniyordu). `mistakes.md #121`.
- **Görevler:** pano kartına basınca hiçbir şey olmuyordu; `kanban-board` →
  `onCardOpen` (5 piksel eşiğin altındaki tık ve Enter; Boşluk taşımada
  kalır). Pusula'da ayrıntı paneli: sorumlu, son tarih, etiketler; oradan
  sonraki kolona taşı ya da tamamla. "Yaklaşan Son Tarihler" satırları da
  aynı paneli açar.
- **Odak halkası:** play'in son tıkladığı öğe odakta kalıyordu (kenar
  çubuğunda "Pano" halkalı açılıyordu); `settle` açık pencere dışındaki
  odağı bırakır.
- **Her Şey Bir Arada:** son turlarda eklenen 12 bileşen bu sayfaya hiç
  girmemişti, kapsam testi 129/141'de kırıktı (`mistakes.md #120`);
  `flagship/_extras.tsx`te kendi gruplarına kuyu olarak girdi.

**Denetim:** her Pusula sayfasında bütün buton ve bağlantılara tek tek
basıldı, etkisi olmayan arandı; gerçek ölü öğe yalnız kanban kartıydı (geri
kalan işaretler zaten seçili seçenek ya da aynı sayfaya bağlantı).

**Alternatifler:** Pusula'nın 15 hikayesini sayfa klasörlerine bölmek
(derinlik bir tık artar, reddedildi); kapakta hikaye listesini çalışma
anında `index.json`dan okumak (ilk çizimde sayılar boş gelip zıplar;
derleme anında ham metinden sayım seçildi).

### Giriş Ekranı: Şifresiz, İki Sütun (2026-11-17)

Sahibi: "Giriş Yap gerçekten giriş gibi çalışıp şifre kaydetmeyi soruyor; burası
için gerek yok, giriş ekranı en iyi seviyeye gelsin". Pusula girişi artık iki
şifresiz yol: bu cihazda kayıtlı hesap (Avatar + ad + e-posta, tek dokunuş) ve
e-postaya giriş bağlantısı (`auth-card` → `method="link"`, kütüphaneye eklendi:
`sentTo`, `sentNote`, `sentAction`; panel başlığı odak alır, "Başka Adres
Kullan" forma döner). Geniş ekranda sağda ürünün renkli paneli
(`.pusula-hero`): bugün bekleyen talep sayısı, en acil üç talep, müşteri
şeridi; şeridin "Durdur" butonu renkli zeminde okunur hale getirildi.
"Şifreli Bağlantı Kuruldu" büyük harf mono künyesi kalktı (`mistakes.md #115`
dili). `mistakes.md #122`.

### Tasarım Denetimi Turu (2026-11-17)

`design-reviewer` 13 hikayeyi 3 genişlik × 2 temada ölçtü (78 ekran;
`docs/review/storybook-2026-11-17.md`, sonunda bulgu bulgu durum). Kararlar:
- **Ara genişlik (1024) bir kırılım:** Pusula'da yan paneller (Gelen
  Kutusu'nun klasör ağacı, Takvim'in Bugün paneli) yalnız `xl`de yanda; daha
  darda ağaç araç çubuğunda seçici, Bugün paneli haftanın üstünde iki sütun.
  Kanal sütunu 1280 altında kapalı başlar (Görünüm menüsünden açılır).
- **Paylaşılan durum uygulamada:** ekip panosu (`board`) uygulama bağlamına
  taşındı; rozet, başlık ve pano tek sayı, sayfa değişince iş kaybolmaz.
- **Bekleme soldurmaz:** yüklenen buton `opacity` ile solunca beyaz metin
  2,2:1'e iniyordu; `auth-card` beklemede tam opak, örnekler `aria-busy`.
- **Renkli zemindeki hap beyaz dolgulu:** yarı saydam beyaz hap mavi zemini
  açıp metni 3,5:1'e düşürüyordu.
- **Dokunma hedefi kalıbı:** `min-h-11 pointer-fine:min-h-9` (ya da
  `size-11 pointer-fine:size-8`); bu turda Pusula sayfaları ve `toc-nav`.
  Kalan bileşenler raporda "Açık".

## Tanıtım Sayfası, Paylaşım Önizlemesi, Terimler, Huni (2026-11-18)

**Bağlam:** Sahibi: "Kapak'a Tanıtım diyelim, çok daha gösterişli ve premium
olsun; palet bölümünde sağ sol dengesi yok; WhatsApp/X önizlemeleri; butona
düğme demek kesinlikle yasak; grafik renkleri mantıklı mı; web hunisini
bilemedim; referanslarda görseli olmayanlara görsel".

**Karar:**
- **Tanıtım (eski Kapak):** adres aynı (`cover--overview`). İlk ekran ortalı
  başlık + eylemler + arama, altında GERÇEK bileşenlerden çalışan kolaj
  (sahte ekran görüntüsü yok). Harita kendi bölümünde üç eşit sütun; raflar
  15 (Grafikler ve Bloklar eklendi: üçlü ızgarada son satır tek kalmıyordu);
  "Dört Sayfada Katalog" haritayı tekrarladığı için kalktı. Palet bölümü iki
  eşit sütun, aynı çerçeve ve boy; "seçili" etiketi panelin başlığında.
- **Paylaşım önizlemesi:** `manager-head.html`de Open Graph + X kartı (mutlak
  adres), `public/og.png` (1200 × 630) Tanıtım kolajından `npm run og` ile
  üretilir (`scripts/build-og.mjs`); iOS ikonu; derleme sonrası başlık
  "dev-starter · Görsel Katalog" (`scripts/seo-head.mjs`).
- **Yazılım Türkçesi:** "düğme" yerine **buton** (393 dosya, ek uyumuyla),
  "süzgeç" yerine **filtre**, "simge" yerine **ikon**. `guides/05` § 6
  tablosu; `slop-scan.sh` "düğme"yi YÜKSEK bulgu sayar.
- **Grafik renk anlamı:** seri 1 = bu dönem / ana ölçü, seri 2 = önceki
  dönem (paletin yıkanmış tonu), kanal renkleri `CHANNEL_SERIES`ten her
  grafikte aynı. Memnuniyet grafiğinde "Bu Dönem" 2, "Önceki Dönem" turuncu
  idi; düzeldi. Aynı ölçünün adımları (huni, aşama çubukları) TEK renk:
  her aşamaya ayrı renk kategori gibi okunuyordu.
- **Huni:** her sütunun üstünde aşama adı ve değeri, altında bir önceki
  adıma göre dönüşüm (→ %28); bir önceki aşamanın soluk izi kaybı gösterir;
  lejant varsayılan kapalı. Pusula'da kart adı "Web Mağaza Hunisi ·
  Ziyaretten Siparişe" (eski "Mağaza Dönüşümü" neyi ölçtüğünü söylemiyordu).
- **Referanslar:** görseli olmayan kart baş harf yerine sitenin / GitHub
  deposunun paylaşım görseli, kendi projelerimizde ahmetakyapi.com ekran
  görüntüsü; hiçbiri yoksa bölümüne göre kapak (ikon, desen, ad). Başlıkta
  arşivin kendi kapaklarından mozaik; Şerit / Izgara görünümü.

**Alternatifler:** paylaşım görselini elle çizmek (bayatlar; kolajdan
üretmek seçildi); huniyi logaritmik ölçekle çizmek (küçük aşamayı büyütür,
yanıltır; doğrusal + en az %6 + yazılı sayı kaldı).

### Metin Denetimi, Kurgu Adları, Menü (2026-11-18)

Sahibi: "Kavurmaya Al yemek gibi duruyor; şirket isimleri tutarlı, kurumsal
olsun; komik ya da başka anlam getiren şeyleri düzeltelim; sol menünün düzeni
en iyi mi?". `content-editor` 779 hikayeyi taradı (59 bulgu,
`docs/review/copy-audit-2026-11-18.md`); hepsi uygulandı.
- **Kahve kurgusu (Kıyı Kahve):** tek başına "kavurma" yemek gibi okunuyordu;
  "kavrum" da gündelik değil. Paketlerde gerçekten geçen terimler: kavrulma
  derecesi / tarihi, kavurucu (makine ve ekip), **lot** (bir seferde
  kavrulan çekirdek; "parti" eğlence ya da siyaset çağrışımı yapıyordu).
  Marka her yerde "Kıyı Kahve", alan adı kiyikahve.com.tr; tedarikçi ve
  müşteri listeleri ayrıldı.
- **Pusula:** ürün ile onu kullanan şirket ayrıldı. Ürün **Pusula**
  (`PRODUCT`), şirket **Lidya Tekstil A.Ş.** (Denizli, otel ve mağazalara
  ev tekstili); e-postalar `@lidyatekstil.com.tr`, çalışma alanı
  `lidya.pusula.app`. Talep numaraları her yerde `PSL-…`.
- **Ad havuzu:** "Atlas" yalnız Pusula'nın müşterisinde; asistan modeli
  "Fable 4"; Acme → Ata Lojistik; gerçek banka adı (Garanti BBVA) hata
  senaryosundan çıktı. Aynı kurguda bir kişi iki soyadla geçmez, ekip
  üyesi kendi şirketine müşteri olmaz.
- **Birebir çeviri kokanlar:** kod dondurma → Kod Kilidi, kıl çizgi → ince
  çizgi, yıkama → zemin, bilet → talep, senkron → eşitleme, Hale → Işık
  Halkası, Bento Izgara → Bento Düzeni, "Kişisine Atandı" → "Atandı: …".
- **Menü:** Bileşenler'deki "Tanıtım" rafı en üstteki Tanıtım sayfasıyla
  aynı adı taşıyordu → **Pazarlama**. Başla'da amiral "Her Şey Bir Arada",
  "Vitrin"den önce.
  - **Değişti (2026-11-18):** raf adı yeniden **Tanıtım**. Sahibi "Pazarlama"yı
    sevmedi; raf ziyaretçiye ürünü tanıtan açılış sayfası parçalarını tutuyor,
    "Tanıtım" işi daha doğru söylüyor. Ad çakışması bölüm yoluyla ayrılıyor
    (Başla/Tanıtım sayfa, Bileşenler/Tanıtım raf).
- **Seçim çubuğu:** siyah ters ada → beyaz yükselen ada (gölge + çerçeve),
  yıkıcı eylem açık zeminde koyu kırmızı. Siyah dolgu ekranın en ağır öğesi
  oluyordu (#115 ile aynı itiraz).


### Örnek Veri Tutarlılığı (2026-11-18)

Sahibi: "başka eksikler varsa düzelt, verilerde, mock datalarda". Bir ajan
bütün hikayelerdeki veriyi mantık açısından taradı (39 bulgu: tutmayan
toplamlar, yanlış gün adları, aynı ekranda çelişen durumlar); Pusula ve Kıyı
Kahve veri dosyaları üretilen veriyle karşılaştırılarak elle denetlendi.
- **Atıf yapan metin hesaplanır:** talep metni bağlı siparişin ürününü,
  adedini, tutarını ya da adresini anıyorsa siparişten üretilir (Draft
  `preview` işlev olabilir). Elle yazılan "30 adet bornoz", tohumlu üreteçte
  havlu siparişine bağlanmıştı.
- **"Şimdi"den ileri gitmez:** olay akışı ve bildirimler kurgunun bugününden
  (Pusula 2 Kas 10.40) sonraya düşmez; "Yıl" görünümleri son 12 TAM ay.
- **Kart = görünen veri:** grafik kartındaki değer, aynı karttaki seri ya da
  lejantın toplamıdır; dilimlenmiş lejantta dilimin toplamı.
- **Alınmayan iki öneri:** entegrasyon şeridindeki gerçek ürün adları
  (Slack, Trendyol…) ve takvimdeki kargo şubesi adı kaldı: entegrasyon
  listesi gerçek servisleri gösterir, kurgu şirketi taklit etmez.

### Tanıtım Kahramanı: Yüzen Bileşenler (2026-11-18)

Sahibi: "çok sıradan duruyor, seçenek sun". Beş çalışan yön kuruldu ve
ekran görüntüsüyle sunuldu: A kartela yelpazesi, B renk şeritleri, C
karanlık sahne, D yüzen bileşenler, E kod ve görünüm. Seçilen D.
- **Gösteren kahraman:** başlık "Tek Kimlik, On Palet" diyor; tur bunu
  gösterir. Rol değişkenleri (`--primary`, degradeler) bölüme satır içi
  verilir, katalog yerinde kalır; tıklama araç çubuğu global'ini değiştirir.
  Renk geçişi `@layer base` içinde (utility geçişlerini ezmesin).
- **Numune, süs değil:** yüzen parçalar katalogdaki gerçek bileşenler,
  altlarında dosya adı; dokunulur, çalışır. Derinlik üç katman (ölçek,
  saydamlık, buğu, kayma katsayısı).
- **Kararlılık:** `navigator.webdriver` ve hareket azaltmada tur, ışık ve
  eğim kapalı (OG görseli ve play testleri sabit çıksın). Otomatik değişim
  her an durdurulur (WCAG 2.2.2).
- **Dar ekran:** numuneler `xl` altında gizli; telefonda başlık tek başına.
- **Değişti (2026-11-18, ikinci tur):** sahibi "yandaki şeyler göz yormasın,
  premium olsun" dedi. Numuneler artık alan derinliğiyle: varsayılan SAKİN
  (soluk, buğulu, rengi kısık), imleç yaklaşınca netleşir ve dosya adı
  belirir (`--focus` CSS değişkeni, yeniden çizim yok). Eğiklik ±1,5°,
  salınım 5 px / 9 sn. Nokta dokusu kalktı; başlığın arkasında kenara doğru
  sönen ince halkalar (yörünge) ve hafif gren. Kaynak: alan derinliği ve
  yakınlıkla odak desenleri (Framer bileşenleri, CSS bulanıklık örnekleri).

### Şapka Kaldırıldı, insanca Kuruldu (2026-11-18)

- **Şapka yok:** sahibinin kararı. "hikaye, zeka, hala, kağıt, resmi"; iki
  repoda (dev-starter, ahmetakyapi.com) bütün metin. İşlevsel karakter
  tabloları (arama katlaması `FOLD`/`TR_ASCII`, glif genişliği) dokunulmadı.
  Eskiden katalog boyunca şapkalı yazım tutarlıydı (Zekâ, hikâye); insanca
  da şapkayı iz sayıyor, karar onunla aynı yere geldi.
- **insanca:** `machine/bootstrap.sh` → `INSANCA_REF` (sabit commit, kanca
  yok, betik ağa çıkmaz). `content-editor` uzun metinde kullanır; Title Case
  çakışmasında bizim kural geçer. Uzun tire yayın metninde yok.

### Tanıtım Kahramanı: Fener (2026-11-18)

On yedi çalışan yön ekran görüntüsüyle sunuldu (yüzen bileşenler, kartela,
prizma, duvar, dergi, küre, müze, metal kart, iskelet, plan çizimi...).
Sahibi Fener'i seçti: "mantık bu, çok daha iyi hali". Kesinleşen hal:
- Arka plan TEKRAR ETMEYEN on altı gerçek bileşen; başlığın sütunu boş,
  parçalar iki yandan çerçeveler.
- Dinlenme renksiz ve soluk (opaklık .22 / koyuda .18); başlık tek odak.
- Fener imleci gecikmeyle izler (kare başına kalan yolun %12'si), imleç
  1,5 sn durunca Lissajous yolunda kendi dolaşır; dokunmatikte dokunulan
  yere gider. Telefonda sahne gizli.
- Otomasyonda ve hareket azaltmada fener sabit sol bantta (OG kararlı).
- Önceki "yüzen bileşen numuneleri" hali bunun yerine geçti; numune
  kararındaki odak/derinlik notları tarihçe olarak kalır.
- **Değişti (2026-11-18, ikinci tur):** sahibi "arkadakiler kaysın, üzerine
  gelince renklensin, uygulamada kullandığımız gerçek bileşenler olsun" dedi.
  Sahne artık iki yanda birer kayan sütun (karşılıklı yön, 70/76 sn); içinde
  `snippets/ui`dan gerçek bileşenler: Button, Stat, Switch, Rating, Progress,
  SegmentedControl, AvatarGroup, Sparkline, Badge, Checkbox, FilterChip, Kbd,
  Spinner. Işık maskesi yerine her parça kendi odağını taşır (`--f`, fenere
  uzaklıktan): bütün kart birlikte renklenir, yarım kesik görünmez. İmleç
  sahnedeyken kayma durur. Sütunlar `inert` (odaklanmaz, okunmaz).

- **Değişti (2026-11-25):** Fener'in yerine Sergi geçti (aşağıda "Sergi
  Turu"). Sahibi yeni referanslarla "ilk girişteki heroyu buradan ilham
  alarak tasarlayalım" dedi. Fener'in palet turu ve şeridi korundu; kayan
  şeritler ve fener ışığı kalktı.

## Kasım 21 Turu — Tanıtım Sahneleri ve Panel Parçaları (2026-11-21)

Kaynak: kullanıcının paylaştığı 25 ekran görüntüsü (tanıtım siteleri, iş ve
entegrasyon panoları). Yöntem `/harvest`; sınıflama tablosu aşağıda.

**Alınanlar (dil ve davranış, kod ve varlık değil), 19 yeni bileşen:**
- Tanıtım: `tone-text` (iki tonlu / solan başlık), `corner-label`,
  `float-cards`, `focus-stack`, `feature-tile` (+ `GlassFrame`, `BentoGrid`),
  `story-card` (+ `StoryGrid`), `step-rail`, `stat-strip`, `horizon-scene`.
- Panel: `stacked-bar-chart`, `schedule-list`, `path-graph` (kritik yol),
  `tick-meter`, `integration-card`, `permission-list`, `requirement-list`,
  `category-card`, `status-list`.
- Örnek sayfalar (Storybook → Ekranlar/Örnek Sayfalar): kahraman sahneleri,
  tanıtım bölümleri, otomasyonlar, ajan harcamaları, proje görünümü,
  şablon galerisi, entegrasyonlar, yardım merkezi. Landing şablonuna 4 hero
  eklendi (atmosphere, floating, horizon, corner; bileşenler şablona kopyalandı,
  şablon kendi içinde tam kalır; focus-stack hero'su LCP ve ilk ekran kuralı
  yüzünden yok).

**Zaten vardı, dokunulmadı:** `segmented-meter` (karar dağılımı), `stepper`,
`mesh-gradient`, `app-window`, `timeline`, `announcement`, landing
`TestimonialPicker`.

**Alınmayanlar:** sahte aciliyet ve doğrulanamayan sayılar (kaynaklardaki
"%99", "$20B+" gibi rakamlar örneklerde kurgusal ve "ÖRNEK" künyeli), gerçek
marka adları ve logolar, fotoğraf ve illüstrasyon varlıkları (zemin
`wallpaper`/`mesh-gradient` ile token'dan), bayrak/kart gibi dekoratif
çizimler.

**Kural notu:** `step-rail` form akışı için değil tanıtım içindir (`stepper`
orada); `stat-strip` yalnız doğrulanabilir sayı için.

## Tasarım Yönü Sistemi (2026-11-21)

**Karar:** Her yeni proje kendi tasarım yönünü seçer. Katalog
`knowledge/design-directions.md` (on yön: editoryal, kurumsal-guven,
veri-yogun, sicak-butik, teknik-gelistirici, oyuncul-canli, luks-minimal,
brutalist-net, doga-organik, fintek-keskin; her biri palet, yazı, biçim,
hero, kabuk, kart, popup, grafik, boş durum, hareket ve yasak satırı taşır),
seçim matrisi sekiz soru, kayıt `knowledge/direction-log.md`. Son beş
projede kullanılan yön yenisinde önerilmez. `/kickoff` üç aday sunar,
kullanıcı seçer; `/new-project` seçimi `docs/DESIGN.md` frontmatter'ına
(`direction`, `palette`, `font`, `hero`, `shell`, `card`, `popup`,
`density`, `motion`) ve log'a yazar. Araç: `npm run direction`
(`scripts/pick-direction.mjs`), test: `npm run verify:direction`.

**Gerekçe:** Ekosistem tek kimlik (`signature` mavi + aynı hero + sol menü)
ile büyüdü; yeni projeler birbirine benzemeye başladı. Palet seçimi
(`guides/00`) zaten vardı ama hero, kabuk, kart ve popup dili hiç seçim
değildi. Yön, bu alanları ürünün işine bağlayan tek karar noktasıdır. Token
disiplini (renk, `dark:`, punto) yönden bağımsız kalır; yön token değerlerini
ve bileşen seçimini belirler, kuralları gevşetmez.

**Alınmayan:** (1) Yönü şablona gömmek (iki şablon bayt bayt eşit kalmalı;
seçim `docs/DESIGN.md`'de ve şablon `CLAUDE.md` tablolarında). (2) Yön
karıştırmak (tek alan ödünç alınabilir, `overrides:` ile gerekçelenir).

**Yazı kuralı (aynı tur):** başlıklarda ve hero metinlerinde virgül yok.
`slop-scan.sh`: `<h1>/<h2>` içinde virgül YÜKSEK, `title/headline/heading`
alanında UYARI; iki mevcut ihlal düzeltildi (Vitrin geri bildirim sayfası,
HorizonScene hikayesi).

## Yönetim Panosu Turu — Yedi Bileşen, İki İyileştirme (2026-11-22)

**Karar:** Sekiz kurgusal ürün ekranından (mülk yönetimi, uyum raporları,
fatura istisnası, marj tahmini, inşaat müşteri/zaman çizelgesi, ödeme
analitiği, pazar yeri ayarları) ortak desenler çıkarıldı; kütüphanede
karşılığı OLMAYANLAR token'larla sıfırdan yazıldı, olanlar yeniden yazılmadı.

**Zaten vardı (yeniden yazılmadı):** `value-diff`, `factor-list`,
`option-cards`, `setup-card`, `lever-card`, `forecast-chart`, `insight-callout`,
`avatar` (addan pastel renk), `data-table` satır içi çubuk, `settings-dialog`
(`SettingsRow`), `toast`, `tree-table`.

**Eklendi:** `money` (ondalık sönük), `key-value-list` (nötr alan listesi,
eylem yuvası), `contact-list` (tür etiketi + kopyala), `stamp` (karar damgası),
`attention-list` (işlem odaklı satırlar), `workspace-switcher`, `detail-panel`.
**İyileşti:** `tabs` sayaç, `bar-list` sıra/logo/pay/değişim.

**Alınmayan:** gün sütunlu kaynak şeridi (timeline lanes) ve onay tablosunun
iç içe satırları: `week-calendar`, `schedule-list`, `tree-table` bir arada
kuruyor; ayrı bileşen iki kez bakım demekti. Koyu kenar çubuğu: `app-shell`
token'ları zaten tersine çevirir, yeni değişken gerekmedi. Degrade çizgi
ve noktalı ızgara grafik arka planı: yalnız süs, `line-chart`ın `dashed`
karşılaştırması ve `pattern-bg` yetiyor.

**Dersler (a11y testi yakaladı):** (1) Saydam grafik dolgusunun üstüne
yıkamalı rozet koyma: `bg-success-wash` dolguyla karışınca kontrast 3,45:1;
bar-list değişim rozeti opak `bg-overlay`. (2) Görünen metin erişilebilir adın
parçası olmalı (WCAG 2.5.3): `workspace-switcher` açıkken adı içerikten alır,
`aria-label` yalnız daraltılmışta. (3) Sayaç ile etiket arasına gerçek boşluk
metni koy; yalnız `margin` erişilebilir adı "Riskli3" yapar.

## reference-to-game Skill'i (2026-11-23)

**Karar:** gokayfem/reference-to-game'in yalnız `skills/reference-to-game/` klasörü `machine/skills/` altına
olduğu gibi alındı; `bootstrap.sh` döngüsü onu `~/.claude/skills/`e bağlar. Değiştirilmedi, SHA `UPSTREAM.md`te.

**Neden:** ekosistemde görselden WEB ARAYÜZÜ yapan yollar var (`/reference`, `/clone-website`), görselden
OYNANABİLİR oyun yapan yok. Skill kendi içinde tam (kılavuzlar, `r2g` CLI, Three.js çalışma zamanı yardımcıları)
ve 128 KB.

**Alınmayan:** örnek oyunlar (~190 MB) ve galeri: depoyu şişirir, sanat varlıkları MIT dışı. Betikler gözden
geçirildi: ağa yalnız `FAL_KEY` ile fal kuyruğuna çıkar, `ffprobe`/`ffmpeg` liste argümanıyla çağrılır.
Ayrı komut (`/game`) eklenmedi: skill kendi tetikleyicisiyle çağrılır.

## Alt Bilgide Kelime İşareti Yok (2026-11-24)

**Karar:** Alt bilginin en altında kabı dolduran dev site adı (kelime
işareti) ve üstünde büyük veda cümlesi ("Yolun Açık Olsun" tarzı kapanış)
kullanılmaz. `landing` şablonundan kaldırıldı (`SiteFooter.tsx`,
`landing.css` → `.wordmark*`); AI-slop tablosuna satır eklendi
(`rules/design-tokens.md`).

**Neden:** Ehliyet Kampı projesinde kullanıcı ikisini de açıkça reddetti.
Ad zaten alt bilginin başında marka satırında okunuyor; ekran boyu tekrar
bilgi taşımıyor, "şablondan çıkmış" görünüyor.

**Yerine:** marka + kısa not, gruplanmış bağlantılar, telif satırı ve
(varsa) imza kartı.


## Sergi Turu — Sahne Dili, Tanıtım Kahramanı, Portal (2026-11-25)

Kaynak: kullanıcının paylaştığı 17 görsel ve bir video (`references.md` →
Sergi turu satırı). Yöntem `/harvest`; yalnız yapı ve davranış.

- **Sahne dili:** referansların ortak paydası yedi karara indi ve
  `machine/rules/design-skills.md` → "Sahne Dili"ne yazıldı (her `.tsx`/`.css`
  işinde yüklenir): iki tonlu başlık + tek işaret, ürünü sergile (ekran
  görüntüsü değil), künye seyrek, görsel + liste ikilisi, süreci seçtir,
  uygulamada yoğunluk önce (tek rozet), hareket bir kez.
- **Yeni yön `sergi`:** on birinci yön. Birincil eylem mürekkep hap
  (`bg-strong text-page`); degradeli buton bu yönde yok. Bu, "birincil eylem
  `bg-cta`" kimlik kuralına YÖN düzeyinde istisnadır; kontrast 19:1.
- **`art-mat` dokusu token'dan:** SVG `feTurbulence` + `feDisplacementMap`,
  renkler `color-mix` ile palet rollerinden; fotoğraf yok. `mesh-gradient`
  gibi ZEMİN sayılır, degrade kuralının "üç yer"i içerik içindir. Koyu temada
  doku %75. Sayfada en çok iki, veri ekranının arkasında yok.
- **Tanıtım kahramanı Sergi:** sola yaslı iki tonlu dev başlık, "Kimlik"te
  kalem şeridi + parmak izi, sağda dosyalardan sayılan mono sayılar, kareli
  kağıt paspartusunda vitrin (bant daralarak oturur), kesik kılavuz
  çizgileri. **Değişti (2026-11-25, aynı gün):** sağ üstteki bej yırtık
  kağıt parçası anlamsız bulundu ("anlamadım"); yerine masaya bantlı palet
  numunesi kartı geldi: seçili paletin dört rol rengi + adı, turla döner.
  Ders: süs, bir şey göstermiyorsa çıkar; aynı yere anlam taşıyan öğe koy.
- **Portal:** abone listesinde "Aktif" + "Riskli" + gerekçe üç satır üst
  üste biniyordu (satır ~100 px); artık tek rozet (istisna olan) + tek
  satır gerekçe (~50 px). Pano başlığına karşılama satırı ("Günaydın Aylin ·
  Cuma 21 Kasım"; Lindy). Pano büyük bir kahraman almadı: `veri-yogun`
  uygulamada büyük başlık yasak, karşılama tek satırla sınırlı.
- **Değişti (2026-11-25, aynı gün): tek satırlı tablolar.** Sahibi
  "tablolar iki satırlı gibi olmasın" dedi. Portalın bütün tablolarında iki
  parçalı hücre (ad + numara, tür + gerilim, rozet + gerekçe) tek satıra
  dizilir (`kuzeyova.css` → TEK SATIRLI TABLO). İkinci parça `width: 0` ile
  sütun genişliğine KATILMAZ: sütun ana parçaya göre ölçülür, ikinci parça
  yalnız artan yerde görünür ve kırpılır; böylece tablo yatay kaymaya
  düşmez. Abone listesinde düşük değerli ikinci bilgiler kısaltıldı (tesisat
  no ayrıntıya, "Alçak gerilim" → AG, "Serbest tüketici" → Serbest).
- **Şebeke Durumu haritası:** "eksik hissettiriyor". `region-map`e trafo
  merkezi işaretleri (çalışıyor / planlı çalışma / arızalı; arızalı nabız
  atar), bölge adının altında değer, tonlu haritada ölçek şeridi yerine ton
  numuneleri (eskiden gri/kırmızı haritanın altında yanlış bir mavi ölçek
  vardı) ve hafif nokta ızgarası zemini eklendi.
- **Title Case:** yeni kahramanlarda, örneklerde ve hikayelerde başlık, alt
  başlık ve butonlar Title Case'e çekildi ("Arsadan Sunuma Hazır Projeye");
  iki tonlu başlığın soluk satırı da başlıktır, nokta almaz.
  **Değişti (2026-12-25, kullanıcı isteği):** istisna yok. İki satırlı başlığın ikinci satırı, soru
  başlığı (SSS), bildirim başlığı, görev ve talep başlığı, hazır soru butonu da Title Case; altındaki
  açıklama, form yer tutucusu ve mesaj metni cümle. Ekranı okuyan denetim `npm run check:casing`.
- **Alınmayanlar:** fotoğraflar (kaya, dağ, uçak, el), gerçek marka ve
  logolar, doğrulanamayan sayılar, Nexora'nın dev kelime işaretli alt bilgisi
  (2026-11-24 kararıyla çelişir), Brainbase'in çizgili poster kahramanı
  (tek seferlik kampanya dili, ürün sergilemiyor).

### Tanıtım Kahramanı: Hareketli Sergi + Telefon Etiketi (2026-11-25)

- **Kahraman:** sahibi "animasyonlu, geçişli, sınırlarını zorla" dedi. Açılış
  zinciri (toplam ~2 sn, hepsi `transform`/`opacity`/kesik ofset): harfler
  maskelerinden sırayla yükselir; parmak izi kendi çizgilerini çizer
  (`pathLength=1` + `stroke-dashoffset`); "Kimlik"in arkasına kalem şeridi
  çekilir (`head-mark` → `delay`); mono satır karışık harflerden çözülür;
  sayılar 0'dan sayar; kesik kılavuzlar yukarıdan aşağı çizilir. "Palet"
  kelimesi o anki paletin display degradesini taşır, tur döndükçe bulanıklaşıp
  yeni renkte netleşir. Numune kartı kartela destesine döndü: üstte seçili
  palet, arkada sıradaki ikisi; palet değişince üstteki kart kayıp düşer.
- **Tuzak:** `background-clip: text` DÖNÜŞTÜRÜLEN alt öğeleri kırpmaz; degradeli
  kelime harf harf değil kelime maskesinde bütün olarak yükselir.
- **Erişilebilirlik:** h1 adı `aria-label` ("Tek Kimlik On Palet"), harf
  parçaları `aria-hidden`; hareket azaltmada ve otomasyonda (OG, play
  testleri) zincir kapalı, metin ilk karede tam.
- **Telefon alt çubuğu:** Storybook bütün ata yolunu birleştiriyordu
  ("Tanıtım/Tanıtım", "Tema/Renkler/Renkler"). `manager.ts` →
  `dev-starter/mobile-crumb`: tek hikayeli sayfada yalnız sayfa adı, çok
  hikayelide "Sayfa/Hikaye" (tek eğik çizgi). Not: yönetici dosyası dev
  sunucusunda sıcak yenilenmez, değişiklik sonrası sunucu yeniden başlatılır.

### Kart ve Küre Turu (2026-11-25)

Kaynak: kullanıcının paylaştığı iki kart seti ("Bigger Picture / Frontier
meets reality / Impact" telefon kartları ve KODOR kartları). `references.md`
→ Sergi turu satırı (yalnız yapı).
- **Yeni `orb`:** `swirl` (renkleri dönen parlak cam küre, yer gölgesi) ve
  `globe` (meridyenleri dönen noktalı dünya, nabız atan şehirler);
  `OrbCarousel` ortadaki net, yandakiler küçük, bulanık ve kenarda kesik.
  3D varlık yok, CSS degrade + SVG; beyaz parlama `--on-brand`.
- **`art-mat` → `smear`:** piksel süzülmüş dikey renk akışı (fotoğraf
  yerine). **`Eyebrow` → `index`, `upper`:** numaralı kart künyesi ("01").
- **Kart Vitrini** (Örnek Sayfalar): yedi kart; oyuk ızgarada köşe
  yarıçapları dama gibi değişir. "Düşünüyor" kartının başlığı degrade değil
  düz koyu ton (degrade kuralı).
- **Kahraman:** kartela destesi yerine palet küreleri. Önce başlığın sağına
  kondu, "Kimlik"in kalem şeridine bindi; sağ sütunda sayıların üstüne
  taşındı (orası zaten boştu), telefonda başlığın altında akışta.
- **Pusula:** Asistan'ın boş ekranındaki sinyal göbeğinin işareti küre.
- **Değişti (2026-11-25, aynı gün): Spektrum.** Sahibi sağdaki küreleri
  beğenmedi, başlık ve parmak izini "yavan" buldu. Yeni kurgu başlığın
  iddiasını GÖSTERİR: "Kimlik"in arkasında on paletin birincil renginden on
  şerit (seçili olanın şeridi genişler; parmak izi ve kalem şeridi kalktı),
  "Palet"in harfleri sıradaki paletlerin düz rengini taşır ve tur ilerledikçe
  renk harften harfe dalga gibi kayar (düz renk: harfler dönüştürülse de
  görünür), sağda aynı kartın on paletteki kopyası yelpaze (Button, Switch,
  Badge, Sparkline; her kopyanın rol değişkenleri kendi paletinden). Ders:
  süs nesnesi (küre, ikon) değil, iddianın kanıtı. Kartın içinde buton
  olduğundan tıklama ayrı bir örtü butonunda (iç içe buton yok).

### Portal: Tek Hiza, Aşama Akışı, Pano Brifingi; Kahraman Renk Geçişi (2026-11-26)

- **Tek hiza:** sahibi "bazıları ortalanmış bazıları soldan başlıyor; her
  yerde soldan başlasın" dedi. Portal tablolarında bütün sütunlar (sayı
  dahil) soldan başlar, sıralama oku metnin sağında; sayılar `tabular-nums`
  ile hizalı kalır. Kural `kuzeyova.css` → TEK HİZA (yalnız portal; snippet
  `data-table` varsayılanı sayıyı sağa yaslamaya devam eder, başka projede
  muhasebe tablosu için doğru varsayılan). İlk sütun `th` olduğundan tek satır
  kuralı ona da genişletildi; rozet ve butonların kendi iç ortalamasına
  dokunulmaz (kural yalnız hücrenin doğrudan sarmalayıcısında). Düz metin
  hücresi kırılmaz; ilkinden sonraki bütün parçalar sütun genişliğine katılmaz.
- **Aşama Akışı (`stage-flow`):** Başvurular'daki tam genişlik huni "göz
  yoruyor, gereksiz". Yerine aşamalar yan yana kısa sütunlar + aralarında
  kayıp + "En çok burada takılıyor". `stage-bars` kalır (kesin uzunluk
  karşılaştırması için), ama özet ekranda `stage-flow`.
- **Pano brifingi:** "kullanıcı ilk buraya girecek, zengin içerik ve güzel
  görsel görmeli, özet buradan yönetilmeli". Üstte karşılama kartı (iki tonlu
  "Bugün 2 Başlık / Seni Bekliyor", durum cümlesi, dört kısayol, sulu boya
  zeminde dönen dünya) + "Bugünün Nabzı" (tahsilat, okuma, kayıp hedefi
  halkaları; değerler yanında metin). `veri-yogun` yönünün "dev hero yok"
  kuralı burada bilinçli gevşetildi: band tek satır yüksekliğinde, veri değil
  özet taşır; tablolar ve listeler olduğu gibi altta.
- **Kahraman renk geçişi:** palet değişince arkadaki palet ışığı çapraz
  solarak devredilir; "Palet" harfleri yeni renge geçerken sırayla hafifçe
  zıplar (dalga izlenir); spektrum şeridi daha uzun, yumuşak eğriyle kayar.
  Hata düzeltmesi: harf dalgasının gecikmesi başlıktaki sıra numarasından
  (13'ten) hesaplanıyordu, renk ~1 sn geç başlıyordu; artık kelime içi sıra.
- **Değişti (2026-11-26, aynı gün): Pano üstü.** Sahibi ilk brifingi "hiç olmamış" buldu:
  dünya küresi ("kabul edilemez"), nabız halkaları (metin halkaya biniyordu) ve ayrı "Bugün
  Senin İşin" kutusu (başlıktaki "2 başlığı" tekrar ediyordu) kalktı; kartlar arası boşluk
  daraldı. Şimdi TEK brifing kartı (başlık + işlerin kendisi + öneri + kısayollar) ve yanında
  spot kartı: rolün kahraman sayısı; yöneticide Vadesi Geçmiş Alacak büyük tutar + dört sütunlu
  yaşlandırma (tek tırmanış: gri → uyarı → kırmızı) + en eski borçlu + "Listeyi Aç". Ölçü
  şeridi kalan altı ölçüyü tek kartta taşır. Ders: süs nesnesi değil, gerçek veri görseli.
- **Harita:** "gerçek bir harita gibi; güzel yapmayacaksan koyma". Pano üstüne harita
  KONMADI (aşağıda zaten bölge haritası var, tekrar olurdu). Kartografik harita
  (`_map-carto.tsx`): tohumlu kıvrımlı sınırlar (komşular aynı kenarı paylaşır), kıyı ve
  deniz, arazi kabartması, nehir, yollar, ilçeler, trafo simgeleri, ölçek ve kuzey oku; üç
  görünüm (topo, gece, kroki) Portal → Harita Seçenekleri'nde, seçim sahibinde.
  **Seçim (2026-11-26): A · Topoğrafik.** Pano bölge kayıp haritası, Arıza ve Kesintiler →
  Şebeke Durumu ve arıza ayrıntısındaki "Kesintinin Bölgesi" bu haritaya geçti (eski
  `region-map` poligonları portalda kullanılmıyor; snippet başka kullanımlar için duruyor).
  Haritanın altında `CartoLegend`: bölge dolgusu ve trafo simgesi aynı satırda.

### Portal: Sağdan Açılan Paneller, Para Kartı, Saha Okuma Sırası (2026-11-26)

- **Alttan açılan panel kaldırıldı.** Portalda bütün `Sheet`ler `side="right"`; geniş
  form isteyenler (İş Emri, Saha Okuma) yeni `size="xl"` (≈ 46rem). Gerekçe: sahibinin
  geri bildirimi ("alttan açılma yerine sağdan açılsın"); masaüstünde alttan panel
  listeyi örter, sağdan panel listeyi bağlam olarak görünür bırakır.
- **Vadesi Geçmiş Alacak kartı**: tek büyük tutar + "90 günü aşan" tehlike satırı + en
  eski borçlu + yığılı yaş çubuğu + dört hücre; iki eylem ("Listeyi Aç", "Bugün
  Aranacaklar"). Halka ve küre denemeleri reddedildi.
- **Aynı sayfa içi bağlantı** (Pano "Haritayı Aç"): adres parametresi aynı kalınca
  effect tetiklenmiyordu; artık `jumpTo(id)`: yumuşak kaydırma + odak + `kz-flash`.
- **Saha Okuma**: sıradaki durak vurgulu (halka + birincil buton), panelde durak özeti
  (son okuma, çarpan, beklenen tüketim, son 6 dönem), her alanda "Önceki" ipucu, büyük
  fotoğraf bölgesi.
- **Şebeke ve Trafo**: `CartoMap` (zoom 30), bölge dolgusu ortalama yük, trafo simgesi
  tepe yük. Tedarikçi ayrıntısının sol sütununa `SupplierProfile` (sözleşme süresi,
  seçim ve gerilim dağılımı, abone türü) sağ-sol dengesi için.
- **`record-list`**: meta ile durum iki sütunlu ızgarada; uzun meta durumu alt satırda
  sola itmiyor (check:align bulgusu). `policy-checks` satırı ızgara: etiket ezilmiyor.

### Portal Gezintisi: Kırpılan İkinci Parçalar, Grafik Etiketleri, ₺ Glifi, Yükleme Ekranı (2026-11-26)

- **Tek satırlı tabloda ikinci parça**: ölçüm (1440 px) 140 parçanın 40 px'in altına
  kırpıldığını gösterdi ("B", "Ev…", "C-1…"). Kural genişletilmedi (tam genişlik tabloyu
  180-370 px taşırıyordu); onun yerine sayfa sayfa **eleme**: ana metnin zaten taşıdığı ya da
  ayrıntıda duran ikinci parça kalkar (abone/başvuru no, adres, "Evrak 5/5", "Tahsil edildi",
  zaman dilimi), ekran okuyucuda kalır. Kısa ve vazgeçilmez parça `kz-keep` ile kırpılmaz.
  Sonuç 140 → 0 (Aboneler'de 5 ilçe adı kalıyor). Abone durumu tek rozet: "6 Gecikme",
  "Sayaç Arızalı", "Müdahale Şüphesi". Kişi listesinde (Ayarlar) ad + e-posta iki katlı (`kz-stack`).
- **Grafik x etiketleri** (`line-chart`, `area-chart`): etiket sayısı pencereye değil
  grafiğin genişliğine göre (container query: 4 / 6 / 10); uçtaki etikete komşu 1,5 adım
  uzakta. Ham Veri'de on "16 Kas 08:00" üst üste biniyordu.
- **₺ glifi**: görüntü yazı tipinde ₺ yok, tarayıcı "€/£" gibi çiziyordu. Büyük tutarda simge
  gövde yazı tipinde, rakamla aynı taban çizgisinde (~0,86 em). Kural: görüntü yazı tipiyle
  basılan tutarda para simgesi ayrı span'de.
- **Pano/kanban**: `kanban-board` sütun alt sınırı 13rem (beş sütun 1440'ta sığar); kart
  başlığında ayraç önceki kelimeye yapışık. Kaçak kartı etiketi kısa ad ("Düşük Tüketim").
  Sayaç Stok yan sütunu yalnız 2xl'de.
- **Yükleme ekranı**: Storybook'un tek noktalık çemberi yerine ekran iskeleti + ışık + dolan
  çizgi (`preview-head.html`, saf CSS, sistem renkleri, hareket azaltmaya uyar). Yavaş
  bağlantıda boş tuval "bozuk" gibi okunuyordu.

### Storybook: Okunur Adresler, Testler Yalnız Test Koşusunda, Kenar Çubuğu Şeridi (2026-11-26)

- **Okunur adresler.** `/?path=/story/cover--overview` yerine `/`, `/portal/customers`,
  `/area-chart` (bileşen sayfası), `/area-chart/stacked` (ev/oda). Storybook yönlendiricisi
  yalnız `?path=` anladığı için çeviri tarayıcıda: `.storybook/pretty-url.js` derlemede
  (`scripts/seo-head.mjs`) `<head>`in başına gömülür, açılışta okunur → `?path=`, her gezinmeden
  sonra `?path=` → okunur, geri/ileri tuşunda yakalama evresinde çevirir. `<base href="/">` ve
  `window.PREVIEW_URL` iç adreste dosya ve önizleme çerçevesi kökten yüklensin diye (yoksa
  `/portal/customers/iframe.html` → 404). Vercel: noktasız her yol `index.html`e (rewrite);
  `/showcase`, `/references` gibi eski yönlendirmeler artık doğal adres olduğu için kaldırıldı,
  takma adlar (`/demo`, `/theme`, `/c/<id>`, `/s/<id>/<hikaye>`) yeni adrese yönlenir. Eski
  `?path=` bağlantıları çalışır. Ölçüm: 9 senaryo (kök, derin bağlantı, tıklama, geri, ileri,
  eski bağlantı, bileşen sayfası, sorgu korunur, bilinmeyen yol → `/`).
  Değişti: Storybook yükseltmesinde `scope.PREVIEW_URL` ve `?path=` okuma zamanı yeniden doğrulanmalı.
- **Oynatma betikleri yalnız Vitest'te** (`stories/_lib/testOnly.ts`). Portal ve Pusula'nın
  gezinme testleri arayüzde de oynuyor, ziyaretçi açılışta sayfaların kendi kendine geçtiğini,
  arama kutusunun açılıp yazıldığını görüyordu. Kapsam aynı (945 test); arayüzde yükleme
  ekranından sonra doğrudan bitmiş ekran.
- **Kenar çubuğu şeridi**: "Tümünü Daralt" (seçili grubu da kapatır; `api.collapseAll` 10.6'da
  atıyor, açık grupların butonuna basılır) ve "Kapat" (telefonda çekmece, masaüstünde kenar çubuğu).

### Belge Sayfaları, Kenar Çubuğu Gecikmesi, Envanter, Bölge Sıralaması (2026-11-26)

- **Belge sayfası tekrar etmez**: `Stories includePrimary={false}` (install-block.tsx); ana hikaye
  yalnız üstte. Belgedeki önizlemede `min-h-dvh`/`min-h-screen` geçersiz (preview.css): sayfa
  hikayelerinin altında bir ekran boyu boşluk kalıyordu. Vitrin'de autodocs kaldırıldı (beş grup
  sayfası alt alta ~17.000 px basılıyordu); "Vitrin" doğrudan giriş sayfasını açar.
- **Kenar çubuğu gözatma kapanışı** (`app-shell`): 350 ms gecikme, geri gelinirse açık kalır.
  Açılış 140 ms'de kaldı. Sahibi: "gittiği gibi kapanmasın".
- **Sayaç Stok → Envanter** (menü, sayfa başlığı, liste adı). Kimlik `stock` aynı (adres değişmez).
- **Hedefe Göre Sıralama** (Pano): ince `BarTarget` yerine `RegionRanking`: üç hücreli özet
  (kayıp enerji, en büyük sapma, önlenebilir kayıp) + satır başına sıra, durum yazısı, kalın
  çubuk ve hedef çentiği, oran ve puan farkı, son 6 dönem eğilimi; satırlar kartın yüksekliğini
  paylaşır. Telefonda çubuk ikinci satırda tam genişlik. Kayıp oranında eğilim çizgisi `auto`
  tonla boyanmaz (artış iyi sayılıyordu); hedef üstü bölge birincil, diğerleri sönük.

## Sakin Akış Turu — Portfolyo Dili, On Bir Bileşen, Kapak (2026-11-27)

Kaynak bir kişisel portfolyo sitesi (tek sütun, gri tonlu, sakin). Sahibinin isteğiyle kaynağın
adı depoya yazılmaz; tur adı "Sakin Akış". Alınan şey yalnız dil ve davranış: kod, metin,
görsel, font ve imleç alınmadı, hepsi token'la sıfırdan yazıldı.

- **Yeni yön `sakin-akis`** (`design-directions.md`): portfolyo, ekip sayfası, lab vitrini,
  kütüphane kapağı. Hiyerarşi boyla değil TONLA (güçlü / soluk); başlık gövdeyle aynı boyda.
  Sahibi bu dili tasarım, geliştirme ve agentic işlerde de referans istiyor: uiux, frontend,
  design-reviewer ve agentic-ui rol tanımlarına satır eklendi.
- **Ölçülen hareket** (kaynakta sayıyla okundu, bileşenlere işlendi): medya ekranın %98'inden
  %42'sine yükselirken opacity .34→1, blur 8→0 px, y 18→0, scale 1.012→1 (`scroll-focus`);
  sekme içeriği 480 ms, 2 px buğu, 6 px kayma, 80 ms gecikme; lightbox kartı .97 + 8 px'ten
  yükselir; beğeni kalbi .82 → 1.18 → 1.04; araç çubuğu dy > 6 ve y > 80'de saklanır. Ortak
  eğri `cubic-bezier(.22,1,.36,1)` zaten `--ease-brand`.
- **Strateji dersleri**: müşteri listesi logo duvarı değil altı çizili düz metin bağlantılar;
  "Güncellendi <tarih>" satırı tazelik sinyali (gerçek tarih, uydurulmaz); vaka kartında
  doğrulanabilir sayı ("316 PR · 997 commit"); video yalnız görünümdeyken ve SESSİZ oynar.
- **Alınmayanlar**: özel imleç (işlevsiz süs, frekans kapısını geçmez), lisanslı/deneme
  fontları (yerine `product` preset'i), kaynağın görselleri ve metni.
- **Kapak**: Sergi kahramanı Sakin Akış diline geçti (`profile-intro` + sekmeler + gerçek
  bileşenlerden akış). Sergi silinmedi, "Kapak/Sergi" hikayesinde duruyor.
- **İleride**: sahibi bütün örnek sayfaları (Pusula, Portal, landing) bu dile taşımayı
  düşünüyor; sayfa elden geçirilirken `sakin-akis` yönü önerilir, sayfanın kimliği sorulmadan
  silinmez.

### Değişti (2026-11-27): Kapsamlı analiz, ürün ekranı sahneleri, dört bileşen

- Kaynağın akışındaki 117 kare tek tek incelendi (98 ürün ekranı); ölçülen ritim (punto,
  yarıçap, ölçü, hareket tablosu) ve "ürün ekranı dili" `sakin-akis` yönüne işlendi.
- Sahibinin geri bildirimi: Kapak'ın sekmeleri eski Sergi dilinde kalmıştı (dev başlık, yoğun
  kart) ve akış kareleri "eksik" duruyordu. Sekmeler satır listesi ve Lab çerçevesine geçti;
  akış kareleri gerçek bileşenlerle kurulmuş, kendi kendine oynayan ürün ekranları oldu
  (`shot-card fit`: sabit tasarım genişliği kuyuya ölçeklenir).
- Yeni: `status-icon` (şekil durumu söyler), `phase-checklist` (bağımlılıkla açılan işler),
  `approval-card` (ajanın insan onayı anı), `tool-policy-list` (araç başına İzin Ver/Sor/Otomatik).
- Kapak oynatma betiği yalnız test koşusunda: arayüzde sekme kendi kendine değişmiyor.
- Sıradaki adaylar (analizden, sahibinin onayıyla): `chat-composer` öneri çipleri + dock +
  @-bahsetme, grafik başlığı yargı cümlesi + olay işaretleri, `metric-tabs`, `selection-toolbar`.

### Değişti (2026-11-27): Büyük kahraman, Portal Sakin Akış'a geçti

- Sahibi: "bir kahraman için çok sade, küçük; ekranı rahat göremiyoruz." Kapak kahramanı büyüdü:
  ortalı iki tonlu dev başlık ("Tek Kimlik" / soluk "On Palet ve İki Tema"), okunur gövde,
  büyük koyu eylem, dosyalardan sayılan dört büyük sayı ve altında GENİŞ vitrin (ürün ekranı
  ~%95 boyutunda, yüzen onay şeridi ve durum bildirimi). Akış kartları 64 rem'e genişledi.
  Sakin dil korundu: nötr palet, tonla hiyerarşi; büyüyen yalnız ölçek.
- Portal: ortak parçalarda (PageHead, Panel, CARD, MetricStrip, Metric, PageHero) 500 ağırlık,
  gölge yerine kıl halka, başlık altı çizgisiz; `kuzeyova.css` → içerik gri kuyu, sayfa kartları
  16 px, birincil eylem koyu hap (palet rengi yalnız bilgi taşıdığı yerde), sayfa girişi
  480 ms buğu. Sayfaların yapısı ve verisi aynı.

### Değişti (2026-12-22): Uygulamada birincil buton yine vurgu renginde

- Sahibi: "talepleri gör butonu siyah olmasın." 17 Kasım'da verilen karar ("Mürekkep buton
  kalktı") bu turda sessizce geri alınmıştı. `pusula.css` ve `kuzeyova.css` birincil eylemi
  artık `--primary` ile çizer; hap biçimi kaldı. Koyu hap yalnız kişisel sayfa dilinde.
- Aynı ret: satır sonundaki dolu turuncu hap ve her satırda aynı durağı gösteren adım çubuğu.
  Gecikme kartı artık tek metin söyler ("4 gün gecikti", altında söz tarihi).

### Storybook düzen koruması (2026-11-27)

- Sahibi: "değişik bir edit moduna giriyoruz, çok kötü, çıkmak zor." Neden: Storybook'un tek harf
  düzen kısayolları (F tam ekran, S kenar çubuğu, A panel, T araç çubuğu, D panel yönü) odak
  kenar çubuğundayken yanlışlıkla tetikleniyor ve düzen tarayıcıda saklandığı için yenilemede sürüyordu.
- `enableShortcuts: false`; `manager.ts` → `layout-guard`: her açılışta varsayılan düzen, düzen
  değişince sol altta "Düzeni Sıfırla" (Esc de aynı), panel sıfırlamadan önceki halinde kalır.
  SB 10.6'da `api.getState` yok: araç çubuğu `section.sb-bar` varlığıyla okunur (yükseltmede doğrula).

### CI kırmızısı: Storybook Tests (2026-11-27)

- Sakin Akış turundan beri main'de "Storybook Tests" işi kırmızıydı (11 test). Yerelde
  koşturulmamıştı: bulut kabında Storybook'un Playwright sürümüne uyan tarayıcı yok sanıldı;
  `vitest.config.ts` zaten `SB_CHROMIUM=/opt/pw-browsers/chromium` kaçışını veriyordu.
  Ders: main'e göndermeden önce `SB_CHROMIUM=... npm run test:stories` (ya da `ci:local -- --tests`).
- Düzeltmeler: aria-hidden kapta odaklanabilir buton (`inert`); gri kuyu zemininde soluk metin
  ve yarı saydam durum yıkaması 4,5:1 altına düşüyordu (Portal'da `--text-muted` bir ton koyu,
  yıkamalar opak); görünen metin erişilebilir adda yoktu (`shot-card` büyütme butonu sahnenin
  üstünde boş katman, `ruler-toc` ve `profile-intro` adı görünen metinden); `demo-frame`
  figure adı `aria-labelledby`; `media-lightbox` Escape'i kendisi de dinler (sentetik olay
  yerel dialog'u kapatmaz).

## Manzara Turu — Sahnede Ürün, Altı Kahraman, On Bir Bileşen (2026-11-28)

Kaynak: kullanıcının paylaştığı sekiz tanıtım sitesi ekran görüntüsü (adresler ve adlar
depoya yazılmaz; tur adı "Manzara"). Yöntem `/harvest`; yalnız yapı ve davranış. Kod,
metin, logo, fotoğraf, klasik resim ve marka alınmadı.

- **Ortak payda:** ürün arayüzü bir MANZARANIN içinde sergilenir (boyalı vadi, çayır,
  bulut, dağ); başlık ya serif ve büyük (afiş ciddiyeti) ya da çok sıkı grotesk; ilk
  ekranda ürün DENENİR (sorgu şeridi, niyet çubuğu); sayfa ince cetvel çizgileriyle
  çerçevelenir; özellik kartlarının içinde küçük canlı demolar (klasör açılır, durum
  değişir, belge alana dönüşür). `sergi` yönünün devamı sayıldı, yeni yön açılmadı
  (`design-directions.md` → `sergi` → "Manzara ekleri").
- **Fotoğraf yerine illüstrasyon:** referansların hepsi fotoğraf ya da yağlı boya
  kullanıyordu. Depoya üçüncü taraf görseli girmez; `wallpaper`a dört SVG sahne eklendi
  (`valley` sulu boya vadi: türbülansla oynatılmış kenarlar + gölde kırpılmış yansıma;
  `meadow` çayır: 520 tohumlu ot çizgisi; `clouds` bulut denizi: üst yarı boş, metin
  oraya; `summit` zirvede akşam). Yarım ton sanat görsel dosyası değil MASKE:
  `.halftone-art` (nokta deseni × solma, `mask-composite: intersect`), renk
  illüstrasyondan gelir. Proje gerçek fotoğrafını koyarsa aynı sınıf onu da basar.
- **Serif yalnız kahramanda:** landing'e Instrument Serif `preload: false` ile eklendi
  (`--font-serif-face`, `.hero-serif`); seçili olmayan kahramanda dosya inmez. Punto
  ölçeğinin `hero` basamağı (4.5rem) serif yüzde küçük kalıyordu: `.hero-serif-xl`
  (en çok 6.5rem), punto sınıfıyla birlikte kullanılmaz (utilities katmanı ezer).
- **Altı yeni kahraman** (landing, on dokuz düzen): `gallery`, `framed`, `prompt`,
  `vista`, `flow`, `devices`. Sahne verileri `heroScenes` (düz veri: sunucudan istemci
  bileşenine geçer; ikonlar kahraman dosyasında ada göre eşlenir).
- **Sunucudan düz props:** yeni istemci bileşenlerinde fonksiyon prop'u isteğe bağlı;
  `query-demo` istek şablonu (`"{input}"`, `"{preset}"`) alır, `prompt-bar` `onSubmit`
  yoksa yerel form gönderir, ikonlar ReactNode. Ders: kahramanda kullanılacak her istemci
  bileşeni sunucu bileşeninden çağrılabilir olmalı.
- **Kural:** bir sayfada en çok iki manzara zemini (kahraman + bir bölüm). Kartlar
  görselin boş alanına oturur, özneyle (güneş, zirve) çakışmaz. Görsel üstü metin sabit
  açık + maskeli örtü (`vista-scrim`); iki temada kontrast aynı.
  **Değişti (26 Aralık 2026):** `vista` baştan çizildi: eşit üçgenler ve iki cam kart yerine tek zirve, gökte
  başlık, koyu zeminde açıklama ve eylemler. Saat seçici dört radyo butonu + `:has()`, JavaScript yok; örtü kalktı.
- **Alınmayanlar:** klasik resim figürleri ve sütunlar (telifli/üçüncü taraf görsel;
  yerine manzara + yarım ton), sürüklenen el imleci (oyuncak hareket, frekans kapısı),
  "5000+ işletme" türü doğrulanamayan sayı, gerçek marka logoları (yerine kurgu kelime
  işaretli çizgili hücreler), tarih seçici şeridi (zaten `date-calendar` var), kanban
  sürükleme demosu (`kanban-board` var; sahne olarak gerekirse oradan).

## Ufuk Degradeleri ve Bileşen Belgesinde Kurulum Rehberi (2026-11-30)

**Karar 1 — Ufuk degradeleri (`bg-horizon-*`).** Sekiz gökyüzü tonu
(Gündoğumu, Gece Yarısı, Faraday, Alacakaranlık, Fiyort, Lavanta, Kumul,
Derin Deniz) tema katmanına eklendi: `--horizon-<ad>` değişkeni,
`bg-horizon-<ad>` sınıfı, `horizons` JS aynası; metin rengi
`text-horizon-light` / `text-horizon-dark`. Üç dosyada aynı (paket
`theme.css`, iki şablonun `globals.css`i), `tests/contract.test.ts` eşitliği
ve üst şeridin (0–12 %) AA oranını ölçer.

**Gerekçe.** Kullanıcı ekran görüntüsüyle (Sunrise, Midnight, Faraday
kartları) bu tonları istedi. Geniş kahraman ve kapak zemininde palet
degradesi fazla doygun; atmosfer degradesi sakin ve paletten bağımsız.

**Sınır.** Kimlik degradesi değildir: "degrade yalnız üç yerde ve tek renk
ailesi" kuralı (rules/design-tokens.md) birincil eylem, marka karosu ve
display başlık içindir, ufuk zemini onların yerini almaz. Ufuk zemini temayla
dönmez; bu yüzden metin `text-strong` değil `text-horizon-*`. Metin yalnız
üst şeritte, açık uçta metin yok.

**Karar 2 — Bileşen belgesinde "Kurulum ve Kullanım".** Her bileşen
belgesi (Storybook docs sayfası, `storybook/.storybook/install-block.tsx`)
başlığın altında "Projeye Al" özeti (shadcn / dev-starter / Claude Code
sekmeli tek komut; Kaynak Kodu, Ham Dosya, Kayıt JSON, belge bağlantısı) ve
prop tablosunun altında üç sekmeli rehber taşır: Yapay Zeka (`/snippet` +
herhangi bir ajana yapıştırılacak bileşene özel görev metni + kontrol
listesi), Komutla, Elle (bütün dosyalar bağımlılık sırasıyla, içerik
`/r/<ad>.json`dan; yayındaki kaynakla aynı). Altında içe aktarma satırı
(kayıttaki yeni `exports` alanından) ve örnek sayfa. Başlangıç sayfasına
"Başka Projeye Ekleme" (beş yol) eklendi; belgeye sağda "Bu Sayfada"
içindekiler (`docs.toc`).

**Gerekçe.** Kullanıcı her bileşenin altında nasıl eklenip kullanıldığının
"çok detaylı ve kolay" anlatılmasını, agentic ve elle ekleme yollarının
ayrı ayrı yazılmasını istedi. Veri elle yazılmaz: hepsi `registry.json`dan.

**Karar 3 — Degrade paletleri (`bg-gradient-*`, aynı gün).** Kullanıcı
yirmilik bir degrade palet serisinin on dört kartını görsel olarak gönderdi
("gradient color palettes olarak kullanabilelim, skill dosyalarımız da
kullanabilsin"). On dördü gönderilen duraklarla, eksik altı numara (03 Golden
Hour, 05 Forest Mist, 06 Lavender Fields, 07 Arctic Ice, 10 Desert Dune, 12
Neon Lime) aynı dilde tasarlanarak eklendi. Adlar özgün kartlardaki gibi
İngilizce, ruh hali etiketleri Türkçe. Metin rengi kartlardaki gibi göze göre
değil ölçümle seçildi: başlık orta durakta ≥ 3:1 (büyük metin), künye uçta
≥ 4.5:1; Mango Tango'da beyaz başlık 2,3:1 kaldığı için koyu.
Ufuk degradeleriyle ilişki: ufuk sekiz sakin gökyüzü zemini, degrade paletleri
ruh haline göre yirmi zemin; ikisi de kimlik degradesi değil. Ajanlar seçimi
`knowledge/gradient-palettes.md`den yapar.

**Karar 4 — Kurulum anlatısının görsel dili (aynı gün).** Kullanıcı ilk sürümü
"çok sade, sağ sol dengeli olacak diye saçma durmuş" buldu: üç eşit kartta kod
alta yaslanıyor, ortada boşluk kalıyordu. Yeni dil: yol kartları (ufuk degradeli
ikon karosu, süre, rozet), zaman çizelgesi (metin solda, kod sağda; kart yok,
yükseklik içerikten), ufuk bantlı bölüm başı. Parçalar
`storybook/stories/_lib/install-ui.tsx`te; bileşen belgesi ve Başlangıç aynı
parçaları kullanır.


## Açık Karo Projesi Dersleri ve Nötr Masa Turu (2026-12-05)

**Bağlam.** Gıda lojistiği tanıtım sitesi ve yönetim paneli (`knowledge/themes/taybot.md`) yayına
çıktı. Kullanıcı projeden öğrenilenlerin ekosisteme işlenmesini, beğendiği bir iş uygulaması
dilinin (panel, yan panel, komut penceresi, giriş ekranı) örnek sayfa olarak eklenmesini ve yeni
projelerde ajanın "projenin tipine ve mantığına göre kendisi karar vererek" tasarıma başlamasını
istedi.

**Karar 1 — Yön kendiliğinden önerilir.** Strategist matris cevaplarını fikirden kendisi çıkarır,
üç adaydan birini Önerilen diye işaretler; kullanıcı "sen seç" derse onunla ilerler. Seçim hâlâ
kullanıcının elinde; değişen, ajanın boş soru sormaması ve bir öneriyle gelmesi
(`design-directions.md` → "Kendiliğinden karar", `agents/strategist-agent.md` § 3b).

**Karar 2 — On dördüncü yön `notr-masa`.** `veri-yogun` tabloyu ve hızı, `notr-masa` kayıt
ayrıntısını ve sakinliği öne alır; ikisi ayrı tutuldu çünkü kabuk ve popup dilleri farklı. Site ve
paneli birlikte olan projede panel düzeni `overrides` ile bu yönden alınabilir.

**Karar 3 — Örnek sayfa proje adı taşımaz.** Storybook → Örnek/Kayıt Masası uydurma verili genel
bir sözleşme ve müşteri çalışma alanıdır; yalnız öneri olarak durur. Kullanıcı kendi projesinin
adının örnek sayfada geçmesini istemedi.

**Karar 4 — Buton rolleri ve telefon üst çubuğu yazılı karar.** `docs/DESIGN.md` on alanın yanına
bu ikisini de yazar (`mistakes.md` #132, #133). Gerekçe: ikisini de site sahibi fark etti, denetim
yakalamadı.

**Karar 5 — Duyarlılık taraması betik oldu.** Oturumda elle yazılan tarayıcı
`scripts/responsive-scan.mjs` olarak depoya girdi; `design-reviewer`, `/review-ui` ve yayın
kontrol listesi onu çağırır. health-check'e bağlanmadı: çalışan site ve tarayıcı ister.

**Alınmayan.** Referans ürünün kodu, metni, logosu, ekran görüntüsü; ürünün adı ve adresi. Canlı
projenin yönetim paneli bu dile çevrilmedi (kullanıcı kararı bekliyor).

## Canlı Karo Turu — On Yedi Bileşen ve Ajanın Okuduğu Katalog (2026-12-05)

Kaynak: kullanıcının paylaştığı hareketli bileşen kütüphanesi sitesi (ad ve adres depoya
yazılmaz; tur adı "Canlı Karo"). Yöntem `/harvest`; yalnız yapı ve davranış. Kod, metin,
logo, ses ve görsel alınmadı.

- **Ortak payda:** ana sayfanın gövdesi bir ızgara; her karo gerçek bileşenin kendisi ve
  ÇALIŞIR (sürüklenir, basılır, yazılır). Üstte "Üzerine Gel · Bas · Sürükle · Yaz · Yükleniyor"
  süzgeci. Anlatı ekran görüntüsüyle değil, denetimle yapılır. Bizim Storybook'umuzdaki
  "Her Şey Bir Arada" aynı fikirdir; yeni yön açılmadı.
- **Fark envanteri:** sitenin 237 bileşeninin çoğu bizde karşılıklı (sekmeler, anahtar,
  açılır menü, komut penceresi, araç onayı, kod bloğu…). Eksik olan on yedi davranış yazıldı:
  `sortable-list`, `stateful-button`, `slide-confirm`, `magnetic`, `tilt-card`,
  `wheel-picker`, `multi-select`, `swipe-row`, `feedback-widget`, `burst`,
  `candlestick-chart`, `treemap-chart`, `uptime-bar`, `citations`, `context-meter`,
  `file-diff`, `voice-note`. Hepsi kit uygun (yalnız `react`, `motion/react`, lucide).
- **Ajanın okuduğu katalog:** kaynak her bileşeni düz metin bir dizinde (`llms.txt`)
  "ne zaman" cümlesiyle listeliyordu; kodlama ajanı tek dosyadan seçim yapıp kurulum adresine
  gidiyor. Bizde aynı bilgi README tablolarında ve `registry.json`da vardı ama ajan için tek
  dosya yoktu. `scripts/build-ui-registry.mjs` artık `storybook/public/llms.txt`yi de üretir
  (`verify:registry` onu da denetler); yayınlanan Storybook'ta `/llms.txt` adresinde durur.
- **Şablonla örtüşme:** `magnetic` ve `tilt-card`ın landing şablonunda kancalı karşılıkları
  var (`templates/landing/components/motion/`). Kütüphane sürümleri bağımsız tutuldu çünkü
  kit kopyası şablonun kancalarına dayanamaz; şablon dokunulmadı.
- **Sınırlar:** `magnetic` sayfada tek asıl eylemde; `tilt-card` en çok 8°; `burst` yalnız
  gerçek başarı anında ve hareket azaltmada hiç çizmez; `voice-note` mikrofona kendisi
  erişmez (kaydı uygulama yönetir); `file-diff` sözdizimi renklendirmez.
- **Alınmayanlar:** kumar oyunları, emir defteri ve likidite grafikleri (alanımız dışı),
  48 parçalık ses kiti (süs; varsayılanı kapalı olmalıydı), QR (ayrı kodlayıcı ister),
  beğen/kaydet/oy türü mikro butonlar (`like-button` deseni karşılıyor), uçak koltuk haritası
  ve kripto takası (tek alan bloğu), sponsor şeridi ve "200 bin geliştirici" türü sayı
  (doğrulanamaz).

## Kişisel Hafıza, Eval ve Gece Önerisi (2026-12-07)

**Karar:** Ekosistemin "neyi nasıl yaparız" bilgisinin yanına "Ahmet kim, neyi
beğenir, neye sormadan karar verilir" bilgisi ve ajanların işini ölçen sınav eklendi.

- **`machine/brain/`**: `me.md` (kim, nasıl çalışır, karar yetkisi: sormadan / sor),
  `voice.md` (sevilen ve reddedilen gerçek örnekler), `taste.md` (sevilen 5, nefret
  edilen 5, her zaman, asla, çıta, ret günlüğü), `facts.md` (projeler, kalıcı yayın
  izinleri). İlk üçü `machine/CLAUDE.md`den `@` ile her oturumda içe aktarılır; facts
  istek üzerine okunur. Her biri en çok 80 satır (health-check).
  **Neden:** Tercihler dağınıktı: Title Case ve çeviri kokusu global CLAUDE.md'de,
  buton rolleri mistakes #132-133'te, marka kimliğini koruma ve tek commit gibi
  istekler yalnız Claude Code hafızasında (o depoya bağlı oturumlarda görünür,
  başka projede değil). Kullanıcı aynı şeyi projeden projeye yeniden söylüyordu.
  **Neden içe aktarma, CLAUDE.md'ye yazmak değil:** global dosyanın 200 satır
  tavanı korunur ve ret günlüğü büyüdükçe kural dosyasını şişirmez.
- **Ret günlüğü onay istisnası**: kullanıcının kendi sözüyle verdiği ret tek satır
  olarak aynı turda yazılır (`rules/self-improvement.md` → Onay İlkesi).
- **Gece incelemesi** — Değişti: `self-improvement.md` "otomatik gece dersi
  çıkarma yanlış" diyordu ve hâlâ öyle. `/retro gece` yalnız
  `knowledge/proposed/<tarih>.md` taslağı yazar, gerçek dosyaya dokunmaz; sabah
  onaylanan girer. Model öz-değerlendirmesinin yanlılığına karşı koruma aynı kalır.
- **`knowledge/inbox.md`**: gün içi not ve can sıkıntısı listesi; `/retro inbox` dağıtır.
- **`evals/` + `/eval` + `scripts/eval-check.mjs`**: cevabı bilinen örnekler, betik
  kontrolü, farklı modelden GEÇTİ/KALDI hakemi, saklı örnekler. İlk eval
  `content-editor` (8 + 3 örnek). `iyilestir` kipi yalnız `eval.json → target`
  dosyasını, puan arttıysa commit ederek değiştirir; örnekler ve hakem kilitli.
  **Neden:** ajan ve skill değişiklikleri hisle değerlendiriliyordu; bir değişikliğin
  işi iyileştirip iyileştirmediği bilinmiyordu. health-check yalnız yapıyı ve
  hook davranışını ölçüyor, çıktının kalitesini değil.
  **Neden betik + hakem:** betik ucuz ve kesin olanı (yasak kalıp, sayı korunumu)
  yakalar ve öz-sınamayla kendisi de sınanır (harika cevap geçer, kirli girdi takılır);
  hakem gerisini. 1-5 puan seçilmedi: neyi düzelteceğini söylemiyor.
- **Görev Tanımı** `kacin` (denenip olmayan, bilinen hata) ve `sina` (teslim
  öncesi doğrulama) alanlarını aldı; **devir notu** ROUTEMAP → Notlar'a
  (`rules/routemap-discipline.md`); **skill yazımı** kuralları
  `.claude/rules/orchestration.md`ye.
- **Alınmayanlar:** `people/` (tek kişilik çalışma), sabah e-posta özeti (ekosistemin
  işi değil; kullanıcı isterse zamanlanmış görev), paralel ajan için ayrı yönetici
  (dalga planı ve `gate` zaten karşılıyor), farklı firmadan hakem zorunluluğu
  (erişim yoksa farklı model + kör karşılaştırma).
- **Gizlilik:** depo herkese açık; `brain/`a yalnız zaten açık iş bilgisi yazılır.
- **Terim açıklaması** (2026-12-07, ilk eval'in bulgusu, kullanıcı onayı): yerleşmemiş terimin
  kısa açıklaması yalnız blog ve rehberde, ilk geçişte ve kesinse eklenir; düzeltme notu,
  değişiklik kaydı ve arayüz metninde eklenmez. Rol dosyası, sınavın görev metni ve hakem
  aynı anda güncellendi; hakem değiştiği için puan tabanı yeniden alındı.
- **Gece → haftalık** (Değişti, 2026-12-07, kullanıcının isteği: "günlük iyileştirme çok
  iddialı"): `/retro gece` yerine `/retro hafta`. Kapsam sabit 7 gün değil, son turun
  tarihinden bugüne (kullanıcı: "bir hafta boyunca o repoda işlem yapmayabiliriz, son
  yapıldığı tarihten itibaren tarasın"). Zamanlanmış görev kurulmadı: oturumlar kullanıcının
  bilgisayarında, bulut görevi onları göremez. Yerine `session-brief` hook'u oturum başında
  hatırlatır: onay bekleyen öneri varsa ya da son turdan 7+ gün geçip o günden beri commit
  ya da gelen kutusu notu varsa. İş yoksa susar; tur kendiliğinden başlamaz.
- **Onay beklemez** (Değişti, 2026-12-15, kullanıcının isteği: "iş söylediğimde otomatik
  iyileştirme turunu yapsın sonrasında işi devam ettirsin beni bekleme"): uyarı gelince
  kullanıcının ilk işinden önce tur koşar, öneriler uygulanır, sonra işe dönülür. Silme,
  başka depo ve kanıtsız öneri yine onay ister (`rules/self-improvement.md` → Haftalık Tur).
  Hook metni ve testi buna göre değişti.

## Renk Ölçüsü (2026-12-09)

- **Alındı:** `guides/00` § 5 (çoğu yüzey nötr, tek tıklanabilir renk, gri ton testi,
  aile basamağı, beş durum, rengi yerinde yargılama, renkli gölge, koyu temada sakinleşen
  parlak ton); `scan:responsive` → `GRI-TON` + `--grayscale`; `slop-scan` kural 27.
  **Neden:** palet seçimi ve kontrast ölçülüyordu, rengin NE KADAR ve NEREDE kullanıldığı
  ölçülmüyordu. Gri ton eşiği 2:1: nötr ikincil butonlar ve koyu birincil eylemler yanlış
  alarm vermesin diye yalnız renkli dolgu ölçülür.
- **Alınmadı:** numaralı 10 basamaklı (50-900) ölçek: palet bloğundaki rol adlı aile
  (`primary`, `-hover`, `-soft`, `-wash`, `-ink`, `on-primary`) her durumu karşılıyor,
  numara "hangisi" sorusunu her bileşende yeniden açar. Renkli sistem nötrleri: nötrler
  saf gri kalır (board kararı); sıcaklık gerekiyorsa palet bloğunun zemin/metin eğilimiyle.

## Marka Özü (2026-12-09)

- **Alındı:** marka cümlesi, söylenebilen simge, rakip renk haritası, dört hazır kalıp,
  kör test (`guides/00` § 6; kickoff şablonu, strategist, `/review-ui`, yayın listesi).
  **Neden:** ekosistem palet ve yön seçiyordu ama projeyi ÖTEKİLERDEN ayıran bir öz
  istemiyordu; ilk ekran başlığı ve `icon.svg` gerekçesiz kalıyordu.
- **Alınmadı (şimdilik):** logo, marka panosu ve 15 sayfalık kılavuz PDF'i üreten ayrı
  bir `/brand` skill'i. Skill yazım kuralı (`.claude/rules/orchestration.md` → Skill
  Yazımı) boş sayfadan skill yazdırmıyor: iş önce bir projede kullanıcıyla yapılır, doğru
  olunca skill'e çevrilir. Aday olarak duruyor; ilk gerçek marka işinden sonra yazılır.
  Ayrıca "sloganı ızgaralı sayfa" kılavuzu tek geliştiricinin ürünlerinde yükten çok
  süs; gereken kısım (cümle, simge, renk, kör test) KICKOFF'a sığıyor.

## Işıltı Turu — Degrade Ailesi, Gece Stüdyosu Yönü, Altı Bileşen (2026-12-10)

Kaynak: kullanıcının paylaştığı beş degrade afişi, iki tanıtım sayfası görüntüsü ve
bir mobil uygulama stüdyosunun sitesi (adlar ve adresler depoya yazılmaz; site Playwright
ile 1440/390'da ölçüldü).

- **Alındı — `bg-sheen-*` (beş ışıltı degradesi):** yirmi doğrusal paletin yerine değil
  yanına ayrı aile. Doğrusal beş durak "şerit" okunuyor; afişlerdeki etki ışığın bir
  köşeden gelmesi ve kenarında ince bir kıvrım çizgisi. Dört katmanlı CSS (`radial-gradient`
  ile ışık gövdesi + aynı elipsin kenarında %40 opak ince halka + karşı köşe dibi + doğrusal
  taban), görsel dosya yok. Başlık sol altta, künye sol üstte; kontrast `contract.test.ts`
  ilgili DURAK üzerinde ölçüyor (ağ degradesinde piksel ölçümü vitest'te yok; tasarım o
  köşeye o durağı koyar, Storybook'ta ekran görüntüsüyle bakıldı). Renk değerleri kaynak
  afişlerden; adlar bizim (Kor Akşamı, Sis Sabahı, Lagün Işıltısı, Nane Esintisi, Pastel Şafak).
- **Alındı — `gece-studyo` yönü:** koyu zemin, tek vurgu rengi bütün asıl eylemlerde,
  grotesk + serif italik iki satırlı bölüm başlığı, gerçek iş kanıtı (vaka kartı, mağaza
  puanı). Mevcut yönlerin hiçbiri "ürün yapan ekip kendini satıyor" işini karşılamıyordu
  (`sakin-akis` kişisel ve açık, `fintek-keskin` ürünün kendisi).
- **Alındı — bileşenler:** `eclipse-horizon` (gezegen ufku kahraman zemini), `flank-showcase`
  (merkez görselin iki yanında kart sütunları), `case-study-card` (+ `FannedShots`),
  `iso-grid` (izometrik karo ağı), `showcase-strip` (degrade panelli ürün vitrini),
  `swatch-list` (+ `PalettePoster`). Hepsi token'la sıfırdan; kaynakların kodu okunmadı.
- **Zaten vardı (dokunulmadı):** duyuru hapı (`announcement`), ikon şeridi (`marquee`),
  serif italik vurgu (`tone-text`, `blur-in`), sayı şeridi (`stat-strip`), bölüm künyesi
  (`section-heading`), kalem şeridi vurgusu (`head-mark highlight`), avatar yığını
  (`AvatarGroup`), güvence satırı (`trust-line`), yatay adım sekmeleri (`step-tabs`),
  SSS (`accordion`), alt bilgi (`site-footer`), telefon çerçevesi (`device-frame`).
- **Alınmadı:** son tarihli teklif bandının GERİ SAYIM biçimi (gerçek tarih yazılabilir,
  sayaç kıtlık baskısıdır; `guides/08`); doğrulanamayan "100+ uygulama" türü sayılar
  (örnek sayfada "ÖRNEK" künyeli); fotoğraf zeminli ekip kartı (stok fotoğraf yasağı;
  ekip için `profile-intro`/`avatar`); kenarlardaki pembe tüylü doku (tek ekranlık süs,
  frekans kapısından geçmedi); kahraman başlığında serif (yalnız bölüm başlığının ikinci
  satırı ve alıntıda kalır, aksi halde her yer "dergi" olur).
- **Araç notu:** stüdyo sitesinin ilk Playwright yüklemesi vekil sunucuda "upstream request
  failed" ile boş döndü, ikinci denemede tam geldi. `/harvest` adım 1'e "başlık ve h1
  listesi boşsa bir kez yeniden dene" eklendi.

## Ajan Panosu Turu — Ajan Ekranının Dört Parçası (2026-12-15)

Kaynak: kullanıcının paylaştığı, panel ve ajan arayüzleri için React bileşen kütüphanesi
sitesi (ad ve adres depoya yazılmaz). Açılış sayfası ve yedi bileşen sayfası Playwright ile
1440/390'da ölçüldü; keyframe adları ve süreleri okundu, kod okunmadı.

- **Alındı — dört bileşen:** `search-trail` (ajan araştırırken nereye baktı: sorgu, nerede,
  sonuç sayısı, üst üste binen site işaretleri, süren satırda parıltı ve süre),
  `usage-limits` (planın 5 saatlik / haftalık pencereleri, sıfırlanma zamanı, %80 / %100
  eşik), `attachment-tray` (yazma kutusunun üstünde 56 px ek karoları, yüklenirken kenarında
  çizilen halka ve köşede yüzde, bitince aynı köşede kaldır), `generation-frame` (nokta
  ızgarasında dalga + geri sayım, görsel ortadan dışa maskeyle açılır). Dördü de bizde
  karşılığı olmayan ajan ekranı parçaları; `tool-call` tek çağrıyı, `citations` yanıttaki
  kaynağı, `context-meter` tek sohbetin bağlamını gösteriyordu.
- **İyileştirme — `chat-composer`:** `busy` (ajan çalışırken çerçevede dolaşan ışık,
  `border-beam` ile; yeni bileşen açılmadı) ve `attachments` yuvası. Kaynakta ışık
  yanardöner çok renkliydi; bizde tek renk ailesi (degrade disiplini).
- **Site işareti favicon değil harf:** dış görsel indirmek gizlilik ve hız maliyeti; alan
  adının ilk harfi beyaz pulda, rengi alan adından türetilir. İlk denemede harf renkli
  dolgunun üstünde beyazdı, açık grafik renklerinde okunmadı; pul beyaza, harf renge döndü.
- **Strateji dersleri (kaynağın satış biçimi):** ücretsiz katman açık depoda ve kopyala-al
  kurulum; ajan MCP ile kurar ("bu bileşenle giriş sayfası kur" örnek istemi); tek seferlik
  ödeme, "ömür boyu" ve "1 yıl güncelleme" ayrımı, ekip planında koltuk kaydırıcısı. Bizde
  karşılığı `shadcn` kayıt adresi ve `llms.txt`; MCP ile kurulum desen notu olarak
  `knowledge/patterns.md`e yazıldı, şimdilik araç yazılmadı.
- **Zaten vardı (dokunulmadı):** grafiklerin hepsi (huni, Sankey, radar, halka, ibreli,
  aşama çubukları, alan, karma, ısı haritası, aktivite halkaları), `data-table`,
  `date-calendar`, `app-shell`, `auth-card`, `file-dropzone`, `agent-plan`, `reasoning`,
  `text-shimmer`, `context-meter`, `slot-text`, `palette-switcher`, `announcement`.
- **Alınmadı:** maskotlar ve SSS yanında yüzen logolar (kaynağın kimliği), "En popüler"
  rozetindeki metal parıltı ve simli efekt (frekans kapısı), çoklu ajan şablonu ve tasarım
  tuvali (ürün, bileşen değil).

## Oyun Geliştirme Sistemi (2026-12-11)

**Karar:** Oyun işi için ayrı bir skill paketi (`machine/skills/game-dev/`), bir
komut (`/new-game`), saf TS çekirdek parçalar (`snippets/game/`: sabit adım,
his matematiği, tohumlu rastgelelik; testli), yol kapsamlı kural
(`machine/rules/game.md`) ve web + mobil iskelet (`game-dev/assets/scaffold/`).
Ayrı bir `templates/game` projesi açılmadı: iskelet `nextjs-fullstack`
şablonunun üstüne uygulanır.

**Neden:** Canlı oyunlarımız (sek-sek, Parkizane, Dungeon Mates, Harfiyen,
Mimio, Karalama, ElevenForge) aynı sorunları ayrı ayrı çözdü: sabit adım,
dokunmatik kontrol, skor doğrulama, göç, oyun günü. Yeni oyunda bunlar
sıfırdan yazılıyordu. Skill önce bu çözümlere (`reference/reuse-map.md`)
ve sektöre bakmayı, sonra altı kararı (`docs/GAME.md`) zorunlu tutar.

**Mobil yolu — Capacitor 8 + Next statik dışa aktarım:** aynı kod, iki derleme.
`CAPACITOR_BUILD=1` iken `pageExtensions` `*.web.ts(x)`'i dışlar: API uçları
(`route.web.ts`) ve `proxy.web.ts` mobil pakete girmez. Next 16.5.1 ile
denendi: web derlemesi `/api/score`u ƒ olarak taşır, mobil derleme uyarısız
`out/` üretir. Sonek olmadan dışa aktarım yine geçer ama API ve proxy
modüllerini derler; veritabanı kodu mobil derlemeyi kırabilir. Alternatifler:
React Native/Expo (oyun kodu iki kez yazılır), saf PWA (App Store'a çıkmaz),
Tauri mobil (eklenti ekosistemi daha ince).

**Ayrı şablon yerine iskelet:** `templates/game` bir kilit dosyası, CI işi ve
sağlık kontrolü yükü getirir; oyunların motoru (Canvas 2D, Pixi, Phaser, R3F)
farklı olduğu için tek şablon çoğuna yanlış olurdu.

**Gerçek zamanlı çok oyunculu:** Vercel Functions WebSocket (Fluid compute)
bağlantıyı tek örneğe sabitler ve süre sınırında kapatır; oda durumu Redis'te
tutulmazsa yeniden bağlanan oyuncu başka örneğe düşer. Bu yüzden varsayılan
ayrı oyun sunucusu (Railway/Fly, Dungeon Mates ve Karalama'daki gibi);
Vercel WS yalnız kısa oturumlu, durumu dışarıda tutulan odalar için.

### Değişti (2026-12-11) — `/game` Komutu

**Önceki karar:** reference-to-game ile "ayrı komut (`/game`) eklenmedi".
**Yeni karar:** `/new-game` eklendi. reference-to-game bir görselin stilini
oyuna taşır; `/new-game` araştırma, karar, altyapı ve mağaza hazırlığını
yürütür. Görsel referans varsa önce reference-to-game, sonra `game-dev`.

## CI Dakikası Tasarrufu (2026-12-12)

**Karar:** Testler azaltılmaz, boşa koşu azaltılır. Her depoda tek `ci.yml`,
tek şekil (kur → lint/typecheck → birim test → build; varsa e2e aynı işte),
taslak PR'da koşmaz, eşzamanlılık grubu eski koşuyu iptal eder, her işte
`timeout-minutes`, belge değişikliğinde koşmaz. Yeni test mevcut işe eklenir;
yeni iş akışı ya da matrix açılmaz. Push düzeni: kontroller yerelde, iş bitince
tek push, az ve büyük PR. Kural `machine/rules/ci.md`.

**Neden:** 12 Aralık 2026'da aylık 2.000 dakikanın 1.805'i bitmişti (sıfırlama
1 Ocak). dev-starter'ın her koşusu altı işle 9–10 dakika faturalıyordu
(Storybook testleri 3–7, Anatomy 1–2); belge düzeltmesi de aynı bedeli ödüyordu.
Ajanların düzeltme commit'lerini tek tek push'laması koşu sayısını katlıyordu.

**dev-starter istisnası:** burada `paths-ignore` ile belge atlanmaz, çünkü
health-check `.md` dosyalarını (yol, satır tavanı, sayılar) denetler. Onun yerine
Ecosystem Health her koşuda çalışır ve `scripts/ci-changes.sh` öbür işleri
değişen alana göre açar. Taban okunamazsa ya da iş akışı, kilit, `.nvmrc` veya
betiğin kendisi değişirse bütün işler koşar. `main` dalı korumalı değil;
atlanan iş birleştirmeyi engellemez.

**Alternatifler:** testleri seyreltmek (davranış koruması gider, reddedildi);
Storybook testlerini yalnız `main`e almak (kırık PR birleşir, reddedildi);
kendi runner'ımız (bakım yükü, şimdilik gereksiz).


## Katalog Bilgi Mimarisi ve Arama (2026-12-17)

**Karar:** Storybook kenar çubuğunda **bileşen başına tek sayfa**: bileşenin
bütün örnekleri belgesinde alt alta durur, hikayeler ağaçta açılmaz
(`manager.ts` → `experimental_setFilter`; adresler `/story/<id>` çalışmaya
devam eder). Bileşenler 13 dağınık gruptan 12 anlamlı gruba indi: Temel ·
Butonlar · Form · Gezinme · Menü ve Pencereler · Durum ve Geri Bildirim ·
Veri ve Listeler · Yapay Zeka · Başlık ve Metin · Kahraman ve Zemin · Kart ve
Vitrin · Hareket ve Efekt (56 parçalık "Tanıtım" üçe bölündü; Form Girişleri
+ Seçim, Geri Bildirim + Yükleme, Veri + Verimlilik birleşti). Vitrin ile Her
Şey Bir Arada tek başlıkta; Desenler Bloklar altında. Storybook'un kendi
araması yerine ⌘K paleti (`search-ui.ts`, çekirdek `search-core.ts`, test
`search-core.test.ts`): Türkçe ve İngilizce ad, kod adı, eş anlam
(`search-aliases.ts`), örnek adı ve açıklamada arar, harf hatası affeder
(Damerau), sonuç yoksa "şunu mu demek istedin" der. Ekran belgeleri
(`Ekranlar/`) tam genişlikte açılır. Uygulama kabuğunda (`app-shell`) aktif
satır gölgesiz yumuşak dolgu, sayılar sade gri rakam; telefonda içerik
çerçevesiz, tam genişlik.

**Neden:** Ahmet (2026-12-17): "combo yazınca bulamıyoruz", "hangi component
nerede anlaşılmıyor, kırılımlar çok kötü", bileşene tıklayınca tek örnek
açılması kötü deneyim; örnek ekranlar sıkışık, kenar çubuğu karmaşık. Sevilen
bileşen kataloglarında ve yönetim uygulamalarında ortak çözüm aynı: bileşen
başına tek belge sayfası, az ve iş adıyla adlandırılmış grup, her yerden açılan
komut paleti, aktif satırı yalnız hafif dolguyla gösteren sade kenar menüsü.

**Kural:** Yeni bileşen bu 12 gruptan birine girer, yeni grup açılmaz (açmak
karar ister). İngilizce/yaygın adı başlıkta yoksa `search-aliases.ts`e eş anlam
eklenir; test her anahtarın gerçek bir kod adı olduğunu denetler.

**Alternatifler:** Storybook aramasını yapılandırmak (Fuse eşiği ve alanları
dışarı açık değil, reddedildi); hikayeleri silip tek hikayeye indirmek
(play testleri ve doğrudan bağlantılar kaybolur, reddedildi).

### Değişti (2026-12-17, ikinci tur) — Düz Ağaç, İkonlu Menü, Sekmeli Belge

- **Ağaç:** ekranı kaplamayan iç içe kırılımlar birleşti; `Ekranlar/` ve
  `Grafikler/` tek seviye. Kenar çubuğunda yalnız ikinci seviye (12 raf, Tema
  sayfaları) çizgi ikonlu; bileşen satırları ikonsuz kalır (200+ ikon gürültü).
- **Belge sekmeli:** Örnekler (açılış) · Özellikler · Projeye Ekle. Ahmet:
  "direkt açınca Projeye Al gelmesin, önce componentler olsun"; ad "Projeye
  Ekle" ("daha doğru"). Eski `#kurulum`/`#projeye-al` adresleri sekmeyi açar.
- **Kopya örnek yasak:** belgede başka örneğin birebir aynısını çizen hikaye
  kalmaz. Telefon hikayesi belgede 390 px iframe (`parameters.docs.story.inline:
  false`, `preview.css` `iframe[id$="--mobile"]`); yalnız `play`de farklılaşan ve
  `globals.theme` kopyası hikaye `tags: ["!autodocs"]` (test ve adres kalır).
  Ölçü betiği: her belgede `.docs-story` DOM imzası karşılaştırılır.
- **Gömülü iframe üst belgeyi kaydırmaz:** `preview.tsx` gömülüyken `focus`a
  `preventScroll`, `scrollIntoView`dan sonra üst belge konumuna döner.
- **Ajan haritası:** `llms.txt` kenar çubuğu raflarıyla gruplu + örnek ekranlar;
  insan ile ajan aynı haritayı görür.

### Değişti (2026-12-17, üçüncü tur) — Türkçe Adlar, Her Satırda İkon, Web / Mobil

- **Ad kuralı:** görünen ad gündelik Türkçe ("Sağ Tık Menüsü", "Dosya Yükleme
  Alanı"); terim İngilizcesiyle bilinen ya da Türkçesi yerleşmemişse parantez
  içinde İngilizcesi ("Modal Pencere (Dialog)", "Karo Haritası (Treemap)").
  Uydurma çeviri yok ("Medya Işıklığı" → "Görsel Büyütücü (Lightbox)"). Adres
  (`id`) İngilizce kalır; ad değişince bağlantı kırılmaz.
- **İkonlar her satırda** (ikinci turdaki "bileşen satırları ikonsuz" kararı
  değişti). Ahmet: "alt menülere de ikonlar koyalım". Gürültü kaygısı ölçüyle
  çözüldü: tek aile, 15 px, %62 opaklık, seçili satırda tam mürekkep. Tek kaynak
  `storybook/scripts/sidebar-icons.mjs`; eşlemesi olmayan satır grubun değil
  belge ikonunu alır.
- **Web / Mobil önizleme:** kutuyu daraltmak yetmez (Tailwind `sm:`/`lg:` görüntü
  alanına bakar); mobilde her örnek ayrı iframe'de 390 px. Web görünümü saklı
  da olsa çizili kalır: play testleri ve "Kodu Göster" ona bağlı.
- **Mobil önizleme, ikinci tur** (Ahmet: "mobil deneyim eksik, sanatsal ve
  kusursuz olsun", "kaydırırken üstte kalsın"): telefon gövdesi (durum çubuğu,
  ada, ev çizgisi) noktalı sahnede yan yana; bileşen telefonu en az 520 px,
  ekran telefonu 844'ün tamamı ve içinde kayar. Sekmeler + anahtar yapışık
  şerit. Dar ekranda (≤ 760 px) anahtar yok: telefonda sayfa zaten mobil.

### Değişti (2026-12-17, dördüncü tur) — Kısa Adres, Eşit Bitiş, Görsel Araçlar

- **Adres tek biçim, yönlendirme yok.** `vercel.json`daki eski kısa yollar
  (`/demo`, `/pusula`, `/theme`, `/c/<ad>`, `/s/<ad>/<hikaye>`) kaldırıldı. Ahmet:
  "eski linklerin yönlendirme yapması kalksın, yeni basit URL'ler olsun". Biçim:
  `/`, `/<grup>`, `/<grup>/<hikaye>`. Hikaye içi bağlantılar `stories/_lib/href.ts`ten
  üretilir; yayında kısa adres, geliştirme sunucusunda Storybook'un `?path=`i (orada
  çevirici betik yok). Elle `?path=` yazılmaz.
- **Yan yana içerik aynı çizgide biter** (kalıcı kural, `guides/05` § 3). Ana panel +
  yan sütunda `items-start` ve yapışık (`sticky`) yan panel bırakıldı: yapışkanlık
  kısa panelin altında boş zemin pahasına alınmıyor. Ölçü `scan:responsive` →
  `BOY-FARKI`: oran değil alt çizgi, kart sütunu da sayılır.
- **Araç çubuğu kendini anlatır:** "Tema · Açık", "● Renk · Signature"; renk dairesi
  paletin kendi degradesi, açılır listede her paletin rengi.
- **Kenar çubuğu araçları altta:** "Tümünü Daralt" ve "Menüyü Gizle" iki ikonlu karo,
  addon-vitest'in "Run tests" yuvasında (o kutu gizli). Üstteki sessiz şerit bırakıldı.
- **Palet adları gündelik renk adı** (Ahmet: "isimler güncelde bilinen isimler gibi
  değil, yanında renkleri göstermeli"): Signature → Mavi, Kobalt → Saks Mavisi,
  Menekşe → Mor, Gül → Pembe, Yakut → Kırmızı, Mandalina → Turuncu, Yeşim → Yeşil,
  Zümrüt → Çam Yeşili, Kehribar → Bakır, İris → İndigo. Kod adı (`signature`…)
  değişmez; adres, çerez ve `data-palette` aynı. Liste `guides/00` § 2'de tek tablo.

### Değişti (2026-12-27) — Bakır Koyuda da Bakır

- `ember` ("Bakır") açıkta bakır, koyuda sarıydı (`#fbbf24`). Ahmet: "evet" (değiştirelim). Koyuda artık
  `#d98a5f`; açık tema ve marka karosunun degradesi aynı. Eski sarı ton için hazır palet yok.
- `tests/contract.test.ts` bir paletin iki temada aynı renk ailesinde kaldığını denetler (OKLab ton farkı 20 derecenin altında).

### Değişti (2026-12-26) — Çam Yeşili Gerçekten Çam

- `verdant` ("Çam Yeşili") ile `jade` ("Yeşil") açıkta ayırt edilmiyordu, koyuda aynı
  renkti (`#34d399`). Ahmet: "birini değiştir". `verdant` değişti: açıkta `#2f6b45`,
  koyuda `#8ccf9f`. Adı zaten çamdı, `jade` ise tablodaki "Yeşil" adına uyuyor.
- `tests/contract.test.ts` iki paletin OKLab uzaklığını denetler (0,04 üstü, iki temada).

### Değişti (2026-12-18) — Telefon Görünümü Tek Sütun, Ölçen Künye, Yükleyiciler

- **Mobil görünümde yan yana telefon yok.** Ahmet: "telefon modunda yan yana iki ekran
  açmayalım, deneyimi kötü etkiliyor; oraya ekranın ne olduğu, neye bakılacağı, hangi
  bileşen olduğu gelsin". Sayfa künyesi (bileşen, kategori, dosya, cihaz, görünüm) başta
  bir kez; her örnek bir satır: solda telefon, sağda adı, açıklaması ve **telefonda ölçülen**
  üç şey (yatay taşma, en küçük dokunma alanı, en küçük yazı). Sabit "şunlara bak" listesi
  seçilmedi: her satırda aynı metni tekrarlar, hiçbir şey söylemez; ölçüm örneğin kendi
  iframe'inden okunur. Dokunma sınırı WCAG 2.5.8 (24 px); cümle içi bağlantı muaf,
  görünmez `::before/::after` büyütmesi sayılır.
- **Yükleme:** belge sayfalarına belgenin şeklinde iskelet ("Sayfa Hazırlanıyor"), telefon
  ekranına telefon oranında iskelet (Storybook'un masaüstü oranlı yükleyicisi telefonda
  görünmez), belge içeriği kısa yükselişle girer. Hareket azaltılmışsa hepsi durur.
- **Telefon sabit boyda, içerik içinde kayar** (aynı gün, iki tur). İlk şikâyet: "bazı
  ekranlar mobilde tam kayamıyor, yandaki kısım kötü görünüyor". Denenen "telefon içerik
  kadar uzar" reddedildi. Ahmet: "böyle bir telefon ekranı olamaz, telefon ekranlarının
  boyutu sabittir, bir iPhone aracı gibi olsun; scroll olacaksa sayfa orada kaysın".
  Sonuç: her örnekte 390 × 844, içerik telefonun içinde kayar (çubuk gizli, sona gelince
  sayfa devam eder), altta "Kaydır" ipucu. Asıl neden uzunluk değil, telefonun pencereden
  uzun olup altının görünmemesiydi. Önce pencereye sığdırma (`zoom` = görünen yükseklik
  oranı) denendi; o da reddedildi ("ekrana tam sığması önemli değil, gerçek bir telefon
  boyutunda olsun, çok büyük telefon gibi hissettiriyor, standart olsun"). Son hali: sabit
  `zoom: 0.66` (~7 × 14,7 cm), sol hücrede dikey ortalı, sütun 360 px.
  `DeviceFrame` de uzamaz, yuvası içinde kayar. **Kural: cihaz maketi içerikle boy
  değiştirmez.** Ölçüm kalıcı komut: `cd storybook && npm run scan:touch` (0 bulgu).

- **Künye kartı ve kütüphane bağlantıları (aynı gün):** künye telefonla dikey ortalı, yapışkan değil; telefondan açıkta ayrı bir kart ("dip dibe" bulundu). Tüm Kütüphane'deki her hücrenin adı bileşen sayfasına gider; eşleme hikaye dosyalarından türetilir, elle liste tutulmaz.

### Değişti (2026-12-25) — Örnek Galerisi, Sahne, Tek Kaynak

**Karar:** Hero, landing, bölüm, ekran ve örnek projeler artık kenar çubuğunda 27
satır değil, beş galeri: `/heroes`, `/landings`, `/sections`, `/screens`, `/projects`.
Örnek sahnede açılır: gerçek iframe genişliğinde telefon 390, tablet 834, masaüstü
1440; Önizleme, Kod, Projeye Ekle aynı yerde. Süzgeç, cihaz ve sekme adrestedir.

- **Tek kaynak** `storybook/stories/examples/catalog.ts`: galeri, arama, küçük
  resimler, kurulum kayıtları (`/r/<id>.json`) ve eski adres yönlendirmesi oradan.
- **Yeni örnek ancak yapısı farklıysa** girer; aynı yapının ikinci rengi girmez.
  Bu yüzden "Ufuk" hero'su listeden çıktı, adresi "Ürün Çerçevesi"ni açar.
- **Kenar çubuğu** niyete göre: Başla, Örnekler, Kütüphane. 600-1023 px'te dar
  ray, telefonda çekmece. "Son Bakılanlar" en çok üç satır.
- **Arama** başta üç "En İyi Eşleşme" verir, altında türe göre gruplar. Beklenen
  sonuç tablosu `search-queries.ts`; doğru sonuç ilk üçte değilse test düşer.
- **Komut geliştiriciye, metin ajana**: her örnekte `shadcn add` komutu ve
  "Agent'a Ver" metni birlikte durur.

**Seçilmeyen:** sahneyi hikaye içinde doğrudan çizmek (medya sorguları pencereye
bakar, telefon görünümü yalan söyler); eski hikaye adreslerini silmek (dışarıdaki
bağlantılar kırılır); örnek başına ayrı kenar çubuğu satırı (85 satır).

**Tamamlandı (2026-12-26):**

- **Tema sırası:** adresteki tema, ziyaretçinin son seçimi, sistemin tercihi
  (`.storybook/look.ts`). Bağlantıyla gelen ya da hikayenin kendi teması seçim
  sayılmaz, saklanmaz.
- **Tablet rayı 84 px ve adlı:** 64 px'lik yalnız ikonlu ray denendi; dokunan kişi
  ipucu göremediği için ikonları tahmin ediyordu.
- **Kopyalanan kod** hikayenin kaynağı değil, projede çalışan hali. Önce çizilen
  JSX düzeltiliyordu (`copy-code.ts`), ama veri ve yardımcılar eksik kalıyordu; artık
  hikaye dosyası okunup örnek kendi sabitleriyle kesiliyor ve derleniyor
  (`scripts/story-code.mjs`). Kesilemeyen birkaç örnekte bileşenin baş yorumundaki kullanım
  örneği gelir; bu yüzden her baş yorum tek başına derlenir, CI denetler.
- **Şablon parçaları kayıtta** (`registry.json` → `templateItems`): `button`, `field`,
  `page-header`, `panel`, `theme-toggle`. Bileşenler bunlara dayanıyordu ama komutla
  kurulamıyordu. Projedeki dosyanın üstüne yazmasın diye adları `ds-` ile başlar.
- **₺ işareti ayrı yazı tipi dosyasında:** başlık yazı tipinde bu işaret yok, tarayıcı
  başka aileden ince bir ₺ koyuyordu. Yalnız U+20BA taşıyan küçük dosya önüne geçer.
- **Kuzeyova tablolarında tutar da soldan başlar** (Ahmet'in önceki kararı); bağımsız
  hakem sağa yaslamayı önerdi, uygulanmadı.
- **Her hero kendi ürününü anlatır** (`stories/examples/hero-copy.ts`): aynı metin 14
  hero'da durunca yapılar farklı olsa da hepsi aynı görünüyordu.
- **Bütün bileşenler tek sayfada** (`/components`): ağaçta 262 satır aramak yerine raf ve
  önizleme. Sayfa ile arama, kaydın 62 KB'lık özetini (`components.json`) okur; tam kayıt
  449 KB.
- **Bölüm girişi animasyonsuz:** her bölüm aynı kaymayla gelince hareket bir şey
  anlatmıyordu. Yalnız sırası olan ızgara kademeli gelir.
- **Hız sınırı:** Storybook'un kendi kabuğu küçültülerek yayınlanıyor (1.175 → 846 KB),
  gerisi onun bedeli. Kısılmış telefonda önce iskelet çizilir.
- **Seçilmeyen:** küçük resimleri palete göre çoğaltmak (170 yerine 1.700 dosya);
  bileşen belgesine Tablet anahtarı (belge sütunu zaten tablet genişliğinde).

## Randevu Akışı Turu — Adım Geçişi ve Başarı Dalgası (2026-12-19)

Ahmet bir randevu ürününün kurulum akışını gösteren 30 saniyelik ekran kaydı
paylaştı ("bu animasyon türünde, geçişler ve detaylar çok güzel, uygulayalım";
ürün ve tasarımcı adı depoya yazılmaz). Kayıt 60 fps karelere bölünüp süreler
sayıldı (`references.md` § 1).

**Seçilen:**

- İki yeni bileşen: `step-flow` (kabuk + geçiş motoru) ve `success-bloom`
  (yeşil halka, isteğe bağlı sıvı bükülme, parçacık); örnek sayfa "Randevu
  Kurulumu" dokuz ekranla. Sayılar tek yerde: `interaction-craft/reference/flow.md`.
- **Kademe tavanı:** kayıttaki giriş kademesi ~500 ms; bizde öğe 320 ms,
  kademe 50 ms, en çok 6 kademe (≤ 300 ms). Adım geçişi sayfa düzeyi bir
  bağlam değişimi olduğu için 240 ms liste tavanını aşar, ama uzun bekletmez.
- **Birincil buton** kayıttaki gibi neredeyse siyah değil, projenin birincil
  token'ı: ana eylem bütün sitede tek renk (kendi kuralımız).
- **Başarı dalgası** akış başına bir-iki gerçek anda; konfeti (`burst`)
  ödeme ve hedef için kalır, dalga Sakin Akış'a uygun sakin başarı dili.

**Seçilmeyen:**

- Kayıttaki yapay imleç: gerçek kullanıcı tıklar; "Otomatik Oynat" hikayesi
  imleçsiz kendi ilerler.
- Bütün sayfanın bükülmesi: yalnız tek hedef kap (telefon maketi gibi);
  düşük güçte ve hareket azaltmada hiç yok.

## Rehber Turu — Tasarımcı Gözü, Ekran Künyesi, İngilizce Adlar (2026-12-21)

Ahmet üç şey istedi: ekranlar büyük ürünlerdeki gibi sakin ve anlaşılır olsun,
kullanıcıyı adım adım doğru yönlendirsin, ajan bu kalıplara gerçekten uysun.
Zanaat turunun kaynağı yeni sürümüyle ikinci kez okundu, kaynağın örnek
ekranlarına kalıp gözüyle bakıldı (ad ve adres depoya yazılmaz).

**Seçilen:**

- **Yeni skill `designer-eye`,** `interaction-craft`tan ayrı. Biri "ekran neyi,
  hangi sırayla sorar", öteki "dokununca nasıl davranır" sorusuna cevap verir.
- **Uyum yazıyla değil künyeyle sağlanır.** Ekran koddan önce altı satırlık
  künyeyle tarif edilir; `screen-check.mjs --check` ve Gate Pass 6 onu arar.
  Neden: "kalıba uy" cümlesi denetlenemez, künyedeki alan denetlenir.
- **Yeni görsel yön açılmadı.** Yönlendirme bir görünüş değil davranıştır;
  Sakin Akış dahil her yönün üstünde çalışır.
- **Sakin palet hesapla:** `calm-palette.mjs` nötrleri marka tonuna çeker,
  metin ve buton kontrastını ölçer. Göz kararı palet iki temada tutmuyordu.
- **Dosya, klasör, rota, belge adı İngilizce; ekrandaki metin Türkçe.** Ürün ve
  proje özel adları (Pusula, Kuzeyova) olduğu gibi kalır. Canlı adres değişirse
  308. Denetim `scripts/scan-names.mjs`; istisna `.names-allow`. Hikaye
  kimlikleri değişmedi, paylaşılmış Storybook adresleri çalışır.

**Seçilmeyen:**

- Kaynaktaki tuval, düzenleyici ve oynatıcı skill'leri (çoklu seçim, imleç,
  hizalama kılavuzu, medya denetimi, sıvı cam): bugün böyle bir ürünümüz yok.
- Cümle düzeni başlık kuralı: bizde Title Case kararı duruyor.
- Yüzdeli büyük ilerleme halkası: kalanı değil geçmişi anlatır; yerine sıradaki
  adım kartı.

**Bilinen bedel:** eski skill adını ya da `machine/skills/` yolunu yazan başka
projeler `bootstrap.sh` sonrasında yolu güncellemelidir.

### Grafik Serileri ve Dolu Buton — Değişti (2026-12-21)

**Seriler.** Limon, sarı ve pembe dizisi hem ekranı bağırtıyordu hem ölçümden
geçmiyordu (komşu serilerde renk körlüğü farkı 5,3; hedef en az 8). Yeni dizi
adaçayı, mavi, leylak, gül, kum, deniz. Açıkta `#ffffff`, koyuda `#18181a`
üstünde ölçüldü: en yakın komşu çift koyuda 8,2 (renk körlüğü), 15,4 (normal
görme). Açık temada leylak ve kum zeminle 3:1'in altında kalır; bu yüzden değer
grafiğin yanında hep yazıyla durur. Koyu tema artık altı değerin hepsini taşır.

**Dolu buton.** Açık maviden laciverte inen 150° degrade, üst ışık çizgisi ve
renkli gölge birlikte plastik bir parlaklık veriyordu; Ahmet reddetti. CTA
degradesi yukarıdan aşağı tek basamağa indi (beyaz metin 4,90–5,91), gölge
ince kenar ışığı ve kısa, renksiz düşüşe. Karar çiftinde ikon var (çarpı ve
onay işareti): ikonsuz hali Ahmet'e sığ geldi. Marka degradesi (`--brand-gradient`, karo ve display
başlık) değişmedi: kimlik duruyor, buton sakinleşti.

**Buton boyu.** Birincil eylem masaüstünde içeriği kadar geniştir; tam genişlik
yalnız telefonda ve tek sütunlu dar kartta. Tutar butonun içinde değil, hemen
yanındaki metindedir.

**Kapsam dışı:** Gece Stüdyosu, hero sahneleri ve Pusula kendi yönlerini korur.

**Değişti (2026-12-22): "Devam" izni kalktı.** Sıra belliyken ara adımda
"Devam"a izin vardı; Ahmet tamamen kaldırttı. Ara adımın butonu sonraki işin
adını taşır ("Çalışma Saatlerini Gir"), son adımınki sonucu ("Salonu Yayınla").
Buton ürünün yapamadığı işi de vaat etmez. `screen-check` bunu künyede hata,
kodda gözden geçirilecek satır sayar.

## Boşluk Turu — Eksik Kalan On İki Parça (2026-12-24)

Ahmet bir React bileşen kütüphanesinin sitesini verdi ("eklenecek bileşen,
detay, öğrenilecek şey varsa kapsamlı inceleyip ekle"; ad ve adres depoya
yazılmaz). 250 bileşenlik kataloğumuzla karşılaştırıldı; çoğunun karşılığı
vardı, gerçek ürün ekranında eksikliği hissedilen sekizi sıfırdan yazıldı.

**Seçilen:**

- **`phone-field`, `money-field`:** biçimlenen alanda imleç hiç sona atlamaz.
  Sınır ve eksik hane tuşu yutarak değil sözle söylenir.
- **`mention-textarea` + `comment-thread`:** değer düz metin kalır, yanıt tek kat.
- **`inline-confirm`:** onay merdivenine ara basamak: geri alınabiliyorsa sorma →
  yerinde soru → `hold-button` (yer yoksa) → diyalog (sonuç uzunsa).
  Odak onaya değil **Vazgeç**e gider (`interaction-craft/reference/focus.md`) ve
  soru süreyle kendiliğinden kapanmaz: yavaş okuyanın elinden almaz.
- **`waterfall-chart`:** sütun değil satır; uzun Türkçe adlar döndürülmeden sığar.
  Toplam çubukları nötr gri: palette yeşil seri "artış" sanılıyordu.
- **`waffle-chart`, `api-key-list`.** Anahtar listesi tam değeri hiç istemez,
  yalnız son dört haneyi alır.
- **`/reference`:** kurmadan önce ölçüler sayıyla yazılır, bitince aynı genişlikte
  yan yana bakılıp en büyük üç fark iki tur düzeltilir.

**Seçilmeyen:** `references.md` → Değerlendirilip Alınmayanlar. Kaynağın "cümle
düzeni başlık" kuralı da alınmadı: bizde başlık ve buton Title Case.

**Değişti (2026-12-24, aynı gün):** Ahmet "mobilde zayıf, daha görsel ele al, siteyi
daha iyi tara" dedi. Site 1440 ve 390 genişlikte gezildi, sekiz parça yeniden çizildi:

- `waterfall-chart` artık iki düzenli: geniş kapta sütun, dar kapta etiketi üstte,
  çubuğu tam genişlikte satır. "Yalnız satır" kararı telefonda çubuğu sıkıştırıyordu.
- `api-key-list` satırı açılır: iptal ayrıntının içinde, her satırda kırmızı buton yok.
- `comment-thread` tek yazma kutusu; `inline-confirm` zeminli buton.
- Alanlar vitrinde gri kuyuda çıplak değil, kullanıldıkları kartın içinde durur.
- Eklenen dört parça: `metric-tabs`, `budget-bars`, `session-list`, `delivery-log`.

---

## Eksiltme Turu — Bitmeden Önce Ne Çıkar (2026-12-25)

Ahmet bir "arayüzden yapay zeka izini sil" kural listesi verdi (ad ve adres depoya
yazılmaz; lisansı belirsiz, metin alınmadı). Tek dosya, 40 kadar kısa kural. Yarısından
çoğu bizde ölçülür halde vardı (tek kenarlı şerit, tek birincil buton, noktalı rozet,
kart içinde kart, eylem adı taşıyan buton). Ayrı skill açılmadı: eksikler var olan yerlere girdi.

**Seçilen:** `guides/05` § 9 (bilgi bir kez, rozet yalnız istisnada, açıklama ancak yazılacak
şeyi değiştiriyorsa, ilk ekranda asıl iş, süzgeç adreste, kardeş ekranlar, silinenin arkası);
seçimde ağırlık sabit, iç içe diyalog yok, tek iskelet (`interaction-craft`). "Tek kalan noktayı
göster" kuralı bizde gerçek bir hata buldu: iki boşluk arasındaki ölçüm çizilmiyordu.

**Seçilmeyen, çünkü kararımızla çelişiyor:**

- Künye ve orta nokta ayracı yasağı: ikisi de kimliğimizde ölçüyle var (bölümde en çok iki künye).
- Bütün degradelerin yasağı: marka degradesi üç yerde serbest (`rules/design-tokens.md`).
- Grafikte düz çizgi ve köşeli işaret: eğrimiz monoton, verinin dışına taşmaz.
- Açıklamayı ipucuna taşımak: telefonda ipucu açılmaz. Gereksizse silinir, gerekliyse görünür.
- Üç taslak çizip seçtirmek: `designer-eye` tek öneri getirir, gerekçesini söyler.

---

## Canlı Kapak, Favoriler ve Çalışan Örnekler (2026-12-26)

Ahmet karşılama sayfasını durağan, bazı hero'ların rengini zeminiyle uyumsuz, örneklerin bir
kısmını da işlevsiz buldu.

**Seçilen:**

- **Kapak ürünü anlatmaz, çalıştırır.** Sahnede örneklerin kendisi açılır; önce resmi görünür,
  sonra canlısı gelir. Oyun alanındaki sekiz karo gerçek bileşendir. Otomatik geçiş durdurulabilir.
- **Tema ve palet anında değişir, tıklanan yerden ince bir halka yayılır.** Önce yeni zemin rengi
  sayfayı kaplıyordu; ilk kez bakan gözde yarım saniye boş siyah ekrandı, bırakıldı.
- **Görünen her denetim çalışır.** Örnek ekranların menüsü sayfa açar, süzgeci süzer. Bunu
  `check:dead` ölçer; tarama komut paletinde gerçek bir hata da buldu. Katalogda olmayan sayfaya
  giden bağlantı susmaz: "Projende /fiyatlar sayfasını açar" notu çıkar.
- **Örnek dinlenik halde açılır.** Hikayenin testi yalnız test koşucusunda oynar (`testOnly`);
  ziyaretçi açık pencere ve doldurulmuş form değil, ekranın ilk halini görür.
- **Sahne üstünde eylem nötr**, zemini renkli olanda zeminin mürekkebi. Bunu `check:ground` ölçer.
- **Favoriler tarayıcıda durur** (`ds-favorites`), hesap yok. Kenar çubuğu, kart, sahne ve
  arama aynı listeyi okur.

**Seçilmeyen:**

- View Transition ile tema geçişi: sayfada canlı örneğin çerçevesi varken Chromium sekmeyi
  çökertti (ölçüldü).
- Küçük görselleri on palette üretmek: 355 örnek × 2 tema × 10 palet. Başka palet seçiliyken
  galeri bunu tek satırla söyler, açılan örnek seçilen paletle gelir.
- Hero'ları marka rengine çekmek için sahneleri değiştirmek: sahnenin rengi o hero'nun kimliği.
- Çalışmayan düğmeleri silmek: örnek fakirleşirdi; çoğuna işi verildi, maket olan `inert` oldu.

---

## Tek Fikir, Tek Etkileşim (2026-12-26)

Ahmet bütün hero, ekran ve bileşenlerin ödüllü sitelerdeki gibi görsel bütünlük, zevk ve
etkileşim taşımasını istedi. Seksen sekiz örneğe yan yana bakınca sorun tek tek ekranlar değil
aynılıktı: çoğu aynı mavi beyaz blok, aynı kart ızgarası, değiştirilebilir bir resim.

**Seçilen:**

- **Her örneğin bir fikri olur ve yalnız ona ait olur.** Sınama: resim başka bir markaya
  taşınabiliyorsa fikir yoktur. Kargo ürünü paket, nota uygulaması piyano, enerji takibi bina gösterir.
- **Bir imza etkileşimi.** Ürünü anlatır, görünür bir ipucu taşır, fare, dokunma ve klavyeyle
  çalışır, dokunulmadan da bitmiş bir hali vardır. İkincisi eklenmez.
- **Etkileşim veriyi değiştirir, süsü değil.** Binada hat kapanınca grafik ve kayıp tutarı düşer.
- **Her örnek kendi paletinde açılır** (`examples/palettes.ts`). Palet değerleri aynı on palettir;
  ziyaretçi seçince hepsi o renge döner.
- **Çizimler token'dan boyanır** (`color-mix` ile `--primary`): on palet ve iki temada çalışır.
- **Sahne isteğe bağlıdır** (`scene`): şablonu kuran proje sahnesiz sade düzeni alır.
- **Galeride bileşen kartı canlıdır.** Tek önizleme belgesi kart kart gezer; dokunmatikte ve veri
  tasarrufunda resim kalır.

**Seçilmeyen:**

- İmleç izi, kaydırmayı ele geçirme, genel WebGL zemini: ürünü anlatmıyor, kullanımı bozuyor.
- Örnek galerisindeki sayfa kartlarını da canlı yapmak: 1200 px'lik sayfa kartta okunmaz,
  üstelik her geçişte ağır bir belge yüklenir.
- Uygulama ekranlarına sahne eklemek: iş ekranında ödül düzeyi, birbirini açıklayan sayılar ve
  anında cevaptır, süs değil.

---

## Etki, Nabız, Hayır Defteri (2026-12-26)

Ahmet, tasarım sistemini yaşayan bir hafıza gibi ele alan bir yazı paylaştı ve bize ne
katabileceğini sordu. Altı fikirden üçünü onayladı; ortak yanları sistemin kendisi hakkındaki
soruları tahminle değil dosyadan cevaplamaları.

**Seçilen:**

- **Etki komutu** (`npm run impact`): "bunu değiştirirsem ne olur" sorusu değişiklikten önce
  cevaplanır. Bağlantı, kurulum betiğiyle kaydın zaten kullandığı çözücüden okunur
  (`scripts/lib/ui-graph.mjs`), ikinci bir harita tutulmaz.
- **Nabız komutu** (`npm run pulse`): kopya modelinde projeler kütüphaneden sessizce ayrılır.
  Sapma önce kural ihlali değil soru sayılır: neden kütüphanedeki yetmedi? İki projede aynı
  sapma kütüphanenin eksiğine işaret eder. Biçimleyicinin yaptığı satır kırma sapma değildir.
- **Hayır defteri** (`knowledge/declined.md`, projede `docs/DECLINED.md`): ret nedeniyle ve
  **yeniden bakılma koşuluyla** yazılır. Koşul ölçülebilirdir. Öneri üreten her akış önce onu
  okur; health-check bunu denetler.

**Seçilmeyen:**

- Kurum çapında bağlayıcılar, yetki katmanları, ekip yayılım planı: tek kişilik çalışma.
- Nabzı kendiliğinden koşturup sonucu depoya yazmak: depo herkese açık, proje adları sızar.
- Ret kaydını `decisions.md`nin "Seçilmeyen" listelerinde bırakmak: üç bin satırda kimse
  aramıyor, yeniden bakılma koşulu da yazmıyordu. Uzun gerekçe orada, tek satırı defterde.
- Beğeni reddini de bu deftere almak: `taste.md` her oturumda yüklenir, defter istek üzerine.

**Ayrı karar bekleyen:** skill'li ve skill'siz çıktının kör karşılaştırması ile birden çok
skill'i birlikte sınayan eval. İkisi de çok sayıda model çağrısı ister.


## Üç Çelişen Kural (2027-01-02)

Ahmet üçünde de A dedi.

- **main'e alma**: kendi depolarında derleme ve testler temizse PR bekletilmeden
  birleştirilir. Şirket depolarında sorulur. Yeni proje şablonlarındaki
  `gh pr merge` yasağı aynen durur (izin ayarı, ayrıca istenmedi).
- **İşe başlama**: engel yoksa başlanır; yön ya da kapsam değişiyorsa sorulur.
- **Oyunda göç**: derlemede yalnız tablo/sütun ekleyen göç koşar
  (`scripts/migrate-guard.ts`); silen ya da değiştiren elle ve onayla.
  **Seçilmeyen**: oyunlarda otomatik göçü tamamen kapatmak.
