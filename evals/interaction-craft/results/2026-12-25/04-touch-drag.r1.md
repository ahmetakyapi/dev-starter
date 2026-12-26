NEDEN: Elle yazılan sürüklemede `touch-action` olmadığı için tarayıcı aynı hareketle sayfayı da kaydırıyor; kapanma kararı yalnız mesafeye (200 px) bakıyor, hız yok; `dragY` sınırsız olduğu için panel yukarı da gidiyor. `vaul` zaten kurulu ve kaydırma kilidini, hıza bağlı kapanmayı ve sınırdaki lastiği kendisi veriyor; ikinci bir mekanizma yazmak yerine o kullanılmalı.

```tsx
import { Drawer } from "vaul";

function Sheet({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <Drawer.Root
      open={open}
      onOpenChange={setOpen}
      onAnimationEnd={(isOpen) => { if (!isOpen) onClose(); }} // çıkış bitmeden sökülmez
    >
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40" />
        <Drawer.Content aria-describedby={undefined} className="fixed inset-x-0 bottom-0 flex h-96 flex-col rounded-t-2xl bg-card outline-none">
          <Drawer.Handle />
          <Drawer.Title className="sr-only">Alt Panel</Drawer.Title>
          <div className="flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
            {/* panel içeriği */}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
```

DOĞRULAMA: 1) Telefonda paneli aşağı çek: arkadaki sayfanın `scrollY` değeri değişmiyor. 2) Kısa sert fiske kapatıyor; yavaş, kısa bir çekiş bırakılınca geri dönüyor. 3) Yukarı çekince direnç var, panel alttan kopmuyor. 4) Uzun içerikte liste ortadayken aşağı kaydırmak önce listeyi kaydırır, paneli kapatmaz. 5) Kapanışta `onClose` bir kez ve animasyondan sonra çağrılıyor. 6) Escape ve perdeye dokunma da kapatıyor.
DOĞRULAYAMADIKLARIM: Gerçek iOS ve Android cihazda fiske hissi ve sayfa kaydırması, ekran okuyucu, kurulu `vaul` sürümünde `onAnimationEnd` davranışı, hareket azaltma açıkken `vaul` geçişleri.
