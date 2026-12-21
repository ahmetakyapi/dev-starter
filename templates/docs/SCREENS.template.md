# Screens — [Proje Adı]

## Route Haritası

| Route | Sayfa | Auth | Layout |
|-------|-------|------|--------|
| / | Landing | Hayır | Public |
| /login | Giriş | Hayır | Auth |
| /register | Kayıt | Hayır | Auth |
| /dashboard | Dashboard | Evet | App |

## Ekran Detayları

> Her ekran bir **künye** ile başlar; kod ondan sonra yazılır. Alan adları sabittir,
> `screen-check.mjs` bunları okur (`~/dev-starter/machine/skills/designer-eye/SKILL.md` § 1).
> Adres ve klasör adı İngilizce, ekran adı ve metin Türkçe.

### Tanıtım (/)
**Kim**: [hangi kişi, hangi anda, hangi cihazda]
**Tek İş**: [tek fiil; iki fiil varsa ekran ikidir]
**Kalıp**: Tanıtım Sayfası
**Birincil Eylem**: "[İşin adı, örn. Ücretsiz Dene]"
**Sıradaki Adım**: [eylemden sonra kullanıcı nereye gelir, ne görür]
**Durumlar**: boş: yok, sabit içerik · yükleniyor: yok, statik · hata: [form düşerse] · bitti: [kayıt sonrası]
**Referans**: [bölüm başına kaynak + `docs/references/<bölüm>.md`; yoksa "yok"]
**Bileşenler**: [kahraman, özellikler, son çağrı…]

### Bugün (/dashboard)
**Kim**: [..]
**Tek İş**: [..]
**Kalıp**: [`patterns.md` adı ya da Adım Akışı | Sıradaki Adım | Görev Listesi | Durum Çizgisi | Form | özel: neden]
**Birincil Eylem**: "[..]"
**Sıradaki Adım**: [..]
**Durumlar**: boş: [..] · yükleniyor: [..] · hata: [..] · bitti: [..]
**Bileşenler**: [..]

## Paylaşılan Bileşenler

| Bileşen | Kullanım Yeri | Props |
|---------|--------------|-------|
| Header | Tüm sayfalar | theme toggle, auth state |
| Footer | Public layout | links |
| Sidebar | App layout | nav items, collapse |

## Design Tokens

**Tema**: [tema adı veya `knowledge/themes/[proje].md` referans]

| Token | Değer | Kullanım |
|-------|-------|----------|
| --color-primary | | Ana renk |
| --color-background | | Arka plan |
| --color-foreground | | Metin rengi |
| --color-card | | Kart arka planı |
| --color-border | | Kenarlık rengi |
| --radius | | Border radius |
