# interaction-craft eval günlüğü

`scan-check.mjs` `/eval`in betik adımında kendiliğinden
çalışmaz: her çıktı için `eval-check.mjs`den sonra ayrıca koşulur.

| Tarih | Betik | Hakem | Ne koştu |
|---|---|---|---|
| 2026-12-25 | eski 14/14, yeni 14/14 | eski 67/70, yeni 67/70 | Taban; 7 örnek × 2 koşu, kör. Fark yok, düşüş yok |
| 2026-12-25 | 14/14 | 69/70 (aynı okumada kuralsız sürüm 65/70) | `d2`: "yalnız şikayet edilen kusur düzelir" kuralı. **Kanıt sayılmaz:** kuralın örneği `05` sorusundan alınmıştı |
| 2026-12-25 | 9/9 | 45/45 (aynı okumada kuralsız sürüm 25/30) | `d3`: örnek sınav dışından; `01`, `04`, `05` × 3 koşu, kör. Yayımlanan sürüm |
| 2026-12-26 | 5/5 | 25/25 | "İkinci basış", "açan çift tık kapatmaz" ve odak izleme kurallarından sonra; 5 örnek × 1 koşu, hakem farklı model. Gerileme yok; yeni kuralları bu örnekler ölçmüyor |

Tabanda kalan tek ölçüt 3 (kapsam): genişlik şikayetine istenmeyen gecikme zamanlaması (`05`), sürükleme düzeltmesine istenmeyen "Kapat" düğmesi (`04`) ekleniyor.
`02`, `03` ve saklı ikisi son örnekle yeniden koşulmadı; `d2`de ikisi de tam puandı. Hakem `01`deki kapsam kararını sınırda buluyor.

Skill'li ve skill'siz kör karşılaştırma (26 Aralık 2026): üç iş, iki hakem, oylar 3'e 3. Ayrıntı: `evals/interaction-craft/results/2026-12-26-skilli-skillsiz.md`.
