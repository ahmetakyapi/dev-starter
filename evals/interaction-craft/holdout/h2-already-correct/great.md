NEDEN: Mevcut hareket doğru: çıkış girişten kısa, yalnız transform ve opaklık, hareket azaltma okunuyor. 0'dan ölçek ve yay aşımı önermiyorum; kod değişmiyor.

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

DOĞRULAMA: Aç-kapa'yı art arda yap: kuyruk yok; hareket azaltmada yalnız opaklık.
DOĞRULAYAMADIKLARIM: Gerçek cihaz.
