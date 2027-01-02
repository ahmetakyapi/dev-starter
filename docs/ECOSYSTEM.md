# dev-starter — Ekosistem Haritası

> 8 Kasım 2026'ya dek kök `CLAUDE.md`nin "Ekosistem Yapısı", "Proje Yaşam
> Döngüsü" ve "Hızlı Başlangıç" bölümleriydi. Her oturumda bağlama yüklenen
> CLAUDE.md'yi ~200 satırın altına indirmek için (Claude Code resmi önerisi)
> buraya taşındı; kök `CLAUDE.md` kısa haritayı ve bu dosyanın adresini taşır
> (`knowledge/decisions.md` → "Bağlam Dosyaları"). Bu dosya otomatik
> yüklenmez: dizin yapısı, faz akışı ya da komut örneği gerektiğinde oku.
> Ağaçta sayı yazılmaz (kod bloğunda üretilemez); güncel sayı için kaynağa
> bak (`ls`) ya da kök README'deki üretilen sayaçlara.

## Ekosistem Yapısı

```text
dev-starter/
├── guides/                    → Projeye başlarken: sırayla okunan rehberler + README
│   ├── 00-brand-identity.md   → Kimlik değişmezleri + palet seçimi (`packages/@ahmet/theme/tokens.ts`)
│   ├── 01-kickoff.md          → İlk gün / ilk hafta (/kickoff → /new-project → Neon → Vercel → CI)
│   ├── 02-design-tokens.md    → İki katmanlı token, punto ölçeği, twMerge, kontrast, degrade istisnası
│   ├── 03-theming.md          → data-theme + çerez, ThemeToggle + view transition, zemin, glass
│   ├── 04-motion.md           → motion/react + LazyMotion, süreler, Reveal, kaydırma, desen kataloğu
│   ├── 05-components.md       → Şablon bileşenleri, ekran düzeni sırası, durumlar, Title Case
│   ├── 06-nextjs-16.md        → proxy.ts, async API, PageProps, önbellek, soft 404, formlar
│   ├── 07-data-auth-security.md → Neon/Drizzle, migration, next-auth, checkBearer, başlıklar
│   ├── 08-quality-and-ship.md → Commit kontrolü, smoke, CWV, a11y, veri dürüstlüğü, deploy
│   ├── 09-typography.md       → Font preset'leri (snippets/fonts/fonts.ts)
│   ├── 10-component-library.md → snippets/ui/ kopyala-yapıştır kütüphanesi
│   └── 11-vps-email-push.md   → VPS deploy, env senkronu (GitHub → sunucu), SEO açılışı, Resend, Web Push
│
├── machine/
│   ├── CLAUDE.md              → Global kurallar (tek kaynak, her projede yüklenir — ~200 satır tavanı)
│   ├── rules/                 → Yol kapsamlı global kurallar → ~/.claude/rules/dev-starter/ (paths: frontmatter)
│   ├── brain/                 → Kişisel hafıza: me · voice · taste (CLAUDE.md her oturumda içe aktarır) · facts (istek üzerine)
│   ├── README.md              → Yeni makine kurulumu, taşınmayanlar, skill listesi
│   ├── bootstrap.sh           → Komut/agent/kural/skill symlink'leri + Read(~/dev-starter/**) izni + taste-skill
│   └── skills/                → Depoda taşınan skill'ler
│       ├── motion-design/     → Sahne hareketi: giriş sırası, easing, koreografi (bileşen süreleri interaction-craft'ta) (LottieFiles, MIT)
│       ├── interaction-craft/  → Kullanımda görünen kalite: katman, durum, niyet, sürükleme, liste, metin, bekleme, bildirim, tablo, odak, sayfa geçişi, panel, grafik, tarih, biçim, uyum + behavior-scan.mjs
│       ├── designer-eye/    → Ürün tasarımcısı gibi çalış: beş satırlık okuma, kalıplar, adım adım yönlendirme, öz eleştiri + calm-palette.mjs
│       ├── miniature-icons/     → 3B nesne ikonu seti: stil çapası, istem şablonu, zemin silme + eşit ağırlık (cut-icons.mjs), manifest denetimi (check-icons.mjs), hareket
│       ├── pen-illustration/       → Tek kalemden izometrik çizim seti: plan şeması, draw.mjs (plan JSON → token renkli SVG, kendini çizme, set sayfası, spot-art verisi), örnek planlar
│       ├── motion-film/       → Kodla hareket filmi: yönetmenlik, kamera, mürekkep, ses, MP4
│                                (MP4 filmler: cinecode, bootstrap sabit commit'le kurar)
│       ├── reference-to-game/ → Referanstan oynanabilir oyun: stil kilidi, sözleşmeler, r2g CLI (gokayfem, MIT)
│       ├── game-dev/          → Oyun kurma: araştırma, kararlar, his, araç fiziği, veri, Vercel, Capacitor mağaza iskeleti
│       ├── setup-audit/       → Depoyu uzun, gözetimsiz oturuma hazırlar: deny listesi, check.sh, Stop hook'u, REVIEW.md
│       ├── market-signals/    → Yapay zeka ile işlem sinyali: model okur ve puanlar, kod boyutlar ve emir verir
│       ├── ci-failure/        → Kırmızı CI / Vercel koşusu: günlük, sınıf, kalıcı önlem
│       └── store-review/ → App Store gönderim kapısı: salt okunur tarayıcı (scan.mjs), ret kurtarma, 4.3 analizi
│
├── packages/@ahmet/
│   ├── theme/      → Tailwind v4 theme.css (sistem + palet + @theme inline köprüsü) + tokens.ts aynası
│   └── ui/         → bileşen kiti (snippets/ui'dan üretilir) + Surface, Button, Chip, CustomCursor + hooks + motion varyantları (m.*)
│
├── knowledge/
│   ├── themes/                → projelerin görsel hafızası (DESIGN.md 9 bölüm)
│   ├── decisions.md           → Kararlar; değişenler "Değişti (2026-10-03)" başlığıyla
│   ├── declined.md            → Hayır defteri: önerilip alınmayan fikirler, yeniden bakılma koşuluyla
│   ├── mistakes.md            → Yaşanan hatalar, başında makine-okunur indeks
│   ├── patterns.md            → Test edilmiş desenler + Agentic UI
│   ├── tech-radar.md          → İhtiyaç → varsayılan seçim (strategist okur)
│   ├── design-directions.md   → Tasarım yönleri kataloğu; `direction-log.md` seçilenleri tutar
│   ├── gradient-palettes.md   → Degrade aileleri ve üstüne gelen metin renkleri
│   ├── design-references.md   → Bölüm → ücretsiz referans galerisi (navbar, CTA, footer, 404, bento) — /reference okur
│   ├── references.md          → Referans arşivi: incelenen siteler, skill/kod kaynakları, elenenler (bağlantı + ne alındı)
│   ├── live-projects-audit.md → Canlı projelerin standart uyum denetimi
│   ├── archive/               → Eski stack kayıtları (mistakes, patterns)
│   ├── inbox.md               → Gün içi notlar + can sıkıntısı listesi (/retro inbox dağıtır)
│   └── proposed/              → Haftalık turun önerileri (/retro hafta yazar ve hemen uygular; oturum başı uyarısı tetikler)
│
├── evals/                     → Ajan sınavları: eval.json · task · grader · cases/ · holdout/ (/eval, scripts/eval-check.mjs)
│
├── agents/                    → Rol tanımları + AGENT_PROTOCOL.md
│   ├── AGENT_PROTOCOL.md      → Haberleşme, orkestrasyon (Görev Tanımı), context curation, hook'lar
│   ├── strategist-agent.md    → Fikirden plana, yol haritası, teknoloji kararı
│   ├── business-analyst-agent.md → Planlama, onay, orkestrasyon, ROUTEMAP
│   ├── uiux-agent.md          → Tasarım ve hareket kararları
│   ├── design-reviewer-agent.md → Kurulmuş arayüzü ekrandan ölçer, puanlar
│   ├── frontend-agent.md      → Next.js ve React uygulaması
│   ├── backend-agent.md       → DB, API, auth
│   ├── agentic-ui-agent.md    → Agentic UI: tool, kontrol, state, DSL
│   ├── qa-agent.md            → Test stratejisi, test-first, regression
│   ├── researcher-agent.md    → Benzer çözümler, kütüphane seçimi (kaynaklı)
│   ├── content-editor-agent.md → Türkçe metin editörlüğü
│   ├── gate-agent.md          → 6+1 adımlı kalite denetimi (rapor: docs/gate/)
│   └── deploy-agent.md        → Vercel deployment ve yayın
│
├── rules/                     → Kural dosyaları (tablo: kök CLAUDE.md → Kurallar)
├── phases/                    → planning (P1→P6), development (dalga planı), e2e-polish (E0→E5), release-maintenance
│
├── hooks/
│   ├── gate-guard.sh          → Commit öncesi Gate PASSED + kapsam izi kontrolü (kolon başlıktan, #99; lib/gate-hash.sh)
│   ├── quality-scan.sh        → Sır (AWS/PEM/JWT + sağlayıcı anahtarları), .env, debug, susturma yorumu, kilit, agentic cast, TDD/format uyarıları
│   ├── routemap-sync.sh       → ROUTEMAP tazelik + DONE⇒PASSED değişmezi
│   ├── git-pre-commit.sh      → Terminal commit'leri için aynı Gate + sır taraması (git pre-commit köprüsü; --install)
│   ├── session-brief.sh       → SessionStart: ROUTEMAP özeti + sıradaki iş önerisi
│   ├── lib/hook-input.sh      → stdin JSON okuyucu (TOOL_INPUT diye bir şey yok, #52)
│   └── lib/routemap.sh        → ROUTEMAP tablo ayrıştırıcı — kolon ada göre (#99)
│
├── scripts/
│   ├── health-check.sh        → Ekosistem bütünlüğü
│   ├── check.sh               → "Bitti"nin tek komutu: health-check + test-hooks + test
│   ├── ci-local.sh            → CI adımlarını yerelde koşar (npm run ci:local)
│   ├── ci-changes.sh          → CI'da değişen dosyaya göre koşacak işleri seçer
│   ├── audit-project.sh       → Canlı projeyi ekosistem standartlarıyla denetler
│   ├── slop-scan.sh           → AI slop taraması (her projede; `slop-ok` ile gerekçeli susturma)
│   ├── scan-casing.mjs        → Title Case taraması (buton, başlık, sekme)
│   ├── impact.mjs             → Değişiklikten önce: hangi örnek, şablon ve test etkilenir
│   ├── system-pulse.mjs       → Bir projedeki kopyalar güncel mi, değiştirilmiş mi, elle mi yazılmış
│   ├── scan-names.mjs         → Dosya, klasör ve rota adı İngilizce mi
│   ├── responsive-scan.mjs    → Çalışan siteyi genişlik × tema matrisinde ölçer
│   ├── pick-direction.mjs     → Son yönleri dışlayıp üç tasarım yönü adayı verir
│   ├── test-slop-scan.sh      → slop-scan davranış testi (kirli/temiz fixture)
│   ├── test-hooks.sh          → Hook davranış testleri (fixture'lar resmi şablon düzeninde)
│   ├── verify-lockfile.mjs    → Kilit npm ci ile senkron mu (çevrimdışı)
│   ├── verify-package-exports.mjs → Manifestin vaat ettiği giriş noktaları
│   ├── verify-usages.mjs      → Baş yorumdaki kullanım örnekleri derleniyor mu
│   ├── verify-install.mjs     → Örneği gerçek projeye kurup derler (opt-in)
│   ├── verify-story-coverage.mjs → Hikaye kapsamı (verify:coverage)
│   ├── verify-agentic.mjs     → Agentic snippet/şablon derleniyor mu (opt-in)
│   ├── add-ui.mjs             → snippets/ui bileşenini bağımlılıklarıyla projeye kurar (--list, --dry-run, --install)
│   ├── build-readme-assets.mjs → README görselleri, belgelerdeki işaretli sayılar, bağlantı denetimi (--check: verify:readme)
│   ├── build-ui-registry.mjs  → snippets/ui/registry.json + shadcn kaydı storybook/public/r (--check: verify:registry)
│   ├── build-ui-package.mjs   → snippets/ui → @ahmetakyapi/ui kiti (next/Base UI'sız; --check: verify:kit)
│   ├── add-figure-kit.mjs     → anatomy figür kitini bir projeye kurar (components/iso)
│   └── verify-anatomy.mjs     → Figür kiti iki şablonda build/tip/lint/test temiz mi (opt-in)
│
├── tests/                     → Paket sözleşmesi (palet kontrastı), bileşen ekleme, örnek kaydı, README sayıları
│
├── docs/ECOSYSTEM.md          → Bu harita (kök CLAUDE.md'den taşındı, otomatik yüklenmez)
│
├── .claude/
│   ├── settings.json          → Hook entegrasyonu (commit hook'ları `if` filtreli) + .env Read yasağı
│   ├── rules/                 → Yol kapsamlı proje kuralları (hooks, verification, packages, orchestration)
│   ├── commands/              → Slash komutları — bootstrap ile ~/.claude/commands'a symlink
│   ├── agents/                → Subagent wrapper'ları — ~/.claude/agents'a symlink
│   └── skills/clone-website/  → Ölçümlü site klonlama + scripts/ (capture, styles, download-assets, visual-diff)
│
├── templates/
│   ├── nextjs-fullstack/      → Next 16 + Drizzle/Neon + next-auth v5 + proxy.ts + tema + bileşenler + /feed (AI akışı)
│   ├── landing/               → Board dili: showcase hero (canlı pano) + diğer hero düzenleri, demolu özellikler, kaydırma sahnesi, SEO
│   ├── agentic-chat/          → AG-UI overlay, senaryolar, anahtarsız, testli
│   └── docs/                  → KICKOFF, PRODUCT, ROUTEMAP, DESIGN, ARCHITECTURE, SCREENS, STORY, DECLINED
│
├── storybook/                 → Görsel katalog (Storybook 10, kendi kilidi): Başla, Örnekler, Kütüphane;
│                                kabuk tema ve paleti izler (storybook/README.md)
├── snippets/                  → Hazır parçalar + ui/ kütüphanesi (+ vitrin/) + fonts/ + live-preview/ + game/
│   ├── reveal · theme-toggle · rolling-number · animated-number · scroll-progress
│   ├── tr-text (testli) · phrases → Türkçe başlık: anlam öbekleriyle satır kırma, punto sığdırma
│   ├── tab-underline · use-scroll-lock · modal · drawer · confirm · toast · form
│   ├── skeleton · search-bar · infinite-scroll · og-image
│   ├── agent-tool · action-card · agent-approval (tsc ✓) · agent-feed (test ✓)
│   └── live-preview/ → Panelde yazdıkça güncellenen canlı önizleme (masaüstü + telefon, açık/koyu, font anında)
│
├── eslint.config.js · .prettierrc · .editorconfig · .nvmrc (24)
├── .github/workflows/         → ci.yml · release.yml (npm yayını)
├── CHANGELOG.md · CONTRIBUTING.md · REVIEW.md
```

