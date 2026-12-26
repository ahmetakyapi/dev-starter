# Planning Phase

**6 adımda fikirden geliştirmeye hazır story'lere.**

> Planlama tamamlanmadan development başlamaz.
> Her adımın çıktısı bir doküman — karar havada kalmaz.

---

## Akış

```
P1: Discovery & Brainstorm
    ↓
P2: Product Definition
    ↓
P3: Architecture Design
    ↓
P4: Screen Design
    ↓
P5: Story Writing
    ↓
P6: Dev Readiness Check
    ↓
[DEVELOPMENT BAŞLAR]
```

---

## Onay Noktaları

Kullanıcıdan yalnız üç onay beklenir. Gerisi sunulur, beklenmez.

| Onay | Nerede |
|------|--------|
| **Yön** | `/kickoff` ilk turu (ürün yönü + tasarım yönü) |
| **Kapsam** | `/kickoff` sonu; kickoff yoksa P2 |
| **İlk ana ekran** | Geliştirmede ana ekran ilk kurulunca, 390, 834 ve 1440 görüntüsüyle, iki temada; kalan ekranlar onun dilini izler |

ARCHITECTURE, SCREENS ve story listesi gösterilir, onay kapısı değildir.
Güvenlik onayları ayrıdır ve aynen durur: üretim migration'ı, deploy, yayın,
silme, `git push --force`, harcama.

Sıra her yerde aynı: **önce araştır, sonra kısa bulgu ve öneri, en son karar
sorusu** (tek turda en çok 4; araştırmanın ya da belgenin cevapladığı
sorulmaz).

---

## P1: Discovery & Brainstorm

**Amaç**: Projenin ne olduğunu, kimin için olduğunu ve neyi çözdüğünü netleştir.

**Süreç**:
1. `docs/KICKOFF.md` varsa oku; cevaplanmış hiçbir şeyi yeniden sorma
2. Yoksa `/kickoff` akışını yürüt: benzer ürünler, şikayetler, ekran desenleri
   ve teknik seçenekler araştırılır (açılmış, tarihli kaynak), yön önerilir
3. Problem, kullanıcı, başarı ölçütü, kapsam dışı ve kısıtı kaydet; araştırmadan
   çıkanı "varsayım" diye yaz, yalnız açık kalan kararı sor

**Çıktı**: `docs/ROUTEMAP.md` → Kararlar Logu (ayrı bir `decisions.md` açılmaz)

```markdown
## Kararlar Logu

| Tarih | Karar | Gerekçe | Etkisi |
|-------|-------|---------|--------|
| 2026-01-31 | [karar] | [neden] | [neyi değiştirir] |
```

**ROUTEMAP güncelle**: P1 → DONE

---

## P2: Product Definition

**Amaç**: İş mantığını, kapsamı ve öncelikleri dokümante et.

**Süreç**:
1. P1 kararlarından PRODUCT.md oluştur
2. Scope belirle (in/out)
3. Feature'ları önceliklendir (must/should/could/won't)
4. Kapsam onayı `/kickoff`ta alınmadıysa burada al

**Çıktı**: `docs/PRODUCT.md`

```markdown
# Product Definition — [Proje Adı]

## Problem
[1-2 cümle]

## Hedef Kullanıcı
[persona tanımı]

## Temel Özellikler
### Must Have
- [feature 1]

### Should Have
- [feature 2]

### Could Have
- [feature 3]

### Won't Have (bu versiyon)
- [feature 4]

## Başarı Kriterleri
- [metrik 1]

## İş Kuralları
- [kural 1]
```

**ROUTEMAP güncelle**: P2 → DONE

---

## P3: Architecture Design

**Amaç**: Teknik kararları, stack'i ve veri modelini belirle.

**Süreç**:
1. Stack seçimi (framework, DB, hosting)
2. Veri modeli tasarımı (tablolar, ilişkiler)
3. API tasarımı (endpoint listesi)
4. Klasör yapısı
5. 3. parti servisler (auth, storage, email)

**Çıktı**: `docs/ARCHITECTURE.md`

```markdown
# Architecture — [Proje Adı]

## Stack
| Katman | Teknoloji | Neden |
|--------|-----------|-------|
| Frontend | Next.js 16 + React 19.2 | App Router, proxy.ts, Turbopack |
| Stil | Tailwind v4 + `motion/react` | İki katmanlı token, palet (`guides/00`) |
| Database | PostgreSQL (Neon) | Serverless uyumlu |
| ORM | Drizzle | Type-safe, lightweight |
| Auth | next-auth v5 | App Router native |
| Hosting | Vercel | Zero-config deploy |

## Veri Modeli
[Tablo tanımları, ilişkiler, FK'lar]

## API Endpoints
| Method | Path | Açıklama | Auth |
|--------|------|----------|------|

## Klasör Yapısı
[tree]

## ADR (Architecture Decision Records)
[Önemli teknik kararlar ve gerekçeleri]
```

