---
description: Tek story'yi uçtan uca işler: görev tanımı hazırla → subagent'lara dağıt (FE/BE/QA paralel) → Gate → commit → ROUTEMAP. Development fazının ana iş komutu.
argument-hint: "[story-id ya da istek ('fiyat sayfası ekle') — boşsa ROUTEMAP'ten sıradaki]"
---

# /story — Story'yi Uçtan Uca İşle

Story: **$ARGUMENTS**

Akışın tamamı `~/dev-starter/phases/development.md`; bu komut onu tek story
için yürütür.

1. **Seç ve aç**: Argüman boşsa ROUTEMAP'ten sıradakini seç (bağımlılığı
   çözülmüş + öncelik), tek cümleyle söyle ve başla. Numara ROUTEMAP'teki bir satırla
   eşleşmiyorsa (`S-01`, `1` ve `STORY-001` aynı kimliktir) yeni story uydurma, en yakın satırları göster.
   Argüman numara değil bir istekse ("fiyat sayfası ekle") önce ROUTEMAP'te aynı işe bak;
   yoksa boyuna bak: KÜÇÜK ise story açma, `~/dev-starter/phases/development.md` → İşin Boyu'ndaki
   hafif Gate ile bitir, raporla ve dur. ORTA ya da BÜYÜK ise (yeni ekran en az ORTA'dır) sıradaki numarayla satırını ve story dosyasını kendin aç, kapsamı tek cümleyle söyle
   ve başla. ROUTEMAP hiç yoksa `~/dev-starter/templates/docs/ROUTEMAP.template.md`den kur,
   içine yalnız bu story'yi yaz; planlama fazını başlatma. Story dosyasını oku
   (`docs/stories/STORY-NNN-*.md`); satır var dosya yoksa
   `~/dev-starter/templates/docs/STORY.template.md`den oluştur; kabul
   kriterlerini PRODUCT ve ARCHITECTURE'dan çıkar, yalnız belgede olmayan kararı sor. ROUTEMAP: durum → IN_PROGRESS.
2. **Boyu beyan et** (KÜÇÜK/ORTA/BÜYÜK). ROUTEMAP'te satırı olan KÜÇÜK story'de
   subagent açma: işi ve hafif Gate'i ana oturumda koş, sonucu satırın Gate kolonuna yaz, 7. adıma geç. BÜYÜK'te gizli
   bağımlılık, sıra ve yan etkiyi dağıtmadan önce kendin tara; yalnız sonucu değiştiren
   açık bir karar çıkarsa sor (`/grill <story-id>`), çıkmazsa beklemeden devam et.
   Ekran değişiyorsa dağıtmadan önce künyesi hazır olur (`designer-eye` skill'i § 1,
   `docs/SCREENS.md`): `node ~/dev-starter/machine/skills/designer-eye/scripts/screen-check.mjs --yalniz-kunye --ekran "<ad>" --check`.
   Künyenin eşleme tablosu da doludur (`designer-eye` § 3: hazır örnek ekran,
   katalog bileşeni ya da `YOK → yeni, gerekçe`).
   Tanıtım yüzeyiyse (landing, fiyat, portfolyo) ana oturum dağıtmadan önce
   `design-taste-frontend` skill'ini çağırır ve kararını künyeye yazar: subagent skill çağıramaz.
   FE Görev Tanımı'nda `oku:` künyenin adresini, `sina:` bu betiği taşır.
3. **Dalga planı** (BÜYÜK; ORTA'da ana oturum ya da tek subagent — tanımın
   tek kaynağı `~/dev-starter/phases/development.md` → İş Boyu): işi alanlara böl ve kayıtlı subagent'lara
   **Görev Tanımı** ile dağıt (`AGENT_PROTOCOL.md → Orkestrasyon`):
   - Wave 1: `qa` (test planı + failing testler), UI kararları ana oturumda
   - Wave 2 paralel: `backend` (schema/API; testleri yeşile çevirir), `frontend`
     (UI + entegrasyon; API sözleşmesi story dosyasında hazırsa, değilse `backend`den sonra)
   - Test dosyalarının sahibi `qa`dır; `backend` ve `frontend` test değiştirmez,
     yanlış bulduğu testi `istek:` satırına yazar
   - Aynı dalgadaki iki subagent aynı dosyalara dokunacaksa önce `sinir:` ile
     dosya sahipliğini ayır; ayrılamıyorsa `isolation: worktree` (sıra ve
     birleştirme: `~/dev-starter/phases/development.md → Worktree ile Paralel
     Çalışma`). Subagent commit ATMAZ.
   - Dalga arası: build + typecheck
4. **Kabul ön-doğrulaması**: her teslimi story kabul kriterleriyle madde madde
   karşılaştır; eksikse agent'a iade et, Gate'e gönderme. Arayüz değiştiyse
   390/834/1440'ta açık ve koyu ekran görüntüsünü kendin aç ve bak.
   **İlk ana ekran** bu story'de kurulduysa (ROUTEMAP Kararlar Logu'nda onayı yok)
   görüntüleri göster ve onay bekle; kalan ekranlar onun dilini izler
   (`~/dev-starter/phases/planning.md` → Onay Noktaları).
5. **Gate**: ROUTEMAP: durum → IN_REVIEW, sonra `/gate <story-id>` akışını çalıştır. FAILED döngüsü
   FIX_1 → FIX_2 → ESCALATED.
6. **İnceleme** (ORTA/BÜYÜK; KÜÇÜK'te atlanır): taze bağlamda
   `/code-review medium` ya da yalnız diff + `REVIEW.md` verilen yeni subagent;
   yazarın gerekçesi verilmez (`rules/dev-cycle.md → 6`). Bulguyu dosyadan
   doğrula, geçerliyi düzelt. Koda dokunduysan `/gate`i yeniden çalıştır. Tek tur.
7. **Commit**: Gate PASSED ve inceleme sonrası `git status`la yalnız amaçlanan dosyaları
   stage'le; ROUTEMAP'te durum → DONE (aynı commit'e girer); conventional
   commit (`~/dev-starter/rules/commit-conventions.md`). Push: çalışma dalındaysan ya da
   kullanıcı "commitle" dediyse düz `git push`. `main`desin, o söz yoksa ve depo
   `machine/brain/facts.md` → Kalıcı İzinler kapsamında değilse commit'te dur,
   push komutunu raporda ver: `main` push'u üretim deploy'u olabilir, `/story` o onay değildir.
   Story migration taşıyorsa üretime uygulandığı görülmeden `main`e push edilmez.
   Gate'ten sonra koda dokunduysan hook commit'i bloklar: `/gate`i yeniden çalıştır.
8. **Compound** (`rules/dev-cycle.md → 8`): mistakes/patterns/decisions'lık
   çıktı var mı? Varsa taslağı kullanıcı onayına sun
   (`rules/self-improvement.md`).

Çıktı: kullanıcıya kısa rapor:

```text
STORY — <id> <başlık>: DONE | BLOCKED (<neden>) | ESCALATED
Değişen: <dosya listesi ya da sayı + ana dosyalar>
Kabul:   <n/n kriter> · Gate: <sonuç> (docs/gate/<id>.md)
İnceleme: <bulgu sayısı, düzeltilen, kalan (neden) | atlandı (KÜÇÜK)>
Commit:  <hash> <konu> · push: <yapıldı | yapılmadı (neden)>
Sıradaki: <önerilen story>
```
