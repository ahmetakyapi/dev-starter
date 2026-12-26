#!/usr/bin/env bash
# Ecosystem Health Check — dev-starter butunluk kontrolu
#
# Kullanim:
#   bash scripts/health-check.sh
#
# Kontrol eder:
#   1. Agent dosyalari ve cross-reference'lar
#   2. Rule dosyalari eksiklik kontrolu
#   3. Snippet dosyalari
#   4. Template butunlugu
#   5. Hook dosyalari
#   6. Knowledge base
#   7. Skill komutlari
#   8. Paket versiyon tutarliligi
#   9. Design token ihlalleri (UI paketi)
#  10. CI/CD workflow
#  11. Temel dosyalar
#  12. Tasarim denetimi (degrade, palet disi renk)
#  13. Tech stack uyumu (Tailwind v4, ESLint flat, Next 16 proxy, motion)
#  14. Orkestrasyon butunlugu (wrapper <-> rol dosyasi, komut <-> tablo)
#  15. Bilgi tabani butunlugu (mistakes numaralari, satir tavanlari)

set -euo pipefail

# Nereden cagrilirsa cagrilsin depo kokunde calis
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

PASS=0
WARN=0
FAIL=0

pass()  { PASS=$((PASS + 1)); echo "  ✅ $1"; }
warn()  { WARN=$((WARN + 1)); echo "  ⚠️  $1"; }
fail()  { FAIL=$((FAIL + 1)); echo "  ❌ $1"; }
header() { echo ""; echo "━━━ $1 ━━━"; }

# ─── 1. Agent Files ──────────────────────────────────────────────────────────
header "Agent Dosyalari"

AGENTS=("AGENT_PROTOCOL" "business-analyst-agent" "uiux-agent" "frontend-agent" "backend-agent" "agentic-ui-agent" "qa-agent" "gate-agent" "deploy-agent" "strategist-agent" "researcher-agent" "design-reviewer-agent" "content-editor-agent")
for agent in "${AGENTS[@]}"; do
  if [ -f "agents/${agent}.md" ]; then
    pass "$agent.md mevcut"
  else
    fail "$agent.md EKSIK"
  fi
done

# ─── 2. Rule Files ───────────────────────────────────────────────────────────
header "Kural Dosyalari"

RULES=("immutable-architecture" "design-tokens" "commit-conventions" "bugfix-protocol" "dev-cycle" "routemap-discipline" "context-curation" "agentic-ui" "live-preview" "self-improvement")
for rule in "${RULES[@]}"; do
  if [ -f "rules/${rule}.md" ]; then
    pass "$rule.md mevcut"
  else
    fail "$rule.md EKSIK"
  fi
done

# ─── 3. Phase Files ──────────────────────────────────────────────────────────
header "Faz Dosyalari"

PHASES=("planning" "development" "e2e-polish" "release-maintenance")
for phase in "${PHASES[@]}"; do
  if [ -f "phases/${phase}.md" ]; then
    pass "$phase.md mevcut"
  else
    fail "$phase.md EKSIK"
  fi
done

# ─── 4. Hook Files ───────────────────────────────────────────────────────────
header "Hook Dosyalari"

HOOKS=("gate-guard" "quality-scan" "routemap-sync" "session-brief")
for lib in "lib/hook-input" "lib/routemap"; do
  if [ -f "hooks/${lib}.sh" ]; then
    pass "hooks/$lib.sh mevcut"
  else
    fail "hooks/$lib.sh EKSIK — hook'lar ortak ayristiriciyi kaybetti"
  fi
done
for hook in "${HOOKS[@]}"; do
  if [ -f "hooks/${hook}.sh" ]; then
    if [ -x "hooks/${hook}.sh" ]; then
      pass "$hook.sh mevcut ve calistirilabilir"
    else
      warn "$hook.sh mevcut ama calistirilabilir degil (chmod +x gerekli)"
    fi
  else
    fail "$hook.sh EKSIK"
  fi
done

# DOSYA VARLIGI YETMEZ — DAVRANISI TEST ET.
# Bu kategori 5 ay boyunca "✅ mevcut" dedi; hook'lar ise girdiyi yanlis yerden
# (TOOL_INPUT env var) okudugu icin hicbir zaman calismadi. Varlik testi bu
# sinif hatayi YAPISAL olarak goremez. Bkz. knowledge/mistakes.md #52
if [ -f "scripts/test-hooks.sh" ]; then
  if bash scripts/test-hooks.sh >/dev/null 2>&1; then
    pass "Hook davranis testi geciyor (scripts/test-hooks.sh)"
  else
    fail "Hook davranis testi BASARISIZ — 'bash scripts/test-hooks.sh' calistir"
  fi
else
  fail "scripts/test-hooks.sh EKSIK — hook'lar dogrulanmiyor"
fi

