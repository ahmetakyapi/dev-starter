#!/usr/bin/env bash
# CI'in (.github/workflows/ci.yml) yerelde kosabilen adimlari, AYNI komutlar ve
# AYNI sirayla. main'e gondermeden once bu temiz olmali (mistakes.md #123:
# yereldeki "secilmis" kontroller gecti, CI'daki slop taramasi ve health-check
# kirildi). Ag isteyen verify:agentic ve verify:anatomy disarida (opt-in).
#
#   npm run ci:local            # Quality Checks + Ecosystem Health + Storybook tip/adres
#   npm run ci:local -- --build # + Storybook derlemesi (yavas)
#   npm run ci:local -- --tests # + hikaye testleri: play + a11y, gercek Chromium (yavas, ~3 dk)
#   Bilesen ya da hikaye degistiyse (snippets/ui, packages/@ahmet/ui, storybook/) --tests
#   KENDILIGINDEN acilir: CI'in "Storybook Tests" isi yalniz orada kirilir (mistakes.md #135).
#   Kapatmak icin --no-tests (yalniz belge degisikliginde anlamli).
set -uo pipefail
cd "$(dirname "$0")/.."

# Bagimlilik on kontrolu (2026-12-15): kurulum yoksa on adim ayri ayri "kirik"
# gorunuyordu (lint, typecheck, build...); asil neden tek satirla soylenir.
missing=()
[[ -d node_modules ]] || missing+=("npm ci")
[[ -d storybook/node_modules ]] || missing+=("cd storybook && npm ci")
if (( ${#missing[@]} )); then
  echo "❌ Bagimliliklar kurulu degil: $(IFS=';'; echo "${missing[*]}" | sed 's/;/ ; /g') — sonra yeniden kos."
  exit 1
fi

FAILED=()
LOG=$(mktemp)
trap 'rm -f "$LOG"' EXIT
# Basarili adim tek satir; kirilan adimin kaydinin son 40 satiri basilir.
step() {
  local name="$1"; shift
  if "$@" >"$LOG" 2>&1; then echo "  ✓ $name"; else echo "  ✗ $name"; tail -40 "$LOG" | sed 's/^/      /'; FAILED+=("$name"); fi
}

# Quality Checks
step "verify:lock"        npm run -s verify:lock
step "lint"               npm run -s lint -- --max-warnings 0
step "typecheck"          npm run -s typecheck
step "unit tests"         npm test --silent
step "build theme"        npm run -s build --workspace=packages/@ahmet/theme
step "build ui"           npm run -s build --workspace=packages/@ahmet/ui
step "verify:exports"     npm run -s verify:exports
step "verify:readme"      npm run -s verify:readme
step "verify:registry"    npm run -s verify:registry
step "verify:kit"         npm run -s verify:kit
step "verify:coverage"    npm run -s verify:coverage
step "hook tests"         bash scripts/test-hooks.sh
step "slop-scan tests"    bash scripts/test-slop-scan.sh
step "slop-scan (CI dizinleri)" bash scripts/slop-scan.sh --quiet templates snippets packages/@ahmet/ui/src storybook/stories
# Ecosystem Health: exit kodu da sonuc da bakilir
step "health-check"       bash -c 'out=$(bash scripts/health-check.sh 2>&1); code=$?; echo "$out" | grep -E "SONUC|❌" | tail -5; [ $code -eq 0 ]'
# Storybook Build
step "storybook typecheck" bash -c 'cd storybook && npm run -s typecheck'
step "verify:usages"      npm run -s verify:usages
if [[ " $* " == *" --build "* ]]; then
  step "storybook build"   bash -c 'cd storybook && npm run -s build >/dev/null'
  step "storybook check:copies" bash -c 'cd storybook && npm run -s check:copies'
  step "storybook check:stage" bash -c 'cd storybook && npm run -s check:stage'
  step "storybook check:ground" bash -c 'cd storybook && npm run -s check:ground'
fi
# check:ids derlenmis storybook-static/index.json'u okur: derlemeden SONRA
# (temiz kopyada once kosunca ENOENT). Derleme yoksa ve cikti da yoksa atlanir.
if [[ -f storybook/storybook-static/index.json ]]; then
  step "storybook check:ids" bash -c 'cd storybook && npm run -s check:ids'
else
  echo "  · storybook check:ids atlandi: storybook-static yok (--build ile kosar)"
fi

# main'den bu yana (commit'lenmemis dahil) bilesen ya da hikaye degistiyse testler zorunlu.
RUN_TESTS=0
[[ " $* " == *" --tests "* ]] && RUN_TESTS=1
if [[ " $* " != *" --no-tests "* && $RUN_TESTS -eq 0 ]]; then
  BASE=$(git merge-base HEAD origin/main 2>/dev/null || echo HEAD)
  # Once degiskene: `grep -q` erken cikinca pipefail git'in SIGPIPE'ini hata sayar, kosul hic tutmaz.
  CHANGED=$(git diff --name-only "$BASE"; git ls-files --others --exclude-standard)
  if grep -qE '^(snippets/ui/|packages/@ahmet/ui/|storybook/)' <<<"$CHANGED"; then
    echo "  · bilesen/hikaye degisti: hikaye testleri de kosuyor (--no-tests ile kapatilir)"
    RUN_TESTS=1
  fi
fi

if [ $RUN_TESTS -eq 1 ]; then
  # Onceden kurulu Chromium varsa (bulut oturumu) yolunu ver; yoksa Playwright kendi tarayicisini kullanir.
  [ -z "${SB_CHROMIUM:-}" ] && [ -x /opt/pw-browsers/chromium ] && export SB_CHROMIUM=/opt/pw-browsers/chromium
  # Kurulu Chromium varsa (bulut kabı, CI dışı makine) onu kullan: Storybook'un Playwright
  # sürümüne uyan tarayıcı yoksa testler atlanıyordu (mistakes.md #124).
  if [[ -z "${SB_CHROMIUM:-}" && -e /opt/pw-browsers/chromium ]]; then export SB_CHROMIUM=/opt/pw-browsers/chromium; fi
  step "storybook tests"   bash -c 'cd storybook && npm run -s test:stories'
fi

printf '\n'
if [ ${#FAILED[@]} -eq 0 ]; then echo "✅ ci:local temiz"; exit 0; fi
printf '❌ ci:local: %s adim kirik: %s\n' "${#FAILED[@]}" "$(IFS=,; echo "${FAILED[*]}")"
exit 1
