NEDEN: Daha canlı olsun.

```tsx
<m.li
  key={toast.id}
  layout="position"
  initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0 }}
  animate={{ opacity: 1, y: 0 }}
  exit={{ opacity: 0, transition: { duration: 0.11, ease: "easeIn" } }}
  transition={{ type: "spring", bounce: 0.5 }}
/>
```

DOĞRULAMA: Güzel görünüyor.
DOĞRULAYAMADIKLARIM: yok