# Susturma yorumu yasagi (2026-12-22): Storybook lint'lenmedigi icin yorumlar
# orada gorunmeden birikiyordu; butun izlenen kod burada taranir.
MUTED=$(git grep -nE '(//|/\*+)[[:space:]]*(eslint-disable|@ts-(ignore|expect-error|nocheck))' -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs' '*.mts' ':!*.d.ts' 2>/dev/null || true)
if [ -z "$MUTED" ]; then
  pass "eslint-disable / @ts-ignore yorumu yok"
else
  fail "Susturma yorumu var (yasak, kodu duzelt): $(echo "$MUTED" | head -3 | cut -c1-120 | tr '\n' ' ')"
fi

# AI slop tarayicisi da ayni ilkeyle: dosya degil davranis. Kirli ornegi
# yakalamayan ya da temiz ornege bulgu basan desen burada kirilir.
if [ -f "scripts/test-slop-scan.sh" ]; then
  if bash scripts/test-slop-scan.sh >/dev/null 2>&1; then
    pass "slop-scan davranis testi geciyor (scripts/test-slop-scan.sh)"
  else
    fail "slop-scan davranis testi BASARISIZ — 'bash scripts/test-slop-scan.sh' calistir"
  fi
else
  fail "scripts/test-slop-scan.sh EKSIK — slop taramasi dogrulanmiyor"
fi

# Claude Code hook entegrasyonu — paylasilan settings.json tercih edilir,
# settings.local.json makineye ozgudur ve versiyonlanmaz
if grep -qs "gate-guard" ".claude/settings.json"; then
  pass "Hook'lar Claude Code'a bagli (.claude/settings.json — paylasilan)"
elif grep -qs "gate-guard" ".claude/settings.local.json"; then
  warn "Hook'lar sadece settings.local.json'da — paylasilan settings.json'a tasi"
else
  fail "Hook'lar Claude Code'a BAGLI DEGIL — hicbiri calismaz"
fi
if grep -qs "session-brief" ".claude/settings.json"; then
  pass "session-brief SessionStart'a bagli"
else
  fail "session-brief .claude/settings.json'da kayitli degil"
fi
# Varlik yalniz gate-guard ve session-brief icin aranirsa, sir ve kilit
# taramasinin TEK sahibi quality-scan'in kaydi silindiginde de ✅ cikar (#52).
MISSING=""
for h in "${HOOKS[@]}"; do
  grep -qs "hooks/$h\.sh" ".claude/settings.json" || MISSING="$MISSING $h"
done
if [ -z "$MISSING" ]; then
  pass "${#HOOKS[@]} hook'un hepsi .claude/settings.json'da kayitli"
else
  fail ".claude/settings.json'da kayitli olmayan hook:$MISSING"
fi
# Hook Claude'un o anki dizininde kosar; goreli yol bir `cd` sonrasi bulunamaz,
# exit 127 bloklamaz ve commit taramasiz gecer.
if grep -qE '"bash hooks/' ".claude/settings.json" 2>/dev/null; then
  fail "Hook komutlari goreli yolda — cd sonrasi calismaz; \$CLAUDE_PROJECT_DIR/hooks/... kullan"
else
  pass "Hook komutlari cd'den bagimsiz yolda (\$CLAUDE_PROJECT_DIR)"
fi

# Enforcement SABLONLARA tasiniyor mu? /new-project ciktisi hook'suz dogarsa
# kurallarin tamami yalniz bu depoda yasar (5 ay fark edilmedi, #99 çevresi).
for tpl_dir in "nextjs-fullstack" "landing"; do
  TPL_SET="templates/${tpl_dir}/.claude/settings.json"
  MISSING=""
  for h in "${HOOKS[@]}"; do
    grep -qs "dev-starter/hooks/$h\.sh" "$TPL_SET" || MISSING="$MISSING $h"
  done
  if [ ! -f "$TPL_SET" ]; then
    fail "templates/$tpl_dir/.claude/settings.json eksik — yeni proje hook'suz dogar"
  elif [ -z "$MISSING" ]; then
    pass "templates/$tpl_dir ${#HOOKS[@]} hook'un hepsini ekosistemden aliyor (settings.json)"
  else
    fail "templates/$tpl_dir/.claude/settings.json dev-starter hook'larina bagli degil:$MISSING"
  fi
done

# ─── 5. Snippet Files ────────────────────────────────────────────────────────
header "Snippet Dosyalari"

SNIPPETS=("animated-number.tsx" "infinite-scroll.tsx" "og-image.tsx" "search-bar.tsx" "modal.tsx" "drawer.tsx" "form.tsx" "skeleton.tsx" "toast.tsx" "confirm.tsx" "agent-tool.tsx" "action-card.tsx" "agent-approval.tsx" "agent-feed.tsx" "agent-feed-core.ts" "agent-feed.test.ts" "reveal.tsx" "theme-toggle.tsx" "rolling-number.tsx" "rolling-number.module.css" "scroll-progress.tsx" "tab-underline.tsx" "use-scroll-lock.ts" "tr-text.ts" "tr-text.test.ts" "phrases.tsx" "live-preview/README.md" "live-preview/site-preview.tsx" "live-preview/preview-bridge.tsx" "live-preview/use-live-draft.ts" "live-preview/drafts.ts" "live-preview/draft-session.ts" "live-preview/live-preview.css")
for snippet in "${SNIPPETS[@]}"; do
  if [ -f "snippets/${snippet}" ]; then
    pass "$snippet mevcut"
  else
    fail "$snippet EKSIK"
  fi
done

# Sablona kopyalanan snippet'ler kaynagindan ayrismasin: iki kaynak olunca biri
# sessizce bayatlar. Sablondaki kopya snippet'le BAYT BAYT ayni olmali.
for pair in "agent-feed.tsx:templates/nextjs-fullstack/components/feed/agent-feed.tsx" \
            "agent-feed-core.ts:templates/nextjs-fullstack/components/feed/agent-feed-core.ts"; do
  SRC="snippets/${pair%%:*}"; DST="${pair#*:}"
  if [ ! -f "$DST" ]; then
    fail "$DST EKSIK"
  elif cmp -s "$SRC" "$DST"; then
    pass "$DST snippet ile ayni"
  else
    fail "$DST snippet'ten AYRISMIS — cp $SRC $DST"
  fi
done

# ─── 6. Template Files ───────────────────────────────────────────────────────
header "Template Dosyalari"

TEMPLATES=("docs/ROUTEMAP.template" "docs/PRODUCT.template" "docs/ARCHITECTURE.template" "docs/SCREENS.template" "docs/STORY.template" "docs/KICKOFF.template" "docs/DESIGN.template" "docs/DECLINED.template")
for tpl in "${TEMPLATES[@]}"; do
  if [ -f "templates/${tpl}.md" ]; then
    pass "$tpl.md mevcut"
  else
    fail "$tpl.md EKSIK"
  fi
done

# Template projeleri
for tpl_dir in "nextjs-fullstack" "landing"; do
  if [ -d "templates/${tpl_dir}" ]; then
    if [ -f "templates/${tpl_dir}/package.json" ]; then
      pass "templates/$tpl_dir/ mevcut ve package.json var"
    else
      warn "templates/$tpl_dir/ var ama package.json eksik"
    fi
  else
    fail "templates/$tpl_dir/ EKSIK"
  fi

  # Lint script'i varsa ESLint config'i de gelmeli. ESLint 9 yalnizca flat
  # config okur (eslint.config.{js,mjs,ts}); .eslintrc.* sessizce yok sayilir.
  if grep -q '"lint"' "templates/${tpl_dir}/package.json" 2>/dev/null; then
    ESLINT_CFG=""
    for cfg in eslint.config.mjs eslint.config.js eslint.config.ts; do
      [ -f "templates/${tpl_dir}/${cfg}" ] && { ESLINT_CFG="$cfg"; break; }
    done
    if [ -n "$ESLINT_CFG" ]; then
      pass "templates/$tpl_dir/ ESLint flat config mevcut ($ESLINT_CFG)"
    elif ls "templates/${tpl_dir}"/.eslintrc* >/dev/null 2>&1; then
      warn "templates/$tpl_dir/ yalnizca .eslintrc var — ESLint 9 onu okumaz, eslint.config.mjs'e tasi"
    else
      warn "templates/$tpl_dir/ lint script'i var ama ESLint config yok"
    fi
    # Next 16'da `next lint` komutu kaldirildi; script `eslint` olmali
    if grep -qE '"lint"[[:space:]]*:[[:space:]]*"next lint' "templates/${tpl_dir}/package.json"; then
      warn "templates/$tpl_dir/ \"lint\": \"next lint\" — Next 16'da yok, \"eslint\" kullan"
    fi
  fi

  # Tailwind v4: `@import "tailwindcss"` + @tailwindcss/postcss. Ikisinden
  # biri eksikse hicbir utility uretilmez ve build + tsc + lint UCU DE yesil
  # verir — bu sinif hata ancak yapisal bir invaryantla yakalanir
  # (mistakes.md #28, #53).
  GLOBALS="templates/${tpl_dir}/app/globals.css"
  if [ -f "$GLOBALS" ]; then
    if grep -qs '@tailwind ' "$GLOBALS"; then
      fail "templates/$tpl_dir/ globals.css v3 '@tailwind' direktifi kullaniyor — v4'te '@import \"tailwindcss\";'"
    elif grep -qsE "@import ['\"]tailwindcss['\"]" "$GLOBALS"; then
      if grep -qs '@tailwindcss/postcss' "templates/${tpl_dir}"/postcss.config.* 2>/dev/null; then
        pass "templates/$tpl_dir/ Tailwind v4 (@import + @tailwindcss/postcss)"
      else
        fail "templates/$tpl_dir/ @import \"tailwindcss\" var ama postcss.config'te @tailwindcss/postcss YOK — hicbir stil derlenmez"
      fi
    else
      warn "templates/$tpl_dir/ globals.css Tailwind'i import etmiyor"
    fi
  fi
  if ls "templates/${tpl_dir}"/tailwind.config.* >/dev/null 2>&1; then
    warn "templates/$tpl_dir/ tailwind.config.* var — v4'te token'lar globals.css @theme blogunda"
  fi

  # Next 16: middleware.ts -> proxy.ts (export function proxy)
  if [ -f "templates/${tpl_dir}/middleware.ts" ]; then
    warn "templates/$tpl_dir/middleware.ts — Next 16'da proxy.ts (export function proxy) olmali"
  fi
done

# Iki Next sablonunun ortak dosyalari BAYT BAYT ayni kalmali: biri duzeltilip
# digeri unutulunca yeni proje hangi sablondan dogduguna gore eski hatayi
# tasir. Liste bilerek ACIK: yeni ortak dosya eklenince buraya da yazilir.
# Bilerek ayrisanlar disarida: .claude/rules/{scene,feed}.md (sablona ozgu),
# lib/theme.ts (landing statik, THEME_SCRIPT;
# fullstack sunucuda, lib/theme.server.ts), app/{layout,page}.tsx, app/sitemap.ts,
# lib/env.ts ve tests/{env,security}.test.ts (fullstack'te veritabani, oturum,
# makine ucu), CLAUDE.md, .env.example, package.json, eslint.config.mjs, CI ve
# .gitignore. AGENTS.md'yi `next dev` yazar, o da disarida.
SHARED_TEMPLATE_FILES=(
  ".claude/settings.json" ".claude/hooks/on-stop.sh" ".claude/skills/verify/SKILL.md" "scripts/check.sh" "REVIEW.md"
  ".claude/rules/tokens.md" ".claude/rules/motion.md" ".claude/rules/figures.md"
  ".nvmrc" "tsconfig.json" "postcss.config.mjs" "next.config.ts" "instrumentation.ts"
  "app/globals.css" "app/palettes.css" "app/icon.svg" "app/error.tsx" "app/global-error.tsx" "app/not-found.tsx" "app/not-found-path.tsx"
  "app/opengraph-image.tsx" "app/manifest.ts" "app/robots.ts" "app/api/health/route.ts"
  "components/motion/MotionProvider.tsx" "components/motion/Reveal.tsx"
  "components/ui/Button.tsx" "components/ui/EmptyState.tsx" "components/ui/Field.tsx"
  "components/ui/PageHeader.tsx" "components/ui/Panel.tsx" "components/ui/Skeleton.tsx"
  "components/ui/ThemeToggle.tsx" "hooks/useMotionPreference.ts"
  "lib/motion.ts" "lib/rate-limit.ts" "lib/site.ts" "lib/structured-data.ts" "lib/utils.ts" "lib/validation.ts"
  "tests/palette.test.ts" "tests/theme.test.ts" "tests/utils.test.ts" "tests/validation.test.ts"
)
DRIFTED=0
cmp -s snippets/ui/empty-state.tsx templates/landing/components/ui/EmptyState.tsx || { fail "templates/landing/components/ui/EmptyState.tsx, snippets/ui/empty-state.tsx ile ayni olmali"; DRIFTED=$((DRIFTED + 1)); }
for f in "${SHARED_TEMPLATE_FILES[@]}"; do
  L="templates/landing/$f"; F="templates/nextjs-fullstack/$f"
  if [ ! -f "$L" ] || [ ! -f "$F" ]; then
    fail "$f iki sablondan birinde EKSIK (landing ya da nextjs-fullstack)"
    DRIFTED=$((DRIFTED + 1))
  elif ! cmp -s "$L" "$F"; then
    fail "$L nextjs-fullstack'tan AYRISMIS — diff $L $F; dogru olani ikisine de uygula"
    DRIFTED=$((DRIFTED + 1))
  fi
done
if [ "$DRIFTED" -eq 0 ]; then
  pass "Iki Next sablonunun ${#SHARED_TEMPLATE_FILES[@]} ortak dosyasi bayt bayt ayni"
fi

# ─── 7. Knowledge Base ───────────────────────────────────────────────────────
header "Knowledge Base"

for kb in "mistakes" "patterns" "design-references" "declined"; do
  if [ -f "knowledge/${kb}.md" ]; then
    LINES=$(wc -l < "knowledge/${kb}.md")
    pass "$kb.md mevcut ($LINES satir)"
  else
    fail "$kb.md EKSIK"
  fi
done

THEME_COUNT=$(find knowledge/themes -name '*.md' 2>/dev/null | wc -l)
if [ "$THEME_COUNT" -gt 0 ]; then
  pass "Tema dosyalari: $THEME_COUNT adet"
else
  warn "Tema dosyasi bulunamadi"
fi

# Davranis taramasi: her kuralin kotu ornegi yakalanmali, iyisi gecmeli.
DAV=machine/skills/interaction-craft/scripts/behavior-scan.mjs
if [ -f "$DAV" ]; then
  DAV_OUT=$(node "$DAV" --self-test 2>&1) && pass "behavior-scan oz-sinamasi gecti" || fail "behavior-scan oz-sinamasi kirik: $(echo "$DAV_OUT" | head -2)"
fi

# Sakin palet: farkli marka renklerinde iki temanin kontrasti olculur.
SAK=machine/skills/designer-eye/scripts/calm-palette.mjs
if [ -f "$SAK" ]; then
  SAK_OUT=$(node "$SAK" --self-test 2>&1) && pass "calm-palette oz-sinamasi gecti" || fail "calm-palette oz-sinamasi kirik: $(echo "$SAK_OUT" | grep '✗' | head -2)"
fi

# Ekran kunyesi ve kalip denetimi; katalog adlari patterns.md ile ayni mi.
SCR=machine/skills/designer-eye/scripts/screen-check.mjs
if [ -f "$SCR" ]; then
  SCR_OUT=$(node "$SCR" --self-test 2>&1) && pass "screen-check oz-sinamasi gecti" || fail "screen-check oz-sinamasi kirik: $(echo "$SCR_OUT" | grep '✗' | head -2)"
fi

# Dosya, klasor ve rota adlari Ingilizce (machine/CLAUDE.md -> Adlandirma).
if [ -f scripts/scan-names.mjs ]; then
  NAM_OUT=$(node scripts/scan-names.mjs --self-test 2>&1) && pass "scan-names oz-sinamasi gecti" || fail "scan-names oz-sinamasi kirik: $(echo "$NAM_OUT" | grep '✗' | head -2)"
  NAM_OUT=$(node scripts/scan-names.mjs . --check 2>&1) && pass "Dosya ve klasor adlari Ingilizce" || fail "Turkce dosya/klasor adi: $(echo "$NAM_OUT" | grep '✗' | head -3 | tr '\n' ' ')"
fi

# Kalem cizimi: uretici oz-sinamasi + spot-art verisi ornek planlarla ayni mi
CIZ=machine/skills/pen-illustration/scripts/draw.mjs
if [ -f "$CIZ" ]; then
  CIZ_OUT=$(node "$CIZ" --self-test 2>&1) && pass "draw.mjs oz-sinamasi gecti" || fail "draw.mjs oz-sinamasi kirik: $(echo "$CIZ_OUT" | grep '✗' | head -2)"
  if [ -f snippets/ui/spot-art.tsx ]; then
    CIZ_SYNC=$(node "$CIZ" machine/skills/pen-illustration/assets/examples/*.json --sync snippets/ui/spot-art.tsx --stale 2>&1) && pass "spot-art verisi ornek planlarla guncel" || fail "spot-art verisi bayat: $CIZ_SYNC (draw.mjs ... --sync ile yenile)"
  fi
fi

# Yazim taramasi (Title Case): her kuralin kotu ornegi yakalanmali, iyisi gecmeli;
# kucuk sozcukler snippets/tr-text.ts'den okunur (tek kaynak).
# Minyatur ikon betikleri: kesme ve denetleme oz-sinamasi.
for IK in cut-icons check-icons; do
  IK_F=machine/skills/miniature-icons/scripts/$IK.mjs
  [ -f "$IK_F" ] || continue
  IK_OUT=$(node "$IK_F" --self-test 2>&1) && pass "$IK oz-sinamasi gecti" || fail "$IK oz-sinamasi kirik: $(echo "$IK_OUT" | grep -E '✗|Error' | head -2)"
done

CAS=scripts/scan-casing.mjs
if [ -f "$CAS" ]; then
  CAS_OUT=$(node "$CAS" --self-test 2>&1) && pass "scan-casing oz-sinamasi gecti" || fail "scan-casing oz-sinamasi kirik: $(echo "$CAS_OUT" | head -2)"
fi

# Etki ve nabiz: "neyi bozarim" ve "projeler kutuphaneyi nerede dolasti".
for SYS in impact system-pulse; do
  SYS_OUT=$(node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON "scripts/$SYS.mjs" --self-test 2>&1) && pass "$SYS oz-sinamasi gecti" || fail "$SYS oz-sinamasi kirik: $(echo "$SYS_OUT" | grep -E 'Error' | head -2)"
done

# Hayir defteri: oneri ureten her yer once onu okumali, yoksa reddedilen fikir geri gelir.
for f in .claude/commands/kickoff.md .claude/commands/roadmap.md .claude/commands/evolve.md .claude/commands/harvest.md agents/strategist-agent.md .claude/agents/strategist.md; do
  grep -qi 'declined.md' "$f" 2>/dev/null && pass "$f hayir defterini okuyor" || fail "$f hayir defterini (declined.md) anmiyor"
done

# Tasarim yonu sistemi: katalog <-> kayit <-> komutlar tutarli mi?
# Her yon ayni anda 10 alan tasimali; kayittaki her yon katalogda olmali; yeni
# projenin yon secimi /kickoff ve /new-project komutlarinda ZORUNLU adim olmali.
if [ -f knowledge/design-directions.md ] && [ -f knowledge/direction-log.md ] && [ -f scripts/pick-direction.mjs ]; then
  DIR_OUT=$(node scripts/pick-direction.mjs --check 2>&1) && pass "Tasarim yonleri: $DIR_OUT" || fail "Tasarim yonleri tutarsiz: $DIR_OUT"
  DIR_TEST=$(node scripts/test-pick-direction.mjs 2>&1) && pass "pick-direction davranis testi gecti" || fail "pick-direction testi kirik: $(echo "$DIR_TEST" | grep -E '❌|Error' | head -2)"
  for f in .claude/commands/kickoff.md .claude/commands/new-project.md .claude/commands/theme.md agents/strategist-agent.md templates/docs/DESIGN.template.md templates/docs/KICKOFF.template.md; do
    if grep -q "design-directions" "$f" 2>/dev/null; then
      pass "$f yon katalogunu anar"
    else
      fail "$f 'knowledge/design-directions.md'yi anmiyor (Tasarim Yonu adimi eksik)"
    fi
  done
else
  fail "Tasarim yonu sistemi EKSIK (knowledge/design-directions.md, direction-log.md, scripts/pick-direction.mjs)"
fi

# ─── 8. Package Consistency ──────────────────────────────────────────────────
header "Paket Tutarliligi"

ROOT_VER=$(grep '"version"' package.json 2>/dev/null | head -1 | sed 's/.*: *"\(.*\)".*/\1/')
echo "  Root versiyon: $ROOT_VER"

for pkg_dir in packages/@ahmet/*/; do
  if [ -f "${pkg_dir}package.json" ]; then
    PKG_NAME=$(grep '"name"' "${pkg_dir}package.json" | head -1 | sed 's/.*: *"\(.*\)".*/\1/')
    PKG_VER=$(grep '"version"' "${pkg_dir}package.json" | head -1 | sed 's/.*: *"\(.*\)".*/\1/')
    if [ "$PKG_VER" = "$ROOT_VER" ]; then
      pass "$PKG_NAME@$PKG_VER (root ile esit)"
    else
      warn "$PKG_NAME@$PKG_VER (root: $ROOT_VER)"
    fi
  fi
done

# Kilit dosyasi `npm ci` tarafindan kabul edilebilir mi? Varligini degil,
# cozulebilirligini test eder — kirik kilit CI'in ILK adimini dusurur ve
# geri kalan hicbir kontrol calismaz. Bkz. knowledge/mistakes.md #57
if [ -f "scripts/verify-lockfile.mjs" ]; then
  set +e
  LOCK_OUT=$(node scripts/verify-lockfile.mjs 2>&1)
  LOCK_CODE=$?
  set -e
  if [ $LOCK_CODE -eq 0 ]; then
    pass "package-lock.json npm ci ile tutarli"
  else
    fail "package-lock.json senkron degil — CI npm ci adiminda olur:"
    echo "$LOCK_OUT" | head -6 | sed 's/^/     /'
  fi
else
  fail "scripts/verify-lockfile.mjs EKSIK"
fi

# Agentic dogrulama: script VAR MI + pin tutarli mi?
# Tam dogrulama (tsc + vitest) ag erisimi ve npm install gerektirir; bu yuzden
# burada CALISTIRILMAZ. Opt-in: npm run verify:agentic
# Burada yalnizca ucuz olan iki sey kontrol edilir: script'in varligi ve
# template pin'inin CopilotKit'in bagimliligiyla ayni major/exact olmasi.
if [ -f "scripts/verify-agentic.mjs" ]; then
  pass "scripts/verify-agentic.mjs mevcut"
  # Anahtar hic yoksa node -p 'undefined' STRING'i basar ve eski case yanlis
  # PASS veriyordu; devDependencies'e tasinirsa da yanlis FAIL. Iki sozluk
  # birlesik okunur, yokluk bos dizeye dusurulur.
  AGUI_PIN=$(node -p "(p=>({...p.dependencies,...p.devDependencies})['@ag-ui/client'] ?? '')(JSON.parse(require('fs').readFileSync('templates/agentic-chat/package.json','utf8')))" 2>/dev/null || echo "")
  case "$AGUI_PIN" in
    ""|undefined|*[\^~]*)
      fail "templates/agentic-chat: @ag-ui/client pin'i sabit degil ('$AGUI_PIN') — mistakes.md #71" ;;
    *)
      pass "@ag-ui/client tam surume sabitlenmis ($AGUI_PIN)" ;;
  esac
