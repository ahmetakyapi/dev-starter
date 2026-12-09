#!/usr/bin/env bash
# slop-scan.sh davranis testi — her kural kirli ornegi yakaliyor, temiz
# ornegi rahat birakiyor mu. Desen gevserse ya da fazla daralirsa burada kirilir.
#
# Kullanim: bash scripts/test-slop-scan.sh   (npm run verify:slop)

set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SCAN="$ROOT/scripts/slop-scan.sh"
SANDBOX=$(mktemp -d)
trap 'rm -rf "$SANDBOX"' EXIT

PASS=0
FAIL=0
ok() { PASS=$((PASS + 1)); echo "  ✅ $1"; }
no() { FAIL=$((FAIL + 1)); echo "  ❌ $1"; echo "     beklenen: $2"; echo "     gelen:    $3"; }

# ─── Kirli ornek: her kural icin bir satir ───────────────────────────────────
mkdir -p "$SANDBOX/kirli"
cat > "$SANDBOX/kirli/Kart.tsx" <<'EOF'
export function Kart() {
  return (
    <div className="rounded-xl border-l-4 border-primary bg-surface p-6 transition-all">
      <h2 className="font-black text-[22px]">Lorem ipsum dolor sit amet</h2>
      <p>İş akışını bir üst seviyeye taşıyın ve ekibinizin gücünü keşfedin.</p>
      <p>Supercharge your workflow with seamless sync.</p>
      <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400">Yeni</span>
      <span>🚀</span>
      <strong>"10.000+"</strong>
      <a href="#">Daha Fazla</a>
      <button onClick={() => alert("Kaydedildi")}>Kaydet</button>
      <h3 className="capitalize tracking-tight">bugünkü işler</h3>
      <p className="text-zinc-500">ham palet</p>
      <span className={`bg-${"ton"}-500`}>dinamik</span>
      <input onPaste={(e) => e.preventDefault()} />
      <main className="min-h-screen" />
      <svg><path fill="#111827" /></svg>
      <button className="hover:animate-bounce">Zıpla</button>
      <video autoPlay loop src="/a.mp4" />
      <div className="will-change-transform" />
      <p>Erken fiyat: son 3 koltuk</p>
      <h1 className="text-hero">Tek Kimlik, On Palet</h1>
      <h3 className="text-title text-primary">Bölüm Başlığı</h3>
    </div>
  );
}
EOF
cat > "$SANDBOX/kirli/hareket.ts" <<'EOF'
import { Home } from "@mui/icons-material";
export const pop = { initial: { scale: 0 }, animate: { scale: 1 } };
export const mesaj = "Oops, bir şey ters gitti";
export const sayfa = { title: "Hızlı, Sade ve Güvenli" };
window.addEventListener("scroll", () => document.body.classList.toggle("k"));
EOF
# "Dugme" kurali: kucuk, Basta-buyuk ve TAMAMI BUYUK (grep -i Turkce Ü/Ğ'yi katlamaz; mistakes.md #123).
cat > "$SANDBOX/kirli/terim.tsx" <<'EOF'
export const a = "Kopyala Düğmesi";
// HAP BİR AÇ-KAPA DÜĞMESİ
export const b = "butona bas, düğmeye değil";
EOF

OUT=$(bash "$SCAN" "$SANDBOX/kirli" 2>&1)
CODE=$?
if [ $CODE -eq 1 ]; then ok "kirli dizin → exit 1"; else no "kirli dizin exit kodu" "1" "$CODE"; fi

expect() {
  if printf '%s' "$OUT" | grep -qF -- "$1"; then ok "yakalandi: $1"; else no "yakalanmadi: $1" "raporda '$1'" "$(printf '%s' "$OUT" | grep -E '❌|⚠️' | head -20)"; fi
}
expect "[YUKSEK] Tek tarafli vurgu seridi"
expect "[YUKSEK] Olu baglanti"
expect "[YUKSEK] window.alert"
expect "[YUKSEK] transition-all"
expect "[YUKSEK] Asiri kalin yazi (font-black / 900) — 1 adet"
expect "[YUKSEK] Yer tutucu metin"
expect "[YUKSEK] Pazarlama dolgusu sozcukleri — 2 adet"
expect "[YUKSEK] Gokkusagi degrade"
expect "[YUKSEK] JSX icinde emoji ikon"
expect "[YUKSEK] text-transform: capitalize"
expect "[YUKSEK] Dugme sozcugu (buton olmali) — 3 adet"
expect "[UYARI] Kaydirma dinleyicisi"
expect "[UYARI] Nesne scale(0)"
expect "[UYARI] Keyfi punto"
expect "[UYARI] Sevimli sistem mesaji"
expect "[UYARI] Supheli yuvarlak sayi"
expect "[UYARI] Material ikon kiti"
expect "[YUKSEK] Ham palet rengi"
expect "[YUKSEK] Derlenmeyen dinamik sinif"
expect "[YUKSEK] Yapistirmayi engelleme"
expect "[UYARI] h-screen / 100vh"
expect "[UYARI] SVG'de sabit fill/stroke"
expect "[UYARI] Hover'da keyframe"
expect "[UYARI] muted olmayan autoPlay"
expect "[UYARI] Kalici will-change"
expect "[UYARI] Sahte kitlik / aciliyet"
expect "[YUKSEK] Basliklarda virgul (h1/h2) — 1 adet"
expect "[UYARI] Baslik alaninda virgul"
expect "[UYARI] Baslik birincil renkte"

