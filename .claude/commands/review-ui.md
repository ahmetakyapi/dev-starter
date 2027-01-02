---
description: Arayüz kod incelemesi: token, kimlik ve palet, iki tema, ekran düzeni, erişilebilirlik, hareket
argument-hint: "[dosya veya dizin]"
---

`$ARGUMENTS` dosyasını veya dizinini UI/UX perspektifinden incele. Bu komut
her projeden çağrılabilir; kurallar `~/dev-starter/guides/` altında. Projenin
kendi `THEME.md` / `knowledge/themes/<proje>.md` dosyası varsa o ÖNCE gelir.

Kodun yanında ekranı da görmek gerekiyorsa `design-reviewer` subagent'ini öner.

## Kontrol listesi

0. **Kod taraması** — önce çalıştır, bulguları aşağıdaki maddelere dağıt:
   `bash ~/dev-starter/scripts/slop-scan.sh $ARGUMENTS`
   (tek taraflı şerit, ölü bağlantı, transition-all, font-black, dolgu
   sözcüğü, yer tutucu, gökkuşağı degrade, emoji, scale(0), yuvarlak sayı).
   `slop-ok` ile susturulan satırın gerekçesi var mı?

1. **Token** (`~/dev-starter/guides/02-design-tokens.md`, `rules/design-tokens.md`)
   - Hardcoded hex, hazır palet sınıfı (`bg-white`, `text-gray-*`) var mı?
   - `dark:` varyantı var mı? (yeni tech stack'te olmamalı; tema token'la döner)
   - Özel punto sınıfı `cn()` içinde birleşiyorsa `extendTailwindMerge` kaydı var mı?
   - Element varsayılanları `@layer base` içinde mi (katmansız kural utility'yi ezer)?
   - İç içe radius formülle mi: iç = dış − boşluk, boşluk < 32 px (`guides/02` § 4)?

2. **Kimlik ve palet** (`~/dev-starter/guides/00-brand-identity.md`)
   - Derinlik ton farkıyla mı; glass yalnızca altından içerik geçen öğede mi?
   - Degrade yalnızca üç yerde (display başlık, birincil eylem, marka karosu) ve tek aile mi?
   - Degrade metinde `@supports` + solid fallback + descender payı var mı?
   - Palet dışında kalan renk (sızıntı) var mı?
   - Renk ölçüsü (`guides/00` § 5): birincil renk yalnız eylem, seçim ve odakta mı;
     süs başlığı/ikonu ona boyanmış mı (`slop-scan` "Başlık birincil renkte")?
     Kırmızı yalnız hata, yeşil yalnız başarı mı?
   - Her etkileşimli öğede beş durum (varsayılan, üzerine gelme, basılı,
     `focus-visible`, devre dışı) ailenin basamaklarıyla mı; uydurma `color-mix` ton yok mu?
   - Renkli zemindeki gölge o rengin koyusundan mı, düz siyah değil; koyu temada
     ailenin en parlak tonu bir kademe sakinleşmiş mi?

3. **İki tema**
   - Her iki temada okunuyor mu? Açık tema ters çevrilmiş değil, tasarlanmış mı?
   - `--text-muted`, `-ink`/`-wash` çiftleri ≥ 4,5:1 (ölç, tahmin etme)

4. **Ekran düzeni** (`~/dev-starter/guides/05-components.md` § 3)
   - Sıra: başlık → künye → ana görsel → ölçü ızgarası → metin → uyarılar → damga
   - Her panelin `h2`si var mı? Ekranda tek `primary` buton mu?
   - Boş / yükleniyor / hata durumları çizilmiş mi; iskelet yapıyla eşleşiyor mu?
   - Örnek içerik gerçekçi mi (ad, marka, sayı, tarih); sistem mesajı sakin ve
     somut mu; `href="#"` yok, etkin sayfa `aria-current` (`guides/05` § 7)
   - Izgara hücreleri `minmax(0,1fr)`; sığmayan tablo kaydırılıyor, ezilmiyor
   - Liste satırında tek durum rozeti (istisna olan), gerekçe tek satır; üst üste
     rozet yığını satırı şişiriyor mu

4a. **Eksiltme** (`~/dev-starter/guides/05-components.md` § 9)
   - Aynı bilgi sayfada bir kez mi; aynı kavram bütün ekranlarda aynı adla mı?
   - Rozet yalnız istisnada mı; alan açıklaması etiketi tekrarlıyor mu?
   - Kullanıcının bir şey yapmadığı sayaç, zaman damgası, gösterge kutusu var mı?
   - 1440 × 780'de asıl iş ilk ekranda mı; sekme ve süzgeç adreste mi?
   - Diyalog üstüne diyalog açılıyor mu; seçili sekme kalınlaşıp komşuyu itiyor mu?

4b. **Yönlendirme** (`~/dev-starter/machine/skills/designer-eye/SKILL.md`)
   - `node ~/dev-starter/machine/skills/designer-eye/scripts/screen-check.mjs` koş: ✗ bulguyu yaz, ? bulguya bağlamda bak
   - Katalogda olan yeniden yazılmış mı: künyenin eşleme tablosunu kodla karşılaştır
     (`designer-eye` § 3). Elle kurulan kart, tablo, menü ya da diyalog için
     `snippets/ui/registry.json`da karşılık ara; varsa ❌
   - Ekranın tek işi bir cümleyle söylenebiliyor mu; ilk bakışta sıradaki adım belli mi?
   - Birincil eylem ne olacağını söylüyor mu ("Devam" yerine "Adresi Kaydet")?
   - Çok adımlı işte: neredeyim, ne kaldı, geri dönünce yazdığım duruyor mu; bir ekranda bir soru mu?
   - Görev listesinde biten satır soluk, sırası gelmeyen nedenini söylüyor; en çok üç dört durum adı
   - Boş ekran ilk işi yaptırıyor, hata çıkış yolunu söylüyor, bitiş ekranı sonrasını gösteriyor mu?
   - Hareket bir şeyi açıklıyor mu (nereden geldi, ne değişti)? Açıklamıyorsa kaldır

5. **Duyarlı tasarım**
   - 390, 834 ve 1440'ta yatay taşma yok; dokunmatikte input ≥ 16 px
   - Çalışan adres varsa `node ~/dev-starter/scripts/responsive-scan.mjs --url <adres>`;
     telefon üst çubuğunda en çok kimlik + menü (+ tek asıl eylem), dil ve tema menüde
   - Asıl eylem her yerde aynı varyant; yıkıcı ya da oturum kapatan eylem kırmızı
   - Yapışkan başlık odağı örtmüyor (`scroll-padding-block`)
   - 1440'ta sayfa KAYDIRILARAK görüldü mü: ikinci ve üçüncü bölüm de ilk ekran
     kadar tasarlanmış mı (yalnız ilk ekran onaylanmaz)
   - Gri ton testi: `--shots <klasör> --grayscale` ile gri eşi; asıl eylem renksiz
     de seçiliyor mu, `GRI-TON` bulgusu (dolgu zemininden < 2:1) var mı

6. **Erişilebilirlik**
   - Dokunma hedefi ≥ 44 px, görünür `focus-visible` halkası (kırpan kapta `-2px` offset)
   - İkon butonlarda `aria-label`, görsellerde `alt`, klavye ile tam akış
   - Başlık, alt başlık, soru başlığı, buton Title Case (`node ~/dev-starter/scripts/scan-casing.mjs app components --check`); `capitalize` / `toUpperCase` yok

7. **Hareket** (`~/dev-starter/guides/04-motion.md`)
   - `motion/react` + `m.*`; `framer-motion` yeni projede yok
   - Yalnızca `transform`/`opacity`; `width`/`height` animasyonu yok
   - Kahraman/LCP Reveal'e sarılı değil; reduced-motion'da `initial={false}` yok
   - Sayfa giriş animasyonunda fill-mode yok (fixed modalları kaydırır)
   - Magnetic/imleç efektleri yalnızca `pointer: fine`
   - Bento görsel hikayesi: tasarımda başlıyor/bitiyor, ekran dışında duruyor,
     kartlar aynı anda oynamıyor, nesne `scale(0)`dan gelmiyor (`guides/04` § 14)

7b. **Davranış** (`~/dev-starter/machine/skills/interaction-craft/SKILL.md`)
   - `node ~/dev-starter/machine/skills/interaction-craft/scripts/behavior-scan.mjs app components` koş; ✗ bulguyu yaz, ? bulguya bağlamda bak
   - Açılan katman kökünden büyüyor, çıkış girişten kısa; aç-kapa 50 ms arayla on kez: kuyruk yok
   - Odak kapanınca tetikleyiciye dönüyor (Safari'de fareyle de)
   - Buton durumları arasında genişlik aynı; spinner 300 ms (butonda 100 ms) sonra, en az 500 ms
   - Sürüklenen öğe fiskeyle karar veriyor, sınırda lastik var, `touch-action` CSS'te
   - Sıralanan/filtrelenen listede kalıcı anahtar; tablo yeniden yüklemede boşalmıyor
   - Rapor "Doğrulayamadıklarım" satırıyla biter

8. **Bileşen mimarisi**
   - `'use client'` en alt seviyede mi; `"use client"` modülden sabit export ediliyor mu?
   - Sayfa içi filtre bağlantıları `scroll={false}`

9. **Tanıtım sayfası** (yalnızca pazarlama yüzeyi; `guides/10` → Ribbon Turu)
   - Marka özü (`guides/00` § 6): ilk ekran `KICKOFF.md` → "Marka Cümlesi"ni taşıyor mu;
     dört hazır kalıptan (zanaatkâr, girişim, monogram, lüks) biriyle üç özellik örtüşüyor mu;
     `app/icon.svg` 16 px'te seçiliyor mu. Kör test: ilk ekran görüntüsünü işi bilmeyen
     yeni bir subagent'a ver, beş soruyu sor, cevabı cümleyle karşılaştır
   - Birincil eylemin hemen altında doğrulanabilir güvence var mı (`trust-line`);
     sıfat değil olgu, en çok üç; sahte kıtlık sayacı yok
   - Kahraman başlığı JS'i beklemeden görünüyor mu (`blur-in` CSS, ya da hiç giriş yok)
   - Cam (`liquid-glass`) yalnızca görsel zemin üstünde; düz zeminde `bg-cta`
   - Ürün anlatımı bayatlayan ekran görüntüsü yerine canlı/token'li maket mi
     (`app-window`, `dock`); maket `role="img"` + tek cümle ya da `aria-hidden`
   - Sabit konumlu öğeler (menü, maskot, sohbet balonu, çerez bandı) 390'da
     metni ya da birincil eylemi örtmüyor mu; sayfada en çok bir oyunbaz öğe
   - İlk ekranda `text-small`/`text-micro` yok (künye, rozet, kanıt satırı en az
     `text-base`); bölüm başına en çok üç punto, ayrım ağırlık ve renkle
   - Blog, rehber, belge, sürüm notu kahramansız açılıyor mu (başlık + künye + metin)
   - Palet bej + terrakota ya da koyu + neon mor değil mi (`rules/design-tokens.md`)
   - Alt bilgi bitmiş mi: marka + tek cümle, gruplanmış sütunlar, telif satırı
     (`site-footer`); dev veda kelimesi yok
   - Hikaye: ürün denenebiliyorsa deneme yerine sayfada canlı demo var mı
   - Sahne dili (`machine/rules/design-skills.md` → Sahne Dili): başlık iki
     tonlu ve tek işaretli mi; künye en çok iki bölümde mi; paspartu
     (`art-mat`) en çok iki ve veri ekranının arkasında değil mi

10. **Sakin Akış** (proje `sakin-akis` yönünü seçtiyse ya da "sakin, portfolyo gibi" isteniyorsa;
    `~/dev-starter/knowledge/design-directions.md` → `sakin-akis`, `guides/05` § 8, `guides/04` § 16)
   - Hiyerarşi tonla mı (güçlü / soluk, 500 ağırlık), boyla değil mi; degrade başlık ve virgüllü başlık yok
   - Gri kuyu + beyaz karo; kart gölgesiz kıl halka; birincil eylem üründe vurgu renginde, kişisel sayfada koyu hap
   - Durum ikon şekliyle (`status-icon`), kayıt kimliği 2 px çizgi; tek açık tonlu rozet kayıt başına en çok bir
   - Ürün ekranı vitrini `shot-card fit` ile okunur ölçekte; gri boşluk kalmıyor; görünüm dışında oynamıyor
   - Gri zeminde yarı saydam token'lar iki temada ≥ 4,5:1 (mistakes #125); Title Case başlık/buton/sekme
   - Ekranı gerçekten ölç: `cd ~/dev-starter/storybook && SB_CHROMIUM=<chromium> npm run test:stories`
     (a11y + play) ve `design-reviewer` ile 390/834/1440 × açık/koyu

Sonucu Gate raporu formatında sun: her madde ✅ / ⚠️ / ❌, bulgu başına dosya:satır ve önerilen düzeltme.
