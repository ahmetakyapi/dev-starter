<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/cover-dark.png">
  <img alt="dev-starter Görsel Katalog: Tek Kimlik, On Palet. Solda başlık, sağda katalogdaki gerçek bileşenlerden kurulmuş Pusula panosu, ekip oylaması ve ayar kartı" src=".github/readme/cover-light.png" width="100%">
</picture>

<p align="center">
  <a href="https://dev-starter-storybook.vercel.app/"><b>Canlı Katalog</b></a> ·
  <a href="https://dev-starter-storybook.vercel.app/demo-app">Pusula Örnek Uygulaması</a> ·
  <a href="https://dev-starter-storybook.vercel.app/showcase">Her Şey Bir Arada</a> ·
  <a href="snippets/ui/README.md">Bileşen Listesi</a> ·
  <a href="guides/">Rehberler</a> ·
  <a href="CHANGELOG.md">Değişiklikler</a>
</p>

<p align="center">
  <a href="https://github.com/ahmetakyapi/dev-starter/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ahmetakyapi/dev-starter/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-0d74c4?logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-0d74c4?logo=react&logoColor=white">
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind-v4-0d74c4?logo=tailwindcss&logoColor=white">
  <img alt="motion" src="https://img.shields.io/badge/motion-13-0d74c4">
  <a href="https://www.npmjs.com/package/@ahmetakyapi/theme"><img alt="@ahmetakyapi/theme" src="https://img.shields.io/npm/v/@ahmetakyapi/theme?label=%40ahmetakyapi%2Ftheme&color=0d74c4"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/lisans-MIT-54677c"></a>
</p>

**dev-starter**, bütün projelerimin başladığı yer ve ortak hafızası:
kopyalanabilir bileşenler, hazır Next.js şablonları, her projede aynı kalan bir
marka kimliği ve fikirden canlıya sırayla izlenen rehberler. Bir fikri plana
çeviren agent'lar, her değişiklikte koşan kalite kontrolleri ve yaşanan her
hatanın kaydı da burada. Hepsi tek kaynaktan, her makinede aynı kurulur.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/stats-dark.svg">
  <img alt="dev-starter sayıları: rehber, bileşen, kayıtlı agent, komut, kayıtlı hata" src=".github/readme/stats-light.svg" width="100%">
</picture>

---

## 60 Saniyede Başla

Ne istediğine göre üç yol; üçü de aynı bileşenleri ve token'ları kullanır.

**1. Var olan bir projeye bileşen al** (kaynak olarak; dosya senin olur):

```bash
node ~/dev-starter/scripts/add-ui.mjs --list                    # kataloğu gruplara göre listele
node ~/dev-starter/scripts/add-ui.mjs . date-picker --dry-run   # önce ne kopyalanacağını gör
node ~/dev-starter/scripts/add-ui.mjs . date-picker --install   # bağımlılıklarıyla kur
```

**2. Paket olarak kur** (<!-- fact:kit-components -->226<!-- /fact --> bileşen tek pakette, güncellemeyi sürüm taşır):

```bash
npm install @ahmetakyapi/theme @ahmetakyapi/ui motion
```

```css
/* app/globals.css */
@import "tailwindcss";
@import "@ahmetakyapi/theme/theme.css";
@import "@ahmetakyapi/ui/source.css";
```

**3. Yeni proje başlat** (Claude Code ile, fikirden şablona):

```bash
git clone https://github.com/ahmetakyapi/dev-starter ~/Desktop/Projects/dev-starter
bash ~/Desktop/Projects/dev-starter/machine/bootstrap.sh   # komutlar, agent'lar, kurallar
```

```text
/kickoff ergoterapistler için seans takip uygulaması
```

`strategist` agent'ı pazarı araştırır, 2-3 yön önerir, yalnız yönü değiştiren kararı sorar ve
`docs/KICKOFF.md` yazar; onaylayınca `/new-project` şablonu kurar, paleti uygular
ve ilk doğrulamayı koşar.

---

## Canlı Katalog

