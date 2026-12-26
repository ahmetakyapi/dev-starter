---
description: Planning fazını yürütür (P1→P6): keşif, ürün tanımı, mimari, ekranlar, story'ler, hazırlık kontrolü. /new-project'ten sonra, development'tan önce çalışır.
argument-hint: "[başlanacak adım — boşsa ROUTEMAP'ten kaldığı yer]"
---

# /plan — Fikirden Story'lere (P1→P6)

Adım: **$ARGUMENTS** (boşsa `docs/ROUTEMAP.md`deki ilk NOT_STARTED P adımı).

Akışın kaynağı: `~/dev-starter/phases/planning.md`. Bu komut onu BA rolüyle
yürütür; her adımın çıktısı bir dosyadır, karar havada kalmaz.

1. **Girişi belirle**: `docs/KICKOFF.md` varsa P1-P2 onun üstünden DOĞRULAMA
   turudur (yeniden üretim değil). Yoksa önce `/kickoff` akışı: araştır, bulgu
   ve öneri, sonra karar sorusu.
2. **Adımları sırayla yürüt**, her birinde:
   - Çıktı dosyasını şablondan oluştur/güncelle
     (`~/dev-starter/templates/docs/`: PRODUCT, ARCHITECTURE, SCREENS,
     STORY şablonları)
   - Belirsizi önce koddan, belgeden ve web'den çöz. Yalnız yönü ya da
     kapsamı değiştiren açık kararı biriktir ve P1-P2 sonunda bir kez sor (bütün planlamada tek AskUserQuestion turu, en çok 4
     soru); gerisine önerileni uygula ve "varsayım" diye yaz. `[NETLEŞTİRME]`
     işareti bırakma. Kararlar birbirine bağlıysa `/grill` akışını öner
   - ROUTEMAP'te adımı DONE yap
   P4'te her ekran `designer-eye` skill'iyle okunur ve künyesi yazılır;
   `screen-check.mjs --yalniz-kunye --check` geçmeden P4 DONE olmaz.
3. **P5 Story Writing**: her story
   `~/dev-starter/templates/docs/STORY.template.md` ile yazılır
   (öncelik + gerekçe, bağımsız test, Verildiğinde/Olduğunda/O zaman
   senaryoları); ROUTEMAP Story Takibi tablosuna şablondaki kolon düzeniyle
   satır eklenir.
4. **P6 Dev Readiness**: checklist'i KOMUTLARLA doğrula (dosyalar var mı,
   kriterler ölçülebilir mi, şablon kuruldu mu); ayrıca çapraz tutarlılık:
   PRODUCT ↔ ARCHITECTURE ↔ SCREENS ↔ stories birbiriyle çelişiyor mu —
   çelişkileri listele, çözmeden DONE deme.
5. Fazı kapat: ROUTEMAP Planning → DONE, Development → IN_PROGRESS.
   İlk story'yi söyleyerek bitir ("Sırada `/story STORY-001`"); kullanıcı
   baştan "sonuna kadar götür" dediyse sormadan geç.

Onay yalnız yön, kapsam ve ilk ana ekranda beklenir
(`phases/planning.md` → "Onay Noktaları"); diğer çıktılar gösterilir, beklenmez.
Onaylar ROUTEMAP Kararlar Logu'na işlenir. Güvenlik onayları aynen durur. Bu
komut uygulama kodu yazmaz.
