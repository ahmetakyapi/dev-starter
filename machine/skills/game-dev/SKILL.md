---
name: game-dev
description: Web tabanlı oyun (2B Canvas, 3B R3F/Three.js, Phaser, çok oyunculu, günlük bulmaca, mini oyun platformu) tasarlarken, kurarken, cilalarken ya da App Store/Google Play'e hazırlarken kullan. Oyuna göre motor, fizik, ağ, veri ve mobil kararını verir; önce Ahmet'in canlı oyunlarındaki çalışan kodu ve sektördeki güncel pratiği araştırır, sonra premium his çıtasıyla kurar ve doğrular. "oyun yap", "yeni oyun", "araba fiziği", "platformer", "çok oyunculu", "oyun hissi", "mobile çıkar", "leaderboard" dendiğinde kullan. Görselden ya da videodan oyun kurmak için önce reference-to-game.
---

# Game Dev — Oyun Geliştirme Sistemi

Ahmet'in oyunları web'de doğar (Next 16 + Vercel), sonra App Store ve Google
Play'e çıkar. Bu skill her oyun için aynı soruları aynı sırayla sorar, cevabı
önce **kendi canlı oyunlarımızda** arar, sonra **internette** güncel pratiği
kontrol eder, ancak ondan sonra kod yazar. Hedef: ilk oynanabilir sahneden
itibaren premium his, ölçülerek kanıtlanmış performans, mağazaya hazır altyapı.

Bu dosya akışı ve kuralları taşır. Ayrıntı ve sayılar `reference/` altında,
kopyalanacak iskelet `assets/scaffold/` altında, saf TypeScript çekirdek
parçalar `~/dev-starter/snippets/game/` altında (testli).

## 0. Ne Zaman Hangi Yol

| Durum | Yol |
|---|---|
| Yeni oyun fikri, sıfırdan proje | `/new-game` komutu (bu skill'i adım adım yürütür) |
| Elde görsel, video, çizim ya da model var, o kimlik korunacak | Önce `reference-to-game` skill'i (stil kilidi), oynanış ve altyapı için sonra bu skill |
| Var olan oyuna mekanik, mod, bölüm, ekran | Bu skill § 3 + oyunun kendi `.claude/skills/` görevleri |
| Hareket hissi, kamera, ses, cila | `reference/feel-and-polish.md` |
| Mobil mağaza | `reference/mobile-stores.md` |
| App Store'a göndermeden önce, ya da ret geldiğinde | `store-review` skill'i (salt okunur denetim, ret kurtarma, 4.3) |

## 1. İşe Başlamadan: Araştır

Kod yazmadan önce iki kaynağa bak. İkisi de atlanmaz; atlanırsa daha önce
çözülmüş bir sorun yeniden ve daha kötü çözülür.

**a) Kendi oyunlarımız.** `reference/reuse-map.md` ihtiyacı (araba
fiziği, sabit adım döngüsü, dokunmatik joystick, delta senkronu, günlük
tohum, hile önleme…) dosya yoluna eşler. Depo yerelde yoksa salt okunur
klonla: `gh repo clone ahmetakyapi/<depo> /tmp/ref-<depo> -- --depth 1`.
Dosyanın tamamını kopyalama: fikri, sabitleri ve sözleşmeyi al, yeni oyunun
mimarisine yeniden yaz. Bizim oyunlardaki büyük dosyalar (sek-sek
`components/Game.tsx`, `game/render.ts`; Mimio `MimioApp.tsx`) bilerek
taşınmaz, parçalanarak alınır.

**b) Sektör.** Türe özgü 2-4 arama: güncel motor sürümleri, türün referans
oyunlarında his parametreleri (zıplama yüksekliği, coyote süresi, drift
açısı), mağaza kuralları, kütüphane bakımı. Bulunanı tarihiyle
`docs/research/<konu>.md`ye yaz (kaynak bağlantısı + ne alındı). Kendi
oyunumuzdaki çözüm sektördekinden iyi ya da eşitse bizimki kalır; daha iyisi
bulunduysa farkı tek cümleyle not et ve uygula.

Araştırma özeti oyunun `docs/GAME.md` dosyasına girer (§ 2).

## 2. Oyuna Göre Karar Ver

