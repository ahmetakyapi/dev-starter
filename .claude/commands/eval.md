---
description: Bir skill ya da subagent'ı cevabı bilinen örneklerle sınar — betik kontrolü + farklı modelden GEÇTİ/KALDI hakemi, puan tablosu, en kötü üç örnek ve tek öneri. "iyilestir" ile kendi kendine iyileştirme döngüsü (tek hedef dosya, tek değişiklik, puan artarsa commit). "eval çalıştır", "bu skill iyileşti mi", "skill'i test et" dendiğinde kullan.
argument-hint: "<ad> [iyilestir [N]] [x3]"
---

# /eval — Ajanı Sına

Argüman: **$ARGUMENTS** · Yöntem: `~/dev-starter/evals/README.md`

**Eval'i bul:** önce çalışılan projede `evals/<ad>/`, yoksa `~/dev-starter/evals/<ad>/`.
`eval.json` → `worker`, `target`, `task`, `grader`, `runsPerCase` (`x3` argümanı 3 yapar).

## Puan Modu (varsayılan)

1. **Öz-sınama:** `node ~/dev-starter/scripts/eval-check.mjs <eval> --self-test`.
   Kırılırsa dur: önce örnekler ya da kontroller düzelir.
2. **Çalıştır:** `cases/` altındaki her örnek için `worker` subagent'ına (yoksa
   genel ajana) `task.md` + `input.md` verilir. Önceki konuşmadan hiçbir şey
   taşınmaz; skill yalnız kendi dosyalarıyla çalışmalı. Aynı anda en çok 20 alt
   ajan koşar (küçük ve salt okur işler; `AGENT_PROTOCOL`deki 3-4 sınırı kod yazan ajan içindir): 8 örnek × 3 tekrarı 16 + 8 diye iki dalgada gönder (fazlası
   "Concurrent subagent limit" hatasıyla düşer).
   Çıktı: `results/<tarih>/<örnek>[-k].md`. Süreyi ve token'ı not et.
3. **Betik kontrolü:** her çıktı için
   `node ~/dev-starter/scripts/eval-check.mjs <eval> <örnek> <çıktı>`. Eval klasöründe
   kendi betiği varsa (ör. `scan-check.mjs`) o da koşulur; ikisi ayrı satırda raporlanır.
4. **Hakem:** örnek başına bir subagent, **çalışanla farklı model**le
   (`model` parametresi), `grader.md` + `input.md` + `great.md` + `notes.md` ve o
   örneğin tekrarlarını okur, her çıktıyı birbirinden bağımsız puanlar ve
   biçimdeki cevabı döndürür (8 hakem, 24 değil). Hakemin kodla ya da `target`la işi yoktur.
5. **Rapor:** `results/<tarih>.md`: örnek × (betik, hakem soruları) tablosu,
   geçme oranı (geçen kontrol / toplam kontrol), örnek başına süre ve maliyet,
   üç tekrarda tutarsız örnekler, **en kötü üç örnek ve neden**, en çok hatayı
   düzeltecek **tek** öneri (`target`ta hangi satır).

## İyileştir Modu (`iyilestir [N]`, varsayılan N = 20)

Düzenlenebilen **tek dosya** `target`. `cases/`, `holdout/`, `grader.md`,
`eval.json` ve `task.md`ye dokunulmaz; dokunma gereği doğarsa döngü durur ve sorar.

```text
taban puanı al (Puan Modu)
tekrarla en çok N kez:
  1. hataları oku, en sık olanı seç
  2. target'ta onu düzeltecek TEK küçük değişiklik (gerekçesiyle: "X, çünkü Y")
  3. Puan Modu'nu yeniden koş
  4. oran arttıysa: commit  "test(eval): <ad> — <değişiklik> (<önce> → <sonra>)"
     artmadıysa:  adım 2'deki değişikliği Edit ile geri yaz; `git diff -- <target>` boş olmalı,
                  değilse dur (`git checkout --` bu depoda deny)
  5. log.md'ye tek satır
  oran ≥ stopAt ise erken dur
sonunda holdout/ örneklerini bir kez koş ve ayrı raporla
```

Commit'ler çalışma dalına gider; main'e alma ayrı karar. Bir oturumda en çok
iki üç commit kuralı (`machine/brain/taste.md`) burada istisnadır: her commit
geri alınabilir bir deney kaydıdır; döngü bitince tek commit'e ezmek
kullanıcıya önerilir.

## Rapor

```text
EVAL: <ad> · <tarih> · çalışan <model> · hakem <model>
Geçme oranı: %NN (betik %NN · hakem %NN) · örnek başına ~Ns, ~N token
En kötü üç: <örnek> — <neden> (×3)
Öneri: <target> → <tek değişiklik>
[iyilestir] deneme N, tutulan K · %AA → %BB · saklı örnekler %CC
Kayıt: evals/<ad>/results/<tarih>.md · log.md
```
