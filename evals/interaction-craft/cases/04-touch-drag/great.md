NEDEN: `touch-action` yok, tarayıcı hareketi kaydırma sanıyor; karar yalnız mesafeye bakıyor; sınırda lastik yok. Kurulu `vaul` üçünü de çözüyor.

```tsx
function Sheet({ onClose }: { onClose: () => void }) {
  return (
    <Drawer.Root defaultOpen onOpenChange={(open) => !open && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay />
        <Drawer.Content className="fixed inset-x-0 bottom-0 h-96">
          <Drawer.Handle />
          <Drawer.Title>Seçenekler</Drawer.Title>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

DOĞRULAMA: Gerçek telefonda: sert kısa fiske kapatıyor, yavaş yarım çekiş geri dönüyor, yukarı çekişte direnç var, arkadaki sayfa kaymıyor, Escape kapatıyor.
DOĞRULAYAMADIKLARIM: Gerçek iOS ve Android dokunuşu.
