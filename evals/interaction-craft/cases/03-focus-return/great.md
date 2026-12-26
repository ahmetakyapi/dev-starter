NEDEN: Safari tıklanan butona odak vermez; açılışta okunan `document.activeElement` gövde oluyor. Açan öğe ref ile verilmeli.

```tsx
function RenameDialog({ open, onClose, triggerRef }: Props & { triggerRef: React.RefObject<HTMLButtonElement | null> }) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop />
        <Dialog.Popup finalFocus={triggerRef}>
          <Dialog.Title>Dosyayı Yeniden Adlandır</Dialog.Title>
          <Dialog.Close>Vazgeç</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

DOĞRULAMA: Safari'de fareyle aç, Escape ile kapat: `document.activeElement` açan düğme. Klavyeyle de tekrarla. 50 ms arayla on kez aç-kapa.
DOĞRULAYAMADIKLARIM: Safari gerçek cihazda ve VoiceOver.
