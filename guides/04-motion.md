# 04 — Hareket

Hareket bir bilgi taşır: neyin nereden geldiğini, neyin değiştiğini, neyin
beklendiğini. Taşımıyorsa süs olur ve süs, okuyucunun beklediği her
milisaniyede vergi keser. Ekosistem kuralı: **basit şey CSS'le, orkestrasyon
`motion/react` ile.** GSAP yok.

> Bu rehber arayüz hareketi içindir (giriş, geri bildirim, geçiş). Saniyelerce
> süren, izlenen bir **film** (bekleme/açılış filmi, tanıtım videosu, kinetik
> yazı sekansı, HTML → MP4) için `motion-film` skill'i:
> `~/dev-starter/machine/skills/motion-film/SKILL.md`.

---

## 1. Kütüphane: `motion/react`, LazyMotion + `m`

Kütüphanenin güncel adı `motion` (eski paket adı `framer-motion`); import yolu
`motion/react`. Yeni projede `framer-motion` kurulmaz.

```tsx
// components/motion/MotionProvider.tsx
"use client";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
```

```tsx
// bileşende
import * as m from "motion/react-m";        // ya da: import { m } from "motion/react"
<m.div animate={{ opacity: 1 }} />
```

- **`m` + LazyMotion:** `motion.div` bütün özellikleri (sürükleme, layout,
  jestler) bileşenle birlikte indirir; `m.div` özelliksiz gelir (~4,6 KB) ve
  yalnızca sağlayıcıda seçilen özellik paketini (`domAnimation`) yükler.
