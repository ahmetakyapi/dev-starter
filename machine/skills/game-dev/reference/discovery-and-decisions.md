# Keşif ve Karar Ağacı

Her oyunun ilk oturumu bu dosyayla geçer. Çıktısı oyunun `docs/GAME.md`
dosyasıdır (şablon en altta). Kararlar ön koşul sırasıyla verilir: bir
kararın cevabı sonrakini değiştiriyorsa önce o sorulur (`/grill` yöntemi).
Her soruya önerilen cevap eklenir; bilinebilecek şey sorulmaz, aranır.

Araştırma tarihi: 2026-12-11. Sürüm numaraları tarihlidir; yeni oyunda
`npm view <paket> version` ile doğrula.

## 1. Çekirdek

| Soru | Neden önce |
|---|---|
| Çekirdek fiil (zıpla, sür, çiz, eşleştir, vur) | Motoru, fiziği, girdiyi belirler |
| Bir tur kaç saniye/dakika | Kayıt, duraklatma, mobil oturum biçimi |
| Neden tekrar oynanır (skor, günlük, ilerleme, arkadaş) | Veri ve ağ kararı |
| Kaybetme ya da baskı (süre, can, düşman, rakip) | Zorluk eğrisi, çözücü bot |
| Tek mi, eşzamansız mı, gerçek zamanlı mı | En pahalı karar; sonradan değişmez |

## 2. Görüntü Yolu

| Tür | Önerilen | Kanıt |
|---|---|---|
| 2B platformer, aksiyon, piksel/çizim | Kendi Canvas 2D döngüsü + DPR bütçesi | sek-sek |
| 2B, sahne/parçacık/tilemap/fizik eklentisi isteyen, hızlı başlangıç | Phaser 4 (MIT, WebGL çizici yeniden yazıldı) | Sektör, 2026 |
| 2B, yalnız çok sayıda sprite, kendi döngün | PixiJS 8 (WebGL üretim; WebGPU deneysel) | Sektör |
| 3B sürüş, sahne, ürün gibi oyun | React Three Fiber + Three.js + drei | Parkizane |
| 3B ve genel katı cisim fiziği | R3F + `@react-three/rapier` (WASM), karakter için `ecctrl` | Sektör |
| Kelime, kart, bulmaca, ölçüm | DOM + `motion/react`, Canvas yok | Harfiyen, Mimio |
| Gerçek zamanlı çok oyunculu 2B | Kendi Canvas/Pixi + ayrı Node sunucusu | Dungeon Mates |

Motor seçerken: lisans (MIT tercih), son 6 ayda sürüm, Next 16 + React 19
uyumu, paket boyutu, mobil WebKit'te WebGL2 davranışı. Unity/Godot web
dışa aktarımı bu ekosistemin dışında: Vercel + Capacitor hattına oturmaz.

## 3. Fizik

- Platformer: el yazımı, eksen ayrık AABB, sabitler tek `PHYS` nesnesinde
  (sek-sek tablosu `feel-and-polish.md`).
- Araba: bisiklet modeli + Pacejka benzeri lastik (`vehicle-physics.md`).
- Üstten bakış, zindan: daire/AABB çarpışma, ızgara, basit itme.
- Yığın, menteşe, ragdoll, karmaşık 3B çarpışma: Rapier. Sabit adımı Rapier'in
  `timeStep`iyle eşle, `interpolate` açık.
- Kural: oyunun hissini belirleyen fizik (zıplama, drift) her zaman el yazımı
  ve test altında; genel motor yalnız dekor ve nesneler için.

## 4. Ağ

| Model | Ne zaman | Barındırma | Kanıt |
|---|---|---|---|
| Yok / eşzamansız | Skor, hayalet, günlük bulmaca | Vercel route + Neon | sek-sek, Harfiyen, ElevenForge |
| Düşük frekanslı oda | Çizim, sıra tabanlı, parti | Socket.IO, Railway/Render | Karalama |
| Sunucu otoriter 20 Hz | Eşzamanlı aksiyon, co-op | Socket.IO/ws, Render; ya da Colyseus | Dungeon Mates |
| Basit yayın / sohbet / varlık | Oda durumu dışarıda | Vercel Functions WebSocket + Redis | Sektör (Vercel belgesi) |

Vercel Functions WebSocket destekler (bağlantı tek örneğe sabit, en uzun
süreye gelince kapanır, yeniden bağlanan başka örneğe düşebilir). Bu yüzden
oyun odası gibi bellekte yaşayan durum için ayrı süreç ya da dış depo şart.

## 5. Veri

- Misafir önce: kayıt `localStorage` (`<oyun>:v1`, birleştirerek oku). iOS
  Safari kullanılmayan sitenin depolamasını 7 günde siler: bulut yedeği ya
  da Capacitor `Preferences` (yerel uygulamada silinmez).
- Hesap gerekiyorsa next-auth v5; mobilde Apple ile Giriş zorunluluğu
  (`mobile-stores.md`).
- Skor, günlük içerik, ekonomi: Neon + Drizzle (`data-and-scores.md`).

## 6. Mobil

İlk günden hedefse: dokunmatik kontroller, güvenli alan, `100dvh`, performans
kademesi, sunucu bileşensiz oyun ekranı (statik dışa aktarıma uygun) baştan.
Sonradan eklemek oyun ekranını yeniden yazdırır.

## `docs/GAME.md` Şablonu

```md
# <Oyun Adı> — Oyun Belgesi

## Çekirdek
Fiil: … · Tur: … sn · Tekrar nedeni: … · Baskı: …

## Kararlar (tarih)
| Karar | Seçim | Gerekçe | Alternatif |
|---|---|---|---|
| Görüntü | | | |
| Fizik | | | |
| Ağ | | | |
| Veri | | | |
| Mobil | | | |

## Kendi Oyunlarımızdan Alınanlar
| İhtiyaç | Kaynak (depo/dosya) | Ne alındı | Nerede yaşıyor |

## Araştırma
| Kaynak (bağlantı) | Tarih | Ne öğrenildi | Uygulandı mı |

## His Sabitleri
(PHYS / CarSpec / CAM — sayı ve neden)

## Açık İşler
```
