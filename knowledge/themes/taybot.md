# Görsel Hafıza: Taybot Gıda

> Gıda lojistiği tanıtım sitesi + yönetim paneli. Yön: `acik-karo` (bu yönün kaynağı bu proje).
> Yayın: 2026-12-05. Stack: Next 16.5 (cacheComponents), React 19, Tailwind v4 + katmanlı özel
> CSS, `motion/react`, Drizzle + Neon. Dersler: `mistakes.md` #128-134; desenler:
> `patterns.md` → "Açık Karo Projesi — Panel ve Önizleme Desenleri".

## 1. Visual Theme & Atmosphere

Açık, soğuk kâğıt zemin; görsel boşluğu fotoğraf değil işi anlatan küçük arayüz vinyetleri
doldurur (bugünkü seferler, haftalık takvim, stok çubukları). Sakin, düzenli, kurumsal.

## 2. Color Palette & Roles

Üç temel renk: kâğıt (`#f6f8fb` ailesi), tek doygun mavi vurgu, derin lacivert; gerisi
`color-mix` ile türetilir. Asıl eylem her yerde vurgu mavisi, ikincil eylem çerçeveli beyaz.
Panelde çıkış kırmızı çerçeveli. Koyu tema tam destekli; vinyet içleri iki temada açık kalır.

## 3. Typography Rules

Tek geometrik grotesk; başlık 600 ve −0.04em, iki tonlu (mürekkep + soluk + tek vurgulu kelime).
İstatistik sayıları büyük ama ince. Etiket ve butonlar Baş Harfleri Büyük. Site geneli yazı
boyutu panelden dört basamakta ayarlanır (`html { font-size: % }`).

## 4. Component Stylings

Hap buton (46 / 54 px), büyük yarıçaplı kart (28), bölüm başı ince çubuk. Üst çubuk kaydırınca cam
hapa döner; masaüstünde dil + görünüm tek kapsülde, ≤ 900 px'te yalnız logo + menü, ayarlar
menünün içinde. Yüzen WhatsApp düğmesi gerçek işaretle; sosyal ağlar logo düğmesi ve yalnız
adresi girilmişse görünür.

## 5. Layout Principles

İçerik 76rem, cömert bölüm arası. Yan yana kartlar her zaman aynı hizada biter. 320-1920 arası
dokuz genişlikte taranır.

## 6. Depth & Elevation

Kıl halka + tek yumuşak gölge; cam yalnız üst çubukta.

## 7. Do's and Don'ts

Yap: vinyetlerde sektörün gerçek sözcükleri ve birbiriyle tutarlı sayılar. Yapma: sıra numaralı
etiket, ikinci doygun renk, stok fotoğraf, doğrulanamayan sayı, alt bilgide dev kelime işareti.

## 8. Responsive Behavior

≤ 900 px tek sütun ve tam ekran menü; ≤ 520 px WhatsApp düğmesi yalnız işaret; ≤ 480 px açılış
başlığı iki satırda kalacak ölçüde; ≤ 360 px düğmeler 40-44 px.

## 9. Agent Prompt Guide

"`acik-karo` yönünde, mavi + lacivert marka paletiyle; üst yarısı arayüz vinyeti olan kartlar;
asıl eylem her yerde vurgu renginde; telefonda üst çubukta yalnız logo ve menü."

## Yönetim Paneli

İçerik düzenleyici: sol menü + form + canlı önizleme (sürüklenebilir bölme, alan düzeyinde
hedefleme, değişikliğe git ve tek tek geri al, eksik veri notları). Kural: `rules/live-preview.md`.