**ROUTEMAP güncelle**: P3 → DONE

---

## P4: Screen Design

**Amaç**: Kullanıcının göreceği ekranları, navigasyonu ve bileşenleri planla.

**Süreç**:
1. Route listesi çıkar; adres ve klasör adları İngilizce (`/settings`)
2. Her ekran için **künye** yaz (`~/dev-starter/machine/skills/designer-eye/SKILL.md` § 1; şablon `templates/docs/SCREENS.template.md`), gerekiyorsa ASCII wireframe ekle. Denetim: `node ~/dev-starter/machine/skills/designer-eye/scripts/screen-check.mjs --yalniz-kunye --check`
3. Paylaşılan bileşenleri belirle; menü, CTA, alt bilgi gibi bölümler için gerçek bir referans seç (`/reference`, galeri `~/dev-starter/knowledge/design-references.md`)
4. Yönetim paneli varsa: içerik düzenleyen her ekranın yanına canlı önizleme (`~/dev-starter/rules/live-preview.md`); önizleme rotası, `content_drafts` tablosu ve `data-edit` bölüm adları burada planlanır
5. Paleti ve varsayılan temayı seç (`/kickoff` çıktısı ya da `~/dev-starter/guides/00-brand-identity.md`), token'ları tanımla (varsa `knowledge/themes/` referans al)

**Çıktı**: `docs/SCREENS.md` (`templates/docs/SCREENS.template.md` kopyalanır; künye alanları orada)

```markdown
# Screens — [Proje Adı]

## Route Haritası
| Route | Sayfa | Auth | Layout |
|-------|-------|------|--------|
| / | Landing | Hayır | Public |
| /dashboard | Dashboard | Evet | App |

## Ekran Detayları

### Siparişler (/orders)
**Kim**: satış sorumlusu, gün boyu, masaüstünde
**Tek İş**: bekleyen siparişi sonuçlandırmak
**Kalıp**: Sade Liste Satırı + Onay Kartı
**Birincil Eylem**: "Siparişi Onayla"
**Sıradaki Adım**: onaylanan satır söner, sıradaki açılır
**Durumlar**: boş: "Bekleyen sipariş yok" · yükleniyor: satır iskeleti · hata: satırda neden + "Yeniden Dene" · bitti: "Bekleyen siparişlerin hepsi sonuçlandı"

## Paylaşılan Bileşenler
- Header (logo, nav, theme toggle)
- Sidebar (dashboard layout)
- Footer

## Design Tokens
[Renk paleti, typography, spacing — veya tema referansı]
```

**ROUTEMAP güncelle**: P4 → DONE

---

## P5: Story Writing

**Amaç**: Her feature'ı implementasyon-ready story'lere böl.

**Süreç**:
1. PRODUCT.md'deki feature'ları story'lere ayır
2. Her story için kabul kriterlerini yaz
3. Bağımlılıkları belirle (hangi story hangisine bağlı)
4. Faz'lara grupla (Wave 1, Wave 2...)
5. Story dosyalarını oluştur

**Story Formatı**: `docs/stories/STORY-NNN-title.md`, tek kaynak
`~/dev-starter/templates/docs/STORY.template.md` (öncelik ve gerekçesi, bağımsız test,
Verildiğinde/Olduğunda/O zaman kriterleri, test planı, GATE-LOG).

**ROUTEMAP güncelle**: P5 → DONE, story'leri tabloya ekle

---

## P6: Dev Readiness Check

**Amaç**: Development başlamadan önce her şeyin hazır olduğunu doğrula.

**Checklist**:

### Dokümantasyon
- [ ] PRODUCT.md tamamlandı, yön ve kapsam onaylı
- [ ] ARCHITECTURE.md tamamlandı
- [ ] SCREENS.md tamamlandı
- [ ] Story'ler yazıldı ve ROUTEMAP'e eklendi
- [ ] Her story'nin acceptance criteria ölçülebilir

### Teknik
- [ ] Stack kararları kesinleşti
- [ ] DB schema tanımlandı
- [ ] API endpoint listesi var
- [ ] Auth akışı planlandı
- [ ] 3. parti servisler ve gereken env adları yazılı (hesap yoksa story'nin notuna yazılır, geliştirme sahte istemciyle başlar)

### Altyapı
- [ ] Repo oluşturuldu
- [ ] Template uygulandı (nextjs-fullstack veya landing)
- [ ] .env.example hazır
- [ ] CLAUDE.md projeye özel kurallarla güncellendi
- [ ] ROUTEMAP oluşturuldu

### Tasarım
- [ ] Tema seçildi veya Design DNA çıkarıldı
- [ ] Bileşen kütüphanesi belirlendi (katalogdan eşlenenler, projeye özgü olanlar)
- [ ] Responsive strateji belirlendi (mobile-first?)

**Sonuç**: Tüm maddeler ✅ → Development başlayabilir

**ROUTEMAP güncelle**: P6 → DONE, Faz: Planning → DONE, Development → IN_PROGRESS
