# Self-Improvement — Sürekli Öğrenme Kuralları

**Kural**: Ekosistem her işten ders çıkarır; ama agent, bilgi ve kural
dosyalarını **onaysız değiştiremez**. Modelin öz-değerlendirmesi yanlıdır —
otomatik "gece dersi çıkarma" cazip ve yanlış. Agent taslak üretir, insan seçer.
Haftalık inceleme (`/retro hafta`) önce `knowledge/proposed/<tarih>.md` yazar.
Tek istisna haftalık turdur: önerileri onay beklemeden uygular (aşağıda "Haftalık Tur").

---

## Öğrenme Kanalları

| Kanal | Tetik | Araç |
|-------|-------|------|
| Compound mikro-adımı | Her story DONE olunca | `rules/dev-cycle.md → 8` (üç soru) |
| Retro | Oturum/faz/iş bitince, istek üzerine | `/retro` |
| Bugfix kaydı | Her fix'te | `/fix` adım 6; `hooks/quality-scan.sh` testsiz fix'te hatırlatır |
| Release bilgi toplama | Yayın sonrası | `phases/release-maintenance.md` → Knowledge Capture |
| Ekosistem gelişimi | Periyodik / istek üzerine | `/evolve` (sağlık + tazelik + dış tarama) |
| Araştırma | Bilinmeyen alan açılınca | `/research` → `docs/research/` |
| Ret günlüğü | Kullanıcı bir işi geri çevirince | `machine/brain/taste.md` / `voice.md` → tek satır, aynı turda |
| Hayır defteri | Kullanıcı önerilen bir fikri almayınca | Projede `docs/DECLINED.md`, ekosistemde `knowledge/declined.md` → tek satır, aynı turda; öneri yazan her akış önce onu okur |
| Gelen kutusu | Gün içi not, can sıkıntısı | `knowledge/inbox.md` → `/retro inbox` dağıtır |
| Haftalık inceleme | Oturum başı uyarısı (son turdan 7+ gün ve o günden beri iş varsa) | Kullanıcı iş verince önce `/retro hafta` → `knowledge/proposed/`, öneriler hemen uygulanır, sonra işe dönülür (aşağıda "Haftalık Tur") |
| Eval | Skill/subagent değişince, yeni model çıkınca | `/eval <ad>`; gerçek işte yanılınca örnek `evals/<ad>/cases/`e |

## Onay İlkesi

- Agent `knowledge/`, `rules/`, `guides/`, `CLAUDE.md` ve `machine/CLAUDE.md`
  için **taslak önerir**; kullanıcı onaylamadan yazmaz. Tek istisna:
  kullanıcının o anda açıkça istediği güncelleme. Kullanıcının kendi sözüyle
  verdiği ret ya da kural (`machine/brain/` ret günlüğüne ya da Hayır defterine tek satır) bu
  istisnaya girer: söz onun, kayıt yalnız onu yazar.
- Her taslak kanıt taşır: hangi olay/commit/çıktı bu dersi doğurdu.
- Koşu başına en fazla 1-2 damıtılmış ders — her pürüz ders değildir;
  dosyaları şişirmek öğrenme değil gürültüdür.

## Haftalık Tur (Onay İlkesi'nin istisnası, 2026-12-15)

Kullanıcının isteği: "iş söylediğimde otomatik iyileştirme turunu yapsın,
sonra işi devam ettirsin, beni bekleme". Oturum başı uyarısı tur zamanını ya
da işlenmemiş öneriyi bildirince, kullanıcı ilk işi verdiğinde:

1. `/retro hafta` öneri dosyasını yazar (en çok beş öneri, her biri kanıtlı).
2. Öneriler onay beklemeden uygulanır (`/retro onay` adımları); dosyaya
   `> İşlendi: <tarih> (otomatik)` girer.
3. Tek commit; ekosistem kodu değiştiyse `npm run ci:local` temiz olmadan
   main'e gitmez. Sonra kullanıcının işine dönülür; ilk cevapta tek satır özet.

Sınırlar (bunlar yine onay ister ya da yalnız öneri olarak kalır): silme ve
geri alınamaz değişiklik, başka bir proje deposu (onun ROUTEMAP'ine not),
kullanıcının sözü olmadan `machine/brain/` kişilik satırı, kanıtı olmayan
öneri, dosya tavanını aşan büyüme. Kullanıcı bir değişikliği geri çevirirse
geri alınır, nedeni ret günlüğüne.

## Terfi Merdiveni

```text
1 kez yaşanan hata        → knowledge/mistakes.md kaydı (+ guides'a önleyici adım)
Aynı ders 3. kez          → rules/ dosyası (ya da mevcut kurala madde)
Kural sık çiğneniyor      → hooks/ davranış kontrolü (script + settings.json + test)
3. kez elle yazılan parça → snippets/ (+ katalog kaydı)
```

Merdivenin her basamağı `CLAUDE.md → Bu Dosyaları Güncelleme` prosedürünü izler.

## Çelişki ve Bayatlama

- Yeni ders mevcut `patterns.md`/`guides/` içeriğiyle çelişiyorsa eski kayıt
  **silinmez**, işaretlenir: `**Durum**: bayat (yerine: #N / guides/X § Y)`.
  Sessiz çift kaynak, bu deponun en pahalı hata sınıfıdır.
- `decisions.md`de değişen karar "Değişti (tarih)" alt başlığıyla eklenir;
  eskisi tarihçedir.
- Tazelik denetimi `/evolve`un işidir: mistakes indeks uyumu, 60+ günlük
  denetim/radar, patterns ↔ mistakes çelişkisi.

## Boy Tavanları

Bilgi dosyası büyümesi context bütçesini yer. `scripts/health-check.sh` uyarır:

| Dosya | Tavan (satır) |
|-------|---------------|
| `knowledge/mistakes.md` | 2200 |
| `knowledge/patterns.md` | 1600 |
| `CLAUDE.md` (kök), `machine/CLAUDE.md` | 200 |
| `machine/brain/*.md` (her oturumda okunur) | 80 |

Tavana yaklaşınca çözüm silmek değil **katmanlamak**: eski stack kayıtları
`knowledge/archive/`e taşınır, yerinde indeksten tek satır kalır.
