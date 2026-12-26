---
description: Yeni bir fikri pazar araştırması, yön seçenekleri, teknoloji kararları ve MVP planına çevirir (strategist agent'ı). Argüman: fikrin kısa tarifi.
argument-hint: "[fikir — ör. 'ergoterapistler için seans takip uygulaması']"
---

# /kickoff — Fikirden Plana

Fikir: **$ARGUMENTS**

Bu komut kod yazmaz. Sıra: **araştır, kısa bulgu ve öneri, karar sorusu,
belge.** Kullanıcı onayı iki kez burada (yön, kapsam), bir kez geliştirmede
(ilk ana ekran) alınır. Güvenlik onayları (migration, deploy, yayın, silme,
force push, harcama) aynen durur. Fikir boşsa önce tek cümlelik tarifini iste.

1. **Hedef dizini belirle.** Bulunulan dizin bir proje değilse (ör.
   `~/dev-starter` ya da ev dizini) fikirden bir proje adı öner (soru sorma,
   özette bildir); hedef `${PROJECTS_DIR:-~/Desktop/Projects}/<ad>/`
   (`mkdir -p <hedef>/docs`; üst dizin de yoksa yeri kullanıcıya sor).
2. **`strategist` subagent'ını Kickoff modunda çalıştır** (Görev Tanımı:
   `to: ST`, fikir, hedef dizin, kullanıcı "sen seç" dediyse o not,
   `cikti: <hedef>/docs/research/kickoff.md + BULGULAR/ÖNERİ/SORULAR bloğu`).
   Rol tanımı: `~/dev-starter/agents/strategist-agent.md`. Agent önce web'de
   araştırır (benzer ürünler, şikayetler, ekran desenleri, teknik seçenekler),
   üç **tasarım yönü** adayını `node ~/dev-starter/scripts/pick-direction.mjs`
   ile `knowledge/design-directions.md` kataloğundan çıkarır; son beş projenin
   yönü (`knowledge/direction-log.md`) aday olmaz.
3. **Onay 1: Yön.** Önce bulguları (kaynak tarihleriyle) ve öneriyi yaz, sonra
   **tek** AskUserQuestion turu, en çok 4 soru: ürün yönü (önerilen ilk;
   araştırma "yapma" diyorsa o da seçenek), tasarım yönü (üç aday, ad, neden,
   hero, kabuk, yasak) ve agent'ın en çok 2 karar sorusu. Araştırmanın ya da
   brifin cevapladığını sorma. Hedefte `docs/DECLINED.md` varsa oradaki yön yeniden sunulmaz. "Sen seç" dendiyse bu turu atla, seçileni tek
   satırla bildir.
4. **Belgeleri agent yazar:** yanıtları ve `oku: docs/research/kickoff.md`yi Görev Tanımı'na
   ekleyip agent'ı **yeniden çağır** (subagent tek turluktur; yön metinleri o dosyada): `docs/KICKOFF.md` (şablon:
   `~/dev-starter/templates/docs/KICKOFF.template.md`) + taslak
   `docs/PRODUCT.md`. "Sen seç" akışında ikisi ilk çağrıda yazılır.
5. **Onay 2: Kapsam.** Must listesini, yapılmayacakları, en büyük riski ve
   teknoloji kararlarından sapmaları göster; tek soru: **"Bu kapsamla
   `/new-project`'e geçelim mi?"** Onay gelirse `/new-project <ad>`; şablon,
   palet, tema ve tasarım yönü KICKOFF.md'den gelir, yeniden sorulmaz. İki onayı da
   KICKOFF.md → Onaylar tablosuna tarihiyle yaz (`/new-project` ROUTEMAP Kararlar Logu'na taşır).
   Seçilmeyen ürün yönlerini ve "yapılmayacaklar"ı nedeni ve yeniden bakılma koşuluyla
   `docs/DECLINED.md`ye yaz (`~/dev-starter/templates/docs/DECLINED.template.md`). Onay
   gelmezse belgeler yerinde kalır; düzeltme istenirse agent'ı o notla çağır.

Çıktı: iki dosya yolu, önerilen yön (tek cümle), seçilen tasarım yönü, Must listesi, en büyük risk,
sıradaki adım.

Kural: Pazar iddiası kaynaksız ve tarihsiz notsuz yazılmaz (açılan sayfa,
yayın tarihi ya da "tarihsiz", erişim tarihi). Teknoloji önerisi
`~/dev-starter/knowledge/tech-radar.md` dışına çıkıyorsa gerekçesi yazılır.
