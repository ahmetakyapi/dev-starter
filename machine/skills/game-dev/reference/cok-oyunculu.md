# Çok Oyunculu

Kaynak: Dungeon Mates (`shared/state-frame.ts`, `server/StateStream.ts`,
`server/GameRoom.ts`, `server/index.ts`, `server/RunCheckpoint.ts`,
`src/game/renderer/Interp.ts`, `LocalPredict.ts`, `src/hooks/useGameSocket.ts`,
`src/lib/server-wake.ts`, `server/BotController.ts`); Karalama
(`apps/server/src/game/Room.ts`, `utils/rateLimit.ts`, `apps/server/Dockerfile`,
`railway.json`); sek-sek (iki kişilik yerel co-op, `Downed`/`Ping`).

## Model Seçimi

| Tür | Model | Tik |
|---|---|---|
| Aynı ekranda iki kişi | Tek sim, iki girdi | Yerel |
| Sıra tabanlı, çizim, parti | Oda + olay yayını, sunucu yalnız doğrular | Olay başına |
| Eşzamanlı aksiyon, co-op | Sunucu otoriter durum akışı | 20 Hz |
| Rekabetçi hassas | Sunucu otoriter + istemci tahmini + geri sarma (bu ekosistemde henüz yok) | 30-60 Hz |

## Sunucu Otoriter Akış (Dungeon Mates)

- İstemci yalnız girdi yollar (sıra numaralı); sunucu sim'i 20 Hz koşar
  (`TICK_RATE = 20`), `safeTick` ile tek tikteki hata odayı öldürmez.
- Durum karesi: anahtar kare (tam) + delta (yalnız değişen alanlar),
  sayılar 1/100'e nicelenir (`FRAME_QUANT`), tik başına ~1,2 KB.
- İstemci: uzak varlıkları iki kare geriden ara değerler (`Interp`), kendi
  karakterini girdisiyle anında tahmin eder (`LocalPredict`), sunucu düzeltmesi
  gelince yumuşakça kaynaştırır.
- Yeniden bağlanma: 180 sn pencere (`RECONNECT_WINDOW_MS`), oda niyeti
  (hangi odaya katılıyordum) istemcide saklanır ve tekrar yollanır.
- Olay işleyici kalıbı: hız sınırı (30/sn) → oda var mı → tip koruması → işle.
- Koşu kontrol noktası HMAC imzalı (`RunCheckpoint`): sunucu yeniden
  başlasa da sahte kontrol noktası kabul edilmez.
- Botlar boş koltukları doldurur (`BotController`), testte de oynar.

## Taşıma ve Barındırma

- Socket.IO: istemci önce long-polling sonra websocket (kurumsal ağlar),
  ya da tam tersi; sunucu `ALLOWED_ORIGINS` ile CORS.
- Ayrı Node süreci: Render (ücretsizde soğuk başlangıç → sayfa açılınca
  `/health`a uyandırma isteği, Dungeon Mates `server-wake.ts`) ya da Railway
  (Dockerfile + `railway.json`, Karalama).
- **Vercel Functions WebSocket** (2026): bağlantı bir fonksiyon örneğine
  sabit, en uzun süreye gelince kapanır; yeniden bağlanan başka örneğe
  düşebilir, yeni dağıtımda eskiler eski sürümde kalır. Next.js'te
  `@vercel/functions` → `upgradeWebSocket()`. Oda durumu belleğe değil
  Redis'e: sohbet, varlık, basit yayın için uygun; 20 Hz otoriter oyun odası
  için ayrı süreç daha güvenli.
- Hazır sunucu çerçeveleri: Colyseus (oda + durum senkronu, MIT), PartyKit /
  Cloudflare Durable Objects (oda başına tek örnek), Ably (yönetilen yayın).
  Yeni gerçek zamanlı oyunda kendi Socket.IO kurulumunu bunlarla karşılaştır
  ve kararı `docs/GAME.md`ye yaz.

## Güvenlik

- Her mesaj tip korumalı ve boyut sınırlı; Karalama'da çizgi yükü
  doğrulanmıyordu (açık iş): nokta sayısı ve aralık (0-1) sunucuda denetlenir.
- Oda kodu tahmin edilemez, katılımda hız sınırı.
- Sohbet ve ad filtresi sunucuda.
- Sonuç ve ödül yalnız sunucudan yazılır.

## Test

- Sunucu sim'i başsız (headless) botlarla dakikalarca koşturulur; çökme,
  bellek, tik süresi ölçülür (Dungeon Mates `scripts/run-checks.ts`).
- İki tarayıcı sekmesiyle Playwright: katıl, oyna, bağlantıyı kopar, geri dön.
