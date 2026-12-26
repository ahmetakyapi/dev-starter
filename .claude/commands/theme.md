---
description: Projenin paletini ve görsel temasını uygula ya da güncelle (Tailwind v4 @theme, iki katmanlı token)
argument-hint: "signature | verdant | ember | iris | acilis-zili | mimio | … | degrade <ad|ruh hali> | ufuk <ad>"
---

`$ARGUMENTS` paletini ya da referans temasını mevcut projeye uygula. Bu komut
her projeden çağrılabilir; kaynaklar `~/dev-starter/` altında.

**Önce oku:** `~/dev-starter/guides/00-brand-identity.md` (kimlik + palet),
`~/dev-starter/guides/02-design-tokens.md` (token mimarisi),
`~/dev-starter/guides/03-theming.md` (tema sistemi).

## 0. Tasarım Yönü Paletin Önündedir

Proje `docs/DESIGN.md` frontmatter'ında `direction:` taşıyorsa paleti o yönün
palet ailesinden seç (`~/dev-starter/knowledge/design-directions.md`); marka
rengi varsa yön yalnız hero/kabuk/kart/popup seçer. `direction:` yoksa önce
yön seçilir (`/kickoff` ya da `node ~/dev-starter/scripts/pick-direction.mjs`).
Son beş projeyle aynı palet + aynı hero birleşimi gerekçesiz uygulanmaz
(`~/dev-starter/knowledge/direction-log.md`).

## 1. Projenin Sürümünü Tespit Et

```bash
ls tailwind.config.* 2>/dev/null && echo "v3 — config dosyası var" || echo "v4 — token'lar globals.css @theme'de"
grep -E '"(tailwindcss|next-themes|motion|framer-motion)"' package.json
```

- **v4 (yeni tech stack):** `tailwind.config.ts` YOK. Token'lar `app/globals.css`te
  iki katman: ham rol değişkenleri `:root[data-theme]` (+ `[data-palette]`),
  köprü `@theme inline`. Bu komut yalnızca bu katmanları düzenler.
- **v3 (eski proje):** config ve `darkMode: 'class'` vardır. Paleti değiştirmek
  için önce kullanıcıya v4'e yükseltmeyi sor; yükseltme istemiyorsa yalnızca
  `~/dev-starter/knowledge/themes/<proje>.md`deki değerleri mevcut yapıya uygula, mimariyi değiştirme.

## 2a. Palet Adı Verildiyse (`signature | verdant | ember | iris`)

- `@ahmetakyapi/theme` kuruluysa: `globals.css`te `@import "@ahmetakyapi/theme/theme.css";`
  ve `<html data-palette="$ARGUMENTS">` (şablonda `lib/theme.ts` → `PALETTE`).
- Kurulu değilse: palet bloğunu (`:root[data-palette]`, açık ve koyu) projenin
  `globals.css`ine yaz; değerler `~/dev-starter/packages/@ahmet/theme/theme.css`ten.
- Yalnızca palet token'ları değişir (`--primary` ailesi, `--display-gradient(-tight)`,
  `--brand-gradient`, `--cta-gradient`, zemin/metin eğilimi). Kimlik katmanına dokunma.
  `--cta-gradient` yazılmazsa birincil eylem (`bg-cta`) signature mavisinde kalır;
  `--on-brand` her durağı üstünde ≥ 4,5:1 olmalı (guides/00).

## 2b. Proje Teması Verildiyse (`acilis-zili`, `mimio` ...)

`~/dev-starter/knowledge/themes/$ARGUMENTS.md` dosyasını oku (DESIGN.md 9 bölüm):
Bölüm 2 renk, 3 tipografi, 4 bileşen, 5 yerleşim, 6 derinlik, 7 yapılacak/yapılmayacak.
Kopyalama: projenin `docs/DESIGN.md`sine **farkı** yaz, token'ları rol adlarıyla
katman 1'e işle.

| Tema | Özet |
|------|------|
| `acilis-zili` | `signature` paletinin kaynağı; tek grotesk aile, ton farkıyla derinlik, glass/glow yok, varsayılan açık |
| `mimio` | Mavi → cyan imza degradesi, üç katmanlı zemin (aurora → grain → cam), varsayılan açık |
| `ahmetakyapi` | Kişisel site; indigo/cyan/emerald, next-themes (eski tech stack) |
| `keskealsaydim` | Finans paneli, emerald + cyan, shadcn HSL (Vite + React) |
| `ramazan-vakitleri` | Yalnız koyu, mor + pembe + mavi, sistem fontu |
| `digynotes` | ARŞİV — proje diskte yok, doğrulanamaz |

## 2c. Degrade paleti ya da ufuk verildiyse (`degrade mango-tango`, `degrade sakin`, `ufuk sunrise`)

Kaynak: `~/dev-starter/knowledge/gradient-palettes.md` (yirmi degrade paleti,
ruh hali tablosu, metin kuralı, ajan tarifi) ve Storybook → Tema → Degrade
Paletleri / Ufuk Degradeleri. Ad verildiyse onu, ruh hali verildiyse tablodaki
satırdan birini seç; kullanıcıya bir cümleyle neden o palet olduğunu söyle.

- Sınıf `bg-gradient-<ad>` (ufuk: `bg-horizon-<ad>`; köşeden ışıklı yumuşak ağ:
  `bg-sheen-<ad>`, beş ışıltı degradesi); değeri elle YAZMA.
- Metin: başlık paletin `ink`i, küçük künye `inkTop` / `inkBottom`
  (`text-horizon-light` / `text-horizon-dark`), `text-strong` değil.
- Projede sınıf yoksa: `npm i @ahmetakyapi/theme` (≥ 3.1.0) ve globals.css'e
  `@import "@ahmetakyapi/theme/theme.css";` ya da şablonun güncel `globals.css`
  bloğunu kopyala.
- Yer: kapak, kahraman, vitrin kartı, OG görseli, boş durum. Birincil eylem
  `bg-cta` kalır; ekranda tek degrade paleti.

## 3. Kurallar

- Hardcoded renk yok; `dark:` varyantı yok (tema token'la döner).
- Açık tema ters çevrilmez, yeniden tasarlanır; her iki temada ekrana bak.
- Kontrastı ölç: `--text-muted` ve `-ink`/`-wash` çiftleri ≥ 4,5:1, oran token yorumuna.
- Kimlik degradesi yalnızca üç yerde ve tek renk ailesinde (guides/00 § 1); zemin
  degradesi gerekiyorsa `bg-gradient-*` / `bg-horizon-*` token'ı (2c), elle değil.
- Glass opt-in; varsayılan `.surface`.
- `~/dev-starter/knowledge/mistakes.md` #26, #30, #42, #74–#76.

## 4. Doğrula

```bash
npm run build && npm run typecheck && npm run lint
grep -rn --include='*.tsx' -E 'dark:|bg-white|text-(gray|slate)-[0-9]' app components
```

Ardından iki temada ana ekranları aç (390, 834 ve 1440).

Çıktı: uygulanan palet/tema, değişen dosyalar (`globals.css`, `lib/theme.ts`,
`docs/DESIGN.md`), doğrulama komutlarının exit kodları, ölçülen kontrast
oranları ve iki temada bakılan ekranlar. Ekranı ölçmek gerekiyorsa
`design-reviewer` subagent'ı.
