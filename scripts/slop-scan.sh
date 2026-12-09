#!/usr/bin/env bash
# AI Slop Taramasi — arayuzu "sablondan cikmis" gosteren kaliplari koddan bulur
#
# Kullanim:
#   bash ~/dev-starter/scripts/slop-scan.sh                 # bulundugun dizin
#   bash ~/dev-starter/scripts/slop-scan.sh app components  # birden cok yol
#   bash ~/dev-starter/scripts/slop-scan.sh --quiet .       # yalniz bulgular + sonuc
#
# Iki seviye:
#   YUKSEK — kimlik ya da kalite kurali ihlali; duzelt ya da gerekcesini yaz
#   UYARI  — cogu zaman slop, bazen kasitli; bak, karar ver
#
# Kasitli bir satiri susturmak icin ayni satira `slop-ok` yaz ve NEDENINI ekle:
#   <a href="#ust"> ... // slop-ok: sayfa basina donus capasi
# Gerekcesiz `slop-ok` gate'te bulgu sayilir (rules/design-tokens.md).
#
# Test dosyalari (*.test.*, *.spec.*, __tests__) ve .d.ts taranmaz.
# Kurallarin kaynagi: rules/design-tokens.md → AI-Slop Yasaklari;
# icerik kurallari: guides/05-components.md § 7. Davranis testi:
# scripts/test-slop-scan.sh.
#
# Cikis kodu: YUKSEK bulgu varsa 1, yoksa 0. Dizin yoksa 2.

set -uo pipefail

QUIET=0
PATHS=()
for arg in "$@"; do
  case "$arg" in
    --quiet|-q) QUIET=1 ;;
    -h|--help) sed -n '2,22p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    *) PATHS+=("${arg%/}") ;;
  esac
