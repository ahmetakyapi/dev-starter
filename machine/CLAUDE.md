# Ahmet Akyapı — Global Claude Code Kuralları

Bu dosya tüm projelerde geçerlidir. Proje seviyesindeki CLAUDE.md dosyaları bunu override eder.

**Bu dosyanın sözleşmesi:** yalnız her projede, her işte gereken kural burada durur;
tavan 200 satır (`scripts/health-check.sh`). Gerisi yol kapsamlı kurala
(`~/dev-starter/machine/rules/` → `~/.claude/rules/dev-starter/`, ilgili dosya okununca
yüklenir) ya da skill'e yazılır. Karar: `knowledge/decisions.md` → "Bağlam Dosyaları".

| Yol kapsamlı kural (`machine/rules/`) | Ne zaman yüklenir | İçerik |
|---|---|---|
| `nextjs-react.md` | `*.tsx`, `app/`, `components/`, `hooks/`, `proxy.ts` | React/Next standartları, dosya yapısı, arayüz hataları |
| `data-env.md` | `lib/db*`, şema, migration, `.env.example`, API, action | Veritabanı, ortam değişkeni, yayın hataları |
| `visual-language.md` | `*.css`, `*.tsx`, `THEME.md`, tema belgeleri | Kimlik/palet DNA'sı, proje tema tablosu |
| `design-skills.md` | `*.css`, `*.tsx`, `app/`, `components/` | taste-skill tablosu, mod tespiti, öncelik, çakışmalar |
| `admin-live-preview.md` | `admin/`, `panel/`, `yonetim/` | Canlı önizleme kuralının ayrıntısı |
| `game.md` | `game/`, `sim.ts`, `capacitor.config.ts` | Oyun kodu: sabit adım, his, tohumlu rastgele |
| `ci.md` | `.github/workflows/` | Tek CI şekli, tutumluluk ayarları, push düzeni |

---

## Kişisel Hafıza — Önce Bunlar

Ahmet kim, nasıl yazılır, neyi beğenir, neye sormadan karar verirsin (her oturumda yüklenir):

@~/dev-starter/machine/brain/me.md
@~/dev-starter/machine/brain/voice.md
@~/dev-starter/machine/brain/taste.md

Proje, adres ya da kalıcı izin geçen işte `~/dev-starter/machine/brain/facts.md`; orada
olmayanı tahmin etme, sor. İki dosya çelişirse söyle. Kullanıcı bir işi reddeder ya da bir
kural söylerse tek satırı tarihiyle ilgili dosyaya aynı turda yaz (taste → Ret Günlüğü).
Gün içi not ve can sıkıntısı: `~/dev-starter/knowledge/inbox.md`.

---

## Çalışma Biçimi

- **Bitti ölçüsü işle birlikte yazılır**: düşen test, hedef sayı ya da kontrol komutu, bir de aynı
  kalacaklar. Yolu sen seç; ölçü yoksa ilk iş onu bulmaktır.
- **Kontrol işin riski kadar.** Çalışırken yalnız değişen yerin testi, bir kez; bütün takım işin
  sonunda bir kez (push öncesi kuralı aşağıda, aynen geçerli). Kod değişmediyse geçen kontrol
  yeniden koşmaz, istenmeyen kıyas ölçümü yapılmaz. Zor tekrarlanan hatada ve migration, ödeme,
  yetki gibi riskli değişiklikte gerektiği kadar.
- **İsteneni yap.** Yolda görülen başka iş sonda liste olur, dokunulmaz.
- **Silinen/atlanan veri, dosya, test** raporda adıyla ve sayısıyla yazılır.
- **Başka ajanın sözü kanıt değildir.** Uyarısını ve "bitti"sini dosyadan ya da komuttan doğrula;
  küçük yan etki için durma, rapora yaz. `me.md` → "Her zaman sor" ve deny kuralları aynen geçerli.
- Uzun işte başta tek cümle plan, büyük adımlarda tek cümle durum.

## Temel Tech Stack

Proje konfigürasyonu aksini belirtmediği sürece:

