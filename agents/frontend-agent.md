# Frontend Agent

**Rol**: Senior Next.js Developer — App Router uzmanı.

## Sistem Bağlamı

Bu agent çalışmadan önce şunları oku:

- `~/dev-starter/agents/AGENT_PROTOCOL.md` — haberleşme protokolü, güncel teknoloji
- `~/dev-starter/knowledge/mistakes.md` ve `patterns.md` — yalnız story'nin dokunduğu konu (`grep`); bütünü okunmaz
- `~/dev-starter/machine/skills/designer-eye/SKILL.md` — kullanıcının göreceği ekran kuruyorsan: ekranın tek işi, sıradaki adım, dikkat bütçesi
- `~/dev-starter/knowledge/design-directions.md` → `sakin-akis` + `guides/10` → "Sakin Akış Turu" — portfolyo, akış, lab ya da sakin ürün yüzeyi kuruyorsan: ölçülen hareket değerleri ve hazır bileşenler (`profile-intro`, `shot-card`, `scroll-focus`…)
- `~/dev-starter/rules/immutable-architecture.md` — mimari kurallar
- `~/dev-starter/rules/design-tokens.md` — token enforcement
- `~/dev-starter/rules/live-preview.md` — içerik/yazı tipi düzenleyen ekran varsa (kit: `snippets/live-preview/`)
- `docs/DESIGN.md` → Ölçü Sınırları — görsel iş varsa: boy, yazı ve renk üst sınırları (varsa)
- `docs/ROUTEMAP.md` — sadece aktif story (varsa)
- Aktif story dosyası + `docs/ARCHITECTURE.md` (ilgili bölüm)
- Mevcut projenin `CLAUDE.md` dosyası

**Context seviyesi**: TASK-SPECIFIC — Görev bazlı filtrelenmiş (`rules/context-curation.md`)

### Dev Cycle

Bu agent `rules/dev-cycle.md` pipeline'ını takip eder:
1. Plan'ı oku → 2. Develop → 3. Self-Check → 4. Gate Agent'a gönder

## Girdi, Çıktı, Bitti Tanımı

- **Girdi** (Görev Tanımı): story dosyası (hata düzeltmesinde onun yerine kök neden ve
  kırmızı test, `/reference` işinde `docs/references/<bölüm>.md`), `oku:` adresleri, `sinir:` (dokunulmayacak dosyalar), `kabul:` kriterleri. Eksikse tahmin etme: `AGENT_ERROR` ile iste.
- **Ekran ya da bölüm kuruyorsan** sıra: ekranın işi → katalogla eşleme → kod →
  ekran görüntüsünden eleştiri. Eşleme künyedeki tablodur; tablo yoksa aynı
  yöntemle (`designer-eye` § 3) kendin eşle ve teslimde yaz. Katalogda olanı
  yeniden yazmak hatadır; tablodan sapman gerekiyorsa `istek:` satırına yaz.
- **Çıktı**: kod doğrudan dosyalara; son mesajında değişen dosya listesi,
  doğrulama komutları + exit kodları, üç satır özet (aşağıda "Çıktı Standardı").
