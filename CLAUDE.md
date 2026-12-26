# dev-starter — Ekosistem CLAUDE.md

Bu, Ahmet'in kişisel geliştirme ekosistemi. Yeni proje başlatmak, tema uygulamak veya deploy etmek için buradan başla.

**Versiyon**: 3.0.0 (+ yayınlanmamış: orkestrasyon) — Next 16 · React 19.2 · Tailwind v4 · `motion/react` · Drizzle + Neon · next-auth v5 · gerçek subagent orkestrasyonu (9 kayıtlı subagent, Görev Tanımı, dalga planı)

Projeye başlarken sırayla izlenecek rehber: `guides/` (00 kimlik → 01 ilk gün → 08 yayına çıkış; 09-11 başvuru).
Global kuralların tek kaynağı: `machine/CLAUDE.md` (`~/.claude/CLAUDE.md` ona symlink);
yol kapsamlı global kurallar `machine/rules/` (→ `~/.claude/rules/dev-starter/`).

**Bu dosyanın sözleşmesi** (8 Kasım 2026, Claude Code resmi önerisi): her
oturumda yüklenir, ~200 satırın altında kalır (`scripts/health-check.sh`
denetler). Burada yalnız her oturumda gereken harita, kural ve adres durur.
Belirli dizinlere ait ayrıntı `.claude/rules/*.md` içinde `paths:`
frontmatter'ıyla, o dosyalar okununca yüklenir; uzun harita ve örnekler
`docs/ECOSYSTEM.md`de (otomatik yüklenmez). Taşınan bölümlerin listesi ve
gerekçe: `knowledge/decisions.md` → "Bağlam Dosyaları".

| Ne arıyorsan | Nerede |
|---|---|
| Ayrıntılı dizin ağacı, yaşam döngüsü fazları, komut örnekleri | `docs/ECOSYSTEM.md` |
| Hook tablosu, engelleme sözleşmesi (exit 2, `if`, matcher) | `.claude/rules/hooks.md` (`hooks/`, ayarlar) |
| health-check, verify:*, anatomy/cinecode pin'i, slop, canlı denetim | `.claude/rules/verification.md` (`scripts/`, bootstrap) |
| Paket kullanımı (`@ahmetakyapi/theme`, `/ui`) | `.claude/rules/packages.md` (`packages/`, `snippets/`, `templates/`) |
| Subagent tablosu, wrapper sözleşmesi, context curation, komut ↔ skill | `.claude/rules/orchestration.md` (`.claude/`, `agents/`, `machine/`) |
| Katalog ve örnek uygulamaların dili (Sakin Akış): ritim, kart, durum, hareket | `knowledge/design-directions.md` → `sakin-akis`, `guides/05` § 8, `guides/04` § 16 |
| Kararlar ve geçmişi ("Değişti (tarih)") · önerilip alınmayan fikirler | `knowledge/decisions.md` · `knowledge/declined.md` |
| Ahmet'in kim olduğu, sesi, zevki, karar yetkisi (her oturumda yüklenir) | `machine/brain/` (`me`, `voice`, `taste`; `facts` istek üzerine) |
| Bir skill'in iyileşip iyileşmediği | `evals/README.md`, `/eval` |

---

## Ekosistem Haritası

Klasör turu burada yok, çünkü klasörlere bakınca görünür; tam ağaç ve sayılar
`docs/ECOSYSTEM.md`de. Kodda görünmeyen üç şey: `machine/` bootstrap ile
`~/.claude/`a bağlanır (burada kırılan her projede kırılır); `templates/*`
iki Next şablonunun ortak dosyaları bayt bayt aynıdır (health-check `cmp`);
`storybook/` kendi kilidiyle ayrı kurulur.

