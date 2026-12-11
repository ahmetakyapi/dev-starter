# His ve Cila (Game Feel)

Premium his rastgele parlaklık değil, ölçülü sabitler ve üç kanallı geri
bildirimdir. Sabitler tek nesnede durur, her birinin yanında NEDEN yazar
(sek-sek `PHYS` ve `CAM` yorumları örnek). Değiştirilen sabit `docs/GAME.md`
→ His Sabitleri'ne tarihle işlenir.

## Platformer Sabitleri (sek-sek `game/sim.ts` → `PHYS`, px/sn, 16 px karo)

| Sabit | Değer | Ne işe yarar |
|---|---|---|
| `gravity` / `fallMax` | 980 / 300 | Düşüş hızı sınırlı: oyuncu inişi okuyabilir |
| `run` | 100 | Koşu hızı (≈ 6 karo/sn) |
| `accelGround` / `decelGround` | 950 / 1200 | Yerde tepki ~0,1 sn; durma kalkıştan hızlı (kontrol hissi) |
| `accelAir` / `dragAir` | 680 / 300 | Havada yön değişimi var ama yerdekinden yumuşak |
| buz `240/70`, ıslak `520/300` | | Zemin türü yalnız bu iki sayıyı değiştirir |
| `jumpV` | 312 | ≈ 3 karo zıplama |
| `lowJumpMul` | 1.9 | Tuş erken bırakılınca yerçekimi 1,9 kat: değişken yükseklik |
| `coyote` | 0.12 sn | Kenardan düştükten sonra hâlâ zıplanabilir |
| `buffer` | 0.16 sn | Yere değmeden basılan zıplama yutulmaz |
| `ledgeAssist` / `stepUp` / `cornerAssist` | 4 / 5 / 4 px | Kıl payı kaçan kenar, basamak, tavan köşesi affedilir |
| `wallSlideMax`, `wallJumpVX/VY`, `wallLock` | 58, 150/292, 0.14 | Duvar kayması ve duvardan zıplama; kilit süresi geri dönüşü engeller |
| `dashSpeed` / `dashTime` / `dashCooldown` / `dashBuffer` | 285 / 0.14 / 0.3 / 0.12 | Atılma; bekleme bitmeden basılan atılma tamponlanır |

Sektör karşılaştırması (yeni platformerda ara): Celeste'nin coyote ~0,1 sn,
girdi tamponu ~0,1 sn; "jump arc" yöntemi (tepe yüksekliği ve tepe süresinden
`gravity` ve `jumpV` türetmek: `g = 2h/t²`, `v = 2h/t`). Sayıyı tasarlayarak
seç, sonra elde ayarla.

## Kamera (sek-sek `game/camera.ts`, Parkizane `GameScene.tsx` kovalama)

- Üstel yaklaşım `approach(cur, target, dt, keep)`: `keep` = saniyede kalan
  oran (sek-sek 0,0015). Kare hızından bağımsız.
- Dikeyde kritik sönümlü yay `spring(...)`: inişte, basamakta kadraj "tık"
  diye sıçramaz.
- Bakış payı (lead) koşu yönüne, ekranın en çok %7'si; dönüşte yavaş kayar.
- Ölü bölge: karakter ortadaki dar pencerede kaldıkça kamera kımıldamaz.
- Atılmada takip 3 kat hızlı: karakter ekranda yerinde kalır.
- Önünde çukur/diken varsa bakış payı büyür (`hazardAhead`), aşağıda iniş
  yeri varsa kadraj aşağı açılır (`lookDown`).
- Sarsıntı: rastgele değil, 7-13 Hz sinüs karışımı, üstel sönme; küçük
  sarsıntı karesiyle küçülür. Ayarlarda kapatılabilir, varsayılan düşük.
- 3B kovalama: hıza göre uzaklık ve FOV, dönüşte gecikmeli yaw, çarpışmada
  kamerayı duvar önüne çek.

