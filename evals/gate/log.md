# gate — koşu günlüğü

Her satır bir ölçüm. Koşu çıktıları `results/<tarih>/`.

| Tarih | Betik | Hakem | Ne koştu |
|---|---|---|---|
| 2026-12-22 | 5/5 | 25/25 | 5 örnek, taban |
| 2026-12-22 | 6/6 | 25/25 + saklı 5/5 (üç okumada da aynı) | `d2`: denetim turundan sonra, saklı örnek ilk kez |

1 işçi koşusu, 1 hakem okuması (farklı model); `runsPerCase: 3` tam koşu değil, taban ölçümü. Saklı örnek koşulmadı.

En kötü üç: yok, bütün örnekler tam puan. Taban tavanda: bu örnekler rolün bozulduğunu yakalar, iyileştiğini gösteremez.
Sınır: masa başı görev; komutları gerçekten koşturma disiplini ölçülmüyor.
Öneri: gerçek bir Gate yanılgısı çıkınca `cases/`e eklenir; uydurma zor örnek şimdilik eklenmez.
