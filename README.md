<p>
<a href="https://dev-starter-storybook.vercel.app/">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/cover-dark.webp">
  <img alt="dev-starter: Tek Kimlik, On Palet ve İki Tema. Sağda katalogdaki gerçek ekranlardan bir duvar: raporlar, hero'lar, bir satış sayfası ve panolar, farklı paletlerde" src=".github/readme/cover-light.webp" width="100%">
</picture>
</a>
</p>

<p align="center">
  <a href="https://dev-starter-storybook.vercel.app/"><b>Canlı Katalog</b></a> ·
  <a href="https://dev-starter-storybook.vercel.app/heroes">Hero'lar</a> ·
  <a href="https://dev-starter-storybook.vercel.app/screens">Ekranlar</a> ·
  <a href="https://dev-starter-storybook.vercel.app/components">Bileşenler</a> ·
  <a href="#60-saniyede-başla">Başla</a> ·
  <a href="CHANGELOG.md">Değişiklikler</a>
</p>

<p align="center">
  <a href="https://github.com/ahmetakyapi/dev-starter/actions/workflows/ci.yml"><img alt="CI durumu" src="https://github.com/ahmetakyapi/dev-starter/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://www.npmjs.com/package/@ahmetakyapi/ui"><img alt="@ahmetakyapi/ui npm sürümü" src="https://img.shields.io/npm/v/@ahmetakyapi/ui?label=ui&color=0d74c4"></a>
  <a href="https://www.npmjs.com/package/@ahmetakyapi/theme"><img alt="@ahmetakyapi/theme npm sürümü" src="https://img.shields.io/npm/v/@ahmetakyapi/theme?label=theme&color=0d74c4"></a>
  <a href="LICENSE"><img alt="MIT lisansı" src="https://img.shields.io/badge/lisans-MIT-54677c"></a>
</p>

Yeni bir projeye başlarken alıp kullandığım her şey: kopyalanabilir bileşenler,
hazır ekranlar, Next.js şablonları ve işi baştan sona götüren Claude Code
agent'ları. Bir renk seçersin, hepsi birlikte döner; açık ve koyu tema hazır gelir.

**Next.js 16 · React 19 · Tailwind CSS 4 · Motion · TypeScript**

## 60 Saniyede Başla

Üç yol var; üçü de aynı bileşenleri ve renkleri kullanır.

**Var olan projeye parça ekle.** Kod projene kopyalanır, senin olur:

```bash
# Bir kez: renkler ve yazı tipleri
npx shadcn@latest add https://dev-starter-storybook.vercel.app/r/tokens.json

# Sonra istediğin bileşen ya da ekran
npx shadcn@latest add https://dev-starter-storybook.vercel.app/r/date-picker.json
```

Komut, kod ve agent'a verilecek metin her örneğin **Projeye Ekle** sekmesinde yazar.

**Paket olarak kur.** <!-- fact:kit-components -->226<!-- /fact --> bileşen tek pakette, güncelleme sürümle gelir:

```bash
npm install @ahmetakyapi/theme @ahmetakyapi/ui motion lucide-react
```

```css
/* app/globals.css */
@import "tailwindcss";
@import "@ahmetakyapi/theme/theme.css";
@import "@ahmetakyapi/ui/source.css";
```

**Fikirden yeni proje aç.** Claude Code ile; agent önce araştırır, sonra şablonu kurar:

```bash
git clone https://github.com/ahmetakyapi/dev-starter ~/dev-starter

# Ne bağlayacağını gösterir; beğenirsen --dry-run olmadan çalıştır
bash ~/dev-starter/machine/bootstrap.sh --dry-run
```

```text
/kickoff ergoterapistler için seans takip uygulaması
```

## Hazır Örnekler

Hero, landing, bölüm, uygulama ekranı ve iki tam örnek proje. Her biri canlı
açılır; telefon, tablet ve masaüstü genişliğinde gezilir, kodu tek komutla alınır.