else
  fail "scripts/verify-agentic.mjs EKSIK"
fi

# Figur kiti (anatomy): kurulum + dogrulama script'leri ve sabit commit.
# Tam dogrulama ag + iki npm install ister; opt-in: npm run verify:anatomy
if [ -f "scripts/add-figure-kit.mjs" ] && [ -f "scripts/verify-anatomy.mjs" ]; then
  pass "scripts/add-figure-kit.mjs + verify-anatomy.mjs mevcut"
else
  fail "figur kiti script'leri EKSIK (scripts/add-figure-kit.mjs, verify-anatomy.mjs)"
fi
if grep -qE '^ANATOMY_REF="[0-9a-f]{40}"' machine/bootstrap.sh; then
  pass "anatomy tam commit'e sabitlenmis (bootstrap.sh ANATOMY_REF)"
else
  fail "machine/bootstrap.sh: ANATOMY_REF 40 haneli sha degil — verify:anatomy kaynagi belirsiz"
fi
# Film studyosu (cinecode): kanca tasiyan dis skill, yalniz sabit commit'ten.
if grep -qE '^CINECODE_REF="[0-9a-f]{40}"' machine/bootstrap.sh; then
  pass "cinecode tam commit'e sabitlenmis (bootstrap.sh CINECODE_REF)"
