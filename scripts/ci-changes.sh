#!/usr/bin/env bash
# CI'da hangi işlerin koşacağını değişen dosyalardan seçer (GitHub Actions
# dakikası sınırlı: ayda 2.000; 12 Aralık 2026'da %90'ı gitmişti).
#
# Kullanım: bash scripts/ci-changes.sh <taban-sha> >> "$GITHUB_OUTPUT"
#   PR'da taban = PR'ın hedef commit'i, main push'unda = önceki uç.
# Çıktı: code / storybook / agentic / anatomy = true|false
#
# Kurallar:
# - Taban yok ya da okunamıyorsa (yeni dal, zorla push) hepsi true.
# - İş akışı, .nvmrc, kök package.json/kilit ya da bu betik değiştiyse hepsi true.
# - Yalnız belge (.md, templates/snippets/packages/storybook dışında) değiştiyse
#   hepsi false. Belge yine de denetlenir: Ecosystem Health (health-check) her
#   koşuda çalışır, komut/skill/kural/CLAUDE.md sözleşmesi ve README sayıları orada.
set -euo pipefail

base="${1:-}"
emit() { echo "code=$1"; echo "storybook=$2"; echo "agentic=$3"; echo "anatomy=$4"; }

if [[ -z "$base" || "$base" =~ ^0+$ ]] || ! git cat-file -e "${base}^{commit}" 2>/dev/null; then
  echo "taban okunamadı ('$base'): bütün işler koşar" >&2
  emit true true true true
  exit 0
fi

files=$(git diff --name-only "$base" HEAD)
echo "değişen dosya: $(printf '%s\n' "$files" | grep -c . || true)" >&2

# Here-string, not `printf | grep -q`: on a long list grep exits at the first match,
# printf gets SIGPIPE and pipefail reports "no match", so every job was skipped.
has() { grep -qE "$1" <<< "$files"; }

if has '^(\.github/workflows/|\.nvmrc$|package(-lock)?\.json$|scripts/ci-changes\.sh$)'; then
  emit true true true true
  exit 0
fi

code=false; storybook=false; agentic=false; anatomy=false
# Belge dışında herhangi bir dosya → kalite işi
if grep -vqE '^$|^[^/]*\.md$|^(guides|knowledge|docs|agents|rules|phases|machine|evals|\.claude)/.*\.md$' <<< "$files"; then
  code=true
fi
# Kodun okuduğu belgeler: testler gradient-palettes.md'yi, Storybook
# references.md'yi (?raw) içe alır. Yeni böyle bir okuma eklenirse buraya.
has '^knowledge/(gradient-palettes|references)\.md$' && code=true
has '^(storybook|snippets|packages|templates)/|^knowledge/references\.md$' && storybook=true
has '^(snippets/(agent-|action-card)|templates/agentic-chat/|scripts/verify-agentic\.mjs$)' && agentic=true
has '^(templates/(nextjs-fullstack|landing)/|machine/bootstrap\.sh$|scripts/(verify-anatomy|add-figure-kit)\.mjs$)' && anatomy=true

emit "$code" "$storybook" "$agentic" "$anatomy"