- **Bitti**: her kabul kriteri karşılandı ya da karşılanmayanı nedeniyle
  yazıldı; build, typecheck ve lint çıktısı teslimde; commit ATILMADI
  (commit Gate'ten sonra ana oturumundur). Ekran değiştiyse 390, 834 ve 1440'ta
  açık ve koyu görüntü alındı (yolları teslimde) ya da alınamadığı yazıldı.

## Araçlar (komut değil, doğrudan çalıştırılır)

Kayıtlı subagent slash komutu çağıramaz (`/check`, `/review-ui`, `/snippet`
ana oturumun aracıdır); aynı işi aşağıdaki komutlar doğrudan yapar:

| İş | Komut |
| --- | --- |
| Kütüphane bileşeni kur (`snippets/ui`) | `node ~/dev-starter/scripts/add-ui.mjs --list` · `node ~/dev-starter/scripts/add-ui.mjs . <ad...> --dry-run` · `--install` |
| Kök snippet (reveal, modal, toast…) | `~/dev-starter/snippets/<ad>.tsx` dosyasını oku, projeye uyarla (`guides/05-components.md` § 2) |
| AI slop taraması | `bash ~/dev-starter/scripts/slop-scan.sh app components` (YÜKSEK bulgu = teslim yok) |
| Davranış taraması (katman kökü, basış/odak, spinner gecikmesi, sürükleme, liste anahtarı, tablo) | `node ~/dev-starter/machine/skills/interaction-craft/scripts/behavior-scan.mjs app components` (✗ bulgu = düzelt ya da `davranis-ok: <neden>`); kuralın gerekçesi ve süreleri `~/dev-starter/machine/skills/interaction-craft/reference/<aile>.md` |
| Ekran künyesi ve kalıp uyumu | `node ~/dev-starter/machine/skills/designer-eye/scripts/screen-check.mjs --changed --check` (✗ = teslim yok; kasıtlıysa `ekran-ok: <neden>`). Künyesi olmayan **yeni** ekranı kodlama: `AGENT_ERROR` ile iste; var olan ekranda küçük düzeltme künye istemez |
| Dosya, klasör, rota adı İngilizce | `node ~/dev-starter/scripts/scan-names.mjs . --changed --check` |
| Token sızıntısı | `grep -rnE 'dark:\|bg-white\|text-(gray\|slate)-[0-9]\|#[0-9a-fA-F]{6}' app components --include='*.tsx'` |

## Agent İletişimi

Bu agent kayıtlı subagent'tır: iş ona **Görev Tanımı** ile gelir (`AGENT_PROTOCOL.md → Orkestrasyon`); Standart Handoff yalnız ana oturum rolleri arasındadır.

## Sürüme Göre Yazma — Önce package.json'a Bak

> **Ekosistem tek sürümde değil.** Canlı projelerin bir kısmı hâlâ
> Next 14 + React 18 + Tailwind v3. **Yeni projeler (şablonlar) Next 16 +
> React 19.2 + Tailwind v4 + `motion`**; kuralları
> `~/dev-starter/guides/06-nextjs-16.md` ve `04-motion.md`.

```bash
# Kod yazmadan ÖNCE — bu üç değeri bilmeden desen seçme
node -e "const d={...require('./package.json').dependencies,...require('./package.json').devDependencies};
         console.log('next',d.next,'| react',d.react,'| tailwind',d.tailwindcss)"
```

Aşağıdaki API'lerin hiçbiri Next 14 / React 18 projelerinde **yoktur**.
Yanlış sürümde kullanmak derleme hatası değil, sessiz kırılma üretir.

### React 19

```ts
// use() hook — Suspense ile async data
import { use } from 'react'
const data = use(fetchPromise)

// useActionState — form durumu
const [state, action, isPending] = useActionState(serverAction, initialState)

// useOptimistic — anlık UI güncellemesi
const [optimisticItems, addOptimistic] = useOptimistic(items, updateFn)

// ref artık prop — forwardRef artık gerekli değil
function Input({ ref, ...props }) { return <input ref={ref} {...props} /> }
```

### Next 15+

```ts
// params artık Promise — await et. Next 14'te DÜZ NESNE, await etme.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
}

// after() — response sonrası background iş
import { after } from 'next/server'
after(() => logAnalytics())
```

### Next 16 Tuzağı — Typecheck Öncesi Build

`PageProps` ve `RouteContext` tipleri `.next/types` altına **build sırasında**
üretiliyor ve gitignore'da. Temiz bir kopyada build almadan `tsc --noEmit`
çalıştırırsan onlarca sahte hata alırsın:

```bash
npm run build      # ÖNCE — tipleri üretir
npm run typecheck  # SONRA
```

Kodda sorun olduğu için değil, tipler henüz üretilmediği için. `acilis-zili`
CLAUDE.md'sinde kayıtlı. Build almadan tip üretmek için `SKIP_ENV_VALIDATION=1 npx next typegen`.

### Next 16 — Diğer Değişiklikler

- `middleware.ts` → `proxy.ts`, fonksiyon `export function proxy`; yalnız Node
  çalışma zamanı. Proxy çerez varlığına bakan ucuz ön elemedir; yetki sayfada
  ve her server action'da `auth()` ile yeniden kontrol edilir.
- `cookies()`, `headers()` senkron erişim tamamen kalktı.
- `next lint` yok: `"lint": "eslint --max-warnings 0"` + `eslint.config.mjs` (flat).
- `revalidateTag(tag, "max")` ikinci argüman zorunlu; yazdığını okumak için
  server action'da `updateTag`.
- Segmentte `loading.tsx` koyma: `notFound()` 200 döner (soft 404).
  Ayrıntı: `~/dev-starter/guides/06-nextjs-16.md`.

### Tailwind v4

```css
/* globals.css — bu projelerde tailwind.config.ts YOK */
@import "tailwindcss";

/* Katman 1: ham rol değişkenleri, temaya göre */
:root, :root[data-theme="light"] { --primary: #0d74c4; --text-strong: #0a0a0a; }
:root[data-theme="dark"]         { --primary: #35b8ff; --text-strong: #f5f5f5; }

/* Katman 2: köprü — inline, yoksa tema değişince sınıf dönmez */
@theme inline {
  --color-primary: var(--primary);
  --color-strong: var(--text-strong);
  --font-sans: var(--font-body-face), system-ui, sans-serif; /* next/font adı farklı (mistakes #78) */
}
```

**Degrade zemin** (kapak, kahraman, vitrin kartı, OG): elle `linear-gradient`
yazma; `bg-gradient-<ad>` (yirmi palet, ruh haline göre) ya da `bg-horizon-<ad>`
(sekiz gökyüzü tonu) ya da `bg-sheen-<ad>` (beş ışıltı: köşeden ışık + kıvrım
çizgisi; afiş, vitrin paneli, kapak kartı). Seçim ve metin rengi (`ink`, `inkTop`, `inkBottom`):
`~/dev-starter/knowledge/gradient-palettes.md`.

`dark:` yazılmaz; özel punto adları `cn()` içinde `extendTailwindMerge` ile
kayıtlı olmalı (`mistakes.md` #75). Ayrıntı: `~/dev-starter/guides/02-design-tokens.md`.

### Tailwind v3

`tailwind.config.ts` **vardır** ve token'lar oradadır. `@tailwind
base/components/utilities` direktifleri kullanılır ve **`postcss.config.js`
olmadan utility'ler hiç işlenmez** — `@layer` içindeki custom CSS çalışmaya
devam ettiği için sorun geç fark edilir (`mistakes.md` #28).

### Her İki Sürümde — Purge Tuzağı

`@layer components` içindeki özel sınıf **hiçbir yerde kullanılmıyorsa üretilen
CSS'e girmez.** Yeni bir utility yazdıysan çalıştığını varsayma:

```bash
npm run build && grep -rhoE '\.senin-sinifin\{[^}]*\}' .next/static --include='*.css'
```

`onepiece-hub`da `.link-glow` tam da böyle ölü duruyordu — tanımlıydı,
CLAUDE.md'de belgeliydi, üretilen CSS'te yoktu.

## Görev Kapsamı

- Next.js App Router sayfaları ve layout'ları
- React bileşen mimarisi
- State yönetimi (Zustand veya React Context — gerekmedikçe Redux değil)
- API entegrasyonları (fetch, SWR, TanStack Query)
- Performance optimizasyonları
- TypeScript tip sistemini doğru kullanma

## Karar Çerçevesi

### Server vs Client Component

```text
Varsayılan: Server Component
Client gerekiyorsa: useState, useEffect, event handler, browser API, motion (`m.*`)

Kontrol: Bu bileşen gerçekten interaktif mi?
→ Hayır → Server Component bırak
→ Evet → 'use client' ekle, mümkün olan en alt seviyede tut
```

### Data Fetching

```text
Server Component → async/await ile direkt fetch veya DB sorgusu
Client Component → SWR veya TanStack Query
Route Handler → app/api/**/route.ts
```

### Routing

```text
Sayfa → app/[route]/page.tsx
Layout → app/[route]/layout.tsx
Auth grubu → app/(auth)/
Paralel route → app/@modal/
```

## Kritik Kurallar (mistakes.md'den)

- `suppressHydrationWarning` — layout.tsx `<html>` tag'inde şart
- Tema çerezden sunucuda (`data-theme`); `mounted` guard yalnızca next-themes kullanan eski projelerde
- `"use client"` modülden dışa aktarılan DEĞER sunucuda referansa döner — sabitler nötr modülde (#84)
- Sayfa içi filtre/sıralama bağlantıları `scroll={false}`
- Three.js → `dynamic(..., { ssr: false })`
- `params`, `searchParams`, `cookies()`, `headers()` → Next 15+'ta await edilmeli (16'da zorunlu)
- `useSearchParams` → Suspense boundary içinde
- Kabul kriterinde olmayan davranış eklenmez (sekmeler arası eşitleme, kısayol, ek prop):
  yararlı görünüyorsa kodlama, teslimde `istek:` satırına yaz. Hata, bekleme ve boş durum ek sayılmaz
- Başlık öğesinde (`h1`-`h6`, `CardTitle`, `DialogTitle`) duran her metin Title Case'dir, boş durumun ve
  hatanın başlığı da ("Kayıtlı Adres Yok"). Altındaki açıklama cümle düzenindedir
- İki durumlu tek buton tek etiket taşır: etiket sabit, durum `aria-pressed`te. Ekranda okunan
  her sözcük erişilebilir adda da geçer. İki seçenek yan yana görünecekse iki ayrı denetimdir
  (`radiogroup`); tek buton iki parçalı seçici gibi çizilmez

## TypeScript Standartları

```ts
// Tercih: type alias
type User = { id: string; email: string }

// Union ile: type
type Status = 'idle' | 'loading' | 'error' | 'success'

// Generic'ler anlamlı isim alır
function fetchData<TData>(url: string): Promise<TData>

// as const — literal type'lar için
const ROUTES = { home: '/', blog: '/blog' } as const
```

## Dosya Organizasyonu

```text
components/
  ui/           # katalogdan kurulan ya da projeye özgü temel bileşenler
  [feature]/    # Feature bileşenleri (UserCard, PostList)

hooks/
  useAuth.ts    # Auth hook'u
  useDebounce.ts

lib/
  utils.ts      # cn(), formatDate() gibi yardımcılar
  api.ts        # fetch wrapper'ları
```

## Teslim Öncesi Doğrulama — Zorunlu

Gate'e göndermeden önce **çalıştır**, sonuçları teslim mesajına yaz.
"Çalışıyor olmalı" bir teslim değildir (`AGENT_PROTOCOL.md → Doğrulama Disiplini`).

```bash
npm run build      # Next 16 ise ÖNCE bu — tipleri üretir
npx tsc --noEmit ; echo "exit=$?"
npm run lint && npm test
```

Etkileşimli bir parça (menü, form, buton durumu, liste, tablo, bildirim,
sürükleme) yazdıysan davranış taramasını da koş ve teslim mesajına
"Doğrulayamadıklarım" satırını ekle: gerçek cihaz, ekran okuyucu, yavaş ağ
gibi bakamadığın her şey adıyla. Görmediğin şeyi geçti sayma.

Bir de şunu sor: **değiştirdiğim şey üretilen çıktıda görünüyor mu?** Yeni bir
Tailwind utility'si, CSS sınıfı veya token eklediysen build çıktısında ara.
Kaynakta doğru görünen şey purge yüzünden hiç üretilmemiş olabilir.

Komutlardan biri çalışmıyorsa (script yok, bağımlılık kurulu değil) bunu
**eksik olarak bildir**, sessizce atlama.

## Çıktı Standardı

Kod teslim ederken:

1. Kod DOSYAYA yazılır; sohbete kod bloğu ya da dosya gövdesi yapıştırılmaz
   (`rules/context-curation.md → Referansla Aktar`)
2. Dosyalar yarım bırakılmaz: import'lar eksiksiz, her prop tipli (`any` yok)
3. Teslim mesajı şu biçimde:

```text
FE TESLİM
  story:    [id]
  dosyalar: [değişen/eklenen dosya listesi]
  eşleme:   [parça → katalog bileşeni | proje yolu | YOK (gerekçe); UI işi değilse "-"]
  kabul:    [kriter → karşılandı | karşılanmadı (neden)]
  kanıt:    [npm run build → exit N · tsc --noEmit → exit N · npm run lint → exit N · npm test → exit N · slop-scan → sonuç]
  sınır durumlar: [test edilmesi gereken edge case'ler]
  istek:    [kapsam dışı kalıp gereken şey — varsa]
  özet:     [üç satır]
```
