---
paths:
  - ".claude/agents/**"
  - ".claude/commands/**"
  - ".claude/skills/**"
  - "agents/**"
  - "machine/**"
  - "rules/**"
  - "phases/**"
---

# Orkestrasyon: Subagent'lar, Komutlar, Skill'ler

> Komutların kısa listesi kök `CLAUDE.md`de.

## Kayıtlı Subagent'lar

Karar rolleri (BA, UI, AG) ana oturumun **üstlendiği rol tanımlarıdır** —
bağlamın tamamını görmeleri gerekir. Uygulayıcı ve denetleyici dokuz rol,
izolasyondan gerçekten fayda gördüğü için kayıtlı subagent'tır ve bootstrap
ile `~/.claude/agents/`a symlink'lenir (her projede kullanılabilir). Dağıtım
kuralları: `agents/AGENT_PROTOCOL.md → Orkestrasyon` (Görev Tanımı, efor
ölçekleme, referansla aktarım):

| Subagent | wrapper | Rol tanımı |
|----------|-------------|------------|
| `strategist` | `.claude/agents/strategist.md` | `agents/strategist-agent.md` |
| `gate` | `.claude/agents/gate.md` | `agents/gate-agent.md` |
| `deploy` | `.claude/agents/deploy.md` | `agents/deploy-agent.md` |
| `design-reviewer` | `.claude/agents/design-reviewer.md` | `agents/design-reviewer-agent.md` |
| `content-editor` | `.claude/agents/content-editor.md` | `agents/content-editor-agent.md` |
| `frontend` | `.claude/agents/frontend.md` | `agents/frontend-agent.md` |
| `backend` | `.claude/agents/backend.md` | `agents/backend-agent.md` |
| `qa` | `.claude/agents/qa.md` | `agents/qa-agent.md` |
| `researcher` | `.claude/agents/researcher.md` | `agents/researcher-agent.md` |

wrapper'lar bilerek incedir; rol tanımını kopyalamazlar ve onu
`~/dev-starter/agents/...` mutlak yoluyla okurlar. İki kaynak olursa biri
sessizce bayatlar — bu denetimin en sık bulduğu hata sınıfı buydu.

**Okuma izni (8 Kasım 2026):** `~/dev-starter` başka projeden çağrılan
subagent'ın çalışma dizini DIŞINDADIR; izin kuralı yoksa ilk `Read` izin
istemine/redde düşer ve bir tur yanar. `machine/bootstrap.sh` kullanıcı
ayarlarına (`~/.claude/settings.json` → `permissions.allow`)
`Read(~/dev-starter/**)` ekler (depo başka yerdeyse gerçek yolu da).
Rol içeriğini wrapper'a DERLEMEK seçilmedi: rol dosyaları da `rules/`,
`guides/` ve `knowledge/`a okuma listesi veriyor, izin zaten gerekiyor;
derleme ikinci kaynak + üretim adımı + tutarlılık denetimi getirirdi.
Gerekçe `knowledge/decisions.md` → "Bağlam Dosyaları".

### wrapper Frontmatter Sözleşmesi

- Alanlar camelCase: `name`, `description`, `tools`, `disallowedTools`,
  `model`, `color` (+ gerektiğinde `permissionMode`, `skills`, `memory`,
  `isolation`, `effort`, `maxTurns`, `background`).
- `description` NE ZAMAN kullanılacağını söyler; otomatik devir onunla olur
  ("PROAKTİF kullan: …"). Dokuz açıklamanın toplamı ~15k token'ın çok altında
  kalmalı — açıklama rol tanımının özeti değil, tetik listesidir.
- Kod yazmayan rol (`gate`, `deploy`, `design-reviewer`, `researcher`)
  `disallowedTools` ile Edit/NotebookEdit'i açıkça kapatır (`gate` ve
  `deploy` Write'ı da); rapor yazan Write'ı tutar. `strategist` karar
  belgesini düzelttiği için Edit'i tutar, yalnız NotebookEdit kapalı.
  health-check bu eşlemeyi denetler.
- **Açık `tools` listesi MCP araçlarını ve `Skill`i dışarıda bırakır**
  (resmi belge, 10 Kasım 2026). Sonuçları: (1) rol dosyası bir MCP aracını
  "varsa kullan" diyorsa wrapper onu adıyla saymalıdır (`design-reviewer` →
  `mcp__playwright__*`); (2) subagent slash komutu/skill ÇAĞIRAMAZ — rol
  dosyasında "Kullandığı Skills" tablosu olmaz, yerine doğrudan çalışan
  komutlar yazılır (`bash ~/dev-starter/scripts/...`); (3) `disallowedTools`a
  `Bash(git push *)` gibi belirteçli giriş yazılmaz, aracın TAMAMINI kaldırır.
- Gövde üç şeyi söyler ve rol dosyasını kopyalamaz: ilk turda okunacaklar,
  3-5 değiştirilemez kural, dönüş biçimi (yol + üç satır özet; subagent
  kullanıcıya soramaz, `SORULAR` bloğu döndürür).
- `model: inherit`: ana oturumun modeli; ucuz modele düşürmek Gate ve
  uygulayıcıda kalite riski, karar sahibinin.
