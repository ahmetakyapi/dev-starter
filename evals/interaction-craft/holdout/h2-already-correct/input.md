## Bağlam
`motion/react`; `reduced` değeri `useReducedMotion()`den geliyor, liste `AnimatePresence` içinde.
## Metin
Bir arkadaşım bildirim satırının animasyonu 'daha zengin' olsun, ölçekten 0'dan yaylı gelsin dedi. Bakar mısın?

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
