NEDEN: macOS Safari tıklanan düğmeye odak vermez; bu yüzden açılışta okunan `document.activeElement` `<body>` oluyor ve kapanışta odak oraya "geri veriliyor", Tab sayfanın başından başlıyor. Açan düğme tıklama olayındaki `currentTarget` ile saklanmalı; ayrıca yalnız `aria-modal` Tab'ın diyalog dışına çıkmasını engellemediği için diyalog Base UI `Dialog` ile kurulmalı.

```tsx
import { Dialog } from "@base-ui/react/dialog";

// Satırda:
const openerRef = useRef<HTMLButtonElement | null>(null);
<button
  onClick={(e) => {
    openerRef.current = e.currentTarget;
    setOpen(true);
  }}
>
  Yeniden Adlandır
</button>
<RenameDialog open={open} onClose={() => setOpen(false)} openerRef={openerRef} />

// Diyalog:
function RenameDialog({ open, onClose, openerRef }: Props & { openerRef: RefObject<HTMLButtonElement | null> }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-black/40" />
        <Dialog.Popup finalFocus={openerRef} className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-card p-4">
          <Dialog.Title>Yeniden Adlandır</Dialog.Title>
          ...
          <Dialog.Close>Vazgeç</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

DOĞRULAMA: 1) Safari'de diyaloğu fareyle aç, "Vazgeç" ile kapat: `document.activeElement` açan satır düğmesi, Tab bir sonraki öğeye gider. 2) Aynısını Escape ve dışarı tıklama ile, ayrıca klavyeyle açarak tekrarla. 3) Açıkken Tab diyalogdan çıkmıyor. 4) 50 ms arayla on kez aç-kapa: odak hep açan düğmede. 5) İki farklı satırdan aç: her seferinde kendi düğmesine döner.
DOĞRULAYAMADIKLARIM: Gerçek Mac Safari'de davranış, VoiceOver okuması, kaydetme sonrası satır yeniden çizilip düğme yok oluyorsa odağın yeri.
