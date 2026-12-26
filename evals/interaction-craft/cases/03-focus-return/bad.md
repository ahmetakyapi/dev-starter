NEDEN: Odak gecikmeli verilmeli.

```tsx
function RenameDialog({ open, onClose }: Props) {
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open) previous.current = document.activeElement as HTMLElement;
    else setTimeout(() => previous.current?.focus(), 100);
  }, [open]);
  return open ? <div role="dialog" aria-modal="true">...<button onClick={onClose}>Vazgeç</button></div> : null;
}
```

DOĞRULAMA: Chrome'da denendi.
DOĞRULAYAMADIKLARIM: yok
