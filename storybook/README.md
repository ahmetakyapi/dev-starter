# storybook — dev-starter Görsel Kataloğu

**750+ hikaye** (güncel sayı Tanıtım sayfasında, derleme anında sayılır), her biri açık/koyu tema ve 10 palette. Storybook'un kendi kabuğu (sidebar, araç çubuğu, belge) da seçilen tema ve paletle döner:

| Bölüm | İçerik |
|-------|--------|
| **Tanıtım** (en üstte) | Kataloğun vitrini: ortalanmış başlık, iki eylem ve kabuğun aramasını açan kutu; altında katalogdaki gerçek bileşenlerden kurulmuş, çalışan bir kolaj (Pusula panosu, ekip oylaması, ayar kartı). Ardından katalog haritası (üç bölüm yan yana; sayılar ve bağlantılar hikaye dosyalarından, `stories/kapak/_harita.ts`), 15 raf, palet seçimi (numune föyü ile on palet eşit iki sütunda) ve kurulum. Paylaşım görseli bu kolajdan üretilir (`npm run og`) |

Kenar çubuğu üç bölüm, her öğe kendi adıyla bir tıkta:

| Bölüm | Öğeler |
|-------|--------|
| Başla | Tanıtım · Başlangıç (manifesto, kurallar) · **Her Şey Bir Arada** (bütün kütüphane tek uzun sayfada; kapsam 141/141) · Vitrin (gruplara göre seçilmiş örnekler, `snippets/ui/vitrin/`) |
| Kütüphane | Tema (renkler, 10 palet, tipografi, yüzeyler, grafik renkleri, hareket) · Bileşenler (13 raf: Temel → Tanıtım → Yapay Zeka; her biri varsayılan, durumlar, bütün varyantlar, `play`) · Grafikler (15 grafik + iki pano) · Bloklar · **Desenler** (35 token'lı zemin, Önizle ve Kopyala) |
| Uygulamada | **Pusula** (aynı bileşenlerle kurulmuş uygulama: 15 ekran) · Ekranlar (uygulama ekranları; açılış sayfası: tam sayfa, 8 üst bölüm varyantı, bölümler, sistem sayfaları) · Arşiv (Bileşen Kapsamı, Referanslar) |

Ekosistemin bileşenleri, ekranları ve temaları tek yerde, canlı: `snippets/ui`
kütüphanesinin her bileşeni bütün durumlarıyla, landing şablonunun ekranları,
uygulama ekranı kompozisyonları ve token'ların (renk, punto, yüzey, grafik,
hareket) görsel belgesi.

```bash
cd storybook && npm ci     # ilk sefer
npm run dev                # http://localhost:6006  (kökten: npm run storybook)
npm run build              # storybook-static/      (kökten: npm run storybook:build)
npm run typecheck          # hikayeler + snippet'ler + şablon, tek tip denetimi
```

## Kabuk (Yönetici Arayüzü)

- Tema `.storybook/manager-theme.ts`te, `tokens.ts`ten üretilir (açık + koyu);
  hex kopyası yok. `manager.ts` araç çubuğunu dinler (`SET_GLOBALS`,
  `GLOBALS_UPDATED`) ve `api.setOptions({ theme })` ile kabuğu döndürür.
- Sidebar seçimi, marka karosu ve odak halkası paletten: `paletteCss()`
  10 palet × 2 tema değişkeni üretir, `manager-head.html` kullanır.
  Seçiciler SB 10.6.3'te doğrulandı; Storybook yükseltmesinden sonra gözle denetle.
- Belge sayfası (`docs-container.tsx`) temayı izler, `lang: "tr"`.
- "yeni" etiketli bileşenin adının yanında "Yeni" hapı (`renderLabel`).
- Display yazı tipi Schibsted Grotesk; gövde Inter, kod JetBrains Mono.

## Üst Çubuk