- **`strict`:** biri yanlışlıkla `motion.div` yazarsa çalışma anında hata
  verir; sessizce paketi büyütmez (`mistakes.md` #36).
- **`reducedMotion="user"`:** işletim sistemi tercihini her animasyona uygular;
  transform hareketleri kapanır, opaklık kalır.
- Sürükleme ya da `layout` animasyonu gerekiyorsa `domMax` — yalnızca o
  ekranın sağlayıcısında.

---

## 2. Sabitler: `lib/motion.ts`

```ts
// lib/motion.ts — "use client" DEĞİL: sunucu bileşeni de okur
import type { Transition } from "motion/react";

export const EASE = [0.22, 1, 0.36, 1] as const;

export const DUR = { fast: 0.16, base: 0.28, slow: 0.5, page: 0.6 } as const;

export const SPRING = {
  snappy: { type: "spring", stiffness: 500, damping: 40 },
  soft: { type: "spring", stiffness: 120, damping: 22, mass: 0.8 },
} as const;

export const STAGGER = 0.06;

// Eğri ailesinin öteki üçü (CSS karşılıkları aşağıda)
export const EASE_IN = [0.64, 0, 0.78, 0] as const;   // çıkış
export const EASE_LOOP = [0.37, 0, 0.63, 1] as const; // döngü
export const EASE_MOVE = [0.76, 0, 0.24, 1] as const; // taşıma

// Çıkış: süre girişin %55'i (ms'ye yuvarlı saniye), eğri EASE_IN
export function exitOf(enter: number): Transition {
  return { duration: Math.round(enter * 0.55 * 1000) / 1000, ease: EASE_IN };
}

export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE } },
} as const;
```

**Neden `"use client"` değil:** `"use client"` bir modülden dışa aktarılan
DEĞER sunucu bileşenine gerçek değer olarak gelmez, istemci referansına
dönüşür; ne derleme ne çalışma zamanı uyarır (Açılış Zili, `mistakes.md`).
Sabitler nötr modülde durur.

CSS tarafında aynı eğri token'dır ve **her geçişin varsayılanıdır:**

```css
:root { --ease-brand: cubic-bezier(0.22, 1, 0.36, 1); }
@theme {
  --default-transition-timing-function: var(--ease-brand);
  --default-transition-duration: 180ms;
}
```

Açılış Zili'nde 114 `transition-colors` iki farklı ritimde çalışıyordu
(Tailwind varsayılanı ve marka eğrisi); varsayılanı değiştirmek hepsini tek
satırda hizaladı.

**Tuzak: modül CSS'i bu varsayılanı ALMAZ.** `--default-transition-*` yalnız
Tailwind'in `transition-*` yardımcılarına gider; `.module.css`te eğrisiz
yazılmış `transition: opacity 200ms` tarayıcının `ease`ine düşer. Açılış
Zili'nde 43 dosyada 318 geçiş böyleydi (12 Ekim 2026). Modül CSS'inde eğri
her zaman açık yazılır. Eğri ailesi dört token, elle `cubic-bezier` yok:

```css
--ease-brand:    cubic-bezier(0.22, 1, 0.36, 1);  /* giriş, ease-out-quint */
--ease-brand-in: cubic-bezier(0.64, 0, 0.78, 0);  /* çıkış, ease-in-quint */
--ease-loop:     cubic-bezier(0.37, 0, 0.63, 1);  /* simetrik döngü, ease-in-out-sine */
--ease-move:     cubic-bezier(0.76, 0, 0.24, 1);  /* ekran boyunca taşıma, ease-in-out-quart */
```

JS'te çıkış tek yardımcıdan: `exitOf(girişSaniyesi)` → süre girişin %55'i,
eğri ease-in. motion'da `exit={{ opacity: 0, transition: exitOf(0.16) }}`;
yalnız süre gerekirse `exitOf(d).duration`. Dört CSS tokenı
`@ahmetakyapi/theme`de ve iki şablonun `app/globals.css`inde, JS dizileri
(`EASE_IN`, `EASE_LOOP`, `EASE_MOVE`) ve `exitOf` paketin `variants`ında
(`@ahmetakyapi/ui/core`) ve şablonların `lib/motion.ts`inde; tema tokenında
`motion.easeIn/easeLoop/easeMove`. Değerlerin eşitliğini
`tests/contract.test.ts` korur. Tailwind'de `ease-brand-in`, `ease-move`
yardımcı sınıf olarak da gelir.

---

## 3. Süre Tablosu

| Tür | Süre | Örnek |
|-----|------|-------|
| Mikro | 120–180 ms | Hover rengi, buton basışı, onay işareti |
| Panel | 240–320 ms | Açılır menü, akordeon, sekme alt çizgisi, çekmece |
| Sayfa | 400–600 ms | Kahraman girişi, rota geçişi, tema dairesi |
| Ortam | ≥ 8 s, döngü | Aurora sürüklenmesi (yalnız görünürken) |

- Çıkış girişten kısa (%50–60) ve ease-in: kapanan şey beklenmez, hızlanarak gider.
- Kullanıcının tetiklediği hareket 300 ms'yi nadiren geçer; geçerse "yavaş
  site" diye okunur.
- Bir ekranda en fazla **bir** sayfa ölçeğinde hareket.
- **İstisna, yer değiştirme:** sıralanan satır, yuvarlanan rakam, kayan harf
  okunabilsin diye 400-600 ms `--ease-move` alır (`interaction-craft` →
  `reference/lists.md`, `text.md`). Mesafeye göre süren yüzey
  `clamp(240, 160 + 7·√d, 520)` ms.

---

## 4. Reveal Kuralları

```tsx
// components/motion/Reveal.tsx
"use client";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import { DUR, EASE } from "@/lib/motion";

export function Reveal({ children, delay = 0, y = 16 }: { children: React.ReactNode; delay?: number; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <m.div
      initial={reduce ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: reduce ? 0 : DUR.slow, delay: reduce ? 0 : delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}
```

Dört kural, dördü de yaşandı:

1. **Reduced-motion'da `initial={false}` KULLANMA.** SSR HTML'i `opacity: 0`
   ile gelir; `initial={false}` kütüphaneye "zaten hedefte" der ve
   `whileInView` hiç tetiklenmez: içerik kalıcı görünmez kalır (simayahi,
   Playwright ile teşhis). `initial` hedefini değiştir.
2. **Kahraman ve LCP öğesi Reveal'e sarılmaz.** `opacity: 0` ile başlayan
   bir öğe tarayıcı için "boyanmamış" demektir; LCP hidrasyon + animasyon
   süresi kadar gecikir. Kahraman ya hiç hareket etmez ya da yalnızca CSS
   ile, `opacity` 0'dan değil 0,01'den başlayarak.
3. **`once: true`.** Geri kaydırınca tekrar oynayan içerik titrer gibi okunur
   (keskealsaydim).
4. **Negatif `margin` verme.** Motion onu IntersectionObserver `rootMargin`i
   yapar ve kökü dört kenardan daraltır: sayfanın başına ya da sonuna düşen
   küçük öğe (alt bilgi satırı, son kart) hiç kesişmez, `opacity: 0`da kalır.
   `amount` eşiği de çözüm değil; ekranın birkaç katı uzun blok o oranı hiç
   göremez.

JavaScript kapalıyken de içerik görünmeli: kritik metni Reveal'in dışında
tut ya da CSS sürümünü kullan (§ 7).

---

## 5. Stagger

```tsx
<m.ul initial="hidden" whileInView="show" viewport={{ once: true }}
      variants={{ show: { transition: { staggerChildren: STAGGER } } }}>
  {items.map((it) => <m.li key={it.id} variants={fadeUp}>{it.title}</m.li>)}
</m.ul>
```

- Gecikme 40–80 ms; toplam kademe **≤ 400 ms**. On iki kartlık ızgarada
  kademe dördüncü öğeden sonra sabitlenir (Açılış Zili `.page-enter`:
  `:nth-child(n + 4)` hep 135 ms).
- Kademe okuma sırasını izler. Izgarada satır satır, rastgele değil.

---

## 6. `layoutId`

Paylaşılan öğe geçişi (sekme alt çizgisi, seçili hap):

```tsx
{tabs.map((t) => (
  <button key={t.id} onClick={() => setActive(t.id)} className="relative">
    {t.label}
    {active === t.id && <m.span layoutId={`tab-underline-${groupId}`} className="absolute inset-x-0 -bottom-px h-0.5 bg-primary" />}
  </button>
))}
```

- `layoutId` sayfada **benzersiz** olmalı; aynı bileşen iki kez basılırsa
  grup kimliğiyle ayır (`mistakes.md` #8).
- `layout` animasyonu `domMax` ister. Yalnızca bir alt çizgi için bunu
  indirmek istemiyorsan ahmetakyapi.com yolu: konum ve genişliği ölç, CSS
  değişkenine yaz (`--pill-x`, `--pill-w`), `transform` ile kaydır.
  Snippet: `snippets/tab-underline.tsx`.

---

## 7. Kaydırma

**Önce CSS.** Kaydırmaya bağlı belirme için kütüphane gerekmez:

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal-on-scroll {
      animation: rise linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 100%;
    }
  }
}
@keyframes rise { from { opacity: 0; translate: 0 24px; } }
```

Desteklemeyen tarayıcı öğeyi olduğu gibi görür; hiçbir şey gizli kalmaz.
Aralık `entry 100%`te biter: `cover N%` sayfanın sonundaki öğe için hiç
gelmez, son bölüm yarı saydam ve kaymış kalır (şablonların `.scroll-reveal`ı).
ahmetakyapi.com bütün reveal'lerini böyle yapar, sıfır JS.

**Değere bağlı hareket** (paralaks, ilerleme çubuğu) için `useScroll`:

```tsx
const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
const y = useTransform(scrollYProgress, [0, 1], [-40, 40]);
const smooth = useSpring(y, { stiffness: 120, damping: 22 });
<m.div ref={ref} style={{ y: smooth }} />
```

Snippet: `snippets/scroll-progress.tsx`.

---

## 8. Sayfa Geçişleri

İki yol, ikisi de hafif:

**a) `template.tsx` + CSS** — her gezinmede yeniden bağlanır:

```tsx
// app/(app)/template.tsx
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
```
```css
@keyframes page-enter { from { opacity: 0; transform: translateY(6px); } }
.page-enter { animation: page-enter 0.3s var(--ease-brand); }   /* fill-mode YOK */
@media (prefers-reduced-motion: reduce) { .page-enter { animation: none; } }
```

**Fill-mode yazma (`both`, `forwards`).** Son kare `transform: translateY(0)`
olarak kalıcı uygulanır; sıfır bile olsa bir transform, içindeki her
`position: fixed` öğe için kapsayıcı blok oluşturur. ElevenForge'da bütün
diyaloglar görünüme değil `<main>`e tutundu ve sayfanın aşağısında açıldı.
`filter`, `backdrop-filter`, `perspective`, `will-change: transform` aynı
hatayı geri getirir.

**b) View Transitions** — React 19.2'nin `<ViewTransition>`ı ya da
`document.startViewTransition`. Tema geçişinde kullanılıyor (03 § 3);
rota geçişinde kullanacaksan önce iki temada, sonra yavaş CPU'da dene.

Gezinme bekleniyorsa bir sinyal ver ama hemen değil: Açılış Zili'nin
`RouteProgress`i 420 ms sonra "yükleniyor" der; daha hızlı gelen sayfada
hiç görünmez.

---

## 9. Sayaçlar

Display sayısı için `RollingFigure` deseni (Açılış Zili): **sunucuda çizilir,
JS yok.** Her rakam kendi penceresinde 0–9 şeridinin iki turu olarak basılır,
CSS şeridi son rakama kaydırır.

- Biçim ilk karede tam ("54.114,33 $"); istemci sayacı ara karelerde "54.1"
  gibi yarım biçimler basar.
- Genişlik sıçramaz: pencere genişliğini son rakamın görünmez kopyası belirler.
- Ekran okuyucu sayının tamamını düz metin duyar; şeritler `aria-hidden`.
- **Yalnızca ilk ekranda.** Aşağıdaki sayıya konursa okuyucu oraya indiğinde
  dönüş bitmiş olur; orası için görünüme girişte oynayan ayrı bir sürüm.

Snippet: `snippets/rolling-number.tsx`. Değer **değiştiğinde** sayan sayaç
(hesap makinesi sonucu) üçüncü bir iştir: `useSpring` ile, `animated-number`.

**Veri değeri 0'dan sayılmaz.** Seri değişince 0'dan yuvarlanan makro rakamı
(faiz 4,33) ekranda 0,8 ve 2,1 gibi hiç yayımlanmamış değerleri 0,7 saniye
okutuyordu (Açılış Zili, 12 Ekim 2026). Sayaç ancak boyutsuz bir puanda ve
dolan bir halka/şeritle birlikte meşru; ölçülmüş bir değer yerinde durur.

---

## 10. Mikro Etkileşimler

```css
.btn { transition: background-color, color, transform; }
.btn:active { transform: scale(0.97); }
```

- Basış geri bildirimi `scale(0.97)`, 120 ms.
- Hover yalnızca `@media (hover: hover)` altında; dokunmatikte yapışıp kalır.
- Kart parlaması: imleç konumunu `--mx/--my` değişkenine yaz, degradeyi CSS
  çizsin (ahmetakyapi.com). React state'i her `mousemove`da yeniden çizim.

---

## 11. Ne Zaman Animasyon YAPMA

- Veri tablosu satırları, form alanları, hata mesajları (hata hemen görünür).
- Okuyucunun **beklediği** her şey: arama sonuçları, filtre değişimi.
- Sürekli dönen ticker, sonsuz marquee **uygulama içinde** (keskealsaydim
  uygulama içi piyasa ekranından ticker'ı kaldırdı: okunmak için beklemek
  gerekiyordu).
- Aynı anda iki büyük hareket.
- Kahraman başlığına harf harf yazma efekti: LCP'yi ve ekran okuyucuyu bozar.

---

## 12. Performans

- **Yalnızca `transform` ve `opacity`.** `width`, `height`, `top`, `left`,
  `margin` animasyonu her karede yerleşim hesaplatır (`mistakes.md` #44).
  Yükseklik açılımı için `grid-template-rows: 0fr → 1fr` ya da
  `interpolate-size: allow-keywords` (`@supports` ile).
- **`will-change` disiplini:** kalıcı yazma. Yalnızca animasyon başlamadan
  hemen önce ekle, bitince kaldır; her öğede `will-change: transform` GPU
  belleğini doldurur ve fixed öğe hatasını (§ 8) geri getirir.
- Sonsuz animasyon yalnızca görünürken: `IntersectionObserver` ya da
  `animation-play-state: paused`.
- 4x yavaş CPU ile bir kez dene (DevTools → Performance). Hızlı makinede
  görünmeyen kasılma orada çıkar.

### Geo Tour'dan Kaydırma Performansı Dersleri

| Belirti | Sebep | Çözüm |
|---------|-------|-------|
| Giriş hareketinde kasılma, ısınan telefon | `filter: blur()` girişi her karede yeniden boyuyor | Bulanıklık yalnız küçük öğede; fotoğraf ve büyük başlık yalnız `opacity` + `transform` (#107) |
| Safari'de kaydırırken bölüm kaybolup yeniden çiziliyor | Kaydırmaya bağlı `clip-path` büyük pano üstünde | Pano sabit yuvarlak levha; açılma `transform` ve tek seferlik kırpma (#108) |
| Paralaks ya da `view()` çizelgesi hiç oynamıyor | Kap `overflow: hidden`: kendi kaydırma kabını kuruyor | Kapta `overflow: clip` (#109) |
| Kaydırırken ana iş parçacığı dolu | Paralaks JS'ten, her karede stil yazıyor | CSS kaydırma çizelgesi: `animation-timeline: view()` `@supports` içinde |
| Sabitlenmiş sahne her karede tam ekran fotoğrafı çiziyor | Karartma katmanı fotoğraftan ayrı, ölçek fotoğrafın kendisinde | Ölçek ve opaklık fotoğrafın kartında; karartma aynı katmanda |
| Kart açılırken komşular zıplıyor | `width` değişiyor | Açılma `transform` + kırpma; kart genişliği sabit |
| Dönen fotoğraf yarım çizili geliyor | Görsel çözülmeden (decode) gösteriliyor | `await img.decode()` sonra göster; ekran dışındayken gösteriyi durdur |

**Sabitlenmiş adım bölümü** (dağ patikası, üç katman): kaydırma iki adım
arasında durursa gidilen yöndeki adıma süzülür, bir tekerlek tıkı bir adım
ilerletir; ilk ve son adımdan bölümden serbestçe çıkılır. Desen:
`knowledge/patterns.md` → "Geo Tour Desenleri".

---

## 13. Desen Kataloğu — Ölçülü Ama Unutulmaz

Awwwards seviyesindeki sitelerin çoğu az sayıda hareketi çok iyi yapar.
Her birinin sınırı yanında:

| Desen | Nasıl | Sınır |
|-------|-------|-------|
| **Satır satır başlık** | Her satır `overflow: hidden` kabında, iç span `translateY(100%) → 0`, 60 ms kademe | Yalnızca display başlık; metin DOM'da tek parça kalır (`aria-label` gerekmez) |
| **Maskeli görsel açılışı** | `clip-path: inset(100% 0 0 0) → inset(0)`, 600 ms | Kahraman görseli değilse; LCP görseli maskelenmez |
| **Magnetic buton** | İmlece doğru `x/y` yay, güç 0,2–0,3 | Yalnızca `(hover: hover) and (pointer: fine)`; dokunmatikte kapalı |
| **Paralaks** | `useScroll` + `useTransform`, ±40 px | Bir ekranda tek katman; reduced-motion'da sıfır |
| **Marquee** | CSS `translateX(-50%)` döngüsü, iki kopya | Görünür durdurma denetimi şart (WCAG 2.2.2; hover klavyede ve dokunmatikte yok), ek olarak hover'da durur; ikinci kopya `aria-hidden` (+ `tabIndex={-1}` bağlantıysa), reduced-motion'da statik |
| **Sayaç** | `RollingFigure` | İlk ekranda bir kez |
| **İmleç takibi** | `--mx/--my` ile radyal parlama | Yalnızca `pointer: fine` |
| **Sekme göstergesi** | `layoutId` ya da ölçülen `--pill-x` | Panel süresi, 240 ms |

```css
@media (hover: hover) and (pointer: fine) {
  .magnetic { /* yalnızca burada etkinleşir */ }
}
/* Durdurma: <label class="marquee-pause"><input type="checkbox" class="sr-only"> Şeridi Durdur</label>.
   :has bölümün kabında, kökte değil (mistakes.md #81). :focus-within yalnızca
   logolar bağlantıysa çalışır; düz işaretlerde hiç tetiklenmez. */