else
  fail "machine/bootstrap.sh: CINECODE_REF 40 haneli sha degil — HEAD icerigi skill olarak baglanir"
fi
# Turkce yazim skill'i (insanca): dis kaynak, yalniz sabit commit'ten.
if grep -qE '^INSANCA_REF="[0-9a-f]{40}"' machine/bootstrap.sh; then
  pass "insanca tam commit'e sabitlenmis (bootstrap.sh INSANCA_REF)"
else
  fail "machine/bootstrap.sh: INSANCA_REF 40 haneli sha degil"
fi

# Yerel Node major'i .nvmrc ile ayni mi? Farkliysa bir sonraki npm install
# CI'in reddedecegi bir kilit yazabilir.
if [ -f ".nvmrc" ] && command -v node >/dev/null 2>&1; then
  NVMRC_MAJOR=$(tr -d 'v \t\n' < .nvmrc | cut -d. -f1)
  NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
  if [ "$NVMRC_MAJOR" = "$NODE_MAJOR" ]; then
    pass "Node $NODE_MAJOR .nvmrc ile ayni"
  else
    warn "Node $NODE_MAJOR calisiyor, .nvmrc Node $NVMRC_MAJOR istiyor — kilit uyusmazligi riski"
  fi
fi

# ─── 9. Design Token Violations ──────────────────────────────────────────────
header "Design Token Kontrolu (UI Paketi + Snippet'ler)"