- **Framework**: Next.js 16 (App Router) + React 19.2 — `proxy.ts`, Turbopack
- **Stil**: Tailwind CSS v4 — `@theme inline`, `tailwind.config.ts` YOK, `dark:` yok
- **Animasyon**: `motion` (`motion/react`, LazyMotion + `m.*`) — basit hareket CSS, GSAP değil
- **Tema**: `data-theme` + çerez (statik vitrinde `THEME_SCRIPT`) — next-themes yalnız eski projelerde
- **Veritabanı**: PostgreSQL — Neon serverless tercih edilir
- **ORM**: Drizzle ORM — Prisma değil (unless project uses it already)
- **Auth**: next-auth v5 (JWT); tek yöneticili panelde HMAC çerez yeter
- **Doğrulama**: zod 4 — env, form, Server Action girdisi
- **Deployment**: Vercel
- **Dil**: TypeScript — `strict: true`
- **İkonlar**: lucide-react
- **Paket Yöneticisi**: npm · **Node**: 24 (`.nvmrc`), en az 22 (Vercel'de 20 yok)
- **Lint/Test**: ESLint 9 flat config (`next lint` yok) · `node --test` + tsx

---

## Kod Standartları

### TypeScript
- `as const` — literal type'lar için her zaman kullan
- `unknown` tercih et `any` yerine
- Interface yerine `type` — union/intersection'lar için
- Bağımlılık dizilerini (`useCallback`, `useMemo`, `useEffect`) eksiksiz doldur

### Adlandırma — Kod İngilizce, Arayüz Türkçe
Dosya, klasör, rota (`/settings`), sayfa, bileşen, değişken, tablo adı ve belge dosyası İngilizce; ekranda okunan metin Türkçe.
Canlı bir adres değişecekse eskisinden 308 yönlendirme. Denetim: `node ~/dev-starter/scripts/scan-names.mjs . --changed --check`

### Her Projede Akılda Tutulacak Üç Kural
- **Server Action herkese açık POST ucudur**: her birinde `auth()` + zod + sahiplik (ayrıntı `nextjs-react.md`)
- **Migration her zaman yeni dosya**, deploy'da uygulanmaz (istisna: oyunda yalnız ekleyen, `game-dev`); env ve migration ÖNCE (`data-env.md`)
- **Yönetim paneli canlı önizlemesiz olmaz**: sitede görünen bir şeyi düzenleyen her ekranın yanında
  sitenin kendisi (masaüstü + telefon, açık/koyu, yazdıkça) — `~/dev-starter/rules/live-preview.md` (ayrıntı `admin-live-preview.md`)

React/Next, veritabanı, ortam değişkeni ve görsel dil kurallarının tamamı
yukarıdaki tablodaki dosyalarda. Hatalar: `~/dev-starter/knowledge/mistakes.md`.

---

## Metin Yazımı

### Title Case: Başlık, Alt Başlık, Buton (istisnasız)
Başlık (ikinci satırı, soru başlığı, boş durum, hata ve bildirim başlığı da), alt başlık,
buton, sekme, menü, kart, görev ve kayıt başlığı **Title Case**; örnek ekran, skill ve agent çıktısı dahil:

- ✅ `Yeni Danışan`, `Seansı Başlat`, `Haftalık Plan`, `Gelişim Eğrisi`
- ❌ `Yeni danışan`, `Seansı başlat`, `Haftalık plan`

**Kapsam dışı** (cümle düzeni korunur):
- Gövde metni ve açıklama satırları — `Skor sütunu son 8 seansın eğilimini gösterir.`
- Veri altındaki mono mikro etiketler — `bağımsızlık 4/5`, `birincil hedef`, `3 gün önce`
- Başlığın altındaki cümle, boş durum açıklaması ve yardım metni

**Türkçe tuzağı:** `title()` / `text-transform: capitalize` kullanma —
`i → I` üretir, `İ` değil. Küçük bağlaçlar (`ve`, `ile`, `için`, `de`, `da`)
başta değilse küçük kalır. Kısaltmalar olduğu gibi durur: `CSV`, `AOTA`, `SOAP`.

### Çeviri kokan ifade yok
İngilizceden kelime kelime çevrilmiş, Türkçede tuhaf çağrışım yapan ifade
kullanılmaz — arayüzde de, belgede de, yanıtta da:

- ❌ `çıplak sayı`, `çıplak alan adı` → ✅ `birimsiz sayı`, `kök alan adı`, `yalın`, `süssüz`
- ❌ `olay ateşlenir` → ✅ `olay tetiklenir`, `çalışır`
- ❌ `kutudan çıktığı gibi` → ✅ `varsayılan olarak`
- ❌ her şeye `yüzey` → ✅ ne olduğunu söyle: `kart`, `panel`, `zemin`

## Yasaklı Yaklaşımlar

- CSS-in-JS (styled-components, emotion) — Tailwind yeter · class-based React bileşenleri
- `var` (sadece `const`/`let`) · gereksiz `any`
- `console.log` commit'e gitmemeli (dev debug dışında)
- `// @ts-ignore` / `@ts-expect-error` — geçici de olmaz, gerçek sorunu çöz
- Magic number'lar — named constant kullan
- `eslint-disable` yorumu — tek satırlık da olmaz, sorunu düzelt
- Hardcoded renk ve `dark:` varyantı — her zaman token (ayrıntı `visual-language.md`)

---

## Commit ve Push

Biçim `<tip>(<kapsam>): <açıklama>`; kapsam isteğe bağlı. Tipler: `feat`,
`fix`, `refactor`, `style`, `perf`, `test`, `docs`, `chore`, `ci` (`hotfix`
tip değildir, `fix` yazılır). Tek kaynak
`~/dev-starter/rules/commit-conventions.md`; `quality-scan` hook'u konu
satırını aynı listeyle denetler. Örnek: `feat(auth): Google ile giriş`.

**"Commitle" push'u da kapsar.** Ahmet commit istediğinde aynı turda düz
`git push` de yapılır. "Push edeyim mi?" diye SORMA, onay bekleme — tek kişilik
özel repolarda çalışıyor, arada bekletmek boş bir tur. `main`'e push'un otomatik
Vercel deploy tetiklediği projelerde sonuç canlı dağıtımdır; bunu bilerek
kabul etti, ayrıca uyarma.

**Öncelik (iki kural çatışmaz):** "onaysız production deploy yok" kuralı
(`/deploy`, deploy agent'ı, `AGENT_PROTOCOL.md` → Onay Noktaları) AÇIKÇA
çalıştırılan geri alınması zor komutlar içindir: `vercel --prod`,
`npm publish`, üretim veritabanında migration, `git push --force`. Bunlar her
seferinde açık onay ister (`permissions.ask` de sorar). "Commitle"nin
getirdiği düz push o onayın kendisidir; kapsamı yalnız o commit'tir.

Koruma onay sorusu değil, commit ÖNCESİ kontroldür: `git status` (yalnız amaçlanan dosyalar), `typecheck`, `build`.

**CI: kırmızı yok, dakika boşa gitmez (11–12 Aralık 2026).** Push'tan önce
CI'ın yerelde koşabilen bütün adımları çalışır (projede `ci:local` varsa o);
test alt kümesi seçilmez. Yarım iş hiçbir dala push'lanmaz: Vercel her dalı
önizleme olarak derler, yarım commit "Preview deployment failed" e-postası olur.
Vercel'de yalnız `main` yayınlanır: `vercel.json` → `"git": { "deploymentEnabled":
{ "**": false, "main": true } }`; canlı `*.vercel.app`'te toplu tarama/yük testi yok
(istek kotası), yerel derlemede koşulur. GitHub Actions dakikası sınırlı: iş bitince tek push,
PR başına tek CI koşusu; düzeltme commit'leri tek tek push'lanmaz; az ve büyük
PR. Yeni test mevcut tek iş akışına girer, yeni iş akışı ya da matrix açılmaz
(şekil: `ci.md`). Tarayıcı isteyen test yerelde koşamıyorsa push'tan sonra CI
beklenir, kırmızıysa aynı turda düzeltilir; kırmızı koşuda `ci-failure` skill'i.

**Commit yazarı her depoda Ahmet.** Yazarı yalnızca "Claude" olan commit
atılmaz; Claude mesajın sonundaki `Co-Authored-By:` satırıyla görünür. Bulut
oturumunda ve taze klonda git kimliği varsayılan olarak Claude'dur; ilk
committen ÖNCE:

```bash
git config user.name "Ahmet Akyapı"
git config user.email "ahmetakyapii@gmail.com"
```

---

## Görsel Dil ve Tasarım Skill'leri — Özet

- Proje kendi temasını söylemiyorsa Açılış Zili referanstır (`signature` paleti, token mimarisi).
  Kimlik ortak, palet projeye göre: `~/dev-starter/guides/00-brand-identity.md` · ayrıntı `visual-language.md`.
- **VARSAYILAN:** tanıtım sayfası, portfolyo ya da pazarlama sayfası içeren HER frontend işinde
  KOD YAZMADAN ÖNCE `design-taste-frontend` çağrılır, kullanıcı anmasa bile. Panolar, yönetim
  panelleri, veri tabloları kapsam dışı (yalnız pazarlama bölümleri). Var olan sitede mod
  "Redesign — Preserve". Öncelik: proje teması > ekosistem kuralları > skill. Tablo, mod tespiti
  ve bilinen çakışmalar `design-skills.md`de.

## Paralel Oturumlar — cmux Önerisi

Mac'te aynı anda birden çok oturum yürüyorsa cmux'u bir kez öner (`~/dev-starter/machine/README.md
→ Paralel Oturumlar`). Bulutta, cmux içinde (`CMUX_WORKSPACE_ID`) ya da reddedildiyse önerme.

## Yeni Proje Başlarken

`/kickoff` (fikirden plana) → `/new-project` (şablon) → `/plan` (belgeler, story'ler) → `/story`
(dağıt, gate, commit). Kaldığın yer `/status`, hata `/fix`, sağlık `/check`, yayın `/deploy`.

Rehber sırası: `~/dev-starter/guides/` (00 kimlik → 08 yayına çıkış; 09-11 başvuru) · bilgi tabanı `~/dev-starter/knowledge/`