Depoda taşınan skill'ler `machine/skills/`: motion-design, motion-film,
reference-to-game, game-dev, ci-failure, store-review, **setup-audit**
(bir depoyu uzun, gözetimsiz oturuma hazırlar: deny listesi, `check.sh`,
Stop hook'u, kabul testleri, `REVIEW.md`, koordinatör kuralları) ve
**market-signals** (yapay zekâ ile işlem sinyali: model okur ve puanlar, kod
boyutlar ve emir verir; başabaş isabet, kesim sonrası test, frenler model dışında).
**interaction-craft** (ekran görüntüsünde değil kullanımda görünen kalite:
katman kökü, basış/odak/yükleniyor, niyet, sürükleme fiziği, liste, değişen
metin, bekleme, bildirim, tablo, klavye, sayfa geçişi, panel, grafik, tarih, biçim, telefon; `scripts/behavior-scan.mjs` ✗/? taraması).
**designer-eye** (ürün tasarımcısı gibi çalış: ekranın tek işi, kalıp, adım adım yönlendirme, kendi ekranını eleştir; `calm-palette.mjs` marka renginden iki temalı palet).
**miniature-icons** (görsel modelle 3B nesne ikonu seti: onaylı çapa, zemin silme, eşit ağırlık, ölçülmüş hareket; `cut-icons`/`check-icons`).
**pen-illustration** (boş durum ve adım kartı için tek kalemden izometrik çizim: plan JSON → `draw.mjs` → SVG/`spot-art`).

## Uzun Oturum Kurulumu (19 Aralık 2026)

İnsan onay sorusunu değil, sonucu denetler. Bu depoda ve şablonlarda:

- **Deny**: geri alınmayan komutlar (`.claude/settings.json`); auto modda da geçer (`ask` listesi de öyle).
- **`bash scripts/check.sh`**: "bitti"nin tek komutu (health-check + test-hooks + test).
  Bulutta Stop hook'u tur sonunda kendisi koşar, düşerse geri yollar, 3 denemede vazgeçer.
- **Kontrol işin riski kadar**: ara adımda değişen yerin testi, sonda bir kez tam takım;
  kod değişmediyse tekrar yok. İsteneni yap, görülen başka işi sonda listele. Başka ajanın
  sözünü dosyadan doğrula (`machine/CLAUDE.md` → Çalışma Biçimi).
- **`REVIEW.md`**: taze bağlamlı incelemenin talimatı; yazan ajan kendi işini onaylamaz.
- Prosedürü başka depoya uygulamak: `machine/skills/setup-audit/SKILL.md`.
  Gerekçe ve seçilmeyenler: `knowledge/decisions.md` → "Uzun Oturum Kurulumu".

## Yaşam Döngüsü ve ROUTEMAP

```text
KICKOFF  →  PLANNING (P1→P6)  →  DEVELOPMENT  →  E2E & POLISH (E0→E5)  →  RELEASE  →  MAINTENANCE
```

Faz playbook'ları `phases/` (planning · development · e2e-polish ·
release-maintenance); tek story'nin iç akışı `rules/dev-cycle.md`:
Plan → Validate → Develop → Self-Check → Gate → Review → Commit → Compound.
Kickoff `/kickoff` (`agents/strategist-agent.md`), çıktısı `docs/KICKOFF.md`
+ taslak `docs/PRODUCT.md`; onaylanınca `/new-project`.

Her proje `docs/ROUTEMAP.md` ile durumunu takip eder (`rules/routemap-discipline.md`):

- **Tek kaynak**: Projenin durumu ROUTEMAP'te, başka yerde değil
- **Session resume**: Her yeni session'da ROUTEMAP okunur, kaldığı yerden devam edilir
- **Template**: `templates/docs/ROUTEMAP.template.md`

## Enforcement ve Denetim

Kurallar bash hook'larıyla fiziksel olarak uygulanır (`.claude/settings.json`,
şablonlar `~/dev-starter/hooks/`tan mutlak yolla aynısını çağırır):
`gate-guard` (Gate PASSED değilse commit bloklar), `quality-scan` (sır,
`.env`, debug, kilit), `routemap-sync` (DONE ⇒ Gate PASSED), `session-brief`
(oturum başında ROUTEMAP özeti). Engelleme yalnız exit 2; ayrıntı ve tablo
`.claude/rules/hooks.md`.

```bash
npm run ci:local                 # CI'ın yerelde koşan bütün adımları — main'e göndermeden önce TEMİZ (mistakes #123)
bash scripts/health-check.sh     # ekosistem bütünlüğü (15 kategori) — her değişiklikten sonra TEMİZ
bash scripts/test-hooks.sh       # hook davranış testleri
bash scripts/slop-scan.sh <yol>  # AI slop taraması · npm run verify:agentic / verify:anatomy (ağ, opt-in)
bash scripts/audit-project.sh ~/Desktop/Projects/<proje>   # canlı proje denetimi
npm run impact -- <bileşen|--token>   # değiştirmeden önce: ne etkilenir, hangi testler · npm run pulse -- <proje...>: kopyaların durumu
```

**Açık kararlar** (palet istisnaları, referans çelişkisi): `knowledge/decisions.md` → "Açık Kararlar".

---

## Komutlar

