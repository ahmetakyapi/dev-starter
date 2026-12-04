#!/usr/bin/env bash
# Yeni bir makinede Claude Code ortamını kurar. Tekrar çalıştırmak güvenli:
# zaten doğru bağlı olanı atlar, üzerine yazacağı her şeyi önce yedekler.
#
#   bash ~/dev-starter/machine/bootstrap.sh            # uygula
#   bash ~/dev-starter/machine/bootstrap.sh --dry-run  # yalnızca ne yapacağını yaz
#
# Kapsam dışı (bilinçli):
# - ~/.claude/settings.json izin listesi: makineye özgü yollar taşıyor ve depo
#   herkese açık. Yeni makinede izinler ilk oturumlarda yeniden birikir.
#   Değişti (2026-11-08): TEK istisna `Read(~/dev-starter/**)` — subagent
#   wrapper'ları rol dosyasını oradan okur; bootstrap yalnız bu kuralı ekler,
#   listenin geri kalanına dokunmaz (aşağıda "Okuma izni").
# - claude.ai'den eşitlenen eklenti/skill'ler (finance, data, design-dna,
#   scroll-craft ...): aynı hesapla giriş yapınca kendiliğinden gelirler.
set -euo pipefail

DRY=0
[[ "${1:-}" == "--dry-run" ]] && DRY=1

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/.." && pwd)"
CLAUDE_DIR="$HOME/.claude"
BACKUP="$CLAUDE_DIR/backups/bootstrap-$(date +%Y%m%d-%H%M%S)"

# taste-skill paketinden gerçekten kullanılanlar. Paketin geri kalanı (gpt-taste
# GSAP dayatıyor, v1 eski sürüm, stitch/image-to-code/brutalist hiç çağrılmadı)
# 3 Ekim 2026 denetiminde kaldırıldı; tam paket yerine bu liste kurulur.
TASTE_SKILLS=(design-taste-frontend redesign-existing-projects high-end-visual-design minimalist-ui brandkit imagegen-frontend-web imagegen-frontend-mobile)

# anatomy (açıklayıcı figür skill'i) SABİT bir commit'e kurulur: depo neredeyse
# her gün değişiyor ve figür kiti şablonlara kopyalanıyor. Bu commit
# `npm run verify:anatomy` ile iki şablonda derlenip lint/test'ten geçti.
# Yükseltme: yeni SHA'yı yaz, önce verify:anatomy, sonra commit. Tek kaynak
# burası; verify script'i SHA'yı bu satırdan okur.
ANATOMY_REF="689dcf966e63d92be10a5d593c6e19e10acd4422"

# cinecode (sarpstar/cinecode, MIT) — kodla film: senaryo, kare, ses, MP4.
# Depo sık değişiyor ve skill her araç çağrısında koşan bir koruma kancası
# (PreToolUse/Stop, scripts/guard.py) taşıyor; bu yüzden anatomy gibi SABİT
# commit. Bu commit 7 Kasım 2026'da okundu: kanca yalnız skill yüklüyken
# koşar, ağa çıkan araçlar (asset_search, tts) anahtar ve onay ister.
# Yükseltme: yeni SHA, aradaki commit'lere ve hook.cjs/guard.py farkına bak,
# sonra commit. health-check bu satırı denetler.
CINECODE_REF="67f9807112b97ae253d4a5f0eccaccc46c3b2633"

# insanca (tahiryildiz/insanca, MIT) — Türkçe metindeki yapay zeka izlerini
# temizleyen yazım skill'i (56 kalıp, 17 akış kuralı, scripts/olcum.py sayısal
# denetim). Kanca TAŞIMIZ, betik yalnız standart kütüphane ve ağa çıkmaz
# (18 Kasım 2026'da okundu). content-editor uzun Türkçe metinde onu çağırır;
# çakışan kurallarda bizimki geçer (agents/content-editor-agent.md → insanca).
# Yükseltme: yeni SHA, SKILL.md ve references/ farkına bak, sonra commit.
INSANCA_REF="00a4c45d13c86d81a282728d904b0ded5fa0030c"

