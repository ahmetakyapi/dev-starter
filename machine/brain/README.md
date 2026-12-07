# brain/ — Kişisel Hafıza

Ajanın her işten önce okuduğu, Ahmet'i anlatan dört kısa dosya. Amaç:
aynı şeyi iki kez söyletmemek. Bir şeyi ikinci kez anlatmak zorunda kaldıysan
burada bir satır eksik demektir.

| Dosya | Ne | Ne zaman yüklenir |
|---|---|---|
| `me.md` | Kim, nasıl çalışır, nasıl karar verir, **karar yetkisi** (sormadan / sor) | Her oturum (`machine/CLAUDE.md` içe aktarır) |
| `voice.md` | Nasıl yazılır: sohbette, arayüzde; sevilen ve reddedilen örnekler | Her oturum |
| `taste.md` | Sevilen 5, nefret edilen 5, her zaman, asla, çıta, **ret günlüğü** | Her oturum; `design-reviewer` ve `content-editor` işe bununla başlar |
| `facts.md` | Projeler, adresler, kalıcı yayın izinleri | İstek üzerine: proje ya da izin geçen işte |

## Bakım

- **Her dosya bir sayfa** (en çok 80 satır, `scripts/health-check.sh` denetler).
  Her oturumda okunan dosya uzadıkça içindeki bir satır gözden kaçar; uzayan
  dosya ikiye bölünür.
- **Yeni bilgi tarihiyle eklenir**; yanlışlanan satır düzeltilir ve ne değiştiği
  söylenir. Silmek yerine düzeltmek.
- **Ret günlüğü** zevki yazıya döken asıl kanal: kullanıcı bir işi geri
  çevirdiğinde nedeni tek satırla aynı turda girer (kullanıcının kendi sözü
  olduğu için ayrıca onay istemez; `rules/self-improvement.md` → Onay İlkesi).
- **Haftalık temizlik** `/evolve` adım 2'de: bayat, çelişen ya da iki kez yazılmış
  satırlar listelenir, her biri için kullanıcıya sorulur.
- Depo herkese açık: buraya yalnız zaten herkese açık iş bilgisi yazılır. Kişisel
  ve gizli bilgi Claude Code hafızasında kalır.

Kararın gerekçesi: `knowledge/decisions.md` → "Kişisel Hafıza, Eval ve Gece Önerisi".
