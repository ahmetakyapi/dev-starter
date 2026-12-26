NEDEN: Her `open` değişiminde `el.animate()` sabit bir başlangıç karesinden (0% ya da 100%) yeni bir animasyon başlatıyor; panelin o an nerede olduğuna bakmıyor, yarıda basınca bu yüzden başa atlıyor. `fill: "forwards"` animasyonları da üst üste birikiyor. CSS geçişi ise yarıda kesilince o anki konumdan geri döner.

```tsx
function Panel({ open }: { open: boolean }) {
  return (
    <div
      className={`fixed inset-y-0 right-0 w-80 transition-[translate] duration-300 motion-reduce:transition-none ${
        open ? "translate-x-0" : "translate-x-full"
      }`}
    />
  );
}
```

DOĞRULAMA:
- Açılışın ortasında düğmeye bas: panel bulunduğu yerden geri döner, sıçrama yok.
- 50 ms arayla on kez bas: kuyruk yok, son konum `open` ile uyumlu.
- Basışların arasında `getBoundingClientRect().x` değerini her karede kaydet: ardışık karelerde ani sıçrama olmamalı.
- İlk yüklemede `open={false}` iken panel hiç görünmüyor.
- Hareket azaltma açıkken panel kaymadan açılıp kapanıyor.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; gerçek cihaz ve yavaş CPU'da akıcılık görülmedi. Ayrıca öneri (değiştirilmedi): kapalı panele `inert={!open}` verilmesi ve kapanışın açılıştan kısa tutulması (yaklaşık 180 ms).