# Firecrawl Local (firecrawl/firecrawl apps/local, MIT): SABİT sürümler.
# Gerekçe ve deneme kaydı aşağıda "▸ Firecrawl Local" adımında.
FIRECRAWL_LOCAL_VERSION="0.1.1"
FIRECRAWL_MCP_PACKAGE="firecrawl-mcp@3.42.0"

# Builtin eklentiler: pazar yeri gerekmez, yalnızca etkinleştirilir.
BUILTIN_PLUGINS=("cc-plugin-you-should-know@builtin")

run() {
  if (( DRY )); then echo "  [dry] $*"; else "$@"; fi
}

# Hedefi kaynağa symlink'ler. Hedef zaten o kaynağa bağlıysa dokunmaz;
# başka bir şeyse yedekler. Yedek $HOME'a göre göreli yolu KORUR: commands/
# ve agents/ aynı adları taşıyor (gate.md, deploy.md); düz bir yedek dizininde
# ikincisi birincinin yedeğini sessizce eziyordu.
link() {
  local src="$1" dst="$2"
  if [[ -L "$dst" && "$(readlink "$dst")" == "$src" ]]; then
    echo "  = $dst"
    return
  fi
  if [[ -e "$dst" || -L "$dst" ]]; then
    local rel="${dst#"$HOME"/}"
    run mkdir -p "$BACKUP/$(dirname "$rel")"
    run mv "$dst" "$BACKUP/$rel"
    echo "  ~ yedeklendi: $dst → $BACKUP/$rel"
  fi
  run mkdir -p "$(dirname "$dst")"
  run ln -s "$src" "$dst"
  echo "  + $dst → $src"
}

echo "▸ Ön koşullar"
for bin in node npm git claude; do
  if command -v "$bin" >/dev/null 2>&1; then
    echo "  ✓ $bin"
  else
    echo "  ✗ $bin bulunamadı"
    [[ "$bin" == "claude" ]] && echo "    curl -fsSL https://claude.ai/install.sh | bash"
    exit 1
  fi
done
NODE_MAJOR="$(node -p 'process.versions.node.split(".")[0]')"
if (( NODE_MAJOR < 20 )); then
  echo "  ✗ Node $NODE_MAJOR — Next 16 en az 20.9 istiyor (.nvmrc: $(cat "$REPO/.nvmrc"))"
  exit 1
fi

echo "▸ ~/dev-starter bağlantısı"
[[ "$REPO" != "$HOME/dev-starter" ]] && link "$REPO" "$HOME/dev-starter"

echo "▸ Global CLAUDE.md"
link "$HERE/CLAUDE.md" "$CLAUDE_DIR/CLAUDE.md"

echo "▸ Yol kapsamlı global kurallar (tek kaynak: machine/rules)"
# Global CLAUDE.md her projede, her oturumda yüklenir; yalnız belirli
# dosyalara ait kurallar `paths:` frontmatter'ıyla burada durur ve eşleşen
# dosya okununca yüklenir. Klasör TEK symlink: Claude Code ~/.claude/rules/
# altını özyinelemeli tarar, kullanıcının kendi kural dosyaları yanında kalır
# ve yeni kural dosyası bootstrap'ı yeniden koşmadan gelir (8 Kasım 2026,
# knowledge/decisions.md → "Bağlam Dosyaları").
link "$HERE/rules" "$CLAUDE_DIR/rules/dev-starter"

echo "▸ Okuma izni: ~/dev-starter (subagent wrapper'ları rol dosyasını oradan okur)"
# Kayıtlı subagent'lar her projeden çağrılır ve rol dosyasını
# ~/dev-starter/agents/... mutlak yolundan okur. Bu yol projenin çalışma
# dizini DIŞINDA: izin kuralı yoksa ilk Read izin istemine/redde düşer ve
# alt ajan bir tur yakar. Yalnız bu kural(lar) eklenir; kullanıcının diğer
# izinlerine dokunulmaz (ayrıntı yukarıda "Kapsam dışı"). Depo başka yerdeyse
# symlink çözülmüş gerçek yol da eklenir (`//` = mutlak yol sözdizimi).
READ_RULES=("Read(~/dev-starter/**)")
[[ "$REPO" != "$HOME/dev-starter" ]] && READ_RULES+=("Read(/$REPO/**)")
SETTINGS="$CLAUDE_DIR/settings.json"
if (( DRY )); then
  echo "  [dry] $SETTINGS → permissions.allow += ${READ_RULES[*]}"