- `isolation: worktree` frontmatter'a KONMAZ: paralel dalgada izolasyonu
  orkestratör çağrı başına seçer (`AGENT_PROTOCOL.md` → Paralel Çalışma).
- Gövdenin ilk talimatı: rol dosyasını ve okuma listesini TEK turda, paralel
  `Read` ile aç.

## Context Curation

Her agent sadece ihtiyacı olan bilgiyi alır (`rules/context-curation.md`;
token bütçeli tam tablo `agents/AGENT_PROTOCOL.md` → Context Curation):

| Agent | Seviye | Ne Okur |
|-------|--------|---------|
| BA | FULL | Tüm dokümanlar |
| UI | FOCUSED | Tema + ekranlar |
| FE | TASK-SPECIFIC | Story + ilgili dosyalar |
| BE | TASK-SPECIFIC | Story + schema + API |
| QA | TASK-SPECIFIC | Story + tests/ + bugfix-protocol |
| AG | FOCUSED | Story + agentic-ui kuralları + tool şemaları |
| RS | TASK-SPECIFIC | Soru + tech-radar + decisions |
| ST | FULL (ürün) | Ürün belgeleri + radar + canlı durum |
| DR | FOCUSED | Tema belgesi + ekran görüntüleri |
| CE | TASK-SPECIFIC | İncelenen metin + yazım kuralları |
| GATE | REVIEW | Story + diff + rules (mistakes yalnız indeks) |
| DP | MINIMAL | Config + env |

Subagent çıktısı dosyaya yazılır, ana oturuma yol + üç satır özet döner
(`rules/context-curation.md → Referansla Aktar`).

## Komutlar ve Skill'ler

- **Tek kaynak: bu repo.** `machine/bootstrap.sh` komutları
  `~/.claude/commands/`a symlink'ler; global kopya yoktur, **her projede bu
  sürümler çalışır**. Bu yüzden komutların içindeki yollar `~/dev-starter/...`
  biçiminde mutlaktır — göreli yol başka bir projeden çağrılınca bulunamaz.
- **Yalnız bu depoda anlamlı komutlar** (`/harvest`, `/evolve`) global
  BAĞLANMAZ: `machine/bootstrap.sh` → `REPO_ONLY_COMMANDS`. Proje kapsamında
  (`.claude/commands/`) zaten yüklüdürler ve yolları depo köküne göre
  olabilir; açıklamaları "Yalnız ~/dev-starter deposunda" der. Bootstrap,
  depodan silinen ya da bu listeye giren komutun eski bağlantısını da
  temizler (yalnız bu depoya giden symlink'ler).
- Komut frontmatter'ı: `description` (ne yapar + ne zaman; listede 1.536
  karakterde kesilir, önemli olan başta), argüman alıyorsa `argument-hint`.
  Komut dosyasında `name` ve `paths` desteklenmez. Her komut bir rapor
  biçimiyle ya da "Çıktı:" satırıyla biter.
- Komut dosyası `.claude/commands/<ad>.md`; listesi `scripts/health-check.sh`
  → `COMMANDS`, kök `CLAUDE.md` tablosu ve README sayacıyla aynı evren.
- Geri alınması zor yan etkili komut (`/deploy`, `/release`) frontmatter'da
  `disable-model-invocation: true` taşır: model kendi kararıyla çağıramaz,
  yalnız kullanıcı `/ad` yazınca koşar. `/new-project` BİLEREK açık:
  `/kickoff` kullanıcı onayından sonra akışı ona devreder (Skill aracıyla);
  kapatılırsa o devir kırılır.
- **Komut → skill** geçişi toplu yapılmaz; ölçüt ve aday sırası
  `knowledge/decisions.md` → "Bağlam Dosyaları" → "Komut mu Skill mi".
  Yeni bir çok adımlı prosedür (yan dosya, şablon, betik gerektiren) skill
  olarak `machine/skills/<ad>/SKILL.md` (< 500 satır, ayrıntı yan dosyada)
  yazılır; bootstrap onu `~/.claude/skills/`e bağlar.

## Skill Yazımı

Boş sayfadan başlanmaz: iş bir kez kullanıcıyla birlikte yapılır, sonuç doğru
olana kadar düzeltilir, sonra şu istekle yazdırılır: "Az önce yaptığımızı skill'e
çevir: ne zaman kullanılır, sırasıyla adımlar, bitti demeden kontroller, bugün
düzelttiğim her hata; bir sayfayı geçmesin."

- **`description` en çok özeni hak eder.** Model skill'i yalnız bu satıra bakıp
  seçer; kullanıcının o işi isterken sesli söylediği ifadeler yazılır.
- **Tek iş.** Hem bölüm ekleyip hem yayın yapan skill ikisini de kötü yapar.
- **Gerekçe adımın içinde.** "Sayıyı tahmin etme" uyulacak bir kuraldır;
  "sayıyı tahmin etme, çünkü bu rapor iletiliyor" öngörülmemiş durumda da doğru
  karar verdirir.