<table>
<tr>
<td width="50%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-vista"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-vista-dark.webp"><img alt="Manzara hero'su: tek zirve, gökte serif başlık, saat seçici" src="storybook/public/thumbs/hero-vista-light.webp" width="100%"></picture></a><br><sub><b>Manzara</b> · Hero</sub></td>
<td width="50%" valign="top"><a href="https://dev-starter-storybook.vercel.app/screens?example=screen-traffic"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/screen-traffic-dark.webp"><img alt="Trafik raporu ekranı: ölçü şeridi ve alan grafiği" src="storybook/public/thumbs/screen-traffic-light.webp" width="100%"></picture></a><br><sub><b>Trafik Raporu</b> · Ekran</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://dev-starter-storybook.vercel.app/landings?example=landing-product"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/landing-product-dark.webp"><img alt="Tek ürün satış sayfası: ürün görseli, renk seçimi ve sepet" src="storybook/public/thumbs/landing-product-light.webp" width="100%"></picture></a><br><sub><b>Tek Ürün Satış Sayfası</b> · Landing</sub></td>
<td width="50%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-band"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-band-dark.webp"><img alt="Finans hero'su: altın tonlu sahnede ödeme kartları" src="storybook/public/thumbs/hero-band-light.webp" width="100%"></picture></a><br><sub><b>Daralan Bant</b> · Hero</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://dev-starter-storybook.vercel.app/screens?example=screen-automations"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/screen-automations-dark.webp"><img alt="Otomasyonlar ekranı: gün başına kredi grafiği" src="storybook/public/thumbs/screen-automations-light.webp" width="100%"></picture></a><br><sub><b>Otomasyonlar</b> · Ekran</sub></td>
<td width="50%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-devices"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-devices-dark.webp"><img alt="Üç telefonlu uygulama hero'su" src="storybook/public/thumbs/hero-devices-light.webp" width="100%"></picture></a><br><sub><b>Üç Telefon</b> · Hero</sub></td>
</tr>
<tr>
<td width="50%" valign="top"><a href="https://dev-starter-storybook.vercel.app/sections?example=section-sky-columns"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/section-sky-columns-dark.webp"><img alt="Üç gök mavisi kartlı özellik bölümü" src="storybook/public/thumbs/section-sky-columns-light.webp" width="100%"></picture></a><br><sub><b>Üç Sütun Gökyüzü</b> · Bölüm</sub></td>
<td width="50%" valign="top"><a href="https://dev-starter-storybook.vercel.app/projects?example=project-portal"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/project-portal-dark.webp"><img alt="Portal örnek projesi: arıza ve kesintiler sayfası" src="storybook/public/thumbs/project-portal-light.webp" width="100%"></picture></a><br><sub><b>Portal</b> · Örnek Proje</sub></td>
</tr>
</table>