Her bileşen, açık ve koyu temada, <!-- fact:palettes -->10<!-- /fact --> palette, bütün durumlarıyla
[dev-starter-storybook.vercel.app](https://dev-starter-storybook.vercel.app/) adresinde. Kenar çubuğu dört bölüm:
**Başla** (Tanıtım, Başlangıç) · **Örnekler** (Hero, Landing, Bölümler, Uygulama
Ekranları, Örnek Projeler) · **Kütüphane** (Tema, Bileşenler, Grafikler, Bloklar,
Her Şey Bir Arada) · **Arşiv**. CI her push'ta hikayelerin etkileşim ve erişilebilirlik
testlerini koşar; hizalama ölçümü elle: `storybook/` içinde `npm run check:align`.

<table>
<tr>
<td width="68%" valign="top"><a href="https://dev-starter-storybook.vercel.app/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/catalog-landing-dark.webp"><img alt="Tanıtım sayfası: Tek Kimlik, On Palet başlığı, arama ve gerçek bileşenlerden kurulmuş vitrin" src=".github/readme/shots/catalog-landing-light.webp" width="100%"></picture></a><br><b>Tanıtım</b> · kataloğun vitrini ve haritası</td>
<td width="32%" valign="top" rowspan="2"><a href="https://dev-starter-storybook.vercel.app/demo-app"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/catalog-pusula-mobile-dark.webp"><img alt="Pusula panosu telefonda" src=".github/readme/shots/catalog-pusula-mobile-light.webp" width="100%"></picture></a><br><b>Pusula, telefonda</b></td>
</tr>
<tr>
<td valign="top"><a href="https://dev-starter-storybook.vercel.app/demo-app"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/catalog-pusula-dark.webp"><img alt="Pusula panosu: teslim tarihi geçen siparişler, ölçü şeridi ve grafikler" src=".github/readme/shots/catalog-pusula-light.webp" width="100%"></picture></a><br><b>Pusula</b> · bütün bileşenler tek bir üründe: pano, gelen kutusu, görevler, takvim, asistan, raporlar</td>
</tr>
</table>

Kısa adresler: [`/demo-app`](https://dev-starter-storybook.vercel.app/demo-app) (Pusula) · [`/heroes`](https://dev-starter-storybook.vercel.app/heroes) · [`/landings`](https://dev-starter-storybook.vercel.app/landings) · [`/sections`](https://dev-starter-storybook.vercel.app/sections) · [`/screens`](https://dev-starter-storybook.vercel.app/screens) · [`/projects`](https://dev-starter-storybook.vercel.app/projects) · [`/showcase`](https://dev-starter-storybook.vercel.app/showcase) ·
[`/start`](https://dev-starter-storybook.vercel.app/start) · [`/colors`](https://dev-starter-storybook.vercel.app/colors) · [`/palettes`](https://dev-starter-storybook.vercel.app/palettes) · [`/references`](https://dev-starter-storybook.vercel.app/references) · [`/portal`](https://dev-starter-storybook.vercel.app/portal) · bileşen sayfası `/<ad>` (ör. [`/date-picker`](https://dev-starter-storybook.vercel.app/date-picker)), içindeki bir örnek `/<ad>/<örnek>` (ör. [`/portal/customers`](https://dev-starter-storybook.vercel.app/portal/customers)). Eski `?path=` bağlantıları da açılır, okunur adrese döner.

---

## Fikirden Canlıya

```mermaid
flowchart LR
    A([Fikir]) --> K["/kickoff<br/><sub>strategist</sub>"]
    K -->|KICKOFF.md| N["/new-project<br/><sub>şablon + palet</sub>"]
    N --> D{{Geliştirme Döngüsü}}
    D --> S["/snippet<br/><sub>snippets/ui</sub>"]
    D --> R["design-reviewer<br/><sub>ekranı ölçer</sub>"]
    D --> E["content-editor<br/><sub>metni düzeltir</sub>"]
    S & R & E --> G["/check + gate<br/><sub>kalite kontrolü</sub>"]
    G --> P["/deploy<br/><sub>Vercel</sub>"]
    P --> M["/roadmap<br/><sub>sırada ne var?</sub>"]
    M -.-> D

    classDef step fill:#0d74c4,stroke:#0a5a9a,color:#fff
    classDef soft fill:#e8f1fa,stroke:#3a93d6,color:#101c2b
    class K,N,G,P step
    class S,R,E,M soft
```

---

## Marka Kimliği: Kimlik Ortak, Palet Projeye Göre

Her proje aynı **mantıkla** kurulur: iki katmanlı token, tonla derinlik, tek
hareket eğrisi, aynı bileşen davranışı. Değişen tek şey **palet**. Varsayılan
`signature` paleti, Açılış Zili'nin lacivertten maviye uzanan ailesi.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/palettes-dark.svg">
  <img alt="Paletler, açık ve koyu temada: her birinin marka karosu, başlık degradesi, rol renkleri ve butonu" src=".github/readme/palettes-light.svg" width="100%">
</picture>

| Her Projede Aynı | Projeye Göre Seçilen |
|---|---|
| Rol adlı token'lar (`--text-strong`, `--surface`, `--primary-ink`) | Vurgu ailesi (`--primary` ve türevleri) |
| Derinlik gölgeyle değil ton farkıyla; glass yalnızca bilinçli seçimle | Zemin ve metnin hafif renk eğilimi |
| Degrade yalnızca üç yerde: kısa başlık, birincil CTA, marka karosu | Display ve marka degradesi |
| Tek değişken font ailesi, rol adlı punto ölçeği, Title Case | Font eşleşmesi ([`snippets/fonts`](snippets/fonts)) |
| Tek eğri, aynı süreler, `prefers-reduced-motion` | Varsayılan tema (gündüz aracı açık, gece ürünü koyu) |

Paletler `tokens.ts`'te tanımlı ve her palet × tema kombinasyonu WCAG AA
kontrastına göre **test ediliyor** (`npm test`). Yukarıdaki görseller de aynı
dosyadan üretiliyor; token değişip görsel güncellenmezse CI kırılıyor.
→ [`guides/00-brand-identity.md`](guides/00-brand-identity.md)

---

## Tasarım Dili: Sakin Akış

Katalog ve örnek uygulamalar tek bir sakin dille konuşur (yeni projede `sakin-akis` bir yön seçeneği; yön projenin işine göre seçilir): **hiyerarşi
boyla değil tonla**, gri kuyu içinde beyaz karo, gölge yerine kıl halka, koyu hap birincil eylem,
durum ikonun şekliyle. Hareket işlevsel: içerik kaydırdıkça buğudan netleşir, sekme içeriği 480 ms'de
gelir, ürün ekranları görünümdeyken bir ekran kaydı gibi kendi kendine oynar.

| Ne | Nasıl |
|---|---|
| Tipografi | 12-17 px tek boy; yalnız sayı ve tarih büyür; 400 ve 500 ağırlık; Title Case, başlıkta virgül yok |
| Kart | Kuyu 20 px, karo 14-16 px, akış karesi 28 px; gölge yok, kıl halka |
| Durum | İş durumu `status-icon` şekliyle; kayıt kimliği 2 px çizgi; tek açık tonlu rozet en çok bir |
| Yapay zeka | Sohbet balonu değil iş akışında: öneri çipleri, `approval-card`, `tool-policy-list` |
| Vitrin | `shot-card fit`: gerçek bileşenlerle çizilmiş ürün ekranı kuyuya ölçeklenir, okunur kalır |

Canlı örnekler: Tanıtım, Pusula → Portfolyo ve Portal. Kurallar ve ölçüler:
[`knowledge/design-directions.md`](knowledge/design-directions.md) (`sakin-akis`),
[`guides/05-components.md`](guides/05-components.md) § 8, [`guides/04-motion.md`](guides/04-motion.md) § 16.

---

## Hareket Dili

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/motion-dark.svg">
  <img alt="Marka eğrisi ve süre tablosu" src=".github/readme/motion-light.svg" width="100%">
</picture>

`motion/react` + `LazyMotion` (yalnızca kullanılan özellikler iner), tüm geçişler
tek eğriyle, reduced-motion her yerde. LCP başlığı hiçbir zaman görünmez başlamaz; Reveal
SSR'da görünür kalır. → [`guides/04-motion.md`](guides/04-motion.md)

---

## Açıklayıcı Figürler

Bir sistemin nasıl çalıştığını anlatan canlı figürler (Açılış Zili'ndeki Seans
Zili, Kural Tezgahı) [anatomy](https://github.com/wheresryan22/anatomy) kitiyle
çiziliyor (MIT): izometrik SVG, döndürülerek üretilen parçalar (çan, kubbe),
zamana bağlı hareket. Kit bir npm paketi değil:

| Adım | Nasıl |
|---|---|
| Skill olarak kurulum | `machine/bootstrap.sh`, sabit bir commit'ten (`ANATOMY_REF`) |
| Projeye ekleme | `node scripts/add-figure-kit.mjs <proje> [--lathe]` → `components/iso/` |
| Doğrulama | `npm run verify:anatomy`: iki şablonda build, tip, lint, test |
| Figür yazdırma | Claude Code'da `/anatomy` ya da "bunu açıklayan bir figür çiz" |

Hareket kuralları `motion-film` skill'inde: ekran dışında dur, hedefe yumuşak git,
tek seferlik olayı kısa bir yükselme ve sönümle göster. **Oynatma deseni** de orada (Seans Zili →
"Günü Oynat"): buton değeri hedefe ışınlamaz; önce başlangıca taşır, sonra süreci
yürütür. Zil, ibre açılışın ya da kapanışın üstünden ileri geçtiği an çalar, geri
sarmak çaldırmaz. Hazır fonksiyonlar `carryLeg`, `walkLeg`, `planAt` ve `crossings`.
→ [`explainer-figure.md`](machine/skills/motion-film/reference/explainer-figure.md) ·
[`figure-kit.ts`](machine/skills/motion-film/assets/figure-kit.ts)

---

## Şablonlar

| Şablon | Ne Zaman | İçinde |
|---|---|---|
| [`nextjs-fullstack`](templates/nextjs-fullstack) | Ürün, panel, kullanıcılı uygulama | Next 16 · Auth.js v5 + `proxy.ts` · Neon + Drizzle (tembel bağlantı) · zod env · güvenlik başlıkları · testler · CI |
| [`landing`](templates/landing) | Tanıtım sayfası, portfolyo | Aynı sistem katmanı · <!-- fact:heroes -->19<!-- /fact --> hero düzeni · içerik tek dosyada (`lib/content.ts`) · JSON-LD · OG |
| [`agentic-chat`](templates/agentic-chat) | AI agent arayüzü (overlay) | AG-UI + CopilotKit, sabitlenmiş sürümler, senaryo testleri |
| [`docs/`](templates/docs) | Her proje | KICKOFF · PRODUCT · ROUTEMAP · ARCHITECTURE · SCREENS · DESIGN · STORY |

İki uygulama şablonu da temiz kurulumdan `build`, `typecheck`, `lint` ve `test`
ile doğrulanıyor.

### Hero Kataloğu

Landing şablonunda <!-- fact:heroes -->19<!-- /fact --> hero düzeni var (<!-- fact:hero-list -->`showcase`, `editorial-split`, `statement`, `product-frame`, `live-data`, `bento`, `minimal`, `scroll-stage`, `atmosphere`, `floating`, `horizon`, `corner`, `calm`, `gallery`, `framed`, `prompt`, `vista`, `flow`, `devices`<!-- /fact -->; görseli
aşağıda olanlar bir seçki); `lib/content.ts` içinde `hero.variant` tek satırla değiştirilir. Sakin Akış yönü için `calm`: ortalı iki tonlu başlık,
koyu hap eylem, geniş kuyuda ürün ekranı. Görseller GitHub temana göre açık ya da koyu gelir.

<table>
<tr><td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/hero-live-data-dark.webp"><img alt="hero-live-data" src=".github/readme/shots/hero-live-data-light.webp" width="100%"></picture><br><b>Canlı Veri</b> · <code>live-data</code><br><sub>Ölçülebilir bir vaat ve sayıların gerçek kaynağı varsa. Varsayılan.</sub></td><td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/hero-statement-dark.webp"><img alt="hero-statement" src=".github/readme/shots/hero-statement-light.webp" width="100%"></picture><br><b>Tek Mesaj</b> · <code>statement</code><br><sub>Mesaj tek başına güçlüyse: lansman, manifesto.</sub></td></tr>
<tr><td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/hero-editorial-split-dark.webp"><img alt="hero-editorial-split" src=".github/readme/shots/hero-editorial-split-light.webp" width="100%"></picture><br><b>İki Kolonlu Editoryal</b> · <code>editorial-split</code><br><sub>Gösterilecek gerçek bir ürün ekranı ya da fotoğraf varsa.</sub></td><td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/hero-product-frame-dark.webp"><img alt="hero-product-frame" src=".github/readme/shots/hero-product-frame-light.webp" width="100%"></picture><br><b>Ürün Çerçevesi</b> · <code>product-frame</code><br><sub>Satışı arayüzün kendisi yapıyorsa; çerçeve kaydırdıkça düzleşir.</sub></td></tr>
<tr><td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/hero-bento-dark.webp"><img alt="hero-bento" src=".github/readme/shots/hero-bento-light.webp" width="100%"></picture><br><b>Bento</b> · <code>bento</code><br><sub>Eşit ağırlıkta 3-5 güçlü yön varsa.</sub></td><td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/hero-scroll-stage-dark.webp"><img alt="hero-scroll-stage" src=".github/readme/shots/hero-scroll-stage-light.webp" width="100%"></picture><br><b>Kaydırma Sahnesi</b> · <code>scroll-stage</code><br><sub>Hikaye üç adımda anlatılabiliyorsa.</sub></td></tr>
<tr><td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/hero-minimal-dark.webp"><img alt="hero-minimal" src=".github/readme/shots/hero-minimal-light.webp" width="100%"></picture><br><b>Minimal</b> · <code>minimal</code><br><sub>İçerik ağırlıklı sayfalar: blog, belge, rehber.</sub></td><td width="50%" valign="top"></td></tr>
</table>

<details>
<summary><b>Tüm Sayfa ve Telefon</b></summary>
<br>
<table><tr>
<td width="68%" valign="top"><img alt="Landing tüm sayfa, açık tema" src=".github/readme/shots/landing-full-light.webp" width="100%"></td>
<td width="32%" valign="top"><img alt="Landing telefon, koyu tema" src=".github/readme/shots/landing-mobile-dark.webp" width="100%"></td>
</tr></table>
</details>

---

## Bileşenler

Kopyala-yapıştır kütüphane: her dosya tek başına projeye eklenir, yalnızca token
sınıflarına ve `cn()`'e dayanır, açık/koyu ve <!-- fact:palettes -->10<!-- /fact --> palette doğru görünür.
`/snippet <ad>` uyarlayarak kopyalar.

| Raf | Örnekler |
|---|---|
| **Temel** | `badge` · `avatar` · `divider` · `empty-state` · `reactions` |
| **Buton ve İkon** | `icon-button` (`aria-label` tipte zorunlu) · `button-group` · `split-button` · `copy-button` · `hold-button` · `kbd` |
| **Form Girişleri** | `date-picker` · `date-range-presets` · `number-field` · `input-otp` · `password-field` · `tag-input` · `file-dropzone` · `signature-pad` |
| **Seçim** | `switch` · `checkbox` · `segmented-control` · `combobox` (Türkçe arar) · `assignee-picker` · `channel-matrix` · `quick-poll` |
| **Gezinme** | `tabs` · `accordion` · `breadcrumb` · `stepper` · `toc-nav` · `marquee` |
| **Katmanlar** | `dialog` · `sheet` · `popover` · `tooltip` · `dropdown-menu` · `command-palette` (⌘K) · `filter-sheet` · `share-panel` · `product-tour` |
| **Geri Bildirim ve Yükleme** | `toast` · `banner-alert` · `meter` · `progress` · `skeleton` · `spinner` · `route-progress` |
| **Veri ve Verimlilik** | `data-table` · `record-list` · `tree-view` · `tree-table` · `stat` · `timeline` · `kanban-board` · `task-list` · `week-calendar` |
| **Grafikler** | `area-chart` · `line-chart` · `combo-chart` · `funnel-chart` · `sankey-chart` · `heatmap` · `ring-chart` · `radar-chart` · `activity-rings` |
| **Sakin Akış** | `profile-intro` · `shot-card` · `shot-grid` · `scroll-focus` · `media-lightbox` · `note-card` · `demo-frame` · `ruler-toc` · `status-icon` · `phase-checklist` · `approval-card` · `tool-policy-list` |
| **Hareket, Tanıtım, Yapay Zeka** | `pattern-bg` · `dissolve` · `slot-text` · `mesh-gradient` · `liquid-glass` · `app-window` · `thinking-orb` · `stream-text` · `tool-call` |

Tam liste, ne zaman hangisi ve bağımlılıklar: [`snippets/ui/README.md`](snippets/ui/README.md);
hepsi canlı olarak [kataloğun Bileşenler bölümünde](https://dev-starter-storybook.vercel.app/button).

Menü, açılır pencere ve konumlandırma gibi erişilebilirliği zor parçalar
[Base UI](https://base-ui.com) üzerinde, görünüm tamamen token'la. Ağaç ve
ağaç tablo WAI-ARIA klavye haritasını eksiksiz uygular (oklar, Home/End,
yazarak arama; `ı` ile `I`, `i` ile `İ` doğru eşleşir).

<table>
<tr><td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/ui-controls-dark.webp"><img alt="Yükleme, butonlar, katmanlar, seçim denetimleri" src=".github/readme/shots/ui-controls-light.webp" width="100%"></picture></td>
<td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/ui-data-dark.webp"><img alt="Ağaç, ağaç tablo, ölçüler, veri tablosu" src=".github/readme/shots/ui-data-light.webp" width="100%"></picture></td></tr>
<tr><td colspan="2"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/readme/shots/ui-forms-dark.webp"><img alt="Form denetimleri, rozet, adım ve zaman çizelgesi" src=".github/readme/shots/ui-forms-light.webp" width="100%"></picture></td></tr>
</table>

### Fontlar

[`snippets/fonts`](snippets/fonts) on hazır eşleşme taşır (`signature`, `editorial`,
`longform`, `product`, `playful` …); hepsi `latin-ext` ve ğ, ş, İ, ı için ekranda
denetlendi. Ölçülerek bulunan tuzaklar rehberde: `₺` bazı ailelerde yok,
Schibsted Grotesk'te `tabular-nums` virgülü açıyor, `capitalize` Türkçede
`Istanbul` üretiyor. → [`guides/09-typography.md`](guides/09-typography.md)

→ [`guides/10-component-library.md`](guides/10-component-library.md) · [`snippets/ui/README.md`](snippets/ui/README.md)

---

## Rehberler

Yeni bir projeye başlarken sırayla okunur; her kuralın yanında "neden" ve hangi
projede yaşandığı yazar.

| # | Rehber | Ne Anlatır |
|---|---|---|
| 00 | [Marka Kimliği](guides/00-brand-identity.md) | Değişmezler, proje türüne göre palet ve tema seçimi, yeni paletin ölçülerek türetilmesi |
| 01 | [Kickoff](guides/01-kickoff.md) | `/kickoff`'tan ilk deploy'a ilk gün ve ilk hafta listesi |
| 02 | [Tasarım Token'ları](guides/02-design-tokens.md) | İki katman, rol adları, `-ink`/`-wash`, punto ve twMerge tuzakları, kontrast |
| 03 | [Tema](guides/03-theming.md) | Çerez + sunucuda `data-theme`, view transition'lı buton, zemin katmanları |
| 04 | [Hareket](guides/04-motion.md) | LazyMotion, süre tablosu, Reveal kuralları, kaydırma ve sayfa geçişleri |
| 05 | [Bileşenler](guides/05-components.md) | Şablon bileşenleri, ekran düzeni sırası, boş/yükleme/hata durumları |
| 06 | [Next.js 16](guides/06-nextjs-16.md) | `proxy.ts`, async API'ler, önbellek katmanları, soft 404, React 19 formları |
| 07 | [Veri, Kimlik, Güvenlik](guides/07-data-auth-security.md) | Neon/Drizzle, migration disiplini, Auth.js sertleştirme, başlıklar |
| 08 | [Kalite ve Yayın](guides/08-quality-and-ship.md) | Commit öncesi kontroller, smoke testi, CWV, erişilebilirlik, deploy listesi |
| 09 | [Tipografi](guides/09-typography.md) | Font eşleşmeleri, Türkçe glif kontrolü, punto ölçeği |
| 10 | [Bileşen Kütüphanesi](guides/10-component-library.md) | Headless kütüphane kararı, klavye kısayolları, a11y listesi |
| 11 | [VPS, E-posta, Push](guides/11-vps-email-push.md) | Vercel dışı deploy (Actions → SSH → sürüm dizini), env senkronu, arama motoru açılışı, Resend, Web Push |

---

## Agent'lar ve Komutlar

```mermaid
flowchart TB
    subgraph Plan["Planlayanlar"]
        ST["strategist<br/><sub>pazar · yön · teknoloji · MVP</sub>"]
        RS["researcher<br/><sub>benzer çözümler, kaynaklı</sub>"]
        BA["business-analyst<br/><sub>kapsam · iş dağıtımı</sub>"]
    end
    subgraph Kuranlar["Geliştirenler"]
        UX["uiux"] --- FE["frontend"] --- BE["backend"] --- AG["agentic-ui"] --- QA["qa"]
    end
    subgraph Ölçenler["Kontrol Edenler"]
        DR["design-reviewer<br/><sub>ekran × tema × genişlik</sub>"]
        CE["content-editor<br/><sub>Türkçe dil ve doğruluk</sub>"]
        GT["gate<br/><sub>6+1 adımlı kontrol</sub>"]
    end
    DP["deploy"]
    ST --> BA --> Kuranlar --> Ölçenler --> DP

    classDef lead fill:#0d74c4,stroke:#0a5a9a,color:#fff
    class ST,GT lead
```

| Komut | Ne Yapar |
|---|---|
| `/kickoff [fikir]` | Fikri pazar araştırması, yön seçenekleri, teknoloji kararları ve MVP planına çevirir |
| `/roadmap [odak]` | Var olan projede sıradaki en değerli 5 işi, fırsatları ve dokunulmayacakları önerir |
| `/new-project` | Şablon + palet + tema + belgeler + hook doğrulama |
| `/plan` | Planlama aşamasını yürütür (P1→P6): belgeler + story'ler |
| `/grill [plan\|story]` | Kodlamadan önce planı sorguya çeker: karar ağacı ve önerili sorular |
| `/story [id]` | Story'yi baştan sona işler: alt agent'lara dağıtır → gate → commit |
| `/gate [story]` | 6+1 adımlı kalite kontrolü; sonuç ROUTEMAP'e yazılır, geçerse commit'e izin verilir |
| `/fix [tarif]` | Bug düzeltme akışı: önceliklendir → önce başarısız test → düzeltme → kayıt |
| `/research [konu]` | Benzer çözümleri kaynaklarıyla araştırır → docs/research/ |
| `/status` | Kaldığın yer + sıradaki en değerli 3 iş |
| `/retro` | Çıkarılan dersleri onayınla bilgi tabanına ekler |
| `/evolve` | Ekosistemin kendini güncelleme turu: sağlık kontrolü, eskiyen kısımlar, yeni araçlar |
| `/theme` | Paleti ve temayı uygular ya da günceller |
| `/snippet <ad>` | Bileşeni projeye uyarlayarak kopyalar |
| `/reference <bölüm>` | Gerçek bir sitenin bölümünü (menü, CTA, alt bilgi…) referans alır, yapısını projenin token'larıyla kurar |
| `/harvest <url>` | Beğenilen bir siteyi baştan sona tarar; ekosistemde olmayan desenleri token'larla yazıp kütüphaneye, Storybook'a ve bilgi tabanına işler |
| `/review-ui` | Token, kimlik, iki tema, ekran düzeni, a11y ve hareket incelemesi |
| `/check` | Build, typecheck, lint, test, token ve güvenlik sağlık kontrolü |
| `/agentic` | AI arayüzünde tool'ların nerede duracağı, kontrolün kimde olacağı |
| `/deploy` | Vercel yayın listesi |
| `/release` | Sürüm, changelog, etiket |
| `/eval <ad>` | Skill ya da subagent'ı cevabı bilinen örneklerle sınar, puanlar |
| `/new-game [ad]` | Mağazaya hazır web oyunu: araştırma, teknoloji kararları, iskelet, ilk sahne |

`.claude/agents/` altındaki <!-- fact:agents -->9<!-- /fact --> agent (`strategist`, `design-reviewer`,
`content-editor`, `gate`, `deploy`, `frontend`, `backend`, `qa`, `researcher`)
bootstrap ile `~/.claude/agents`'a symlink'lenir ve **her projede** kullanılabilir.
İşi ana oturum yönetir: her agent'a standart bir görev tanımı verir, sonucu
ROUTEMAP'e yazar ([`agents/AGENT_PROTOCOL.md`](agents/AGENT_PROTOCOL.md) → Orkestrasyon).
Rol tanımlarının tek kaynağı [`agents/`](agents).

---

## Bilgi Tabanı

| Dosya | İçerik |
|---|---|
| [`knowledge/mistakes.md`](knowledge/mistakes.md) | Yaşanan hatalar: belirti, sebep, çözüm, hangi projede (sayı yukarıdaki görselde) |
| [`knowledge/patterns.md`](knowledge/patterns.md) | Projelerden toplanmış, test edilmiş desenler |
| [`knowledge/decisions.md`](knowledge/decisions.md) | Ekosistem kararları ve neden değiştikleri |
| [`knowledge/tech-radar.md`](knowledge/tech-radar.md) | İhtiyaç → teknoloji: kullan / dene / bekle |
| [`knowledge/themes/`](knowledge/themes) | <!-- fact:themes -->8<!-- /fact --> projenin görsel hafızası |
| [`knowledge/live-projects-audit.md`](knowledge/live-projects-audit.md) | Canlı projelerin denetimi |

---

## Kalite Kontrolleri

Her push'ta CI şunları çalıştırır; biri başarısızsa merge yapılmaz.

| Kontrol | Ne Doğrular |
|---|---|
| `npm test` | Token sözleşmesi, palet × tema kontrastı (WCAG AA), `theme.css` ↔ `tokens.ts` eşitliği |
| `lint` · `typecheck` · `build` | Paketler sıfır uyarıyla |
| `verify:exports` · `verify:lock` | Paket giriş noktaları, kilit dosyası tutarlılığı |
| `verify:readme` | Görseller token'larla, belgelerdeki sayılar kaynakla güncel mi; göreli ve katalog bağlantıları açılıyor mu |
| `verify:agentic` | Agentic snippet'ler sabitlenmiş sürümlerle derleniyor mu |
| `verify:anatomy` | anatomy figür kiti iki şablonda build, tip, lint ve testten geçiyor mu |
| `test-hooks.sh` | Commit hook'larının davranışı |
| `test-slop-scan.sh` · `slop-scan.sh` | AI slop tarayıcısı kendi testinden geçiyor, şablonlar ve snippet'ler temiz |
| `health-check.sh` | Şablonlar yeni tech stack'te mi (Tailwind v4, flat ESLint, `proxy.ts`, `motion`) |

---

## Yeni Makine

[`machine/bootstrap.sh`](machine/bootstrap.sh) tekrar tekrar çalıştırılabilen bir
kurulum script'i: global `CLAUDE.md`'yi, yol kapsamlı global kuralları (`machine/rules/`),
komutları, agent'ları ve depodaki skill'leri `~/.claude`'a **symlink'ler** (kopyalamaz; tek kaynak burada kalır),
kullanılan taste-skill parçalarını ve anatomy figür kitini kurar, üzerine yazdığı her şeyi önce yedekler.
`--dry-run` ile ne yapacağını önceden gösterir. İzin listesi bilinçli olarak
taşınmaz (tek istisna: subagent'ların rol dosyasını okuyabilmesi için `Read(~/dev-starter/**)`); claude.ai eklentileri girişle kendiliğinden gelir.
→ [`machine/README.md`](machine/README.md)

---

<details>
<summary><b>Klasör Yapısı</b></summary>

```text
dev-starter/
├── guides/            projeye başlarken sırayla okunan rehberler
├── templates/
│   ├── nextjs-fullstack/   Next 16 · Auth.js · Neon/Drizzle · CI
│   ├── landing/            hero düzenleri · içerik tek dosyada
│   ├── agentic-chat/       AG-UI overlay
│   └── docs/               KICKOFF · PRODUCT · ROUTEMAP · ARCHITECTURE · SCREENS · DESIGN · STORY
├── snippets/
│   ├── ui/            kopyala-yapıştır bileşen kütüphanesi
│   ├── fonts/         Türkçe glif kontrolünden geçmiş font eşleşmeleri
│   └── *.tsx          reveal · theme-toggle · rolling-number · modal · toast …
├── packages/@ahmet/
│   ├── theme/         theme.css (sistem + palet) · tokens.ts · index.css
│   └── ui/            Surface · Button · motion varyantları · cn()
├── agents/            agent rol tanımları + AGENT_PROTOCOL
├── .claude/
│   ├── agents/        strategist · design-reviewer · content-editor · gate · deploy · frontend · backend · qa · researcher
│   └── commands/      slash komutları
├── knowledge/         mistakes · patterns · decisions · tech-radar · design-references · themes
├── rules/             geliştirme kuralları
├── phases/            planlama · geliştirme · uçtan uca test ve son düzeltmeler · yayın ve bakım
├── hooks/             gate-guard · quality-scan · routemap-sync · session-brief
├── scripts/           health-check · audit-project · slop-scan · verify-* · build-readme-assets
└── machine/           bootstrap.sh · global CLAUDE.md + rules/ · taşınan skill'ler
```

</details>

<sub>MIT · Ahmet Akyapı · Değişiklik geçmişi: [CHANGELOG](CHANGELOG.md) · Katkı: [CONTRIBUTING](CONTRIBUTING.md)</sub>
