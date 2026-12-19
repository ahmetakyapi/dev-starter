#!/bin/bash
# scripts/check.sh şablonu (kurulum-denetimi skill'i).
# Sözleşme: taze klonda, Ubuntu'da, bulutta ve CI'da aynı koşar; gereken servisi
# yalnız gerekince kurar/başlatır; bütün denetimleri koşar (ilk düşüşte durmaz);
# sonda düşenleri listeler; biri düştüyse sıfır olmayan kodla çıkar.
# Hızlı kalır (~2 dk): daha uzun süren adım CI'a bırakılır ve burada yazılır.
set -u
cd "$(dirname "$0")/.." || exit 1

dusen=()
adim() {
  local ad="$1"; shift
  echo "── $ad"
  if ! "$@"; then dusen+=("$ad"); fi
}

[ -d node_modules ] || npm ci --no-audit --no-fund >/dev/null

adim "tip"   npm run typecheck
adim "lint"  npm run lint
adim "test"  npm test
# adim "kabul" npx tsx --test tests/acceptance/*.test.ts
# CI'a bırakılanlar: build, tarayıcı testleri (süre > 2 dk)

if [ ${#dusen[@]} -gt 0 ]; then
  echo "DÜŞEN: ${dusen[*]}"
  exit 1
fi
echo "check.sh: hepsi geçti"