[Hero'lar](https://dev-starter-storybook.vercel.app/heroes) · [Landing](https://dev-starter-storybook.vercel.app/landings) · [Bölümler](https://dev-starter-storybook.vercel.app/sections) · [Uygulama Ekranları](https://dev-starter-storybook.vercel.app/screens) · [Örnek Projeler](https://dev-starter-storybook.vercel.app/projects)

## Bileşenler

Katalogda <!-- fact:components -->262<!-- /fact --> bileşen var: form, tablo, grafik, takvim, pencere, yapay zeka
arayüzü. Hepsi klavyeyle kullanılır, iki temada ve <!-- fact:palettes -->10<!-- /fact --> palette aynı kalitede durur.

<p>
<a href="https://dev-starter-storybook.vercel.app/components">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/components-dark.webp">
  <img alt="Yirmi dört bileşenden bir pano: alan grafiği, halkalar, renk seçici, takvim, kanban, akış grafiği, entegrasyon kartları ve daha fazlası" src=".github/readme/components-light.webp" width="100%">
</picture>
</a>
</p>

[Bütün Bileşenler](https://dev-starter-storybook.vercel.app/components) canlı olarak katalogda; ne zaman hangisi:
[`snippets/ui/README.md`](snippets/ui/README.md).

## Tek Kimlik ve On Palet

Projeden projeye değişen tek şey palet. Yazı ölçeği, köşeler, hareket ve
bileşen davranışı aynı kalır; proje kendi rengini alır.

<p>
<a href="https://dev-starter-storybook.vercel.app/">
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset=".github/readme/tour-still.webp">
  <img alt="Kataloğun karşılama sayfası kullanılırken: başlıktaki renge basınca palet, temaya basınca tema değişiyor; sahnede örnekler geziliyor ve telefon görünümüne geçiliyor" src=".github/readme/tour.webp" width="100%">
</picture>
</a>
</p>

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/palettes-dark.svg">
  <img alt="On palet: her birinin marka karosu, başlık degradesi, rol renkleri ve butonu" src=".github/readme/palettes-light.svg" width="100%">
</picture>
</p>

Her palet iki temada WCAG AA kontrastına göre test edilir. Seçim rehberi:
[`guides/00-brand-identity.md`](guides/00-brand-identity.md) · canlı: [Paletler](https://dev-starter-storybook.vercel.app/palettes).

<details>
<summary><b>Hareket Eğrisi ve Süreler</b></summary>
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/motion-dark.svg">
  <img alt="Marka eğrisi ve süre tablosu" src=".github/readme/motion-light.svg" width="100%">
</picture>

Bütün geçişler tek eğriyle; hareketi azaltan kullanıcıda durağan. → [`guides/04-motion.md`](guides/04-motion.md)

</details>

## Şablonlar

| Şablon | Ne Zaman | İçinde |
|---|---|---|
| [`nextjs-fullstack`](templates/nextjs-fullstack) | Ürün, panel, girişli uygulama | Auth.js, Neon + Drizzle, zod, güvenlik başlıkları, testler, CI |
| [`landing`](templates/landing) | Tanıtım sayfası, portfolyo | <!-- fact:heroes -->19<!-- /fact --> hero düzeni, bütün metin tek dosyada, SEO hazır |
| [`agentic-chat`](templates/agentic-chat) | Yapay zeka agent'ı olan arayüz | AG-UI + CopilotKit, sabit sürümler, senaryo testleri |
| [`docs`](templates/docs) | Her proje | Ürün, mimari, ekran ve yol haritası belgelerinin boş halleri |

<details>
<summary><b>Landing Şablonundaki 19 Hero</b> (tek satırla değişir: <code>hero.variant</code>)</summary>
<br>

<table>
<tr>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-showcase"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-showcase-dark.webp"><img alt="showcase hero düzeni" src="storybook/public/thumbs/hero-showcase-light.webp" width="100%"></picture></a><br><sub><code>showcase</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-editorial-split"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-editorial-split-dark.webp"><img alt="editorial-split hero düzeni" src="storybook/public/thumbs/hero-editorial-split-light.webp" width="100%"></picture></a><br><sub><code>editorial-split</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-statement"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-statement-dark.webp"><img alt="statement hero düzeni" src="storybook/public/thumbs/hero-statement-light.webp" width="100%"></picture></a><br><sub><code>statement</code></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-product-frame"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-product-frame-dark.webp"><img alt="product-frame hero düzeni" src="storybook/public/thumbs/hero-product-frame-light.webp" width="100%"></picture></a><br><sub><code>product-frame</code> · <code>horizon</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-live-data"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-live-data-dark.webp"><img alt="live-data hero düzeni" src="storybook/public/thumbs/hero-live-data-light.webp" width="100%"></picture></a><br><sub><code>live-data</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-bento"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-bento-dark.webp"><img alt="bento hero düzeni" src="storybook/public/thumbs/hero-bento-light.webp" width="100%"></picture></a><br><sub><code>bento</code></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-minimal"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-minimal-dark.webp"><img alt="minimal hero düzeni" src="storybook/public/thumbs/hero-minimal-light.webp" width="100%"></picture></a><br><sub><code>minimal</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-scroll-stage"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-scroll-stage-dark.webp"><img alt="scroll-stage hero düzeni" src="storybook/public/thumbs/hero-scroll-stage-light.webp" width="100%"></picture></a><br><sub><code>scroll-stage</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-atmosphere"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-atmosphere-dark.webp"><img alt="atmosphere hero düzeni" src="storybook/public/thumbs/hero-atmosphere-light.webp" width="100%"></picture></a><br><sub><code>atmosphere</code></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-floating"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-floating-dark.webp"><img alt="floating hero düzeni" src="storybook/public/thumbs/hero-floating-light.webp" width="100%"></picture></a><br><sub><code>floating</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-corner"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-corner-dark.webp"><img alt="corner hero düzeni" src="storybook/public/thumbs/hero-corner-light.webp" width="100%"></picture></a><br><sub><code>corner</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-calm"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-calm-dark.webp"><img alt="calm hero düzeni" src="storybook/public/thumbs/hero-calm-light.webp" width="100%"></picture></a><br><sub><code>calm</code></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-gallery"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-gallery-dark.webp"><img alt="gallery hero düzeni" src="storybook/public/thumbs/hero-gallery-light.webp" width="100%"></picture></a><br><sub><code>gallery</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-framed"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-framed-dark.webp"><img alt="framed hero düzeni" src="storybook/public/thumbs/hero-framed-light.webp" width="100%"></picture></a><br><sub><code>framed</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-prompt"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-prompt-dark.webp"><img alt="prompt hero düzeni" src="storybook/public/thumbs/hero-prompt-light.webp" width="100%"></picture></a><br><sub><code>prompt</code></sub></td>
</tr>
<tr>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-vista"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-vista-dark.webp"><img alt="vista hero düzeni" src="storybook/public/thumbs/hero-vista-light.webp" width="100%"></picture></a><br><sub><code>vista</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-flow"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-flow-dark.webp"><img alt="flow hero düzeni" src="storybook/public/thumbs/hero-flow-light.webp" width="100%"></picture></a><br><sub><code>flow</code></sub></td>
<td width="33%" valign="top"><a href="https://dev-starter-storybook.vercel.app/heroes?example=hero-devices"><picture><source media="(prefers-color-scheme: dark)" srcset="storybook/public/thumbs/hero-devices-dark.webp"><img alt="devices hero düzeni" src="storybook/public/thumbs/hero-devices-light.webp" width="100%"></picture></a><br><sub><code>devices</code></sub></td>
</tr>
</table>

</details>

## Agent'larla Çalışmak

Bir fikir yazarsın; agent'lar araştırır, planlar, kurar, denetler. Yalnız yönü
değiştiren kararları sana sorarlar.

```mermaid
flowchart LR
    A([Fikir]) --> K["/kickoff<br/>araştır ve yön öner"]
    K --> N["/new-project<br/>şablon ve palet"]
    N --> S["/story<br/>ekranı ya da API'yi kur"]
    S --> G["/gate<br/>denetle"]
    G -->|düzelt| S
    G --> P["/deploy<br/>yayına al"]
    P -.->|/roadmap| S

    classDef step fill:#0d74c4,stroke:#0a5a9a,color:#fff
    class K,N,S,G,P step
```

Kurulumdan sonra <!-- fact:agents -->9<!-- /fact --> agent (`strategist`, `researcher`, `frontend`, `backend`, `qa`, `design-reviewer`,
`content-editor`, `gate`, `deploy`) ve <!-- fact:commands -->23<!-- /fact --> komut gelir; `/harvest` ve `/evolve`
dışındakiler her projede çalışır. Yanlarında oyun, hareket, arayüz davranışı, mağaza kontrolü gibi
işler için hazır skill'ler var: [`machine/skills/`](machine/skills).
Nasıl iş bölüştükleri: [`agents/AGENT_PROTOCOL.md`](agents/AGENT_PROTOCOL.md).

<details>
<summary><b>Bütün Komutlar</b></summary>
<br>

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

</details>

## Rehberler ve Bilgi Tabanı

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/stats-dark.svg">
  <img alt="dev-starter sayıları: rehber, bileşen, kayıtlı agent, komut, kayıtlı hata" src=".github/readme/stats-light.svg" width="100%">
</picture>
</p>

Rehberler sırayla okunur; her kuralın yanında nedeni yazar. Yaşanan her hata da
kayıtlıdır: belirtisi, sebebi, çözümü. Kataloğun görsel dili [Sakin Akış](knowledge/design-directions.md),
şema ve akış çizimleri [Açıklayıcı Figürler](machine/skills/motion-film/reference/explainer-figure.md) rehberinde.

<details>
<summary><b>Rehberler</b></summary>
<br>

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

</details>

<details>
<summary><b>Bilgi Tabanı</b></summary>
<br>

| Dosya | İçerik |
|---|---|
| [`knowledge/mistakes.md`](knowledge/mistakes.md) | Yaşanan hatalar: belirti, sebep, çözüm, hangi projede (sayı yukarıdaki görselde) |
| [`knowledge/patterns.md`](knowledge/patterns.md) | Projelerden toplanmış, test edilmiş desenler |
| [`knowledge/decisions.md`](knowledge/decisions.md) | Ekosistem kararları ve neden değiştikleri |
| [`knowledge/tech-radar.md`](knowledge/tech-radar.md) | İhtiyaç → teknoloji: kullan / dene / bekle |
| [`knowledge/themes/`](knowledge/themes) | <!-- fact:themes -->8<!-- /fact --> projenin görsel hafızası |
| [`knowledge/live-projects-audit.md`](knowledge/live-projects-audit.md) | Canlı projelerin denetimi |

</details>

## Kalite

Bileşene dokunan her PR'da bütün örnekler gerçek tarayıcıda denenir: etkileşim,
erişilebilirlik, kontrast ve kopyalanan kodun derlenmesi.

<details>
<summary><b>CI'da Koşan Kontroller</b></summary>
<br>

| Kontrol | Ne Doğrular |
|---|---|
| `npm test` | Token sözleşmesi, palet × tema kontrastı (WCAG AA), `theme.css` ↔ `tokens.ts` eşitliği |
| `lint` · `typecheck` · `build` | Paketler sıfır uyarıyla |
| `verify:exports` · `verify:lock` | Paket giriş noktaları, kilit dosyası tutarlılığı |
| `verify:registry` · `verify:kit` | shadcn kaydı ve npm kiti `snippets/ui` kaynağıyla aynı mı |
| `verify:usages` | Bileşenlerin baş yorumundaki kullanım örnekleri derleniyor mu |
| `verify:readme` | Görseller token'larla, belgelerdeki sayılar kaynakla güncel mi; göreli ve katalog bağlantıları açılıyor mu |
| `verify:agentic` | Agentic snippet'ler sabitlenmiş sürümlerle derleniyor mu |
| `verify:anatomy` | anatomy figür kiti iki şablonda build, tip, lint ve testten geçiyor mu |
| `test-hooks.sh` | Commit hook'larının davranışı |
| `test-slop-scan.sh` · `slop-scan.sh` | AI slop tarayıcısı kendi testinden geçiyor, şablonlar ve snippet'ler temiz |
| `health-check.sh` | Şablonlar yeni tech stack'te mi (Tailwind v4, flat ESLint, `proxy.ts`, `motion`) |
| Hikaye testleri · `check:ground` · `check:copies` | Örnekler çalışıyor mu, hero'da yazı zemininden ayrılıyor mu, kopyalanan kod derleniyor mu |

</details>

<details>
<summary><b>Yeni Makine Kurulumu</b></summary>
<br>

[`machine/bootstrap.sh`](machine/bootstrap.sh) global kuralları, komutları, agent'ları ve
skill'leri `~/.claude` altına bağlar; kopya çıkarmaz, üzerine yazacağı dosyayı önce yedekler.
Tekrar çalıştırılabilir, `--dry-run` ne yapacağını gösterir. → [`machine/README.md`](machine/README.md)

</details>

<details>
<summary><b>Klasör Yapısı</b></summary>
<br>

```text
dev-starter/
├── guides/            projeye başlarken sırayla okunan rehberler
├── templates/
│   ├── nextjs-fullstack/   Next 16 · Auth.js · Neon/Drizzle · CI
│   ├── landing/            hero düzenleri · içerik tek dosyada
│   ├── agentic-chat/       AG-UI overlay
│   └── docs/               KICKOFF · PRODUCT · ROUTEMAP · ARCHITECTURE · SCREENS · DESIGN · STORY · DECLINED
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
│   ├── commands/      slash komutları
│   ├── rules/         bu deponun yol kapsamlı kuralları
│   └── skills/        clone-website
├── storybook/         canlı katalog (kendi kilidiyle)
├── evals/             agent ve skill sınavları (`/eval`)
├── tests/             paket sözleşmesi, kayıt ve README testleri
├── docs/              ekosistem haritası, puan kartı, denetimler
├── knowledge/         mistakes · patterns · decisions · tech-radar · design-references · themes
├── rules/             geliştirme kuralları
├── phases/            planlama · geliştirme · uçtan uca test ve son düzeltmeler · yayın ve bakım
├── hooks/             gate-guard · quality-scan · routemap-sync · session-brief · git-pre-commit
├── scripts/           health-check · audit-project · slop-scan · verify-* · build-readme-assets
└── machine/           bootstrap.sh · global CLAUDE.md + rules/ · taşınan skill'ler
```

</details>

---

<p align="center"><sub>MIT · Ahmet Akyapı · <a href="CONTRIBUTING.md">Katkı</a> · <a href="CHANGELOG.md">Değişiklik Geçmişi</a></sub></p>