Her oyun için şu altı karar `docs/GAME.md`de tek satırlık gerekçeyle durur.
Varsayılanlar ve dallar `reference/discovery-and-decisions.md`de; kısa hâli:

1. **Çekirdek fiil ve döngü** — oyuncu saniye saniye ne yapar, neden tekrar
   oynar, ne zaman kaybeder. Tek cümle değilse oyun henüz yok.
2. **Görüntü yolu** — 2B piksel/çizim: kendi Canvas 2D (sek-sek yolu).
   2B ama sahne, parçacık, fizik eklentisi isteyen: Phaser 4. Yalnız hızlı
   2B çizim: PixiJS 8 (WebGL). 3B: React Three Fiber + Three.js (Parkizane
   yolu). Kart, bulmaca, kelime: DOM + `motion/react` (Harfiyen yolu).
3. **Fizik** — türe özgü küçük el yazımı model (platformer, araba) her zaman
   önce düşünülür; ayar sabitleri tek nesnede. Genel katı cisim, yığın,
   ragdoll gerekiyorsa Rapier (`@react-three/rapier`).
4. **Ağ** — tek oyunculu / eşzamansız (skor, hayalet, günlük) / düşük
   frekanslı oda (çizim, sıra tabanlı) / sunucu otoriter gerçek zamanlı
   (zindan, yarış). Sonuncusu ayrı Node süreci ister: § 4.
5. **Veri** — misafir önce: ilerleme yerelde (`localStorage` + sürümlü anahtar),
   bulut isteğe bağlı. Skor ve günlük içerik Neon + Drizzle, sunucuda
   yeniden hesaplanır.
6. **Mobil** — ilk günden hedef mi? Öyleyse dokunmatik, güvenli alan,
   performans kademesi ve Capacitor statik derlemesi ilk sahnede vardır,
   sona bırakılmaz.

## 3. Kurulum Sırası

1. **Sim önce, çizim sonra.** Oyun mantığı DOM'suz, deterministik, sabit
   adımlı (`1/120`) bir modülde (`game/sim.ts` ya da `game/world.ts`):
   `step(dt, input)`, `snapshot()`, `events[]`. Çizim, ses, HUD olayları okur,
   simülasyonu değiştirmez. Çekirdek: `~/dev-starter/snippets/game/fixed-step.ts`.
2. **İlk oynanabilir sahne** gerçek HUD ve gerçek kontrollerle (klavye +
   dokunmatik + gamepad). Tek sahne cilalı olmadan ikinci bölüm yok.
3. **His turu** — `reference/feel-and-polish.md` listesi: hızlanma eğrisi,
   coyote ve girdi tamponu, kamera yayı, isabet duraklaması, ses, titreşim.
4. **Menüler ve akış** — açılış, oyna, duraklat, ayarlar (ses, titreşim,
   hareket azaltma, renk körlüğü, tuş atama), sonuç ekranı.
   `reference/menus-and-hud.md`.
5. **Veri ve yayın** — skor ucu, göç, Vercel. `reference/data-and-scores.md`,
   `reference/deploy-vercel.md`.
6. **Mobil paket** — `reference/mobile-stores.md`, iskelet `assets/scaffold/`.
7. **Ajanla doğrulama** — çözücü bot, tarayıcı gözü, kare bütçesi kapısı.
   `reference/testing-and-agent-qa.md`.

## 4. Mimari Kurallar

- Fizik ve oyun kuralı kareden bağımsız: sabit adım + birikimli zaman +
  `alpha` ile ara değerleme. `dt` 50 ms'de kırpılır; sekme gizlenince
  döngü durur, dönüşte birikim sıfırlanır.
- Simülasyonda `Math.random()` ve `Date.now()` yok: tohumlu üreteç
  (`~/dev-starter/snippets/game/seeded.ts`) ve simülasyon saati.
- Basış kenarları (zıpla, atıl) yalnız karenin İLK adımına verilir; adımsız
  karede girdi okunmaz (120/144 Hz ekranda basış kaybolmasın).
- Kamera, sarsıntı ve rastgele efekt saate bağlı: `approach`, `spring`,
  `chance` (`~/dev-starter/snippets/game/feel.ts`).
