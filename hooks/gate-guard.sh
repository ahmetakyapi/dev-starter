#!/usr/bin/env bash
# Gate Guard — commit öncesi Gate Agent geçişini kontrol eder
# PreToolUse:Bash hook olarak çalışır
#
# Aktif story (IN_PROGRESS | IN_REVIEW) ya da bu commit'te DONE'a çekilen story
# Gate'den geçmemişse commit'i bloklar.
# Gate kolonunu başlıktan bulur (knowledge/mistakes.md #99: konumdan okumak
# resmi şablonda Assign kolonuna düşüyordu). Yalnızca doküman değiştiren
# commit'ler Gate istemez (rules/dev-cycle.md → Pipeline Kısayolları).

set -euo pipefail

# shellcheck source=lib/hook-input.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib/hook-input.sh"
# shellcheck source=lib/routemap.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib/routemap.sh"
# shellcheck source=lib/gate-hash.sh
source "$(dirname "${BASH_SOURCE[0]}")/lib/gate-hash.sh"

# Sadece git commit komutlarını yakala (komut metni BİR kez okunur; stdin
# ikinci okumada boş döner — bkz. lib/hook-input.sh)
CMD_TEXT=$(hook_command)
hook_text_is_git_commit "$CMD_TEXT" || exit 0

# Claude Code hook'u Claude'un O ANKİ dizininde koşturur ve her `cd`yi izler:
# alt klasörde ROUTEMAP bulunamıyor, Gate sessizce atlanıyordu. Proje köküne
# sabitlen — git kökü; monorepo alt projesi ve worktree ayrımı lib'de
# (routemap_project_root).
cd "$(routemap_project_root)" 2>/dev/null || exit 0

# ROUTEMAP yoksa/okunamıyorsa uyarı ver ama bloklamadan devam et
ROUTEMAP=$(routemap_find) || {
  echo "⚠️  ROUTEMAP bulunamadı. Gate kontrolü atlanıyor."
  exit 0
}

# Aktif story var mı? Ayrıştırma beklenmedik biçimde düşerse commit'i sebepsiz
# bloklamak yerine uyarıyla geç (fail-open; sır taraması quality-scan'de ayrı).
ACTIVE=$(routemap_active_stories "$ROUTEMAP" 2>/dev/null) || {
  echo "⚠️  ROUTEMAP ayrıştırılamadı — Gate kontrolü atlandı." >&2
  exit 0
}
CLOSING=$(routemap_closing_stories "$ROUTEMAP" 2>/dev/null) || CLOSING=""
ACTIVE=$(printf '%s\n%s\n' "$ACTIVE" "$CLOSING" | sed '/^$/d')
[ -z "$ACTIVE" ] && exit 0

# Yalnız doküman değişen commit Gate istemez (dev-cycle.md: docs → Pass 1-2).
# İki durumda muafiyet UYGULANMAZ: staged liste boşsa ve commit index dışına
# taşıyorsa (-a/-i/--all/--include, zincirde `git add`, pathspec — lib'deki
# hook_commit_touches_worktree). Bunlar dosyaları commit ANINDA stage'ler;
# hook'un gördüğü index eksiktir ("1 .md stage'le, kodu aynı komutta geçir"
# açığı pathspec ve add-zinciriyle de deneniyordu).
# core.quotePath=false: ASCII dışı ad ("notlar/öneriler.md") varsayılanda
# sekizli kaçışlı ve tırnaklı gelir, .md ile bitmez. Liste grep'e here-string
# ile verilir: büyük listede `echo | grep -q` erken çıkınca echo SIGPIPE alır,
# pipefail + `!` bunu "hepsi doküman" diye okuyup kodlu commit'i muaf tutuyordu.
STAGED=$(git -c core.quotePath=false diff --cached --name-only 2>/dev/null || true)
if [ -n "$STAGED" ] && ! hook_commit_touches_worktree "$CMD_TEXT" && ! grep -qvE '\.(md|txt)$' <<<"$STAGED"; then
  echo "ℹ️  Yalnız doküman değişiyor — Gate kontrolü uygulanmadı ($ROUTEMAP)."
  exit 0