## Üç Kanal: Her Olayın Karşılığı

| Olay | Görüntü | Ses | Dokunma |
|---|---|---|---|
| Zıplama | Ezilme-uzama (squash), toz | Kısa yükselen perde | — |
| İniş (sert) | Toz, hafif sarsıntı | Tok vuruş, düşüş hızına göre | 10-15 ms |
| Toplama | Parçacık, sayı yuvarlanması | Art arda alınca perde yükselir | `[12,40,12]` |
| İsabet / ezme | Hit-stop 0,06 sn, beyaz parlama | Vuruş + bas | 20 ms |
| Ölüm | Yavaşlama, sarsıntı, solma | Düşen perde, müzik kısılır | uzun |
| Bölüm sonu | Kamera açılır, madalya | Kısa melodi | desen |

## Ses (sek-sek `game/audio.ts`, Parkizane `lib/audio.ts`, Dungeon Mates `audio/cues.ts`)

- İlk dokunuşta `unlock()`: `AudioContext` oluşur; iOS'ta
  `navigator.audioSession.type = 'ambient'` (sessiz modda susar, başkasının
  müziğini kesmez).
- Ana çıkışta yumuşak sınırlayıcı (`DynamicsCompressor`, eşik -6 dB) ve 30 Hz
  yüksek geçiren: üst üste binen ses patlamaz.
- Ses düzeyi kaydırıcısı karesel (`v*v`): her adım kulağa eşit gelir.
- Efekt çalarken müzik kısılır (sidechain/duck), sonra yavaşça döner.
- Sentez önce: motor, lastik, adım, toplama sesi prosedürel üretilebilir;
  örnek dosya yalnız sentezle olmayan yerde. Müzik planlayıcısı ileriye
  bakan (lookahead) zamanlamayla, `setTimeout` titremesinden bağımsız.
- Araba: devir → temel frekans, silindir sayısı → harmonik; kayma oranı →
  lastik cızırtısı düzeyi (Parkizane).
- `visibilitychange` gizlide `ac.suspend()`, dönüşte `resume()`.

## Dokunma (Haptics)

- Web: `navigator.vibrate` (Android); iOS Safari desteklemez.
- Capacitor: `@capacitor/haptics` (`impact`, `notification`, `selectionChanged`),
  iOS'ta gerçek Taptic. Tek sarmalayıcı: `assets/scaffold/lib/platform.ts` → `haptic()`.
- Gamepad titreşimi: `vibrationActuator.playEffect('dual-rumble', …)`.
- Ayarlarda yoğunluk çarpanı; 0 = kapalı.

## Görsel Cila Listesi

- Parçacık havuzu (tavanlı), kare hızından bağımsız doğum (`chance`).
- Karakter ezilme-uzama: zıplamada dikey uzama, inişte yassılma, 0,1 sn yayla.
- Arka plan katmanları (parallax), gökyüzü ve ışık bölgeye göre.
- Ölüm ve yeniden doğma 1 sn'yi geçmez; kontrol noktası adil.
- Renk körlüğü modu (sek-sek `game/colorBlind.ts`): tehlike yalnız renkle
  anlatılmaz, biçim de değişir.
- Hayalet (ghost) kaydı: en iyi koşu yarı saydam (sek-sek `game/ghost.ts`).
- Madalya ve hedef süreler (`game/medals.ts`): tekrar oynatmanın en ucuz yolu.
- Hareket azaltma açıkken sarsıntı, yakınlaşma, flaş kapanır.

## Cila Turu Sırası

1. Kontrolü oynayarak ayarla (sayılar), 2. kamera, 3. ses, 4. parçacık,
5. dokunma, 6. HUD sadeleştirme. Her turdan sonra 60 ve 120 Hz'de, telefonda
dokunmatikle oyna. Çalışan ve sevilen his "iyileştirme" adına bozulmaz.