- **"Bitti" tanımı ve "Kaçınılacak Hatalar"** bölümü olur; her düzeltme tarihli tek
  satır olarak girer (`- 2026-12-05: aynı etapta iki benzer yerleşim; etap içinde
  yerleşim tekrarlanmaz`). Beş altı koşudan sonra iş kullanıcının yapacağı gibi yapılır.
- **Örnek dosya kural paragrafından iyi öğretir**: sevilen üç çıktı, bir şablon ya
  da kısa bir betik skill klasöründe durur.
- **Bitti testi:** önceki konuşmayı taşımayan yeni bir oturumda iş istenir. Yalnız
  skill'le doğru dönüyorsa hazırdır; sohbete bağlam eklemek gerekiyorsa o bağlam
  dosyaya aittir. Ölçülebilen skill'e `evals/<ad>/` kurulur (`/eval`).
- **Davranış skill'i biçimi** (Zanaat turu, 19 Aralık 2026; örneği
  `machine/skills/interaction-craft/`): `description` kullanıcının şikâyet
  cümleleriyle yazılır ("zıplıyor", "alt menü kapanıyor"), yalnız bileşen
  adıyla değil; açılış iki cümle: neyin bozulduğu + kalın tek ilke; çekirdek
  **an → davranış → süre/eğri** tablosu, her sayı tek yerde; sınır satırı
  ("şunu kardeş X yapar"); kod yazmadan önce kısa bir föy (anlar, klavye yolu,
  hareket azaltmada kalan); "kütüphane ayarı önce, kendi kodumuz sonra";
  **Doğrula** ölçülen adımlardır (karelere böl, 50 ms aç-kapa, gecikme
  taklidi, genişlik eşitliği) ve rapor **"Doğrulayamadıklarım"** satırıyla
  biter. Taranabilen kural `✗` (kesin) / `?` (bak) seviyeli, `--check`li,
  `--self-test`li betik olur: her kuralın bir kötü ve bir iyi örneği betiğin
  içinde durur.
- **Modele uyum** (21 Aralık 2026; skill, agent ve CLAUDE.md metni için):
  - Hedef + sınır + gerekçe yaz; güçlü modele adım adım koreografi yazma, tek
    doğru sıra yoksa sırayı ona bırak. Kesin sıra yalnız betik ve onayda kalır.
  - Görünüşte "özgün ol" işe yaramaz, model varsayılanına döner. Kaçınılacak
    kalıp ADIYLA yazılır, yanına ne yapılacağı konur.
  - Üslup kuralı harfiyen uygulanır: "her zaman / asla" yalnız istisnasızsa.
    İki dosyada çelişen kural, eksik kuraldan zararlıdır; biri silinir.
  - "İki kez kontrol et", "çok dikkatli ol", "mutlaka subagent kullan" gibi
    genel baskı cümlesi yok; yerine çalışan komut ve ölçü.
  - Derinlik metinle değil `effort` ile ayarlanır; model adı ve pencere boyu
    gibi bayatlayan sayılar kurala yazılmaz. Seviyeler modeller arasında aynı
    anlama gelmez: yeni modelde varsayılandan başlanır, birkaç seviye denenir.
  - Kapsamsız "kısa yaz", "dilbilgisinden kıs" kuralı yazılmaz (22 Aralık 2026):
    yeni model harfiyen uyar, metin okunmaz olur. Kısalık gerekiyorsa hangi
    metin ve hangi okuyucu için olduğu yazılır.
  - Kontrolün miktarı söylenir: ara adımda hangi test, sonda hangi takım, kaç
    inceleme turu. Söylenmezse model gerekenden çok koşar.
  - Aynı konuda iki dosya ayrı şey diyorsa model temkinli olanı seçer. Yeni kural
    eskisini değiştiriyorsa eski metin aynı commit'te düzeltilir.
  - Model değişince `/doctor prompt-audit` koşar. Bulgular öneridir: gerekçeli
    kural, onay kapısı ve güvenlik kuralı onun sözüyle silinmez.
- Tekrar tekrar kullanılan Görev Tanımları hangi skill'in yazılacağını gösterir;
  `/retro hafta` elle iki kez yapılan işi skill adayı olarak önerir.

## Değişiklik Yaparken

- Yeni komut: `.claude/commands/` altında `.md` — yollar `~/dev-starter/...`
  mutlak; `health-check.sh` → `COMMANDS`, kök `CLAUDE.md` tablosu,
  `AGENT_PROTOCOL.md` → Skills tablosu, `npm run readme:assets`,
  `bash machine/bootstrap.sh`. Yalnız bu depoya özgüyse ayrıca
  `REPO_ONLY_COMMANDS`.
- Yeni subagent: `.claude/agents/[ad].md` (ince) + `agents/[ad]-agent.md`;
  `health-check.sh` → `WRAPPERS`, `AGENT_PROTOCOL.md` listesi, bu tablo.
- Yeni kural: `rules/` altında dosya, `AGENT_PROTOCOL.md`'ye referans.
- Yeni faz: `phases/` altında dosya.
- Global kural değişince: `machine/CLAUDE.md` (symlink hedefi) ya da yol
  kapsamlıysa `machine/rules/`.
