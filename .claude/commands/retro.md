---
description: Retrospektif — oturum/iş bitiminde sinyalleri toplar (düzeltmeler, sürtünme, yeni desenler), kanıtıyla sunar ve ONAYLA bilgi tabanına işler (mistakes/patterns/decisions + guides adımı). Sürekli öğrenme döngüsünün komutu.
argument-hint: "[kapsam — boşsa bu oturum; 'story STORY-NNN', 'faz', 'hafta', 'inbox' ya da 'onay']"
---

# /retro — Dersleri Bilgi Tabanına İşle

Kapsam: **$ARGUMENTS** (boşsa bu oturum).

Kuralların kaynağı: `~/dev-starter/rules/self-improvement.md` — agent taslak
önerir, **onaysız yazamaz**; koşu başına en fazla 1-2 damıtılmış ders.

**Kipler:** `hafta`, `inbox` ve `onay` aşağıda. `inbox` gerçek dosyaya yazmaz; `hafta` öneri
dosyasını yazar ve önerileri **onay beklemeden uygular** (2026-12-15, kullanıcının isteği;
sınırlar `rules/self-improvement.md` → Haftalık Tur).

- **`hafta`** (haftalık; oturum başındaki uyarı tur zamanını bildirir, kullanıcı ilk işi
  verince kendiliğinden koşar, öneriler uygulanır, sonra işe dönülür):
  **kapsam son turdan bugüne**: `~/dev-starter/knowledge/proposed/` altındaki en yeni
  `YYYY-MM-DD.md` dosyasının tarihi başlangıçtır, hiç yoksa son 30 gün. Sabit "son 7 gün"
  değil: bir hafta hiç çalışılmadıysa bir önceki aralık da kapsama girer. O aralıkta
  dev-starter'ın ve çalışılan projelerin `git log --since=<tarih>` çıktısını, `inbox.md`yi
  ve erişilebilen oturum kayıtlarını oku. Kullanıcının her düzeltmesini, iki kez istemek
  zorunda kaldığı her şeyi ve elle birden fazla yapılan her işi listele. Her biri için
  `machine/brain/`, `knowledge/` ya da bir skill'de **tam olarak** neyin değişeceğini
  kanıtıyla öner; en çok beş öneri. Çıktı `~/dev-starter/knowledge/proposed/<bugün>.md`
  (biçim: o klasörün README'si; ilk satırda kapsam: `Kapsam: <başlangıç> → <bugün>`).
  Aralıkta kayda değer bir şey yoksa yine dosya yazılır ve ilk satırına
  `> İşlendi: <bugün> (öneri yok)` girer: bir sonraki tur bu tarihten başlar, oturum başı
  uyarısı da onu bekleyen öneri saymaz. Elle tekrar edilen iş skill adayıdır: öneriye "skill olarak yaz" diye girer.
- **`inbox`**: `~/dev-starter/knowledge/inbox.md`deki işlenmemiş satırları oku, her birinin
  hedefini (taste, voice, facts, mistakes, patterns, bir projenin ROUTEMAP'i, can
  sıkıntısı) öner. Onaylananı yaz ve satırın başına `✓ <hedef>` ekle.
- **`onay`**: `proposed/` altında işlenmemiş dosya varsa kullanıcının kararlarını uygula,
  dosyaya `> İşlendi: <tarih>` ekle; ret nedeni söylenen öneri `taste.md` ret günlüğüne.

Varsayılan kip (bu oturum):

1. **Sinyal topla** (kanıtla):
   - Bu oturumda kullanıcının düzelttiği/geri çevirdiği işler
   - İki kez denenen şeyler (Gate FIX döngüleri, GATE-LOG kayıtları)
   - `git log` + diff: fix commit'leri, geri alınan değişiklikler
   - Kendini kanıtlamış yeni desen/karar (üçüncü kez elle yazılan şey snippet'liktir)
2. **Sınıfla** — her bulgu için hedef dosyayı belirle:
   | Bulgu | Hedef |
   |-------|-------|
   | Bir kez yaşanmış, tekrarlanabilir hata | `~/dev-starter/knowledge/mistakes.md` (sıradaki numara + kategori + indeks satırı) |
   | Hatayı önleyecek adım | ilgili `~/dev-starter/guides/` dosyasına ✅/❌ örnekli adım |
   | Kendini kanıtlamış desen | `~/dev-starter/knowledge/patterns.md` |
   | Değişen karar | `~/dev-starter/knowledge/decisions.md` ("Değişti (tarih)" başlığıyla, eskisi silinmez) |
   | Proje bitti | `~/dev-starter/knowledge/themes/<proje>.md` (DESIGN.template ile) |
   | Ahmet hakkında kalıcı bilgi, reddedilen iş, yazı tercihi | `~/dev-starter/machine/brain/` (`me`, `taste` ret günlüğü, `voice`, `facts`) |
   | Elle iki kez yapılan çok adımlı iş | yeni skill önerisi (`.claude/rules/orchestration.md` → Skill Yazımı) |
   | Ajanın gerçek işte yanıldığı örnek | `evals/<ad>/cases/<tarih>/` (girdi + harika cevap + neden) |
3. **Taslakları sun**: her biri için dosya + eklenecek metin + kanıt satırı.
   Kullanıcı seçer; seçilenleri yaz, seçilmeyeni bırak.
4. **Terfi kontrolü**: aynı ders mistakes.md'de 3. kez mi? → `rules/` dosyası
   öner. Kural sık mı çiğneniyor? → `hooks/` davranış kontrolü öner
   (`~/dev-starter/CLAUDE.md → Bu Dosyaları Güncelleme` prosedürleriyle).
5. Çelişki taraması: yeni ders mevcut patterns/guides ile çelişiyorsa eski
   kaydı "bayat → #N" işaretle (sessiz çift kaynak bırakma).

Çıktı: işlenen kayıtların listesi (dosya + başlık) ya da "kayda değer ders yok".