.marquee:hover .track,
.marquee-section:has(.marquee-pause :checked) .track { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .marquee .track { animation: none; } .marquee-pause { display: none; } }
```

---

## 14. Görsel Hikayesi — Bento ve Ürün Kartları

Bir bento kartının görseli (liste, grafik, takvim, akış, istem kutusu)
yüklenip öylece durursa "ekran görüntüsü" gibi okunur. Görsel **ne işe
yaradığını oynar**: gelen kutusuna yeni talep düşer, grafiği bir imleç
okur, takvim boş saati bulur. Bu, sayfayı canlı gösteren en ucuz harekettir;
dekoratif parlamadan ve yüzen lekeden farklı olarak ürünü anlatır.
(Uyarlandı: elayadesign/ai-design-skills → `design-to-motion`, MIT.)

**Önce hikayeyi tek cümleyle yaz**, sonra kur: "Yeni talep en üste düşer,
eskiler bir sıra geri çekilir, sonuncusu çıkar."

| Görsel | Hikaye |
|--------|--------|
| Yığın (talep, bildirim, dosya) | Yeni öğe üste iner, ötekiler bir basamak geri çekilir, sonuncusu çıkar |
| Çizgi / alan grafiği | Bir okuyucu çizgi üstünde kayar, nokta eğriyi izler, ipucundaki değer sayar |
| Çubuk grafik | Çubuklar canlı akış gibi nefes alır, tasarımdaki boylara geri oturur |
| Tablo, liste | Vurgu satırları sırayla dolaşır, seçilen satırın önizlemesi açılır |
| Takvim | Vurgu boş saati arar, etkinlik oraya kayar, geri döner |
| Akış, bağlantı | Darbe bağlantı boyunca akar, geçtiği düğüm yanar |
| İstem, form | Metin silinip yeniden yazılır, sonuç bulanıktan netleşir |
| Sayaç | Sayı, onu süren grafikle birlikte sayar (§ 9; ölçülmüş veri 0'dan sayılmaz) |

**Kurallar**

1. **Yalnızca görseli olan kart.** Yalnız metin taşıyan bölüm (başlık
   bloğu, görüş, SSS, fiyat, kapanış) hikaye almaz; § 4'teki Reveal yeter.
   Ürün ekranı önizlemesinde içerik yüklenir, hikaye **sorulmadan eklenmez**.
2. **Tasarımda başlar, tasarımda biter.** Hikayenin dinlenme karesi kartın
   statik halidir. `prefers-reduced-motion: reduce` yalnızca o kareyi
   gösterir; hikaye hiç çalışmaz.
3. **Görünürken oynar.** Kartın %30'u görününce giriş bir kez oynar
   (`useInView(ref, { amount: 0.3, once: true })`); hikaye ekran dışına
   çıkınca durur, dönünce kaldığı yerden sürer (`useInView` ikinci kez,
   `once` olmadan). Kaydırma dinleyicisi yok.
4. **Bir kart, bir hikaye, 3–8 sn.** Her 1–2 saniyede bir görünür adım;
   iki saniyede canlı olduğu anlaşılmıyorsa hikaye çekingendir.
5. **Kartlar aynı anda oynamaz.** Başlangıçları okuma sırasına göre
   kaydırılır; dikkat ekranda dolaşır. Aynı anda iki büyük hareket yok (§ 11).
6. **Kartın kendi öğeleriyle.** Hikayenin gerektirdiği yardımcı (imleç,
   yığının kopya öğesi) kartın diliyle çizilir ve dinlenme karesinde gizlidir.
   Tasarımda olmayan şekil eklenmez: kartın üst kenarına "yükleniyor çizgisi"
   konmaz.
7. **Metin yalnızca konu oysa değişir:** sayaç, yazma, ipucu değeri.
   Yazma harf harf adımlanır (45–70 ms), düz silme değil; imleç saniyede bir
   yanıp söner. Kahraman başlığında yazma efekti yok (§ 11).
8. **Giriş koreografisi:** öğeler aşağıdan yükselir (`y: 10` → `0`), küçük
   öğe (satır, rozet, ikon) isterse bulanıktan netleşir (`blur(4px)` →
   `0`). **Fotoğrafta, büyük başlıkta ve kart boyu yüzeyde bulanıklık yok:**
   `filter` animasyonu her karede yeniden boyar (geo-tour bu yüzden
   kaldırdı, `mistakes.md` #107). Kapta okuma sırasıyla: başlık →
   etiket → değer → görsel, öğeler arası 30–80 ms. **Nesne `scale(0)`dan
   gelmez** (0.82–0.9'dan); yalnızca çizgi ve çubuk `scaleX/Y(0)`dan çizilir.
   Çubuk ve ölçer soldan sağa `clip-path` ile ilerleme çubuğu gibi dolar.
   Başka öğenin altında kalan katman en son gelir, ilk gider.
9. **Ucuz özellikler:** `transform` ve `opacity`; `clip-path` yalnız küçük
   öğede ya da tek seferlik açılışta, `filter` yalnız küçük öğede (≤ 4 px). Döngü tek bir saatten (`useAnimationFrame`
   ya da `animate()` zinciri) sürer; sonsuz CSS keyframe'i ile JS saatini
   karıştırma.
10. **Uygulama içinde değil.** Bu desen açılış sayfası ve vitrin içindir;
    uygulama ekranında okuyucu veriyi bekler (§ 11).

```tsx
"use client";
// Yığın hikayesi: yeni talep üste iner, sonuncusu çıkar. Görünmüyorken durur.
const ref = useRef<HTMLUListElement>(null);
const visible = useInView(ref, { amount: 0.3 });
const reduce = useReducedMotion();
const [items, setItems] = useState(SEED); // dinlenme karesi = tasarım
useEffect(() => {
  if (!visible || reduce) return;
  const id = setInterval(() => setItems((xs) => [next(xs), ...xs.slice(0, -1)]), 2400);
  return () => clearInterval(id);
}, [visible, reduce]);
// Satırlar sabit yükseklikte ve mutlak konumda: yer değişimi `layout` değil
// `y` ile, böylece domAnimation yeter (`layout` domMax ister, § 6).
// <AnimatePresence initial={false}>{items.map((it, i) => (
//   <m.li key={it.id} className="absolute inset-x-0"
//     initial={{ opacity: 0, y: -ROW, filter: "blur(4px)" }}
//     animate={{ opacity: 1, y: i * ROW, filter: "blur(0px)" }}
//     exit={{ opacity: 0, y: items.length * ROW }} transition={{ duration: DUR.slow, ease: EASE }} />
// ))}</AnimatePresence>
```

---

## 15. Frekans Kapısı ve Durum Dili (secki turu, 2026-11-06)

Emil Kowalski (`emilkowalski/skills`), Jakub Krehel (`better-ui`) ve
ibelick (`improve-ui`) skill'lerinden alınan, bizde olmayan kurallar.
Kaynak ve gerekçe: `knowledge/references.md` → secki.dev.

- **Frekans kapısı.** Hareketin süresini, öğenin günde kaç kez görüldüğü
  belirler. Günde yüzlerce (kısayol, komut paleti, sekme ikonu): animasyon
  yok. Günde onlarca (hover, liste gezinmesi): ≤ 150 ms, yalnız `opacity` ya
  da `background-color`. Ara sıra (pencere, bildirim): § 3 tablosu. Nadir
  (karşılama, başarı anı): "hoşluk bütçesi" burada harcanır.
- **Hareket tek kanal olmaz.** Her canlandırılan durum değişimi durağan bir
  iz de bırakır: renk, ikon ya da etiket. Hareketi azaltan kullanıcı aynı
  bilgiyi alır (`slot-text` tam metni, `border-beam` durağan çerçeve).
- **Keyframe değil geçiş.** Hızlı tetiklenen her şey (anahtar, aç/kapa,
  hover) CSS `transition`: yarıda kesilince olduğu yerden döner. Keyframe
  yalnız kendiliğinden süren durum için (yükleniyor, canlı). `slop-scan`
  `hover:animate-*`i uyarır.
- **Açılır katman kökünden büyür.** Popover, menü, tooltip
  `transform-origin: var(--transform-origin)` (Base UI verir); pencere
  (dialog) merkezde kalır.
- **İkon çizgisi metnin ağırlığına uyar.** 400 → 1,5 · 500-600 → 2 ·
  700 → 2,5. Buton içi ikon ile etiket aynı "kalemle" yazılmış görünür.
- **Süren işin dili:** etiket (`text-shimmer`), çerçeve (`border-beam`),
  küre (`thinking-orb`), nokta matrisi (`pixel-loader`). Aynı kartta en çok
  biri: hepsi birden "çalışıyor"u bağırır.

- **Basış ölçeği boya bağlı** (karar 19 Ara 2026, `knowledge/decisions.md` →
  "açık kararlar kapandı" #5). Tek değer (`--press-scale`) yerine üç değer:
  ikon ve küçük kontrol (≤ 40-44 px: ikon butonu, kapatma, onay kutusu,
  takvim günü, çip, ok) **.92**; normal buton **.97**; geniş (> 240 px)
  buton, kart ve yüzey **.98**. Aynı ölçek kartta büyük bir sıçrama, ikonda
  görünmez; üç değer algılanan yer değiştirmeyi eşitler. Basış yalnız etkin
  kontrolde (`enabled:` ya da `not-disabled:not-aria-disabled:`); bitişik
  grup ve araç çubuğunda ölçek yok, yalnız dolgu.
- **Vurgu pop'u yalnız açarken** (#4): beğeni kalbi 1 → 1,15 → 1, ~300 ms,
  yaysız. Önceden küçülme yok (basış ölçeğini tekrarlar), 1'de biter.
  Kapatırken ve hareket azaltmada yalnız renk.
- **Devre dışı** (#2) imleç `default`, `pointer-events-none` yok; etiketi
  değişen buton genişlik değiştirmez (#3, `stateful-button`).

**Açık kararlar** (dış kaynaklar bizden farklı diyor, kullanıcı karar
verecek; o güne dek mevcut kural geçerli): çıkışta `ease-in` yerine kısa
`ease-out` (Emil ve Jakub), hareketi azaltmada CSS sıfırlamasının opaklık
geçişini de öldürmesi, komut paletinin açılış animasyonu, `motion` 14'e
geçiş (`x`/`y` donanım hızlandırması 14.2'de). Basış ölçeği 19 Ara 2026'da
kapandı (yukarıda).

## 16. Sakin Akış Hareket Tablosu (2026-11-27)

Yön `sakin-akis` seçildiyse (`knowledge/design-directions.md`) süreler bu tablodan; eğri her yerde
`--ease-brand` (`cubic-bezier(.22,1,.36,1)`), basmada `(.2,0,0,1)`.

| Sınıf | Süre | Örnek |
|---|---|---|
| Renk / zemin | 150 ms | hover yıkama, halka |
| Basma | 150 ms, scale .92 / .97 / .98 (§ 15) | ikon, buton, kart |
| Küçük yüzey | 200-280 ms | tooltip, menü, panel |
| İçerik girişi | 480 ms (+80), y 6 px, blur 2 px | sekme paneli, sayfa (`kz-enter`) |
| Kayan gösterge | 560 ms | sekme ve seçim hapı |
| Düzen değişimi | 600 ms | Akış ↔ Masonry, kart yeri |
| Kaydırmaya bağlı | ekranın %98'i → %42'si | `scroll-focus`: opacity .34→1, blur 8→0, y 18→0 |
| Vurgu pop | ~300 ms, yaysız | beğeni kalbi yalnız açarken 1 → 1.15 → 1 |
| Sahne döngüsü | 0,9-2,6 sn adım | `shot-card fit` ürün ekranı, yalnız görünümdeyken |

Hareket azaltmada: göstergeler zıplar, içerik yalnız 200 ms solar, döngüler son anlamlı karede
durur, kaydırmaya bağlı efekt kapalı. Logo ve başlık gibi oyuncak etkileşimler işlevli olmalı
(Tanıtım: logoya tıklamak paleti değiştirir); işlevsiz süs frekans kapısını (§ 15) geçmez.

## 17. Davranış Zanaatı (2026-12-19)

Bu rehber hareketin dilini (eğri, süre, reveal, kaydırma) verir; kullanımda
görünen davranışın sayıları `machine/skills/interaction-craft/` skill'inde:
açılan katman, kontrol durumları, hover niyeti, sürükleme fiziği, liste,
değişen metin, bekleme, bildirim, tablo. Taraması:
`node ~/dev-starter/machine/skills/interaction-craft/scripts/behavior-scan.mjs app components`.
En sık ihtiyaç duyulan beş sayı:

| Konu | Değer |
|---|---|
| Spinner | 300 ms sonra çık, çıktıysa en az 500 ms (butonda 100 / 500) |
| Basış | yuvarlak ikon .92, normal .97, geniş ve kart .98; iniş 100 ms |
| Katman başlangıcı | popover/menü .96, tooltip .98; kök tetikleyici |
| Sürükleme bırakışı | konum + hız izdüşümü; yalnız mesafe değil |
| Liste | yer değiştirmede kademe yok; çıkış 180 ms, boşluk ⅔'te kapanır |

**Karar (2026-12-19, kapandı):** § 2'deki `--ease-brand-in`, `--ease-loop`,
`--ease-move` tokenları ve `exitOf` yardımcısı koda girdi (tema paketi, UI
paketi, iki şablon); rehber ile kod aynı değerleri taşır. Bağlı katmanlar
(popover, menü, select, tooltip, hover kart) tetikleyiciden açılır
(`origin-(--transform-origin)`), modal diyalog ve çekmece merkezde doğar.
Gerekçe: `knowledge/decisions.md` → "açık kararlar kapandı", madde 1 ve 6.

## 18. Adım Akışı ve Başarı Dalgası (Randevu Akışı turu, 2026-12-19)

Çok adımlı kurulum ekranı (solda form, sağda canlı önizleme) bir nefes gibi
geçer: buton söz verir, eski adım buğulanıp çekilir, yenisi yerine oturur.
Bileşenler `snippets/ui/step-flow.tsx` ve `snippets/ui/success-bloom.tsx`;
örnek Storybook "Örnek → Randevu Kurulumu"; davranış ayrıntısı
`machine/skills/interaction-craft/reference/flow.md`.

| An | Değer |
|---|---|
| Buton | spinner 100 ms sonra, en az 500 ms; etiket gider, genişlik kalır |
| Çıkış | `blur(8px)` + opaklık, 180 ms `--ease-brand-in` |
| Başlık | aynı yerde çapraz buğu; yenisi çıkış bitmeden 60 ms önce başlar |
| Giriş | öğe 320 ms (`blur(4px)`, y 6, opaklık), kademe 50 ms, en çok 6 kademe |
| Başarı | buton rengi 150 ms; yeşil halka 650 ms; isteğe bağlı sıvı bükülme 380 ms; ton 1,2 sn |

Başarı dalgası akış başına bir-iki gerçek anda (ilk kopyalama, ilk
rezervasyon); her kaydetmede değil. Bulanıklık metne ve karta, büyük
fotoğrafa değil. Hareket azaltmada geçiş yalnız opaklık, başarıda yalnız
buton durumu.

## Kontrol Listesi

- [ ] `framer-motion` yok, `motion/react` + `m` + LazyMotion `strict`
- [ ] Süreler `DUR`'dan, eğri `EASE`/`--ease-brand`'den
- [ ] Kahraman/LCP Reveal'e sarılı değil
- [ ] Reduced-motion'da `initial` hedefi değişiyor, `initial={false}` yok
- [ ] Sayfa giriş animasyonunda fill-mode yok
- [ ] Yalnızca `transform` ve `opacity` animasyonu (`left` değil: `translate`, gerekirse `cqw`)
- [ ] Modül CSS'inde her `transition`/`animation` eğrisini yazıyor, elle `cubic-bezier` yok
- [ ] Çıkış girişin %50–60'ı, ease-in (`exitOf`)
- [ ] Her gezinmede oynayan giriş 200–500 ms bandında; kademede tek kahraman
- [ ] Ölçülmüş veri 0'dan sayılmıyor
- [ ] Magnetic/imleç efektleri `pointer: fine` altında
- [ ] Bento görselinin hikayesi tek cümleyle yazıldı; yalnız metin kartı hikaye almıyor
- [ ] Hikaye tasarımda başlayıp bitiyor, ekran dışında duruyor, reduced-motion'da statik
- [ ] Nesne `scale(0)`dan gelmiyor; tasarımda olmayan "yükleniyor çizgisi" yok
- [ ] Fotoğrafta ve büyük başlıkta `filter` animasyonu yok; `view()` kabı `overflow: clip`
- [ ] Günde yüzlerce görülen öğe (kısayol, palet) animasyonsuz; hover ≤ 150 ms
- [ ] Hızlı tetiklenen durum `transition`, keyframe değil; hareket tek kanal değil
- [ ] Davranış taraması (§ 17) ✗ bulgusuz; aç-kapa 50 ms arayla on kez zıplamıyor
- [ ] Bekleme göstergesi 300 ms gecikmeli ve en az 500 ms görünür; buton genişliği durumlar arasında aynı