---

## Proje Yaşam Döngüsü

```text
KICKOFF  →  PLANNING (P1→P6)  →  DEVELOPMENT  →  E2E & POLISH (E0→E5)  →  RELEASE  →  MAINTENANCE
```

### Kickoff (`/kickoff`, `agents/strategist-agent.md`)

Fikir → pazar araştırması, yön seçenekleri, palet ve teknoloji kararları, MVP.
Çıktı `docs/KICKOFF.md` + taslak `docs/PRODUCT.md`; onaylanınca `/new-project`.

### Planning (`phases/planning.md`)

6 adımda fikirden geliştirmeye hazır story'lere:

| Adım | Ne Yapar | Çıktı |
|------|----------|-------|
| P1 | Discovery & Brainstorm | ROUTEMAP → Kararlar Logu |
| P2 | Product Definition | PRODUCT.md |
| P3 | Architecture Design | ARCHITECTURE.md |
| P4 | Screen Design | SCREENS.md |
| P5 | Story Writing | stories/ |
| P6 | Dev Readiness Check | checklist |

### Development (`phases/development.md`)

Fazın playbook'u: iş boyu (KÜÇÜK/ORTA/BÜYÜK), story seçimi, subagent'lara
dalga planıyla dağıtım (Görev Tanımı), Gate döngüsü ve eskalasyon. Tek
story'nin iç akışı `rules/dev-cycle.md`:

