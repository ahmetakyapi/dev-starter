# proposed/ — Haftalık Tur Önerileri

> Değişti (2026-12-15): öneriler artık onay beklemez. Kullanıcı iş verince tur
> koşar, öneriler uygulanır, dosyaya `> İşlendi: <tarih> (otomatik)` girer,
> sonra işe dönülür (`rules/self-improvement.md` → Haftalık Tur). Aşağıdaki
> "Karar" kutusu kayıt içindir; kullanıcı sonradan geri çevirirse geri alınır.

Haftalık inceleme (`/retro hafta`) ve hafıza temizliği önerilerini buraya
yazar: `knowledge/proposed/YYYY-MM-DD.md`. **Gerçek dosyalara dokunulmaz.**
En yeni dosyanın tarihi bir sonraki turun başlangıcıdır (kapsam son turdan
bugüne, sabit bir hafta değil). Kullanıcı okur, her maddeye "evet", "hayır" ya da
düzeltme yazar; onaylananları bir sonraki oturum işler ve dosyanın başına
`> İşlendi: YYYY-MM-DD` satırını ekler. Reddedilen öneri de bilgidir: nedeni
söylendiyse `machine/brain/taste.md` → Ret Günlüğü'ne girer.

Kural kaynağı: `rules/self-improvement.md` → Onay İlkesi. Öneri dosyası bir
taslaktır; onaysız öneri hiçbir zaman kurala dönüşmez.

## Öneri Dosyası Biçimi

```markdown
# Öneriler — 2026-12-08

Kapsam: 2026-11-24 → 2026-12-08 · git log (14 commit) · inbox (3 not)

## 1. taste.md → Ret Günlüğü
- Öneri: "2026-12-08 — Kartlarda üç renkli rozet — tek aile dışı renk."
- Kanıt: Açılış Zili oturumu, kullanıcının sözü "rozetler çok renkli olmuş".
- Karar: [ ]
```

Bir koşuda en çok beş öneri. Her önerinin kanıtı olur: hangi düzeltme, hangi
tekrar, hangi commit.

## Hatırlatma

`hooks/session-brief.sh` her oturum başında (hangi projede olursa olsun) iki
durumda tek satır basar, model kullanıcıya ilk cevabında söyler:

- Bu klasörde `> İşlendi` satırı olmayan bir öneri dosyası varsa: işlenmeyi bekliyor (ilk işten önce uygulanır).
- Son turun üzerinden 7 gün geçtiyse **ve** o günden beri dev-starter'da ya da
  o projede commit atıldıysa veya gelen kutusunda işlenmemiş not varsa:
  `/retro hafta` zamanı. İş yapılmayan haftada susar.

Kapatmak için ortam değişkeni: `DEV_STARTER_REMINDERS=0`.
