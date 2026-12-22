---
name: setup-audit
description: Bir deponun Claude Code kurulumunu uzun, gözetimsiz oturumlara göre denetler ve düzeltir — CLAUDE.md sadeleştirme (kod turu, büyük harfli YASAK/ASLA, gerekçesiz kural), geri alınamayan işler için deny kuralları, Stop kancası + ./scripts/check.sh, verify skill'i, önce kabul testleri, REVIEW.md, taze bağlamlı inceleme, koordinatör/iş parçacığı düzeni. "Kurulumu denetle", "rethinking claude code", "best practice'lere göre düzelt", "ajanları/kuralları iyileştir", "CLAUDE.md'yi sadeleştir", "uzun oturuma hazırla", "deny kuralı ekle", "Stop kancası kur" dendiğinde ve yeni projenin ilk gününde kullan.
---

# Kurulum Denetimi — Rehberlik İstemden Kuruluma Taşındı

Modeller iyileştikçe ve oturumlar uzadıkça en iyi pratik istemden çıkıp
kuruluma geçti: CLAUDE.md, kurallar, skill'ler, alt ajanlar, izinler, sandbox,
kancalar, CI ve inceleyiciler. Döngüden çıktığın her yerde işi başka biri
devralmalı: **model** (yönlendirme), **otomatik mod** (onay), **deny kuralı ve
ortam** (hayır demek), **test, kanca, CI ve taze bir inceleyici** (denetim),
**sen ya da ana oturum** (oturum başlatmak).

Kaynak: Claude Code resmi rehberi "Rethinking Claude Code best practices"
(16 Aralık 2026). Bu skill onu Ahmet'in ekosistemine uyarlar: tek kişi, Türkçe,
Actions dakikası kıt, çoğu proje `main`e push'la yayına çıkar, oturumların
çoğu bulutta.

## 0. Değiştirilemez Çerçeve

- **Sahibinin kayıtlı kararı kazanır.** Projede "sahibinin isteği" diyen
  kural (doğrudan `main`e push, tek commit, CI bütçesi) bu skill'in önerisiyle
  çelişirse kural kalır; öneri raporda "karar Ahmet'in" diye durur. Neden:
  rehber ekip ve dal koruması varsayar, Ahmet tek başına çalışıyor.
- **Kod içi karar yorumları silinmez.** Sadeleştirme CLAUDE.md'deki tekrarı
  ve kod turunu alır, gerekçeyi değil.
- **Kullanıcının makine ayarlarına** (`~/.claude/settings.json`: `autoMode`,
  sandbox, ev dizini anahtarları) dokunulmaz; öneri olarak yazılır. Bulut
  oturumu o dosyayı zaten görmez.
- Önce denetim raporu, sonra düzeltme; düzeltme tek commit (proje kuralı).

## 1. Yönlendirme — CLAUDE.md'de Yalnız Kodda Görünmeyen Kalır

Her satır için sor: "Claude bunu koddan görebilir mi?" Görebiliyorsa çıkar.

