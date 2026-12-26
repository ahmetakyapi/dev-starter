NEDEN: macOS Safari tıklanan düğmeye odak vermez; bu yüzden diyalog açılırken okunan `document.activeElement` satırdaki düğme değil `<body>` olur. Kapanışta odak geri verilemez ve Tab sayfanın başından başlar. Açan düğme odaktan tahmin edilmemeli, tıklama anında saklanıp Base UI `Dialog`a `finalFocus` ile verilmeli.

```tsx
import { Dialog } from "@base-ui/react/dialog";

// Satırdaki düğme (openerRef = useRef<HTMLButtonElement>(null), üst bileşende):
<button onClick={(e) => { openerRef.current = e.currentTarget; setOpen(true); }}>Yeniden Adlandır</button>

function RenameDialog({ open, onClose, openerRef }: Props & { openerRef: React.RefObject<HTMLButtonElement | null> }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/40" />
        <Dialog.Popup finalFocus={openerRef} className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          ...
          <Dialog.Close>Vazgeç</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

DOĞRULAMA:
- Safari'de fareyle aç; Vazgeç, Escape ve arka plan tıklamasıyla ayrı ayrı kapat: her seferinde `document.activeElement` açan satırın düğmesi, Tab oradan devam ediyor.
- Farklı iki satırdan sırayla aç: odak her seferinde doğru satıra dönüyor.
- Aynı adımları Chrome'da ve yalnız klavyeyle tekrarla.
- Diyalog açıkken Tab arka plana kaçmıyor.
- 50 ms arayla on kez aç-kapa: odak hep açan düğmede.

DOĞRULAYAMADIKLARIM: Kod çalıştırılmadı; gerçek Safari ve VoiceOver denenmedi. Kaydetme satırı siliyor ya da yeniden kuruyorsa açan düğme kaybolur; bu durum için yedek odak hedefi ayrıca gerekir (girdide görünmüyor).