- Çok oyunculu gerçek zamanlıda sunucu otoriter: istemci yalnız girdi yollar,
  sunucu 20 Hz durum ve delta kare basar, istemci ara değerler ve kendi
  karakterini tahmin eder. Vercel Functions WebSocket'i kalıcı oda durumu
  tutmaz (yeniden bağlanan başka örneğe düşebilir); oda için Render, Railway,
  Fly ya da Colyseus/PartyKit. Ayrıntı `reference/multiplayer.md`.
- Skor istemciye güvenmez: sunucu ya kendisi hesaplar ya fizik alt sınırıyla
  (en kısa süre) reddeder; ucu zod + aynı köken + karma IP hız sınırı korur.
- Ağır sahne `dynamic(..., { ssr: false })`; gölgelendirici ısıtması oyun
  başlamadan; oyun ortasında ışık sayısı değişmez, gölgelendirici derlenmez.

## 5. Premium His Çıtası

Bir sahne "bitti" sayılmadan önce:

- 60 Hz ve 120 Hz ekranda aynı hızda, takılmadan akar (p95 kare < 20 ms orta
  telefonda; `verify-perf` kapısı).
- Her eylemin üç kanalda karşılığı var: görüntü (parçacık, ezilme, kamera),
  ses (sentez ya da örnek, yükselen perde), dokunma (mobilde kısa titreşim).
- HUD az ve tutarlı: oyuncuyu boğmaz (Ret Günlüğü 2026-12-06). Sayı yuvarlanır,
  ikon anlamına göre hareket eder.
- Menüler 1440×900 ve 844×390'a kaydırmasız sığar; 44 px dokunma hedefi;
  hareket azaltmaya saygı.
- Bölümler birbirine benzemez: her bölüm yeni bir fikir ya da birleşim
  getirir (Ret Günlüğü 2026-12-04).
- Karakter ve yer adları modern ve akıcı (Selvira, Karanmir çizgisi).
- Türkçe metin önce: dize anahtarı Türkçe cümle, İngilizce çeviri sonra. Menü, ekran
  başlığı, alt başlık ve buton Title Case.

## 6. Oyun Projesinin CLAUDE.md'si ve Görev Skill'leri

Yeni oyunda `assets/CLAUDE.game.md` şablonu `CLAUDE.md` olarak kopyalanır ve
yer tutucuları doldurulur. Tekrarlanan işler (yeni bölüm, yeni mekanik, yeni
mod, yayın) oyunun kendi `.claude/skills/<görev>/SKILL.md` dosyalarına yazılır;
kalıp ve örnek `reference/project-claude-md.md`de (Dungeon Mates ve sek-sek'in
çalışan düzeni).

## 7. Yayın ve Mağaza

- Web: Vercel. Göç `vercel-build` adımında (`assets/scaffold/scripts/migrate.ts`):
  yalnız tablo ya da sütun ekleyenler kendiliğinden koşar, silen ya da
  değiştiren elle ve onayla (`npm run db:migrate`),
  `claude/**` dalları önizleme derlemesinden çıkarılır
  (`assets/scaffold/vercel.json`).
- Mobil: Capacitor 8, Next statik dışa aktarımı (`CAPACITOR_BUILD=1`), oyun
  ikili dosyanın İÇİNDE gelir (uzak adres yüklenmez). API çağrıları canlı
  Vercel adresine gider. Apple 4.2 (yerel his), 4.7 (HTML5 oyun), 4.8
  (Apple ile Giriş), 5.1.1(v) (uygulama içinde hesap silme) listesi
  `reference/mobile-stores.md`de.
- Mağaza ve canlı yayın Ahmet'in onayıyla; `facts.md` → Kalıcı İzinler.

## 8. Bitti Demeden

- [ ] `docs/GAME.md` kararları ve araştırma kaynakları yazılı
- [ ] Sim testleri ve çözücü bot geçiyor; bölüm doğrulayıcı temiz
- [ ] 1440 ve 390 genişlikte, dokunmatik ve klavyeyle gerçekten oynandı
- [ ] Kare bütçesi kapısı geçti (orta telefon profili)
- [ ] Skor ucu sunucuda doğruluyor; göç idempotent
- [ ] Mobil hedefse `npm run build:mobile` temiz, simülatörde açıldı
- [ ] Yeni öğrenilen sabit ya da ders `reference/` dosyasına ya da
      `~/dev-starter/knowledge/mistakes.md`ye işlendi
