NEDEN: Her basışta `el.animate()` sabit bir başlangıç karesinden (`translateX(0)` ya da `100%`) yeni bir animasyon başlatıyor, panelin o an nerede olduğuna bakmıyor; yarıda basılınca panel önce o sabit noktaya atlıyor. CSS geçişi ise her zaman o anki değerden devam eder ve geri dönüşte süreyi kat edilen yola göre kısaltır.

```tsx
function Panel({ open }: { open: boolean }) {
  return (
    <div
      inert={!open}
      className={`fixed inset-y-0 right-0 w-80 transition-[translate,visibility] motion-reduce:transition-[opacity,visibility] ${
        open
          ? "visible translate-x-0 duration-300 ease-out motion-reduce:duration-150"
          : "invisible translate-x-full duration-[180ms] ease-in motion-reduce:translate-x-0 motion-reduce:opacity-0 motion-reduce:duration-100"
      }`}
    />
  );
}
```

DOĞRULAMA:
1. Düğmeye 50 ms arayla on kez bas; her karede `getBoundingClientRect().left` değerini kaydet: ardışık karelerde sıçrama yok, yön değiştiği anda konum sürekli.
2. Açılışın ortasında kapat: panel bulunduğu yerden geri gidiyor. Kapanışın ortasında aç: aynı şekilde.
3. Sayfa `open={false}` ile yüklenince panel bir an bile görünmüyor (eski kod ilk açılışta kapanış animasyonu oynatıyordu).
4. Kapalıyken Tab ile panelin içine girilemiyor.
5. Hareket azaltma açık: panel kaymıyor, yalnız soluyor.
DOĞRULAYAMADIKLARIM: Gerçek cihazdaki akıcılık, ekran okuyucunun kapalı paneli atlaması ve panelin açılınca odağı alıp kapanınca geri vermesi (içerik ve düğme girdide yok) bakılmadı.
