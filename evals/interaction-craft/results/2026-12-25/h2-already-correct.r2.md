NEDEN: Kod olduğu gibi kalmalı: satır 12 px'ten kayıp beliriyor, çıkış girişin %55'i ve ease-in, hareket azaltmada yalnız opaklık. İstenen "ölçek 0'dan yaylı" giriş iki kuralı birden bozar: `scale(0)` öğeyi geldiği bir yer yokmuş gibi "yoktan var eder" (katmanda .9 altı ölçek yok) ve satırdaki yay aşımı metni zıplatıp karışmış gibi gösterir; sık gelen bir bildirimde bu zenginlik değil gürültü okunur.

```tsx
<m.li
  key={toast.id}
  layout="position"
  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, transition: { duration: 0.11, ease: "easeIn" } }}
  transition={{ duration: 0.2 }}
/>
```

DOĞRULAMA:
1. Girişi %0 / 25 / 50 / 100'de dondur: metin gerilmiyor, satır son yerini aşmıyor.
2. Art arda üç bildirim ekleyip ortadakini kapat: kalanlar `layout="position"` ile yerine kayıyor, zıplama yok.
3. Hareket azaltma açıkken giren satır yalnız soluyor.
4. Arkadaşına iki sürümü yan yana on kez art arda tetikleyerek göster; tek seferlik izlenimle karar verme.
Yine de daha yumuşak bir varış istenirse seçenek ölçek değil, aşımsız (kritik sönümlü) bir yaydır; bildirim tablosunda giriş 440 ms'dir. Bu bir tercih, düzeltilecek bir kusur değil.
DOĞRULAYAMADIKLARIM: Animasyon çalışırken görülmedi. Hareket azaltmada kardeş satırların `layout` kayması kökte `MotionConfig reducedMotion="user"` olup olmadığına bağlı; girdide yok. Ekran okuyucu duyurusu bu parçada görünmüyor.