# v3: renk YALNIZCA token sinifindan (bg-surface, text-strong, border-line).
# Tema `data-theme` ile dondugu icin `dark:` varyanti da artik bir ihlal —
# eskiden bu satirlar `grep -v dark:` ile eleniyordu.
TOKEN_DIRS=()
for d in packages/@ahmet/ui/src snippets; do [ -d "$d" ] && TOKEN_DIRS+=("$d"); done
if [ ${#TOKEN_DIRS[@]} -gt 0 ]; then
  PALETTE='(bg|text|border|ring|from|via|to|fill|stroke|outline|shadow|placeholder)-(white|black|gray|slate|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(-[0-9]+|/|\b)'
  VIOLATIONS=$(grep -rnE "$PALETTE|\bdark:|['\"]#[0-9a-fA-F]{3,8}['\"]|rgba?\([0-9]" "${TOKEN_DIRS[@]}" \
    --include='*.ts' --include='*.tsx' 2>/dev/null | grep -v '\.test\.\|\.spec\.' | grep -v 'token-ok' || true)
  # Renk KULLANICI VERISI olan dosya (renk secici ve vitrini) basinda
  # `token-ok-file: <neden>` tasir; gerekcesiz isaret Gate'te bulgudur.
  for okf in $(grep -rl 'token-ok-file:' "${TOKEN_DIRS[@]}" --include='*.tsx' --include='*.ts' 2>/dev/null); do
    VIOLATIONS=$(echo "$VIOLATIONS" | grep -v "^$okf:" || true)
  done
  if [ -n "$VIOLATIONS" ]; then
    warn "Olasi design token ihlali (sabit renk / dark: varyanti):"
    echo "$VIOLATIONS" | head -8 | sed 's/^/     /'
  else
    pass "Sabit renk ve dark: varyanti yok — renkler token'dan"
  fi
fi

# Ekosistemin kendi sablonlari ve parcalari slop taramasindan temiz cikar:
# her yeni proje bunlardan dogar, burada sizan kalip her projeye kopyalanir.
SLOP_DIRS=()
for d in templates snippets packages/@ahmet/ui/src; do [ -d "$d" ] && SLOP_DIRS+=("$d"); done
if [ ${#SLOP_DIRS[@]} -gt 0 ]; then
  # `|| true`: tarama YUKSEK bulguda 1 doner; `set -e` altinda betik burada
  # aciklamasiz cikiyordu (CI'da "exit code 1", hangi kontrol belli degil).
  SLOP_OUT=$(bash scripts/slop-scan.sh --quiet "${SLOP_DIRS[@]}" 2>&1 || true)
  SLOP_CODE=$?
  SLOP_SUM=$(printf '%s\n' "$SLOP_OUT" | grep 'SONUC' | sed 's/.*SONUC: //')
  if [ $SLOP_CODE -ne 0 ]; then
    fail "AI slop bulgusu sablon/snippet'te ($SLOP_SUM) — 'bash scripts/slop-scan.sh templates snippets'"
  elif printf '%s' "$SLOP_SUM" | grep -q '^0 yuksek, 0 uyari'; then
    pass "Sablonlar ve snippet'ler AI slop taramasindan temiz"
  else
    warn "AI slop uyarisi sablon/snippet'te ($SLOP_SUM) — 'bash scripts/slop-scan.sh templates snippets'"
  fi
fi

# ─── 10. CI Workflow ─────────────────────────────────────────────────────────
header "CI/CD"

if [ -f ".github/workflows/ci.yml" ]; then
  pass "CI workflow mevcut"
  if grep -q "tsc --noEmit\|typecheck\|type-check" ".github/workflows/ci.yml" 2>/dev/null; then
    pass "TypeScript kontrolu CI'da var"
  else
    warn "TypeScript kontrolu CI'da yok"
  fi
  if grep -q "eslint\|lint" ".github/workflows/ci.yml" 2>/dev/null; then
    pass "Lint kontrolu CI'da var"
  else
    warn "Lint kontrolu CI'da yok"
  fi
else
  fail "CI workflow bulunamadi"
fi

# ─── 11. Essential Files ─────────────────────────────────────────────────────
header "Temel Dosyalar"

for f in "CLAUDE.md" "CONTRIBUTING.md" "CHANGELOG.md" ".editorconfig" ".prettierrc"; do
  if [ -f "$f" ]; then
    pass "$f mevcut"
  else
    warn "$f eksik"
  fi
done

# ─── 12. Tasarim Denetimi ────────────────────────────────────────────────────
header "Tasarim Denetimi"

# Imza degradesi tek token'dan mi geliyor?
STRAY_GRADIENT=$(grep -rnE 'from-(indigo|violet|purple|fuchsia|cyan|sky|blue)-[0-9]+ (via-[a-z]+-[0-9]+ )?to-[a-z]+-[0-9]+' \
  templates packages --include="*.tsx" --exclude-dir=node_modules --exclude-dir=.next 2>/dev/null || true)
if [ -n "$STRAY_GRADIENT" ]; then
  warn "Elle yazilmis degrade — tekrar ediyorsa token'a tasi ('bg-signature'):"
  echo "$STRAY_GRADIENT" | head -5 | sed 's/^/     /'
else
  pass "Renk degradeleri token'dan geliyor"
fi

# Degrade metin fallback'i — kirpma desteklenmezse metin gorunmez olur.
# Degradenin kendisi yasak DEGIL; fallback'siz olani hatadir.
GRADIENT_TEXT=$(grep -rlE 'bg-clip-text|background-clip:\s*text' \
  templates packages --include="*.tsx" --include="*.css" --exclude-dir=node_modules --exclude-dir=.next 2>/dev/null || true)
if [ -n "$GRADIENT_TEXT" ]; then
  UNGUARDED=""
  while IFS= read -r f; do
    grep -q '@supports' "$f" 2>/dev/null || UNGUARDED="$UNGUARDED$f\n"
  done <<< "$GRADIENT_TEXT"
  if [ -n "$UNGUARDED" ]; then
    warn "Fallback'siz degrade metin (@supports + solid color eksik):"
    printf "%b" "$UNGUARDED" | head -5 | sed 's/^/     /'
  else
    pass "Degrade metinlerin hepsi @supports korumali"
  fi
else
  pass "Degrade metin kullanilmiyor"
fi

# Violet/purple — marka paletinde yok. Yasak degil, gozlem: gorunuyorsa
# ya palete eklenmeli ya sizintidir (bkz. rules/design-tokens.md)
VIOLET_LEAK=$(grep -rnE '(bg|from|via|to|text|border)-(violet|purple|fuchsia)-[0-9]+' \
  templates packages --include="*.tsx" --include="*.css" --exclude-dir=node_modules --exclude-dir=.next 2>/dev/null || true)
if [ -n "$VIOLET_LEAK" ]; then
  warn "Palet disi violet/purple — token'a ekle veya kaldir:"
  echo "$VIOLET_LEAK" | head -5 | sed 's/^/     /'
else
  pass "Palet disi renk yok"
fi

# Erisilebilir ad / gorunen metin (WCAG 2.5.3): aria-label'li butonda yuvarlanan sayi
# CI'da zamanlamaya bagli dusuyordu (mistakes.md #127).
if LABEL_OUT=$(node scripts/check-label-content.mjs 2>&1); then
  pass "Erisilebilir ad ile gorunen metin uyumlu (DigitRoll/SlotText kapisi)"
else
  fail "aria-label'li buton icinde yuvarlanan sayi: $(echo "$LABEL_OUT" | sed -n 2p | xargs)"
fi

# ─── 13. Tech Stack Uyumu ─────────────────────────────────────────────────────
header "Tech Stack Uyumu (motion)"

# framer-motion -> motion: ekosistem `motion/react` import eder. Eski paket
# ayni API'yi tasir ama ayri bir kopya kurar; LazyMotion baglami iki kopya
# arasinda paylasilmaz ve `m.*` bilesenleri sessizce animasyonsuz kalir.
FM_IMPORTS=$(grep -rnE "from ['\"]framer-motion['\"]" packages snippets templates \
  --include='*.ts' --include='*.tsx' --exclude-dir=node_modules --exclude-dir=dist 2>/dev/null || true)
if [ -n "$FM_IMPORTS" ]; then
  warn "framer-motion importu — 'motion/react' kullan:"
  echo "$FM_IMPORTS" | head -5 | sed 's/^/     /'
else
  pass "Animasyon importlari motion/react'ten"
fi

# ─── 14. Orkestrasyon Butunlugu ──────────────────────────────────────────────
header "Orkestrasyon Butunlugu"

# Kayitli subagent wrapper'lari: beklenen liste + her biri rol dosyasini
# MUTLAK yolla okumali (kopya = iki kaynak, biri bayatlar)
WRAPPERS=("strategist" "gate" "deploy" "design-reviewer" "content-editor" "frontend" "backend" "qa" "researcher")
for w in "${WRAPPERS[@]}"; do
  WF=".claude/agents/${w}.md"
  if [ ! -f "$WF" ]; then
    fail "$WF EKSIK (kayitli subagent wrapper'i)"
  elif grep -qs '~/dev-starter/agents/' "$WF"; then
    pass "$w wrapper'i rol dosyasina mutlak yolla bagli"
  else
    warn "$WF rol dosyasini ~/dev-starter/agents/ yolundan okumuyor"
  fi
done

# wrapper <-> AGENT_PROTOCOL senkronu: protokol kayitli subagent olarak
# ne ilan ediyorsa dosyasi olmali, dosyasi olan ilan edilmis olmali
for w in "${WRAPPERS[@]}"; do
  if ! grep -qs "\`${w}\`" agents/AGENT_PROTOCOL.md; then
    warn "AGENT_PROTOCOL.md kayitli subagent '${w}'i anmiyor — liste bayatlamis olabilir"
  fi
done
for f in .claude/agents/*.md; do
  base=$(basename "$f" .md)
  case " ${WRAPPERS[*]} " in
    *" $base "*) : ;;
    *) warn "Listelenmemis wrapper: $base — health-check + AGENT_PROTOCOL guncellenmeli" ;;
  esac
done

# Komutlar: beklenen liste CLAUDE.md tablosu + bootstrap symlink'leriyle ayni evren
COMMANDS=("kickoff" "roadmap" "new-project" "plan" "story" "gate" "fix" "grill" "eval" "research" "status" "retro" "evolve" "theme" "snippet" "check" "review-ui" "reference" "harvest" "deploy" "release" "agentic" "new-game")
for c in "${COMMANDS[@]}"; do
  if [ -f ".claude/commands/${c}.md" ]; then
    pass "/$c komutu mevcut"
  else
    fail "/.claude/commands/${c}.md EKSIK"
  fi
done
for f in .claude/commands/*.md; do
  base=$(basename "$f" .md)
  case " ${COMMANDS[*]} " in
    *" $base "*) : ;;
    *) warn "Listelenmemis komut: /$base — health-check + CLAUDE.md tablosu guncellenmeli" ;;
  esac
done

# Baglam dosyalari: yol kapsamli kurallar `paths:` frontmatter'iyla baslamali.
# Frontmatter'siz kural HER oturumda yuklenir — tasimanin amaci bosa cikar.
RULE_FILES=$(ls .claude/rules/*.md machine/rules/*.md templates/*/.claude/rules/*.md 2>/dev/null || true)
NOPATHS=""
for f in $RULE_FILES; do
  if ! { head -n 1 "$f" | grep -qx -- '---' && sed -n '2,/^---$/p' "$f" | grep -q '^paths:'; }; then
    NOPATHS="$NOPATHS $f"
  fi
done
if [ -z "$RULE_FILES" ]; then
  fail "Yol kapsamli kural dosyasi yok (.claude/rules, machine/rules) — CLAUDE.md'den tasinan kurallar kayip"
elif [ -z "$NOPATHS" ]; then
  pass "$(echo "$RULE_FILES" | wc -w | tr -d ' ') yol kapsamli kural dosyasi paths: frontmatter'i tasiyor"
else
  fail "paths: frontmatter'i olmayan kural dosyasi (her oturumda yuklenir):$NOPATHS"
fi
if grep -qF 'link "$HERE/rules" "$CLAUDE_DIR/rules/dev-starter"' machine/bootstrap.sh; then
  pass "bootstrap machine/rules'u ~/.claude/rules/dev-starter'a bagliyor"
else
  fail "machine/bootstrap.sh machine/rules'u ~/.claude/rules/'a baglamiyor — global yol kapsamli kurallar yuklenmez"
fi
if grep -qF 'Read(~/dev-starter/**)' machine/bootstrap.sh; then
  pass "bootstrap Read(~/dev-starter/**) iznini ekliyor (wrapper'lar rol dosyasini proje disindan okur)"
else
  fail "machine/bootstrap.sh Read(~/dev-starter/**) iznini eklemiyor — subagent'in ilk Read'i izin istemine duser"
fi

# wrapper frontmatter'i: ad dosya adiyla ayni, aciklama ve model var.
# Aciklama otomatik devrin tek girdisi; bossa subagent hic secilmez.
FM_BAD=""
for w in "${WRAPPERS[@]}"; do
  WF=".claude/agents/${w}.md"
  [ -f "$WF" ] || continue
  FM=$(sed -n '2,/^---$/p' "$WF")
  if ! { grep -qx "name: $w" <<<"$FM" && grep -qE '^description: .{40,}' <<<"$FM" && grep -q '^model: ' <<<"$FM"; }; then
    FM_BAD="$FM_BAD $w"
  fi
done
if [ -z "$FM_BAD" ]; then
  pass "${#WRAPPERS[@]} wrapper'in frontmatter'i tam (name, description, model)"
else
  fail "wrapper frontmatter'i eksik (name = dosya adi, description >= 40 karakter, model: beklenir):$FM_BAD"
fi

# Ayarlar: sir dosyasi Read yasagi + commit hook'larinin `if` filtresi.
# `if` yalniz arac olaylarinda calisir; SessionStart'ta olursa hook HIC kosmaz.
for SET in .claude/settings.json templates/nextjs-fullstack/.claude/settings.json; do
  CHK=$(node -e '
    const s = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))
    const deny = (s.permissions && s.permissions.deny) || []
    const out = []
    if (!deny.includes("Read(**/.env.local)") || !deny.includes("Read(**/.env)")) out.push("sir dosyasi Read yasagi yok")
    if (deny.some((r) => /\.env\*\)$|\.env\.\*\)$/.test(r))) out.push(".env.example da yasaklaniyor")
    const pre = ((s.hooks && s.hooks.PreToolUse) || []).flatMap((m) => m.hooks)
    for (const h of pre) if (/gate-guard|quality-scan/.test(h.command) && h.if !== "Bash(git *)") out.push("commit hook if filtresi yok: " + h.command)
    for (const m of (s.hooks && s.hooks.SessionStart) || []) for (const h of m.hooks) if (h.if) out.push("SessionStart hookunda if (hic kosmaz)")
    for (const ev of Object.values(s.hooks || {})) for (const m of ev) if (/\.\*/.test(m.matcher || "") && !/^\^/.test(m.matcher)) out.push("capasiz regex matcher: " + m.matcher)
    console.log(out.join("; "))
  ' "$SET" 2>&1)
  if [ -z "$CHK" ]; then
    pass "$SET: .env Read yasagi + commit hook'lari if filtreli"
  else
    fail "$SET: $CHK"
  fi
done

# Ajan katmani sozlesmesi (10 Kasim 2026 denetimi). Her kontrol o denetimde
# bulunan bir hata sinifinin karsiligi: yanlis yazilmis frontmatter alani
# sessizce yok sayilir; acik `tools` listesi MCP ve Skill'i disarida birakir
# (rol dosyasi "Kullandigi Skills" diyorsa subagent onu yapamaz); salt-okur
# rolun Edit/Write'i kapali olmali; komut tablosu, protokol ve dosyalar ayni
# evreni saymali; `~/dev-starter/...` yolu cozulmeli; commit tip listesi uc
# yerde ayni olmali. Tek node kosusu: PASS|… / WARN|… / FAIL|… satirlari basar.
ORCH_OUT=$(node - "${WRAPPERS[*]}" "${COMMANDS[*]}" <<'NODE' 2>&1 || true
const fs = require('fs')
const path = require('path')
const [wrappers, commands] = process.argv.slice(2).map((s) => s.split(' ').filter(Boolean))
const out = (k, m) => console.log(k + '|' + m)
const read = (f) => fs.readFileSync(f, 'utf8')
const fm = (f) => {
  const t = read(f)
  if (!t.startsWith('---\n')) return null
  const end = t.indexOf('\n---', 4)
  if (end < 0) return null
  const o = {}
  for (const line of t.slice(4, end).split('\n')) {
    const m = line.match(/^([A-Za-z_-]+):\s*(.*)$/)
    if (m) o[m[1]] = m[2].replace(/^"(.*)"$/, '$1')
  }
  return o
}
const list = (v) => (v || '').split(',').map((x) => x.trim()).filter(Boolean)

// 1. wrapper frontmatter: bilinen alanlar, salt-okur roller, rol dosyasi
const KNOWN = new Set(['name', 'description', 'tools', 'disallowedTools', 'model', 'color', 'permissionMode', 'skills', 'memory', 'effort', 'maxTurns', 'background', 'mcpServers', 'hooks'])
const COLORS = new Set(['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan'])
const READONLY = { gate: ['Edit', 'Write', 'NotebookEdit'], deploy: ['Edit', 'Write', 'NotebookEdit'], 'design-reviewer': ['Edit', 'NotebookEdit'], researcher: ['Edit', 'NotebookEdit'] }
let bad = [], total = 0
for (const w of wrappers) {
  const f = `.claude/agents/${w}.md`
  if (!fs.existsSync(f)) continue
  const o = fm(f)
  if (!o) { bad.push(`${w}: frontmatter yok`); continue }
  for (const k of Object.keys(o)) if (!KNOWN.has(k)) bad.push(`${w}: bilinmeyen alan '${k}' (sessizce yok sayilir${k === 'isolation' ? '; izolasyonu orkestrator cagri basina secer' : ''})`)
  if (o.color && !COLORS.has(o.color)) bad.push(`${w}: gecersiz color '${o.color}'`)
  const tools = list(o.tools), dis = list(o.disallowedTools)
  if (tools.includes('Skill')) bad.push(`${w}: tools'ta Skill (subagent komut cagirmaz; rol dosyasi komutlari dogrudan calistirir)`)
  if (dis.some((d) => /\(/.test(d))) bad.push(`${w}: disallowedTools'ta belirtecli giris (aracin tamamini kaldirir)`)
  for (const t of READONLY[w] || []) {
    if (!dis.includes(t)) bad.push(`${w}: disallowedTools ${t} icermiyor (salt-okur rol)`)
    if (tools.includes(t)) bad.push(`${w}: tools ${t} iceriyor (salt-okur rol)`)
  }
  const d = o.description || ''
  total += d.length
  if (d.length > 700) bad.push(`${w}: description ${d.length} karakter (tavan 700; tetik listesi, rol ozeti degil)`)
  if (!/kullan/i.test(d)) bad.push(`${w}: description NE ZAMAN kullanilacagini soylemiyor ("… dendiginde kullan")`)
  const body = read(f)
  const role = `agents/${w}-agent.md`
  if (!fs.existsSync(role)) bad.push(`${w}: rol dosyasi ${role} yok`)
  else {
    if (!body.includes(`~/dev-starter/${role}`)) bad.push(`${w}: wrapper kendi rol dosyasini (~/dev-starter/${role}) anmiyor`)
    if (/^## Kullandığı Skills/m.test(read(role))) bad.push(`${role}: "Kullandığı Skills" tablosu (subagent slash komutu cagiramaz)`)
    if (/mcp__|MCP ara/.test(read(role)) && !tools.some((t) => t.startsWith('mcp__')) && tools.length) bad.push(`${w}: rol dosyasi MCP araci aniyor ama acik tools listesi hicbirini saymiyor`)
  }
}
if (bad.length) out('FAIL', 'wrapper sozlesmesi: ' + bad.join(' · '))
else out('PASS', `${wrappers.length} wrapper: alanlar bilinen, salt-okur rollerde Edit/Write kapali, rol dosyasi yerinde (aciklamalar toplam ${total} karakter)`)

// 2. komut frontmatter + rapor bicimi + tablo/protokol kapsami
bad = []
const claudeMd = read('CLAUDE.md'), protocol = read('agents/AGENT_PROTOCOL.md')
const bootstrap = read('machine/bootstrap.sh')
const repoOnly = ((bootstrap.match(/^REPO_ONLY_COMMANDS=\(([^)]*)\)/m) || [])[1] || '').split(/\s+/).filter(Boolean)
for (const c of commands) {
  const f = `.claude/commands/${c}.md`
  if (!fs.existsSync(f)) continue
  const o = fm(f)
  if (!o || !(o.description || '').trim()) { bad.push(`/${c}: description yok`); continue }
  if ('name' in o || 'paths' in o) bad.push(`/${c}: komut dosyasinda name/paths desteklenmez`)
  if ('argument-hint' in o && !o['argument-hint'].trim()) bad.push(`/${c}: bos argument-hint`)
  if (o.description.length > 1536) bad.push(`/${c}: description ${o.description.length} karakter (listede 1536'da kesilir)`)
  if (!claudeMd.includes('`/' + c)) bad.push(`/${c}: kok CLAUDE.md komut tablosunda yok`)
  if (!protocol.includes('`/' + c)) bad.push(`/${c}: AGENT_PROTOCOL.md Skills tablosunda yok`)
  const only = /Yalnız ~\/dev-starter/.test(o.description)
  if (repoOnly.includes(c) !== only) bad.push(`/${c}: REPO_ONLY_COMMANDS (bootstrap) ile aciklamadaki "Yalnız ~/dev-starter" ibaresi uyusmuyor`)
}
for (const c of ['deploy', 'release']) {
  const o = fm(`.claude/commands/${c}.md`) || {}
  if (o['disable-model-invocation'] !== 'true') bad.push(`/${c}: disable-model-invocation: true yok (geri alinmasi zor yan etki)`)
}
for (const c of repoOnly) if (!commands.includes(c)) bad.push(`REPO_ONLY_COMMANDS'ta bilinmeyen komut: ${c}`)
if (!repoOnly.length) bad.push('machine/bootstrap.sh REPO_ONLY_COMMANDS listesi yok (depoya ozgu komutlar her projeye baglanir)')
if (bad.length) out('FAIL', 'komut sozlesmesi: ' + bad.join(' · '))
else out('PASS', `${commands.length} komut: frontmatter tam, CLAUDE.md + AGENT_PROTOCOL tablosunda, depoya ozgu olanlar (${repoOnly.join(', ')}) global baglanmiyor`)

// 3. ~/dev-starter/... yollari cozuluyor mu (komut, wrapper, rol, kural, faz, sablon)
const globs = ['.claude/commands', '.claude/agents', 'agents', 'rules', 'phases', 'machine/rules', '.claude/rules']
const files = globs.flatMap((d) => fs.readdirSync(d).filter((n) => n.endsWith('.md')).map((n) => path.join(d, n)))
files.push('machine/CLAUDE.md', 'CONTRIBUTING.md')
for (const t of fs.readdirSync('templates')) for (const n of ['CLAUDE.md', 'AGENTS.md']) if (fs.existsSync(`templates/${t}/${n}`)) files.push(`templates/${t}/${n}`)
for (const base of ['machine/skills', '.claude/skills']) for (const d of fs.readdirSync(base)) if (fs.existsSync(`${base}/${d}/SKILL.md`)) files.push(`${base}/${d}/SKILL.md`)
const missing = []
let checked = 0
for (const f of files) {
  for (const m of read(f).matchAll(/~\/dev-starter\/([A-Za-z0-9_@.\/-]+)/g)) {
    let rel = m[1].replace(/[.,;:)]+$/, '')
    const after = read(f)[m.index + m[0].length] || ''
    // yer tutucu (<ad>, [ad], *, $VAR, …) ya da yarim ad (agent-, evolve-) cozulmez
    if (!rel || /[<\[*$…{]/.test(after) || /-$/.test(rel) || rel.endsWith('/') && /[<\[*$]/.test(after)) continue
    if (/^node_modules\//.test(rel)) continue
    checked++
    if (!fs.existsSync(rel)) missing.push(`${f} → ~/dev-starter/${rel}`)
  }
}
if (missing.length) out('FAIL', 'cozulmeyen ~/dev-starter yolu: ' + [...new Set(missing)].slice(0, 8).join(' · '))
else out('PASS', `${checked} adet ~/dev-starter/... yolu cozuluyor (${files.length} dosya)`)

// 4. skill'ler: ad = klasor, aciklama, 500 satir tavani, yan dosyalar yerinde
bad = []
let nskill = 0
for (const base of ['machine/skills', '.claude/skills']) for (const d of fs.readdirSync(base)) {
  const f = `${base}/${d}/SKILL.md`
  if (!fs.existsSync(f)) { bad.push(`${base}/${d}: SKILL.md yok`); continue }
  nskill++
  const t = read(f), head = t.slice(0, t.indexOf('\n---', 4))
  const name = (head.match(/^name:\s*(.+)$/m) || [])[1]
  if (name !== d) bad.push(`${f}: name '${name}' klasor adiyla ('${d}') ayni degil`)
  if (!/^description:/m.test(head)) bad.push(`${f}: description yok`)
  const lines = t.split('\n').length
  if (lines > 500) bad.push(`${f}: ${lines} satir (tavan 500; ayrinti yan dosyaya)`)
  for (const m of t.matchAll(/(?<![A-Za-z0-9_\/.-])((?:reference|patterns|director|scripts|assets)\/[A-Za-z0-9_.\/-]+\.[a-z0-9]+)/g)) {
    if (!fs.existsSync(`${base}/${d}/${m[1]}`)) bad.push(`${f}: yan dosya yok → ${m[1]}`)
  }
}
if (bad.length) out('FAIL', 'skill sozlesmesi: ' + [...new Set(bad)].join(' · '))
else out('PASS', `${nskill} skill: ad = klasor, aciklama var, < 500 satir, andigi yan dosyalar yerinde`)

// 5. commit tipleri uc yerde ayni: kural tablosu, global CLAUDE.md, hook
const hookTypes = ((read('hooks/quality-scan.sh').match(/^CC_TYPES='([^']+)'/m) || [])[1] || '').split('|').filter(Boolean).sort()
const ruleSec = read('rules/commit-conventions.md').split('### Type')[1] || ''
const ruleTypes = [...ruleSec.split('\n### ')[0].matchAll(/^\| `([a-z]+)` \|/gm)].map((m) => m[1]).sort()
const gl = read('machine/CLAUDE.md')
const glSec = gl.slice(gl.indexOf('## Commit ve Push'))
const glTypes = [...(glSec.split('\n\n')[1] || '').matchAll(/`([a-z]+)`/g)].map((m) => m[1]).filter((x) => x !== 'hotfix')
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x))
if (!hookTypes.length || !ruleTypes.length) out('FAIL', 'commit tipleri ayristirilamadi (quality-scan CC_TYPES / commit-conventions tablosu)')
else if (!same(hookTypes, ruleTypes)) out('FAIL', `commit tipleri ayrisik: hook [${hookTypes}] ≠ kural [${ruleTypes}]`)
else if (!hookTypes.every((x) => glTypes.includes(x))) out('FAIL', `machine/CLAUDE.md → Commit ve Push tip listesi eksik: [${hookTypes.filter((x) => !glTypes.includes(x))}]`)
else out('PASS', `commit tipleri uc yerde ayni (${hookTypes.join(', ')}): kural, global CLAUDE.md, quality-scan`)

// 6. ayarlar: genis allow yok, geri alinmasi zor komutlar ask'ta, sablonlar ayni, SessionStart yedegi
bad = []
const sets = ['.claude/settings.json', 'templates/nextjs-fullstack/.claude/settings.json', 'templates/landing/.claude/settings.json']
for (const f of sets) {
  const s = JSON.parse(read(f)), p = s.permissions || {}
  for (const r of p.allow || []) if (/^(Bash|Edit|Write|\*)(\(\*?\))?$|^Bash\(\*\)$|^mcp__\*$/.test(r)) bad.push(`${f}: genis allow kurali ${r}`)
  if ((p.defaultMode || '') === 'bypassPermissions') bad.push(`${f}: defaultMode bypassPermissions`)
  const ask = (p.ask || []).join(' ')
  for (const need of ['git push --force', 'vercel --prod', 'npm publish']) if (!ask.includes(need)) bad.push(`${f}: permissions.ask '${need}' icermiyor`)
  if ((p.ask || []).concat(p.deny || []).some((r) => /^Bash\(git push( \*)?\)$/.test(r))) bad.push(`${f}: duz git push soruluyor/yasak ("commitle = push" kurali)`)
}
if (read(sets[1]) !== read(sets[2])) bad.push('iki sablonun settings.json dosyasi ayrismis (bayt bayt ayni olmali)')
const ss = JSON.parse(read(sets[1])).hooks.SessionStart[0].hooks[0].command
if (!/\[ -f ~\/dev-starter\/hooks\/session-brief\.sh \]/.test(ss) || !/KAPALI/.test(ss)) bad.push('sablon SessionStart komutu ~/dev-starter yoklugunu modele soylemiyor')
if (bad.length) out('FAIL', 'ayar sozlesmesi: ' + bad.join(' · '))
else out('PASS', 'ayarlar: genis allow yok, zorla push/prod deploy/npm publish onayli, sablonlar ayni, SessionStart yedegi var')
NODE
)
if [ -z "$ORCH_OUT" ]; then
  fail "Ajan katmani sozlesmesi denetlenemedi (node ciktisi bos)"
else
  while IFS='|' read -r KIND MSG; do
    case "$KIND" in
      PASS) pass "$MSG" ;;
      WARN) warn "$MSG" ;;
      FAIL) fail "$MSG" ;;
      *) fail "Ajan katmani denetimi beklenmedik cikti: $KIND $MSG" ;;
    esac
  done <<<"$ORCH_OUT"
