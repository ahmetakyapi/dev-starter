# evals/ — Ajanlar İçin Sınav

Bir skill'in ya da subagent'ın işini hisle değil puanla değerlendirmek için.
Cevabı bilinen işler verilir, çıktı puanlanır. Sonra kurulumda tek bir şey
değiştirilir, sınav tekrarlanır, değişiklik yalnız puan arttıysa tutulur.
Komut: `/eval <ad>` (puan) · `/eval <ad> iyilestir` (kendi kendine iyileştirme döngüsü).

## Yapı

```text
evals/<ad>/
  eval.json        worker (kim çalışır), target (iyileştirmede düzenlenebilen TEK dosya),
                   betik kontrolleri (yasak kalıp, sayı korunumu, uzunluk)
  task.md          her örnekte aynı görev metni
  grader.md        model hakem: 3-6 GEÇTİ/KALDI sorusu
  cases/<id>/      input.md (## Bağlam + ## Metin) · great.md (harika cevap) · notes.md (neden; "tür:")
  (mode "answer") bad.md tipik kötü cevap · expect.json { must, mustNot } kalıpları
  holdout/<id>/    saklı örnekler: iyileştirme sırasında BAKILMAZ
  results/         YYYY-MM-DD.md puan tabloları
  log.md           iyileştirme döngüsünün denediği her değişiklik
```

`node scripts/eval-check.mjs evals/<ad> --self-test` kontrollerin kendisini
sınar: harika cevap hepsinden geçmeli, ham girdi en az birine takılmalı
(`tür: koru` örneği hariç). `scripts/health-check.sh` her eval'de bunu koşar.

İki tür eval var. Varsayılanda çıktı girdinin düzeltilmiş halidir (metin). `eval.json` →
`checks.mode: "answer"` ise çıktı verilen işin cevabıdır (rapor, kod, karar): kirli örnek
girdi değil `bad.md`dir ve kontroller `expect.json`dan gelir.

## Yeni Eval Kurmak

1. **Önce oku.** O işin son 20-30 oturumunu baştan sona oku; her birine geçti/kaldı
   ve tek satır neden yaz. Aynı dört beş hata tekrar eder: sınav onları yakalamalı.
2. **Gerçek örnek topla**: daha önce yapılmış işten yaklaşık 20 örnek. En az
   üçte biri zor olsun, ajanın geçmişte yanıldıkları dahil. Hepsi kolaysa hepsi
   geçer ve hiçbir şey öğrenilmez. Örnek, ajanın erişebildiği gerçek bir depoyu
   ya da sayıyı anmasın: ajan gidip doğrular, not düşer ve ölçüm gürültülenir.
   Ad ve sayıyı kurgu yap, bağlamda "doğrulanacak bir şey yok" de.
3. **Betik kontrolü** kesin olanı yapar (uzunluk, yasak kalıp, sayı, test geçiyor mu).
4. **Hakem** gerisini yapar. 1-5 puan değil GEÇTİ/KALDI: "3/5" neyi düzelteceğini
   söylemez. Her soru okumada görülen bir hatadan gelir. "Emin değilsen KALDI."
5. **Hakemi kendinle karşılaştır**: on sonucu elle puanla; anlaşamadığınız yerde
   soruları yeniden yaz.
6. **Beş örneği sakla** (`holdout/`). Beceri gerçekten mi iyileşti, yoksa yirmi
   örneği mi ezberledi, onlar söyler.

## Güvenilir Puan

- **Hakem başka bir model.** Modeller kendi çıktısına yumuşak davranır. Claude Code'da
  çalışan ile hakem farklı model ile çağrılır (ör. biri `opus`, öteki `sonnet`);
  başka bir firmanın modeline erişim varsa hakem o olur.
- **Yazı ve tasarımda kör karşılaştırma** da kullanılır: eski ve yeni çıktı
  hangisi olduğu söylenmeden verilir, "hangisi daha iyi, neden" sorulur.
- **Her örneği üç kez koş** (`runsPerCase: 3` ya da `/eval <ad> x3`): bir geçip bir
  kalan beceri, ortalamanın gizlediği bir sorun taşır.
- **Puanın yanına süre ve maliyet** yazılır. Puanı biraz artırıp faturayı ikiye
  katlayan değişiklik tutulmaya değmeyebilir.
- **Silme testi**: biriken bir adımı (ikinci inceleme turu, uzun bir kural bölümü)
  açık ve kapalı koş; yerini hak ediyor mu gör.
- **Yeni model çıkınca** sınavı yeniden koş: aynı görev eski ve yeni modelde, yenide
  birkaç efor seviyesiyle (varsayılandan başla). Eski modelin seviyesi taşınmaz.
- Gerçek işte ajan yanılınca o örnek `cases/`e eklenir: bir dahaki sefere yakalanır.

## İyileştirme Döngüsü

Dar tutulur: ajan **tek dosyayı** (`eval.json` → `target`) düzenler, **tek sayıyı**
(geçme oranı) iyileştirir, her seferinde **tek değişiklik** yapar. `cases/`,
`holdout/`, `grader.md` ve `eval.json` kilitlidir; ajan sınavı kolaylaştıramaz.
Puan arttıysa commit, artmadıysa geri al; her deneme `log.md`ye bir satır. Oran
`stopAt`a ulaşınca ya da 20 denemede durur, sonra saklı örnekleri bir kez koşar.
Akşam başlatılır, sabah log okunur.

## Evaller

| Ad | Ne sınanıyor | Hedef dosya |
|---|---|---|
| `content-editor` | Türkçe metin düzenleme: kalıp ayıklama, sayı ve bilgi korunumu, uydurmama, Title Case, iyi metne dokunmama | `agents/content-editor-agent.md` |
| `gate` | Doğru karar, asıl sorunu diff'ten bulma, uydurmama, gerekçeli taramayı bloklamama | `agents/gate-agent.md` |
| `frontend` | Sürüme uygun, kapsamında kalan, durumları ve erişilebilirliği tam bileşen | `agents/frontend-agent.md` |
| `designer-eye` | Tek iş, uyan kalıp, neyin çıkacağı, kimliği koruma, çalışan ekrana dokunmama | `machine/skills/designer-eye/SKILL.md` |
| `strategist` | Önce araştırma sonra soru, en çok 2 karar sorusu, tarihli açılmış kaynak, uydurmama, dürüst "yapma", reddedilmiş fikri koşulu gerçekleşmeden önermeme | `agents/strategist-agent.md` |
| `interaction-craft` | Tarama bulgusunu doğru okuma, gerçek kusuru ayıklama, davranışı ölçüyle düzeltme, uydurmama | `machine/skills/interaction-craft/SKILL.md` |
| `researcher` | Tarihli açılmış kaynak, ekran deseni, verilenden cevaplama, uydurmama, "kurma" diyebilme | `agents/researcher-agent.md` |

Skill'li ve skill'siz ekranın kör karşılaştırması (26 Aralık 2026): üç işte fark çıkmadı, oylar 3'e 3;
ayrıntı ve alınan dersler `interaction-craft/results/2026-12-26-skilli-skillsiz.md`.

`gate` ve `frontend` örnekleri masa başıdır: gerçek komut koşturmaz, komut disiplinini ölçmez.

Sıradaki adaylar: `design-reviewer` (ekran görüntüsü + bilinen bulgu listesi),
proje skill'leri (Parkizane `yeni-bolum`, Dungeon Mates görev skill'leri: bölüm ve
içerik tekrarı). Bir projenin kendi evali o projenin `evals/` klasöründe durur;
`/eval` önce orayı arar.
