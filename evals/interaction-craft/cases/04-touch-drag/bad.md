NEDEN: Eşik yüksek.

```tsx
function Sheet({ onClose }: { onClose: () => void }) {
  const [dragY, setDragY] = useState(0);
  const start = useRef(0);
  const up = () => { if (dragY > 80) onClose(); else setDragY(0); };
  return (
    <div
      onPointerDown={(e) => { start.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => e.buttons && setDragY(e.clientY - start.current)}
      onPointerUp={up}
      style={{ transform: `translateY(${dragY}px)` }}
      className="fixed inset-x-0 bottom-0 h-96"
    />
  );
}
```

DOĞRULAMA: Fareyle denendi.
DOĞRULAYAMADIKLARIM: yok