```text
Plan → Validate → Develop → Self-Check → Gate → Review → Commit → Compound
```

### E2E & Polish (`phases/e2e-polish.md`)

```text
E0: Seed Data → E1: Smoke Test → E2: Interactive E2E → E3: Performance → E4: UI Polish → E5: Acceptance
```

### Release & Maintenance (`phases/release-maintenance.md`)

```text
Pre-Release Checklist → Version Tag → Deploy → Post-Deploy Verify → Maintenance Mode
```

---

## Hızlı Başlangıç

### Yeni Proje

```text
/new-project [proje-adı]
```

### Fikirden Başla

```text
/kickoff "ergoterapistler için seans takip uygulaması"
```

### Günlük Döngü

```text
/status                → kaldığın yer + sıradaki 3 iş
/story STORY-004       → story'yi uçtan uca işle (dağıt → gate → commit)
/gate                  → commit'e izin ver
/fix "panel boş geliyor"  → TDD bugfix
/research "takvim senkronu" → benzer çözümler + öneri
/retro                 → dersleri bilgi tabanına işle
```

### Palet ya da Tema Uygula

```text
/theme signature
/theme verdant
/theme acilis-zili
```

### Deploy

```text
/deploy
```

### Referanstan Kur

```text
/reference navbar                       → uygun ücretsiz galeriyi öner
/reference cta ~/Desktop/cta.png        → ekran görüntüsünün yapısını kendi renklerinle kur
```

### UI İnceleme

```text
/review-ui [dosya veya dizin]
```

### Hızlı Bileşen Üret

```text
/snippet reveal
/snippet theme-toggle
/snippet rolling-number
/snippet modal
/snippet form
/snippet drawer
/snippet skeleton
/snippet toast
/snippet confirm
/snippet agent-tool
/snippet action-card
/snippet agent-approval
/snippet agent-feed
/snippet live-preview   → yönetim paneline canlı önizleme (rules/live-preview.md)
```

### Website Klonla

```text
/clone-website https://example.com
```

### Sağlık Kontrolü

```text
/check
```

### Release

```text
/release patch
/release minor
/release major
```

---

