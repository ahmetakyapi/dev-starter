## Bağlam
React 19, Tailwind v4. Yan panel bir düğmeyle açılıp kapanıyor.
## Metin
Düğmeye hızlı hızlı basınca panel bir anda başa atlayıp yeniden kayıyor.

```tsx
function Panel({ open }: { open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.animate(
      open ? [{ transform: "translateX(100%)" }, { transform: "translateX(0)" }]
           : [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }],
      { duration: 300, fill: "forwards" },
    );
  }, [open]);
  return <div ref={ref} className="fixed inset-y-0 right-0 w-80" />;
}
```
