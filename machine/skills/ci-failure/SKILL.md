---
name: ci-failure
description: GitHub Actions ya da Vercel kırmızıya düştüğünde (e-postada "Run failed", "PR run failed", "Preview deployment failed", PR'da kırmızı check) kök nedeni günlükten bulup kalıcı olarak kapatmak için kullan. Günlüğü okur, hatayı sınıflar, düzeltir, aynı hatanın tekrarını önleyen kuralı projeye yazar. "CI kırıldı", "run failed", "deploy failed", "önizleme hata verdi", "maillerde hata var" dendiğinde ve push sonrası kırmızı check görüldüğünde kullan.
---

# CI Kırmızısı — Bul, Kapat, Bir Daha Olmasın

Kırmızı bir koşu tek seferlik bir sorun değil, bir bilgidir: ya kod bozuk ya
yerel kontrol eksik ya da süreç yanlış. Yeşile çevirmek yetmez; aynı e-posta bir
daha gelmesin diye nedeni projenin kurallarına yazılır.

## 1. Topla

- E-postadan: `"Run failed" OR "PR run failed" OR "deployment failed"`; depo ve
  commit kısa kimliği konu satırında.
- GitHub'dan: `gh api "repos/OWNER/REPO/actions/runs?per_page=30"` →
  `conclusion`, `head_branch`, `event`, `head_sha`.
- Her kırmızı için aynı dalda SONRAKİ koşuya bak. Sonraki koşu yeşilse hata
  kendiliğinden kapanmış olabilir; yine de nedeni 3. adımda sınıfla, çünkü
  "düzeldi" çoğu zaman "bir sonraki push düzeltti" demektir ve kural eksik
  kalmıştır.

## 2. Günlüğü Oku (tahmin etme)

```bash
gh api "repos/OWNER/REPO/actions/runs/RUN_ID/jobs" --jq '.jobs[] | select(.conclusion=="failure") | .id'
gh api "repos/OWNER/REPO/actions/jobs/JOB_ID/logs" | grep -nE "##\[error\]|FAIL|Error|✗|×" | head -40
```

Vercel önizlemesinde e-posta yalnız "Command exited with 1" der; günlük için
Vercel paneli ya da aynı commit'i yerelde `npm run build` (projede
`vercel-build` varsa o) ile derlemek gerekir.

## 3. Sınıfla

| Sınıf | İşaret | Kalıcı çözüm |
|---|---|---|
| Yarım iş push'u | `wip`, "ara kayıt" commit'i; önizleme derlemesi düşüyor | Ajan dallarının önizlemesini kapat (`vercel.json` → `"git": { "deploymentEnabled": { "claude/**": false } }`); projenin CLAUDE.md'sine "iş bitmeden push yok" |
| Yerelde koşmayan kontrol | CI'da kırılan adım yerelde hiç çalıştırılmamış (tarayıcı testi, kapsam, bayat üretilmiş dosya) | Projeye CI'ın yerel aynası (`ci:local`) ya da eksik adımı ekle; tarayıcı gerektiren hatayı tarayıcısız yakalayan küçük bir test yaz |
| Zamanlama / yavaş makine | `Test timed out in 5000ms`, Playwright `TimeoutError` yalnız CI'da | Testin gerçek süresini ölç; zaman aşımını o teste ya da yapılandırmaya gerekçeli yaz; bekleme koşulunu sabit süre yerine duruma bağla |
| Gerçek hata | Aynı adım yerelde de kırılıyor | Düzelt ve hatayı yakalayan testi ekle |
| Yanlış yerden tetikleme | Yayın, dağıtım ya da elle tetikleme ana dal dışından | İş akışına dal denetimi ekle (yalnız `main`) |
| Dış servis | Ödeme, kota, token süresi, servis kesintisi | Kod değil; sahibine tek cümleyle bildir |

## 4. Kapat

1. Düzeltmeyi dalda yap; CI'ın yerelde koşabilen bütün adımlarını çalıştır
   (alt küme seçme). Tarayıcı isteyen adım yerelde koşamıyorsa push'tan sonra
   CI sonucunu bekle; kırmızıysa aynı turda düzelt, yarım bırakma.
2. Önleyici kuralı yaz: projenin `CLAUDE.md`'sine tarihli, tek paragraflık
   kural; dev-starter'da `knowledge/mistakes.md`'ye **Hata / Sebep / Çözüm /
   Kural** kaydı. Kural somut olsun: komut, dosya, eşik.
3. PR aç ve koşusunun yeşil olduğunu gör. Birleştirme sahibinindir: ancak bu işte
   istediyse ya da deponun kuralı izin veriyorsa birleştir, sonra `main` koşusuna da bak.

## 5. Raporla

Her kırmızı için tek satır: depo, ne kırıldı, sınıfı, ne yapıldı (ya da
"kendiliğinden kapanmış, kural zaten vardı"), eklenen kural.