done
[ ${#PATHS[@]} -eq 0 ] && PATHS=(.)
for p in "${PATHS[@]}"; do
  [ -e "$p" ] || { echo "❌ Yol bulunamadi: $p" >&2; exit 2; }
done

HIGH=0
WARNS=0

# Taranacak dosya listesi bir kez cikarilir; her kontrol ayni listeyi okur.
# Budanan dizinler audit-project.sh ile ayni.
FILES=$(find "${PATHS[@]}" \( -name node_modules -o -name .next -o -name dist -o -name build \
    -o -name .git -o -name coverage -o -name .turbo -o -name out -o -name __tests__ \) -prune \
    -o -type f \( -name '*.tsx' -o -name '*.jsx' -o -name '*.ts' -o -name '*.css' -o -name '*.mdx' -o -name '*.html' \) \
    ! -name '*.test.*' ! -name '*.spec.*' ! -name '*.d.ts' -print 2>/dev/null | sort)

if [ -z "$FILES" ]; then
  [ $QUIET -eq 0 ] && echo "  ℹ️  Taranacak dosya yok (${PATHS[*]})"
  exit 0
fi

# grep sarmalayici: dosya listesi uzerinde -nE, `slop-ok` satirlari dusulur.
# xargs bos girdide grep'i stdin'e dusurur; liste bos degil, yukarida bakildi.
scan() {
  local flags="$1" pattern="$2" globs="${3:-}"
  local list="$FILES"
  if [ -n "$globs" ]; then
    list=$(printf '%s\n' "$FILES" | grep -E "$globs" || true)
    [ -z "$list" ] && return 0
  fi
  printf '%s\n' "$list" | tr '\n' '\0' | xargs -0 grep -H $flags -- "$pattern" 2>/dev/null | grep -v 'slop-ok' || true
}

# Yorum satirlarini duser: icerik kontrolleri (dolgu sozcugu, yer tutucu, emoji,
# sayi, mesaj) arayuz metnini arar, kodun kendi aciklamasini degil. Acilis
# Zili'nin "✓ var, ✗ yok" diye yazilmis 30 yorum satiri boyle bulgu sayiliyordu.
nocomment() { grep -vE '^[^:]+:[0-9]+:[[:space:]]*(//|\*|/\*|\{/\*)' || true; }
# Renk KULLANICI VERISI ya da ILLUSTRASYON olan dosya basinda `token-ok-file:
# <neden>` tasir (health-check kategori 9 ile ayni isaret): renk kurallarinda
# o dosyanin bulgulari dusulur. Gerekcesiz isaret Gate'te bulgudur.
notokfile() {
  local line file
  while IFS= read -r line; do
    file=${line%%:*}
    [ -n "$line" ] || continue
    grep -q 'token-ok-file:' "$file" 2>/dev/null || printf '%s\n' "$line"
  done
}

# $1 seviye (YUKSEK|UYARI), $2 baslik, $3 neden ve dogrusu, $4 bulgular
report() {
  local level="$1" title="$2" why="$3" out="$4" count limit=4
  if [ -z "$out" ]; then
    [ $QUIET -eq 0 ] && echo "  ✅ $title"
    return 0
  fi
  count=$(printf '%s\n' "$out" | wc -l | tr -d ' ')
  if [ "$level" = "YUKSEK" ]; then
    HIGH=$((HIGH + count)); echo "  ❌ [YUKSEK] $title — $count adet"
  else
    WARNS=$((WARNS + count)); echo "  ⚠️  [UYARI] $title — $count adet"
  fi
  echo "       → $why"
  printf '%s\n' "$out" | head -$limit | cut -c1-180 | sed 's/^\.\///; s/^/         /'
  [ "$count" -gt $limit ] && echo "         … +$((count - limit)) tane daha"
  return 0
}

CODE='\.(tsx|jsx|mdx|html)$'
SCRIPT='\.(tsx|jsx|ts|mdx|html)$'

[ $QUIET -eq 0 ] && echo "━━ AI slop taramasi: ${PATHS[*]} ($(printf '%s\n' "$FILES" | wc -l | tr -d ' ') dosya)"

# ─── YUKSEK ──────────────────────────────────────────────────────────────────

# 1. Kartin tek kenarinda renkli serit. `rounded` ayni satirda: kose yuvarlak
#    bir yuzey, tek kenari kalin. Alinti cizgisi (yuvarlaksiz `border-l-2`)
#    tipografik bir ogedir, yakalanmaz. Alt kenar sayilmaz: tus kapagi
#    (kbd) ve sekme cizgisi `border-b-2` ile kasitli cizilir. `prose-*:`
#    varyantlari ayri ogelere gider (alinti cizgisi + kod kutusu), sayilmaz.
report YUKSEK "Tek tarafli vurgu seridi (kart)" \
  "Kenarlik dort yanda ya da hic. Vurguyu ton farki, kunye ya da ikon tasisin" \
  "$(scan -nE '(rounded[^"'"'"'`]*[[:space:]"'"'"'`]border-(l|r|s|e|t)-([2-9]|\[)|(^|[[:space:]"'"'"'`])border-(l|r|s|e|t)-([2-9]|\[)[^"'"'"'`]*[[:space:]"'"'"'`]rounded)' "$CODE")"

# 2. Olu baglanti: href="#" hicbir yere gitmez, klavyede sayfa basina ziplar.
report YUKSEK "Olu baglanti (href=\"#\" ya da bos)" \
  "Ya gercek adres ver ya da <button disabled>. Sayfa ici capa #kimlik tasir" \
  "$(scan -nE 'href=(\{)?["'"'"'`](#)?["'"'"'`]' "$CODE")"

# 3. Tarayicinin kendi diyaloglari: tasarim disi, odak tuzagi, mobilde kaba.
report YUKSEK "window.alert / confirm / prompt" \
  "Satir ici hata ya da snippets/confirm.tsx, snippets/toast.tsx" \
  "$(scan -nE '(^|[^.a-zA-Z_])(window\.)?(alert|confirm|prompt)\(["'"'"'`]' "$SCRIPT")"

# 4. Her ozelligi animasyona sokan gecis: width/height da animasyona girer.
report YUKSEK "transition-all / transition: all" \
  "Yalniz degisen ozelligi yaz: transition-[transform,opacity] ya da transition-colors" \
  "$(scan -nE '(\btransition-all\b|transition:[[:space:]]*all\b)')"

# 5. 900 agirlik: slop basliginin imzasi. 800 sayilmaz: Acilis Zili (ekosistemin
#    gorsel referansi) 800'u siki harf araligiyla 120 yerde bilerek kullanir.
report YUKSEK "Asiri kalin yazi (font-black / 900)" \
  "Ust sinir 800 ve siki tracking; cogu baslikta font-bold yeter" \
  "$(scan -nE '(\bfont-black\b|font-weight:[[:space:]]*900|fontWeight:[[:space:]]*["'"'"']?900)')"

# 6. Yer tutucu metin: yayina sizan sablon.
report YUKSEK "Yer tutucu metin (Lorem, John Doe, Acme...)" \
  "Urunun sesinde gercek taslak yaz; ad ve marka urunun bolgesine ve sektorune uysun" \
  "$(scan -niE '(lorem ipsum|dolor sit amet|\bjohn doe\b|\bjane doe\b|\bacme (corp|inc)\b|your (headline|title|text) here|başlık buraya|metin buraya|açıklama buraya)' "$SCRIPT" | nocomment)"

# 7. Pazarlama dolgusu: urunun ne yaptigini soylemeyen sozcukler. Ingilizce
#    sozcuk tanimlayici olamaz: once/sonra `-`, `.`, `_`, `?`, `:` olmaz
#    (iso-kit'in `seamless?: boolean`i, `data-seamless`). "Oyunun kurallari"
#    yalniz "degistir"le kalip: oyun yazisinda duz anlamiyla gecer.
# 7b. Yazilim Turkcesi: arayuzde "button" BUTON'dur, "dugme" degil (sahibinin
#     kurali, 2026-11-18). Yorumlar da taranir: kod aciklamasi ekosistemin dili.
#     Buyuk harf ACIK yazilir: `grep -i` Turkce Ü/Ğ'yi her yerelde katlamaz,
#     "DÜĞME" yereldeki taramadan kacip CI'da yakalanmisti (mistakes.md #123).
report YUKSEK "Dugme sozcugu (buton olmali)" \
  "Arayuzde ve aciklamada 'buton' yaz: 'Kopyala Butonu', 'butona bas'" \
  "$(scan -nE '(^|[^[:alpha:]])[dD](ü|u|Ü|U)(ğ|Ğ)(m|M)(e|E)' "$SCRIPT")"

report YUKSEK "Pazarlama dolgusu sozcukleri" \
  "Urunun ne yaptigini duz yaz: 'Haftalik raporu 4 saatten 15 dakikaya indirir'" \
  "$(scan -niE '(devrim (yarat|niteli)|bir üst seviyeye|gücünü (keşfe|kullan|açığa)|potansiyelini (açığa|ortaya)|zahmetsiz|sorunsuz deneyim|çığır açan|dünya standartlarında|son teknoloji ürün|oyunun kurallarını değiştir|(^|[^-._$[:alnum:]])(revolutioni[sz]e|supercharge|cutting[- ]edge|next level|harness the power|world[- ]class|effortless(ly)?|seamless(ly)?|game[- ]chang|unlock (your|the) (potential|power)|elevate your)([^-_?:[:alnum:]]|$))' "$SCRIPT" | nocomment)"

# 8. Gokkusagi degrade: kimlik kurali 5 — degrade tek renk ailesi icinde.
RAINBOW=$(printf '%s\n' "$FILES" | grep -E "$SCRIPT" | tr '\n' '\0' \
  | xargs -0 perl -ne 'next if /slop-ok/; while (/\bfrom-([a-z]+)-\d+\s+(?:via-([a-z]+)-\d+\s+)?to-([a-z]+)-\d+/g) { my %f = map { $_ => 1 } grep { defined } ($1, $2, $3); if (keys %f > 1) { print "$ARGV:$.:$_"; last } } close ARGV if eof' 2>/dev/null || true)
report YUKSEK "Gokkusagi degrade (birden cok renk ailesi)" \
  "Degrade tek ailede: koyudan aciga ayni ton, token'dan (--brand-gradient)" "$RAINBOW"

# 9. Emoji ikon: platformdan platforma farkli cizilir, ikon kitinin yerini tutmaz.
#    Yalniz emoji gorunumlu karakterler: U+1F300-1FAFF, ⭐ ✅ ❌ ✨ ⚡ ❤ ve FE0F
#    secicisi alan her karakter. ★ ✓ ✗ ✎ gibi metin isaretleri tipografidir
#    (puan yildizi, onay isareti), sayilmaz. Yorum satiri sayilmaz.
#    Satir elle cozulur, -CSD degil: UTF-8 olmayan tek dosya perl'u dusurmesin
#    (audit-project.sh § 5 ile ayni gerekce).
EMOJI=$(printf '%s\n' "$FILES" | grep -E "$CODE" | tr '\n' '\0' \
  | xargs -0 perl -CSA -ne 'my $l = $_; next if $l =~ /slop-ok/; next if $l =~ m{^\s*(//|\*|/\*|\{/\*)}; print "$ARGV:$.:$l" if utf8::decode($l) && $l =~ /(?<![\w-])(?:[\x{1F300}-\x{1FAFF}\x{2B50}\x{2705}\x{274C}\x{2728}\x{26A1}\x{2764}]|.\x{FE0F})/; close ARGV if eof' 2>/dev/null || true)
report YUKSEK "JSX icinde emoji ikon" "lucide-react ikonu, boyut ve renk token'dan" "$EMOJI"

# 16. Otomatik buyuk harf: Turkce'de `i → I` uretir (`İ` degil), Title Case'i
#     da bozar (bag-lac ve edatlar kucuk kalir). Kural rules/design-tokens.md;
#     Nimbstia'da ayni hata elle yazilmis Title Case ile cozuldu (#115, #119).
report YUKSEK "text-transform: capitalize (Turkce i → I)" \
  "Basligi elle Title Case yaz (guides/05 § 6); kucultmede toLocaleLowerCase('tr-TR')" \
  "$(scan -nE '(text-transform:[[:space:]]*capitalize|(className|class)=[^>]*[[:space:]"'"'"'`]capitalize([[:space:]"'"'"'`]|$))' | nocomment)"

# 17. Ham Tailwind palet rengi: token yerine `bg-zinc-100`, `text-blue-600`.
#     Tema ve paletle donmez, koyu temada kontrasti kimse olcmez. Degrade
#     onekleri (from/via/to) burada sayilmaz: onlari kural 8 denetler.
#     Esin: shadcn-ui/lint `no-raw-colors` (secki turu, 2026-11-06).
report YUKSEK "Ham palet rengi (bg-zinc-100, text-blue-600)" \
  "Rol token'i: bg-surface, text-strong, text-primary-ink, border-line (rules/design-tokens.md)" \
  "$(scan -nE '(^|[[:space:]"'"'"'`:])(bg|text|border|ring|fill|stroke|outline|divide|decoration|caret|accent|shadow)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}\b' "$CODE" | nocomment)"

# 18. Derlenmeyen dinamik sinif: Tailwind kaynak metni tarar, `bg-${ton}-500`
#     hicbir zaman derlenmez; bilesen stilsiz cizilir, ne build ne tsc soyler.
#     Esin: shadcn-ui/lint `require-static-classes`.
report YUKSEK "Derlenmeyen dinamik sinif (bg-\${...})" \
  "Tam sinif adini esleme tablosunda yaz: const TONE = { danger: \"bg-danger-wash\" }" \
  "$(scan -nE 'className=[^>]*[[:space:]"'"'"'`(](bg|text|border|ring|fill|stroke|from|to|via|shadow|grid-cols|col-span)-\$\{' "$SCRIPT")"

# 19. Yapistirmayi engelleme: sifre yoneticisini ve erisilebilirligi bozar.
report YUKSEK "Yapistirmayi engelleme (onPaste preventDefault)" \
  "Yapistirmaya izin ver; dogrulamayi degere yap (WCAG 3.3.8)" \
  "$(scan -nE 'onPaste=\{[^}]*preventDefault' "$SCRIPT")"

# 7b. Baslikta virgul: h1/h2 ve hero basligi tek, kesintisiz bir cumle olarak
#     okunur; virgul basligi ikiye boler ve "makale basligi" gibi durur.
#     Cumle kurmak gerekiyorsa iki satira bol (iki tonlu baslik) ya da kisalt.
report YUKSEK "Basliklarda virgul (h1/h2)" \
  "Basliga virgul koyma; iki tonlu iki parca yaz ya da kisalt (rules/design-tokens.md → Yazi Kurallari)" \
  "$(scan -nE '<h[12]([[:space:]][^>]*)?>[^<{}]*,[^<{}]*</h[12]>' "$CODE")"

# ─── UYARI ───────────────────────────────────────────────────────────────────

# 10. Kisitsiz kaydirma dinleyicisi: her karede calisir, mobilde kasar.
SCROLL_FILES=$(scan -lE "addEventListener\([\"']scroll" "$SCRIPT")
SCROLL_RAW=""
if [ -n "$SCROLL_FILES" ]; then
  SCROLL_RAW=$(printf '%s\n' "$SCROLL_FILES" | tr '\n' '\0' | xargs -0 grep -L 'requestAnimationFrame\|passive' 2>/dev/null || true)
fi
report UYARI "Kaydirma dinleyicisi (rAF ya da passive yok)" \
  "useScroll / useInView / IntersectionObserver; elle dinleyicide { passive: true } + rAF" "$SCROLL_RAW"

# 11. Nesneyi sifirdan buyutmek: yalniz cizgi ve cubuk 0'dan cizilir.
#     Yalniz JS hareket nesnesi (`initial={{ scale: 0 }}`) ya da `scale(0)`.
#     CSS'in `scale: 0 1`i scaleX(0)'dir: cizgi cizer (Acilis Zili, blog.css);
#     Tailwind `scale-0` ve CSS `scale:0` gostergeleri (radyo noktasi) durum
#     degisimidir, giris koreografisi degil. Ikisi de sayilmaz.
report UYARI "Nesne scale(0)'dan buyuyor" \
  "Nesne 0.82-0.9'dan gelsin; scaleX/scaleY(0) yalniz cizgi ve cubuk icin" \
  "$(scan -nE '(\bscale:[[:space:]]*0[[:space:]]*[,}]|\bscale\(0\))' "$SCRIPT")"

# 12. Keyfi punto: rol adli olcek disi.
report UYARI "Keyfi punto (text-[Npx])" \
  "Rol adli olcek: text-small, text-read, text-title... (guides/02 § 3)" \
  "$(scan -noE 'text-\[[0-9.]+(px|rem|em)\]' "$SCRIPT")"

# 13. Sevimli unlem ve sozde samimiyet: sistem mesaji sakin ve somut olur.
report UYARI "Sevimli sistem mesaji (Oops, Harika!, Tebrikler!)" \
  "Ne oldu + ne yapmali: 'Dosya 20 MB'tan buyuk. Daha kucuk bir dosya sec.'" \
  "$(scan -niE '["'"'"'`>[:space:]](oops|whoops|hay aksi|eyvah|woohoo|yay!|harika!|süper!|tebrikler!|mükemmel!)' "$SCRIPT" | nocomment)"

# 14. Supheli yuvarlak sayi: uydurma kesinlik kokar (guides/08 § 5).
#     CSS'in '100%'u sayilmaz; yuzde yalniz yaninda bir sozcuk varsa
#     ("%100 memnuniyet", "99% uptime") ya da Turkce on ek bicimindeyse.
report UYARI "Supheli yuvarlak sayi (10.000+, %100, 1M+, 10x)" \
  "Gercek veri yoksa kaldir; varsa oldugu gibi yaz (2.418, %38) ve tarihini ver" \
  "$(scan -nE '(["'"'"'`>[:space:]](%(99|100)\b|[1-9]0{1,2}[.,]000\+|[1-9][0-9]?[KkMmBb]\+|10[xX]\b|[1-9]0+\+)|\b(99|100)% [[:alpha:]])' "$SCRIPT" | nocomment)"

# 15. Material ikonlari: lucide ile ayni ekranda iki farkli cizgi dili.
report UYARI "Material ikon kiti" \
  "Ekosistemin ikon kiti lucide-react; tek kit, tek cizgi kalinligi" \
  "$(scan -nE "(@mui/icons-material|material-symbols|material-icons|@material-design-icons)" "$SCRIPT")"

# 20. h-screen / 100vh: telefonda adres cubugu yuzunden tasar.
report UYARI "h-screen / 100vh (telefonda tasar)" \
  "min-h-dvh ya da 100dvh" \
  "$(scan -nE '(\bh-screen\b|\bmin-h-screen\b|[^-]100vh\b)' "$SCRIPT" | nocomment)"

# 21. SVG'de sabit renk: ikon ve cizim temayla donmez.
report UYARI "SVG'de sabit fill/stroke" \
  "currentColor ya da token sinifi (fill-primary, stroke-line)" \
  "$(scan -nE '\b(fill|stroke)=["'"'"'](#[0-9a-fA-F]{3,8}|rgb)' "$CODE" | notokfile)"

# 22. Hover'da keyframe: yarida kesilince bastan baslar; gecis (transition) kesintisiz doner.
report UYARI "Hover'da keyframe animasyonu" \
  "transition kullan; keyframe yalniz kendiliginden suren durum icin (guides/04 § Frekans)" \
  "$(scan -nE 'hover:animate-' "$SCRIPT")"

# 23. Sessizsiz otomatik video: tarayici oynatmaz ya da kullaniciyi rahatsiz eder.
report UYARI "muted olmayan autoPlay video" \
  "autoPlay muted playsInline loop; ses gerekiyorsa kullanici baslatir" \
  "$(scan -nE '<video[^>]*autoPlay' "$SCRIPT" | grep -v muted || true)"

# 24. Kalici will-change: her ogeye ayri katman, bellek ve GPU israfi.
report UYARI "Kalici will-change" \
  "will-change yalniz hareket sirasinda (guides/04 § Performans)" \
  "$(scan -nE '\bwill-change-(transform|\[)|will-change:[[:space:]]*all' "$SCRIPT")"

# 25. Sahte kitlik / aciliyet: "Son 3 koltuk", "10 kisiden 7'si kaldi", geri
#     sayan "teklif bitiyor". Dogrulanamayan baski veri durustlugune aykiri
#     (guides/08; Ribbon turunda alinmadi). Gercek stok varsa slop-ok + kaynak.
report UYARI "Sahte kitlik / aciliyet (son N koltuk, N kaldi)" \
  "Gercek ve dogrulanabilir sinir yoksa kaldir; varsa kaynagini goster ve slop-ok ile gerekcele" \
  "$(scan -niE '(son [0-9]+ (koltuk|kisi|kişi|adet|yer|lisans)|[0-9]+ (koltuk|kisi|kişi|adet|yer|lisans|spots?|seats?) (kald[iı]|left)|only [0-9]+ left|teklif (bitiyor|sona eriyor))' "$SCRIPT" | nocomment)"

# 26. Baslik alani metninde virgul (content dosyalari: title/headline/heading).
#     h1/h2 kuralinin veri tarafi; ara baslik ve kart basliklari da ayni sesi tasir.
report UYARI "Baslik alaninda virgul (title/headline/heading)" \
  "Baslik tek cumle ve virgulsuz; aciklama gerekiyorsa description/body alanina tasi" \
  "$(scan -nE '(^|[[:space:],{])(title|headline|heading):[[:space:]]*"[^"]*,[^"]*"' "$SCRIPT" | nocomment)"

# 27. Tiklanabilir rengi sus basligina vermek: birincil renk (`text-primary`) eylem
#     ve secim rengidir; basligi ona boyamak "buna tiklanir" der ve asil eylemi
#     sulandirir. `-ink` (wash ustu metin) ve degrade baslik (`.display-ink`) sayilmaz.
report UYARI "Baslik birincil renkte (tiklanabilir renk sus olarak)" \
  "Baslik text-strong; vurgu agirlik/punto ya da display-ink degradesiyle. Birincil renk yalniz eylem, secim, odak" \
  "$(scan -nE '<h[1-6][^>]*[[:space:]"'"'"'`]text-primary([[:space:]"'"'"'`]|$)' "$CODE" | nocomment)"

# ─── Sonuc ───────────────────────────────────────────────────────────────────
echo "  ── SONUC: $HIGH yuksek, $WARNS uyari"
[ $HIGH -gt 0 ] && exit 1
exit 0
