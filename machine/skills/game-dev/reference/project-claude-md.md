# Oyun Projesinin CLAUDE.md'si ve Görev Skill'leri

Ajanla geliştirilen oyunlarımızda iki şey işi hızlandırdı: kısa ve her
oturumda yüklenen bir `CLAUDE.md` (sek-sek, Dungeon Mates) ve tekrarlanan
her iş için oyunun kendi görev skill'i (Dungeon Mates'te 15: yeni boss,
sınıf, canavar, eşya, ses, mod, denge değişikliği, ağ kodu, yayın…).

## CLAUDE.md

Şablon: `../assets/CLAUDE.game.md` (bu skill'in `assets/` klasörü). Kurallar:

- ~150 satır, her oturumda gereken: oyunun tek paragraflık tanımı, altın
  kurallar, kısa dizin haritası, "iş → nereden" tablosu, doğrulama sırası.
- Konu ayrıntısı `.claude/rules/<konu>.md` dosyalarında, `paths:`
  frontmatter'ıyla (ör. `game/boss*.ts` açılınca `bosses.md` yüklenir).
- Uzun dosya haritası `.claude/proje-haritasi.md` (otomatik yüklenmez).
- Her yeni araç ya da ders öğrenildiğinde tabloya bir satır.

## Görev Skill'i Kalıbı

```md
---
name: add-<şey>
description: Yeni bir <şey> eklerken kullan. <Dokunulan tablolar, dosyalar, doğrulama — tetik kelimeleri>.
---

# Yeni <Şey> Ekle

Arka plan: `.claude/rules/<konu>.md`. Örnek: **<var olan bir örnek>** — her
tabloda onun satırını kopyala.

## 1. Veri
| Dosya | Ne eklenir | Örnek |
|---|---|---|

## 2. Sim / Sunucu
## 3. Çizim, Ses, HUD
## 4. Metin (Türkçe önce)

## Doğrula
- `npm test -- <ilgili>` · çözücü/bot · göz turu (iki boyut)
- Bitti sayılmaz: <bu şeye özgü tuzaklar>
```

- Ön ad tutarlı (`add-*` ya da Türkçe `yeni-*`), açıklama "ne zaman kullan"
  der; gövde bir dosya tablosu ve bir doğrulama bölümü.
- Örnek her zaman oyunun içinden gerçek bir varlıktır, uydurma değil.
- Skill yazmak için eşik: aynı iş ikinci kez yapılınca.

## Önerilen İlk Görev Skill'leri (türe göre)

| Tür | Skill'ler |
|---|---|
| Platformer | `yeni-bolum`, `yeni-mekanik`, `yeni-dusman`, `yeni-mod`, `yayinla` |
| Araç | `yeni-bolum` (park/parkur), `yeni-arac`, `denge`, `yayinla` |
| Zindan / co-op | `add-monster`, `add-boss`, `add-weapon`, `netcode`, `balance-change`, `release` |
| Günlük bulmaca | `yeni-bulmaca-turu`, `uretec-ayari`, `yayinla` |
| Mini oyun platformu | `yeni-mini-oyun` (kayıt nesnesi + kabuk), `olcum` |

## Alt Ajanlar (isteğe bağlı)

sek-sek'te üç oyun içi alt ajan var: `level-designer` (bölüm tasarımı),
`artist` (çizim), salt okur `verifier` (doğrulama, düzenleme yetkisi yok).
Doğrulayıcı ajan oyunun bütün betiklerini koşar ve bulgu yazar; düzeltmeyi
ana oturum yapar.

## Yayın Skill'i

`yayinla`/`release`: sürüm notu (Türkçe, oyuncunun diliyle), doğrulama
sırası, tek commit, push, Vercel durumu, canlıda bir tur, mobil hedefse
`build:mobile` ve mağaza sürüm numarası (iOS `CFBundleShortVersionString`,
Android `versionCode` +1).
