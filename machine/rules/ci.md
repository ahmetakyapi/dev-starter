---
paths:
  - ".github/workflows/**"
---

# CI İş Akışı (global, yol kapsamlı)

> Kaynak: `~/dev-starter/machine/rules/ci.md` → `~/.claude/rules/dev-starter/`.
> Neden: GitHub Actions dakikası ayda 2.000; 12 Aralık 2026'da %90'ı bitmişti.
> Karar: `~/dev-starter/knowledge/decisions.md` → "CI Dakikası Tasarrufu".

Testler azaltılmaz; boşa koşu azaltılır. Kararı bu dosya verir, her depoda aynı.

## Tek şekil

- Depo başına **tek** `.github/workflows/ci.yml`, tek iş: kur (önbellekli
  `cache: npm`) → lint/typecheck → birim test → build. Next şablonlarında build
  typecheck'ten önce gelir (`PageProps` tipleri build'de üretilir).
- e2e/performans yalnız depoda zaten varsa, aynı iş akışında adım olarak durur.
- **Yeni test** gerçek bir davranışı koruyorsa eklenir, ama mevcut işe adım ya da
  mevcut test komutunun içine. Yeni iş akışı, yeni iş, matrix açılmaz.
- Yayın iş akışı (etiket ya da elle tetiklenen) ayrı kalabilir; PR'da koşmaz.

## Tutumluluk ayarları (her `ci.yml`de)

```yaml
on:
  push:
    branches: [main]
    paths-ignore: ["**/*.md", "docs/**", "LICENSE"]
  pull_request:
    types: [opened, synchronize, reopened, ready_for_review]
    paths-ignore: ["**/*.md", "docs/**", "LICENSE"]
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
jobs:
  verify:
    if: github.event.pull_request.draft != true
    timeout-minutes: 15
```

- Taslak PR'da koşmaz; "Ready for review" ile bir kez koşar.
- Belge doğrulayan depoda (dev-starter: health-check `.md` okur) `paths-ignore`
  yerine değişen alana göre iş seçilir: `~/dev-starter/scripts/ci-changes.sh`.

## Push düzeni

- Kontroller push'tan ÖNCE yerelde (`ci:local` varsa o); CI keşif aracı değil.
- İş bitince tek push: PR başına tek CI koşusu. Düzeltme commit'leri tek tek
  push'lanmaz; az ve büyük PR.
- Kırmızı koşu: `ci-kirmizi` skill'i.
