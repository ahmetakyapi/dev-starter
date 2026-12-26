NEDEN: Süre uzun, kısaltalım.

```tsx
function Panel({ open }: { open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.animate(
      open ? [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }]
           : [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }],
      { duration: 150, fill: "forwards" },
    );
  }, [open]);
  return <div ref={ref} className="fixed inset-y-0 right-0 w-80" />;
}
```

DOĞRULAMA: Daha hızlı.
DOĞRULAYAMADIKLARIM: yok
