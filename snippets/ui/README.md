# snippets/ui — Bileşen Kütüphanesi

Kopyala-yapıştır kütüphane (shadcn mantığı): paket değil, kaynak. Her dosya
tek başına bir projeye kopyalanır ve yalnızca şunlara dayanır:

- `@/lib/utils` → `cn()` (şablondaki, punto adları twMerge'e tanıtılmış)
- `@/lib/motion` → `EASE`, `DUR`, `SPRING` (hareketli bileşenler) ve `motion/react` (`m.*`; kökte `LazyMotion` şablonda hazır)
- `app/globals.css` token sınıfları (`bg-page`, `text-strong`, `border-line`,
  `bg-primary-wash`, `text-primary-ink`, `shadow-modal`, `.skeleton`, `.surface`…);
  grafikler `bg-chart-1…6`, `bg-chart-track`, `text-chart-ink` (2026-11 şablonu)
- `lucide-react`, `next/link`
- On altı dosyada `@base-ui/react` (headless katman; karar ve gerekçe:
  [guides/10](../../guides/10-component-library.md#2-headless-kütüphane-kararı))

Sabit renk, hex, Tailwind'in hazır paleti ve `dark:` yok; tema token'la döner
(tek istisna `color-picker`: renk orada kullanıcı verisi).

**Görsel dil ("board", 2026-11):** kart gri kuyu (`bg-surface`), içindeki
parça beyaz karo (`bg-overlay shadow-raised`), seçim göstergesi kuyunun
üstünde kayan beyaz karo, açılır yüzeyler `rounded-xl` + kıl çizgisi,
birincil eylem `bg-cta shadow-cta`, mikro etkileşimler yayla (anahtar,
onay kutusu tiki çizilerek). Kararın gerekçesi `knowledge/decisions.md` →
"Board Görsel Dili".
Hepsinde `focus-visible` halkası (globals.css), dokunmatikte ≥ 44 piksel hedef,
hareketi azaltana saygı ve Türkçe varsayılan metin (prop ile değişir).

Projeye alma (bağımlılıklarıyla, üstüne yazmadan; ayrıntı
[guides/10 § 7](../../guides/10-component-library.md#7-projeye-ekleme)):

```bash
node ~/dev-starter/scripts/add-ui.mjs . <ad...> [--dry-run] [--install]   # ya da /snippet ui/<ad>
npx shadcn@latest add https://dev-starter-storybook.vercel.app/r/<ad>.json # dev-starter dışı proje
```

`registry.json` bu klasörün makine-okunur kataloğu (ÜRETİLDİ: `npm run
registry:ui`; kategori ve açıklama aşağıdaki tablolardan). Yeni bileşen
eklerken tabloya satırını yaz, sonra kaydı üret.
Doğrulama: Next 16.3 + React 19.2 + Tailwind 4 + Base UI 1.8 şablon kopyasında
`build`, `typecheck`, `lint` temiz; 390 ve 1280 piksel, açık ve koyu temada
gözle ve klavyeyle denetlendi (Ekim 2026). Kasım 2026 dalgası (37 yeni
bileşen + 31'in yenilenmesi) aynı şablon kopyasında `tsc`, `eslint
--max-warnings 0`, `next build`, 390/1440 × açık/koyu ekran görüntüsü ve
Playwright etkileşim betikleriyle (klavye, yapıştırma, sürükleme) doğrulandı.

## Katalog

`İstemci` sütunu: dosya `"use client"` mı. Sunucu bileşenleri fonksiyon prop
alabilir (`render`, `hrefFor`) ve tarayıcıya JavaScript indirmez.

### Yükleme

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `spinner.tsx` | Satır içi, buton içi kısa bekleme | yok | Hayır | `role="status"` + gizli etiket; reduced-motion'da sabit yay |
| `loading-mark.tsx` | Sayfa/kart düzeyinde bekleme, marka halkası | yok | Hayır | `role="status"`; döngü yalnızca beklemede, reduced-motion'da sabit |
| `route-progress.tsx` | Kök layout'ta gezinme göstergesi | `next/navigation`, `use-delayed-flag` | Evet | Canlı bölge hep DOM'da; çubuk 300 ms sonra (en az 500 ms, 200 ms bitiş), hap 420 ms sonra; `<Suspense>` şart |
| `use-delayed-flag.tsx` | Bekleme göstergesini geciktiren kanca: `useDelayedFlag(active, 300, 500)`; hızlı iş gösterge çizmez, çıkan gösterge en az 500 ms kalır (buton içi 100 / 500) | yok | Evet | Yalnız gösterge gecikir; `aria-busy` ve tekrar basmayı yutma anında kalır |
| `skeleton.tsx` | Gelecek içeriğin şeklinde iskelet; ekran boyunca TEK parıltı (sabit ek + kökte tek saat) | `.skeleton` | Hayır | `aria-hidden`; kap `aria-busy` taşır; hareket azaltmada durağan |
| `text-shimmer.tsx` | Süren işin metin etiketi ("Asistan düşünüyor…") | yok | Hayır | Renk değil alfa maskesi; en sönük kare %60, AA; `live` ile `role="status"`; reduced-motion'da düz metin |

### Buton ve İkon

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `icon.tsx` | lucide ikonu, tek boyut ölçeği | lucide | Hayır | Varsayılan `aria-hidden`; `label` verilirse `role="img"` |
| `icon-button.tsx` | Yalnız ikonlu buton | lucide | Hayır | `aria-label` TİPTE zorunlu; 44 px |
| `button-group.tsx` | Bağlı butonlar | yok | Hayır | `role="group"` + ad; `well`de basılı durum `aria-pressed` |
| `segmented-control.tsx` | 2-5 seçenekten biri, anında etki | motion (`domMax`) | Evet | Radyo grubu, gezici tabindex, ok tuşları |
| `copy-button.tsx` | Panoya kopyala | lucide | Evet | Sonuç canlı bölgede; hata da söylenir |
| `code-block.tsx` | Kurulum komutu, yapılandırma, API örneği; paket yöneticisi sekmeleri | `copy-button` | Evet | Sekme listesi, ok tuşları; kaydırılabilir `pre` odaklanır; `$` istemi kopyalanmaz ve okunmaz; `persist` tercihi paylaşır |
| `hold-button.tsx` | Yıkıcı ama geri alınabilir eylemde diyalogsuz onay (arşivle, listeden çıkar) | lucide | Evet | Tıklama onaylamaz, ipucu `aria-describedby`; Boşluk/Enter basılı tutulur; dolgu `clip-path`, metin her an AA; sonuç `role="status"` |
| `inline-confirm.tsx` | Satırda, araç çubuğunda yerinde onay: buton aynı yerde soruya döner ("Proje silinsin mi? Vazgeç / Sil"); telefonda iki buton satırı paylaşır, `look="plain"` sessiz yer için. Uzun açıklama ya da yazarak onay `confirm` diyaloğu, yer yoksa `hold-button`, geri alınabilen işte sorma | `spinner`, lucide | Evet | Odak Vazgeç'e gider, kapanınca butona döner; ilk 250 ms'lik tık yok sayılır; Escape ve dışarı basmak vazgeçer; söz veren iş `aria-busy`, sonuç `role="status"` |
| `split-button.tsx` | Ana eylem + aynı işin diğer biçimleri ("CSV" + ▾ Excel, PDF) | `dropdown-menu`, lucide | Evet | İki ayrı buton: ana eylem kendi adıyla, ok "Diğer Biçimler" menü butonu (Base UI Menu) |
| `kbd.tsx` | Klavye tuşu, kısayol | yok | Hayır | İkonlu tuşta `label`; kombinasyon tek ad |
| `close-button.tsx` | Diyalog, uyarı, çip, duyuru kapatma | lucide | Hayır | `aria-label` TİPTE zorunlu; 44 px dokunma alanı (görsel 28/32); odak halkası dairede |
| `chip.tsx` | `FilterChip`: filtre · `RemovableChip`: seçilmiş değer · `ChipGroup` | lucide | Hayır | Filtre `aria-pressed` + ✓; yalnız × buton, adı "Kaldır: İstanbul"; grup `role="group"` + ad |
| `reactions.tsx` | Mesaja/nota tek dokunuşla tepki (Beğendim, Bakıyorum, Tamam) | Base UI (`popover`), lucide | Evet | Emoji yok, ikon + Türkçe ad; hap `aria-pressed`, adı sayıyı söyler; sıfıra inen hap kalkar |
| `toggle-group.tsx` | Basılı/basılı değil butonlar: biçim araç çubuğu, görünüm seçimi; tekli ya da çoklu, `well`/`ghost` | Base UI, `tooltip`, `kbd`, lucide | Evet | `aria-pressed`, gezici tabindex ve oklar; yalnız ikonlu öğede `label` tipte zorunlu + tooltip |
| `assignee-picker.tsx` | Kişi atama: talep, görev, kart (tekli ya da çoklu) | Base UI (`popover`), `avatar`, lucide | Evet | Tetikleyici adı durumu söyler; `combobox` + `listbox`, `aria-activedescendant`, ↑↓ Home End Enter; Türkçe harf düzleyen arama |
| `like-button.tsx` | Herkese açık tek tür onay sayısı (çalışma, not, galeri karesi); kalp pop + yuvarlanan sayaç | `digit-roll`, lucide | Evet | `aria-pressed`, ad sayıyı söyler ("Beğen, 220 beğeni"); iyimser güncelleme, reddedilirse geri alınır ve hata `role="status"`ta okunur; dolu/boş şekil renge ek işaret; 44 px |
| `stateful-button.tsx` | Sonucu butonun yanında okunması yeten kısa istek (Kaydet, Gönder, Davet Et): bekliyor → yükleniyor → başarı (tik çizilir) / hata (sallanır, "Yeniden Dene") → başa döner; `onAction` Promise'i ile kendisi yürür ya da `status` ile sürülür | `spinner`, motion, lucide | Evet | Yüklenirken `aria-busy` + `aria-disabled` (odak kaybolmaz), ikinci tıklama yutulur; sonuç `aria-live="polite"` bölgesinde; hata renk + ikon + metin; 44 px; reduced-motion'da sallanma ve çizilme yok, genişlik anında |
| `slide-confirm.tsx` | Tek seferlik, kazara dokunuşla tetiklenmemesi gereken onay (ödemeyi gönder, teslimatı onayla): tutamak sona sürüklenince onaylar, erken bırakılırsa yayla döner, iz dolarak ilerler; onaydan sonra kilitli | motion, lucide | Evet | Tutamak `role="slider"` (`aria-valuenow`, `aria-valuetext` "Yüzde 40" / "Onaylandı"); →← ilerletir, End onaylar, Home başa alır, odak ayrılınca sıfırlanır; ipucu `aria-describedby`, sonuç `role="status"`; tutamak 48 px; devre dışıyken yazı soldurulmaz; reduced-motion'da dönüş anında |

### Katmanlar

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `dialog.tsx` | Onay, kısa form, yıkıcı eylem | yerel `<dialog>` | Evet | Odak tuzağı ve Escape tarayıcıdan, odak açana döner, sayaçlı kilit |
| `sheet.tsx` | Telefonda alttan çekmece, masaüstünde yan panel; yan panelde `icon` (kimlik karosu), `status` (durum hapı), `footerStart` (karşı kenarda yıkıcı eylem), `size="lg"` (ayrıntı paneli) | yerel `<dialog>` | Evet | Diyalogla aynı; sürükleme tek yol değil; bırakış konum + hız izdüşümüyle, yukarı lastik |
| `filter-sheet.tsx` | Telefonda bütün filtre ve sıralama tek çekmecede; dipte Temizle ve sonuç sayılı ana buton ("8 Talebi Göster") | `sheet`, lucide | Evet | Tekli grup radyo grubu (oklar, gezici tabindex), çoklu grup `aria-pressed`; seçili çipte ✓ + kalın kenar; sayı canlı bölgede |
| `share-panel.tsx` | Paylaşım diyaloğunun gövdesi: bağlantı + kopyala, kitle düzeyinde erişim satırları (ekip, herkes) aç/kapa | `copy-button`, `switch`, lucide | Evet | Satırın tamamı anahtarın etiketi ("Pusula Ekibi, Ekip, 6 kişi"); erişim kapalıyken uyarı metni; kopyalama sonucu canlı bölgede |
| `popover.tsx` | Sayfayı kilitlemeyen küçük kutu | Base UI | Evet | Dış tıklama, Escape, odak dönüşü |
| `product-tour.tsx` | Ekranın önemli parçalarını sırayla gösteren tanıtım turu (4-5 adım) | `react-dom` (portal), lucide | Evet | Kart diyalog: odak, Tab döngüsü, ← → adım, Escape kapatır ve odak açana döner; bulunamayan hedef atlanır |
| `tooltip.tsx` | `Tooltip`: görsel etiket · `InfoTip`: açıklama | Base UI | Evet | Tooltip dokunmatikte açılmaz (bilinçli); InfoTip tıklamayla açılır |
| `dropdown-menu.tsx` | Eylem menüsü | Base UI | Evet | Menü butonu kalıbı tam: oklar, Home/End, harf, Escape |
| `command-palette.tsx` | ⌘K / Ctrl+K komut paleti (`maxResults` ile yüzlerce kayıtta liste sınırı, `emptyCommands` ile boş sorguda öneriler; `filters` süzgeç çipleri, `numbered` sıra numarası, komutta `secondary` ikinci eylem ⌘↵) | yerel `<dialog>` | Evet | Combobox + listbox, `aria-activedescendant`, Türkçe arama |
| `context-menu.tsx` | Nesne üstünde sağ tık / uzun basma eylemleri | Base UI, `kbd` | Evet | Menü klavye haritası tam, alt menü sağ/sol okla; yıkıcı öğe ayrı grupta; kısayol `aria-hidden` |
| `notification-center.tsx` | Üst çubukta zil + bildirim listesi | Base UI, lucide | Evet | Zil adı sayıyı söyler ("Bildirimler, 3 okunmamış"); gruplar başlıklı `ul`; `<time dateTime>` |
| `hover-card.tsx` | Bağlantının önizlemesi (@ad, atanan kişi): `HoverCard` + `ProfilePreview` | Base UI, `avatar` | Evet | 500 ms fare beklemesi ya da klavye odağıyla açılır, Escape kapatır; dokunmatikte ilk dokunuş açar; kart yalnız ek bilgi |
| `media-lightbox.tsx` | Galeri, portfolyo ya da vaka karesini sayfanın üstünde büyük gösterme; görsel, sessiz video ya da canlı sahne, önceki/sonraki; `useLightbox` | yerel `<dialog>`, lucide | Evet | Odak tuzağı ve Escape tarayıcıdan, odak açana döner, sayaçlı kilit; ad karenin başlığı, "3 / 12" canlı bölgede; ←/→; hareket azaltmada animasyon ve otomatik oynatma yok |
| `scroll-hide-bar.tsx` | Uzun akışta yüzen hap çubuk: aşağı kaydırınca çekilir, yukarıda geri gelir (süzgeç çubuğu, okuma araçları); `useScrollHideBar().hold()` | yok | Evet | Rol vermez (içeriğin işi); gizliyken `inert`; odakta ya da `open` doğruyken gizlenmez; hareket azaltmada solma |

### Veri

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `data-table.tsx` | Sıralanabilir tablo, karşılaştırma çubuğu; `grid` sütun çizgileri, `footer` künye satırı, `rowHeader` satır başlığı sütunu (yoğun kayıt listesi) | `next/link` | Hayır | `aria-sort`, `<caption>`, odaklanabilir kaydırma bölgesi, satır başlığı `th` |
| `selection-bar.tsx` | Satır seçilince alttan yükselen toplu işlem adası | motion, lucide | Evet | `role="toolbar"`, ← → gezinme, Escape seçimi bırakır; sayı canlı bölgede; işlemler satır menüsünde de |
| `tree-view.tsx` | Klasör/kategori ağacı | yok | Evet | WAI-ARIA tree, tam klavye haritası, yazarak arama |
| `tree-table.tsx` | Açılır satırlı tablo | yok | Evet | `treegrid`, satır odağı, `aria-level/expanded` |
| `pagination.tsx` | Adreste sayfa numarası | `next/link` | Hayır | `aria-current="page"`; telefonda "3 / 12" |
| `stat.tsx` | Etiket + değer + değişim; `badge` değerin yanında rozet, `note` altında iki satır bağlam (özet şeridi, özet kartı) | lucide | Hayır | Renk tek işaret değil: işaret, ok, "artış/düşüş" |
| `digit-roll.tsx` | Değer DEĞİŞİNCE yalnız değişen rakam yuvarlanır (vurgulanan bölüm, cetvel, canlı sayaç); ara sayı yok | motion | Evet | Tam değer `sr-only` tek metin, şeritler `aria-hidden`; kendiliğinden konuşmaz (gerekirse kap `aria-live`); yön değişimi söyler (artış yukarı, azalış aşağı, 600 ms + 30 ms kademe); reduced-motion'da yerinde, anında değişir |
| `sparkline.tsx` | Eksensiz mini eğri | yok | Hayır | `role="img"` + `title` |
| `record-list.tsx` | Tablonun telefondaki hali: üç katlı kart (ne · ne zaman/durum · kim); `data-table` ile `max-md:hidden` / `md:hidden` çifti | yok | Hayır | `ul` + ad; ana eylem başlık, kart ona genişletilmiş tıklama alanı (satır başına tek eylem); kişiler "Atanan: Ad" okunur |
| `schedule-list.tsx` | Sıradakiler: saat + gün, renkli çubuk, başlık ve tek satır açıklama, sağda uygulama ikonları | `chart-card` (seri rengi) | Hayır | `ul`, her saat `<time dateTime>`, ikonlar `aria-hidden`; `href`'li satır tam bağlantı |
| `audit-log.tsx` | Hesabın/sistemin değişiklik geçmişi: kim, ne zaman, neyi, ÖNCE → SONRA; reddedilen deneme "Reddedildi" metniyle; süzgeç yuvası | lucide | Hayır | `ol` + ad, her zaman `<time dateTime>`, fark satırında görünmez "Önce/Sonra" etiketi, eski değer üstü çizili ama okunur; zaman çağıranda (hidrasyon) |
| `comment-thread.tsx` | Bir şeye bağlı tartışma (görev, tasarım, sipariş satırı): tek kat yanıt, anma, "Çözüldü" deyince konuşanlar ve son söz kalır; yazma alanı, "@" ve gönder tek kutuda; `extra` yuvası (tepki, kendi yorumunu silme). Canlı konuşma `chat-thread` | `avatar`, `mention-textarea`, `spinner`, lucide | Evet | "Çözüldü" `aria-pressed`, basılıyken yorumlar kaldırılır; ⌘/Ctrl+Enter gönderir, Escape yanıttan çıkar; gönderim düşerse metin durur |
| `api-key-list.tsx` | Uygulamanın VERDİĞİ API anahtarları: ad, Canlı/Deneme rozeti, yetki çipleri; satır açılınca oluşturan, 30 günlük istek ve iptal. Yeni anahtarın tamamı bir kez görünür, 90 gündür kullanılmayan uyarır | `copy-button`, `inline-confirm`, lucide | Evet | Ekran okuyucu son dört haneyi duyar; uyarı ikon + söz; iptalden sonra odak başlığa döner |
| `session-list.tsx` | Hesaba girilmiş cihazlar: bu cihaz üstte ve kapatılamaz, yeni konum rozetli, ötekiler yerinde kapanır. Kim ne yaptı `audit-log` | `inline-confirm`, lucide | Evet | Kapatınca odak başlığa döner, sonuç `role="status"`; uyarı ikon + söz |
| `delivery-log.tsx` | Webhook ve benzeri giden olaylar ulaştı mı: saatlik trafik, durum kodu, düşeni yeniden gönder. Hizmet ayakta mı `uptime-bar` | `spinner`, lucide | Evet | Grafik tek `role="img"` cümlesi; kodun yanında "ulaştı / ulaşmadı" sözü; bekleyen iş `aria-busy` |
| `value-diff.tsx` | Aynı kimliğin iki kaynaktaki yazılışı alt alta, FARKLI grup vurgulu (fatura vergi no ↔ doğrulanmış kayıt, IBAN, seri no); grup sayısı satırlardan türer | yok | Hayır | `dl > div > dt + dd`; farklı grup kalın altı çizgi + "(farklı)"; blok başında `sr-only` özet cümlesi ("Farklı grup 3: …"); renk tek işaret değil |
| `factor-list.tsx` | Bir kaydın NEDEN öne alındığı: başlıkta genel önem (Düşük–Kritik, dört çubuklu sinyal), altında etiket solda değer sağda satırları; ikon karosu yok | yok | Hayır | Önem metinle ("Önem: Kritik"), çubuklar `aria-hidden`; `dl > div > dt + dd`; `headingLevel` |
| `key-value-list.tsx` | Bir kaydın nötr alan listesi (kaynak, oluşturan, bakiye): etiket solda değer sağda, satır sonu eylem yuvası (kopyala, düzenle), değer tonu, `stacked` düzen dar yan panel için, `property` düzen kayıt sayfasının ikonlu özellik listesi | yok | Hayır | `dl > div > dt + dd`; ton yalnız değerin rengi, durum metinde; boş liste hiçbir şey çizmez |
| `money.tsx` | Parasal tutar: tam kısım güçlü, ondalık ayracı + kesir sönük ("54.590**,00**"); fatura, bakiye, tahmin kartı | yok | Hayır | Tam biçimli tutar tek `sr-only` metin, görünen parçalar `aria-hidden`; sayı yoksa "—" ve "Tutar yok" |
| `contact-list.tsx` | Telefon, e-posta, adres, web: tür etiketi ("İş", "Kişisel") + kopyala; müşteri kartı, tedarikçi profili | lucide, `copy-button` | Evet | Bağlantı türden üretilir (`tel:`, `mailto:`, `https:`), güvensiz şema düz metin kalır; "Telefon, İş: …" okunur |
| `attention-list.tsx` | "Şimdi bakman gerekenler": kim/ne + ikonlu durum cümlesi + tek tıkla çözüm (`action` yuvası); sayaç satırlardan türer | lucide | Hayır | Renk tek işaret değil: ikon + durum metni; `emptyText` yalnız veri geldiyse; boş liste hiçbir şey çizmez |
| `detail-panel.tsx` | Listenin yanında ana-ayrıntı yüzeyi: başlık (ikon, ad, alt satır, eylem) + başlıklı bölümler (`DetailSection`: sayaç, "Tümünü Gör"); içerik serbest | yok | Hayır | `aside` + başlığıyla adlı, her bölge `section`; seçilmemişse `emptyText` |
| `status-icon.tsx` | İş/talep durumu şekille: Ön İnceleme (kesik daire), Yapılacak, Sürüyor (yarım dolu), Engel Var (duraklat), Tamamlandı (tik), İptal (çapraz); `StatusPicker` gri hap + liste ; `StatusText`: liste sütununda şekil + metin (pastel hap yerine)| lucide | Evet | Şekil durumu söyler, renk ikinci işaret; `label` ile `role="img"`; seçici `listbox` + `aria-activedescendant`, ↑↓ Home End Enter Escape, harfle atlama, odak tetikleyiciye döner; hareket azaltmada geçiş yok |
| `swipe-row.tsx` | Dokunmatik liste satırı (gelen kutusu, görevler, bildirimler): sola/sağa kaydırınca altından eylem butonları çıkar, yarıyı geçince açık kalır, `fullSwipe` ile tam kaydırma birincil eylemi tetikler; `SwipeList` aynı anda tek satırı açık tutar. Masaüstü tabloda `data-table` satır menüsü | lucide | Evet | Klavye ve fare eşdeğeri "Diğer Eylemler" butonu (`aria-expanded`, tepsiyi açar, odak ilk eyleme); kapalı tepsi `inert`; Escape kapatır ve odak döner; dikey kaydırma korunur (`touch-action: pan-y`); hareket azaltmada geçiş yok |
| `uptime-bar.tsx` | Durum sayfası şeridi: hizmetin son N günü gün başına ince yuvarlak çubuk (çalışıyor orta boy, kesinti tam boy, bakım çizgili, veri yok kısa), üstte ad + "%99,98 Çalışma" (aşağı yuvarlanır; `uptime` verilmezse günlerden), balonda tarih + süre + not. Günlük yoğunluk için `heatmap` | yok | Evet | Şerit tek odak durağı, adı özeti taşır; ← → Home End Esc, seçilen gün canlı bölgede; kesinti ve bakım günleri `sr-only` listede; durum renk + boy + desenle |

### Form ve Gezinme

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `switch.tsx` | Anında etki eden aç/kapa | yerel giriş | Hayır | `role="switch"`, JS'siz form gönderimi; tutamak iki temada izine karşı ≥ 3:1 |
| `checkbox.tsx` | Onay, çoklu seçim | yerel giriş | Hayır | Etiketin tamamı hedef; `indeterminate` ref ile; tik çizilerek gelir, hareket azaltmada anında |
| `channel-matrix.tsx` | Olay × kanal tercih tablosu (bildirim, abonelik, izin); sütun başlığı bütün sütunu açar/kapar, kilitli satır | `checkbox` | Evet | Gerçek `<table>` + `caption`/`scope`; her kutu "Olay, Kanal" adını taşır; sütun kutusu üç durumlu (`indeterminate`); olay sütunu yapışkan |
| `quick-poll.tsx` | Ekip içi küçük karar tek dokunuşla; sonuçlar oy verince görünür, kendi seçimine yeniden basmak geri alır | lucide | Evet | `aria-pressed` butonlar (geri alınabilir oy); oydan sonra ad sonucu taşır ("yüzde 50, 3 oy"); toplam canlı bölgede |
| `radio-group.tsx` | 2-6 görünür seçenek | yerel giriş | Hayır | `fieldset` + `legend`, tarayıcı ok gezinmesi; iç nokta 0.4'ten büyür, 0'dan değil |
| `select.tsx` | 5-15 seçenek, dar yer | Base UI | Evet | Listbox, gizli yerel giriş, etiket bağı |
| `combobox.tsx` | Çok seçenek, aranır | Base UI | Evet | `locale="tr-TR"` filtre, `aria-activedescendant` |
| `tabs.tsx` | `Tabs`: sayfa içi · `TabLinks`: ayrı adresler; etiket yanında isteğe bağlı sayaç ("Tümü 48") | `next/link` | Evet | WAI-ARIA tabs; bağlantı sekmesi `aria-current`; kayan karo hareket azaltmada yerinde |
| `accordion.tsx` | SSS, katlanır bölüm | yerel `<details>` | Evet* | Ctrl+F kapalı içeriği bulur; açılınca bastığın yerde kalır |
| `breadcrumb.tsx` | Konum çubuğu | `next/link` | Hayır | Son öğe `aria-current`; ikonlar `aria-hidden`; `iconOnly`de ad gizli metin |
| `badge.tsx` | Durum/kategori etiketi; `variant="quiet"` (Sakin Akış): şeffaf zemin + kıl halka, renk metinde | yok | Hayır | Metin asıl işaret, renk hızlandırır |
| `avatar.tsx` | Görsel + baş harf yedeği | Base UI | Evet | Baş harf `tr-TR` büyük harf; addan türeyen pastel zemin + `text-strong` (iki temada AA); `AvatarGroup` `role="group"` + "… ve N kişi daha" |
| `stepper.tsx` | Çok adımlı akışta konum | lucide | Hayır | `<ol>`, `aria-current="step"`, gizli "Tamamlandı" |
| `file-dropzone.tsx` | Dosya yükleme | yok | Evet | Klavyeyle açılır, reddedilen dosya nedeniyle okunur; SVG varsayılan RED |
| `timeline.tsx` | Tarihli olaylar | yok | Hayır | `<ol>` + `<time dateTime>` |
| `compare-slider.tsx` | Önce / sonra: görsel, metin taslağı, düzen varyantı | lucide | Evet | Yerel `range`: oklar, Home/End, dokunma; değer metni iki tarafı söyler; `pan-y` ile sayfa kayar |
| `empty-state.tsx` | Boş durum: ikon / sahne / satır | yok | Hayır | Sahne `aria-hidden`; başlık düzeyi `titleAs` ile |
| `spot-art.tsx` | Tek kalemden izometrik çizim: sayfa düzeyi boş durumun sahnesi (gelen kutusu, sonuç yok, dosya bırak, tamamlandı) ve üç adımlı süreç kartı (planla, kur, yayına al); `draw` ile kendini çizer. Veri `pen-illustration` skill'inin üreticisinden | motion (`useInView`, `useReducedMotion`) | Evet | Varsayılan `aria-hidden`; `title` ile `role="img"`; hareket azaltmada bitmiş çizim; tek renk `currentColor`, iki temada aynı |
| `announcement.tsx` | Kahraman üstü duyuru hapı; kapatılabilir varyant | `next/link`, lucide, `close-button` | Evet | Hap tek bağlantı, × kardeş öğe; noktasız, yanıp sönmez |
| `carousel.tsx` | Yan yana kaydırılan kartlar | lucide, motion | Evet | `aria-roledescription` carousel/slide; ←/→ Home/End; canlı bölge konumu söyler; otomatik oynatma yok |
| `toc-nav.tsx` | Uzun sayfada yapışkan içindekiler + okuma ilerlemesi | yok | Evet | `nav` + `aria-current="location"`; tık başlığa kaydırır ve odak verir; ilerleme kaydırmaya bağlı CSS |
| `marquee.tsx` | Kayan şerit: logolar, entegrasyonlar (sayfada tek) | lucide | Evet | WCAG 2.2.2: görünür durdurma butonu (`aria-pressed`), üzerine gelince/odakta bekler; kopya `aria-hidden` + `inert`; reduced-motion'da durağan |
| `requirement-list.tsx` | Şablonun gerektirdiği uygulamalar: Bağlı hapı ya da Bağla butonu, eksik sayısı özette | lucide | Evet | Özet satırı metinle ("1 bağlantı eksik"), canlı bölge değil; durum yazı + onay işareti; buton adı uygulamayı söyler |
| `integration-card.tsx` | Entegrasyon ızgarası kartı: bağlıysa "Bağlı" hapı + eşitleme zamanı + anahtar, değilse "Bağla" butonu + kurulum maliyeti; `menu` yuvası; `IntegrationGrid` | `badge`, `switch`, lucide | Evet | `article` + `h3`; anahtar "Ad: eşitleme", buton "Ad uygulamasını bağla"; kartın tamamı tıklanmaz (iç içe etkileşim yok) |
| `permission-list.tsx` | Bağlantı penceresinde "Uygulama şunları yapabilecek" dökümü; Okur/Yazar rozeti, güvence satırı | lucide | Hayır | `ul`; erişim türü renkle değil metinle; ikon `aria-hidden` |
| `category-card.tsx` | Yardım merkezi ve kaynak kütüphanesi konu karosu; renkli ikon karosu, "12 makale →"; `CategoryGrid` | lucide | Hayır | Gerilmiş tek bağlantı; ad başlık, açıklama `aria-describedby` ile "12 makale"; `focus-within` halkası |
| `active-filters.tsx` | Listenin üstünde etkin süzgeç çipleri + "Temizle" (3+ süzgeçli liste): neden kısaldığı gözün önünde; süzgeç yoksa hiçbir şey çizmez | `chip` | Hayır | `role="group"` + ad; her çipin × butonu "Kaldır: Durum, Geciken"; odağı kaldırınca çağıran taşır; sonuç özeti canlı bölge değil |
| `saved-views.tsx` | Sık kullanılan süzgeç + sıralama birleşimi tek tıkla çip: sabit görünüm kaldırılamaz, kullanıcınınki × ile silinir, "Görünümü Kaydet" satır içi ad alanı | `chip`, lucide | Evet | Grup + ad; görünüm `aria-pressed` + ✓; kayıt adı boş/uzun/yinelenen olamaz (`role="alert"`, `aria-invalid`); Enter kaydeder, Esc vazgeçer; odak butonye döner |
| `setup-card.tsx` | Kenar çubuğu dibinde kurulum çağrısı: başlık, tek cümle, ilerleme halkası (3 / 4), Atla ve Sonraki | lucide | Evet | Halka `role="progressbar"` + "Adım 3, toplam 4", sayı da yazılı; butonlar 44/32 px; `headingLevel`; hareket azaltmada halka geçişsiz |
| `workspace-switcher.tsx` | Kenar çubuğu tepesinde hesap/şirket/çalışma alanı değiştirici: logo karosu + ad + alt satır + çift ok; menü radyo listesi + `footer` | `dropdown-menu`, lucide | Evet | Base UI Menu: ok tuşları, Escape tetikleyiciye döner; tek alan varsa tıklanamaz düz kart; `collapsed` yalnız logo |
| `ruler-toc.tsx` | Uzun akışta (portfolyo, vaka çalışması) sol kenarda çizgi cetveli içindekiler: imleç altında çan eğrisiyle uzayan çizgiler, okunan bölüm uzun, balonda "01 · Ad" + önizleme; dar ekranda "01 Hoş geldin" butonu | lucide | Evet | `nav` + ad, gerçek bağlantılar, `aria-current="location"`; tık bölüme kaydırır ve odağı taşır; dar ekran butonu `aria-expanded`/`aria-controls`, Escape ve dışarı tık kapatır; hareket azaltmada yaysız |

\* `accordion.tsx` yalnızca kaydırma çapası koruması için istemci; katlama
JavaScript'siz de çalışır.

### Geri Bildirim

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `progress.tsx` | Bir işin ilerlemesi (belirli/belirsiz) | Base UI, motion | Evet | `progressbar` + etiket bağı + `tr-TR` değer metni; bitince "Tamamlandı"; belirsiz hap hareket azaltmada durur |
| `meter.tsx` | `Meter`: doluluk/kota, eşikte ton · `SegmentedMeter`: dağılım · `look="ticks"`: kategori kırılımında ince tik ölçek, `series` ile kategori rengi | Base UI | Evet | `role="meter"`; eşik aşılınca durum metni görünür ve `aria-valuetext`te |
| `banner-alert.tsx` | Sayfa içi durum satırı, 4 ton | lucide, `close-button` | Hayır | Wash zemin + ikon + gizli "Hata:" öneki; yalnız `announce` ile `alert`/`status`; tek kenar şeridi yok |
| `divider.tsx` | Yatay / dikey / etiketli ("ya da") ayırıcı | yok | Hayır | `<hr>`; dikeyde `aria-orientation`; etiketlide kap `separator` değil |
| `toast.tsx` | Eylem sonucu bildirimi: `<Toaster />` + `toast.success/error/warning/info/undo/promise`; aynı mesaj tek karoda "×N", `undo(..., { commit })` geç işler | Base UI, `spinner`, lucide | Evet | Bölge polite, hata `role="alert"` ve kendiliğinden kapanmaz; fare üstünde ya da odakta süre durur; F6 ile bölgeye geçilir; hareket azaltmada yalnız solar |
| `stamp.tsx` | Kararın damgası: "Onaylandı", "Ödendi", "İptal" hafif eğik çift çerçeveli; tek kaydın ayrıntı ekranında | motion | Evet | Bilgi metinde, eğim ve renk süs; Türkçe büyük harf (`tr-TR`); vurma animasyonu hareket azaltmada yok |
| `status-list.tsx` | Sistem durumu: bileşen listesi, türetilmiş genel durum, son olay satırı | `badge` | Hayır | `ul`; durum renk + metin; canlı bölge yok (statik) |
| `insight-callout.tsx` | Bir kaydın yanında kısa öneri/içgörü: tür etiketi, başlık, 2-3 cümle, en çok iki eylem; `insight`/`warning`/`success`. `banner-alert` bölümü, bu kutu kaydı anlatır | lucide | Hayır | `aside` + başlıkla ad (`headingLevel`); tür etiketi metin (renk tek işaret değil); tek kenar şeridi yok; model iddiası taşımaz |
| `policy-checks.tsx` | Talebin onaydan önce geçtiği otomatik denetimler: satır başına geçti/uyarı/başarısız + sağda kısa gerekçe; özet satırı kontrollerden türer | lucide | Hayır | `ul` + `role="list"`; durum ikon şekli + "Geçti:/Uyarı:/Başarısız:" `sr-only` öneki, renk tek işaret değil; `headingLevel` |
| `impact-bar.tsx` | Bir işlemin bütçeye/kotaya EKLEDİĞİ: harcanan + çizgili eklenen dilim + kalan iz, "önce → sonra / limit · yüzde"; limit aşılırsa `danger` + işaretçi (durum için `meter`, gidişat için `tick-meter`) | yok | Hayır | `role="meter"` + `aria-valuetext` tam cümle; aşım ve "limite yakın" metinle de yazılır |
| `feedback-widget.tsx` | Köşedeki "Geri Bildirim" hapı aynı köşeden büyüyerek forma dönüşür: 3-5 kademeli memnuniyet (ikon yüzler), mesaj, gönder; gönderiliyor, teşekkür (kendiliğinden kapanır), hata + yeniden dene. `onSubmit` Promise döner; `inline` ile akış içinde. Sayfa başına tek | `spinner`, motion, lucide | Evet | Kipsiz `role="dialog"` başlığıyla adlı; açılınca odak ilk puana, Escape kapatır ve odak hapa döner, taslak silinmez; puanlar yerel radyo grubu (oklar); teşekkür `role="status"`, hata `role="alert"`; hareket azaltmada yalnız solar |

### Grafik

"Board" dili (2026-11): her grafik `ChartCard` kuyusunda, lejant beyaz
karolarda; seri rengi yalnızca `--chart-1…6` (metin rengi değil), sıra
lejantla aynı. Animasyonlular görünür olunca çizilir, hareket azaltmada son
hal anında; verinin tamamı ekran okuyucuya `sr-only` tablo ya da liste.

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `chart-card.tsx` | Grafik kabı: etiket + değer + değişim + dönem; altta lejant karoları; `source`: kaynak/tazelik satırı ("Saatlik toplanır · 5 dk önce")| yok | Hayır | `section` + başlık; lejant `dl`; değişim "artış/düşüş" diye okunur |
| `stage-bars.tsx` | Huni aşamaları, iz üstünde tek renkli hap çubuk | `chart-card` | Hayır | `ol`; değer ve pay metinde, çubuk `aria-hidden` |
| `track-bar-chart.tsx` | Sıralı tek seri (ay, gün), iz üstünde sütun; `threshold` ile hedef çizgisi, aşan sütun `warning` | `chart-card` | Hayır | Görsel `aria-hidden`, veri `sr-only` tabloda; aşan satıra ", eşiği aştı" eklenir |
| `ring-chart.tsx` | 2-5 kategorinin iç içe halkası, ortada değer | yok | Hayır | `role="img"` + `title`; her yayın kendi `title`ı |
| `area-chart.tsx` | Sıralı eksende 1-2 seri, iki dönemi üst üste koymak; dikey imleç + balon; `bands` ile kalıcı işaretli dönemler (en iyi/zayıf ay) | `chart-card`, motion | Evet | Veri `sr-only` tabloda; çizim `aria-hidden`; odaklan + ←→ Home End, seçilen nokta canlı bölgede; bantlar tablo altı cümlede ve banda girince canlı bölgede |
| `gauge-chart.tsx` | Bütünün 2-4 parçası ya da tek doluluk (`max`); yarım daire, ortada büyük yüzde | `chart-card`, motion | Evet | `role="img"` + bütün parçaları sayan ad; her yayın `title`ı |
| `funnel-chart.tsx` | Daralan aşamalar (`curve`/`step`), tek renk; sütunda ad + değer, altında adım dönüşümü, kayıp izi | `chart-card`, motion | Evet | Aşamalar `sr-only` `ol` ("ilk aşamaya göre %30"); lejant `dl` |
| `heatmap.tsx` | Günlük bir sayının haftalar × günler ritmi, 5 basamak, Az ↔ Çok | motion | Evet | Aylık toplamlar `sr-only` tabloda; ızgara odaklanır, oklarla gün gün, canlı bölge |
| `radar-chart.tsx` | 5-8 ölçütte 1-2 profil | `chart-card`, motion | Evet | `sr-only` tablo (ölçüt × seri); noktaların `title`ı |
| `sankey-chart.tsx` | İki katmanlı akış (kaynak → hedef), sağda "Ad · %22", düğüm/akış yalıtma | `chart-card`, motion | Evet | Akışlar `sr-only` tabloda; etiketler `aria-pressed` buton; seçili akış canlı bölgede |
| `bar-list.tsx` | Uzun adlı 3-10 kalem sıralaması, satır arkasında dolgu; isteğe bağlı sıra no, logo, ikinci ölçü (pay) ve işaretli değişim (ok + "artış/düşüş") | `chart-card`, motion, lucide, `next/link` | Evet | `ol` + ad; dolgu `aria-hidden`; bağlantılı satır 44/36 px |
| `stage-flow.tsx` | Sürecin aşamaları yan yana sütunlar (kısa dolan çubuk, sayı, ad, pay) + aralarında kayıp; en büyük kayıp "En çok burada takılıyor". `stage-bars` satırları yerine kompakt | yok | Hayır | `ol` + ad; her adım sayı, pay ve önceki aşamadan eksik `sr-only` metinle; çubuklar `aria-hidden`; renk tek işaret değil |
| `line-chart.tsx` | Sıralı eksende 2-5 seriyi kıyaslamak; kesik tahmin, hedef çizgisi, lejant filtre | `chart-card`, `area-chart`, motion | Evet | Veri `sr-only` tabloda; lejant `aria-pressed` butonlar, son seri gizlenemez; ←→ Home End ile gezilir, seçim canlı bölgede |
| `combo-chart.tsx` | Birimi farklı iki ölçü: sütun hacmi (sol eksen) ve çizgi oranı (sağ eksen) | `chart-card`, `area-chart`, motion | Evet | Veri `sr-only` tabloda; eksen anahtarı biçimle de ayırt eder (kare / noktalı çizgi); ←→ Home End |
| `scatter-chart.tsx` | İki ölçünün ilişkisi; nokta boyu üçüncü ölçü (√ alan), renk kategori | `chart-card`, `line-chart`, motion | Evet | Veri `sr-only` tabloda; klavyede X sırasıyla gezilir; kategori filtresi `aria-pressed` |
| `activity-rings.tsx` | Her ölçü kendi hedefine göre tam tur; %100 aşılırsa ikinci tur | `chart-card`, motion | Evet | Çizim `aria-hidden`, aynı bilgi `ul` listede; liste kapalıysa çizim `role="img"` ve özet adı taşır |
| `stacked-bar-chart.tsx` | Bir toplamın neyden oluştuğu: günün/ayın sütunu serilerin yığılı hali; vurgulu sütun doygun, balon "44/gün" | `chart-card`, `@/lib/utils` | Evet | Sütunlar odaklanabilir butonlar (gezici tabindex, ← → Home End), adı seri değerlerini ve toplamı söyler; ayrı tablo yok; hareket azaltmada geçişler anında |
| `path-graph.tsx` | Bağımlılığı olan 6-15 işin aşama sütunlarında kritik yolu: teslimi belirleyen zincir kalın `danger`, boşluklu bağlantı ince; solda Bugün, sağda hedef | yok | Hayır | Çizim `aria-hidden`; `sr-only` liste her işi "kritik yolda, engelli, şunlardan sonra" diye okur; tuval yatay kayar, odaklanabilir bölge; sabit düzen (hidrasyon farkı yok) |
| `tick-meter.tsx` | Birimi sayılabilen işin gidişatı (tahmin / harcanan, biten görev): dolu, aşan (`danger`) ve planlanan (çizgili) çentikler, isteğe eşik işaretçisi | yok | Hayır | `role="meter"` + `aria-valuetext`; aşım rengin yanında görünen metin ve okunan cümleyle söylenir |
| `region-map.tsx` | Bölgeye göre dağılım (kayıp, arıza yoğunluğu, şube cirosu) şematik SVG haritada: değer ölçeği ya da açık durum tonu, balon, seçilebilir bölge; gerçek coğrafya değil, çağıran poligonları verir | yok | Evet | Bölge `role="button"` (`onSelect` varsa) ya da `img` + ad, Enter/Boşluk seçer, odak halkası; asıl veri `sr-only` tabloda; renk tek işaret değil (balon, tablo, eşik aşan bölgeye çizgili kenar) |
| `forecast-chart.tsx` | Tek ölçünün geçmişi ve iki geleceği (marj, ciro, kapasite): gerçekleşen çizgi bugünden sonra "mevcut yol" ve "değişikliklerle yol"a ayrılır; olası aralık bandı, hedef çizgisi; Y ekseni sıfırdan başlamaz | `area-chart`, motion | Evet | Fare, dokunma, klavye (← → Home End), seçilen ay canlı bölgede; asıl veri `sr-only` tabloda; yollar renk ve nokta biçimiyle ayrışır (dolu, içi boş, yeşil); hareket azaltmada çizim anında |
| `candlestick-chart.tsx` | Dönemin İÇİNDEKİ hareket de önemliyse (fiyat, kur, gün içi aralık): AYDK mumları, yükselen içi boş / düşen dolu; altta hacim şeridi, son kapanışta kesik çizgi + eksen etiketi, artı imleç, üstte tarih ve A-Y-D-K okuma satırı; eksen sıfırdan başlamaz (`priceTicks`). Yalnız gidişat için `line-chart` | yok | Evet | Çizim `aria-hidden`; dönem özeti + bütün mumlar `sr-only` özet ve tabloda; odaklan + ← → Home End Esc, seçilen mum canlı bölgede; yön renk + dolu/boş gövdeyle |
| `treemap-chart.tsx` | 6-20 kalemli dağılımda "en büyük parçalar hangileri, kuyruk ne kadar": alanı değerle orantılı karolar (squarified düzen, `squarify`), karoda ad + değer + pay (sığdıkça), küçük dilimler "Diğer"de (`minShare`), veri değişince karolar `transform` ile kayar. Kesin kıyas için `bar-list` | `chart-card` | Evet | Harita gerçek `ul`; her karo adlı buton ("Görseller, 38,4 GB, pay %33"), Tab ile büyükten küçüğe; odak/fare ayrıntı balonu, Esc kapatır; metin seri yıkaması üstünde `text-strong` |
| `waterfall-chart.tsx` | Bir tutarın başından sonuna nasıl geldiği (gelir köprüsü, bütçe sapması): geniş yerde bağlı sütunlar, dar yerde tam genişlik satırlar; bitiş hesaplanır, 3-8 adım. Birikmeyen kalemde `bar-list` | `motion/react` | Evet | `ol`; "artış / düşüş" sözle, işaretle ve renkle; eksen sıfırdan, `from` ile kırpılırsa altında yazar |
| `waffle-chart.tsx` | 2-6 parçalı tek bütün, 100 karede: küçük pay sayılarak görülür; kareler en büyük kalan yöntemiyle hep 100. Birkaç bütün yan yana `stacked-bar-chart` | `chart-card` | Evet | Tek `role="img"` adı bütün payları söyler; lejant butonları `aria-pressed`, Escape bırakır |
| `data-landscape.tsx` | Sayfanın tek büyük sahnesi: gerçek seriler arka arkaya sırt olur, öndeki bir iki sırt konu, aralarındaki toprak fark; gökte başlık (`children`), ucunda değer etiketi. Kesin okuma `area-chart` | `@/lib/utils` | Hayır | Çizim tek `role="img"`, adı `summary`; etiketler gerçek metin, kendi zemininde; hareket yok |
| `metric-tabs.tsx` | 2-4 büyük sayı, altta basılanın grafiği; telefonda 2 × 2. Grafiksiz sayılar `stat-strip`, tek gösterge `chart-card` | `sparkline`, `motion/react` | Evet | Gerçek `tablist`: ← → Home End, seçim odağı izler; değişim "artış / düşüş" sözüyle |
| `budget-bars.tsx` | Harcanan ile ayrılan, kalem kalem: bütçeler tek dikey çizgide buluşur, geçen aşmıştır. Tek kota `meter`, bütçesiz sıralama `bar-list` | yok | Hayır | `ul`; "₺8.700 aştı" sözle, aşan bölüm kırmızı ve çizgili |

### Form Girişleri

Hepsi `label` / `hint` / `error` alır ve şablonun `Field.tsx` düzenini
kullanır (aynı etiket, yardım, hata ve `aria-describedby` bağı).

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `slider.tsx` | Aralıkta yaklaşık değer; tek tutamak ya da aralık | Base UI | Evet | Gizli `input type="range"`; aralıkta tutamak adları ve `aria-valuetext` Türkçe; balon `aria-hidden` |
| `number-field.tsx` | Kesin küçük sayı (adet, kişi), tr-TR biçim | Base UI, lucide | Evet | Ok/Shift ile ×10; butonlar "Azalt / Artır"; sınırda buton devre dışı |
| `money-field.tsx` | Para tutarı girişi: yazarken binlik ayraç, eşit genişlikte hazır tutarlar, ₺/€; dışarı sayı çıkar; `size="lg"` ekranın tek işi tutarsa. Adet `number-field`, gösterim `money` | `input` | Evet | İmleç yerinde kalır; ↑↓ bir, Shift ile on adım; sınır aşımı engellenmez, sözle söylenir; hazır tutar `aria-pressed` |
| `phone-field.tsx` | Telefon numarası: ülke kodu, yazdıkça gruplama, E.164 çıktı; baştaki 0 ve yapıştırılan +90 ayıklanır, hane tamamlanınca onay işareti. Kısa kod ve dahili `input` | `input`, lucide | Evet | Ülke seçici gerçek `select`; eksik hane alandan çıkınca söylenir; `autocomplete="tel"` |
| `input-otp.tsx` | Sabit uzunlukta tek kullanımlık kod | Base UI | Evet | `autocomplete="one-time-code"`, tek sekme durağı, kutu adları "Hane N / 6" |
| `textarea.tsx` | Çok satırlı metin, içeriğe göre büyür | yok | Evet | Sayaç alana bağlı; eşikte sabit cümleli canlı bölge |
| `mention-textarea.tsx` | Metin içinde kişi anma: "@" ya da kutudaki buton imlecin altında öneri açar; `footer` gönder yuvası; değer düz metin, kimlikler ayrıca; `MentionText` kaydı aynı işaretle gösterir. Çevrede metin yoksa `combobox` | yok | Evet | ↑↓, Enter/Tab, Escape; `aria-activedescendant`, odak alanda kalır; Backspace adı bütün siler; öneri sayısı duyurulur |
| `tag-input.tsx` | Serbest ya da önerili çoklu etiket | motion, lucide | Evet | Combobox + listbox, `aria-activedescendant`; ekleme ve silme canlı bölgede |
| `color-picker.tsx` | Kullanıcının kendi rengi (etiket, kategori) | yok | Evet | İki `role="slider"`: alan ve ton; hex alanı; `aria-pressed` hazır renkler |
| `date-calendar.tsx` | Satır içi ay takvimi; tek gün ya da aralık; `markedDates` ile etkinlik noktaları | motion, lucide | Evet | WAI-ARIA grid; oklar, Home/End, PageUp/PageDown (+Shift); `aria-current="date"` |
| `date-picker.tsx` | Formda tarih alanı + açılır takvim | `date-calendar`, `popover` | Evet | Tetikleyicinin adı "etiket + değer"; açılınca odak seçili güne, kapanınca tetikleyiciye |
| `date-range-presets.tsx` | Liste/rapor filtresinde hazır aralıklar (Son 7/30 Gün, Tümü) + aynı kutuda özel aralık takvimi; `rangeOf()` ile filtreleme | `date-calendar`, `popover`, lucide | Evet | Tetikleyici adı "etiket + değer"; hazır aralıklar radyo grubu (oklar); bitiş günü seçilince kapanır, odak tetikleyiciye |
| `time-field.tsx` | 24 saatlik SS:DD | lucide | Evet | İki `role="spinbutton"`; ok, PageUp/PageDown, rakamla yazınca ilerler |
| `time-scrubber.tsx` | Günün akışında bir an (özet saati, hatırlatma); cetvel sürüklenir | yok | Evet | `role="slider"`, ← → dilim, PageUp/Down saat, Home/End; değer metni "09.30"; tekerlek ve dokunmatik |
| `signature-pad.tsx` | Teslim tutanağı, sözleşme onayı; çizerek ya da yazarak imza | lucide | Evet | Çizim işaretçi ister: "Yazarak" yolu klavyeyle aynı işi yapar; değer SVG (`currentColor`), tema değişince yeniden çizilir |
| `wheel-picker.tsx` | Telefon tarzı tekerlek: kısa, sıralı listeden tek değer (gün · ay · yıl, saat · dakika, kişi sayısı); `scroll-snap` sütunu yerel momentumla kayar, ortadaki satır seçili; `WheelPickerGroup` sütunları tek kuyuda dizer. Klavyeyle yazılan saat `time-field`, hisle ayarlanan sürekli değer `dial` | yok | Evet | `role="listbox"` + `aria-activedescendant` (adlı seçenek ve devre dışı satır için; `spinbutton` değil); Yukarı/Aşağı, PageUp/PageDown, Home/End, harfle atlama (`tr-TR`); devre dışı satır atlanır; satır 44 px; tambur hareket azaltmada düz |
| `multi-select.tsx` | Kapalı listeden aranabilir çoklu seçim (bölgeler, kanallar, ekip üyeleri): tetikleyicide kaldırılabilir çipler (fazlası "+N"), panelde arama, gruplu ve onay işaretli satırlar, "Tümünü Temizle". Serbest giriş `tag-input`, tek seçim `combobox` | lucide | Evet | Arama `role="combobox"` + `aria-activedescendant`, liste `aria-multiselectable` listbox, gruplar adlı; oklar, Home/End, Enter seçer/kaldırır, boş aramada Backspace son seçimi siler, Escape kapatır ve odak tetikleyiciye döner; değişiklik canlı bölgede; Base UI yok |

| `tick-ruler.tsx` | Sürekli değerde "aşağı yukarı şurası": saat, süre, sıcaklık; kayan cetvel, ortada sabit gösterge | `digit-roll`, motion | Evet | `role="slider"` + `aria-valuetext`; oklar, PageUp/PageDown büyük çentik, Home/End; klavyede değer hemen kesinleşir; yatay tekerlek, dikey kaydırma sayfada (`pan-y`) |
| `input.tsx` | Tek satır metin; ikon, önek/sonek (₺, .com), temizle, şifre göster/gizle; sm/md/lg | lucide | Evet | Field düzeni (etiket, `aria-describedby`, `aria-invalid`); göster/gizle `aria-pressed` + sabit ad; temizle odağı alana geri verir; dokunmatikte 44 px |
| `search-field.tsx` | Liste filtreleme, site araması: gecikmeli `onSearch`, yükleniyor, "/" ya da ⌘K; `normalizeTr`/`matchesTr`/`HighlightMatch` | `kbd`, `spinner`, lucide | Evet | `type="search"`, `aria-keyshortcuts`; "Aranıyor" ve "N sonuç" sabit canlı bölgede; Escape önce temizler, sonra odağı bırakır |
| `rating.tsx` | `Rating` gösterim (yarım yıldız) · `RatingInput` giriş (isteğe bağlı yarım adım) | lucide | Evet | Gösterim tek `role="img"`; giriş `radiogroup` + görünmez yerel radyolar (oklar, `required`, JS'siz gönderim) |
| `password-field.tsx` | Yeni şifre (kayıt, sıfırlama, ayarlar): yazdıkça kural listesi ve dilimli güç çubuğu; `rules` ile özelleşir (scrolltide.co) | `input`, lucide | Evet | Liste alanın `aria-describedby`ında, maddede gizli "karşılandı"; güç sözcükle de yazılır; canlı bölge yalnız sayı değişince; yapıştırma serbest |
| `option-cards.tsx` | Birbirini dışlayan 2-5 yoldan biri, her yolun sonucu kartta yazılı; Önerilen rozeti, kilitli seçenek gerekçesiyle (çözüm yolu, ret nedeni, plan) | lucide | Evet | Gerçek radyo grubu: `fieldset` + `legend`, ok tuşları tarayıcıdan; kilitli radyo `disabled`, neden `aria-describedby` ile okunur; seçili kart koyu çerçeve + dolu nokta |
| `choice-chips.tsx` | Listeden birden çok etiket (bina sistemleri, ilgi alanı): seçili çip koyu + ✓, isteğe `max`; `FilterChip` süzer, bu alan formdur | lucide | Evet | `role="group"` + başlık; `aria-pressed` butonlar; "4 seçildi" canlı; sınır dolunca nedeni yazılı, kalanlar `disabled`; 44/36 px |
| `lever-card.tsx` | Senaryo kaldıracı: anahtar, büyük etki değeri ("+1,5 puan"), hedef açığının kapanan payı; `LeverGrid` dört karolu satır; `ForecastChart` ile birlikte | `switch` | Evet | Anahtarın adı başlık, açıklaması etki değeri; çubuk `role="meter"` + `aria-valuetext`; kapalı/açık hem renk hem çizgili/dolu çubuk; `headingLevel` |

### Verimlilik

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `kanban-board.tsx` | Kolonlu iş panosu: sürükle-bırak, WIP sınırı, etiket, sorumlu, son tarih; `onCardOpen` ile tık / Enter kartı açar | motion (`domMax`), lucide, `badge`, `avatar` | Evet | Klavye: Boşluk tut, ↑↓ sıra, ←→ kolon, Boşluk bırak, Escape geri al; her adım `aria-live`; dokunmada tutamaktan |
| `week-calendar.tsx` | Haftalık ajanda: saat ızgarası, çakışanlar yan yana, şu an çizgisi; telefonda gün gün liste; `variant="card"`: ikonlu gri kart, katılımcı, Katıl butonu, büyük gün numarası, saat dilimi, Tüm Gün satırı, `weekdaysOnly` | lucide | Evet | Gün başına `role="group"` + başlık, etkinlikler `ol`; gün hapları `aria-pressed` |
| `task-list.tsx` | Görev listesi: onay, öncelik, son tarih, alt görevler, tamamlananları gizle, satır içi ekleme | `checkbox`, motion, lucide | Evet | Kısmi alt görevde `indeterminate`; açma butonu `aria-expanded` + "2 / 4"; ekleme ve işaretleme canlı bölgede |
| `phase-checklist.tsx` | Bağımlılıkla açılan aşamalı işler (işe başlama, kurulum, süreç): düğüm çizelgesi, "1/3" sayaç, Kilitli ("↳ Bekliyor: X" / "Açılış: 28 Kas") → Hazır → Tamamlandı; biten aşama katlanır, sıradaki açılır; `autoplay` tanıtım | `status-icon`, `digit-roll`, lucide | Evet | Aşama başlığı `aria-expanded`, işler `list`/`listitem` + gizli durum metni; tamamlama canlı bölgede ("X tamamlandı, 2/3"); kapalı aşama `inert`; autoplay'de Durdur/Oynat (`aria-pressed`), hareket azaltmada otomatik oynatma yok |
| `sortable-list.tsx` | Sırası kullanıcının kararı olan kısa liste (pano bölümleri, onay adımları, menü öğeleri): tutamaçtan sürükle, komşular yayla yer açar; kontrollü/kontrolsüz, `renderItem`, isteğe bağlı "Geri Al" | motion (`domMax`), lucide | Evet | `<ol>`; tutamaç gerçek buton ("Sırala: Rapor", tutuluyken `aria-pressed`), ipucu `aria-describedby`; Boşluk tutar/bırakır, ↑↓ Home End taşır, Esc eski sıraya döndürür; her adım `aria-live`da ("Rapor, 2. sıraya taşındı"); tutamaç 44 px; reduced-motion'da satır kaymaz, yerine geçer |

### Hareket ve Doku

secki.dev turu (2026-11-06). Her hareket bir şey söyler (çalışıyor,
değişti, burası önemli) ve hareket azaltmada durur; renk yalnız token'dan,
ışık ve desen tek renk ailesinde.

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `border-beam.tsx` | Çalışan kartın çerçevesinde dolaşan ışık: yazan asistan, süren içe aktarma | yok | Hayır | Süs: durum metni çağıranda (`aria-busy`); hareket azaltmada durağan çerçeve |
| `slot-text.tsx` | Değişen etiketin harfleri yerine yuvarlanır ("Kaydet" → "Kaydedildi"); değişmeyen harf yerinde | motion | Evet | Tam metin `sr-only`, harfler `aria-hidden`; `live` ile `role="status"`; ilk çizim durağan |
| `scramble-text.tsx` | Kısa display metni rastgele karakterlerden çözülerek gelir; tek sefer | motion (`useInView`) | Evet | Gerçek metin `sr-only`, karışan katman `aria-hidden`; hover tetiği odakta da çalışır |
| `animated-icon.tsx` | Butonun üzerine gelince ikon anlamına uygun hareket eder (zil, ok, yenile) | lucide | Hayır | İkon `aria-hidden`; hover yalnız ince işaretçide, odakta da oynar; hareket azaltmada durur |
| `morph-icon.tsx` | Aynı butonun iki hali (menü ↔ kapat, artı ↔ eksi, oynat ↔ duraklat) | motion | Evet | İkon `aria-hidden`; hal bilgisi butonun adında ya da `aria-expanded`/`aria-pressed`ında |
| `pixel-loader.tsx` | Kart düzeyinde bekleme, nokta matrisinde desen (dalga, sarmal, nabız, yılan, yağmur) | yok | Hayır | `role="status"` + gizli etiket; nokta hiç kaybolmaz; hareket azaltmada durağan dama |
| `terminal.tsx` | Tanıtım ve belgede kurulum akışı: komut yazılır, çıktı satır satır gelir | `copy-button`, motion, lucide | Evet | Döküm `sr-only` listede tek seferde; canlandırılan katman `aria-hidden`; döngü yok, "Yeniden Oynat" |
| `dial.tsx` | Kontrol panelinde sürekli değer (sıcaklık, ses, oran); 270° kadran | `digit-roll` | Evet | `role="slider"`, oklar, PageUp/PageDown, Home/End, `aria-valuetext` birimle; tekerlek yalnız odakta |
| `book-cover.tsx` | Rehber, e-kitap, kaynak kütüphanesi; üç boyutlu kitap okura döner | yok | Hayır | `href` ile tek bağlantı, adı başlıktan; hareket azaltmada dönmez |
| `pattern-bg.tsx` | Bölüm zemini: ızgara, nokta, çizgi, doku + solma + ışık; 35 hazır birleşim (`PATTERN_PRESETS`) | yok | Hayır | `aria-hidden`, `pointer-events: none`; ışık metnin arkasında, kontrast en yoğun yerde ölçülür |
| `halftone-image.tsx` | Fotoğrafı token renginde nokta, kare ya da ASCII ızgarasına çevirir | motion (`useReducedMotion`) | Evet | Tuval `role="img"` + `alt` zorunlu; imleç etkisi yalnız ince işaretçide, hareket azaltmada yok |
| `mark-annotate.tsx` | Kalemle çizilmiş vurgu: altı çizgi, fosforlu kalem, daire, kutu, üstü çizili | motion (`useInView`) | Evet | İşaret `aria-hidden`; anlam taşıyorsa metinle de (`<s>`); hareket azaltmada doğrudan çizili |
| `expandable-card.tsx` | Kart yerinden büyüyüp pencereye döner; görsel ve başlık akar | motion (`domMax`), lucide, `react-dom` | Evet | `role="dialog"` + `aria-modal`; odak Kapat'a, Tab içeride, Escape ve zemin kapatır, odak karta döner |
| `scroll-focus.tsx` | Portfolyo akışında büyük medya kartı ya da vaka bölüm başlığı (`variant="title"`): kaydırdıkça buğudan netleşir (.34→1, 8px→0, 18px→0) | yok | Hayır | İçerik DOM'da hep tam; desteksiz tarayıcıda ve hareket azaltmada düz görünür; kahramana ve gövde metnine verilmez |
| `magnetic.tsx` | Sayfanın TEK asıl eylem butonunu imlece doğru birkaç piksel çeken sarmalayıcı (`strength`, varsayılan 6 px); birden çok öğeye konmaz | motion | Evet | Rol, ad ve sekme durağı eklemez; odak halkası ve 44 px içteki butonun; yalnız `(hover: hover) and (pointer: fine)` + hareket açıkken, aksi halde düz `span`; yalnız `transform`, düzen kaymaz |
| `tilt-card.tsx` | Vitrin değeri taşıyan tek ya da birkaç kart (plan, üyelik, öne çıkan çalışma): imleci izleyen 3B eğim (varsayılan 6°, en çok 8°) + imlecin altında yumuşak parlama; uzun metin ve form kartında değil | motion | Evet | Rol ve odak eklemez; parlama `aria-hidden` + `pointer-events-none`, içerik tıklanır kalır; yalnız `(hover: hover) and (pointer: fine)` + hareket açıkken, aksi halde düz `div`; klavye odağında eğilmez |
| `burst.tsx` | Kutlama parçacıkları, yalnız gerçek başarı anında ve sayfa başına tek yerde (ödeme tamam, hedefe ulaşıldı): `burst(options?)` bir noktadan ya da öğeden konfeti atar, `<ClickBurst>` tıklanan noktadan yıldız/nokta serper; tek `canvas` yalnız parçalar düşerken DOM'da | yok | Evet | Hareket azaltmada hiç çizmez (tuval oluşmaz); tuval `aria-hidden` + `pointer-events: none`; renkler token'dan (`--color-chart-*`, `--color-primary`); sarmalayıcı tıklamayı yutmaz, rol ve odak eklemez |
| `step-flow.tsx` | Kurulum ve karşılama ekranının kabuğu ve geçiş motoru: solda adım, sağda gri önizleme, altta sabit çubuk (`StepLayout`); birincil eylem işini beklerken spinner (100 / 500), bütün bölgeler 176 ms'de buğulanıp gider, yeni adım 320 ms'de 50 ms kademeyle (en çok 6) buğudan çıkar, başlık yerinde çapraz geçer (`StepFlow`, `StepFrame`, `StepItem`, `StepHeading`, `StepCard`, `StepAction`, `StepBack`, `useStepFlow`) | `spinner`, `use-delayed-flag`, motion, lucide | Evet | Adım değişince görünmez bölge "Adım X / Y" der; odak yeni başlığa (`tabIndex={-1}`), kendi kendine oynarken çalınmaz; çıkan katman `inert` + `aria-hidden`; bekleyen buton `aria-busy`, adı solarken kalır; hareket azaltmada yalnız opaklık; telefonda önizleme içeriğin altına, çubuk alta yapışık |
| `success-bloom.tsx` | Gerçek başarı anının yeşil dalgası (bağlantı ilk kez kopyalandı, rezervasyon geldi): `bloom({ origin, ripple })` ya da `useSuccessBloom(ref)`; halka 650 ms ekranı aşar, verilen kap 380 ms bükülür (SVG süzgeç, ölçek 0 → 22 → 0), noktalar dağılır, kenar tonu 1,2 sn'de söner | `burst` | Evet | Katmanlar `aria-hidden` + `pointer-events: none`; hareket azaltmada hiçbir şey çizilmez; zayıf cihazda bükülme atlanır; aynı kaynaktan 0,9 sn içinde ikinci dalga yok; renk `--success`; başarıyı butonun yüzü ve canlı bölge söyler |

### Tanıtım

Ribbon, Offscreen, Scrolltide, Kasım 21 ve Manzara turları (meetribbon.app, offscreen.wtf, scrolltide.co; 2026-11-07/11; tanıtım sitesi ve panel görselleri, 2026-11-21; ürünü manzarada sergileyen tanıtım görselleri, 2026-11-28). Görsel zeminli kahraman, sayfada
denenen ürün maketi, kişiliği olan küçük dokunuşlar. Hepsi tanıtım sayfası
içindir; uygulama ekranına ve forma taşıma. Canlı örnek: Pusula → Tanıtım
Sayfası hikayesi.

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `liquid-glass.tsx` | Fotoğraf/çizim üstündeki tek birincil eylem; cam künye (`LiquidGlass`, `LiquidGlassLink`, `LiquidGlassButton`) | yok | Hayır | Katmanlar `aria-hidden`; bükülme yalnız Chromium, öteki tarayıcıda buğu kalır; şeffaflık azaltmada opak; `media` tonunda kontrastı zeminde ölç |
| `blur-in.tsx` | Kahraman başlığı sözcük sözcük buğudan netleşir; `<em>` tek parça (serif vurgu) | yok | Hayır | CSS animasyonu: JS ve hidrasyon beklemez (LCP); okunan kopya `sr-only` bütün halinde; hareket azaltmada doğrudan net |
| `hand-callout.tsx` | El yazısı not + çizilerek gelen ok; demoda ilk dokunulacak yeri gösterir | motion (`useInView`), `--font-hand-face` | Evet | Varsayılan `aria-hidden` (bilgi metinde de olmalı); `onClick` ile adı notun kendisi olan buton |
| `app-window.tsx` | Ürünü ekran görüntüsü yerine token'la çizilmiş pencerelerle anlat; `WindowStrip` şerit | yok | Hayır | Pencere butonları süs; sahne `role="img"` + tek cümle ya da `aria-hidden`; renkler durum token'larından |
| `dock.tsx` | Maketin uygulama rafı: üzerine gelince yükselen ikonlar, komşular da biraz | yok | Hayır | `onSelect` yoksa süs; varsa `toolbar` + adlı butonlar, açık olan adında; büyüme yalnız ince işaretçide |
| `docking-nav.tsx` | Görsel kahramanlı sayfada menü: boşluklu hap, kaydırınca üst kenara oturur | motion, lucide | Evet | `nav` + ad; telefonda `aria-expanded` panel, Esc kapatır ve odak butona döner, Tab ile çıkınca kapanır |
| `corner-mascot.tsx` | Kişiliği olan tanıtım sayfasında köşe maskotu: göz takibi, göz kırpma, balon | motion | Evet | Buton adlı; balon `role="status"`; göz takibi ve kırpma hareket azaltmada ve dokunmatikte yok |
| `trust-line.tsx` | Birincil eylemin altında en çok üç güvence ("Kart gerekmez · 2 dakikada kurulum") | lucide | Hayır | Ayraç `aria-hidden`, yerine görünmez virgül; `media` tonu görsel zemin üstü |
| `wallpaper.tsx` | 12 illüstrasyon duvar kağıdı (SVG; gün batımı, altın saat, lagün, şafak dağları, kutup ışığı, ipek, gece ağı, kağıt katmanları, sulu boya vadi, çayır, bulut denizi, zirvede akşam); maket arkası ya da `downloadWallpaper()` ile PNG (2880×1800, 1290×2796). Renk seti elle seçilmiş (`token-ok-file`) | yok | Hayır | `aria-hidden` süs; hareket yok; sabit tohum, sunucu = istemci |
| `drift-columns.tsx` | Galeri/portfolyo kahramanında zıt yönde sonsuz süzülen görsel sütunları (offscreen.wtf) | yok | Hayır | İkinci kopya `aria-hidden` + `inert`; üzerine gelme/odak durdurur; hareket azaltmada durur ve kaydırılır |
| `notice-deck.tsx` | Köşede üst üste duyuru kartları, kendiliğinden döner, "2/3" sayaç (sürüm notu, etkinlik) | motion (`useReducedMotion`), lucide | Evet | `region` + ad; arkadakiler `aria-hidden`; dönüş duyurulmaz, durdurulabilir; sayaç butonu elle geçirir |
| `mesh-gradient.tsx` | Kahraman ve kapanış eyleminin arkasında yavaş süzülen renk zemini; `primary`/`neutral` ton, `soft`/`vivid` yoğunluk, `grain` ya da `halftone` doku, `scrim` örtü (scrolltide.co) | yok | Evet | Katman `aria-hidden`; yalnız `transform`, görünümden çıkınca durur, hareket azaltmada hiç oynamaz; kontrastı lekenin en yoğun yerinde ölç |
| `connection-hero.tsx` | Entegrasyon bağlama penceresinin tepesi: iki uygulama karosu + bağlantı durumunu söyleyen üç nokta, arkada renk zemini | `mesh-gradient` | Evet | `role="img"` + tam cümle ("Pusula ile Kargo, bağlanıyor"); noktalar `aria-hidden`; hareket azaltmada sıralı yanma yok |
| `dissolve.tsx` | Onaylanmış kaldırmada öğe tanecik tanecik dağılır (sessize alınan bildirim, arşivlenen satır); `dissolveOut(el)` / `useDissolve()` | yok | Evet | Görsel eşlik; sonucu çağıran canlı bölgede söyler; hareket azaltmada 150 ms solma; filtre desteklenmezse solma |
| `morph-nav.tsx` | Zengin alt menülü tanıtım sitesi menüsü: tek kabuk paneller arasında esner, içerik buğulanarak geçer, vurgu karosu kayar; `MorphNavGrid` hazır panel (scrolltide.co) | lucide, motion (`useReducedMotion`) | Evet | Menü rolü yok: `nav` + `aria-expanded`/`aria-controls`; ↓ panele, Esc kapatır ve odak başlığa; kapalı panel `inert`; telefonda gruplar alt alta |
| `arc-carousel.tsx` | Portfolyo, ekip, koleksiyon: kartlar çember yayına dizilir, ortadaki öne çıkar; altında ad, künye, bağlantı (scrolltide.co) | lucide, motion (`useReducedMotion`) | Evet | `region` + `aria-roledescription`; ←/→, Home/End, sürükleme, oklar; değişim "3 / 9: Ad" diye okunur; tekerlek dinlenmez, kendiliğinden dönmez |
| `tone-text.tsx` | İki tonlu başlık: güçlü + soluk bölüm (`ToneText.Soft`), soldan sağa solan `fade`, tek serif italik `<em>`; hero ve manifesto | yok | Hayır | Metin bölünmez, tek cümle okunur; solma `currentColor`'dan, kırpma yoksa düz renk; soluk bölüm yalnız ≥ 24 px |
| `corner-label.tsx` | Köşe ayraçlı mono eyebrow ("BİRLEŞİK ZEKÂ KATMANI"); görsel zeminli tanıtımda, sayfada en çok iki | yok | Hayır | Ayraçlar `aria-hidden`; büyük harf CSS `uppercase`, `lang="tr"` ile İ/I doğru; `tone="media"` görsel üstü |
| `float-cards.tsx` | Kahraman başlığı çevresinde döndürülmüş, kenara taşan süzülen kartlar: `FloatCards` + `FloatCard` | yok | Hayır | Kartlar `aria-hidden`, `pointer-events: none`, `md` altında gizli; süzülme hareket azaltmada durur; bilgi başka yerde de olmalı |
| `focus-stack.tsx` | Dikey odak yığını: ortadaki net, uzaktakiler küçülür, solar, bulanıklaşır; kendiliğinden döner | motion (`useReducedMotion`) | Evet | `region` + ad; ↑↓ Home End, tıkla odağa al; hover/odak/tuş dönüşü durdurur, hareket azaltmada dönmez; dönüş duyurulmaz, görünmeyenler `aria-hidden` |
| `feature-tile.tsx` | Bento özellik bölümü: başlık + tek cümle + altta kırpılan sahne; `light`/`dark`/`brand`/`sky`; `GlassFrame` cam çerçeveli sahne kartı, `BentoGrid` 2/3 + 3/2 | lucide | Hayır | `href` varsa karo tek bağlantı (başlık karoyu kaplar); sahne süs, `aria-hidden`; koyu/marka tonunda `text-on-brand` AA |
| `story-card.tsx` | Müşteri hikayesi bölümü: logo + alıntı + kişi ya da büyük sonuç rakamı; `photo`/`plain`/`stat`; `StoryGrid` 3/2 + 2/3; uydurma söz ve rakam yok, `sample` ile "ÖRNEK" künyesi | lucide | Hayır | `article` > `figure`/`blockquote`/`figcaption`; tek bağlantı (hap ya da ok butonu karoyu kaplar); fotoğraf üstünde koyu örtü ile AA |
| `step-rail.tsx` | Tanıtımda "nasıl çalışır": ikonlu yuvarlak karolar, kalın hap çizgi, tamamlanan kısım vurgu renginde dolu; kaydırdıkça çizgi dolar. Form akışı için `stepper` | yok | Hayır | `ol` + `aria-current="step"`; tamam adım görünmez "Tamamlandı"; dolum CSS `animation-timeline`, hareket azaltmada ve desteksiz tarayıcıda doğrudan dolu; `tone="dark"` ters yüzeyde |
| `stat-strip.tsx` | 3-4 büyük sayı + etiket + ince ayraç, telefonda 2×2; doğrulanamayan sayı yazılmaz, örnek veri künyeli | yok | Hayır | `dl`: DOM sırası etiket-değer, görsel sıra ters; sayı düz metin |
| `horizon-scene.tsx` | Kahramanda ürün çerçevesi arkada kısmen görünür, önüne manzara biner ve sayfa zeminine solar; `peek`, `fade` | yok | Hayır | Çerçeve ve manzara `aria-hidden` süs; solma `mask-image`, sabit renk yok; telefonda sahne alçalır |
| `art-mat.tsx` | Sergi paspartusu: ürün penceresi boyalı katman (`strata`), kareli kağıt (`grid`), sulu boya gök (`wash`) ya da piksel süzülmüş renk akışı (`smear`) zeminde; yırtık kenar, `crop` alttan kırpar, `scrollInset` bant → kart daralır | motion | Evet | Doku SVG `aria-hidden`, içerik normal akışta; renkler token `color-mix`; daralma yalnız `transform`, hareket azaltmada durağan |
| `section-heading.tsx` | Bölüm başlığı: kesik çizgili mono künye (`Eyebrow`) + güçlü iddia / soluk bağlam iki satır + yanda açıklama (`stack`, `split`, `center`) | yok | Hayır | Tek başlık öğesi, iki satır tek cümle okunur; künye `tr-TR` büyük harf; soluk satır yalnız büyük puntoda |
| `step-tabs.tsx` | "Nasıl çalışır" yatay adım şeridi: seçili adım tam renk, diğerleri soluk, altında adımın sahnesi; isteğe bağlı kendiliğinden ilerler | motion, lucide | Evet | WAI-ARIA tabs (←→ Home End); Durdur butonu (WCAG 2.2.2), üstüne gelince/odakta/görünüm dışında durur; hareket azaltmada ilerleme yok |
| `feature-list.tsx` | Özellik listesi: renkli çizgi ikon + başlık + soluk açıklama, kıl çizgili satırlar; sergilenen görselin yanında | yok | Hayır | `ul` + başlık düzeyi (`headingLevel`); renk yalnız ikonda, anlam metinde |
| `head-mark.tsx` | Başlık içinde tek işaret: `tile` (satır boyu ikon karesi), `highlight` (açılışta çekilen kalem şeridi), `dotted` (varlık adının noktalı alt çizgisi) | yok | Hayır | İkon `aria-hidden`, başlık işaretsiz tam okunur; kalem şeridi hareket azaltmada baştan çizili |
| `orb.tsx` | Küre: renkleri dönen parlak cam küre (`swirl`, yer gölgeli) ya da meridyenleri dönen noktalı dünya (`globe`); `OrbCarousel` ortadaki net, yandakiler bulanık ve kesik | motion | Evet | Süs `aria-hidden`, anlam taşıyorsa `label` → `role="img"`; şeritte küre butonu + `aria-pressed`; hareket azaltmada durağan |
| `profile-intro.tsx` | Kişisel site, ekip ya da yazar sayfası, ürün kapağının sakin girişi: 64 px avatar, ad, "Güncellendi" tarihi, koyu hap eylem + anlamına göre oynayan ikon bağlantıları, biyografi yuvası | `animated-icon`, lucide | Evet | Ad `h1` (`titleAs`) ve hiç gizlenmez (açılış yalnız CSS); `<time dateTime>`; ikon bağlantısının adı `aria-label`, balon `aria-hidden` kopya; e-posta kopyalama sonucu `role="status"`, hata da söylenir; 44 px hedef |
| `glide-link.tsx` | Metin içi bağlantı; logo duvarı yerine altı çizili müşteri listesi; çizgi soldan süpürülür; `glideLinkClass` kendi Link'ine | yok | Hayır | Dinlenmede de çizgi var (renk tek işaret değil); dış bağlantıda `target`/`rel` + gizli "(yeni sekmede açılır)"; hareket azaltmada geçiş yok |
| `shot-card.tsx` | Portfolyo / vaka akışı kartı: gri kuyuda görsel, sessiz döngü video ya da bileşen sahnesi; başlık, açıklama, künye; `actions` yuvası, `onOpen` ile büyütme | lucide | Evet | `article` + başlık; video yalnız görünümdeyken oynar; hareket azaltmada posterde kalır, "Oynat/Duraklat" butonu çıkar; sahne butonunun adı "Aç: …" |
| `shot-grid.tsx` | 8+ iş: Akış (tek sütun) ↔ Masonry (en kısa sütuna), süzgeç, Karıştır; `useShotGrid` + `ShotGrid` + `ShotGridToolbar` | lucide, `scroll-hide-bar` | Evet | Çubuk `role="toolbar"`, ← → Home/End, tek Tab durağı; süzgeç yerel `<select>`; görünüm `aria-pressed`; sonuç sayısı canlı bölgede; boş sonuçta "Süzgeçleri Temizle" |
| `note-card.tsx` | Kısa not/gönderi akışı (Notlar sekmesi, değişiklik günlüğü): yazar, göreli zaman, kaynak ikonu, metin, oynat butonlu poster, yanıt/paylaş/beğeni; `NoteList`, `NoteMedia` | `avatar`, `like-button`, lucide | Evet | `<article>`, adı yazar + zaman (`aria-labelledby`), başlık düzeyi yok; `<time dateTime>`; eylem adları sayıyı söyler; liste `section` + ad |
| `demo-frame.tsx` | Lab kartı: canlı bileşen noktalı zeminli kuyuda, altında "**Kalın başlık.** soluk açıklama" künyesi + isteğe "Devamı"; sahne seçici yuvası | yok | Hayır | `figure` + `figcaption` (künye sahnenin adı); nokta zemini CSS süsü; "Devamı" `href` ile bağlantı, `onMore` ile buton |
| `query-demo.tsx` | Kahraman altında ürünün kendisi denenir: etiketli giriş + hazır ifade çipleri + Çalıştır; canlı istek satırı (`GET /yol?…`) anında güncellenir, örnek sonuçlar sırayla gelir. Sunucudan `request` şablonuyla (`"{input}"`, `"{preset}"`) (Manzara turu) | motion, lucide | Evet | Çipler yerel radyo (`fieldset` + `legend`); istek satırı `aria-live`, sonuç özeti `role="status"`; vurgu yalnız opaklık |
| `prompt-bar.tsx` | Niyet çubuğu: hap kutuda arama ikonu, giriş, isteğe seçim hapı, koyu gönder + çizilen vurgu yayı; altında aç/kapa kapsam çipleri (×/+). `onSubmit` yoksa yerel form | motion, lucide | Evet | `form role="search"`; kapsam çipleri `aria-pressed`; boşken gönder odağı girişe verir; telefonda gönder etiketi `sr-only` |
| `edge-blur.tsx` | Yatay şeridin kenarlarında kademeli buğu (3-4 `backdrop-filter` katmanı, maskeyle dilimli) + solma; `scrollable` ile kendisi kayan liste, kenar buğusu kaydırma konumuna göre | yok | Evet | Katmanlar `aria-hidden`, `pointer-events-none`; kaydırma bölgesi odaklanabilir `region`; desteksiz ve şeffaflık azaltmada yalnız solma |
| `offer-card.tsx` | Görsel kartı (konaklama, şehir, şablon galerisi): künye hapı, kaydet, alt örtü, başlık, puan ve meta çipleri, fiyat, tam genişlik açık hap; `OfferRow` yatay sıra | lucide | Evet | `article` + başlık düzeyi; kaydet `aria-pressed` ("Kaydet: <başlık>"); eylem adı bağlamlı; yakınlaşma yalnız ince işaretçide |
| `folder-card.tsx` | Her proje bir cam klasör: arka kapak, kağıtlar, buğulu ön kapak (başlık, kişi, durum hapı); üzerine gelince ön kapak geriye yatar, kağıtlar yükselir | yok | Hayır | `href` ile tek bağlantı; yoksa `role="img"` adı "başlık, alt metin" ya da `decorative`; hareket azaltmada durağan yükselmiş |
| `card-fan.tsx` | Bölüm başlığının yanında yelpaze kartlar (3-5): eğik deste, üzerine gelince açılır, kart öne çıkar; `interactive` ile seçilebilir | yok | Evet | Süs: `label` ile `role="img"`; etkileşimde `group` + butonlar, ←/→ Home/End, `aria-pressed`; hareket azaltmada açık durağan |
| `gloss-tile.tsx` | Parlak 3B ikon karosu (üstten açık dolgu, parlama, hale) ve `GlossArc`: karoları yay boyunca dizer, isteğe yavaş kayar; özellik kartı başı, uygulama tanıtımı | lucide | Hayır | Süs `aria-hidden`; `label` ile `role="img"`; kayma görünüm dışında çizilmez, hareket azaltmada durur |
| `device-frame.tsx` | Telefon çerçevesi (durum çubuğu, dinamik ada, ev çubuğu), içerik canlı bileşen; `DeviceRow` 2-3 telefon, ortadaki önde, telefonda yalnız o | lucide | Hayır | Çerçeve katmanları `aria-hidden`; `label` ile `figure` + gizli `figcaption`; süs sahnesinde içeriğe `inert` |
| `frame-rails.tsx` | Cetvel çizgili sayfa çerçevesi (iki yan ray, isteğe üst/alt çizgi, kesişimde artı) ve `RuledRow`/`RuledCell`: kıl çizgiyle bölünmüş araç/logo satırı | yok | Hayır | Raylar ve artılar `aria-hidden`; hücreler `ul role="list"`, etiket listenin adı; bağlantı hücresi ≥ 44 px |
| `site-footer.tsx` | Sitenin alt bilgisi: marka + tek cümle + sosyal, 3-4 bağlantı sütunu, telif ve emek satırı; isteğe kapanış cümlesi + iki eylem (`lead`), kesik çizgili ızgara (`ruled`), en altta sayfa zeminine solan tam genişlik sahne (`scene`) | yok | Hayır | `footer` > `nav aria-label`; sütun başlığı `headingLevel`, liste `aria-labelledby`; sosyal ikonun adı "X, yeni sekmede açılır", hedef 44 px; sahne `aria-hidden inert` |
| `ask-ai-row.tsx` | "X hakkında sor" + asistan bağlantıları: her biri ürün hakkında hazır soruyu (sitenin adresi kaynak) yeni sekmede açar; alt bilgi marka sütunu, SSS sonu | yok | Hayır | `ul aria-labelledby` etikete bağlı; bağlantı adı tam cümle ("Claude'da X hakkında sor, yeni sekmede açılır"); harf rozeti `aria-hidden`; hedef 44 px |
| `framed-hero.tsx` | Çerçeveli kahraman: ilk ekran sayfa kenarından içeride yuvarlak bir pencere; atmosferik zemin (ufuk, manzara, video), ortada hap menü, ortalı başlık, altta logo/kanıt şeridi | yok | Hayır | Zemin `aria-hidden inert`; metin rengi zeminden (`text-horizon-*`), üst/alt karartma okunurluk için; `100svh` adres çubuğunda taşmaz |
| `type-poster.tsx` | Yazı posteri: tek kelime kabı kenardan kenara doldurur (container query), üstte aralıklı künye, altta imza, arkada resim; `stretch="wide"` geniş kesim (`poster` font preseti) | yok | Hayır | Kelime `as` ile başlık olabilir; künye ve imza gerçek metin; arka plan `aria-hidden` |
| `duotone-image.tsx` | Çift tonlu görsel: fotoğraf iki token rengine iner (gölge / ışık; `ink`, `cream`, `night`, `mono` ya da kendi çiftin), `engrave` ile gravür tarama çizgisi; SVG filtresi, JavaScript yok | yok | Hayır | `<img alt>` olduğu gibi (tembel yükleme, `srcSet`); süs görselde `alt=""`; tarama katmanı `aria-hidden` |
| `eclipse-horizon.tsx` | Koyu kahraman zemini (Işıltı turu): yıldız tozu, altta dev gezegen ufku (ince parlak kıvrım + serin hale); `tone` `primary`/`neutral`, `rim` `low`/`mid`; iki temada da koyu | yok | Hayır | Zemin katmanları `aria-hidden`; içerik ufkun üstünde ayrılmış blokta, metin kıvrıma binmez; parıltı yalnız hareket azaltılmamışsa |
| `flank-showcase.tsx` | Tek büyük ürün görselinin (elde telefon) iki yanında 3+3 hizmet kartı (`FlankShowcase` + `FlankCard`); `glow` görselin ardında hale; md altında görsel üstte | yok | Hayır | İki `ul role="list"`, kart `li`; `mediaLabel` yoksa görsel `aria-hidden inert`, varsa `figure` + gizli başlık; DOM sırası sol, görsel, sağ |
| `case-study-card.tsx` | Yayımlanmış ürünün vaka kartı: ikon, ad, kalın sonuç satırı, açıklama, mağaza puanı / yaş / değerlendirme satırı (kıl ayraçlı), eylem; sağda `FannedShots` yelpaze ekranlar; `reverse`, `sample` ("ÖRNEK") | yok | Hayır | Yıldızlar tek `role="img"` ("5 üzerinden 4,6", tr-TR); metrikler liste, telefonda 2×2 |
| `iso-grid.tsx` | İzometrik karo ağı: döndürülmüş düzlemde kalın kenarlı karolar, kesik bağlantılarla merkez karoya akış (`flow`), düzlem dışında durum hapları (`IsoBadge`); "her yere bağlanırız" anlatımı | yok | Hayır | Sahne `aria-hidden`, karo ve merkez adlarından kurulan tek görünmez özet cümle; akış hareketi azaltılınca durur |
| `showcase-strip.tsx` | Kahraman altında 3-4 degrade panel (`bg-sheen-*` ya da sahne), her birinde küçük ürün arayüzü kartı (`ShowcaseCard`); üzerine gelince kart 4 px kalkar; telefonda kaydırılan şerit | yok | Hayır | Şerit `role="region"` + `aria-label`, klavyeyle odaklanır ve kayar; panel adı `caption` (görünmez ya da `showCaption`) |
| `swatch-list.tsx` | Paletin renkleri cam haplar halinde (renk dairesi + hex), dokununca kopyalar (`SwatchList`, `SwatchPill`); `PalettePoster`: ışıltı degradeli afiş, sol altta başlık, sağ altta haplar | yok | Evet | Hap buton, adı görünen kod; "Kopyalandı" / "Kopyalanamadı" `aria-live`; hex burada veri (prop), `color-picker` gibi tek istisna |

### Yapay Zeka

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `thinking-orb.tsx` | Asistanın durumu: bekliyor, düşünüyor, konuşuyor (ses düzeyiyle) | yok | Hayır | Küre `aria-hidden`; `label` ile `role="status"`; hareket azaltmada lekeler durur |
| `tool-call.tsx` | Asistanın araç çağrısının kaydı: durum, süre, girdi, çıktı; onay yuvası | `border-beam`, `text-shimmer`, lucide | Hayır | `<details>`: JS'siz açılır; durum metinle yazılır, renk tek işaret değil; `pre` odaklanır |
| `reasoning.tsx` | Modelin düşüncesi: akarken açık ve sayan, bitince "6 sn düşündü" satırına iner | `text-shimmer`, lucide | Evet | Başlık `aria-expanded`; bitiş canlı bölgede bir kez; kullanıcının açıp kapatması korunur |
| `stream-text.tsx` | Parça parça gelen yanıt: yalnız yeni sözcük belirir, önceki metin kıpırdamaz | yok | Evet | Sözcükler gerçek metin; akarken `aria-busy`, okutma mesaj listesinde; hareket azaltmada doğrudan |
| `signal-hub.tsx` | Ortada ürün işareti, dirsekli çizgilerle 2-3 çalışma kartı (ad, durum, parçalı ilerleme), çevrede "yapıldı" çipleri: yapay zekanın arka planda ne yaptığı | motion, lucide | Evet | Çizgi ve göbek `aria-hidden`; kartlar `ul`, ilerleme `sr-only` metinle; bitmiş işler ayrı liste; telefonda çipler kartların altında |
| `approval-card.tsx` | Ajanın etkili bir eylemden (erişim verme, iade, toplu e-posta, silme) önce insan onayı istediği an: soru başlığı, sonuç cümlesi, etkilenen kişi çipleri, "denetim günlüğüne yazılır" satırı, isteğe not, Reddet / Onayla; konuşma içinde tek satır `ApprovalStrip` | `spinner`, lucide | Evet | `section` + başlığa bağlı ad; karar `role="status"`ta ("Onaylandı"), gönderim hatası `role="alert"`; not alanı görünür etiketli; kişiler `ul role="list"` + "Etkilenenler"; karar yalnız çağırana iletilir (`onDecision`), yetkiyi sunucu denetler; 44 px |
| `tool-policy-list.tsx` | Ajan/entegrasyon ayarında araç başına kalıcı politika: İzin Ver / Sor / Otomatik; okuyan ve yazan/silen araçlar ayrı grupta, grup başlığında toplu ayar; yazan araçta Otomatik'e uyarı satırı; `defaultToolPolicies` | lucide | Evet | Yerel `<select>` (adı "<araç> izni"), klavye tam; grup `section` + `h3`, `ul role="list"`; uyarı metinle söylenir; politikayı sunucu uygular, model değiştiremez |
| `workflow-trace.tsx` | Bir otomasyonun/ajanın tek iş üzerindeki izi: başlık, "İŞ AKIŞI" künyesi, renkli noktalı adımlar + zaman, en altta sonuç kutusu; `animate` ile görününce adım adım dolar (Manzara turu) | motion (`useInView`) | Evet | `section` + başlık, adımlar `ol`; renk tek işaret değil; sonuç `role="status"` (animasyonda bir kez duyurulur); JS'siz ve hareket azaltmada baştan tam |
| `doc-extract.tsx` | Belgeden alana: solda soluk belge iskeleti, dirsekli çizgi, sağda çıkarılan alanlar kartı + "Hazır" durumu; `animate` ile tarama çizgisi geçer, alanlar sırayla yazılır | motion (`useInView`) | Evet | Belge iskeleti `aria-hidden` (adı gizli metin); alanlar `dl`; durum `role="status"`; telefonda alt alta |
| `citations.tsx` | Yanıt dış kaynağa dayanıyorsa: `Cite` üst simge numarası (fare/odakta başlık, alan adı, alıntı önizlemesi), altta katlanabilir `CitationList` "Kaynaklar (4)"; işarete basınca liste açılır, kaynağa kaydırılır, bağlantısı odaklanır, satır kısa süre vurgulanır; kaynaklar akarken eklenir, gelmeyen işaret bekler | motion, lucide | Evet | İşaret adlı buton ("Kaynak 1: <başlık>"), önizleme `role="tooltip"` + `aria-describedby`, Esc kapatır; liste `ol`, başlık `aria-expanded`; bağlantılar `rel="noreferrer"`; dokunma alanı 44 px |
| `context-meter.tsx` | Uzun sohbet ve ajan oturumunda bağlam penceresinin doluluğu: halka + "%62" hapı, basınca aynı yüzey açılıp dökümü gösterir (sistem, mesajlar, araç sonuçları, dosyalar, kalan); %80'de `warning`, %95'te `danger` + ikon + durum cümlesi; isteğe "Özetle" (`onCompact`); `floating` ile yazma alanının köşesinde üste açılır. Sayıları uygulama verir. Kota için `meter` | `chart-card`, lucide | Evet | Halka `role="meter"` + `aria-valuetext` ("124.000 / 200.000 token, %62"); hap `aria-expanded` buton, 44 px; döküm `dl`; Esc kapatır, odak butonda kalır; eşik renk + ikon + metinle |
| `file-diff.tsx` | Kod ajanının ya da sürümün bir dosyada ne değiştirdiği: başlıkta yol + `+12 −3`, katlanabilir; satır numaralı birleşik görünüm, eklenen/silinen satır zemini VE `+`/`−` işareti; uzun değişmeyen aralık "… 24 satır" diye katlanır ve açılır; `streaming` ile satırlar akarken eklenir, `collapseOnDone` ile bitince kapanır; `parsePatch` birleşik yamayı okur. Sözdizimi renklendirme yok. Tek değer için `value-diff` | lucide | Evet | Başlık `aria-expanded` buton (44 px), sayaçlar metinle; gövde gerçek tablo (eski no, yeni no, değişiklik, satır), işaret "eklendi/silindi" diye okunur; kayan bölge odaklanır ve adlı; akarken `aria-busy` + `role="status"` |
| `voice-note.tsx` | Sohbette ya da formda "yazmak yerine söyle": mikrofon butonu kayıt çubuğuna açılır (süre sayacı, canlı dalga, vazgeç, gönder); kaydı uygulama yönetir (`recording`, `levels` 0-1, `onStart`/`onCancel`/`onSend`), bileşen mikrofona erişmez; `VoiceNotePlayer`: kayıtlı notun dalgası + oynat/duraklat + süre (ses öğesiyle ya da yalnız görsel) | lucide | Evet | Butonlar adlı ve 44 px; kayıt başlayınca odak Gönder'e, bitince mikrofona; durum `aria-live`da bir kez, sayaç `role="timer"`; Esc iptal eder; oynatıcıda dalga `slider` (← → 5 sn, Home End) |
| `search-trail.tsx` | Araştıran ajanın arama kaydı (Ajan Panosu turu): "3 arama yapıldı" başlığı altında rayda sorgular, nerede arandığı çipi, sonuç sayısı, kaynakların üst üste binen site işaretleri; süren sorgu parıldar, altta süre sayar | `text-shimmer`, lucide | Evet | `section` + `aria-expanded` başlık, sorgular `ol`; süren arama `role="status"`ta bir kez, sayan süre okunmaz; kaynak listesi metin ve bağlantı |
| `usage-limits.tsx` | Planın kayan pencereli kotaları: 5 saatlik, haftalık; her satırda yüzde, ince çubuk ve "Sıfırlanma: 2 sa 46 dk sonra"; üstte `context-meter` yuvası | lucide | Hayır | Her çubuk `role="meter"` + `aria-valuetext` (yüzde, durum, sıfırlanma); %80 `warning`, %100 `danger` + ikon + metin |
| `attachment-tray.tsx` | Yazma kutusunun üstünde ek şeridi: 56 px karolar (küçük resim ya da tür ikonu + uzantı), yüklenirken çevresinde çizilen halka ve köşede yüzde, bitince aynı köşede kaldır | motion, lucide | Evet | `ul` + "Ekler, 3 dosya"; karo durumu metinle; kaldır/iptal düğmesi adıyla, 44 px; bitiş ve hata `role="status"`ta bir kez |
| `generation-frame.tsx` | Üretilen görselin yeri: nokta ızgarasında ortadan dışa dalga, "Görsel üretiliyor" + geri sayım; görsel gelince ortadan dışa yumuşak maskeyle açılır; hata + Yeniden Dene | `text-shimmer`, lucide | Evet | `figure` + `aria-busy`; durum başta ve sonda okunur, sayaç okunmaz; görsel `alt`; hareket azaltmada dalga yok, solarak gelir |

### Bloklar

Birden çok bileşenin birleştiği hazır parçalar: uygulama kabuğu, yapay zeka
sohbeti, giriş, ayarlar, palet seçici.

| Dosya | Ne Zaman | Bağımlılık | İstemci | Erişilebilirlik |
|-------|----------|------------|---------|-----------------|
| `palette-switcher.tsx` | Alttan yüzen palet seçici + açık/koyu anahtarı; vitrin, tema denemesi | `ThemeToggle`, `app/palettes.css` | Evet | `role="radiogroup"`, gezici tabindex, oklar/Home/End; seçim halkası renkle değil kalınlıkla |
| `app-shell.tsx` | Oturum açılmış uygulamanın iskeleti: kenar çubuğu + içerik; telefonda `mobileActions` (üst çubuk sağı) ve `bottomBar` (alt sekme çubuğu, `openMenu` ile); `density="compact"` yoğun kabuk (13 rem, 28 piksel satır, kağıt içerik), `header` yuvası (çalışma alanı değiştirici), katlanır grup | `sheet`, `command-palette`, `kbd`, `avatar`, `next/link` | Evet | `nav` + grup başlıkları, `aria-current="page"`, daraltmada `aria-expanded`, ⌘B (metin alanında kapalı) |
| `auth-card.tsx` | Giriş/kayıt kartı, sunucu eylemine bağlanır; `method="link"` şifresiz (e-postaya giriş bağlantısı) | `spinner`, `next/link` | Evet | Alan hatasında `aria-invalid` + `aria-describedby`, genel hata `role="alert"`, göster/gizle `aria-pressed`, doğru `autoComplete` |
| `settings-dialog.tsx` | Sayfadan çıkmadan, anında etki eden ayarlar penceresi | `dialog`, `switch`, `select` | Evet | Dikey sekme listesi, oklar, Home/End; paneller `hidden` ile kalır, durum silinmez |
| `agent-plan.tsx` | Ajanın çok adımlı planının kuşbakışı | lucide | Hayır | `<ol>`, `aria-current="step"`, gizli durum metni, `aria-live="polite"`; `<details>` ile JS'siz daraltma |
| `chat-composer.tsx` | Sohbet giriş kutusu; `look="halo"`: boş başlangıç ekranında hale çerçeveli kutu; `busy`: ajan çalışırken çerçevede dolaşan ışık; `attachments` yuvası (`attachment-tray`) | motion, `dropdown-menu`, `border-beam` | Evet | Gizli etiket + klavye ipucu, IME'ye saygılı Enter, gönder/durdur adları, model menüsü radyo öğeleri; çalışırken `aria-busy` |
| `chat-thread.tsx` | Mesaj akışı, düşünüyor göstergesi, boş durum | motion | Evet | `role="log"`, akarken `aria-busy`, gizli "Sen:"/"Asistan:", düşünüyor `role="status"` |

## Bilinen Sınırlar

- **Base UI tooltip dokunmatikte açılmaz.** Kütüphanenin bilinçli kararı
  (uzun basma tarayıcının bağlam menüsüyle çakışıyor). Okunması gereken bilgi
  `InfoTip`e.
- **Yerel `<dialog>` içinde Tab son öğeden sonra tarayıcı arayüzüne çıkar**
  (adres çubuğu), sayfanın geri kalanına değil. Spesifikasyon davranışı; sayfa
  `inert` kalır.
- **`data-table.tsx` sağ kenar solması** kaydırmaya bağlı CSS animasyonu
  ister (Chrome, Safari 26+). Firefox'ta solma yok, kaydırma çubuğu var.
- **`tree-table.tsx` dar ekranda kayar** ama `data-table`daki solmayı taşımaz.
- **`tabs.tsx` varsayılanı `well`** (kayan beyaz karo, 2026-11): `segmented-control`
  gibi `domMax` yükler. Eski alt çizgi görünümü `variant="underline"`.
- **Palet seçici** `app/palettes.css` ister; nokta renkleri oradaki
  `--swatch-*`. Çerezdeki paletin ilk boyamadan önce gelmesi için tema
  script'ine iki satır (dosya başında).
- **Grafikler JS'e bağlı**: JavaScript yoksa animasyonlu parçalar başlangıç
  halinde kalır; veri `sr-only` tabloda okunur. `heatmap` koyu temada boş gün
  ile 1. basamak yakın; `sankey` çok küçük düğüm etiketlerini çakıştırabilir.
- **Dokunma hedefi istisnaları**: `tag-input` çip kapatma (28 px) ve
  `color-picker` hazır renk noktaları (32 px) 44 px altında; ikisinin de
  klavye yolu var (Backspace, hex alanı).
- **`segmented-control.tsx`** düzen animasyonu için `domMax` yükler
  (`domAnimation`dan büyük özellik paketi; onu içe aktaran rotalarda, denetim
  çizilmese de iner). Gerçekten gerekince indirme yolu dosyanın başında.
