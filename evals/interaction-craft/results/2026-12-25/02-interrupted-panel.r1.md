NEDEN: Her `open` değişiminde `el.animate()` sabit bir başlangıç karesinden (`translateX(0)` ya da `100%`) yeni bir animasyon kuruyor; panel yolun ortasındayken basılırsa önce o uca atlıyor, sonra kayıyor. CSS geçişi ekrandaki konumdan devam eder ve geri dönüşte süreyi kat edilen yola göre kendisi kısaltır, bu yüzden elle yazılan animasyona gerek yok.

```tsx
function Panel({ open }: { open: boolean }) {
  return (
    <div
      inert={!open}
      className={`fixed inset-y-0 right-0 w-80 transition-[translate,opacity,visibility] motion-reduce:translate-x-0 motion-reduce:transition-[opacity,visibility] ${
        open
          ? "visible translate-x-0 duration-300 ease-out motion-reduce:duration-150"
          : "invisible translate-x-full duration-[165ms] ease-in motion-reduce:opacity-0 motion-reduce:duration-100"
      }`}
    />
  );
}
```

DOĞRULAMA: 1) Düğmeye 50 ms arayla on kez bas: panel her seferinde bulunduğu yerden döner, atlama ve kuyruk yok, son durum `open` ile aynı. 2) Açılışın ortasında kapat ve `getBoundingClientRect().left` değerini kare kare kaydet: değerde sıçrama yok. 3) İlk yüklemede kapalı panel hiç görünmez. 4) Kapalıyken Tab panel içine girmez. 5) Hareket azaltma açıkken panel kaymaz, yalnız solar.
DOĞRULAYAMADIKLARIM: Gerçek cihazda akıcılık, Safari'de yarıda kesme davranışı, ekran okuyucu. Panel açılınca odağın nereye gideceği ve düğmeye dönüşü bu parçada görünmüyor.