# ─── Temiz ornek: benzer gorunen ama dogru kullanimlar ───────────────────────
mkdir -p "$SANDBOX/temiz"
cat > "$SANDBOX/temiz/Temiz.tsx" <<'EOF'
export function Temiz() {
  return (
    <section className="rounded-xl border border-line bg-surface p-6 transition-[transform,opacity]">
      {/* Alinti cizgisi yuvarlaksiz: tipografik oge, kart degil */}
      <figure className="border-l-2 border-primary pl-6">
        <blockquote>Üç ayrı araçtan bire indik.</blockquote>
      </figure>
      <kbd className="rounded-md border border-line border-b-2">K</kbd>
      <h2 className="font-bold text-title">Dağınık İşleri Tek Akışta Topla</h2>
      <p className="bg-brand">2.418 Aktif Ekip · %38 Daha Kısa Teslim</p>
      <span className="bg-gradient-to-r from-blue-700 to-blue-400">Tek aile</span>
      <a href="#ozellikler">Özellikler</a>
      <span className="scale-0 peer-checked:scale-100">radyo noktasi</span>
      <span className="badge">Yayında</span>
      <h3 className="font-extrabold tracking-tight">Açılış Zili 800 kullanır</h3>
      <span aria-hidden>★</span> 4,7 · <span>✓</span>
      <article className="prose prose-blockquote:border-l-4 prose-code:rounded">Metin</article>
      <div data-seamless="">iso</div>
      <a href="#">Başa Dön</a>{/* slop-ok: kasitli; test susturmayi dogrular */}
      <h1 className="text-hero">Tek Kimlik ve On Palet</h1>
      <h2 className="text-title">{ad}, merhaba</h2>
      <main className="min-h-dvh text-strong bg-surface" />
      <svg><path fill="currentColor" className="stroke-line" /></svg>
      <span className={TONE[ton]}>esleme tablosu</span>
      <video autoPlay muted loop playsInline src="/a.mp4" />
      <button className="transition-[translate] hover:-translate-y-px">Kaydır</button>
      <p>{WORKSPACE.seats.total} koltuklu plan · 6 kişilik ekip</p>
      <h3 className="text-primary-ink">Bilgi Notu</h3>
      <h2 className="display-ink text-hero">Degrade Başlık</h2>
    </section>
  );
}
EOF
cat > "$SANDBOX/temiz/hareket.ts" <<'EOF'
export const bar = { initial: { scaleX: 0 }, animate: { scaleX: 1 } };
export const pop = { initial: { scale: 0.86, opacity: 0 }, animate: { scale: 1, opacity: 1 } };
export const parlama = ["0%", "100%"];
export const hata = "Dosya 20 MB'tan büyük. Daha küçük bir dosya seç.";
export const css = ".track { scale: 0 1; } .dot::after { scale:0; }";
// capitalize yalniz yorumda ya da kod adinda: function capitalizeFirst() bulgu degil
export const capitalizeFirst = (s: string) => s;
// Gercek projelerden gelen yanlis pozitifler (2026-10-26 denetimi): her biri bir kez bulgu sayildi
type Kati = { seamless?: boolean }; // iso-kit: tanimlayici, pazarlama degil
export const yazi = "Masa oyununun kurallarını sunucu tutar.";
/** Değer + durum işareti. ✓ var, ✗ yok; seamless bir geçiş, supercharge değil. */
window.addEventListener("scroll", () => requestAnimationFrame(() => {}), { passive: true });
EOF
# Test dosyasi taranmaz: kirli icerik tasisa bile
cat > "$SANDBOX/temiz/Resim.tsx" <<'EOF'
// token-ok-file: illüstrasyon varlığı, renk seti elle seçildi (test)
export const Resim = () => <svg><circle fill="#fffbeb" r="4" /></svg>;
EOF
cat > "$SANDBOX/temiz/Kart.test.tsx" <<'EOF'
it("alert", () => { expect(render(<a href="#">x</a>)).toBeTruthy(); alert("x"); });
EOF

OUT=$(bash "$SCAN" "$SANDBOX/temiz" 2>&1)
CODE=$?
if [ $CODE -eq 0 ] && printf '%s' "$OUT" | grep -q 'SONUC: 0 yuksek, 0 uyari'; then
  ok "temiz dizin → 0 yuksek, 0 uyari, exit 0 (slop-ok ve test dosyasi haric)"
else
  no "temiz dizinde bulgu olmamali" "exit 0, 0 yuksek, 0 uyari" "exit $CODE: $(printf '%s' "$OUT" | grep -E '❌|⚠️|SONUC' -A2 | head -20)"
fi

# ─── Yol yoksa exit 2 ────────────────────────────────────────────────────────
bash "$SCAN" "$SANDBOX/yok" >/dev/null 2>&1
CODE=$?
if [ $CODE -eq 2 ]; then ok "olmayan yol → exit 2"; else no "olmayan yol exit kodu" "2" "$CODE"; fi

echo
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ $FAIL -gt 0 ]; then
  echo "  SONUC: $PASS geçti, $FAIL BAŞARISIZ"
  exit 1
fi
echo "  SONUC: $PASS slop-scan testi geçti"