else
  mkdir -p "$CLAUDE_DIR"
  [[ -f "$SETTINGS" ]] && { mkdir -p "$BACKUP"; cp "$SETTINGS" "$BACKUP/settings.json"; }
  node - "$SETTINGS" "${READ_RULES[@]}" <<'JS' || echo "  ⚠️  $SETTINGS güncellenemedi; izni elle ekle: ${READ_RULES[*]}"
const fs = require('fs')
const [file, ...rules] = process.argv.slice(2)
let s = {}
if (fs.existsSync(file)) {
  try { s = JSON.parse(fs.readFileSync(file, 'utf8')) }
  catch { console.error(`  ⚠️  ${file} geçerli JSON değil; dokunulmadı`); process.exit(1) }
}
s.permissions ??= {}
s.permissions.allow ??= []
const added = rules.filter((r) => !s.permissions.allow.includes(r))
if (added.length === 0) { console.log(`  = ${rules.join(', ')} zaten izinli`); process.exit(0) }
s.permissions.allow.push(...added)
fs.writeFileSync(file, JSON.stringify(s, null, 2) + '\n')
console.log(`  + permissions.allow: ${added.join(', ')}`)
JS
fi

# Depodan silinen ya da artık global olmayan komut/agent'ın ~/.claude altındaki
# bağlantısını kaldırır. YALNIZ bu depoya işaret eden symlink'lere dokunur;
# kullanıcının kendi dosyaları ve başka yere giden bağlantılar yerinde kalır.
#   prune <~/.claude alt dizini> <depodaki kaynak dizin> [global olmayan adlar…]
prune() {
  local dir="$1" src="$2" l target base skip
  shift 2
  [[ -d "$dir" ]] || return 0
  for l in "$dir"/*.md; do
    [[ -L "$l" ]] || continue
    target="$(readlink "$l")"
    [[ "$target" == "$src"/* ]] || continue
    base="$(basename "$l" .md)"
    skip=0
    for r in "$@"; do [[ "$r" == "$base" ]] && skip=1; done
    if [[ ! -e "$target" || $skip -eq 1 ]]; then
      run rm "$l"
      echo "  - $l (kaynak silinmiş ya da yalnız dev-starter'a özgü)"
    fi
  done
}

echo "▸ Komutlar (tek kaynak: .claude/commands)"
# REPO_ONLY_COMMANDS: yalnız bu depoda anlamlı komutlar (ekosistemin kendisini
# değiştirirler). Proje kapsamında (.claude/commands) zaten yüklüdürler;
# ~/.claude/commands'a BAĞLANMAZ — yoksa her projede listelenir ve model
# ilgisiz bir depoda çağırabilir (clone-website'ın .claude/skills'te kalması
# aynı karar). health-check listeyi ve açıklamalardaki "Yalnız ~/dev-starter"
# ibaresini denetler.
REPO_ONLY_COMMANDS=(harvest evolve)
for f in "$REPO"/.claude/commands/*.md; do
  base="$(basename "$f" .md)"
  case " ${REPO_ONLY_COMMANDS[*]} " in
    *" $base "*) echo "  · /$base yalnız dev-starter'da (global bağlanmadı)"; continue ;;
  esac
  link "$f" "$CLAUDE_DIR/commands/$base.md"
done
prune "$CLAUDE_DIR/commands" "$REPO/.claude/commands" "${REPO_ONLY_COMMANDS[@]}"

echo "▸ Subagent'lar (tek kaynak: .claude/agents)"
for f in "$REPO"/.claude/agents/*.md; do
  link "$f" "$CLAUDE_DIR/agents/$(basename "$f")"
done
prune "$CLAUDE_DIR/agents" "$REPO/.claude/agents"

echo "▸ Depoda taşınan skill'ler"
for d in "$HERE"/skills/*/; do
  d="${d%/}"
  link "$d" "$CLAUDE_DIR/skills/$(basename "$d")"
done

echo "▸ taste-skill"
# `-s` virgüllü listeyi tek ad sanıyor ("No matching skills"); adlar ayrı argüman.
# CLI sürümü SABİT: `npx -y skills` her koşuda en günceli indirip ÇALIŞTIRIR —
# kurulan skill'ler her oturumda talimat olarak okunduğundan bu bir tedarik
# zinciri kontrolüdür. Yükseltme: sürümü bilerek değiştir, kurulumu gözden geçir.
# (Kaynak depo Leonxlnx/taste-skill hala HEAD'den gelir; skills CLI'ı ref
# pin'i desteklemiyor. Kalıcı çözüm anatomy gibi vendor'lamak — tech-radar.)
SKILLS_CLI_VERSION="1.7.2"
run npx -y "skills@${SKILLS_CLI_VERSION}" add Leonxlnx/taste-skill -g -a claude-code -s "${TASTE_SKILLS[@]}" -y

# Dış depodan sabit commit'e kurulan skill. Pin'in amacı tedarik zinciri:
# skill her oturumda talimat olarak okunur, HEAD içeriği denetlenmemiştir.
#   pinned_skill <ad> <depo-url> <40 haneli sha>
# Yerel değişiklik varsa dokunmaz; ağ hatası kurulumu DURDURMAZ (skill'ler
# isteğe bağlı, sonraki adımlar yine kurulur); pin'e oturtulamayan taze klon
# silinir, kurulum yapılmamış sayılır.
pinned_skill() {
  local name="$1" url="$2" ref="$3"
  local dir="$CLAUDE_DIR/skills/$name"
  _pin_checkout() {
    git -C "$dir" fetch --quiet origin "$ref" 2>/dev/null \
      || git -C "$dir" fetch --quiet origin
    git -C "$dir" -c advice.detachedHead=false checkout --quiet "$ref"
  }
  if [[ -d "$dir/.git" ]]; then
    if [[ -n "$(git -C "$dir" status --porcelain 2>/dev/null)" ]]; then
      echo "  ~/.claude/skills/$name içinde yerel değişiklik var; dokunulmadı"
    elif [[ "$(git -C "$dir" rev-parse HEAD 2>/dev/null)" == "$ref" ]]; then
      echo "  = $name zaten ${ref:0:7}"
    else
      run _pin_checkout || echo "  ⚠️  $name güncellenemedi (ağ?); eski sürüm yerinde kaldı"
    fi
  elif [[ ! -e "$dir" ]]; then
    if run git clone --quiet "$url" "$dir"; then
      run _pin_checkout || {
        echo "  ⚠️  ${ref:0:7} bulunamadı; $name KURULMADI (pin'siz içerik bağlanmaz)"
        run rm -rf "$dir"
      }
    else
      echo "  ⚠️  $name klonlanamadı (ağ?); sonra tekrar çalıştır"
    fi
  else
    echo "  ~/.claude/skills/$name git deposu değil; dokunulmadı"
  fi
}

echo "▸ anatomy (açıklayıcı figür skill'i, wheresryan22/anatomy, MIT) @ ${ANATOMY_REF:0:7}"
# İzometrik SVG figür, WebGL ve 3D kiti; motion-film'in `reference/aciklayici-figur.md`si
# ne zaman bunu kullanacağını söylüyor.
pinned_skill anatomy https://github.com/wheresryan22/anatomy "$ANATOMY_REF"

echo "▸ cinecode (kodla film stüdyosu, sarpstar/cinecode, MIT) @ ${CINECODE_REF:0:7}"
# MP4 olarak çıkan her film (kısa film, tanıtım, reklam, müzik videosu) bunun
# Hızlı/Film modlarıyla yapılır; motion-film § 1b iş bölümünü söylüyor.
# Kitin kendi "cinecode'u güncelle" (git pull) komutu sabit commit'te çalışmaz,
# bilerek: yükseltme CINECODE_REF'i değiştirip bootstrap'i yeniden koşmaktır.
pinned_skill cinecode https://github.com/sarpstar/cinecode "$CINECODE_REF"

echo "▸ insanca (Türkçe yazım skill'i, tahiryildiz/insanca, MIT) @ ${INSANCA_REF:0:7}"
# content-editor blog, rehber ve README gibi uzun Türkçe metinde kullanır;
# ölçüm: python3 ~/.claude/skills/insanca/scripts/olcum.py metin.txt
pinned_skill insanca https://github.com/tahiryildiz/insanca "$INSANCA_REF"

echo "▸ Firecrawl Local (web'den okuma: scrape, map, crawl) @ ${FIRECRAWL_LOCAL_VERSION}"
# Sayfayı ve bütün siteyi KENDİ makinende temiz markdown'a çevirir; ajanlar
# MCP araçlarıyla kullanır (machine/CLAUDE.md → "Web'den Okuma"). Arama
# yapmaz: arama Firecrawl bulutunda, biz WebSearch kullanıyoruz; bu yüzden
# FIRECRAWL_CLOUD=off (makineden dışarı yalnız okunan sitenin kendisine gidilir,
# kurulum kimliği de gönderilmez). `--public-only`: sayfadaki gizli talimat
# ajanı localhost'a / iç ağa yöneltemez. İkisi de SABİT sürüm: ikili crates.io
# sürümüne, MCP katmanı (`npx` ile koşan npm paketi) FIRECRAWL_MCP_PACKAGE'a.
# 4 Aralık 2026'da 0.1.1 + firecrawl-mcp@3.42.0 ile denendi: 40 sayfa 4,5 sn,
# MCP "Connected". Yükseltme: iki sürümü değiştir, bootstrap'i yeniden koş.
# Rust yoksa adım atlanır, kurulum durmaz; ajanlar WebFetch'e döner.
FC_BIN="$HOME/.cargo/bin/firecrawl-local"
command -v firecrawl-local >/dev/null 2>&1 && FC_BIN="$(command -v firecrawl-local)"
if [[ "$("$FC_BIN" --version 2>/dev/null)" == "firecrawl-local ${FIRECRAWL_LOCAL_VERSION}" ]]; then
  echo "  = firecrawl-local ${FIRECRAWL_LOCAL_VERSION}"
elif command -v cargo >/dev/null 2>&1; then
  echo "  · cargo install firecrawl-local ${FIRECRAWL_LOCAL_VERSION} (ilk derleme ~8 dk)"
  run cargo install firecrawl-local --locked --version "${FIRECRAWL_LOCAL_VERSION}" \
    || echo "  ⚠️  firecrawl-local kurulamadı (ağ? C derleyicisi?); sonra tekrar çalıştır"
  FC_BIN="$HOME/.cargo/bin/firecrawl-local"
else
  echo "  ⚠️  Rust yok; Firecrawl Local atlandı (ajanlar WebFetch kullanır)."
  echo "     curl --proto '=https' -sSf https://sh.rustup.rs | sh   # sonra bootstrap'i yeniden koş"
fi
if [[ -x "$FC_BIN" ]] || (( DRY )); then
  if claude mcp get firecrawl 2>/dev/null | grep -q "$FIRECRAWL_MCP_PACKAGE"; then
    echo "  = MCP sunucusu 'firecrawl' (user) zaten $FIRECRAWL_MCP_PACKAGE"
  else
    claude mcp get firecrawl >/dev/null 2>&1 && run claude mcp remove firecrawl -s user
    run claude mcp add --scope user firecrawl \
      -e FIRECRAWL_CLOUD=off -e "FIRECRAWL_MCP_PACKAGE=$FIRECRAWL_MCP_PACKAGE" \
      -- "$FC_BIN" mcp --public-only \
      || echo "  ⚠️  MCP kaydı yapılamadı; elle: claude mcp add --scope user firecrawl -e FIRECRAWL_CLOUD=off -- $FC_BIN mcp --public-only"
  fi
fi

echo "▸ Eklentiler"
for p in "${BUILTIN_PLUGINS[@]}"; do
  run claude plugin enable "$p"
done

echo
echo "Tamam. Kalan elle adımlar:"
echo "  1. claude → /login (claude.ai eklentileri ve skill'leri girişle gelir)"
echo "  2. gh auth login  ·  vercel login"
echo "  3. bash $REPO/scripts/health-check.sh"
