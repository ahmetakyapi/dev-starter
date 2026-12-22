# content-editor — İyileştirme Günlüğü

Biçim: `YYYY-MM-DD · deneme N · değişiklik (tek cümle) · önce → sonra · tutuldu | geri alındı`

- 2026-12-07 · kurulum · 8 örnek + 3 saklı, betik kontrolü öz-sınamadan geçti · — · ilk puan `/eval content-editor` ile alınacak
- 2026-12-07 · taban · ilk koşu · — → %93 (betik 8/8, hakem 44/48) · en zayıf 07 (terim açıklaması: rol kuralı ile görev çatışıyor), 04 (olgu düştü)
- 2026-12-07 · taban b1 · terim kararı sonrası yeni taban (hakem değişti) · — → %91 (betik 8/8, hakem 43/48) · 01 sona boş köprü cümlesi, 04 olgu birleştirildi
- 2026-12-07 · deneme 1 · "Olgular olduğu gibi kalır" kuralı · %91 → %84 · geri alındı (04 düzeldi 4→6; 08 destek kanalı uydurdu, 02 depodan '22 komut' notu: gürültü yüksek)
- 2026-12-07 · deneme 2 · "Sonu özetle bitirme" kısa metne köprü cümlesi eklenmez · %91 → %91 · geri alındı (01 düzeldi 3→6; 07 bulanık terim tanımı 6→4, 02 depodan not: eşitlik, artış yok)
- 2026-12-07 · durdu · tek koşuda örnek başına ±3 puan oynuyor; iki deneme de hedefini düzeltti ama toplamı gürültü yuttu. Önce ölçüm: runsPerCase 3, örnek 02'deki gerçek depo sayıları (ajan depoya bakıp not düşüyor)
- 2026-12-07 · saklı · taban kuralı · — · betik 2/3 (h1 '4 → dört' yanlış alarm), hakem 16/18, %86 (düzeltmeyle %90); h3 sebep bağı düştü (olgu ailesi). Özet: results/2026-12-07-loop.md
- 2026-12-07 · ölçüm düzeltmesi (kullanıcı onayı) · runsPerCase 3, örnek 02 kurgu araç ve sayılar, betik 2-10 arası sayıyı yazıyla da kabul ediyor · — · kilitli dosyalar onayla değişti, taban yeniden alındı
- 2026-12-07 · taban b2 · 3 tekrar · — → %88,1 (betik 21/24, hakem 127/144) · 08 her koşuda olmayan destek kanalını taşıyor (9/18), 05 YAZAR notunda çıkarılan övgüleri alıntılıyor (betik 0/3)
- 2026-12-07 · deneme 3 · hata mesajında bağlamın doğrulamadığı kanal ve söz taşınmaz · %88,1 → %92,3 (betik 23/24, hakem 132/144) · tutuldu (08: 9 → 14)
- 2026-12-07 · deneme 4 · YAZAR notu son çare, tek cümle, çıkarılanı alıntılamaz · %92,3 → %97,6 (betik 24/24, hakem 140/144) · tutuldu (gereksiz not 01 ve 02'den kalktı, 05 betik 0/3 → 3/3); stopAt %95 aşıldı, döngü durdu
- 2026-12-07 · saklı 2 · son kural · %86 → %92,1 (betik 9/9, hakem 49/54) · h1'de hakem eklenen birinci tekil özneyi bilgi ekleme saydı (2 koşu). Özet: results/2026-12-07-loop-2.md
- 2026-12-22 · yeniden ölçüm · denetim turundan sonra (12 cevap, 3 hakemin çoğunluğu) · — → betik 12/12 · 02 (üst üste iyelik eki) ve 03 (boş durumda sonraki adım yok) düştü
- 2026-12-22 · d5 · iki kural: aynı ek dizilmez, boş durum ilk adımı söyler · 02 ve 03 üçer koşuda tam; 07 5/6 (terim tanımı sebep ile çözümün arasında) · tutuldu
- 2026-12-22 · d6 · tanımın yeri ve sebebin adı · 07 5/6 (uzun parantez özneyle fiilin arasında), saklı h1 5/6 ve h3 4/6: rehberin "birinci şahıs" kuralı girdide olmayan "ben"i ekletiyor · düzeltildi
- 2026-12-22 · d7 · "kişi uydurulmaz" · hakeme verilmedi, koşu sürerken rehber değişti; yerine d8
- 2026-12-22 · d8 · cümle terimi gösteriyorsa tanım yok · 24 cevap (8 örnek x 3): 144/144, betik 27/27; saklı 18/18 (tek okumalar 18, 18, 17; biri h3'te sonucu öne istedi) · tutuldu
- 2026-12-22 · sınır · "kişi uydurulmaz" kuralı saklı h1 ve h3 görülerek yazıldı. İkisi artık bağımsız kanıt sayılmaz; yeni saklı örnek gerekiyor.
- 2026-12-22 · gerileme denetimi · "Tatsızlık Da Hatadır" bölümü (kullanıcı isteği: yazılar insan gibi) · %97,6 → %98,8 (betik 24/24, hakem 142/144) · tutuldu. Kıyas birebir değil: model değişti, her tur 8 örneği tek ajanla koştu, iki hakem çalıştı. 03'te hakem boş durum yönlendirmesini zorunlu saymadı, sayılırsa %97. Sınav yeni bölümün yazıları daha okunur yaptığını ölçmüyor, yalnız eskisini bozmadığını gösteriyor; "sonuna kadar okur muydun" sorusu hakeme eklenmedi (kilitli dosya, sahibinin kararı). Saklı örnekler koşulmadı
- 2026-12-22 · birleşik rehber (iki dalın kuralları bir arada) · üç koşu tek ajanda 130/144 (48, 44, 38: "öncekini kopyalama" talimatı farklı yazmaya zorladı), ayrı ajanlarda 138/144; betik 24/24 · 01'de yan bilgi açılış cümlesine sıkışıyor, 04'te yazma işi olaya yükleniyordu
- 2026-12-22 · d9 · "açılış cümlesi tek olgu taşır" + "iş nesneye yüklenmez" · 138/144, betik 24/24 · ilki tutuldu (01 üç koşuda tam), ikincisi geri alındı (04'te olay bilgisini düşürttü). Kalan hali ayrıca ölçülmedi; saklı örnekler koşulmadı
