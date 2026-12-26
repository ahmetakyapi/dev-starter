---
description: Ekosistemin kendi gelişim turu — health-check + canlı proje denetimi + bilgi tazeliği + web araştırması ("benzer araçlar ne ekledi"). Öncelikli iyileştirme listesi üretir; onaylananları uygular. dev-starter'ın kendisini geliştirir. Yalnız ~/dev-starter deposunda.
argument-hint: "[odak — boşsa tam tur: altyapı | bilgi | rakip]"
---

# /evolve — Ekosistem Kendini Geliştirir

Odak: **$ARGUMENTS** (boşsa üç eksen de). Bu komut yalnız `~/dev-starter`
deposunda yüklüdür (`machine/bootstrap.sh` → `REPO_ONLY_COMMANDS`; başka
projeye bağlanmaz). Yollar depo köküne göredir.

1. **Altyapı sağlığı** (komutlarla):
   - `bash ~/dev-starter/scripts/health-check.sh` — hata ve uyarıları listele
   - `bash ~/dev-starter/scripts/test-hooks.sh` — davranış testleri
   - `cd ~/dev-starter && npm test` — paket sözleşmesi
2. **Bilgi tazeliği**:
   - `knowledge/mistakes.md`: indeks ↔ kayıt uyumu; son kayıtların ilgili
     `guides/` adımı var mı (`CLAUDE.md → Bu Dosyaları Güncelleme`)
   - `knowledge/tech-radar.md` ve `live-projects-audit.md`: son gözden geçirme
     60+ gün eskiyse yeniden denetim öner (`scripts/audit-project.sh`)
   - `knowledge/design-references.md`: 60+ gün eskiyse her bağlantıyı aç,
     hala tamamen ücretsiz mi bak; ücretli olan "Bilinçli Olarak Dışarıda"ya iner
   - `knowledge/references.md`: bağlantılar hala açılıyor mu; kapanan siteye
     "Durum" sütununda tarih düş, satırı silme
   - `patterns.md` ↔ `mistakes.md` çelişkisi: yeni kayıtların düzelttiği şeyi
     hala öğreten desen var mı
   - **Haftalık hafıza temizliği** `machine/brain/`: bütün dosyaları oku; bayat,
     iki dosyanın çeliştiği ya da iki kez yazılmış her satırı listele. Her biri için
     kullanıcıya sor, sormadan değiştirme. Uzayan dosya (> 80 satır) ikiye bölünür.
     `taste.md` ret günlüğünden kullanıcının yazmadığı kuralları çıkar: "kuralların
     şöyle görünüyor, kanıtı şu satırlar" (yazılmamış kural bulunursa öneri).
   - `evals/`: her eval son 30 günde koşuldu mu (`results/`); skill ya da hedef
     dosya o zamandan beri değiştiyse `/eval <ad>` öner
   - Son turdan beri model değiştiyse `/doctor prompt-audit`: eskiyen, çelişen ve
     kapsamsız üslup kuralları (ölçüt `.claude/rules/orchestration.md` → Modele uyum).
     Betikten: `claude -p "/doctor prompt-audit" --permission-mode plan`, arka planda; uzun sürer
   - **Sistem nabzı**: `npm run pulse -- <proje klasörü...>` (yalnız Ahmet'in kendi
     projeleri; klasörü bilmiyorsan sor). "Eski sürüm" yenilenir; "Değiştirilmiş" ve
     "Kendi yazmış" için neden kütüphanedeki yetmedi diye projeye bak: bir prop, bir
     varyant ya da "böyle kalsın". Aynı sapma iki projedeyse kütüphane adayıdır. Proje adı
     ve içeriği bu depoya yazılmaz (depo herkese açık), yalnız sohbette söylenir.
3. **Dış tarama** (`researcher` subagent'ı): Claude Code ekosistemi ve benzer
   starter/orkestrasyon projelerinde (spec-kit, BMAD, agent-os, claude-flow
   vb.) son dönemde öne çıkan desenler; her bulgu kaynaklı ve "dev-starter'a
   uyarlanırsa ne kazandırır" cümlesiyle. Çıktı:
   `~/dev-starter/docs/research/evolve-<tarih>.md` (dizin yoksa oluştur).
4. **Öncelikli liste**: önce `knowledge/declined.md`yi oku; oradaki fikir, koşulu
   gerçekleşmedikçe listeye girmez. Bulguları etki × çaba ile sırala, en çok 7 madde.
   Kullanıcıya sun; her maddenin "yapılırsa hangi dosyalar değişir" satırı olsun.
5. **Onaylananları uygula** — ekosistem prosedürleriyle: yeni hook → script +
   settings.json + test-hooks testi; yeni komut → `.claude/commands/` +
   CLAUDE.md tablosu; kural → `rules/` + AGENT_PROTOCOL referansı. Sonunda
   health-check yeniden koş, CHANGELOG'a işle. Kullanıcının almadığı madde nedeniyle
   `knowledge/declined.md`ye tek satır girer.

Kural: `rules/self-improvement.md` — bu komutta onaysız kural/bilgi
dosyası değişmez (onaysız uygulama yalnız haftalık turun istisnasıdır); her uygulanan madde CHANGELOG'da bir satırdır.

Çıktı: sağlık özeti (health-check ve test-hooks son satırları), bayatlayan
bilgi dosyaları, dış tarama raporunun yolu, öncelikli liste (en çok 7) ve
uygulananların dosya listesi.
