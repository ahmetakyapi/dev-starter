#!/usr/bin/env bash
# Session Brief — oturum başında ROUTEMAP özetini bağlama basar
# SessionStart hook olarak çalışır; stdout oturum bağlamına eklenir.
#
# NEDEN VAR: rules/routemap-discipline.md her oturumun ROUTEMAP okuyarak
# başlamasını ister. Bu kural yıllarca öğüt olarak kaldı — oturumların bir
# kısmı ROUTEMAP'i hiç açmadan işe daldı. Bu hook ritüeli fiziksel yapar:
# proje durumu, aktif story ve sıradaki iş önerisi oturum açılırken bağlamda.
#
# ROUTEMAP'i olmayan dizinlerde (ör. dev-starter'ın kendisi) ROUTEMAP kısmı
# sessizce atlanır.
#
# HAFTALIK TUR UYARISI (2026-12-07): ekosistemin kendini iyileştirme önerileri
# (`/retro hafta` → knowledge/proposed/) işlenmeyi bekliyorsa ya da son turun
# üzerinden 7 gün geçtiyse, hangi projede olursa olsun tek satırlık uyarı basar.
# Her şey yolundaysa susar. Kapatmak: DEV_STARTER_REMINDERS=0.
# Testler için kök: DEV_STARTER_DIR (varsayılan: bu hook'un deposu).

set -euo pipefail

HOOK_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# shellcheck source=lib/routemap.sh
source "$HOOK_DIR/lib/routemap.sh"

WEEKLY_DAYS=7

date_to_epoch() {
  date -d "$1" +%s 2>/dev/null || date -j -f %Y-%m-%d "$1" +%s 2>/dev/null || echo ""
}

dev_starter_reminder() {
  [ "${DEV_STARTER_REMINDERS:-1}" = "0" ] && return 0
  local ds="${DEV_STARTER_DIR:-$(dirname "$HOOK_DIR")}"
  local dir="$ds/knowledge/proposed"
  [ -d "$dir" ] || return 0

  local pending=0 last="" f name
  for f in "$dir"/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9].md; do
    [ -f "$f" ] || continue
    name=$(basename "$f" .md)
    [[ "$name" > "$last" ]] && last="$name"
    grep -q '^> İşlendi' "$f" || pending=$((pending + 1))
  done

  local inbox=0
  if [ -f "$ds/knowledge/inbox.md" ]; then
    inbox=$(grep -cE '^- [0-9]{4}-[0-9]{2}-[0-9]{2} ' "$ds/knowledge/inbox.md" || true)
  fi
  local extra=""
  [ "${inbox:-0}" -gt 0 ] && extra=" (gelen kutusunda $inbox işlenmemiş not)"

  if [ "$pending" -gt 0 ]; then
    echo "🔔 dev-starter: $pending haftalık iyileştirme önerisi işlenmeyi bekliyor (~/dev-starter/knowledge/proposed/)$extra."
    echo "   Kullanıcı bir iş verince ÖNCE önerileri kendin uygula ('/retro onay' adımları, onay bekleme; sınırlar rules/self-improvement.md → Haftalık Tur), dosyaya '> İşlendi' ekle, sonra işe devam et. İlk cevapta TEK satırla bildir."
    return 0
  fi

  local days=""
  if [ -n "$last" ]; then
    local then_s now_s
    then_s=$(date_to_epoch "$last"); now_s=$(date +%s)
    [ -n "$then_s" ] && days=$(( (now_s - then_s) / 86400 ))
  fi
  if [ -n "$last" ] && { [ -z "$days" ] || [ "$days" -lt "$WEEKLY_DAYS" ]; }; then
    return 0
  fi

  # Takvim tek başına yetmez: son turdan beri iş yapılmadıysa önerecek bir şey
  # de yoktur. İş = dev-starter'da ya da bu projede commit, ya da gelen kutusu notu.
  # Yalın tarih verilirse git onu GÜNÜN ŞU ANKİ SAATİYLE okur: sabah koşunca
  # tur günündeki öğleden sonra commit'i "sonra" sayılırdı (test saate göre
  # kırılıyordu). Sınır tur gününün sonu: ondan sonraki commit'ler sayılır.
  local since="30 days ago" commits=0 n proj
  [ -n "$last" ] && since="$last 23:59:59"
  n=$(git -C "$ds" log --since="$since" --oneline 2>/dev/null | wc -l | tr -d ' ') || n=0
  commits=$((commits + ${n:-0}))
  proj=$(git rev-parse --show-toplevel 2>/dev/null || true)
  if [ -n "$proj" ] && [ "$(cd "$proj" && pwd -P)" != "$(cd "$ds" && pwd -P)" ]; then
    n=$(git -C "$proj" log --since="$since" --oneline 2>/dev/null | wc -l | tr -d ' ') || n=0
    commits=$((commits + ${n:-0}))
  fi
  [ "$commits" -eq 0 ] && [ "${inbox:-0}" -eq 0 ] && return 0

  local when="henüz hiç yapılmadı; son 30 günde $commits commit"
  [ -n "$last" ] && when="son tur $days gün önce ($last), o günden beri $commits commit"
  echo "🔔 dev-starter: haftalık iyileştirme turu zamanı — $when$extra."
  echo "   Kullanıcı bir iş verince ÖNCE '/retro hafta' turunu kendin yap, çıkan önerileri hemen uygula (onay bekleme; sınırlar rules/self-improvement.md → Haftalık Tur), sonra işe devam et. İlk cevapta TEK satırla bildir."
}

dev_starter_reminder || true

# resume/compact'ta oturumun dizini bir alt klasör olabilir (hook Claude'un
# o anki dizininde koşar) — ROUTEMAP proje kökünde aranır (lib →
# routemap_project_root).
cd "$(routemap_project_root)" 2>/dev/null || exit 0

ROUTEMAP=$(routemap_find) || exit 0

echo "📍 Session Brief — $ROUTEMAP (tek gerçek kaynak, önce tamamını oku):"

# Proje adı ve genel durum
grep -E '^\*\*(Proje|Durum)\*\*' "$ROUTEMAP" | head -2 | sed 's/^/   /' || true

# Aktif işler: story tablosundan IN_PROGRESS / IN_REVIEW / BLOCKED satırları
ACTIVE=$(routemap_story_rows "$ROUTEMAP" | awk -F'\t' '$2 ~ /^(IN_PROGRESS|IN_REVIEW|BLOCKED)$/' || true)
if [ -n "$ACTIVE" ]; then
  echo "   Aktif işler:"
  awk -F'\t' 'NR > 5 { exit } { printf "     - %s  durum=%s  gate=%s\n", $1, $2, ($3 == "" ? "—" : $3) }' <<<"$ACTIVE"
  BLOCKED=$(echo "$ACTIVE" | grep -c 'BLOCKED' || true)
  [ "${BLOCKED:-0}" -gt 0 ] && echo "   ⚠️  $BLOCKED iş BLOCKED — önce blokajı çöz ya da kullanıcıya sor."
else
  echo "   Aktif iş yok. Sıradaki story'yi öncelik sırasına göre öner (NOT_STARTED satırları)."
fi

echo "   Kaldığın yeri ve sıradaki en değerli işi TEK cümleyle söyle. İş istendiyse engel yoksa başla; yön ya da kapsam değişiyorsa önce sor."
exit 0