fi

# Her aktif story Gate'den geçmiş olmalı.
# Gerekçe STDERR'e: exit 2'de Claude yalnız stderr'i görür; stdout'ta kalan
# blok sebebi "No stderr output" diye kaybolur.
FAILED_ROWS=$(echo "$ACTIVE" | awk -F'\t' '$3 != "PASSED" && $3 != "PASSED_WITH_WARNINGS"')
if [ -n "$FAILED_ROWS" ]; then
  {
    echo "❌ GATE GUARD: Commit bloklandı!"
    echo "   Gate'den geçmemiş story var ($ROUTEMAP):"
    echo "$FAILED_ROWS" | awk -F'\t' '{ printf "   - %s  durum=%s  gate=%s\n", $1, $2, ($3 == "" ? "—" : $3) }'
    echo ""
    echo "   Yol: /gate çalıştır → sonuç ROUTEMAP'teki Gate kolonuna işlenir →"
    echo "   PASSED ise commit açılır. Yalnız doküman değişen commit'ler muaf."
  } >&2
  exit 2
fi

# PASSED, Gate'in GÖRDÜĞÜ değişikliğe bağlıdır: rapor `Kapsam: <iz>` taşıyorsa
# iz yeniden hesaplanır (lib/gate-hash.sh; docs/ hariç). Farklıysa Gate'ten
# sonra kod değişmiştir → yeniden /gate. İz satırı olmayan eski rapor geçer
# (geriye uyum). Okuma hatası fail-open; karar yalnız iki iz de varken verilir.
# İki durumda iz sorulmaz: docs/ dışında fark yoksa (kod Gate'le önceki commit'te
# geçmiş, story şimdi kapanıyor) ve birleştirmede başka dalda kapanan story'de
# (iz o dalın farkına ait; Gate kolonu yukarıda yine denetlendi).
GATE_DIR="$(dirname "$ROUTEMAP")/gate"
CURRENT=""
EMPTY_HASH=$(git hash-object --stdin </dev/null 2>/dev/null) || true
MERGING=""
GIT_DIR_PATH=$(git rev-parse --git-dir 2>/dev/null) || GIT_DIR_PATH=""
if [ -n "$GIT_DIR_PATH" ] && { [ -f "$GIT_DIR_PATH/MERGE_HEAD" ] || [ -f "$GIT_DIR_PATH/SQUASH_MSG" ]; }; then MERGING=1; fi
while IFS=$'\t' read -r SID STATE _; do
  [ -n "$SID" ] || continue
  if [ -n "$MERGING" ] && [ "$STATE" = DONE ]; then continue; fi
  REPORT="$GATE_DIR/$SID.md"
  [ -f "$REPORT" ] || continue
  WANT=$(grep -m1 -E '^Kapsam: [0-9a-f]{40}' "$REPORT" 2>/dev/null | awk '{print $2}') || true
  [ -n "$WANT" ] || continue
  [ -n "$CURRENT" ] || CURRENT=$(gate_hash 2>/dev/null) || true
  if [ -z "$CURRENT" ] || [ "$CURRENT" = "$EMPTY_HASH" ]; then break; fi
  if [ "$WANT" != "$CURRENT" ]; then
    {
      echo "❌ GATE GUARD: Commit bloklandı — Gate'ten sonra kod değişti."
      echo "   $SID raporu ($REPORT) başka bir değişiklik setini onayladı:"
      echo "   rapordaki iz $WANT, şimdiki $CURRENT."
      echo "   Yol: /gate $SID yeniden çalıştır (yalnız yeni farkı denetler)."
    } >&2
    exit 2
  fi
done <<<"$ACTIVE"

exit 0