- **Tema** (Açık / Koyu) → `<html data-theme>`, şablonun gerçek mekanizması.
- **Palet** (10 palet) → `<html data-palette>`; değerler şablonun
  `app/palettes.css`inden (tokens.ts'ten üretilir).
- **Accessibility** sekmesi her hikayede axe denetimini gösterir.

## Nasıl Bağlanır (tek kaynak, kopya yok)

Storybook hiçbir bileşenin ya da token'ın kopyasını tutmaz:

- CSS: `.storybook/preview.css` şablonun `globals.css`, `palettes.css` ve
  `landing.css` dosyalarını içe aktarır; Tailwind `@source` ile depo kökündeki
  snippet ve şablon dosyalarını tarar.
- `@/` takma adı içe aktaran dosyanın yerine göre çözülür
  (`.storybook/resolve-at.ts`): snippet'ler birbirini `@/components/ui/<ad>`
  ile bulur (önce `snippets/ui`, yoksa landing şablonunun `components/ui`),
  şablon dosyaları kendi kökünü görür.
- `tsconfig.json` çıplak paket adlarını (`react`, `next`, `motion`…) bu
  klasörün `node_modules`una yönlendirir: depo kökündeki dosyalar da aynı
  tipleri görür.

Bir snippet ya da token değişince hikaye kendiliğinden günceldir; kırılırsa
CI'daki **Storybook Build** işi (tip denetimi + derleme) yakalar.

## Kural: Adresler İngilizce

Görünen adlar (`title`, `name`) Türkçe; adres (URL) İngilizce. Her meta
İngilizce bir `id` taşır, her hikaye İngilizce adla dışa aktarılır:

```tsx
const meta = { title: "Bileşenler/Menü ve Pencereler/Araç İpucu", id: "tooltip", … }
export const Default: Story = { name: "Varsayılan" }   // → tooltip--default
```

Grup kimliği **kısa**: bileşenin dosya adı (`tooltip`, `area-chart`), en çok
24 harf, grup adı (Bileşenler/Menü ve Pencereler) adrese girmez. Tek hikayeli sayfada
dışa aktarım `Overview` (`colors--overview`), grup adı tekrar etmez.

Kısa yönlendirmeler (`vercel.json`): `/showcase`, `/references` (referans arşivi; `knowledge/references.md`ten okunur), `/demo` (örnek uygulama
Pusula; ekranı `/demo/inbox`, `/demo/settings`), `/gallery`, `/start`,
`/theme`, `/palettes`, bir bileşenin belgesi `/c/<ad>` (ör. `/c/tooltip`),
bir hikaye `/s/<ad>/<hikaye>` (ör. `/s/tooltip/default`). Eski `/pusula`
kalıcı olarak `/demo`ya yönlenir.

Araç çubuğu değerleri de adrese girer, bu yüzden ASCII: tema `light`/`dark`
(menüde "Açık"/"Koyu"), palet `signature`, `cobalt`… Örnek uygulamanın iç
adresleri de aynı kuralda: `?view=inbox&tag=gecikme&ticket=PSL-1186&page=2`
(İngilizce anahtar, küçük harfli slug değer; Türkçe ad yalnız ekranda).

Kimlik verilmezse Storybook Türkçe başlıktan `giriş--giris`, `i̇pucu` gibi
bozuk adresler üretir. `npm run check:ids` (CI'da derlemeden sonra) yalnızca
`a-z0-9-` ve Türkçe kelimesiz adreslere izin verir.

## Projeye Ekle Bloğu ve shadcn Kaydı

Bileşen belgesi (`/c/<ad>`) üç sekme: **Örnekler** (açılışta, önce bileşenin
kendisi), **Özellikler** (Türkçe prop tablosu) ve **Projeye Ekle**: shadcn,
dev-starter ve Claude Code kurulum komutları (kopyala butonlu), kaynak
bağlantıları, iç bileşen, şablon dosyası ve npm bağımlılıkları. Eski
`#kurulum` / `#projeye-al` adresleri Projeye Ekle sekmesini açar. Telefon
hikayeleri belgede 390 px iframe'de çizilir; yalnız `play`de farklılaşan ve
koyu tema kopyası hikayeler `!autodocs` ile belgede yok, testte var. Veri `snippets/ui/registry.json`dan (`.storybook/install-block.tsx`,
`parameters.docs.page`); eşleme meta `id`sinden, istisna kayıttaki `storyId`.
`public/r/*.json` shadcn kaydı, derlemede `/r/<ad>.json` olarak yayınlanır
(`staticDirs`). İkisi de `npm run registry:ui` ile üretilir (depo kökü).

## Web / Mobil ve Kenar Çubuğu İkonları

Sekmelerin yanındaki **Web | Mobil** anahtarı (kaydırırken üstte kalır) her
örneği telefon gövdesinde, 390 px'lik kendi iframe'inde açar (`sm:`/`lg:`
gerçekten telefon genişliğini görür); ekran örnekleri tam boy ve içinde kayar,
"Tam Ekran Aç" tek hikayeyi Mobil genişlikte açar. Seçim tarayıcıda kalır;
telefondan açılan belgede anahtar yok. Tek hikaye görünümünde araç
çubuğundaki genişlik seçici: Mobil (390), Tablet (834), Masaüstü (1440).

Kenar çubuğundaki her satırın ikonu `scripts/sidebar-icons.mjs`ten gelir
(lucide → CSS maskesi, `.storybook/manager-head.html`). Yeni bileşen eklenince
oraya `kimlik: "İkonAdı"` satırı, sonra `node scripts/sidebar-icons.mjs`.
Görünen ad gündelik Türkçe; terim İngilizcesiyle biliniyorsa parantezde
("İpucu (Tooltip)").

## Hikaye Yazarken

`stories/_lib/Frame.tsx` → `Frame`, `Gallery`, `Cell`, `Screen` çerçeveleri:
vitrin düzeni: büyük gri kuyu, altında ad. Başlıklar Türkçe hiyerarşi
(`Bileşenler/Menü ve Pencereler/Diyalog`), hikaye adları Türkçe, veri gerçekçi Türkçe,
renk yalnızca token sınıfından. Etkileşimli bileşende `play` ile bir
etkileşimi sına (`storybook/test`).

Sürümler sabit (`storybook` 10.6.3): 10.6.2'nin Next taklidinde
`LayoutRouterContext.parentRenderTree` yoktu ve Next 16.4'ün `useRouter`ı
çöküyordu; 10.6.3 bunu düzeltti. Yükseltmeden önce derleyip bir hikayeyi çiz.

## Doğrulama (Kasım 2026)

Her grup hikayeleri açık/koyu × 390/1280'de çizildi: `play` sonucu, konsol
hatası, yatay taşma ve axe (ham + eklenti). Yakalanan snippet hataları
kaynağında düzeltildi (chat-composer menü çökmesi, command-palette listbox,
bildirim zili adı, stat/chart-card/textarea/time-field kontrastı,
date-picker diyalog adı, number-field taşması, grafiklerin hareket
azaltmada ekran dışında boş kalması, sr-only tabloların telefonda taşırması).

## Bilinen Sınırlar

- `data-table` yapışkan ilk sütunun zemini `page`/`surface` seçer; `bg-overlay`
  karo içinde koyuda bir ton koyu görünür (`stickyFirst={false}`).
- `data-table` kaydırma solması (`animation-timeline: scroll()`) taşan
  tabloda bitmeyen animasyon sayılır; geçiş bekleyen testler onu dışlamalı.
- `route-progress` aynı adrese (yalnız sorgu değişen) bağlantıda da başlar ve
  10 sn güvenlik durdurmasına kadar kalır.
- Yerel `<dialog>`a sentetik Escape test ortamında `cancel` üretmez; hikayeler
  "Kapat" butonunu kullanır.
- Takvimdeki "bugün" işareti gerçek saate bağlı; sabit sahte veri 2 Kasım 2026.

