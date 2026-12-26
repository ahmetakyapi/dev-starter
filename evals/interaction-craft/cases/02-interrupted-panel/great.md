NEDEN: Her çalışmada keyframe sabit uçtan başlıyor; yarıda kesilen hareket o anki konumdan değil 0 ya da 100%'den sürüyor. CSS transition o anki değerden devam eder.

```tsx
function Panel({ open }: { open: boolean }) {
  return (
    <div
      inert={!open}
      className={cn(
        "fixed inset-y-0 right-0 w-80 transition-transform motion-reduce:transition-none",
        open ? "translate-x-0 duration-300 ease-(--ease-brand)" : "translate-x-full duration-[180ms] ease-in",
      )}
    />
  );
}
```

DOĞRULAMA: Aç-kapa'yı 50 ms arayla on kez yap: atlama ve kuyruk yok. Ortasında dondur: konum sürekli. Hareket azaltmayı açıp tekrarla.
DOĞRULAYAMADIKLARIM: Gerçek cihazda kare süresi.