fi

# git pre-commit koprusu: Claude Code disindaki commit'lerin tek yolu
if [ -x hooks/git-pre-commit.sh ] && grep -q 'gate-guard' hooks/git-pre-commit.sh && grep -q 'quality-scan' hooks/git-pre-commit.sh; then
  pass "hooks/git-pre-commit.sh iki commit script'ini kosturuyor (terminal/baska asistan commit'leri)"
else
  fail "hooks/git-pre-commit.sh eksik ya da gate-guard/quality-scan'i cagirmiyor"
fi

# ─── 15. Bilgi Tabani Butunlugu ──────────────────────────────────────────────
header "Bilgi Tabani Butunlugu"

# mistakes.md numaralari: tekrar yok (capraz referans agi tek anahtara dayanir)
# Boru zinciri bos sonucla exit 1 doner; korumasiz birakmak set -e altinda
# script'i OZETSIZ olduruyordu — bosluk acik bir FAIL'dir, olum degil.
NUMS=$(grep -oE '^### [0-9]+\.' knowledge/mistakes.md 2>/dev/null | grep -oE '[0-9]+' || true)
if [ -z "$NUMS" ]; then
  fail "mistakes.md basliklari ayristirilamadi ('### N.' bicimi bekleniyor)"
else
  DUP=$(echo "$NUMS" | sort -n | uniq -d)
  if [ -z "$DUP" ]; then
    pass "mistakes.md kayit numaralari benzersiz ($(echo "$NUMS" | wc -l | tr -d ' ') kayit)"
  else
    fail "mistakes.md'de TEKRARLANAN numara: $(echo "$DUP" | tr '\n' ' ')"
  fi
  # Indeks tablosu en yeni kaydi anmali. Grep capali: '16' araniyorsa
  # 'next16' etiketi yanlis PASS vermesin.
  MAXNUM=$(echo "$NUMS" | sort -n | tail -1)
  if sed -n '/^## İndeks/,/^---/p' knowledge/mistakes.md | grep -qE "(^|[^0-9])${MAXNUM}([^0-9]|$)"; then
    pass "mistakes.md indeksi en yeni kaydi (#$MAXNUM) kapsiyor"
  else
    warn "mistakes.md indeksi #$MAXNUM'u kapsamiyor — indeks satirini guncelle"
  fi
