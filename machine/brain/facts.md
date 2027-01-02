# facts.md — Ajanların Söyleyebileceği Doğru Bilgiler

> Her oturumda yüklenmez: proje, alan adı ya da izin geçen bir işte okunur.
> Burada yazmayan bir bilgiyi tahmin etme, sor. Depo herkese açık: buraya
> yalnız zaten herkese açık iş bilgisi yazılır.

## Kimlik ve Adresler

- GitHub: `ahmetakyapi` · kişisel site: ahmetakyapi.com
- npm: `@ahmetakyapi/theme`, `@ahmetakyapi/ui` (kaynak bu depo, `packages/`)
- Yayın: Vercel (varsayılan); VPS rehberi `guides/11`.

## Projeler

| Proje | Ne | Not |
|---|---|---|
| Açılış Zili | Borsa ve şirket analizi: hisse detayı, bilanço analizi, piyasalar | Referans tema (`signature`); mavi degrade kimliği korunur |
| ahmetakyapi.com | Kişisel portfolyo ve blog | Koyu tema |
| Parkizane | 3B park ve drift oyunu, 80 kariyer bölümü | Bölüm tekrarı açık iş |
| Dungeon Mates | Zindan oyunu: boss, eşya, mobil dokunma kontrolü | Görev skill'leri `.claude/skills/` |
| Kombininyo | Next.js ürünü | Ürün tarifi eklenecek |
| Taybot | Gıda lojistiği tanıtım sitesi + yönetim paneli | `acik-karo` yönünün kaynağı; yayın 2026-12-05 |
| Keşke Alsaydım | Yatırım portföy takibi, "keşke alsaydım" senaryosu | |
| Mimio | Bilişsel oyun ve ölçüm platformu (Corsi blokları) | Oker vurgu |
| Nimbstia | Kısayolla açılan sakin paneller dizisi | |
| Ramazan Vakitleri | Namaz vakti ve iftar/sahur geri sayımı, mobil tek sayfa | |
| Sek-Sek | 2B platformer, 48 şehir bölümü, mobil dokunmatik | Görev skill'leri `.claude/skills/` |
| Harfiyen | Günlük Türkçe kare bulmaca, süreli sıra tablosu | Oyun günü TRT 09:00'da döner |
| Karalama | Çok oyunculu çizim ve tahmin oyunu | Ayrı oyun sunucusu |
| ElevenForge | Arkadaşlar arası futbol ligi oyunu | Next projesi |
| simayahi, Derinay | Next projeleri | Ayrıntı `knowledge/` |
| DigyNotes | Kişisel not ve içerik takibi | Arşiv |

Tema ve tasarım ayrıntısı: `knowledge/themes/<proje>.md`.

## Kalıcı İzinler

Ahmet'in kendi depolarında (GitHub `ahmetakyapi/*`, dev-starter dahil) derleme ve
testler temizse main'e alma ve canlı yayın için onay beklenmez: PR açılır,
bekletilmeden birleştirilir, sonra canlıda doğrulanır ve raporlanır. Force-push
yok. (2 Ocak 2027: "Boyle pr actiktan sonra merge icin beklemeyelim merge
yapabiliriz build basariliysa".)

Şirket ve başkasına ait depolarda (ör. Nar Sistem) main'e alma ve production
yayını için sorulur.
