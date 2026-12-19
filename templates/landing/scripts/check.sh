#!/bin/bash
# Projenin tek kontrol komutu: Stop kancası (.claude/hooks/on-stop.sh), CI ve
# commit öncesi aynı şeyi koşar. Taze klonda, Ubuntu'da, bulutta çalışır;
# bütün adımları koşar (ilk düşüşte durmaz), sonda düşenleri listeler.
# Hızlı kalır (~2 dk); build CI'da ve yayından önce ayrıca koşar.
# Kaynak: ~/dev-starter/machine/skills/kurulum-denetimi/reference/check-sablonu.sh
set -u
cd "$(dirname "$0")/.." || exit 1

dusen=()
adim() {
  local ad="$1"; shift
  echo "── $ad"
  if ! "$@"; then dusen+=("$ad"); fi
}

[ -d node_modules ] || npm ci --no-audit --no-fund >/dev/null

adim "tip"  npm run typecheck
adim "lint" npm run lint
adim "test" npm test
if [ -d tests/acceptance ]; then
  adim "kabul" node --import tsx --test tests/acceptance/*.test.ts
fi
# CI'a bırakılan: npm run build (Next derlemesi ~1-3 dk)

if [ ${#dusen[@]} -gt 0 ]; then
  echo "DÜŞEN: ${dusen[*]}"
  exit 1
fi
echo "check.sh: hepsi geçti"