| Komut | Açıklama |
|-------|----------|
| `/kickoff [fikir]` | Fikirden plana: pazar, yön, palet, teknoloji, MVP (strategist) |
| `/roadmap` | Var olan projeye sıradaki işler (strategist) |
| `/new-project [ad]` | Şablon + yer tutucular + palet/tema + belgeler + hook doğrulama |
| `/plan [adım]` | Planning fazını yürüt (P1→P6): belgeler + story'ler |
| `/story [id]` | Story'yi uçtan uca işle: dağıt → Gate → commit → ROUTEMAP |
| `/gate [story]` | 6+1 adımlı denetim; sonuç ROUTEMAP Gate kolonuna — commit kontrolü |
| `/grill [plan\|story]` | Kodlamadan önce planı sorguya çek: karar ağacı, önerili sorular, bilgiyi kendisi arar |
| `/eval <ad> [iyilestir]` | Skill/subagent'ı cevabı bilinen örneklerle sına: betik + farklı model hakem, puan; `iyilestir` tek dosyayı puan artarsa commit'leyen döngü (`evals/`) |
| `/fix [tarif]` | Bugfix protokolü: triage → failing test → fix → kayıt |
| `/research [konu]` | Benzer çözümlerin araştırması (researcher) → docs/research/ |
| `/status` | Kaldığın yer + sıradaki en değerli 3 iş |
| `/retro [kapsam]` | Dersleri onayla bilgi tabanına işle |
| `/evolve [odak]` | Ekosistemin kendi gelişim turu: sağlık + tazelik + dış tarama |
| `/theme [palet\|proje]` | Palet ya da referans tema uygula (Tailwind v4) |
| `/snippet [tip]` | Hazır parçayı projeye uyarla |
| `/check` | Sağlık: build, tip, lint, test, tech stack uyumu, token, güvenlik |
| `/reference <bölüm> [görsel\|url]` | Gerçek sitenin bölümünü referans al, yapısını kendi token'larınla kur (galeri: `knowledge/design-references.md`) |
| `/harvest <url>` | Referans turu: bütün siteyi tara, ekosistemde olmayan desenleri kütüphaneye + Storybook'a + bilgi tabanına işle (yalnız dev-starter) |
| `/review-ui` | UI incelemesi: token, kimlik, iki tema, düzen, a11y, hareket |
| `/deploy` | Vercel deployment checklist |
| `/release [seviye]` | Versiyon artırma + changelog |
| `/agentic [konu]` | Agentic UI karar ağacı — tool, kontrol, state, dsl, test, kurulum, denetle |
| `/new-game [ad] [fikir]` | Yeni web oyunu (App Store / Google Play'e hazır): kendi oyunlarımızdan + sektörden araştır, motor/fizik/ağ/veri/mobil kararı, iskelet, ilk sahne (`game-dev` skill'i) |
| `/clone-website <url>` | Ölçümlü site klonu: betikli yakalama, stil dökümü, varlık indirme, piksel/tipografi farkı geçene kadar düzeltme (Playwright; skill, yalnız bu depoda) |

Dosyalar `.claude/commands/<ad>.md` (`/clone-website`: `.claude/skills/clone-website/SKILL.md`).
**Tek kaynak bu repo**: bootstrap komutları (`/harvest` ve `/evolve` hariç, onlar yalnız bu depoda) `~/.claude/commands/`a symlink'ler,
her projede bu sürümler çalışır; bu yüzden komut içindeki yollar `~/dev-starter/...`
biçiminde mutlaktır. Komut ↔ skill kararı ve wrapper sözleşmesi: `.claude/rules/orchestration.md`.

**Kayıtlı subagent'lar** (9, `.claude/agents/` ince wrapper → `agents/<ad>-agent.md`):
`strategist`, `gate`, `deploy`, `design-reviewer`, `content-editor`, `frontend`,
`backend`, `qa`, `researcher`. Karar rolleri (BA, UI, AG) ana oturumun üstlendiği
rol tanımlarıdır. Dağıtım: `agents/AGENT_PROTOCOL.md → Orkestrasyon`; subagent
çıktısı dosyaya yazılır, ana oturuma yol + üç satır özet döner
(`rules/context-curation.md → Referansla Aktar`).

## Kurallar

Tüm agent'lar `rules/` altındaki kurallara uyar:

| Kural | Özet |
|-------|------|
| `immutable-architecture.md` | Server-first, performance, DB migration, state, auth, no shortcuts |
| `design-tokens.md` | Hardcoded renk/boyut YASAK, semantic token zorunlu, degrade kuralları (token + fallback), AI-slop yasakları |
| `commit-conventions.md` | `feat/fix/refactor(scope): description` formatı |
| `bugfix-protocol.md` | TDD: failing test → fix → green → regression → document |
| `dev-cycle.md` | Plan → Dev → Gate → Commit → Review pipeline |
| `routemap-discipline.md` | ROUTEMAP tek kaynak, session resume, durum geçişleri |
| `context-curation.md` | Agent bazlı filtered context, token bütçesi, referansla aktarım |
| `agentic-ui.md` | LLM tool çağırıyorsa: guardrail sunucuda, model yetkilendirmez, sandbox, token bütçesi, tool testi |
| `live-preview.md` | İçerik/metin/görsel/yazı tipi düzenleyen her ekranın yanında sitenin kendisi: masaüstü + telefon, açık/koyu, yazdıkça güncellenir, font anında; taslak canlıya sızmaz (kit: `snippets/live-preview/`) |
| `self-improvement.md` | Öğrenme kanalları, onay ilkesi (agent taslak önerir; onaysız yalnız haftalık tur uygular), terfi merdiveni, boy tavanları |

---

## Bu Dosyaları Güncelleme

- **Ahmet bir işi reddedince ya da kalıcı bir tercih söyleyince**: `machine/brain/` (taste/voice ret satırı, `me`, `facts`) — tek satır, tarihli, aynı turda
- **Bir skill ya da subagent değişince**: varsa `/eval <ad>`; gerçek işte yanıldığı örnek `evals/<ad>/cases/`e
- **Yeni hata keşfedilince**: `knowledge/mistakes.md` + o hatayı bir daha yaşatmayacak adım ilgili `guides/` dosyasına
- **Sayı değişince** (rehber, bileşen, agent, komut ya da mistakes kaydı eklenince/silinince): `npm run readme:assets` —
  README istatistik görselleri bu sayıları basar; unutulursa CI `verify:readme`de kırılır (health-check de yakalar)
- **Yeni proje tamamlanınca**: `knowledge/themes/[proje].md` doldur — şablon:
  `templates/docs/DESIGN.template.md` (YAML frontmatter token şeması + 9 bölümlük görsel hafıza);
  retro ritüeli `/retro` (Knowledge Capture, `phases/release-maintenance.md § 4.5`)
- **Yeni desen bulununca**: `knowledge/patterns.md`
- **Bir siteden ya da depodan referans alınınca**: `knowledge/references.md` (genel tarif, tarih, ne alındı, nerede yaşıyor; site adı ve adresi yazılmaz)
- **Karar değişince**: `knowledge/decisions.md` — eskisini silme, "Değişti (tarih)" alt başlığı; önerilen fikir alınmazsa `knowledge/declined.md` (projede `docs/DECLINED.md`) tek satır
- **Paket versiyonu güncellenince**: `packages/@ahmet/*/package.json` + `CHANGELOG.md`
- **Yeni kural eklenince**: `rules/` altında dosya, `AGENT_PROTOCOL.md`'ye referans
- **Yeni faz eklenince**: `phases/` altında dosya
- **Yeni hook eklenince**: `hooks/` altında script, **`.claude/settings.json`**'a kayıt, `scripts/test-hooks.sh`'e davranış testi
- **Yeni komut eklenince**: `.claude/commands/` altında `.md` — yollar `~/dev-starter/...` mutlak; `bash machine/bootstrap.sh`
- **Yeni subagent eklenince**: `.claude/agents/[ad].md` (ince) + `agents/[ad]-agent.md`
- **Yeni snippet eklenince**: `snippets/` altında, `guides/05-components.md` ya da `10-component-library.md` kataloğuna
- **İki Next şablonuna ortak dosya eklenince**: `scripts/health-check.sh` → `SHARED_TEMPLATE_FILES` (bayt bayt aynılık `cmp` ile denetlenir; biri düzelip öteki bayatlamasın)
- **Global kural değişince**: `machine/CLAUDE.md` (symlink hedefi); yalnız belirli dosyalara aitse `machine/rules/` (`paths:` frontmatter'ı)
- **Bu dosyaya bölüm eklenecekse**: önce "her oturumda gerekli mi?" — değilse `.claude/rules/<konu>.md` (`paths:`) ya da `docs/ECOSYSTEM.md`
- **Katkı rehberi**: `CONTRIBUTING.md`

---

## Global Kurallar

Bakınız: `machine/CLAUDE.md` (= `~/.claude/CLAUDE.md`) ve `machine/rules/` (= `~/.claude/rules/dev-starter/`)
