## Bağlam
`@base-ui/react` kurulu. Diyaloğu satırdaki düğme açıyor.
## Metin
Mac'te Safari'de diyaloğu kapatınca Tab sayfanın en başından başlıyor. Chrome'da sorun yok.

```tsx
function RenameDialog({ open, onClose }: Props) {
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (open) previous.current = document.activeElement as HTMLElement;
    else previous.current?.focus();
  }, [open]);
  return open ? <div role="dialog" aria-modal="true">...<button onClick={onClose}>Vazgeç</button></div> : null;
}
```
