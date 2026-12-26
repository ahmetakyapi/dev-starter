# Dev Cycle Pipeline

**Her feature/story implementasyonu bu pipeline'ı takip eder.**

> Fazın kendisi (story seçimi, boy, subagent'lara dağıtım, dalga planı):
> `phases/development.md`. Bu dosya TEK story'nin iç akışıdır.

---

## İşin Boyu

Pipeline işe göre ölçeklenir (`phases/development.md → İşin Boyu`):

- **KÜÇÜK** (tek dosya/kozmetik): story yok; Develop → Self-Check → hafif Gate → Commit
- **ORTA** (tek story): bu pipeline'ın tamamı
- **BÜYÜK** (çok alan): dalga planı; adım 3 kayıtlı subagent'lara dağıtılır

---

## Pipeline Akışı

```
[Görev Tanımı]
    ↓
1. PLAN — Ne yapılacak, nasıl yapılacak
    ↓
2. VALIDATE — Plan yeterli mi? (Plan Quality Gate)
    ↓
3. DEVELOP — Test yaz (önce), kod yaz
    ↓
4. SELF-CHECK — Developer kendi çıktısını kontrol eder
    ↓
5. GATE — Gate Agent 6+1 adımlı kalite kontrolü (/gate)
    ↓
6. REVIEW — Taze bağlamlı inceleme (ORTA/BÜYÜK) + BA kapsam kontrolü
    ↓
7. COMMIT — Conventional commit ile kaydet
    ↓
8. COMPOUND — Ders var mı? (mistakes / patterns / decisions taslağı)
    ↓
[Tamamlandı]
```

---

## Adım Detayları

### 1. Plan

Görev başlamadan önce kısa bir plan oluştur:

```markdown
## Plan — [Görev Adı]

### Hedef
[Tek cümle: ne yapılacak]

### Etkilenen Dosyalar
- [dosya yolu] — [ne değişecek]

### Yaklaşım
1. [adım 1]
2. [adım 2]
3. [adım 3]

### Kabul Kriterleri
- [ ] [kriter 1]
- [ ] [kriter 2]

### Risk / Dikkat
- [varsa potansiyel risk]
```

**Küçük görevler** (tek dosya, net değişiklik): Plan opsiyonel, mental not yeterli.
**Büyük görevler** (birden fazla dosya, yeni özellik): Plan zorunlu.

### 2. Validate (Plan Quality Gate)

Plan şunları içermeli:

- **Hedef** net tanımlanmış mı?
- **Etkilenen dosyalar** listelenmiş mi?
- **Kabul kriterleri** ölçülebilir mi?
- **Yaklaşım** mevcut patterns.md ile uyumlu mu?
- **Risk** değerlendirilmiş mi?

Eksik varsa → planı düzelt, devam etme.

BÜYÜK işte, ya da plan mevcut bir akışa (çağrı sırası, middleware, webhook,
entegrasyon) dokunuyorsa gizli bağımlılığı, sırayı ve yan etkiyi önce kendin
koddan tara. Sonucu değiştiren açık bir karar kalırsa `/grill` ile önerili
soru sor ve cevabı story'ye işle; kalmazsa beklemeden devam et.

### 3. Develop

Geliştirme sırasında uyulacak kurallar:

- `rules/immutable-architecture.md` — her zaman geçerli
- `rules/design-tokens.md` — UI değişikliklerinde
- `knowledge/mistakes.md` — bilinen hatalardan kaçın
- `knowledge/patterns.md` — onaylanmış desenleri kullan

**Önce kabul testi** (19 Aralık 2026, `setup-audit` § 5): uzun ya da
gözetimsiz işte "bitti"nin tanımı koddan önce yazılır ve ajan onu
değiştirmez (şablonlarda `tests/acceptance/**` `ask` korumasında). Türü işe
göre: kullanıcı akışı → E2E, kural/hesap → özellik testi (rastgele girdi,
değişmez kural), yeniden yazım → farklılık testi (eski ve yeni aynı girdiye
aynı çıktıyı verir). Gerekçe: testi sonradan yazan ajan, yazdığı kodu
doğrulayan testi yazar.

**Ekran işinde sıra:** ekranın işi → katalogla eşleme → kod → 390/834/1440'ta,
iki temada görüntüden eleştiri (`designer-eye`). Katalogda olanı yeniden yazmak
hatadır.

**Geliştirme Sırası:**
1. Backend/API (varsa) — schema, endpoint, validation
2. Frontend — bileşen, sayfa, state
3. Entegrasyon — API bağlantısı, data flow
4. Test — unit + integration

### 4. Self-Check

Developer (FE/BE Agent) kendi çıktısını Gate'e göndermeden önce şunları kontrol eder:

```
□ TypeScript hata yok (tsc --noEmit)
□ Lint temiz (eslint)
□ Build başarılı (npm run build)
□ Testler geçiyor (npm test)
□ Hardcoded değer yok (design token kontrolü)
□ console.log / debug kodu kaldırıldı
□ Unused import yok
```

Herhangi biri fail ediyorsa → önce düzelt, Gate'e gönderme.
Liste işin sonunda bir kez koşar; ara adımda yalnız değişen yerin testi. Kod
değişmediyse geçen adım tekrarlanmaz, düzeltmeden sonra önce düşen adım koşar.
Projede `./scripts/check.sh` varsa listenin tek komutu odur; bulutta Stop
hook'u aynı betiği tur sonunda kendisi çalıştırır (en çok 3 deneme).
Raporda komut çıktısı yoksa "bitti" sayılmaz.

### 5. Gate

Gate kayıtlı subagent'tır; iş ona **Görev Tanımı** ile gider
(`AGENT_PROTOCOL.md → Orkestrasyon`):

```
GOREV_TANIMI
  to:    GATE
  task:  [görev adı] kalite kontrolü
  oku:   [story dosyası + değişen dosya listesi]
  dokun: -
  sinir: [kod değiştirme — bulgu + düzeltme talimatı üret]
  kacin: [bu story'de önceki Gate turunda bulunan ve düzeltilen bulgular]
  cikti: [rapor gövdesi; ana oturum docs/gate/<story>.md'ye yazar]
  kabul: 6+1 adım çalıştı, her pass'te komut + exit kodu raporda
  sina:  -
```

Gate sonuçları:
- **PASSED** → inceleme aşamasına geç
- **PASSED_WITH_WARNINGS** → uyarıları değerlendir, incelemeye geç
- **FAILED** → Gate raporundaki sorunları düzelt, tekrar Gate'e gönder (max 2 döngü)

### 6. Review

Gate'ten sonra, **commit'ten önce**. Kodu yazan ajan kendi işini onaylamaz: ORTA
ve BÜYÜK işte inceleme taze bağlamlı bir oturuma (`/code-review medium` ya da yeni
subagent) yalnız diff ve `REVIEW.md` verilerek yaptırılır; yazarın gerekçesi
verilmez, yoksa aynı körlüğü devralır. `REVIEW.md` en çok beş kalem tutar.
Bulgu dosyadan doğrulanır, geçerlisi düzeltilir; koda dokunulduysa `/gate`
yeniden koşar. Tek tur. KÜÇÜK işte bu adım atlanır.

Aynı adımda BA Agent kapsamı kontrol eder; sonucu tek satırla ROUTEMAP Kararlar
Logu'na düşer:

- Görev kapsamla örtüşüyor mu? → **APPROVED** | **REWORK** (gerekçeyle ilgili agent'a)
- Over-engineering var mı?
- Kullanıcı değeri sağlanmış mı?
- Bir sonraki adım ne?

### 7. Commit

`rules/commit-conventions.md` kurallarını takip et:

```bash
# Stage only relevant files
git add [dosyalar]

# Conventional commit
git commit -m "feat(scope): description"
```

### 8. Compound

İş bittikten sonra üç soru (`rules/self-improvement.md`):

1. Bu işte düzeltilen hata `mistakes.md`lik mi?
2. Bulunan desen `patterns.md`lik mi?
3. Değişen karar `decisions.md`lik mi?

Evet'ler için taslak öner — **onaysız yazma**. Koşu başına en fazla 1-2 ders.

---

## Paralel Geliştirme (Büyük Özellikler)

Dalga planının tek kaynağı `phases/development.md` → Dalga (Wave) Yürütme
(Wave 1: `qa` + UI kararları · Wave 2: `backend` + `frontend` · Wave 3:
`gate` + ana oturum). Burada kopyası tutulmaz; iki plan ayrışınca biri
bayatlıyordu (bu bölümde QA dalgası yoktu). Değişmeyen üç kural:

- Dalga arası build + typecheck; çakışma varsa önce çöz.
- Subagent commit atmaz; commit Gate'ten sonra, ana oturumda.
- Worktree yalnız dosya sahipliği ayrılamadığında (`phases/development.md` →
  Worktree ile Paralel Çalışma).

---

## Pipeline Kısayolları

| Durum | Atlanan Adımlar |
|-------|-----------------|
| Tek satır fix (typo, config) | Plan, Validate |
| Hotfix (production bug) | Bugfix Protocol'e geç (TDD akışı) |
| Refactoring (davranış değişmez) | Plan kısa tutulabilir, testler zorunlu |
| Dokümantasyon | Gate istemez: yalnız `.md`/`.txt` değişen commit hook'ta muaf (`hooks/gate-guard.sh`). Pass 1-2 (gereksinim, uyum) öneri düzeyinde gözden geçirilir |
