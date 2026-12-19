#!/bin/bash
# dev-starter'ın hızlı kontrol komutu — Stop kancası (bulut oturumu) bunu koşar.
# Bütün adımları koşar, sonda düşenleri listeler, düşen varsa 1 ile çıkar.
# Tam CI paritesi (slop taraması, Storybook tipi, readme, kapsam) main'den önce:
# `npm run ci:local` (kural: .claude/rules/verification.md → CI Paritesi).
set -u
cd "$(dirname "$0")/.." || exit 1

dusen=()
adim() {
  local ad="$1"; shift
  echo "── $ad"
  if ! "$@" >/tmp/check-$$.log 2>&1; then
    dusen+=("$ad"); tail -40 /tmp/check-$$.log
  else
    tail -2 /tmp/check-$$.log
  fi
}

[ -d node_modules ] || npm ci --no-audit --no-fund >/dev/null

adim "health-check" bash scripts/health-check.sh
adim "kanca testleri" bash scripts/test-hooks.sh
adim "birim testleri" npm test --silent
rm -f /tmp/check-$$.log

if [ ${#dusen[@]} -gt 0 ]; then
  echo "DÜŞEN: ${dusen[*]}"
  exit 1
fi
echo "check.sh: hepsi geçti (main'den önce ayrıca: npm run ci:local)"