fi

# Satir tavanlari (rules/self-improvement.md): sismis bilgi context butcesini yer
check_cap() {
  local file="$1" cap="$2" lines
  [ -f "$file" ] || return 0
  lines=$(wc -l < "$file")
  if [ "$lines" -gt "$cap" ]; then
    warn "$file $lines satir (tavan $cap) — katmanla: knowledge/archive/ + indeks satiri"
  else
    pass "$file $lines satir (tavan $cap)"
  fi
}
check_cap knowledge/mistakes.md 2200
check_cap knowledge/patterns.md 1600
# Baglam dosyalari (Claude Code resmi onerisi, 2026-11-08): CLAUDE.md her
# oturumda yuklenir; ~200 satiri asan dosya baglam yer ve uyumu dusurur.
# Ayrinti yol kapsamli kurala (.claude/rules, machine/rules) ya da
# docs/ECOSYSTEM.md'ye gider. Eski tavan (kok 520) bu karari tasimiyordu.
check_cap CLAUDE.md 200
check_cap machine/CLAUDE.md 200
check_cap templates/nextjs-fullstack/CLAUDE.md 200
check_cap templates/landing/CLAUDE.md 200

# Kisisel hafiza (machine/brain): me/voice/taste her oturumda ice aktarilir.
# Her oturumda okunan dosya bir sayfayi asarsa icindeki satir gozden kacar;
# ice aktarma satiri silinirse dosyalar sessizce hic okunmaz.
for b in me voice taste facts; do
  if [ -f "machine/brain/$b.md" ]; then check_cap "machine/brain/$b.md" 80; else fail "machine/brain/$b.md EKSIK"; fi