| Çıkar | Neden |
|---|---|
| Klasör ağacı, tech stack listesi, "nerede ne var" turu | Claude kodu okur; tarif bayatlar. Bir satırlık işaretçi (`proje-haritasi.md`) yeter |
| "Derin düşün", "dikkatli ol" | Efor seviyesiyle ayarlanır |
| BÜYÜK HARFLİ YASAK / ASLA / ZORUNLU / MUTLAKA | Fazla geniş uygulanır; kuralı düz cümleyle ve gerekçesiyle yaz |
| Kapsamsız "kısa yaz", "dilbilgisinden kıs", "cümle kurma" | Yeni modeller harfiyen uyar, yanıt okunmaz olur. Sil; gerekiyorsa hangi metin ve okuyucu için olduğunu yaz |
| İki dosyada çelişen kural | Model temkinli olanı seçer; eskisini yeniye göre düzelt, yasak ya da onaysa sahibine sor |
| Adım adım prosedür | Hedefi bilen model adımı seçer; gerçek prosedür (yayın, yeni şehir) skill'e |
| Aylar önceki bir hatanın düzeltmesi | Muhtemelen başka bir modeldi; tekrar ediyor mu, bak (`mistakes.md`'de kalır) |
| Bir aracın denetleyebildiği şey (biçim, import sırası) | Linter ya da kanca her seferinde yapar |

Kalır: tam test/kontrol komutu, kodda adı geçmeyen dış hizmet, sahibinin
kararları, "neden"i olan kurallar. **Kural gerekçesiyle yazılır**: "API
uçlarında auth yardımcısını kullan, çünkü süresi dolan oturumu tazeliyor" —
gerekçe, yardımcının nerede gerekmediğini de söyler.

**Sert kural envanteri.** CLAUDE.md, kurallar, skill'ler ve ajanlardaki her
"asla/her zaman/zorunlu/yasak" satırını listele ve sınıfla:

| Sınıf | Nereye | Örnek |
|---|---|---|
| Deny kuralı | `.claude/settings.json` → `permissions.deny` | `git reset --hard`, `.env` okuma |
| Kanca | `.claude/hooks/` + `settings.json` | commit'te sır taraması, Stop'ta check.sh |
| CI denetimi | tek iş akışı, `./scripts/check.sh` | tip, lint, test, agentic dosya atıfları |
| Muhakeme | CLAUDE.md'de düz cümle + neden | "tasarım ara kararlarını kendin ver" |

Muhakemeye düşmeyen her kural yine CLAUDE.md'de tek düz cümleyle kalır, çünkü
otomatik mod ve proje iş parçacıkları onu okur. Tablo raporun ekidir.

**Eklenir: kontrolün miktarı.** Yeni modeller kendiliğinden çok test koşar. Üç
satır yeter: değişen yerin testi bir kez, bütün takım sonda bir kez; istenmeden
kıyas ölçümü yok, görülen başka iş listeye; zor hata ve migration'da serbest.
Projenin push öncesi tam kontrolü bununla azaltılmaz.

Model değişince `/doctor prompt-audit` koşulur, bulguları tek tek tartılır
(gerekçeli kural ve onay kapısı kalır). Kullanıcıya bırakılan: `/context`.

## 2. Onay — Otomatik Mod ve Eski İzinler

- Otomatik mod varsayılan. Ayrı bir sınıflandırıcı model proje içi okuma/
  düzenleme dışındaki her şeye bakar; zorla push gibi istenmemiş işi engeller.
  Riski azaltır, kaldırmaz; model bağımsız koruma deny kuralı ve ortamdır.
- **Geniş allow kuralları sınıflandırıcıyı atlar.** `Bash(git push *)`
  `git push --force`u da eşler. Projedeki `permissions.allow` listesini oku:
  yalnız okuma/denetim komutları kalsın (`npm test`, `git status`), yazan ya da
  yayınlayan komut allow'da durmasın.
- Öneri (kullanıcının dosyası): `autoMode.environment`a güvenilen depo ve
  alan adları, `"$defaults"` korunarak; `/auto-mode-setup` taslak çıkarır,
  `claude auto-mode critique` belirsiz kuralı bulur.

## 3. Hayır Demek — Deny Kuralları

Ölçüt: **"Claude bunu bir kez yanlış yaparsa geri alabilir miyim?"** Yanlış
kod geri alınır; çöpe giden commit'lenmemiş iş ya da sızan anahtar alınmaz.
Sohbette "bakmadan push etme" demek sıkıştırmadan sonra kaybolabilir; dosyadaki
kural kaybolmaz. Projenin `.claude/settings.json`una (paylaşılan):

```json
"deny": [
  "Read(.env)", "Read(.env.local)", "Read(.env.production)", "Read(.env.*.local)",
  "Bash(git reset --hard*)", "Bash(git * --hard*)", "Bash(git checkout -- *)",
  "Bash(git stash drop*)", "Bash(git clean *)", "Bash(git restore *)",
  "Bash(git push --force*)", "Bash(git push -f *)", "Bash(git push * --force*)",
  "Bash(gh pr merge *)", "Bash(npm publish*)", "Bash(drizzle-kit push*)"
]
```

- Sırlı dosyaları bul: `git ls-files --others --ignored --exclude-standard
  --directory`; sır taşıyan her biri için Read kuralı. `Read(.env)` alt
  klasörleri de kapsar (`Read(/.env)` yalnız kök).
- Betiklerden, CI'dan, README'den yayın/deploy/silme komutlarını listele
  (çalıştırma), her biri için deny ya da `ask` öner. Yayın komutu kullanıcının
  "commitle = push" kuralına giriyorsa `ask`, değilse deny.
- Bash kuralı yalnız komut METNİNİ eşler (`git checkout .` ya da `sh -c` ile
  geçer; onları sınıflandırıcı görür). Read kuralı `grep -r`, `source .env`
  gibi yolları kapatmaz — güvenlik sınırı değil, emniyet kemeri.
- Koruyucu dosyaların düzenlenmesi (`.claude/hooks/**`, `.claude/settings*.json`,
  `./scripts/check.sh`, onaylı kabul testleri) **`ask`** listesine: rehber deny
  der; Ahmet ajanların bu dosyaları kendisi geliştirmesini istediği için onay
  sorusu yeter.
- Yeni oturumda `/permissions` ile doğrulanır (kullanıcı adımı).

## 4. Ortam — Sandbox ve Bulut

- Deny kuralı komut metnini görür; `npm test`in koşturduğu bağımlılık `.env`i
  okuyup dışarı yollayabilir. Yerelde sandbox (`/sandbox`) bunu işletim
  sistemi düzeyinde keser; öneri kullanıcının dosyasına: `enabled`,
  `failIfUnavailable` açık; `allowUnsandboxedCommands`,
  `autoAllowBashIfSandboxed` kapalı; kabuktaki her token için
  `credentials.envVars` deny; test koşucusu asla `excludedCommands`da değil.
- Uzun iş bulutta: ayrı makine, `.env` ve SSH anahtarı yok, ağ sınırlı,
  API anahtarı ağ sırrı olarak istek makineden çıktıktan sonra eklenir.
  Ortam değişkenine yalnız test değeri; gerçek anahtar ağ sırrı.
- Kurulum betiği beş dakikanın altında kalır (önbelleğe alınır); veritabanı
  gibi servisler oturum başında koşmaz, `./scripts/check.sh` gerekirse başlatır.
- Bulutta deny kuralları ve kancalar yalnız oturumda tek depo varken geçer;
  proje iş parçacıklarında hiç geçmez. Orada koruma proje talimatı + CI.

## 5. Denetim — Bitti'yi Önceden Tanımla

1. **Önce kabul testleri.** Kod değişmeden önce "bitti"yi kullanıcı gözüyle
   tanımlayan küçük bir test seti yazdır, gözden geçir (son diff'ten çok daha
   kısa), commit'le. Birim testleri hepsi geçerken özellik kırık olabilir; zor
   kandırılan türler: uçtan uca (gerçek akış), özellik (invariant'ı kıran
   girdi üretir), farklılık (aynı girdi eski ve yeni koddan; göçlerde).
   Bugün hangisinin neden düştüğünü göster, sonra dur. Onaylanan klasör
   (`tests/acceptance/`) `ask` listesine girer: ajan testi geçmek için testi
   değiştiremez.
2. **`verify` skill'i** (`.claude/skills/verify/SKILL.md`): taze klondan kurma,
   başlatma, test verisi komutları; ekransız çalışır, yalnız test verisi;
   her değişiklikte değişen yeri çalıştırır, bir de düşmesi gereken şeyi dener,
   çıktıyı ya da görüntüyü gösterir. Projede ölçüm/ekran turu skill'i varsa
   `verify` onlara yönlendiren kısa giriş noktasıdır, kopyası değil.
3. **`./scripts/check.sh`**: Ubuntu'da, taze klonda, bulutta ve CI'da aynı;
   bütün denetimleri koşar, sonda düşenleri listeler, düşen varsa sıfır
   olmayan kodla çıkar; ~2 dakikadan uzun adım CI'a kalır ve dosyada yazar.
   Şablon: `reference/check-template.sh`. Projenin `check`/`ci:local` komutu
   varsa check.sh onu çağırır, yeniden yazmaz.
4. **Stop kancası** (`scripts/on-stop.sh` → projede `.claude/hooks/on-stop.sh`):
   yalnız bulutta (`CLAUDE_CODE_REMOTE=true`; kancalar sandbox dışında koşar),
   değişiklik yoksa ve aynı ağaç geçtiyse atlar, check.sh düşerse **exit 2**
   (Claude duramaz, stderr'i okur). Test komutunun 1'i kanca için "bozuk"
   demektir, Claude düzeltmeden biter — 2'ye çevrilir. Üç denemede vazgeçer,
   oturum kilitlenmesin; bedeli raporda AÇIK satırı. On dakikada kesilir.
   Kayıt:
   ```json
   "Stop": [{ "hooks": [{ "type": "command",
     "command": "bash \"$CLAUDE_PROJECT_DIR\"/.claude/hooks/on-stop.sh", "timeout": 600 }] }]
   ```
   İlk kez kurulunca bir testi bilerek kırıp kancanın Claude'u geri
   gönderdiğini gör, sonra geri al.

## 6. CI ve İnceleme

- **CI her PR'da aynı**: `./scripts/check.sh` + yavaş denetimler, koşulsuz (atlanan
  iş geçmiş sayılır), deploy sırrı yok. Ahmet'in CI şekli korunur: tek iş akışı,
  tek iş, dakika tutumluluğu (`machine/rules/ci.md`).
- **Yazar kendi kodunu onaylamaz.** Her büyük değişiklikte PR'dan önce taze
  bağlamlı bir ajan diff'i `REVIEW.md` ile inceler, ikinci bir ajan bulguları
  doğrular, geçerliler düzeltilir, kalanlar gerekçesiyle rapora girer — tek
  tur. Komut: `/code-review` (dal üzerinde), güvenlik için `/security-review`.
  Küçük işte değmez.
- **`REVIEW.md`** kökte, kısa: bu depoda hatanın en kötü sonucu (o hep
  Önemli), iddiaya dosya:satır kanıtı, desen uyarısı, "şu değişince şuna bak",
  CI'ın baktığını atla, üslup notu en çok beş. Şablon `reference/review-template.md`.
  Not tavanı kalır: yoksa her ufak not yeni commit ve yeni tur doğurur.
- Dal koruması, CODEOWNERS, insan inceleme katmanı (küçük: kimse, olağan:
  bir kişi, riskli: iki): rehberin önerisi; tek kişilik, `main`e doğrudan
  yayınlanan projede **karar Ahmet'in** — raporda öneri olarak durur.
- Birkaç haftada bir tekrarlayan hatayı kurala çevir: son birleşen işlerde
  inceleme yorumları ve geri almalar → en az ikide görüleni test, lint ya da
  `REVIEW.md` satırı olarak öner (`/retro hafta`).

## 7. Orkestrasyon — Koordinatör ve İş Parçacıkları

- Ana oturum koordinatördür: işi böler, iş parçacığı başına görev tanımı verir,
  sonucu izler, eksik dönen işi geri yollar. Aynı anda en çok **üç** iş
  parçacığı; aynı dosyaya iki iş parçacığı dokunmaz; kontrol çıktısı olmadan
  "bitti" diyen geri gönderilir.
- İş parçacıkları varsayılan daldan başlar: `./scripts/check.sh` ve `verify`
  önce oraya birleşir.
- Proje talimatı (iş parçacıklarının tek kuralı, deny ve kanca orada yok):
  bitti = check.sh geçti + `verify` izlendi, çıktı raporda; dokunulmaz testler
  ve dosyalar; engelde etrafından dolanma, dur ve bildir; depodan çıkan her şey
  (deploy, mesaj) öncesi sor.
- Bağlam yönetimi otomatik; sıkıştırma ve temizleme elle yönetilmez.

## 8. Rapor ve Bitti

Rapor (Türkçe, tek dosya ya da yanıt): on maddelik durum tablosu (talimat,
otomatik mod, deny, sandbox, bulut ortamı, denetim, Stop kancası, CI, inceleme,
orkestrasyon) — her satır VAR / EKLENDİ / ÖNERİ (karar Ahmet'in) / UYGULANMAZ
ve nedeni; sert kural envanteri; kullanıcının kendi koşacağı komutlar
(`/doctor prompt-audit`, `/permissions`, `/auto-mode-setup`, `/sandbox`,
`/install-github-app`).

Bitti demeden:
- [ ] `settings.json` geçerli JSON (`node -e 'JSON.parse(...)'`), kanca yolu var.
- [ ] Kanca taze klonda iki kez denendi: geçerken 0, bilerek kırılan testle 2
      (`CLAUDE_CODE_REMOTE=true` ve stdin'e `{}` vererek).
- [ ] `./scripts/check.sh` kendi başına koştu, süresi rapora yazıldı.
- [ ] CLAUDE.md satır sayısı önce → sonra; projenin atıf testi (varsa) temiz.
- [ ] Sahibinin hiçbir kayıtlı kararı geri alınmadı.

## Kaçınılacak Hatalar

- 2026-12-19: İlk uygulamada deny yerine `ask` seçildi (koruyucu dosyalar),
  çünkü deny ajanın kendi kurulumunu iyileştirmesini de kilitler.
- 2026-12-19: Stop kancası her turda derleme koşturmasın: değişiklik yoksa ve
  aynı ağaç geçtiyse atla; aksi halde soru-cevap turları dakikalar sürer.