done
for b in me voice taste; do
  if grep -q "^@~/dev-starter/machine/brain/$b.md" machine/CLAUDE.md; then
    pass "machine/CLAUDE.md brain/$b.md'yi ice aktariyor"
  else
    fail "machine/CLAUDE.md brain/$b.md'yi ice aktarmiyor (satir basinda @~/dev-starter/machine/brain/$b.md)"
  fi
done

# Evaller: kontrolun kendisi sinanir (harika cevap gecer, kirli girdi takilir),
# iyilestirme dongusunun duzenleyecegi hedef dosya yerinde olmali.
for d in evals/*/; do
  [ -f "${d}eval.json" ] || continue
  name=$(basename "$d")
  if OUT=$(node scripts/eval-check.mjs "${d%/}" --self-test 2>&1); then
    pass "eval $name: $(echo "$OUT" | sed 's/^PASS [^:]*: //')"
  else
    fail "eval $name oz-sinamasi kirik: $(echo "$OUT" | tail -n +2 | head -3 | tr '\n' ' ')"
  fi
  TARGET=$(node -e "const c=require('./${d}eval.json');process.stdout.write(c.target||'')")
  if [ -n "$TARGET" ] && [ ! -f "$TARGET" ]; then fail "eval $name: hedef dosya yok → $TARGET"; fi
  [ -f "${d}grader.md" ] || fail "eval $name: grader.md yok"
  if [ -f "${d}scan-check.mjs" ]; then
    SC_OUT=$(node "${d}scan-check.mjs" --self-test 2>&1) && pass "eval $name: scan-check oz-sinamasi gecti" || fail "eval $name scan-check kirik: $(echo "$SC_OUT" | tail -n +2 | head -3 | tr '\n' ' ')"
  fi
  HOLD=$(find "${d}holdout" -mindepth 1 -maxdepth 1 -type d 2>/dev/null | wc -l | tr -d ' ')
  [ "$HOLD" -ge 1 ] || warn "eval $name: saklı ornek yok (holdout/) — ezber olculemez"
done

# Komutlar, wrapper'lar ve skill'ler ~/dev-starter/... yolunu kullanir. O yol
# baska bir klona cozuluyorsa her oturum eski dosyalari calistirir. Ayni deponun
# worktree'si sayilir (git ortak dizini ayni). Yol hic yoksa (CI) sessiz.
common_dir() {
  local dir="$1" git_dir
  git_dir=$(git -C "$dir" rev-parse --git-common-dir 2>/dev/null) || git_dir="."
  (cd "$dir" 2>/dev/null && cd "$git_dir" 2>/dev/null && pwd -P)
}
if [ -e "$HOME/dev-starter" ]; then
  if [ "$(common_dir "$HOME/dev-starter")" = "$(common_dir "$REPO_ROOT")" ]; then
    pass "~/dev-starter bu depoya cozuluyor"
  else
    warn "~/dev-starter baska bir klona cozuluyor ($(cd "$HOME/dev-starter" 2>/dev/null && pwd -P)). Komutlar oradaki dosyalari okur. Duzeltme: bash \"$REPO_ROOT/machine/bootstrap.sh\" (eski baglantiyi yedekler; once --dry-run)"
  fi
fi

# README istatistik gorselleri rehber ve kayit SAYISINI basar: yeni bir
# rehber ya da mistakes kaydi ekleyip `readme:assets`i unutan commit CI'da
# verify:readme'de kirilir. Bu kontrol yokken health-check "temiz" diyor,
# CI kirmiziya dusuyordu (iki kez: #97 ve #101 kayitlarinda).
README_OUT=$(npm run -s verify:readme 2>&1 || true)
if echo "$README_OUT" | grep -q "güncel"; then
  pass "README gorselleri sayilarla guncel (verify:readme)"
elif echo "$README_OUT" | grep -q "bayat"; then
  fail "README gorselleri bayat — 'npm run readme:assets' calistirip commit'le"
else
  warn "README gorselleri denetlenemedi (Node tip ayiklama gerekir) — 'npm run verify:readme'"
fi

# ─── Summary ─────────────────────────────────────────────────────────────────
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  SONUC: $PASS basarili, $WARN uyari, $FAIL hata"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

if [ $FAIL -gt 0 ]; then
  echo "  Durum: FAILED"
  exit 1
elif [ $WARN -gt 0 ]; then
  echo "  Durum: PASSED_WITH_WARNINGS"
  exit 0
else
  echo "  Durum: PASSED"
  exit 0
fi
